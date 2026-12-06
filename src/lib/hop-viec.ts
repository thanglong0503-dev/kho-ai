// Hộp việc: mọi việc cho agent đi vào đây (người giao trên Hub, người duyệt / trả về, lịch định kỳ).
// Bộ chạy nền trên máy (tác vụ hẹn giờ của Claude) đọc hộp, nhận một việc, làm tới khi chờ duyệt hoặc xong, rồi đánh dấu.
// Mỗi quy trình chỉ một việc được làm cùng lúc; việc nhận quá 8 giờ mà chưa xong coi như bộ chạy đã chết, cho nhận lại.
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { docQuyTrinh, lanDenHan } from "@/lib/quy-trinh";

const THU_MUC = process.env.HUB_THU_MUC_LUU || path.join(process.cwd(), "du-lieu-luu");
const TEP = path.join(THU_MUC, "hop-viec.json");
// 8 giờ: bản cập nhật CI hằng tháng có thể chạy vài giờ liền; nhận lại sớm hơn dễ có hai bộ chạy làm cùng một lần chạy
export const QUA_HAN_NHAN = 8 * 3600;

export type Viec = {
  id: string;
  t: number;
  duAn: string;
  lanChay: string;
  deBai: string;
  nguon: "giao" | "duyet" | "lich";
  trangThai: "cho" | "dang" | "xong" | "loi";
  nhan?: number;
  xong?: number;
  ketQua?: string;
};
type Kho = { viec: Viec[]; lichCuoi: Record<string, number> };

async function doc(): Promise<Kho> {
  try {
    const k = JSON.parse(await readFile(TEP, "utf8")) as Partial<Kho>;
    return { viec: k.viec ?? [], lichCuoi: k.lichCuoi ?? {} };
  } catch {
    return { viec: [], lichCuoi: {} };
  }
}
async function ghi(k: Kho) {
  await mkdir(THU_MUC, { recursive: true });
  // Giữ 500 việc gần nhất cho tệp khỏi phình
  const gon = { ...k, viec: k.viec.slice(-500) };
  const tam = `${TEP}.${randomBytes(4).toString("hex")}.tam`;
  await writeFile(tam, JSON.stringify(gon, null, 1));
  await rename(tam, TEP);
}
let hangDoi: Promise<unknown> = Promise.resolve();
function lanLuot<T>(viec: () => Promise<T>): Promise<T> {
  const kq = hangDoi.then(viec, viec);
  hangDoi = kq.catch(() => {});
  return kq;
}
const bay = () => Math.floor(Date.now() / 1000);
export const conCho = (v: Viec, luc = bay()) => v.trangThai === "cho" || (v.trangThai === "dang" && luc - (v.nhan ?? 0) > QUA_HAN_NHAN);

// Thêm việc. Đã có việc đang chờ của cùng lần chạy thì gộp đề bài vào việc đó (bộ chạy chỉ cần làm một lượt).
function themVao(k: Kho, v: Omit<Viec, "id" | "t" | "trangThai">) {
  const cu = k.viec.find((x) => x.trangThai === "cho" && x.duAn === v.duAn && x.lanChay === v.lanChay);
  if (cu) {
    cu.deBai = `${cu.deBai}\n${v.deBai}`.slice(-2000);
    return cu;
  }
  const moi: Viec = { ...v, id: randomBytes(5).toString("hex"), t: bay(), trangThai: "cho" };
  k.viec.push(moi);
  return moi;
}
export const themViec = (v: Omit<Viec, "id" | "t" | "trangThai">) =>
  lanLuot(async () => {
    const k = await doc();
    const kq = themVao(k, v);
    await ghi(k);
    return kq;
  });

// Bộ hẹn giờ: tới hạn lịch của quy trình nào thì thả một việc vào hộp (chạy mỗi khi bộ chạy hỏi hộp việc)
export const kiemLich = () =>
  lanLuot(async () => {
    const [k, ds] = await Promise.all([doc(), docQuyTrinh()]);
    let doi = false;
    for (const q of ds) {
      const han = lanDenHan(q.lich, bay());
      if (han == null) continue;
      // Lịch vừa bật: lấy hạn đã qua làm mốc, chỉ chạy từ hạn kế tiếp (không chạy bù)
      if (k.lichCuoi[q.id] == null) {
        k.lichCuoi[q.id] = han;
        doi = true;
        continue;
      }
      if (k.lichCuoi[q.id] >= han) continue;
      const d = new Date((han + 7 * 3600) * 1000);
      const hai = (n: number) => String(n).padStart(2, "0");
      // Lịch tháng: mã theo tháng (ví dụ ...-2026-12); lịch tuần: theo ngày (ví dụ ...-0712)
      const ma = q.lich!.kieu === "thang" ? `${q.id.slice(0, 20)}-${d.getUTCFullYear()}-${hai(d.getUTCMonth() + 1)}` : `${q.id.slice(0, 20)}-${hai(d.getUTCDate())}${hai(d.getUTCMonth() + 1)}`;
      themVao(k, { duAn: q.id, lanChay: ma, deBai: q.lich!.deBai, nguon: "lich" });
      k.lichCuoi[q.id] = han;
      doi = true;
    }
    if (doi) await ghi(k);
  });

export async function dsViec(duAn?: string) {
  const k = await doc();
  return k.viec.filter((v) => !duAn || v.duAn === duAn).sort((a, b) => b.t - a.t);
}

// Nhận việc: chỉ khi việc còn chờ và quy trình đó không có việc khác đang làm dở
export const nhanViec = (id: string) =>
  lanLuot(async () => {
    const k = await doc();
    const v = k.viec.find((x) => x.id === id);
    if (!v || !conCho(v)) return { loi: "Việc không còn chờ (đã có bộ chạy nhận hoặc đã xong)." };
    const dangLam = k.viec.find((x) => x.id !== id && x.duAn === v.duAn && x.trangThai === "dang" && !conCho(x));
    if (dangLam) return { loi: `Quy trình đang làm việc khác (${dangLam.lanChay}). Chờ việc đó xong.` };
    v.trangThai = "dang";
    v.nhan = bay();
    await ghi(k);
    return { viec: v };
  });

export const ketThucViec = (id: string, ok: boolean, ketQua: string) =>
  lanLuot(async () => {
    const k = await doc();
    const v = k.viec.find((x) => x.id === id);
    if (!v) return false;
    v.trangThai = ok ? "xong" : "loi";
    v.xong = bay();
    v.ketQua = ketQua.slice(0, 1000);
    await ghi(k);
    return true;
  });
