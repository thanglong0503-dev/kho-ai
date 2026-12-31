// Kho dữ liệu nội bộ (KPI, báo cáo HTML, tài liệu, data). Repo kho-ai để công khai nên dữ liệu KHÔNG nằm trong mã nguồn:
// tệp được tải lên qua trang /quan-ly và ghi vào "thư mục lưu trữ riêng" của Vibe Host (còn nguyên sau mỗi lần triển khai).
// Thư mục mặc định ./du-lieu-luu (trên Vibe Host là /app/du-lieu-luu), đổi được bằng biến HUB_THU_MUC_LUU.
import { randomBytes } from "node:crypto";
import { mkdir, open, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { laTepSoan, TOI_DA_MB } from "@/lib/hien-tep";

// bao-cao: trang HTML (dashboard, biểu đồ, bảng tính phí…) xem ngay trong Hub như Power BI
export type Muc = "bao-cao" | "tai-lieu" | "data";
export const CAC_MUC: Muc[] = ["bao-cao", "tai-lieu", "data"];
// chiaSe: mã link công khai /chia-se/<mã> khi người quản trị bật chia sẻ; không có là chỉ người đăng nhập mới xem
// thuMuc: thư mục / chủ đề để lọc và tra cứu (ví dụ "Backtest", "Margin & phí"); null là "Chưa phân loại"
// cua: (chỉ với ảnh dán vào trang soạn thảo) id tài liệu chứa ảnh, xoá tài liệu thì xoá luôn ảnh
export type TepRieng = { id: string; ten: string; loai: string; kichThuoc: number; moTa: string | null; ngay: number; chiaSe?: string | null; thuMuc?: string | null; cua?: string | null };
// cayThuMuc: thư mục người quản trị tạo sẵn cho từng mục (giữ cả thư mục đang trống)
// anh: ảnh dán vào trang soạn thảo, không hiện trong danh sách tệp, chỉ mở được sau đăng nhập như tệp khác
export type MucLuc = { capNhat: number; kpi: TepRieng | null; "bao-cao": TepRieng[]; "tai-lieu": TepRieng[]; data: TepRieng[]; anh: TepRieng[]; cayThuMuc: Record<Muc, string[]> };

const THU_MUC = process.env.HUB_THU_MUC_LUU || path.join(process.cwd(), "du-lieu-luu");
const TEP_MUC_LUC = path.join(THU_MUC, "muc-luc.json");
const duongTep = (id: string) => path.join(THU_MUC, "tep", id);
// Chữ đọc sẵn từ tệp để tìm kiếm (src/lib/tim-kiem.ts)
export const THU_MUC_CHI_MUC = path.join(THU_MUC, "chi-muc");
export const duongChiMuc = (id: string) => path.join(THU_MUC_CHI_MUC, `${id}.json`);
const xoaKhoiDia = async (id: string) => {
  await rm(duongTep(id), { force: true });
  await rm(duongChiMuc(id), { force: true });
};
const rong = (): MucLuc => ({ capNhat: 0, kpi: null, "bao-cao": [], "tai-lieu": [], data: [], anh: [], cayThuMuc: { "bao-cao": [], "tai-lieu": [], data: [] } });

export async function docMucLuc(): Promise<MucLuc> {
  try {
    const doc = JSON.parse(await readFile(TEP_MUC_LUC, "utf8")) as Partial<MucLuc>;
    const r = rong();
    return { ...r, ...doc, cayThuMuc: { ...r.cayThuMuc, ...(doc.cayThuMuc ?? {}) } };
  } catch {
    return rong();
  }
}

// Ghi qua tệp tạm rồi đổi tên để không bao giờ để lại mục lục ghi dở
async function ghiMucLuc(ml: MucLuc) {
  ml.capNhat = Math.floor(Date.now() / 1000);
  await mkdir(THU_MUC, { recursive: true });
  const tam = `${TEP_MUC_LUC}.${randomBytes(4).toString("hex")}.tam`;
  await writeFile(tam, JSON.stringify(ml, null, 1));
  await rename(tam, TEP_MUC_LUC);
}

// Ghi lần lượt từng thao tác để hai người tải lên cùng lúc không đè mục lục của nhau
let hangDoi: Promise<unknown> = Promise.resolve();
function lanLuot<T>(viec: () => Promise<T>): Promise<T> {
  const kq = hangDoi.then(viec, viec);
  hangDoi = kq.catch(() => {});
  return kq;
}

export const loaiTep = (ten: string) => path.extname(ten).slice(1).toLowerCase();
export const laHtml = (loai: string) => loai === "html" || loai === "htm";
// Tên thư mục gọn: bỏ ký tự điều khiển và khoảng trắng thừa, tối đa 60 ký tự
export const gonThuMuc = (s: unknown) => String(s ?? "").replace(/[\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, 60) || null;

const tatCaTep = (ml: MucLuc) => [...ml["bao-cao"], ...ml["tai-lieu"], ...ml.data, ...ml.anh, ...(ml.kpi ? [ml.kpi] : [])];
const timMuc = (ml: MucLuc, id: string): Muc | "kpi" | "anh" | null =>
  ml.kpi?.id === id ? "kpi" : ml.anh.some((t) => t.id === id) ? "anh" : (CAC_MUC.find((m) => ml[m].some((t) => t.id === id)) ?? null);

// ---- Tệp đang tải lên ----
// Trình duyệt gửi tệp thành từng phần nhỏ, ghi nối vào tệp tạm; đủ phần rồi mới đưa vào kho (đổi chỗ, không đọc lại vào bộ nhớ)
export const KICH_THUOC_TOI_DA = TOI_DA_MB * 1024 * 1024;
const THU_MUC_TAM = path.join(THU_MUC, "dang-tai");
const duongTam = (ma: string) => path.join(THU_MUC_TAM, ma);

export async function ghiPhanTam(ma: string, tu: number, phan: Buffer) {
  await mkdir(THU_MUC_TAM, { recursive: true });
  if (tu === 0) {
    // Dọn các lượt tải lên bỏ dở từ hôm trước
    for (const x of await readdir(THU_MUC_TAM)) {
      const s = await stat(duongTam(x)).catch(() => null);
      if (s && Date.now() - s.mtimeMs > 86400000) await rm(duongTam(x), { force: true });
    }
    await writeFile(duongTam(ma), phan);
    return true;
  }
  const f = await open(duongTam(ma), "r+").catch(() => null);
  if (!f) return false;
  try {
    // Gửi lại một phần đã nhận thì ghi đè đúng chỗ; thiếu phần ở giữa thì từ chối
    if ((await f.stat()).size < tu) return false;
    await f.write(phan, 0, phan.length, tu);
    return true;
  } finally {
    await f.close();
  }
}

export const xoaTepTam = (ma: string) => rm(duongTam(ma), { force: true });

// Chuyển tệp vừa tải lên xong sang chỗ khác trong thư mục lưu trữ (mục Đăng bài giữ video riêng). Trả dung lượng, hoặc null nếu tệp thiếu phần
export async function chuyenTepTam(ma: string, kichThuoc: number, den: string) {
  const s = await stat(duongTam(ma)).catch(() => null);
  if (!s || !s.size || s.size !== kichThuoc) return null;
  await rename(duongTam(ma), den);
  return s.size;
}

export async function luuTepTam(muc: Muc | "kpi", ten: string, ma: string, kichThuoc: number, moTa: string | null, thuMuc: string | null) {
  const s = await stat(duongTam(ma)).catch(() => null);
  if (!s || !s.size || s.size !== kichThuoc) return null;
  return luuTep(muc, ten, { tam: duongTam(ma), kichThuoc: s.size }, moTa, thuMuc);
}

// nguon: nội dung có sẵn trong bộ nhớ, hoặc tệp tạm vừa tải lên xong
export function luuTep(muc: Muc | "kpi", ten: string, nguon: Buffer | { tam: string; kichThuoc: number }, moTa: string | null, thuMuc: string | null = null) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    const id = randomBytes(8).toString("hex");
    await mkdir(path.join(THU_MUC, "tep"), { recursive: true });
    if (Buffer.isBuffer(nguon)) await writeFile(duongTep(id), nguon);
    else await rename(nguon.tam, duongTep(id));
    const tep: TepRieng = { id, ten, loai: loaiTep(ten), kichThuoc: Buffer.isBuffer(nguon) ? nguon.length : nguon.kichThuoc, moTa, ngay: Math.floor(Date.now() / 1000), thuMuc };
    let cu: TepRieng | null = null;
    if (muc === "kpi") {
      cu = ml.kpi;
      // Cập nhật bảng mới vẫn giữ link chia sẻ cũ
      tep.chiaSe = cu?.chiaSe ?? null;
      ml.kpi = tep;
    } else {
      // Trùng tên trong cùng mục thì coi là thay bản mới: giữ link chia sẻ cũ (link đã gửi mở ra bản mới),
      // giữ thư mục và mô tả cũ nếu lần này để trống
      const i = ml[muc].findIndex((t) => t.ten === ten);
      if (i >= 0) {
        cu = ml[muc][i];
        tep.chiaSe = cu.chiaSe ?? null;
        tep.thuMuc = thuMuc ?? cu.thuMuc ?? null;
        tep.moTa = moTa ?? cu.moTa;
        ml[muc].splice(i, 1);
      }
      ml[muc].unshift(tep);
    }
    await ghiMucLuc(ml);
    if (cu) await xoaKhoiDia(cu.id);
    return tep;
  });
}

