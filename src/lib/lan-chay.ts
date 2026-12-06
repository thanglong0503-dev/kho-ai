// Các lần chạy của một quy trình, tính từ nhật ký agent: bước nào xong, bước nào phải làm lại, bước nào chờ duyệt.
import { docNhatKyGanDay, type LuotChay } from "@/lib/nhat-ky-agent";
import { type QuyTrinh, buocLamDuoc, tinhLanChay } from "@/lib/quy-trinh-chung";

export const CUA_SO_LAN_CHAY = 90 * 24 * 3600;

export async function nhatKyQuyTrinh(qtId: string) {
  return (await docNhatKyGanDay(CUA_SO_LAN_CHAY)).filter((l) => l.duAn === qtId && l.lanChay);
}
export const thanhDongLan = (l: LuotChay) => ({ t: l.t, ok: l.ok, buoc: l.buoc ?? null, loai: l.loai ?? null, traVe: l.traVe ?? null, ghiChu: l.ghiChu, loi: l.loi, link: l.link ?? null, tepHub: l.tepHub ?? null });

// Tóm tắt từng lần chạy, mới nhất lên đầu
export function tomTatLanChay(qt: QuyTrinh, nk: LuotChay[]) {
  const nhom = new Map<string, LuotChay[]>();
  for (const l of nk) nhom.set(l.lanChay!, [...(nhom.get(l.lanChay!) ?? []), l]);
  return [...nhom]
    .map(([ma, ds]) => {
      const tinh = tinhLanChay(qt.buoc, ds.map(thanhDongLan));
      const dem = (tt: string) => [...tinh.values()].filter((x) => x.trangThai === tt).length;
      const tenCua = (tt: string) => qt.buoc.filter((b) => tinh.get(b.id)?.trangThai === tt).map((b) => b.ten);
      // Kết quả cuối: kết quả của bước xong sau cùng (bước cuối quy trình nếu đã hoàn tất)
      const daXong = qt.buoc.map((b) => tinh.get(b.id)?.ketQua).filter((x) => !!x);
      const cuoi = daXong.sort((a, b) => b!.t - a!.t)[0] ?? null;
      return {
        tenChoDuyet: tenCua("choDuyet"),
        tenLoi: tenCua("loi"),
        tenLamTiep: buocLamDuoc(qt.buoc, tinh).map((b) => b.ten),
        ketQuaCuoi: cuoi ? { tepHub: cuoi.tepHub ?? null, link: cuoi.link, ghiChu: cuoi.ghiChu } : null,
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
