// Các lần chạy của một quy trình, tính từ nhật ký agent: bước nào xong, bước nào phải làm lại, bước nào chờ duyệt.
import { docNhatKyGanDay, type LuotChay } from "@/lib/nhat-ky-agent";
import { type QuyTrinh, buocLamDuoc, tinhLanChay } from "@/lib/quy-trinh-chung";

export const CUA_SO_LAN_CHAY = 90 * 24 * 3600;

export async function nhatKyQuyTrinh(qtId: string) {
  return (await docNhatKyGanDay(CUA_SO_LAN_CHAY)).filter((l) => l.duAn === qtId && l.lanChay);
}
export const thanhDongLan = (l: LuotChay) => ({ t: l.t, ok: l.ok, buoc: l.buoc ?? null, loai: l.loai ?? null, traVe: l.traVe ?? null, ghiChu: l.ghiChu, loi: l.loi, link: l.link ?? null });

// Tóm tắt từng lần chạy, mới nhất lên đầu
export function tomTatLanChay(qt: QuyTrinh, nk: LuotChay[]) {
  const nhom = new Map<string, LuotChay[]>();
  for (const l of nk) nhom.set(l.lanChay!, [...(nhom.get(l.lanChay!) ?? []), l]);
  return [...nhom]
    .map(([ma, ds]) => {
      const tinh = tinhLanChay(qt.buoc, ds.map(thanhDongLan));
      const dem = (tt: string) => [...tinh.values()].filter((x) => x.trangThai === tt).length;
      return {
        ma,
        batDau: Math.min(...ds.map((l) => l.t)),
        capNhat: Math.max(...ds.map((l) => l.t)),
        xong: dem("xong"),
        tong: qt.buoc.length,
        choDuyet: dem("choDuyet"),
        hoanTat: dem("xong") === qt.buoc.length,
        lamTiep: buocLamDuoc(qt.buoc, tinh).map((b) => b.id),
      };
    })
    .sort((a, b) => b.capNhat - a.capNhat);
}