// Sửa thư mục và mô tả của một tệp (không đổi nội dung, không đổi link chia sẻ)
export function suaTep(id: string, thuMuc: string | null, moTa: string | null) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    const tep = CAC_MUC.flatMap((m) => ml[m]).find((t) => t.id === id);
    if (!tep) return false;
    tep.thuMuc = thuMuc;
    tep.moTa = moTa;
    await ghiMucLuc(ml);
    return true;
  });
}

export function xoaTep(id: string) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    const muc = timMuc(ml, id);
    if (!muc) return false;
    if (muc === "kpi") ml.kpi = null;
    else ml[muc] = ml[muc].filter((t) => t.id !== id);
    // Xoá tài liệu soạn trên web thì xoá luôn ảnh đã dán vào nó
    const anhKem = ml.anh.filter((t) => t.cua === id);
    ml.anh = ml.anh.filter((t) => t.cua !== id);
    await ghiMucLuc(ml);
    for (const t of [{ id }, ...anhKem]) await xoaKhoiDia(t.id);
    return true;
  });
}

// Nhiều tệp một lượt, ghi mục lục đúng một lần. Chỉ tính tệp còn trong kho; trả về số tệp đã xử lý.
export function chuyenNhieu(ids: string[], thuMuc: string | null) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    const co = new Set(ids);
    const ds = CAC_MUC.flatMap((m) => ml[m]).filter((t) => co.has(t.id));
    for (const t of ds) t.thuMuc = thuMuc;
    if (ds.length) await ghiMucLuc(ml);
    return ds.length;
  });
}

