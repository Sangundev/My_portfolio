const fs = require("fs");
const path = require("path");

const IMG_RE = /\.(png|jpe?g)$/i;
const CODE_RE = /\.(html|css|js|json)$/i;
const SKIP_DIRS = ["node_modules", ".git"];
const SKIP_FILES = ["package-lock.json"];
const YES = process.argv.includes("--yes");

function findRoot() {
  let dir = __dirname;
  for (let i = 0; i < 4; i++) {
    if (fs.existsSync(path.join(dir, "assets"))) return dir;
    dir = path.dirname(dir);
  }
  return __dirname;
}
const ROOT = findRoot();
const ASSETS = path.join(ROOT, "assets");
const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");

function walk(dir, test, out = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.includes(f.name)) continue;
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, test, out);
    else if (test.test(f.name) && !SKIP_FILES.includes(f.name)) out.push(p);
  }
  return out;
}

if (!fs.existsSync(ASSETS)) {
  console.log("Không thấy thư mục assets tại", ROOT);
  process.exit(1);
}

const codeText = walk(ROOT, CODE_RE)
  .filter((f) => f !== __filename)
  .map((f) => fs.readFileSync(f, "utf8"))
  .join("\n")
  .toLowerCase();

const candidates = [],
  stillUsed = [],
  noTwin = [];
for (const img of walk(ASSETS, IMG_RE)) {
  const twin = img.replace(IMG_RE, ".webp");
  const r = rel(img);
  const hasTwin = fs.existsSync(twin) && fs.statSync(twin).size > 0;
  if (!hasTwin) {
    noTwin.push(r);
    continue;
  }
  const key = r.toLowerCase();
  if (codeText.includes(key) || codeText.includes(encodeURI(r).toLowerCase()))
    stillUsed.push(r);
  else candidates.push(img);
}

console.log(
  `\nẢnh gốc có bản .webp và không còn được code nhắc tới: ${candidates.length}`,
);
candidates.forEach((f) => console.log("  ·", rel(f)));

if (stillUsed.length) {
  console.log(
    `\n⚠ Còn được code nhắc tới, KHÔNG xóa (${stillUsed.length}). Sửa link sang .webp trước:`,
  );
  stillUsed.forEach((r) => console.log("  ·", r));
}
if (noTwin.length) {
  console.log(`\nChưa có bản .webp, giữ nguyên (${noTwin.length}):`);
  noTwin.forEach((r) => console.log("  ·", r));
}

if (!YES) {
  console.log("\n[XEM TRƯỚC] chưa xóa gì. Thêm --yes để xóa thật.");
} else {
  let n = 0;
  for (const f of candidates) {
    try {
      fs.unlinkSync(f);
      n++;
      console.log("🗑 đã xóa:", rel(f));
    } catch (e) {
      console.log(
        "✘ không xóa được:",
        rel(f),
        e.code,
        "(đóng file đang mở trong VS Code / trình xem ảnh rồi chạy lại)",
      );
    }
  }
  console.log(`\nĐã xóa ${n}/${candidates.length} ảnh gốc.`);
}
