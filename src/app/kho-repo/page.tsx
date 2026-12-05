import type { Metadata } from "next";
import { Suspense } from "react";
import { BoLocRepo } from "@/components/BoLocRepo";
import { CHU_DE } from "@/lib/chu-de";
import { REPO } from "@/lib/du-lieu";
import { saoGon, soVN } from "@/lib/dinh-dang";

export const metadata: Metadata = {
  title: "Kho repo",
  description: "Tuyển tập repo GitHub mã nguồn mở về AI Agent, công cụ lập trình, dữ liệu và tài liệu tự học, kèm giới thiệu tiếng Việt.",
};

export default function TrangKhoRepo() {
  const tongSao = REPO.reduce((t, r) => t + r.sao, 0);
  const so = [
    { so: soVN(REPO.length), nhan: "repo" },
    { so: String(CHU_DE.length), nhan: "chủ đề" },
    { so: saoGon(tongSao), nhan: "lượt gắn sao" },
  ];
  return (
    <>
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-cam-dam uppercase">Tuyển tập repo GitHub mã nguồn mở</p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">Kho repo</h1>
        <p className="mt-3 max-w-2xl text-chu-phu">
          Repo đáng chú ý về AI Agent, công cụ lập trình, giao diện, dữ liệu và tài liệu tự học. Mỗi repo có một câu giới thiệu tiếng Việt để
          biết nhanh nó dùng làm gì.
        </p>
        <div className="mt-6 flex flex-wrap gap-8">
          {so.map((x) => (
            <div key={x.nhan}>
              <p className="text-3xl font-bold so">{x.so}</p>
              <p className="text-[13px] text-chu-phu">{x.nhan}</p>
            </div>
          ))}
        </div>
      </section>
      <Suspense fallback={<p className="py-10 text-center text-chu-phu">Đang tải danh sách repo…</p>}>
        <BoLocRepo ds={REPO} />
      </Suspense>
    </>
  );
}
