import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ChuaCaiKhoa, DanhSachTep } from "@/components/DanhSachTep";
import { docMucLuc } from "@/lib/kho-rieng";

export const metadata: Metadata = { title: "Tài liệu nội bộ" };

async function NoiDung() {
  await connection();
  const ml = await docMucLuc();
  if (!ml) return <ChuaCaiKhoa />;
  return (
    <DanhSachTep
      ds={ml["tai-lieu"]}
      trong={
        <>
          <p className="font-semibold text-chu">Chưa có tài liệu nào</p>
          <p className="mt-1 text-[14px]">Quy trình, mẫu báo cáo, hướng dẫn sản phẩm, slide đào tạo… sẽ hiện ở đây khi người quản trị thêm vào kho.</p>
        </>
      }
    />
  );
}

export default function TaiLieu() {
  return (
    <>
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-nhan uppercase">Tài liệu nội bộ</p>
        <h1 className="mt-2 text-4xl leading-[1.2] font-bold">Tài liệu của team</h1>
        <p className="mt-3 max-w-2xl text-chu-phu">Quy trình, biểu mẫu, hướng dẫn và tài liệu đào tạo dùng chung. Tệp được mã hoá khi lưu, chỉ mở được sau khi đăng nhập.</p>
      </section>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-3xl bg-nen-phu" />}>
        <NoiDung />
      </Suspense>
    </>
  );
}
