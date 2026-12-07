/* Dynamic Island: player Spotify ở giữa menubar (chỉ desktop).
   - Bấm icon Spotify ở dock: bung ra + phát nhạc; bấm lại khi đang bung: tắt hẳn + tạm dừng
   - Bấm ra ngoài: thu về pill nhỏ; bấm pill: bung lại
   - Nút ☰: mở danh sách bài; bấm một bài để phát
   - Ctrl + ↑ (Mission Control): island thành một tab nhỏ có ✕ để tắt nhạc

   Nhận dữ liệu: "island:media" { title, artist, cover, playing, current, duration, index }
   Nhận thêm:    "island:list" (danh sách bài vừa cập nhật tên / ảnh)
   Gửi lệnh:     "island:control" { action: "prev" | "toggle" | "next" | "seek" | "select", time?, index? }
   Gửi trạng thái: "island:show" / "island:hide" */
(() => {
  "use strict";

  const S = {
    title: "Spotify",
    artist: "",
    cover: "",
    playing: false,
    current: 0,
    duration: 0,
    index: 0,
  };
  let state = "hidden"; // hidden | mini | full
  let listOpen = false;

  const ICON = {
    prev: '<svg viewBox="0 0 24 24"><path d="M11 6.5v11L3.5 12 11 6.5zM20.5 6.5v11L13 12l7.5-5.5z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M13 6.5v11l7.5-5.5L13 6.5zM3.5 6.5v11L11 12 3.5 6.5z"/></svg>',
    play: '<svg class="ic-play" viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5L7 4.5z"/></svg>',
    pause:
      '<svg class="ic-pause" viewBox="0 0 24 24"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2"/></svg>',
    list: '<svg viewBox="0 0 24 24"><rect x="3" y="5.8" width="2.6" height="2.4" rx=".7"/><rect x="8" y="5.8" width="13" height="2.4" rx="1.2"/><rect x="3" y="10.8" width="2.6" height="2.4" rx=".7"/><rect x="8" y="10.8" width="13" height="2.4" rx="1.2"/><rect x="3" y="15.8" width="2.6" height="2.4" rx=".7"/><rect x="8" y="15.8" width="13" height="2.4" rx="1.2"/></svg>',
    close:
      '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 3l6 6m0-6L3 9"/></svg>',
    more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    spotify:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><g fill="none" stroke="#161616" stroke-width="1.8" stroke-linecap="round"><path d="M6.5 9.3c3.6-1 7.6-.6 10.6 1.2"/><path d="M7.2 12.6c3-.8 6.3-.4 8.8 1.1"/><path d="M8 15.6c2.4-.6 4.7-.3 6.6.9"/></g></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',
    share:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.4"/><circle cx="17.5" cy="6" r="2.4"/><circle cx="17.5" cy="18" r="2.4"/><path d="M8.2 10.9l7.1-3.8M8.2 13.1l7.1 3.8"/></svg>',
  };
  const WAVE = "<span class='isl-wave'><i></i><i></i><i></i><i></i></span>";
  const ART =
    '<span class="isl-art"><img alt="" draggable="false" hidden></span>';

  /* ---------- Island ---------- */
  const root = document.createElement("div");
  root.id = "island";
  root.setAttribute("role", "button");
  root.setAttribute("aria-label", "Spotify");
  root.innerHTML =
    `<div class="isl-mini">${ART}${WAVE}</div>` +
    `<div class="isl-full">
       <div class="isl-top">${ART}
         <div class="isl-meta"><b class="isl-title"></b><span class="isl-artist"></span></div>${WAVE}
       </div>
       <div class="isl-prog"><time class="isl-cur">0:00</time><div class="isl-bar"><i></i></div><time class="isl-left">-0:00</time></div>
       <div class="isl-ctrl">
         <button type="button" class="isl-list-btn" data-act="list" aria-label="Playlist" aria-pressed="false">${ICON.list}</button>
         <button type="button" data-act="prev" aria-label="Previous">${ICON.prev}</button>
         <button type="button" data-act="toggle" aria-label="Play / Pause">${ICON.play}${ICON.pause}</button>
         <button type="button" data-act="next" aria-label="Next">${ICON.next}</button>
         <button type="button" class="isl-more-btn" data-act="more" aria-label="More">${ICON.more}</button>
       </div>
     </div>
     <div class="isl-more" aria-hidden="true">
       <button type="button" class="im-x" data-more="close" aria-label="Close">${ICON.close}</button>
       <div class="im-menu">
         <button type="button" data-more="play">${ICON.spotify}<span>Play on Spotify</span></button>
         <button type="button" data-more="save">${ICON.plus}<span>Save on Spotify</span></button>
         <button type="button" data-more="copy">${ICON.share}<span>Copy link</span></button>
       </div>
       <small><a href="https://www.spotify.com/legal/privacy-policy/" target="_blank" rel="noopener">Privacy Policy</a> • <a href="https://www.spotify.com/legal/end-user-agreement/" target="_blank" rel="noopener">Terms &amp; Conditions</a></small>
     </div>
     <div class="isl-list"><ul class="isl-tracks" aria-label="Playlist"></ul><div class="isl-embed"></div></div>`;
  document.body.append(root);

  /* ---------- Tab trong Mission Control (Ctrl + ↑) ---------- */
  const tab = document.createElement("div");
  tab.id = "island-tab";
  tab.setAttribute("role", "button");
  tab.setAttribute("aria-label", "Spotify");
  tab.innerHTML = `<button type="button" class="it-x" aria-label="Tắt nhạc">${ICON.close}</button>${ART}<span class="it-t"></span>${WAVE}`;
  document.body.append(tab);

  const $ = (s) => root.querySelector(s);
  const imgs = root.querySelectorAll(
    ".isl-mini .isl-art img, .isl-top .isl-art img",
  );
  const tabImg = tab.querySelector(".isl-art img");
  const tabTitle = tab.querySelector(".it-t");
  const elTitle = $(".isl-title");
  const elArtist = $(".isl-artist");
  const elCur = $(".isl-cur");
  const elLeft = $(".isl-left");
  const elBar = $(".isl-bar");
  const elFill = $(".isl-bar i");
  const elTracks = $(".isl-tracks");
  const listBtn = $(".isl-list-btn");

  const fmt = (s) => {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };

  const setImg = (im, src) => {
    if (src) {
      if (im.getAttribute("src") !== src) im.src = src;
      im.hidden = false;
    } else {
      im.removeAttribute("src");
      im.hidden = true;
    }
  };

  function render() {
    root.classList.toggle("playing", !!S.playing);
    tab.classList.toggle("playing", !!S.playing);
    elTitle.textContent = S.title || "Spotify";
    elArtist.textContent = S.artist || "";
    tabTitle.textContent = S.title || "Spotify";
    imgs.forEach((im) => setImg(im, S.cover));
    setImg(tabImg, S.cover);
    renderTime();
  }

  function renderTime() {
    const d = S.duration || 0;
    const c = Math.min(S.current || 0, d || S.current || 0);
    elCur.textContent = fmt(c);
    elLeft.textContent = "-" + fmt(d - c);
    elFill.style.width = d ? Math.min(100, (c / d) * 100) + "%" : "0%";
  }

  /* ---------- Danh sách bài ---------- */
  function renderList() {
    const items = (window.SpotifyData && window.SpotifyData.ITEMS) || [];
    elTracks.textContent = "";
    items.forEach((it, i) => {
      const li = document.createElement("li");
      li.className = "isl-trk";
      li.dataset.i = String(i);
      li.innerHTML = `<span class="isl-n"></span>${WAVE}<span class="isl-tt"><b></b><small></small></span>`;
      li.querySelector(".isl-n").textContent = String(i + 1);
      li.querySelector("b").textContent = it.title || "";
      li.querySelector("small").textContent = it.realArtist || it.artist || "";
      elTracks.append(li);
    });
    markCurrent(false);
  }

  function markCurrent(scroll) {
    [...elTracks.children].forEach((li, i) =>
      li.classList.toggle("on", i === S.index),
    );
    const cur = elTracks.children[S.index];
    if (scroll && cur)
      elTracks.scrollTo({
        top: Math.max(0, cur.offsetTop - 6),
        behavior: "smooth",
      });
  }

  function setList(on) {
    listOpen = !!on && state === "full";
    root.classList.toggle("list", listOpen);
    listBtn.classList.toggle("on", listOpen);
    listBtn.setAttribute("aria-pressed", String(listOpen));
    if (listOpen) {
      renderList();
      requestAnimationFrame(() => markCurrent(true));
    }
  }

  elTracks.addEventListener("click", (e) => {
    const li = e.target.closest(".isl-trk");
    if (!li) return;
    e.stopPropagation();
    send("select", { index: +li.dataset.i });
  });

  document.addEventListener("island:list", () => {
    if (listOpen) renderList();
  });

  /* ---------- Chấm "đang chạy" ở dock ---------- */
  const dockIcon = () =>
    document.querySelector('#dock .dock-icon[data-open="spotify"]');
  const syncDot = () => {
    const ic = dockIcon();
    if (ic) ic.classList.toggle("running", state !== "hidden");
  };
  // window-manager.js (refresh) hay gỡ class "running" vì Spotify không còn cửa sổ -> đặt lại
  const dockEl = document.getElementById("dock");
  if (dockEl) {
    new MutationObserver(() => {
      const ic = dockIcon();
      if (ic && state !== "hidden" && !ic.classList.contains("running"))
        ic.classList.add("running");
    }).observe(dockEl, {
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });
  }

  /* ---------- Mission Control: island biến thành tab có ✕ ---------- */
  const inMc = () => document.body.classList.contains("mc-active");
  function syncMc() {
    const on = inMc() && state !== "hidden";
    tab.classList.toggle("on", on);
    if (on && state === "full") setState("mini");
  }
  new MutationObserver(syncMc).observe(document.body, {
    attributes: true,
    attributeFilter: ["class"],
  });

  tab.addEventListener("click", (e) => {
    e.stopPropagation();
    if (e.target.closest(".it-x")) {
      hide();
      return;
    }
    window.WM?.overview(); // thoát Mission Control
    setState("full");
  });

  /* ---------- Trạng thái ---------- */
  function setState(next) {
    if (next === state) return;
    state = next;
    root.dataset.state = next;
    root.setAttribute("aria-expanded", String(next === "full"));
    if (next !== "full") {
      setList(false);
      setMore(false);
    }
    syncDot();
    syncMc();
  }

  function hide() {
    setState("hidden");
    document.dispatchEvent(new CustomEvent("island:hide"));
  }

  function toggle() {
    if (state === "full") hide();
    else if (state === "mini") setState("full");
    else {
      setState("full");
      document.dispatchEvent(new CustomEvent("island:show"));
    }
  }

  /* ---------- Dữ liệu nhạc ---------- */
  document.addEventListener("island:media", (e) => {
    const d = e.detail || {};
    Object.assign(S, d);
    render();
    if (listOpen && "index" in d) markCurrent(true);
  });

  // Tiến độ chạy mượt giữa 2 lần spotify-player báo
  setInterval(() => {
    if (state !== "full" || !S.playing) return;
    S.current = Math.min((S.current || 0) + 0.25, S.duration || Infinity);
    renderTime();
  }, 250);

  /* ---------- Điều khiển ---------- */
  const send = (action, extra) =>
    document.dispatchEvent(
      new CustomEvent("island:control", { detail: { action, ...extra } }),
    );

  root.querySelectorAll(".isl-ctrl button").forEach((b) =>
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      if (b.dataset.act === "list") setList(!listOpen);
      else if (b.dataset.act === "more") setMore(true);
      else send(b.dataset.act);
    }),
  );

  elBar.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!S.duration) return;
    const r = elBar.getBoundingClientRect();
    const t =
      Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * S.duration;
    S.current = t;
    renderTime();
    send("seek", { time: t });
  });

  // Bấm pill nhỏ -> bung
  root.addEventListener("click", () => {
    if (state === "mini") setState("full");
  });

  /* Chặn click vào icon Spotify (dock, Spotlight, phím Enter) ở pha capture,
     nên window-manager.js không còn mở cửa sổ cũ trên desktop */
  document.addEventListener(
    "click",
    (e) => {
      if (!e.target.closest || !e.target.closest('[data-open="spotify"]'))
        return;
      if (matchMedia("(max-width: 1024px)").matches) return; // mobile / tablet vẫn dùng cửa sổ cũ
      e.preventDefault();
      e.stopPropagation();
      if (inMc()) window.WM?.overview();
      toggle();
    },
    true,
  );

  /* ---------- Bấm ra ngoài / Esc -> thu nhỏ ---------- */
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest('.dock-icon[data-open="spotify"]')) return; // để bấm dock tắt hẳn island
    if (state === "full" && !root.contains(e.target)) setState("mini");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state === "full") setState("mini");
  });

  root.querySelectorAll('[data-act="prev"],[data-act="next"]').forEach((b) => {
    b.disabled = !!(window.SpotifyData && window.SpotifyData.SINGLE);
  });
  /* ---------- Menu ⋯ (Play / Save / Copy link) ---------- */
  const more = $(".isl-more");
  function setMore(on) {
    root.classList.toggle("more", !!on);
    more.setAttribute("aria-hidden", String(!on));
  }
  function currentUrl() {
    const D = window.SpotifyData;
    const it = D && D.ITEMS && D.ITEMS[S.index];
    if (it && it.uri && it.uri.startsWith("spotify:track:"))
      return "https://open.spotify.com/track/" + it.uri.split(":")[2];
    return D && D.PLAYLIST
      ? "https://open.spotify.com/playlist/" + D.PLAYLIST.id
      : "https://open.spotify.com";
  }
  more.addEventListener("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("[data-more]");
    if (!b) return;
    const act = b.dataset.more;
    if (act === "close") setMore(false);
    else if (act === "play" || act === "save") {
      window.open(currentUrl(), "_blank", "noopener");
      setMore(false);
    } else if (act === "copy") {
      const url = currentUrl();
      const ok = () => {
        const sp = b.querySelector("span"),
          old = sp.textContent;
        sp.textContent = "Copied!";
        setTimeout(() => {
          sp.textContent = old;
          setMore(false);
        }, 800);
      };
      const fallback = () => {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.append(ta);
        ta.select();
        try {
          document.execCommand("copy");
          ok();
        } catch {}
        ta.remove();
      };
      if (navigator.clipboard && navigator.clipboard.writeText)
        navigator.clipboard.writeText(url).then(ok, fallback);
      else fallback();
    }
  });

  window.Island = {
    toggle,
    open: () => {
      if (state === "hidden") toggle();
    }, // đã mở rồi thì không làm gì
    close: () => {
      if (state !== "hidden") hide();
    }, // tắt hẳn + tạm dừng nhạc
    set: (d) =>
      document.dispatchEvent(new CustomEvent("island:media", { detail: d })),
  };
  render();
})();
