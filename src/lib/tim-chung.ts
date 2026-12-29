// Phần dùng chung giữa máy chủ và ô tìm: kiểu kết quả và cách so chữ không dấu
export type KetQua = {
  ten: string;
  phu: string;
  href: string;
  ngoai?: boolean; // mở ở tab mới
  nhan?: string; // nhãn loại tệp: PPTX, PDF…
  doan?: string; // đoạn chữ trong tệp có từ cần tìm
  trang?: number; // slide hoặc trang chứa đoạn đó
};
export type NhomKetQua = { ma: string; ten: string; tong: number; ds: KetQua[] };
export type TraLoiTim = { nhom: NhomKetQua[]; conDoc: number };

const DAU = /[\u0300-\u036f]/g;
// Bỏ dấu, viết thường nhưng giữ nguyên số ký tự, để vị trí tìm được khớp với chữ gốc
export const phang = (s: string) =>
  s.replace(/[^\u0000-\u007f]/g, (c) => {
    if (c === "đ" || c === "Đ") return "d";
    const x = c.normalize("NFD").replace(DAU, "");
    return x.length === 1 ? x : c;
  }).toLowerCase();

// Một từ cần tìm. dau: bản có dấu nếu người dùng gõ có dấu (khi đó phải đúng dấu); null là gõ không dấu, dấu nào cũng nhận
export type Tu = { chu: string; dau: string | null };
export function tachTu(q: string): Tu[] {
  const kq = new Map<string, Tu>();
  for (const x of q.normalize("NFC").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)) {
    const chu = phang(x);
    kq.set(x, { chu, dau: chu === x ? null : x });
  }
  return [...kq.values()].slice(0, 8);
}

const thoat = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Mọi chỗ khớp của các từ, theo thứ tự. Từ phải bắt đầu ở đầu một chữ (gõ "ai" không ra "tài"); riêng từ cuối được gõ dở ("robo inv").
// goc: chữ gốc còn dấu để so đúng dấu; tên tệp viết không dấu ("Ke_hoach") vẫn khớp với từ có dấu nếu chapNhanKhongDau.
export function* choKhop(phangHet: string, goc: string | null, tu: Tu[], chapNhanKhongDau: boolean): Generator<{ tai: number; het: number; tu: number }> {
  if (!tu.length) return;
  // Từ dài đứng trước để "robot" không bị nhận nhầm thành "robo"
  const thuTu = tu.map((_, i) => i).sort((a, b) => tu[b].chu.length - tu[a].chu.length);
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${thuTu.map((i) => `(${thoat(tu[i].chu)}${i === tu.length - 1 ? "" : "(?![\\p{L}\\p{N}])"})`).join("|")})`, "gu");
  for (const m of phangHet.matchAll(re)) {
    const het = m.index + m[0].length;
    const nhom = thuTu.filter((i) => tu[i].chu === m[0]);
    const that = goc?.slice(m.index, het).toLowerCase();
    // Hai từ chỉ khác dấu ("hoa hóa"): chọn từ khớp đúng dấu
    const i = nhom.find((x) => !tu[x].dau || that === undefined || that === tu[x].dau || (chapNhanKhongDau && that === tu[x].chu));
    if (i !== undefined) yield { tai: m.index, het, tu: i };
  }
}

// Chỗ đầu tiên có đủ mọi từ trong khoảng cho phép; lien: các từ đứng liền nhau đúng thứ tự đã gõ
export function choDuTu(phangHet: string, goc: string | null, tu: Tu[], khoang: number, chapNhanKhongDau: boolean): { tai: number; lien: boolean } | null {
  const cuoi = new Map<number, { tai: number; het: number }>();
  let kq: { tai: number; lien: boolean } | null = null;
  let chuoi = 0;
  let truoc = -1;
  let dauChuoi = 0;
  for (const c of choKhop(phangHet, goc, tu, chapNhanKhongDau)) {
    const ke = truoc >= 0 && !/[\p{L}\p{N}\f]/u.test(phangHet.slice(truoc, c.tai));
    if (c.tu === chuoi && (chuoi === 0 || ke)) chuoi++;
    else chuoi = c.tu === 0 ? 1 : 0;
    if (chuoi === 1) dauChuoi = c.tai;
    truoc = c.het;
    if (chuoi === tu.length) return { tai: dauChuoi, lien: true };
    if (kq) continue;
    cuoi.set(c.tu, c);
    if (cuoi.size < tu.length) continue;
    const dau = Math.min(...[...cuoi.values()].map((x) => x.tai));
    if (c.het - dau <= khoang) kq = { tai: dau, lien: false };
  }
  return kq;
}

// Chia chữ thành các khúc khớp / không khớp để tô đậm
export function toDam(chu: string, tu: Tu[]): { chu: string; dam: boolean }[] {
  const goc = chu.normalize("NFC");
  const kq: { chu: string; dam: boolean }[] = [];
  let i = 0;
  for (const c of choKhop(phang(goc), goc, tu, true)) {
    if (c.tai > i) kq.push({ chu: goc.slice(i, c.tai), dam: false });
    kq.push({ chu: goc.slice(c.tai, c.het), dam: true });
    i = c.het;
  }
  if (i < goc.length) kq.push({ chu: goc.slice(i), dam: false });
  return kq;
}
