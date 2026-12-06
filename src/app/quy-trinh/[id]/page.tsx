import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BanVeQuyTrinh, type DongNk } from "@/components/QuyTrinh";
import { dsViec } from "@/lib/hop-viec";
import { docBaiHoc } from "@/lib/bai-hoc";
import { BA_MUOI_NGAY, docNhatKyGanDay } from "@/lib/nhat-ky-agent";
import { docQuyTrinh } from "@/lib/quy-trinh";
import { docSoAgent } from "@/lib/so-agent";
import { dsKetQua } from "@/lib/ket-qua";

export const metadata: Metadata = { title: "Quy trình" };

// Quy trình nằm trong kho riêng nên không biết trước lúc build: dựng sẵn một mã giả cho phần khung trang
export const generateStaticParams = () => [{ id: "mau" }];

async function ChiTiet({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const { id } = await params;
  const { lan } = await searchParams;
  const [ds, agent, nkTat] = await Promise.all([docQuyTrinh(), docSoAgent(), docNhatKyGanDay(BA_MUOI_NGAY)]);
  const baiHoc = await docBaiHoc(id);
  const viec = (await dsViec(id)).slice(0, 15).map((v) => ({ id: v.id, t: v.t, lanChay: v.lanChay, deBai: v.deBai, nguon: v.nguon, trangThai: v.trangThai, xong: v.xong, ketQua: v.ketQua }));
  const qt = ds.find((q) => q.id === id);
  if (!qt) notFound();
  // Kết quả đã tải lên Hub theo (lần chạy, bước): dùng cho cả dòng báo cáo cũ chưa kèm tepHub (tệp tải riêng bằng luu-ket-qua)
  const tepTheoBuoc = new Map<string, string>();
  for (const k of [...(await dsKetQua({ duAn: qt.id }))].reverse()) if (k.lanChay && k.buoc) tepTheoBuoc.set(`${k.lanChay}/${k.buoc}`, k.id);
  const nk: DongNk[] = nkTat
    .filter((l) => l.duAn === qt.id)
    .map((l) => ({ t: l.t, agent: l.agent, ok: l.ok, giay: l.giay, loi: l.loi, ghiChu: l.ghiChu, nguon: l.nguon, link: l.link ?? null, lanChay: l.lanChay ?? null, buoc: l.buoc ?? null, gui: l.gui ?? null, loai: l.loai ?? null, traVe: l.traVe ?? null, token: l.token ?? null, tepHub: l.tepHub ?? (l.ok && !l.loai && l.buoc ? (tepTheoBuoc.get(`${l.lanChay}/${l.buoc}`) ?? null) : null) }));
  return (
    <>
      <section className="py-8">
        <p className="text-[13px] text-chu-phu">
          <Link href="/quy-trinh" className="hover:text-nhan">
            Quy trình
          </Link>{" "}
          / <span className="font-semibold text-cam-dam">{qt.id}</span>
        </p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">{qt.ten}</h1>
        {qt.moTa && <p className="mt-2 max-w-3xl text-chu-phu">{qt.moTa}</p>}
      </section>
      <BanVeQuyTrinh key={qt.ngay} qt={qt} agent={agent.map((a) => ({ id: a.id, ten: a.ten, nhom: a.nhom, trangThai: a.trangThai }))} nk={nk} lanDau={typeof lan === "string" ? lan : null} viec={viec} baiHoc={baiHoc} />
    </>
  );
}

export default function TrangMotQuyTrinh({ params, searchParams }: PageProps<"/quy-trinh/[id]">) {
  return (
    <Suspense fallback={<div className="mt-8 h-[560px] animate-pulse rounded-xl bg-nen-phu" />}>
      <ChiTiet params={params} searchParams={searchParams} />
    </Suspense>
  );
}
