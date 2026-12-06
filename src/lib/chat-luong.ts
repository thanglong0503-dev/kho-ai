// Chỉ số chất lượng của một agent, tính từ nhật ký chạy.
// Đơn vị là "bước đã làm": một bước trong một lần chạy mà agent này đã báo xong.
//   - bị sửa: người duyệt trả về bước đó, hoặc bước kiểm tra phía sau kết luận phải sửa (traVe) về bước đó
//   - đạt ngay lần đầu: bước không bị sửa lần nào
//   - token trung bình: token mới agent dùng trong mỗi lần chạy (chỉ tính lần chạy có ghi token)
import { type LuotChay, laLuot, tokenMoi } from "@/lib/nhat-ky-agent";

export type ChatLuong = { soBuoc: number; datLanDau: number; vongTB: number; soLanChayToken: number; tokenTB: number | null };

// duAnCo: chỉ tính các quy trình còn tồn tại (bỏ nhật ký của quy trình thử đã xoá)
export function chatLuong(nk: LuotChay[], agentId: string, tu: number, den: number, duAnCo?: Set<string>): ChatLuong | null {
  const dong = nk.filter((l) => l.t >= tu && l.t < den && l.lanChay && l.buoc && (!duAnCo || (l.duAn && duAnCo.has(l.duAn))));
  const khoa = (lan: string, buoc: string) => `${lan}|${buoc}`;
  const buoc = new Map<string, number>();
  for (const l of dong) if (l.agent === agentId && laLuot(l) && l.ok) buoc.set(khoa(l.lanChay!, l.buoc!), 0);
  if (!buoc.size) return null;
  for (const l of dong) {
    const k = l.loai === "duyet" && !l.ok ? khoa(l.lanChay!, l.buoc!) : !l.loai && l.ok && l.traVe ? khoa(l.lanChay!, l.traVe) : null;
    if (k && buoc.has(k)) buoc.set(k, buoc.get(k)! + 1);
  }
  const sua = [...buoc.values()];
  const tokenLan = new Map<string, number>();
  for (const l of dong) if (l.agent === agentId && l.token) tokenLan.set(l.lanChay!, (tokenLan.get(l.lanChay!) ?? 0) + tokenMoi(l.token));
  const tk = [...tokenLan.values()];
  return {
    soBuoc: buoc.size,
    datLanDau: sua.filter((n) => n === 0).length / buoc.size,
    vongTB: sua.reduce((a, n) => a + n, 0) / buoc.size,
    soLanChayToken: tk.length,
    tokenTB: tk.length ? tk.reduce((a, n) => a + n, 0) / tk.length : null,
  };
}
