import type { Metadata } from "next";
import { Suspense } from "react";
import { after, connection } from "next/server";
import { Radar, type CtyGon } from "@/components/Radar";
import { denHan, docRadar, lichHien, quetDenHan } from "@/lib/radar";
import { CONG_TY, locTin } from "@/lib/radar-chung";

export const metadata: Metadata = { title: "Radar đối thủ" };

async function NoiDung() {
  await connection();
  const d = await docRadar();
  // Máy chủ tự quét theo đồng hồ; đây là lớp dự phòng khi máy chủ vừa khởi động lại
  if (denHan(d).length) after(() => quetDenHan().catch(() => {}));
  const { tin, ...pheu } = locTin(d);
  // Lịch sử phát hành gốc khá nặng nên chỉ gửi xuống trình duyệt phần đã lọc
  const cty: CtyGon[] = CONG_TY.map((c) => {
    const a = d.app[c.ma];
    const ios = a?.ios;
    return {
      ...c,
      bieuTuong: ios?.bieuTuong ?? null,
      anh: ios?.anh ?? [],
      iosBan: ios?.phienBan ?? null,
      iosNgay: ios?.ngay ?? null,
      diem: ios?.diem ?? null,
      danhGia: ios?.soDanhGia ?? null,
      moc: a?.moc ?? [],
      play: a?.android ?? null,
      soBan: ios?.lichSu.length ?? 0,
      phi: d.phi[c.ma] ?? null,
      thiPhan: d.thiPhan?.o[c.ma] ?? null,
    };
  });
  return (
    <Radar
      cty={cty}
      tin={tin}
      pheu={pheu}
      thiPhan={d.thiPhan ? { ky: d.thiPhan.ky, kyTruoc: d.thiPhan.kyTruoc, nguon: d.thiPhan.nguon, link: d.thiPhan.link } : null}
      maTran={d.maTran}
      ngayMaTran={d.ngayMaTran}
      tuyen={d.tuyen.filter((t) => !t.dong)}
      dong={d.tuyen.filter((t) => t.dong).map((t) => ({ cty: t.cty, chucDanh: t.chucDanh, dong: t.dong! })).slice(0, 300)}
      ngayTuyen={d.ngayTuyen}
      khoangTrong={d.khoangTrong}
      lich={lichHien(d)}
    />
  );
}

export default function TrangRadar() {
  return (
    <Suspense fallback={<div className="mt-8 h-[60dvh] animate-pulse rounded-xl" />}>
      <NoiDung />
    </Suspense>
  );
}
