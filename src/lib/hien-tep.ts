// Định dạng hiển thị tệp, dùng được cả ở máy chủ lẫn trình duyệt
export const kichThuoc = (b: number) => (b >= 1048576 ? `${(b / 1048576).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
export const ngayVN = (giay: number) => new Date(giay * 1000).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
export const ngayGioVN = (giay: number) => new Date(giay * 1000).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });
export const khongDau = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
export const tenGon = (ten: string) => ten.replace(/\.[^.]+$/, "");
export const CHUA_PHAN_LOAI = "Chưa phân loại";

// Dung lượng tối đa của một tệp tải lên
export const TOI_DA_MB = 100;

// Tệp Office tải lên xem được ngay trong Hub (trang /tai-lieu/xem/<id>). Định dạng cũ .ppt, .doc, .xls không đọc được trên trình duyệt.
export const kieuXem = (loai: string): "ppt" | "word" | "excel" | null =>
  ["pptx", "pptm", "ppsx"].includes(loai) ? "ppt" : ["docx", "docm"].includes(loai) ? "word" : ["xlsx", "xlsm"].includes(loai) ? "excel" : null;
// Tệp trình duyệt tự mở được; loại khác bấm vào là tải về
export const MO_TRONG_TRINH_DUYET = new Set(["html", "htm", "pdf", "txt", "png", "jpg", "jpeg", "webp", "gif", "md", "csv", "json"]);

// Tài liệu soạn ngay trên web: .hdoc là văn bản kiểu Word, .hsheet là bảng tính kiểu Excel
export type KieuSoan = "hdoc" | "hsheet";
export const laTepSoan = (loai: string): loai is KieuSoan => loai === "hdoc" || loai === "hsheet";
export const nhanSoan = (loai: string) => (loai === "hdoc" ? "DOC" : loai === "hsheet" ? "XLS" : null);
