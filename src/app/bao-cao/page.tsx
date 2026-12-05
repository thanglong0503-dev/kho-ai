import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ChiNguoiSua } from "@/components/ChiNguoiSua";
import { KhoTep } from "@/components/KhoTep";
import { docMucLuc, thuMucCua } from "@/lib/kho-rieng";

export const metadata: Metadata = { title: "Báo cáo & Dashboard" };

async function NoiDung() {
  await connection();
  const ml = await docMucLuc();
  return (
    <KhoTep
      ds={ml["bao-cao"]}
      muc="bao-cao"
      thuMuc={thuMucCua(ml, "bao-cao")}
      trong={
        <>
          <p className="font-semibold text-chu">Chưa có báo cáo nào</p>
          <p className="mt-1 text-[14px]">Dashboard, biểu đồ backtest, bảng tính margin và phí… dạng tệp .html sẽ hiện ở đây, mở xem ngay trong Hub.</p>
          <ChiNguoiSua>
            <Link href="/quan-ly" className="mt-4 inline-flex rounded-md bg-nhan px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-nhan-dam">
              Tải báo cáo lên
            </Link>
          </ChiNguoiSua>
        </>
      }
    />
  );
}

export default function BaoCao() {
  return (
    <>
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-cam-dam uppercase">Báo cáo & Dashboard</p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">Không gian báo cáo chung</h1>
        <p className="mt-3 max-w-2xl text-chu-phu">
          Mỗi báo cáo là một trang HTML (biểu đồ, bảng tính, dashboard) mở xem ngay trong Hub, chia theo thư mục. Bật chia sẻ để gửi link cho người ngoài xem mà không cần đăng nhập.
        </p>
        <ChiNguoiSua>
          <Link href="/quan-ly" className="mt-5 inline-flex rounded-md bg-nen-noi px-5 py-2.5 text-[14px] font-semibold hover:bg-nhan-nhat hover:text-nhan">
            Tải báo cáo lên
          </Link>
        </ChiNguoiSua>
      </section>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-nen-phu" />}>
        <NoiDung />
      </Suspense>
    </>
  );
}
