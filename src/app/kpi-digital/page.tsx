import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ChiNguoiSua } from "@/components/ChiNguoiSua";
import { NutChiaSe } from "@/components/NutChiaSe";
import { docMucLuc } from "@/lib/kho-rieng";

export const metadata: Metadata = { title: "KPI Digital" };

const ngayVN = (giay: number) => new Date(giay * 1000).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

async function BangKPI() {
  await connection();
  const ml = await docMucLuc();
  if (!ml.kpi)
    return (
      <div className="my-10 max-w-xl rounded-xl border border-dashed border-vien p-8">
        <h1 className="text-xl font-bold">Chưa có bảng KPI</h1>
        <p className="mt-1 text-chu-phu">Tải tệp bảng KPI (HTML) lên ở trang Quản lý dữ liệu, bảng sẽ hiện ngay tại đây.</p>
        <ChiNguoiSua>
        <Link href="/quan-ly" className="mt-4 inline-flex rounded-md bg-nhan px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-nhan-dam">
          Tải bảng KPI lên
        </Link>
        </ChiNguoiSua>
      </div>
    );
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 py-3">
        <div>
          <h1 className="text-xl font-bold">KPI Digital</h1>
          <p className="text-[13px] text-chu-phu">Bảng KPI nội bộ · cập nhật lúc {ngayVN(ml.kpi.ngay)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
        <NutChiaSe id={ml.kpi.id} ma={ml.kpi.chiaSe} kpi />
        <ChiNguoiSua>
        <Link href="/quan-ly" className="rounded-md px-4 py-2 text-[14px] font-semibold text-chu-phu hover:bg-nen-noi hover:text-chu">
          Cập nhật bảng
        </Link>
        </ChiNguoiSua>
        <a href={`/tep/${ml.kpi.id}`} target="_blank" rel="noopener" className="rounded-md bg-nen-noi px-4 py-2 text-[14px] font-semibold hover:bg-nhan-nhat hover:text-nhan">
          Mở toàn màn hình
        </a>
        </div>
      </div>
      {/* Bảng KPI là trang HTML riêng (d3, bố cục rộng) nên nhúng nguyên trạng, tràn hết chiều ngang */}
      <div className="ml-[calc(50%-50vw)] w-screen border-t border-vien">
        <iframe src={`/tep/${ml.kpi.id}`} title="KPI Digital" className="block h-[calc(100dvh-8.5rem)] min-h-[560px] w-full bg-white" />
      </div>
    </>
  );
}

export default function KPIDigital() {
  return (
    <Suspense fallback={<div className="mt-4 h-[70dvh] animate-pulse rounded-xl bg-nen-phu" />}>
      <BangKPI />
    </Suspense>
  );
}
