export const soVN = (x: number) => x.toLocaleString("vi-VN");
// 12.345 -> "12,3K"; 1.234.567 -> "1,2M"
export const saoGon = (x: number) =>
  x >= 1e6 ? `${(x / 1e6).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}M` : x >= 1000 ? `${(x / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}K` : String(x);
export const dungLuong = (b: number) => (b >= 1048576 ? `${(b / 1048576).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
export const ngayVN = (iso: string) => iso.split("-").reverse().join("/");
