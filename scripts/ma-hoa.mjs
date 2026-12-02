// Mã hoá dữ liệu nội bộ trước khi đưa lên GitHub (repo kho-ai công khai).
// Đặt tệp gốc vào du-lieu-rieng/ (thư mục này KHÔNG lên git):
//   du-lieu-rieng/kpi-digital.html      bảng KPI Digital
//   du-lieu-rieng/tai-lieu/<tệp>        tài liệu nội bộ (pdf, docx, xlsx, md, html...)
//   du-lieu-rieng/data/<tệp>            dữ liệu (csv, xlsx, json...)
//   du-lieu-rieng/<mục>/_mo-ta.json     tuỳ chọn: { "tên tệp": "mô tả ngắn" }
// Chạy: node scripts/ma-hoa.mjs  -> ghi du-lieu-ma-hoa/ (được commit, chỉ là bản mã hoá)
// Khoá nằm trong .env.local (HUB_KHOA_DU_LIEU); lần đầu script tự tạo khoá và không in ra màn hình.
// Chép đúng dòng đó vào biến môi trường của dự án trên Vibe Host.
import { createCipheriv, createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, appendFileSync } from "node:fs";
import path from "node:path";

const GOC = path.resolve(import.meta.dirname, "..");
const RIENG = path.join(GOC, "du-lieu-rieng");
const RA = path.join(GOC, "du-lieu-ma-hoa");
const ENV = path.join(GOC, ".env.local");

function layKhoa() {
  const env = existsSync(ENV) ? readFileSync(ENV, "utf8") : "";
  const m = env.match(/^HUB_KHOA_DU_LIEU=(.+)$/m);
  if (m) return Buffer.from(m[1].trim(), "base64");
  const k = randomBytes(32);
  appendFileSync(ENV, `${env && !env.endsWith("\n") ? "\n" : ""}HUB_KHOA_DU_LIEU=${k.toString("base64")}\n`);
  console.log("Đã tạo khoá mới trong .env.local (dòng HUB_KHOA_DU_LIEU). Nhớ chép dòng đó vào Vibe Host.");
  return k;
}

const khoa = layKhoa();
if (khoa.length !== 32) throw new Error("HUB_KHOA_DU_LIEU trong .env.local không đúng 32 byte base64");

// Mã định danh không để lộ tên tệp; cố định theo đường dẫn để commit sau chỉ đổi tệp thật sự đổi
const maId = (duongDan) => createHash("sha256").update(khoa).update(duongDan).digest("hex").slice(0, 16);

function maHoa(du) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", khoa, iv);
  const than = Buffer.concat([c.update(du), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), than]);
}

rmSync(RA, { recursive: true, force: true });
mkdirSync(path.join(RA, "tep"), { recursive: true });

const mucLuc = { capNhat: Math.floor(Date.now() / 1000), kpi: null, "tai-lieu": [], data: [] };

function ghi(duongDan, du) {
  const id = maId(duongDan);
  writeFileSync(path.join(RA, "tep", `${id}.enc`), maHoa(du));
  return id;
}

const kpi = path.join(RIENG, "kpi-digital.html");
if (existsSync(kpi)) mucLuc.kpi = ghi("kpi-digital.html", readFileSync(kpi));

for (const muc of ["tai-lieu", "data"]) {
  const thuMuc = path.join(RIENG, muc);
  if (!existsSync(thuMuc)) continue;
  const moTaTep = path.join(thuMuc, "_mo-ta.json");
  const moTa = existsSync(moTaTep) ? JSON.parse(readFileSync(moTaTep, "utf8")) : {};
  for (const ten of readdirSync(thuMuc).sort((a, b) => a.localeCompare(b, "vi"))) {
    if (ten.startsWith("_") || ten.startsWith(".")) continue;
    const p = path.join(thuMuc, ten);
    const st = statSync(p);
    if (!st.isFile()) continue;
    const du = readFileSync(p);
    mucLuc[muc].push({
      id: ghi(`${muc}/${ten}`, du),
      ten,
      loai: path.extname(ten).slice(1).toLowerCase(),
      kichThuoc: du.length,
      moTa: moTa[ten] ?? null,
      ngay: Math.floor(st.mtimeMs / 1000),
    });
  }
}

writeFileSync(path.join(RA, "muc-luc.enc"), maHoa(Buffer.from(JSON.stringify(mucLuc))));
console.log(`Xong: KPI ${mucLuc.kpi ? "có" : "chưa có"}, ${mucLuc["tai-lieu"].length} tài liệu, ${mucLuc.data.length} tệp data.`);
