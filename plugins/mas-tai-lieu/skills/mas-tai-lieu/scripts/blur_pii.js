// Làm mờ vùng chứa thông tin cá nhân trong ảnh chụp màn hình, và (tuỳ chọn) cắt sát nội dung.
// Cần `sharp` (npm install --cache <scratchpad>/npmcache sharp).
//
// Dùng:
//   node blur_pii.js <vào.png> <ra.png> '<json>'
// json: {"blur": [[left, top, width, height], ...], "crop": [left, top, width, height], "sigma": 14}
//   - blur: các vùng làm mờ, toạ độ pixel ảnh GỐC (làm trước khi cắt)
//   - crop: vùng giữ lại sau khi làm mờ (bỏ qua nếu không cần)
// Ví dụ:
//   node blur_pii.js image13.png buoc-11.png '{"blur":[[24,210,368,50],[413,210,368,50]]}'
//   node blur_pii.js image22.png buoc-15.png '{"blur":[[0,55,640,30],[585,326,115,26]],"crop":[28,115,1160,682]}'
const sharp = require('sharp');

async function main() {
  const [src, dst, json] = process.argv.slice(2);
  if (!src || !dst) {
    console.error("node blur_pii.js <vào.png> <ra.png> '{\"blur\":[[l,t,w,h]],\"crop\":[l,t,w,h]}'");
    process.exit(1);
  }
  const opt = json ? JSON.parse(json) : {};
  const sigma = opt.sigma || 14;
  const meta = await sharp(src).metadata();
  const comps = [];
  for (const [l, t, w, h] of opt.blur || []) {
    const W = Math.min(w, meta.width - l), H = Math.min(h, meta.height - t);
    if (W <= 0 || H <= 0) continue;
    const buf = await sharp(src).extract({ left: l, top: t, width: W, height: H }).blur(sigma).toBuffer();
    comps.push({ input: buf, left: l, top: t });
  }
  let img = await sharp(src).composite(comps).png().toBuffer();
  if (opt.crop) {
    const [l, t, w, h] = opt.crop;
    img = await sharp(img).extract({ left: l, top: t, width: Math.min(w, meta.width - l), height: Math.min(h, meta.height - t) }).png().toBuffer();
  }
  await sharp(img).toFile(dst);
  const out = await sharp(dst).metadata();
  console.log(`${dst} ${out.width}x${out.height}`);
}
main().catch(e => { console.error(e.message); process.exit(1); });
