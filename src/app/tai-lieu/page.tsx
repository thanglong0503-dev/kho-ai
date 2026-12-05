import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ChiNguoiSua } from "@/components/ChiNguoiSua";
import { KhoTep } from "@/components/KhoTep";
import { docMucLuc, thuMucCua } from "@/lib/kho-rieng";

export const metadata: Metadata = { title: "Tài liệu nội bộ" };

async function NoiDung() {
  await connection();
  const ml = await docMucLuc();
  return (
    <KhoTep
      ds={ml["tai-lieu"]}
      muc="tai-lieu"
      thuMuc={thuMucCua(ml, "tai-lieu")}
      trong={
        <>
          <p className="font-semibold text-chu">Chưa có tài liệu nào</p>
          <p className="mt-1 text-[14px]">Quy trình, mẫu báo cáo, hướng dẫn sản phẩm, slide đào tạo… sẽ hiện ở đây khi được tải lên.</p>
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

export default function TaiLieu() {
  return (
    <>
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-cam-dam uppercase">Tài liệu nội bộ</p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">Tài liệu của team</h1>
        <p className="mt-3 max-w-2xl text-chu-phu">Quy trình, biểu mẫu, hướng dẫn và tài liệu đào tạo dùng chung. Tệp lưu trên máy chủ của team, không nằm trên GitHub, chỉ mở được sau khi đăng nhập.</p>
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
