import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { KhoTep } from "@/components/KhoTep";
import { docMucLuc, dsThuMuc, thuMucCua } from "@/lib/kho-rieng";
import { NutChiaSe } from "@/components/NutChiaSe";
import { kichThuoc, ngayVN } from "@/lib/hien-tep";
import { FormTaiLen } from "./FormTaiLen";
import { NutXoa } from "./NutXoa";
import { TabQuanLy } from "./TabQuanLy";

export const metadata: Metadata = { title: "Quản lý dữ liệu" };

async function NoiDung() {
  await connection();
  const ml = await docMucLuc();
  const thuMuc = dsThuMuc(ml);
  const kpi = ml.kpi;
  return (
    <>
      <FormTaiLen dsThuMuc={thuMuc} />
      <h2 className="mt-10 mb-3 text-xl font-bold">Đang có trong kho</h2>
      <TabQuanLy
        tab={[
          {
            ma: "kpi",
            ten: "Bảng KPI",
            so: kpi ? 1 : 0,
            noiDung: kpi ? (
              <div className="flex max-w-xl items-center gap-3 rounded-xl bg-nen-phu p-5">
                <span className="grid h-10 w-12 shrink-0 place-items-center rounded-xl bg-nhan-nhat text-[11px] font-bold text-nhan uppercase">{kpi.loai}</span>
                <div className="min-w-0 flex-1">
                  <a href={`/tep/${kpi.id}`} target="_blank" rel="noopener" className="block truncate font-semibold hover:text-nhan">
                    {kpi.ten}
                  </a>
                  <p className="text-[12px] text-chu-phu">
                    {kichThuoc(kpi.kichThuoc)} · {ngayVN(kpi.ngay)}
                  </p>
                </div>
                <NutChiaSe id={kpi.id} ma={kpi.chiaSe} nho kpi />
                <NutXoa id={kpi.id} ten={kpi.ten} />
              </div>
            ) : (
              <p className="text-chu-phu">Chưa có bảng KPI.</p>
            ),
          },
          { ma: "bao-cao", ten: "Báo cáo", so: ml["bao-cao"].length, noiDung: <KhoTep ds={ml["bao-cao"]} muc="bao-cao" quanLy thuMuc={thuMucCua(ml, "bao-cao")} /> },
          { ma: "tai-lieu", ten: "Tài liệu", so: ml["tai-lieu"].length, noiDung: <KhoTep ds={ml["tai-lieu"]} muc="tai-lieu" quanLy thuMuc={thuMucCua(ml, "tai-lieu")} /> },
          { ma: "data", ten: "Data", so: ml.data.length, noiDung: <KhoTep ds={ml.data} muc="data" quanLy thuMuc={thuMucCua(ml, "data")} /> },
        ]}
      />
    </>
  );
}

export default function QuanLy() {
  return (
    <>
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-cam-dam uppercase">Quản lý dữ liệu</p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">Kho dữ liệu của team</h1>
        <p className="mt-3 max-w-2xl text-chu-phu">
          Tải bảng KPI, báo cáo HTML, tài liệu và tệp số liệu lên đây, xếp vào thư mục để dễ tra cứu. Tệp lưu trên máy chủ Vibe Host của team, không nằm trên GitHub, và chỉ người đăng nhập mới mở được.
        </p>
      </section>
      <Suspense fallback={<div className="h-60 animate-pulse rounded-xl bg-nen-phu" />}>
        <NoiDung />
      </Suspense>
    </>
  );
}