export function xoaNhieu(ids: string[]) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    const co = new Set(ids);
    const ds = CAC_MUC.flatMap((m) => ml[m]).filter((t) => co.has(t.id));
    if (!ds.length) return 0;
    const bo = new Set(ds.map((t) => t.id));
    const anhKem = ml.anh.filter((t) => t.cua && bo.has(t.cua));
    for (const m of CAC_MUC) ml[m] = ml[m].filter((t) => !bo.has(t.id));
    ml.anh = ml.anh.filter((t) => !(t.cua && bo.has(t.cua)));
    await ghiMucLuc(ml);
    for (const t of [...ds, ...anhKem]) await xoaKhoiDia(t.id);
    return ds.length;
  });
}

export async function docTep(id: string): Promise<{ tep: TepRieng; muc: Muc | "kpi" | "anh"; noiDung: Buffer } | null> {
  if (!/^[a-f0-9]{16}$/.test(id)) return null;
  const ml = await docMucLuc();
  const muc = timMuc(ml, id);
  const tep = tatCaTep(ml).find((t) => t.id === id);
  if (!tep || !muc) return null;
  try {
    return { tep, muc, noiDung: await readFile(duongTep(id)) };
  } catch {
    return null;
  }
}

// Bật/tắt link công khai cho một tệp. Bật lại sau khi tắt sẽ ra mã mới, link cũ hết hiệu lực.
export function datChiaSe(id: string, bat: boolean) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    const tep = tatCaTep(ml).find((t) => t.id === id);
    if (!tep) return null;
    tep.chiaSe = bat ? (tep.chiaSe ?? randomBytes(12).toString("base64url")) : null;
    await ghiMucLuc(ml);
    return tep.chiaSe;
  });
}

export async function docTepChiaSe(ma: string) {
  if (!/^[A-Za-z0-9_-]{16}$/.test(ma)) return null;
  const ml = await docMucLuc();
  const tep = tatCaTep(ml).find((t) => t.chiaSe === ma);
  return tep ? docTep(tep.id) : null;
}

const sapTen = (a: string, b: string) => a.localeCompare(b, "vi");

// Mọi thư mục đang dùng ở mọi mục (để gợi ý khi tải lên)
export const dsThuMuc = (ml: MucLuc) => [...new Set(CAC_MUC.flatMap((m) => thuMucCua(ml, m)))].sort(sapTen);

// Thư mục của một mục: thư mục tạo sẵn (kể cả trống) và thư mục đang có tệp
export const thuMucCua = (ml: MucLuc, muc: Muc) =>
  [...new Set([...(ml.cayThuMuc[muc] ?? []), ...ml[muc].map((t) => t.thuMuc).filter((x): x is string => !!x)])].sort(sapTen);

