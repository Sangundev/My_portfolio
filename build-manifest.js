const fs = require("fs"),
  path = require("path");
const ROOT = "assets/photos",
  out = {};
for (const d of fs
  .readdirSync(ROOT, { withFileTypes: true })
  .filter((x) => x.isDirectory())) {
  const dir = path.join(ROOT, d.name);
  out[d.name] = fs
    .readdirSync(dir)
    .filter((f) => /^\d+\.(jpe?g|png|webp|mp4)$/i.test(f))
    .sort((a, b) => parseInt(a) - parseInt(b));

  for (const f of out[d.name]) {
    if (/\.mp4$/i.test(f)) continue;
    const thumb = path.join(dir, "thumbs", `${parseInt(f)}.webp`);
    if (!fs.existsSync(thumb)) console.log("Thiếu thumbnail:", thumb);
  }
}
fs.writeFileSync(path.join(ROOT, "manifest.json"), JSON.stringify(out));