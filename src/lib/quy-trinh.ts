// Quy trình (workflow) theo dự án: các bước nối nhau, mỗi bước giao cho một agent trong Sổ agent.
// Người quản lý vẽ và sắp lại trên trang /quy-trinh; agent đọc quy trình qua /api/agent/quy-trinh rồi làm đúng thứ tự đó.
// Lưu trong thư mục lưu trữ riêng trên Vibe Host như Sổ agent, không nằm trên GitHub.
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { type Buoc, type QuyTrinh, cacBuocTruoc, sapThuTu, xepTuDong } from "@/lib/quy-trinh-chung";
export * from "@/lib/quy-trinh-chung";

const THU_MUC = process.env.HUB_THU_MUC_LUU || path.join(process.cwd(), "du-lieu-luu");
const TEP = path.join(THU_MUC, "quy-trinh.json");

export async function docQuyTrinh(): Promise<QuyTrinh[]> {
  try {
    return (JSON.parse(await readFile(TEP, "utf8")) as { quyTrinh: QuyTrinh[] }).quyTrinh ?? [];
  } catch {
    return [];
  }
}

async function ghi(ds: QuyTrinh[]) {
  await mkdir(THU_MUC, { recursive: true });
  const tam = `${TEP}.${randomBytes(4).toString("hex")}.tam`;
  await writeFile(tam, JSON.stringify({ capNhat: Math.floor(Date.now() / 1000), quyTrinh: ds }, null, 1));
  await rename(tam, TEP);
}

let hangDoi: Promise<unknown> = Promise.resolve();
function lanLuot<T>(viec: () => Promise<T>): Promise<T> {
  const kq = hangDoi.then(viec, viec);
  hangDoi = kq.catch(() => {});
  return kq;
}

const chu = (x: unknown, max: number) => String(x ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);
const so = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? Math.max(-20000, Math.min(20000, Math.round(x))) : 0);

// Mã quy trình dạng chữ thường không dấu, dùng trong lệnh của agent (ví dụ maps-video)
export const taoMaQuyTrinh = (ten: string) =>
  ten
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "quy-trinh";

// Làm sạch dữ liệu gửi lên. Trả về lỗi bằng chữ nếu quy trình không hợp lệ (bước trùng mã, nối vòng…).
export function lamSach(v: Record<string, unknown>): { du: Omit<QuyTrinh, "id" | "ngay">; loi?: undefined } | { loi: string } {
  const ten = chu(v.ten, 80);
  if (!ten) return { loi: "Chưa đặt tên quy trình." };
  const raw = Array.isArray(v.buoc) ? (v.buoc as Record<string, unknown>[]).slice(0, 60) : [];
  const buoc: Buoc[] = [];
  const daCo = new Set<string>();
  for (const b of raw) {
    const id = /^[a-z0-9]{1,20}$/.test(String(b.id)) ? String(b.id) : randomBytes(3).toString("hex");
    if (daCo.has(id)) return { loi: "Hai bước trùng mã." };
    daCo.add(id);
    buoc.push({
      id,
      ten: chu(b.ten, 80) || "Bước chưa đặt tên",
      agent: chu(b.agent, 20),
      sau: Array.isArray(b.sau) ? [...new Set((b.sau as unknown[]).map(String))].slice(0, 20) : [],
      duyet: b.duyet === true,
      huongDan: chu(b.huongDan, 1500),
      x: so(b.x),
      y: so(b.y),
      dauVao: chu(b.dauVao, 500),
      dauRa: chu(b.dauRa, 500),
      vongSua: (Array.isArray(b.vongSua) ? (b.vongSua as Record<string, unknown>[]) : []).slice(0, 5).map((v) => ({
        den: String(v?.den ?? ""),
        khi: chu(v?.khi, 200),
        toiDa: Math.max(1, Math.min(5, Math.round(Number(v?.toiDa) || 2))),
      })),
      luuTaiLieu: chu(b.luuTaiLieu, 60),
    });
  }
  for (const b of buoc) b.sau = b.sau.filter((s) => daCo.has(s) && s !== b.id);
  if (sapThuTu(buoc).length !== buoc.length) return { loi: "Quy trình đang nối vòng (bước A chờ B, B lại chờ A). Muốn quay lại sửa thì dùng Vòng sửa của bước, đừng nối mũi tên ngược." };
  // Vòng sửa chỉ được quay về bước đứng trước, mỗi bước đích một vòng
  for (const b of buoc) {
    const truoc = cacBuocTruoc(buoc, b.id);
    b.vongSua = (b.vongSua ?? []).filter((v, i, ds) => truoc.has(v.den) && ds.findIndex((x) => x.den === v.den) === i);
  }
  // Bước gửi lên chưa có vị trí (tạo bằng lệnh, không qua sơ đồ) thì tự xếp cho khỏi chồng lên nhau
  const chongNhau = new Set(buoc.map((b) => `${b.x},${b.y}`)).size < buoc.length;
  const l = (v.lich ?? {}) as Record<string, unknown>;
  const lich = {
    bat: l.bat === true,
    thu: Array.isArray(l.thu) ? [...new Set((l.thu as unknown[]).map(Number).filter((x) => Number.isInteger(x) && x >= 0 && x <= 6))].sort() : [],
    gio: Math.max(0, Math.min(23, Math.round(Number(l.gio) || 8))),
    deBai: chu(l.deBai, 500),
    kieu: l.kieu === "thang" ? ("thang" as const) : ("tuan" as const),
    ngay: Math.max(1, Math.min(28, Math.round(Number(l.ngay) || 1))),
  };
  if (lich.bat && ((lich.kieu === "tuan" && !lich.thu.length) || !lich.deBai)) return { loi: "Lịch tự chạy cần chọn ngày chạy và ghi đề bài." };
  return { du: { ten, moTa: chu(v.moTa, 400), buoc: chongNhau ? xepTuDong(buoc) : buoc, lich, chayNen: v.chayNen === true } };
}

// Thêm (id null) hoặc sửa. Trả về mã quy trình.
export function luuQuyTrinh(id: string | null, du: Omit<QuyTrinh, "id" | "ngay">) {
  return lanLuot(async () => {
    const ds = await docQuyTrinh();
    const ngay = Math.floor(Date.now() / 1000);
    if (id) {
      const i = ds.findIndex((q) => q.id === id);
      if (i < 0) return null;
      ds[i] = { ...du, id, ngay };
    } else {
      let ma = taoMaQuyTrinh(du.ten);
      for (let n = 2; ds.some((q) => q.id === ma); n++) ma = `${taoMaQuyTrinh(du.ten)}-${n}`;
      id = ma;
      ds.push({ ...du, id, ngay });
    }
    await ghi(ds);
    return id;
  });
}

export function xoaQuyTrinh(id: string) {
  return lanLuot(async () => {
    const ds = await docQuyTrinh();
    const con = ds.filter((q) => q.id !== id);
    if (con.length === ds.length) return false;
    await ghi(con);
    return true;
  });
}
