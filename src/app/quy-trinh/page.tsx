import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { TaoQuyTrinh } from "@/components/QuyTrinh";
import { BA_MUOI_NGAY, docNhatKyGanDay } from "@/lib/nhat-ky-agent";
import { docQuyTrinh } from "@/lib/quy-trinh";
import { docSoAgent } from "@/lib/so-agent";
import { ngayGioVN } from "@/lib/hien-tep";
import { conCho, dsViec } from "@/lib/hop-viec";
import { nhatKyQuyTrinh, tomTatLanChay } from "@/lib/lan-chay";

export const metadata: Metadata = { title: "Quy trình" };

async function DanhSach() {
  await connection();
  const [ds, nk, agent] = await Promise.all([docQuyTrinh(), docNhatKyGanDay(BA_MUOI_NGAY), docSoAgent()]);
  const tenAgent = new Map(agent.map((a) => [a.id, a.ten]));
  // Hộp thư báo: lần chạy đang chờ duyệt và việc còn trong hộp của từng quy trình
  const [tom, viec] = await Promise.all([Promise.all(ds.map(async (q) => tomTatLanChay(q, await nhatKyQuyTrinh(q.id)))), dsViec()]);
  const choDuyet = new Map(ds.map((q, i) => [q.id, tom[i].filter((l) => l.choDuyet > 0)]));
  if (!ds.length) return <p className="rounded-xl border border-dashed border-vien-ro p-8 text-center text-chu-phu">Chưa có quy trình nào. Tài khoản quản lý tạo quy trình đầu tiên ở ô phía trên.</p>;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {ds.map((q) => {
        const cua = nk.filter((l) => l.duAn === q.id);
        const lan = new Set(cua.map((l) => l.lanChay).filter(Boolean)).size;
        const cuoi = cua.reduce((m, l) => Math.max(m, l.t), 0);
        const agentDung = [...new Set(q.buoc.map((b) => b.agent).filter(Boolean))];
        return (
          <Link key={q.id} href={`/quy-trinh/${q.id}`} className="group rounded-xl border border-vien p-5 hover:border-nhan">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-semibold tracking-wider text-cam-dam uppercase">
              {q.buoc.length} bước · {agentDung.length} agent
              <span className={`rounded px-1.5 py-0.5 text-[11px] tracking-normal normal-case ${q.chayNen ? "bg-[#e8f5ee] text-[#1b9e57]" : "bg-nen-noi text-chu-phu"}`}>
                {q.chayNen ? "Bộ chạy nền tự làm" : "Làm trong chat"}
              </span>
              {q.lich?.bat && (
                <span className="rounded bg-[#e8f0fb] px-1.5 py-0.5 text-[11px] tracking-normal text-nhan normal-case">
                  Lịch: {q.lich.thu.map((t) => ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][t]).join(", ")} lúc {q.lich.gio}h
                </span>
              )}
            </p>
            <p className="mt-1 text-lg font-bold group-hover:text-nhan">{q.ten}</p>
            {q.moTa && <p className="mt-1 text-[14px] text-chu-phu">{q.moTa}</p>}
            <p className="mt-3 text-[13px] text-chu-phu">{agentDung.map((a) => (tenAgent.get(a) ?? "").replace(/^Agent\s+/i, "")).filter(Boolean).join(" → ")}</p>
            {(choDuyet.get(q.id)?.length ?? 0) > 0 && (
              <p className="mt-3 rounded-md bg-[#f7f4ff] px-3 py-2 text-[13px] font-semibold text-[#6b4fd8]">
                Chờ bạn duyệt: {choDuyet.get(q.id)!.map((l) => l.ma).join(", ")}
              </p>
            )}
            {viec.some((v) => v.duAn === q.id && conCho(v)) && (
              <p className="mt-2 text-[13px] text-cam-dam">{viec.filter((v) => v.duAn === q.id && conCho(v)).length} {q.chayNen ? " việc đang chờ bộ chạy" : " việc chờ làm trong chat"}</p>
            )}
            <p className="mt-3 border-t border-vien pt-3 text-[13px] text-chu-phu">
              {lan ? `${lan} lần chạy 30 ngày · gần nhất ${ngayGioVN(cuoi)}` : "Chưa có lần chạy nào"}
            </p>
          </Link>
        );
      })}
    </div>
  );
}

export default function TrangQuyTrinh() {
  return (
    <>
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-cam-dam uppercase">MAPS Harness</p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">Quy trình</h1>
        <p className="mt-3 max-w-3xl text-chu-phu">
          Mỗi dự án một quy trình: các bước nối nhau, mỗi bước giao cho một agent trong Sổ agent. Agent đọc quy trình ở đây rồi làm đúng thứ tự, báo cáo từng bước; bạn xem các agent trao đổi với nhau trong từng lần chạy và kéo thả để đổi thứ tự bất cứ lúc nào.
        </p>
        <p className="mt-2 text-[14px]">
          Mới dùng? Đọc{" "}
          <Link href="/huong-dan/van-hanh-agent" className="font-semibold text-nhan underline">
            Vận hành agent từ A đến Z
          </Link>
          .
        </p>
      </section>
      <div className="mb-6">
        <TaoQuyTrinh />
      </div>
      <Suspense fallback={<div className="h-60 animate-pulse rounded-xl bg-nen-phu" />}>
        <DanhSach />
      </Suspense>
    </>
  );
}
