import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { kichThuoc, ngayVN } from "@/components/DanhSachTep";
import { docMucLuc, type TepRieng } from "@/lib/kho-rieng";
import { FormTaiLen } from "./FormTaiLen";
import { NutXoa } from "./NutXoa";
import { NutChiaSe } from "@/components/NutChiaSe";

export const metadata: Metadata = { title: "Quản lý dữ liệu" };

function Nhom({ tieuDe, ds, choChiaSe = true }: { tieuDe: string; ds: TepRieng[]; choChiaSe?: boolean }) {
  return (
    <div className="min-w-0 rounded-3xl border border-vien p-5">
      <h3 className="font-bold">
        {tieuDe} <span className="font-normal text-chu-phu">· {ds.length}</span>
      </h3>
      {ds.length === 0 ? (
        <p className="mt-2 text-[14px] text-chu-phu">Chưa có tệp.</p>
      ) : (
        <ul className="mt-2 divide-y divide-vien">
          {ds.map((t) => (
            <li key={t.id} className="py-2.5">
              <div className="flex items-center gap-3">
                <span className="w-10 shrink-0 text-[11px] font-bold text-nhan uppercase">{t.loai || "tệp"}</span>
                <div className="min-w-0 flex-1">
                  <a href={`/tep/${t.id}`} target="_blank" rel="noopener" className="block truncate font-medium hover:text-nhan" title={t.ten}>
                    {t.ten}
                  </a>
                  <p className="truncate text-[12px] text-chu-phu">
                    {t.chiaSe && <span className="font-semibold text-nhan">Công khai · </span>}
                    {kichThuoc(t.kichThuoc)} · {ngayVN(t.ngay)}
                    {t.moTa ? ` · ${t.moTa}` : ""}
                  </p>
                </div>
                <NutXoa id={t.id} ten={t.ten} />
              </div>
              {choChiaSe && (
                <div className="mt-1.5 pl-[52px]">
                  <NutChiaSe id={t.id} ma={t.chiaSe} nho />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

async function DanhSach() {
  await connection();
  const ml = await docMucLuc();
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Nhom tieuDe="Bảng KPI" ds={ml.kpi ? [ml.kpi] : []} choChiaSe={false} />
      <Nhom tieuDe="Tài liệu" ds={ml["tai-lieu"]} />
      <Nhom tieuDe="Data" ds={ml.data} />
    </div>
  );
}

export default function QuanLy() {
  return (
    <>
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-nhan uppercase">Quản lý dữ liệu</p>
        <h1 className="mt-2 text-4xl leading-[1.2] font-bold">Kho dữ liệu của team</h1>
        <p className="mt-3 max-w-2xl text-chu-phu">
          Tải bảng KPI, tài liệu và tệp số liệu lên đây. Tệp lưu trên máy chủ Vibe Host của team, không nằm trên GitHub, và chỉ người đăng nhập mới mở được.
        </p>
      </section>
      <FormTaiLen />
      <h2 className="mt-10 mb-3 text-xl font-bold">Đang có trong kho</h2>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-3xl bg-nen-phu" />}>
        <DanhSach />
      </Suspense>
    </>
  );
}
