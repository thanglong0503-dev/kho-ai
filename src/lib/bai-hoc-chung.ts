// Kiểu Sổ bài học dùng chung cho máy chủ và trình duyệt
// nguon: "tra-ve" (người duyệt trả về), "fix" (bước kiểm tra trả về qua vòng sửa), "agent" (agent tự rút ra), "tay" (người quản lý ghi)
export type BaiHoc = { id: string; buoc: string; noiDung: string; nguon: "tra-ve" | "fix" | "agent" | "tay"; lanChay: string | null; t: number; dem: number; ghim: boolean };
// Thứ tự đưa cho agent: ghim trước, gặp nhiều trước, mới trước
export const xepBaiHoc = (ds: BaiHoc[]) => [...ds].sort((a, b) => Number(b.ghim) - Number(a.ghim) || b.dem - a.dem || b.t - a.t);
