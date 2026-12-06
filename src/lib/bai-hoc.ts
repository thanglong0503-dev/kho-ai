// Sổ bài học của từng quy trình: lỗi đã bị trả về / phải sửa, gom theo bước.
// Hub tự ghi khi người duyệt trả về hoặc bước kiểm tra trả về qua vòng sửa; agent đọc bài học của bước trước khi làm.
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { type BaiHoc, xepBaiHoc } from "@/lib/bai-hoc-chung";
export * from "@/lib/bai-hoc-chung";

const THU_MUC = process.env.HUB_THU_MUC_LUU || path.join(process.cwd(), "du-lieu-luu");
const TEP = path.join(THU_MUC, "bai-hoc.json");
type Kho = Record<string, BaiHoc[]>;

async function doc(): Promise<Kho> {
  try {
    return JSON.parse(await readFile(TEP, "utf8")) as Kho;
  } catch {
    return {};
  }
}
async function ghi(k: Kho) {
  await mkdir(THU_MUC, { recursive: true });
  const tam = `${TEP}.${randomBytes(4).toString("hex")}.tam`;
  await writeFile(tam, JSON.stringify(k, null, 1));
  await rename(tam, TEP);
}
let hangDoi: Promise<unknown> = Promise.resolve();
function lanLuot<T>(viec: () => Promise<T>): Promise<T> {
  const kq = hangDoi.then(viec, viec);
  hangDoi = kq.catch(() => {});
  return kq;
}
const sach = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").trim().slice(0, 600);
// So trùng bỏ dấu, hoa thường, khoảng trắng
const khoa = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

export async function docBaiHoc(qtId: string) {
  return xepBaiHoc((await doc())[qtId] ?? []);
}

// Thêm bài học; trùng nội dung trong cùng bước thì chỉ tăng số lần gặp
export const themBaiHoc = (qtId: string, v: { buoc: string; noiDung: string; nguon: BaiHoc["nguon"]; lanChay?: string | null }) =>
  lanLuot(async () => {
    const noiDung = sach(v.noiDung);
    if (!noiDung || !v.buoc) return null;
    const k = await doc();
    const ds = (k[qtId] ??= []);
    const cu = ds.find((b) => b.buoc === v.buoc && khoa(b.noiDung) === khoa(noiDung));
    const t = Math.floor(Date.now() / 1000);
    if (cu) {
      cu.dem++;
      cu.t = t;
    } else ds.push({ id: randomBytes(4).toString("hex"), buoc: v.buoc, noiDung, nguon: v.nguon, lanChay: v.lanChay ?? null, t, dem: 1, ghim: false });
    // Mỗi quy trình giữ tối đa 300 bài học
    if (ds.length > 300) k[qtId] = xepBaiHoc(ds).slice(0, 300);
    await ghi(k);
    return cu ?? ds.at(-1)!;
  });

export const suaBaiHoc = (qtId: string, id: string, sua: { noiDung?: string; ghim?: boolean; xoa?: boolean }) =>
  lanLuot(async () => {
    const k = await doc();
    const ds = k[qtId] ?? [];
    const b = ds.find((x) => x.id === id);
    if (!b) return false;
    if (sua.xoa) k[qtId] = ds.filter((x) => x.id !== id);
    else {
      if (sua.noiDung != null && sach(sua.noiDung)) b.noiDung = sach(sua.noiDung);
      if (sua.ghim != null) b.ghim = sua.ghim;
    }
    await ghi(k);
    return true;
  });
