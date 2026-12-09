import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { docTep, laTepSoan } from "@/lib/kho-rieng";
import { docNoiDung } from "@/lib/xuat-soan";
import { TrinhSoan } from "./TrinhSoan";

export const metadata: Metadata = { title: "Soạn tài liệu" };

// Tài liệu nằm trong kho riêng nên không biết trước lúc build: dựng sẵn một mã giả cho phần khung trang
export const generateStaticParams = () => [{ id: "0000000000000000" }];

async function NoiDung({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const kq = await docTep(id);
  if (!kq || kq.muc !== "tai-lieu" || !laTepSoan(kq.tep.loai)) notFound();
  // key: chuyển sang tài liệu khác thì dựng lại trình soạn từ đầu
  return <TrinhSoan key={kq.tep.id} tep={kq.tep} noiDung={docNoiDung(kq.tep, kq.noiDung)} />;
}

export default function TrangSoan({ params }: PageProps<"/tai-lieu/soan/[id]">) {
  return (
    <Suspense fallback={<div className="mt-6 h-[70vh] animate-pulse rounded-xl bg-nen-phu" />}>
      <NoiDung params={params} />
    </Suspense>
  );
}
