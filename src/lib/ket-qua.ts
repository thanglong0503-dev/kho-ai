// Kho kết quả của agent: tệp kết quả từng bước (bản tin .md, bảng .json/.csv, deck .pdf/.pptx…) do agent tải lên khi báo cáo,
// để người quản lý mở xem ngay trên Hub thay vì phải hỏi qua Claude. Lưu trong thư mục lưu trữ riêng của Vibe Host.
// Giới hạn: mỗi tệp 20 MB, cả kho 500 MB; tệp trùng nội dung (cùng mã băm) chỉ lưu một lần.
import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const THU_MUC = process.env.HUB_THU_MUC_LUU || path.join(process.cwd(), "du-lieu-luu");
const THU_MUC_TEP = path.join(THU_MUC, "ket-qua");
const TEP_MUC_LUC = path.join(THU_MUC, "ket-qua.json");
export const TOI_DA_TEP = 20 * 1024 * 1024;
export const TOI_DA_KHO = 500 * 1024 * 1024;
export const LOAI_DUOC = new Set(["md", "txt", "csv", "json", "html", "htm", "pdf", "png", "jpg", "jpeg", "webp", "svg", "pptx", "xlsx", "docx", "mp4"]);

export type KetQua = { id: string; ten: string; loai: string; kichThuoc: number; bam: string; duAn: string | null; lanChay: string | null; buoc: string | null; t: number };

async function doc(): Promise<KetQua[]> {
  try {
    return (JSON.parse(await readFile(TEP_MUC_LUC, "utf8")) as { tep: KetQua[] }).tep ?? [];
  } catch {
    return [];
  }
}
async function ghi(ds: KetQua[]) {
  await mkdir(THU_MUC, { recursive: true });
  const tam = `${TEP_MUC_LUC}.${randomBytes(4).toString("hex")}.tam`;
  await writeFile(tam, JSON.stringify({ tep: ds }, null, 1));
  await rename(tam, TEP_MUC_LUC);
}
let hangDoi: Promise<unknown> = Promise.resolve();
function lanLuot<T>(viec: () => Promise<T>): Promise<T> {
  const kq = hangDoi.then(viec, viec);
  hangDoi = kq.catch(() => {});
  return kq;
}

export const loaiCua = (ten: string) => path.extname(ten).slice(1).toLowerCase();
const gon = (x: string | null | undefined, max: number) => (x ? x.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) || null : null);

export function luuKetQua(ten: string, noiDung: Buffer, gan: { duAn?: string | null; lanChay?: string | null; buoc?: string | null }) {
  return lanLuot(async (): Promise<{ tep: KetQua } | { loi: string }> => {
    const tenGon = path.basename(ten).replace(/[\u0000-\u001f\\/:*?"<>|]/g, "_").slice(0, 120);
    const loai = loaiCua(tenGon);
    if (!LOAI_DUOC.has(loai)) return { loi: `Loại tệp .${loai || "?"} chưa được nhận.` };
    if (!noiDung.length) return { loi: "Tệp rỗng." };
    if (noiDung.length > TOI_DA_TEP) return { loi: "Tệp quá 20 MB." };
    const ds = await doc();
    const bam = createHash("sha256").update(noiDung).digest("hex");
    const viTri = { duAn: gon(gan.duAn, 60), lanChay: gon(gan.lanChay, 60), buoc: gon(gan.buoc, 20) };
    // Cùng nội dung, cùng tên, cùng chỗ thì dùng lại bản đã có (agent báo cáo lại sau khi sửa không làm phình kho)
    const trung = ds.find((x) => x.bam === bam && x.ten === tenGon && x.duAn === viTri.duAn && x.lanChay === viTri.lanChay && x.buoc === viTri.buoc);
    if (trung) return { tep: trung };
    const daDung = new Set(ds.map((x) => x.bam));
    const tong = ds.filter((x, i) => ds.findIndex((y) => y.bam === x.bam) === i).reduce((s, x) => s + x.kichThuoc, 0);
    if (!daDung.has(bam) && tong + noiDung.length > TOI_DA_KHO) return { loi: "Kho kết quả đã đầy 500 MB. Xoá bớt kết quả cũ trên Hub." };
    if (!daDung.has(bam)) {
      await mkdir(THU_MUC_TEP, { recursive: true });
      await writeFile(path.join(THU_MUC_TEP, bam), noiDung);
    }
    const tep: KetQua = { id: randomBytes(8).toString("hex"), ten: tenGon, loai, kichThuoc: noiDung.length, bam, ...viTri, t: Math.floor(Date.now() / 1000) };
    ds.push(tep);
    await ghi(ds);
    return { tep };
  });
}

export async function docKetQua(id: string) {
  const tep = (await doc()).find((x) => x.id === id);
  if (!tep) return null;
  try {
    return { tep, noiDung: await readFile(path.join(THU_MUC_TEP, tep.bam)) };
  } catch {
    return null;
  }
}

export async function dsKetQua(loc: { duAn?: string; lanChay?: string } = {}) {
  return (await doc()).filter((x) => (!loc.duAn || x.duAn === loc.duAn) && (!loc.lanChay || x.lanChay === loc.lanChay)).sort((a, b) => b.t - a.t);
}

export async function dungLuongKetQua() {
  const ds = await doc();
  return { soTep: ds.length, byte: ds.filter((x, i) => ds.findIndex((y) => y.bam === x.bam) === i).reduce((s, x) => s + x.kichThuoc, 0) };
}

// Xoá một kết quả; tệp chỉ bị xoá khỏi đĩa khi không còn mục nào dùng chung nội dung
export const xoaKetQua = (id: string) =>
  lanLuot(async () => {
    const ds = await doc();
    const tep = ds.find((x) => x.id === id);
    if (!tep) return false;
    const con = ds.filter((x) => x.id !== id);
    await ghi(con);
    if (!con.some((x) => x.bam === tep.bam)) await rm(path.join(THU_MUC_TEP, tep.bam), { force: true });
    return true;
  });
