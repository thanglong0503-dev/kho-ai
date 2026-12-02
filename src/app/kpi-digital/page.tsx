import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ChuaCaiKhoa } from "@/components/DanhSachTep";
import { docMucLuc } from "@/lib/kho-rieng";

export const metadata: Metadata = { title: "KPI Digital" };

const ngayVN = (giay: number) => new Date(giay * 1000).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

async function BangKPI() {
  await connection();
  const ml = await docMucLuc();
  if (!ml) return <div className="py-6"><ChuaCaiKhoa /></div>;
  if (!ml.kpi) return <p className="py-10 text-chu-phu">Chưa có bảng KPI trong kho.</p>;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 py-3">
        <div>
          <h1 className="text-xl font-bold">KPI Digital</h1>
          <p className="text-[13px] text-chu-phu">Bảng KPI nội bộ · cập nhật kho lúc {ngayVN(ml.capNhat)}</p>
        </div>
        <a href={`/tep/${ml.kpi}`} target="_blank" rel="noopener" className="rounded-full bg-nen-noi px-4 py-2 text-[14px] font-semibold hover:bg-nhan-nhat hover:text-nhan">
          Mở toàn màn hình
        </a>
      </div>
      {/* Bảng KPI là trang HTML riêng (d3, bố cục rộng) nên nhúng nguyên trạng, tràn hết chiều ngang */}
      <div className="ml-[calc(50%-50vw)] w-screen border-t border-vien">
        <iframe src={`/tep/${ml.kpi}`} title="KPI Digital" className="block h-[calc(100dvh-8.5rem)] min-h-[560px] w-full bg-white" />
      </div>
    </>
  );
}

export default function KPIDigital() {
  return (
    <Suspense fallback={<div className="mt-4 h-[70dvh] animate-pulse rounded-3xl bg-nen-phu" />}>
      <BangKPI />
    </Suspense>
  );
}
