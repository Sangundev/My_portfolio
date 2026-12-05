const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = __dirname;
const ASSETS = path.join(ROOT, 'assets');
const IMG_RE = /\.(png|jpe?g)$/i;      // muốn chỉ PNG thì đổi thành /\.png$/i
const CODE_RE = /\.(html|css|js|json)$/i;
const SKIP_DIRS = ['node_modules', '.git'];
const QUALITY = 80;

function walk(dir, test, out = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.includes(f.name)) continue;
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, test, out);
    else if (test.test(f.name)) out.push(p);
  }
  return out;
}

(async () => {
  const images = walk(ASSETS, IMG_RE);
  const map = [];
  const converted = [];

  // 1. Chuyển sang WebP
  for (const img of images) {
    const out = img.replace(IMG_RE, '.webp');
    try {
      await sharp(img).webp({ quality: QUALITY }).toFile(out);
      if (fs.statSync(out).size === 0) throw new Error('file rỗng');
      const rel = path.relative(ASSETS, img).split(path.sep).join('/');
      map.push([rel, rel.replace(IMG_RE, '.webp')]);
      converted.push(img);
      console.log('✔', rel);
    } catch (e) {
      console.log('✘ lỗi, giữ nguyên:', img, e.message);
    }
  }

  // 2. Sửa đường dẫn trong code
  const codeFiles = walk(ROOT, CODE_RE).filter(f => f !== __filename);
  for (const file of codeFiles) {
    let text = fs.readFileSync(file, 'utf8');
    const before = text;
    for (const [oldP, newP] of map) {
      text = text.split(oldP).join(newP);
      text = text.split(encodeURI(oldP)).join(encodeURI(newP));
    }
    if (text !== before) {
      fs.writeFileSync(file, text);
      console.log('✎ đã sửa:', path.relative(ROOT, file));
    }
  }

  // 3. Xóa ảnh gốc (chỉ những ảnh đã chuyển thành công)
  converted.forEach(f => fs.unlinkSync(f));

  console.log(`\nXong: chuyển và xóa ${converted.length}/${images.length} ảnh.`);
})();