export function taoThuMuc(muc: Muc, ten: string) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    if (thuMucCua(ml, muc).some((x) => x.toLowerCase() === ten.toLowerCase())) return false;
    ml.cayThuMuc[muc] = [...(ml.cayThuMuc[muc] ?? []), ten];
    await ghiMucLuc(ml);
    return true;
  });
}

// Đổi tên thư mục: đổi luôn trên mọi tệp trong thư mục đó
export function doiTenThuMuc(muc: Muc, cu: string, moi: string) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    if (!thuMucCua(ml, muc).includes(cu)) return false;
    if (cu.toLowerCase() !== moi.toLowerCase() && thuMucCua(ml, muc).some((x) => x.toLowerCase() === moi.toLowerCase())) return false;
    ml.cayThuMuc[muc] = [...new Set((ml.cayThuMuc[muc] ?? []).map((x) => (x === cu ? moi : x)).concat(moi))];
    for (const t of ml[muc]) if (t.thuMuc === cu) t.thuMuc = moi;
    await ghiMucLuc(ml);
    return true;
  });
}

// Xoá thư mục: KHÔNG xoá tệp, các tệp bên trong chuyển về "Chưa phân loại"
export function xoaThuMuc(muc: Muc, ten: string) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    ml.cayThuMuc[muc] = (ml.cayThuMuc[muc] ?? []).filter((x) => x !== ten);
    for (const t of ml[muc]) if (t.thuMuc === ten) t.thuMuc = null;
    await ghiMucLuc(ml);
    return true;
  });
}

// ---- Tài liệu soạn ngay trên web (trang văn bản .hdoc, bảng tính .hsheet) ----
// Lưu như mọi tệp trong mục "tai-lieu" (có thư mục, tìm kiếm, chia sẻ), nội dung là JSON.
export { laTepSoan } from "@/lib/hien-tep";

// Tên không trùng trong mục: "Báo cáo.hdoc" đã có thì thành "Báo cáo (2).hdoc" (luuTep coi trùng tên là thay bản mới)
function tenKhongTrung(ds: TepRieng[], ten: string, boQua?: string) {
  const co = (x: string) => ds.some((t) => t.id !== boQua && t.ten.toLowerCase() === x.toLowerCase());
  if (!co(ten)) return ten;
  const duoi = path.extname(ten);
  const goc = ten.slice(0, ten.length - duoi.length);
  for (let i = 2; ; i++) if (!co(`${goc} (${i})${duoi}`)) return `${goc} (${i})${duoi}`;
}

export function taoTepSoan(ten: string, noiDung: Buffer, thuMuc: string | null) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    const id = randomBytes(8).toString("hex");
    await mkdir(path.join(THU_MUC, "tep"), { recursive: true });
    await writeFile(duongTep(id), noiDung);
    const tep: TepRieng = { id, ten: tenKhongTrung(ml["tai-lieu"], ten), loai: loaiTep(ten), kichThuoc: noiDung.length, moTa: null, ngay: Math.floor(Date.now() / 1000), thuMuc };
    ml["tai-lieu"].unshift(tep);
    await ghiMucLuc(ml);
    return tep;
  });
}

// Lưu bản mới của tài liệu soạn: giữ nguyên id (link đang mở, link chia sẻ, ảnh kèm vẫn dùng được), đổi tên nếu có
export function ghiTepSoan(id: string, noiDung: Buffer, tenMoi: string | null) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    const tep = ml["tai-lieu"].find((t) => t.id === id);
    if (!tep || !laTepSoan(tep.loai)) return null;
    const tam = `${duongTep(id)}.${randomBytes(4).toString("hex")}.tam`;
    await writeFile(tam, noiDung);
    await rename(tam, duongTep(id));
    if (tenMoi) tep.ten = tenKhongTrung(ml["tai-lieu"], `${tenMoi}.${tep.loai}`, id);
    tep.kichThuoc = noiDung.length;
    tep.ngay = Math.floor(Date.now() / 1000);
    await ghiMucLuc(ml);
    return tep;
  });
}

// Ảnh dán vào trang soạn thảo: lưu trên máy chủ như tệp khác, gắn với tài liệu chứa nó
export function luuAnhSoan(cua: string, loai: string, noiDung: Buffer) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    if (!ml["tai-lieu"].some((t) => t.id === cua && t.loai === "hdoc")) return null;
    const id = randomBytes(8).toString("hex");
    await mkdir(path.join(THU_MUC, "tep"), { recursive: true });
    await writeFile(duongTep(id), noiDung);
    const tep: TepRieng = { id, ten: `anh-${id}.${loai}`, loai, kichThuoc: noiDung.length, moTa: null, ngay: Math.floor(Date.now() / 1000), cua };
    ml.anh.push(tep);
    await ghiMucLuc(ml);
    return tep;
  });
}
