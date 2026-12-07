/* Phát playlist bằng Spotify iFrame API, nối với Dynamic Island.

   Tự chọn chế độ theo số bài dán trong js/apps/spotify.js (TRACKS_TEXT):
   - Chế độ B (>= 2 bài): tự quản hàng đợi. Embed chỉ là bộ phát ngầm; ⏮ ⏭, danh sách bài và
     tự chuyển bài khi hết đều chạy bằng loadUri() trên CÙNG một controller (không tạo luồng phát thứ hai).
   - Chế độ A (0-1 bài): giữ khung playlist gốc của Spotify bên phải; bên trái chỉ đồng bộ bài đang phát.
     iFrame API không có lệnh next/prev nên ⏮ ⏭ được ẩn ở chế độ này. */
(() => {
  "use strict";

  const D = window.SpotifyData;
  if (!D) return;
  const { PLAYLIST, ITEMS, SINGLE } = D;
  const USE_QUEUE = true; // false = dùng lại khung playlist gốc của Spotify; true = danh sách + ⏮ ⏭ tự quản
  const QUEUE = USE_QUEUE && !SINGLE;
  const mq = matchMedia("(max-width: 1024px)");
  const END_GAP = 400;

  const TRACK_COVER = false; // chỉ dùng cho chế độ A: false = luôn dùng ảnh bìa playlist

  let ctrl = null,
    loading = false,
    wantPlay = false,
    started = false;
  let idx = 0,
    ended = false,
    lastTrack = "",
    cover = "",
    metaLoaded = false;
  const cache = {};

  const emit = (d) =>
    document.dispatchEvent(new CustomEvent("island:media", { detail: d }));
  const cur = () => ITEMS[idx];

  /* Spotify oEmbed (tên bài, ảnh bìa; nếu có thì cả author_name) */
  async function oembed(kind, id) {
    const key = kind + ":" + id;
    if (!cache[key]) {
      const url = "https://open.spotify.com/" + kind + "/" + id;
      const r = await fetch(
        "https://open.spotify.com/oembed?url=" + encodeURIComponent(url),
      );
      cache[key] = await r.json();
    }
    return cache[key];
  }

  /* ---------- Chế độ A: embed playlist ---------- */
  const showPlaylist = () =>
    emit({
      title: PLAYLIST.name,
      artist: PLAYLIST.owner,
      cover,
      current: 0,
      duration: 0,
    });

  async function loadCover() {
    try {
      const m = await oembed("playlist", PLAYLIST.id);
      if (m.thumbnail_url) {
        cover = m.thumbnail_url;
        if (!TRACK_COVER || !lastTrack) emit({ cover });
      }
    } catch {}
  }

  async function onTrack(uri) {
    if (!uri || uri === lastTrack || !uri.includes(":track:")) return;
    lastTrack = uri;
    let m;
    try {
      m = await oembed("track", uri.split(":")[2]);
    } catch {
      return;
    }
    if (uri !== lastTrack) return; // đã sang bài khác trong lúc chờ
    emit({
      title: m.title || PLAYLIST.name,
      artist:
        (ITEMS.find((i) => i.uri === uri) || {}).realArtist ||
        m.author_name ||
        "",
      cover: TRACK_COVER ? m.thumbnail_url || cover : cover,
    });
  }

  /* ---------- Chế độ B: hàng đợi tự quản ---------- */
  async function loadMeta(it) {
    try {
      const m = await oembed("track", it.uri.split(":")[2]);
      if (it.auto) {
        if (m.title) it.title = m.title;
        if (m.thumbnail_url) it.cover = m.thumbnail_url;
      }
      if (!it.realArtist && m.author_name) it.realArtist = m.author_name;
    } catch {}
  }

  function loadAllMeta() {
    if (metaLoaded) return;
    metaLoaded = true;
    ITEMS.forEach(async (it) => {
      await loadMeta(it);
      document.dispatchEvent(new CustomEvent("island:list"));
      if (cur() === it) emitItem(false);
    });
  }

  function emitItem(resetTime) {
    const it = cur();
    emit({
      title: it.title,
      artist: it.realArtist || "",
      cover: it.cover,
      index: idx,
      ...(resetTime ? { current: 0, duration: 0 } : {}),
    });
  }

  function go(n, autoplay = true) {
    idx = (n + ITEMS.length) % ITEMS.length; // vòng lại đầu / cuối như tab Spotify cũ
    ended = false;
    emitItem(true);
    if (!ctrl) {
      wantPlay = autoplay;
      start();
      return;
    }
    ctrl.loadUri(cur().uri);
    if (autoplay) {
      ctrl.play();
      started = true;
    }
  }

  /* ---------- Nạp Spotify iFrame API ---------- */
  let api = null,
    apiLoading = false;
  const queue = [];
  function withApi(cb) {
    if (api) return cb(api);
    queue.push(cb);
    if (apiLoading) return;
    apiLoading = true;
    window.onSpotifyIframeApiReady = (a) => {
      api = a;
      queue.splice(0).forEach((f) => f(a));
    };
    const s = document.createElement("script");
    s.src = "https://open.spotify.com/embed/iframe-api/v1";
    s.async = true;
    s.onerror = () => {
      apiLoading = false;
      queue.length = 0;
      s.remove();
    };
    document.head.append(s);
  }

  function onPlayback(e) {
    const d = e.data || {};
    // Chế độ B: bỏ qua sự kiện trễ của bài cũ ngay sau khi chuyển bài
    if (QUEUE && d.playingURI && d.playingURI !== cur().uri) return;
    emit({ playing: !d.isPaused && !d.isBuffering });
    if (d.duration > 0)
      emit({ current: d.position / 1000, duration: d.duration / 1000 });
    if (!QUEUE) {
      onTrack(d.playingURI);
      return;
    }
    if (!(d.duration > 0)) return;
    // Hết bài -> tự sang bài kế
    if (d.position < d.duration - 1500) ended = false;
    else if (!ended && d.position >= d.duration - END_GAP) {
      ended = true;
      go(idx + 1, true);
    }
  }

  function start() {
    if (ctrl || loading) return;
    const embed = document.querySelector("#island .isl-embed");
    if (!embed) return;
    loading = true;
    const startIdx = idx;
    // createController thay phần tử được truyền vào bằng iframe, nên truyền 1 thẻ con để giữ lại khung .isl-embed
    const slot = document.createElement("div");
    embed.append(slot);
    const opts = QUEUE
      ? { uri: ITEMS[startIdx].uri, width: 300, height: 80 }
      : { uri: "spotify:playlist:" + PLAYLIST.id, width: 340, height: 152 };
    withApi((API) => {
      API.createController(slot, opts, (c) => {
        ctrl = c;
        loading = false;
        c.addListener("playback_update", onPlayback);
        if (!QUEUE)
          c.addListener("playback_started", (e) =>
            onTrack(e.data && e.data.playingURI),
          );
        if (QUEUE && startIdx !== idx) c.loadUri(cur().uri); // người dùng đã bấm chuyển bài khi controller chưa sẵn sàng
        if (wantPlay) {
          c.play();
          started = true;
        }
      });
    });
  }

  /* ---------- Nối với Dynamic Island ---------- */
  document.addEventListener("island:show", () => {
    wantPlay = true;
    const isl = document.getElementById("island");
    isl?.classList.toggle("queue", QUEUE);
    isl?.classList.toggle("no-skip", !QUEUE);
    if (ctrl) {
      started && ctrl.resume ? ctrl.resume() : ctrl.play();
      started = true;
    } else {
      if (QUEUE) {
        emitItem(true);
        loadAllMeta();
      } else {
        showPlaylist();
        loadCover();
      }
      start();
    }
  });

  document.addEventListener("island:hide", () => {
    wantPlay = false;
    ctrl?.pause();
  });

  document.addEventListener("island:control", (e) => {
    const { action, time, index } = e.detail || {};
    if (action === "toggle") {
      if (ctrl) ctrl.togglePlay();
      else {
        wantPlay = true;
        start();
      }
    } else if (action === "seek") ctrl?.seek(time);
    else if (QUEUE && action === "prev") go(idx - 1, true);
    else if (QUEUE && action === "next") go(idx + 1, true);
    else if (QUEUE && action === "select" && Number.isInteger(index))
      go(index, true);
  });

  // Thu nhỏ trình duyệt xuống tablet / điện thoại: island ẩn nên dừng nhạc
  mq.addEventListener("change", (e) => {
    if (e.matches) ctrl?.pause();
  });
})();
