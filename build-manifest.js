const fs = require("fs"),
  path = require("path");
const ROOT = "assets/photos",
  out = {};
for (const d of fs
  .readdirSync(ROOT, { withFileTypes: true })
  .filter((x) => x.isDirectory())) {
  out[d.name] = fs
    .readdirSync(path.join(ROOT, d.name))
    .filter((f) => /^\d+\.(jpe?g|png|webp|mp4)$/i.test(f))
    .sort((a, b) => parseInt(a) - parseInt(b));
}
fs.writeFileSync(path.join(ROOT, "manifest.json"), JSON.stringify(out));
