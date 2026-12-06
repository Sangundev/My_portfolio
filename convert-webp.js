const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = __dirname;
const ASSETS = path.join(ROOT, 'assets');
const IMG_RE = /\.(png|jpe?g)$/i;
const CODE_RE = /\.(html|css|js|json)$/i;
const SKIP_DIRS = ['node_modules', '.git'];
const QUALITY = 80;
const MAX_SIDE = 16383; // giới hạn của WebP, có thể giảm xuống 4096 nếu muốn
const DRY = process.argv.includes('--dry');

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
  const outputs = new Set();
  let saved = 0;

  // 1. Chuyển sang WebP
  for (const img of images) {
    const out = img.replace(IMG_RE, '.webp');
    const rel = 'assets/' + path.relative(ASSETS, img).split(path.sep).join('/');

    if (outputs.has(out)) { console.log('⚠ trùng tên, bỏ qua:', rel); continue; }
    try {
      const buf = await sharp(img)
        .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: QUALITY })
        .toBuffer();
      const oldSize = fs.statSync(img).size;
      if (buf.length === 0) throw new Error('file rỗng');
      if (buf.length >= oldSize) { console.log('= WebP không nhẹ hơn, giữ nguyên:', rel); continue; }

      if (!DRY) fs.writeFileSync(out, buf);
      outputs.add(out);
      map.push([rel, rel.replace(IMG_RE, '.webp')]);
      converted.push(img);
      saved += oldSize - buf.length;
      console.log('✔', rel, `(${(oldSize / 1024).toFixed(0)}KB → ${(buf.length / 1024).toFixed(0)}KB)`);
    } catch (e) {
      console.log('✘ lỗi, giữ nguyên:', rel, e.message);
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
      if (!DRY) fs.writeFileSync(file, text);
      console.log('✎ sửa:', path.relative(ROOT, file));
    }
  }

  // 3. Xóa ảnh gốc đã chuyển thành công (có báo lỗi từng file)
  let deleted = 0;
  if (!DRY) {
    for (const f of converted) {
      try {
        fs.unlinkSync(f);
        deleted++;
        console.log('🗑 đã xóa:', path.relative(ROOT, f));
      } catch (e) {
        console.log('✘ không xóa được:', path.relative(ROOT, f), e.code);
      }
    }
  }

  console.log(`\n${DRY ? '[DRY RUN] ' : ''}Chuyển ${converted.length}/${images.length} ảnh, xóa ${deleted}, tiết kiệm ~${(saved / 1024 / 1024).toFixed(2)}MB`);
})();