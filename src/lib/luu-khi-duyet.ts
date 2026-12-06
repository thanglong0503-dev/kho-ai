// Bước có "Duyệt xong thì lưu kết quả vào Tài liệu": khi người duyệt bấm Duyệt (trên Hub hoặc ghi lại từ chat),
// Hub lấy tệp kết quả agent đã tải lên cho bước đó và lưu vào mục Tài liệu, đúng thư mục đã đặt.
import { dsKetQua, docKetQua } from "@/lib/ket-qua";
import { luuTep } from "@/lib/kho-rieng";
import type { QuyTrinh } from "@/lib/quy-trinh-chung";

export async function luuKhiDuyet(qt: QuyTrinh, buocId: string, lanChay: string) {
  const b = qt.buoc.find((x) => x.id === buocId);
  const thuMuc = b?.luuTaiLieu?.trim();
  if (!b || !thuMuc) return null;
  // Tệp mới nhất của bước trong lần chạy này; có PDF thì ưu tiên PDF (bản trình)
  const ds = (await dsKetQua({ duAn: qt.id, lanChay })).filter((k) => k.buoc === b.id);
  const chon = ds.find((k) => k.loai === "pdf") ?? ds[0];
  if (!chon) return null;
  const kq = await docKetQua(chon.id);
  if (!kq) return null;
  const ngay = new Date().toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
  const tep = await luuTep("tai-lieu", chon.ten, kq.noiDung, `${qt.ten} · ${lanChay} · duyệt ${ngay}`, thuMuc);
  return tep.ten;
}
