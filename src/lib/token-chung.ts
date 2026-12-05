// Số token Claude Code dùng cho một bước, dùng chung cho máy chủ và trình duyệt.
export type Token = { vao: number; ra: number; cacheGhi: number; cacheDoc: number; model?: string | null };
// Token "mới" = vào + ghi cache + ra: phần tốn nhiều. Đọc cache rẻ (khoảng 1/10 giá vào) nên tách riêng.
export const tokenMoi = (t?: Token | null) => (t ? t.vao + t.cacheGhi + t.ra : 0);
export function congToken(ds: (Token | null | undefined)[]): Token | null {
  const co = ds.filter((t): t is Token => !!t);
  if (!co.length) return null;
  return co.reduce((a, t) => ({ vao: a.vao + t.vao, ra: a.ra + t.ra, cacheGhi: a.cacheGhi + t.cacheGhi, cacheDoc: a.cacheDoc + t.cacheDoc }), { vao: 0, ra: 0, cacheGhi: 0, cacheDoc: 0 });
}
// 1234567 -> "1,2 tr"; 45678 -> "45,7 N"
export function docSoToken(n: number) {
  if (n >= 1e6) return `${(n / 1e6).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tr`;
  if (n >= 1e3) return `${(n / 1e3).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} N`;
  return n.toLocaleString("vi-VN");
}

