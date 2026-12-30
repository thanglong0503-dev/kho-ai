// Nhật ký chạy của agent và mã báo cáo. Agent (script, máy chủ, máy nhân viên) gửi một dòng sau mỗi lần chạy
// qua cổng /api/agent/bao-cao kèm mã báo cáo riêng. Mã chỉ lưu dạng băm, không lưu mã gốc.
// Tất cả nằm trong thư mục lưu trữ riêng trên Vibe Host, không nằm trên GitHub.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { appendFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Token } from "@/lib/token-chung";
export * from "@/lib/token-chung";

const THU_MUC = process.env.HUB_THU_MUC_LUU || path.join(process.cwd(), "du-lieu-luu");
const TEP_MA = path.join(THU_MUC, "ma-bao-cao.json");
const TEP_NK = path.join(THU_MUC, "nhat-ky-agent.jsonl");

export type MaBaoCao = { id: string; ten: string; bam: string; ngay: number; dieuKhien?: boolean };
// Các trường thêm sau (không bắt buộc):
//   link: đường dẫn kết quả (http/https thì bấm được, đường dẫn tệp thì hiện chữ)
//   lanChay: mã một lần chạy trọn quy trình (ví dụ id video), để gom các bước của cùng một việc
//   duAn, buoc: quy trình và bước trong quy trình đó (trang Quy trình)
//   gui: agent nhận tiếp (hoặc nhận tin trao đổi), để vẽ hội thoại giữa các agent
//   loai: "tin" là tin trao đổi giữa agent, không tính là một lượt chạy
//         "duyet" là người duyệt một bước (ok = duyệt, không ok = trả về kèm góp ý trong ghiChu)
//   traVe: bước xong nhưng kết luận phải sửa, quay về bước này (theo vòng sửa của quy trình)
//   tepHub: mã tệp kết quả agent đã tải lên Hub (/ket-qua/<mã>), để xem trên web; link vẫn giữ đường dẫn trên máy
//   token: số token Claude Code dùng cho bước này (đọc từ nhật ký phiên trên máy chạy agent)
export type LuotChay = {
  t: number;
  agent: string;
  ok: boolean;
  giay: number | null;
  chiPhi: number | null;
  loi: string | null;
  ghiChu: string | null;
  nguon: string;
  link?: string | null;
  lanChay?: string | null;
  duAn?: string | null;
  buoc?: string | null;
  gui?: string | null;
  loai?: "tin" | "duyet" | null;
  traVe?: string | null;
  token?: Token | null;
  tepHub?: string | null;
};
export const laLuot = (l: LuotChay) => l.loai !== "tin" && l.loai !== "duyet";
export const laLinkWeb = (s?: string | null) => !!s && /^https?:\/\/[^\s]+$/i.test(s);

const bam = (s: string) => createHash("sha256").update(s).digest("hex");

let hangDoi: Promise<unknown> = Promise.resolve();
function lanLuot<T>(viec: () => Promise<T>): Promise<T> {
  const kq = hangDoi.then(viec, viec);
  hangDoi = kq.catch(() => {});
  return kq;
}

export async function dsMa(): Promise<MaBaoCao[]> {
  try {
    return JSON.parse(await readFile(TEP_MA, "utf8")) as MaBaoCao[];
  } catch {
    return [];
  }
}
async function ghiMa(ds: MaBaoCao[]) {
  await mkdir(THU_MUC, { recursive: true });
  const tam = `${TEP_MA}.${randomBytes(4).toString("hex")}.tam`;
  await writeFile(tam, JSON.stringify(ds, null, 1));
  await rename(tam, TEP_MA);
}

// Tạo mã mới cho một người hoặc một máy. Trả về mã gốc một lần duy nhất để hiện cho người tạo.
export function taoMa(ten: string) {
  return lanLuot(async () => {
    const goc = `dbh_${randomBytes(24).toString("base64url")}`;
    const ds = await dsMa();
    ds.push({ id: randomBytes(6).toString("hex"), ten, bam: bam(goc), ngay: Math.floor(Date.now() / 1000) });
    await ghiMa(ds);
    return goc;
  });
}

export function thuHoiMa(id: string) {
  return lanLuot(async () => {
    const ds = await dsMa();
    const con = ds.filter((m) => m.id !== id);
    if (con.length === ds.length) return false;
    await ghiMa(con);
    return true;
  });
}

// Cho mã này điều khiển mục Đăng bài (soạn, sửa, xếp lịch, gửi duyệt). Mặc định tắt.
export function datDieuKhien(id: string, bat: boolean) {
  return lanLuot(async () => {
    const ds = await dsMa();
    const m = ds.find((x) => x.id === id);
    if (!m) return false;
    m.dieuKhien = bat;
    await ghiMa(ds);
    return true;
  });
}

// So sánh bản băm theo thời gian không đổi để không đoán dần được mã
export async function kiemTraMa(goc: string): Promise<MaBaoCao | null> {
  if (!/^dbh_[A-Za-z0-9_-]{32}$/.test(goc)) return null;
  const b = Buffer.from(bam(goc), "hex");
  return (await dsMa()).find((m) => timingSafeEqual(Buffer.from(m.bam, "hex"), b)) ?? null;
}

export function ghiLuot(l: LuotChay) {
  return lanLuot(async () => {
    await mkdir(THU_MUC, { recursive: true });
    await appendFile(TEP_NK, JSON.stringify(l) + "\n");
  });
}

// Đọc nhật ký từ một mốc thời gian (giây). Dòng hỏng thì bỏ qua.
export async function docNhatKy(tu = 0): Promise<LuotChay[]> {
  let noi = "";
  try {
    noi = await readFile(TEP_NK, "utf8");
  } catch {
    return [];
  }
  const kq: LuotChay[] = [];
  for (const dong of noi.split("\n")) {
    if (!dong) continue;
    try {
      const l = JSON.parse(dong) as LuotChay;
      if (l.t >= tu) kq.push(l);
    } catch {}
  }
  return kq;
}

export type TongHop = { luot: number; loi: number; chiPhi: number; loiGanNhat: LuotChay | null; ganNhat: LuotChay | null };
export function tongHop(tatCa: LuotChay[]): TongHop {
  const ds = tatCa.filter(laLuot);
  let loi = 0;
  let chiPhi = 0;
  let loiGanNhat: LuotChay | null = null;
  let ganNhat: LuotChay | null = null;
  for (const l of ds) {
    if (!l.ok) {
      loi++;
      if (!loiGanNhat || l.t > loiGanNhat.t) loiGanNhat = l;
    }
    chiPhi += l.chiPhi ?? 0;
    if (!ganNhat || l.t > ganNhat.t) ganNhat = l;
  }
  return { luot: ds.length, loi, chiPhi, loiGanNhat, ganNhat };
}
export const BAY_NGAY = 7 * 24 * 3600;
export const bayGio = () => Math.floor(Date.now() / 1000);
// Nhật ký trong N giây gần đây
export const docNhatKyGanDay = (giay: number) => docNhatKy(bayGio() - giay);

// Giờ tiết kiệm: mỗi lượt thành công của agent có khai "phút làm tay" được tính (phút làm tay − thời gian agent chạy)
export function gioTietKiem(ds: LuotChay[], phutLamTay: Map<string, number>) {
  let giay = 0;
  for (const l of ds) {
    const p = phutLamTay.get(l.agent);
    if (!l.ok || !laLuot(l) || !p) continue;
    giay += Math.max(0, p * 60 - (l.giay ?? 0));
  }
  return giay / 3600;
}
export const BA_MUOI_NGAY = 30 * 24 * 3600;
