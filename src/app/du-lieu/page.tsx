import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ChiNguoiSua } from "@/components/ChiNguoiSua";
import { KhoTep } from "@/components/KhoTep";
import { docMucLuc, thuMucCua } from "@/lib/kho-rieng";

export const metadata: Metadata = { title: "Data" };

async function NoiDung() {
  await connection();
  const ml = await docMucLuc();
  return (
    <KhoTep
      ds={ml.data}
      muc="data"
      thuMuc={thuMucCua(ml, "data")}
      trong={
        <>
          <p className="font-semibold text-chu">Chưa có tệp dữ liệu nào</p>
          <p className="mt-1 text-[14px]">Danh sách khách hàng tiềm năng, số liệu chiến dịch, bảng theo dõi… (csv, xlsx, json) sẽ hiện ở đây khi được tải lên.</p>
          <ChiNguoiSua>
          <Link href="/quan-ly" className="mt-4 inline-flex rounded-md bg-nhan px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-nhan-dam">
            Tải tệp lên
          </Link>
          </ChiNguoiSua>
        </>
      }
    />
  );
}

export default function DuLieu() {
  return (
    <>
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-cam-dam uppercase">Data</p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">Dữ liệu của team</h1>
        <p className="mt-3 max-w-2xl text-chu-phu">Bảng số liệu, tệp xuất từ hệ thống và dữ liệu chiến dịch. Tệp lưu trên máy chủ của team, không nằm trên GitHub, chỉ mở được sau khi đăng nhập.</p>
        <ChiNguoiSua>
        <Link href="/quan-ly" className="mt-5 inline-flex rounded-md bg-nen-noi px-5 py-2.5 text-[14px] font-semibold hover:bg-nhan-nhat hover:text-nhan">
          Quản lý tệp
        </Link>
        </ChiNguoiSua>
      </section>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-nen-phu" />}>
        <NoiDung />
      </Suspense>
    </>
  );
}
