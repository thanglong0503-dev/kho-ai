// Bộ lọc và cách sắp xếp danh sách tệp (trang Tài liệu, Data, Báo cáo, Quản lý)
import type { TepRieng } from "@/lib/kho-rieng";
import { tenGon } from "@/lib/hien-tep";

const LOAI = [
  { ma: "ppt", ten: "PowerPoint", duoi: ["pptx", "pptm", "ppsx", "ppt", "pps", "potx", "odp"] },
  { ma: "word", ten: "Word", duoi: ["docx", "docm", "doc", "dotx", "rtf", "odt", "hdoc"] },
  { ma: "excel", ten: "Excel", duoi: ["xlsx", "xlsm", "xls", "xlsb", "csv", "ods", "hsheet"] },
  { ma: "pdf", ten: "PDF", duoi: ["pdf"] },
  { ma: "anh", ten: "Ảnh, video", duoi: ["png", "jpg", "jpeg", "webp", "gif", "svg", "heic", "mp4", "mov", "webm", "mp3", "m4a", "wav"] },
  { ma: "html", ten: "HTML", duoi: ["html", "htm"] },
  { ma: "khac", ten: "Khác", duoi: [] },
] as const;
export const loaiCua = (t: TepRieng) => LOAI.find((l) => (l.duoi as readonly string[]).includes(t.loai))?.ma ?? "khac";
export const CAC_LOAI: readonly { ma: string; ten: string }[] = LOAI;

const MB = 1048576;
export const CO = [
  { ma: "", ten: "Mọi dung lượng", tu: 0, den: Infinity },
  { ma: "nho", ten: "Dưới 1 MB", tu: 0, den: MB },
  { ma: "vua", ten: "1 – 10 MB", tu: MB, den: 10 * MB },
  { ma: "lon", ten: "10 – 50 MB", tu: 10 * MB, den: 50 * MB },
  { ma: "rat-lon", ten: "Trên 50 MB", tu: 50 * MB, den: Infinity },
];
export const LUC = [
  { ma: "", ten: "Mọi thời gian", ngay: 0 },
  { ma: "7", ten: "7 ngày qua", ngay: 7 },
  { ma: "30", ten: "30 ngày qua", ngay: 30 },
  { ma: "90", ten: "3 tháng qua", ngay: 90 },
  { ma: "365", ten: "1 năm qua", ngay: 365 },
];
export const NGUON = [
  { ma: "", ten: "Mọi tệp", hop: () => true },
  { ma: "cong-khai", ten: "Đang chia sẻ công khai", hop: (t: TepRieng) => !!t.chiaSe },
  { ma: "noi-bo", ten: "Chỉ xem nội bộ", hop: (t: TepRieng) => !t.chiaSe },
  { ma: "soan", ten: "Soạn trên Hub", hop: (t: TepRieng) => t.loai === "hdoc" || t.loai === "hsheet" },
  { ma: "tai-len", ten: "Tải từ máy lên", hop: (t: TepRieng) => t.loai !== "hdoc" && t.loai !== "hsheet" },
];

const ten = (a: TepRieng, b: TepRieng) => tenGon(a.ten).localeCompare(tenGon(b.ten), "vi", { numeric: true });
export const SAP = {
  moi: { ten: "Mới cập nhật", so: (a: TepRieng, b: TepRieng) => b.ngay - a.ngay },
  cu: { ten: "Cũ nhất trước", so: (a: TepRieng, b: TepRieng) => a.ngay - b.ngay },
  ten: { ten: "Tên A–Z", so: ten },
  "ten-nguoc": { ten: "Tên Z–A", so: (a: TepRieng, b: TepRieng) => ten(b, a) },
  nang: { ten: "Nặng nhất trước", so: (a: TepRieng, b: TepRieng) => b.kichThuoc - a.kichThuoc },
  nhe: { ten: "Nhẹ nhất trước", so: (a: TepRieng, b: TepRieng) => a.kichThuoc - b.kichThuoc },
};
export type KieuSap = keyof typeof SAP;

// tuLuc: mốc thời gian (giây) tính lúc người dùng chọn, 0 là không giới hạn
export type Loc = { loai: string; co: string; luc: string; tuLuc: number; nguon: string };
export const KHONG_LOC: Loc = { loai: "", co: "", luc: "", tuLuc: 0, nguon: "" };
export function hopLoc(t: TepRieng, l: Loc, boLoai = false) {
  const co = CO.find((x) => x.ma === l.co) ?? CO[0];
  return (
    (boLoai || !l.loai || loaiCua(t) === l.loai) &&
    t.kichThuoc >= co.tu &&
    t.kichThuoc < co.den &&
    t.ngay >= l.tuLuc &&
    (NGUON.find((x) => x.ma === l.nguon) ?? NGUON[0]).hop(t)
  );
}
