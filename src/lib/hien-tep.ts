// Định dạng hiển thị tệp, dùng được cả ở máy chủ lẫn trình duyệt
export const kichThuoc = (b: number) => (b >= 1048576 ? `${(b / 1048576).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
export const ngayVN = (giay: number) => new Date(giay * 1000).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
export const ngayGioVN = (giay: number) => new Date(giay * 1000).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });
export const khongDau = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
export const tenGon = (ten: string) => ten.replace(/\.[^.]+$/, "");
export const CHUA_PHAN_LOAI = "Chưa phân loại";

// Tài liệu soạn ngay trên web: .hdoc là văn bản kiểu Word, .hsheet là bảng tính kiểu Excel
export type KieuSoan = "hdoc" | "hsheet";
export const laTepSoan = (loai: string): loai is KieuSoan => loai === "hdoc" || loai === "hsheet";
export const nhanSoan = (loai: string) => (loai === "hdoc" ? "DOC" : loai === "hsheet" ? "XLS" : null);
