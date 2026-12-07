// Chạy: node fetch-playlist.js [playlistId]
// Đọc trang embed của playlist (không cần tài khoản / token), lấy tên bài + nghệ sĩ,
// rồi in ra các dòng "link | nghệ sĩ" để dán thẳng vào TRACKS_TEXT trong js/apps/spotify.js.
// Cần Node 18+ (có sẵn fetch).
const fs = require("fs");

const ID = process.argv[2] || "6qInSAmUkoFbwVotBcoRIG";

async function main() {
  const res = await fetch(`https://open.spotify.com/embed/playlist/${ID}`, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
  });
  if (!res.ok) throw new Error("HTTP " + res.status + " khi tải trang embed");
  const html = await res.text();

  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) {
    fs.writeFileSync("debug-embed.html", html);
    throw new Error(
      "Không thấy __NEXT_DATA__ trong trang embed (Spotify có thể đã đổi cấu trúc). Đã lưu debug-embed.html",
    );
  }
  const data = JSON.parse(m[1]);

  // Duyệt toàn bộ JSON, gom mọi object có uri dạng spotify:track:... và có title
  const tracks = [];
  const seen = new Set();
  (function walk(o) {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) {
      o.forEach(walk);
      return;
    }
    if (
      typeof o.uri === "string" &&
      o.uri.startsWith("spotify:track:") &&
      typeof o.title === "string" &&
      !seen.has(o.uri)
    ) {
      seen.add(o.uri);
      let artist = "";
      if (typeof o.subtitle === "string") artist = o.subtitle;
      else if (Array.isArray(o.artists))
        artist = o.artists
          .map((a) => a && a.name)
          .filter(Boolean)
          .join(", ");
      tracks.push({
        id: o.uri.split(":")[2],
        title: o.title,
        artist: artist.replace(/\u00a0/g, " ").trim(),
      });
    }
    Object.values(o).forEach(walk);
  })(data);

  if (!tracks.length) {
    fs.writeFileSync("debug-embed.json", JSON.stringify(data, null, 2));
    throw new Error(
      "Không tìm thấy bài nào. Đã lưu debug-embed.json để kiểm tra cấu trúc.",
    );
  }

  const lines = tracks.map(
    (t) => `https://open.spotify.com/track/${t.id} | ${t.artist}`,
  );
  fs.writeFileSync("playlist-tracks.txt", lines.join("\n") + "\n");
  fs.mkdirSync("data", { recursive: true });
  fs.writeFileSync("data/playlist.json", JSON.stringify(tracks, null, 2));

  console.log(lines.join("\n"));
  console.log(
    `\nĐã lấy ${tracks.length} bài. Đã ghi playlist-tracks.txt và data/playlist.json`,
  );
}

main().catch((e) => {
  console.error("Lỗi:", e.message);
  process.exit(1);
});
