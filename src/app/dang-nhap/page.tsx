import type { Metadata } from "next";
import { Suspense } from "react";
import { FormDangNhap } from "./FormDangNhap";

export const metadata: Metadata = { title: "Đăng nhập" };

async function Form({ searchParams }: { searchParams: PageProps<"/dang-nhap">["searchParams"] }) {
  const t = (await searchParams).tiep;
  return <FormDangNhap tiep={typeof t === "string" ? t : "/"} />;
}

export default function DangNhap({ searchParams }: PageProps<"/dang-nhap">) {
  return (
    <div className="grid min-h-[70dvh] place-items-center py-12">
      <div className="w-full max-w-sm rounded-3xl border border-vien bg-nen p-7 shadow-[0_8px_40px_-12px_rgba(207,62,0,0.18)]">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-nhan text-[15px] font-bold text-white">DB</span>
        <h1 className="mt-5 text-2xl leading-[1.25] font-bold">Digital Business Hub</h1>
        <p className="mt-1.5 text-[14px] text-chu-phu">Trung tâm nội bộ của team Digital Business. Đăng nhập bằng tài khoản chung của team để tiếp tục.</p>
        <Suspense fallback={<div className="mt-7 h-[240px]" />}>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
