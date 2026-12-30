import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { bay, docTrang } from "@/lib/dang-bai";
import { BangDangBai } from "./BangDangBai";

export const metadata: Metadata = { title: "Đăng bài" };

async function NoiDung() {
  await connection();
  const { kho, tom } = await docTrang();
  return <BangDangBai kho={kho} tom={tom} bayGio={bay()} />;
}

export default function TrangDangBai() {
  return (
    <>
      <section className="pt-8 pb-5">
        <p className="text-[13px] font-semibold text-cam-dam">Đa kênh, đa nền tảng</p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">Đăng bài</h1>
        <p className="mt-3 max-w-2xl text-chu-phu">
          Từ ý tưởng tới bài đã đăng, cho mọi kênh và nền tảng. Hub chưa nối đăng tự động: tới giờ, Hub nhắc và đưa sẵn video, nội dung để bạn đăng tay.
        </p>
      </section>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-nen-phu" />}>
        <NoiDung />
      </Suspense>
    </>
  );
}
