// Kho dữ liệu nội bộ (KPI, tài liệu, data). Repo kho-ai để công khai nên dữ liệu KHÔNG nằm trong mã nguồn:
// tệp được tải lên qua trang /quan-ly và ghi vào "thư mục lưu trữ riêng" của Vibe Host (còn nguyên sau mỗi lần triển khai).
// Thư mục mặc định ./du-lieu-luu (trên Vibe Host là /app/du-lieu-luu), đổi được bằng biến HUB_THU_MUC_LUU.
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

export type Muc = "tai-lieu" | "data";
// chiaSe: mã link công khai /chia-se/<mã> khi người quản trị bật chia sẻ; không có là chỉ người đăng nhập mới xem
export type TepRieng = { id: string; ten: string; loai: string; kichThuoc: number; moTa: string | null; ngay: number; chiaSe?: string | null };
export type MucLuc = { capNhat: number; kpi: TepRieng | null; "tai-lieu": TepRieng[]; data: TepRieng[] };

const THU_MUC = process.env.HUB_THU_MUC_LUU || path.join(process.cwd(), "du-lieu-luu");
const TEP_MUC_LUC = path.join(THU_MUC, "muc-luc.json");
const duongTep = (id: string) => path.join(THU_MUC, "tep", id);
const rong = (): MucLuc => ({ capNhat: 0, kpi: null, "tai-lieu": [], data: [] });

export async function docMucLuc(): Promise<MucLuc> {
  try {
    return { ...rong(), ...(JSON.parse(await readFile(TEP_MUC_LUC, "utf8")) as MucLuc) };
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

export function luuTep(muc: Muc | "kpi", ten: string, noiDung: Buffer, moTa: string | null) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    const id = randomBytes(8).toString("hex");
    await mkdir(path.join(THU_MUC, "tep"), { recursive: true });
    await writeFile(duongTep(id), noiDung);
    const tep: TepRieng = { id, ten, loai: loaiTep(ten), kichThuoc: noiDung.length, moTa, ngay: Math.floor(Date.now() / 1000) };
    let cu: TepRieng | null = null;
    if (muc === "kpi") {
      cu = ml.kpi;
      ml.kpi = tep;
    } else {
      // Trùng tên trong cùng mục thì coi là thay bản mới
      const i = ml[muc].findIndex((t) => t.ten === ten);
      if (i >= 0) [cu] = ml[muc].splice(i, 1, tep);
      else ml[muc].unshift(tep);
    }
    await ghiMucLuc(ml);
    if (cu) await rm(duongTep(cu.id), { force: true });
    return tep;
  });
}

export function xoaTep(id: string) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    const truoc = ml["tai-lieu"].length + ml.data.length + (ml.kpi ? 1 : 0);
    ml["tai-lieu"] = ml["tai-lieu"].filter((t) => t.id !== id);
    ml.data = ml.data.filter((t) => t.id !== id);
    if (ml.kpi?.id === id) ml.kpi = null;
    if (ml["tai-lieu"].length + ml.data.length + (ml.kpi ? 1 : 0) === truoc) return false;
    await ghiMucLuc(ml);
    await rm(duongTep(id), { force: true });
    return true;
  });
}

export async function docTep(id: string): Promise<{ tep: TepRieng; noiDung: Buffer } | null> {
  if (!/^[a-f0-9]{16}$/.test(id)) return null;
  const ml = await docMucLuc();
  const tep = [...ml["tai-lieu"], ...ml.data, ...(ml.kpi ? [ml.kpi] : [])].find((t) => t.id === id);
  if (!tep) return null;
  try {
    return { tep, noiDung: await readFile(duongTep(id)) };
  } catch {
    return null;
  }
}

const tatCaTep = (ml: MucLuc) => [...ml["tai-lieu"], ...ml.data, ...(ml.kpi ? [ml.kpi] : [])];

// Bật/tắt link công khai cho một tệp. Bật lại sau khi tắt sẽ ra mã mới, link cũ hết hiệu lực.
export function datChiaSe(id: string, bat: boolean) {
  return lanLuot(async () => {
    const ml = await docMucLuc();
    // Bảng KPI có số liệu khách hàng nên không bao giờ cho link công khai
    const tep = [...ml["tai-lieu"], ...ml.data].find((t) => t.id === id);
    if (!tep) return null;
    tep.chiaSe = bat ? (tep.chiaSe ?? randomBytes(12).toString("base64url")) : null;
    await ghiMucLuc(ml);
    return tep.chiaSe;
  });
}

export async function docTepChiaSe(ma: string): Promise<{ tep: TepRieng; noiDung: Buffer } | null> {
  if (!/^[A-Za-z0-9_-]{16}$/.test(ma)) return null;
  const tep = tatCaTep(await docMucLuc()).find((t) => t.chiaSe === ma);
  return tep ? docTep(tep.id) : null;
}
