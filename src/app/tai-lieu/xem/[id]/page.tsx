import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NutChiaSe } from "@/components/NutChiaSe";
import { docMucLuc } from "@/lib/kho-rieng";
import { kichThuoc, kieuXem, ngayGioVN, tenGon } from "@/lib/hien-tep";
import { XemTep } from "./XemTep";

export const metadata: Metadata = { title: "Xem tài liệu" };

// Mã tệp không biết trước lúc build: dựng sẵn một mã giả cho phần khung trang
export const generateStaticParams = () => [{ id: "0000000000000000" }];

// Xem tệp PowerPoint, Word, Excel ngay trong Hub (cả tệp ở mục Tài liệu lẫn mục Data)
async function NoiDung({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const ml = await docMucLuc();
  const laData = ml.data.some((x) => x.id === id);
  const t = [...ml["tai-lieu"], ...ml.data].find((x) => x.id === id);
  const kieu = t && kieuXem(t.loai);
  if (!t || !kieu) notFound();
  const goc = laData ? { href: "/du-lieu", ten: "Data" } : { href: "/tai-lieu", ten: "Tài liệu" };
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div className="min-w-0">
          <p className="text-[13px] text-chu-phu">
            <Link href={goc.href} className="hover:text-nhan">
              {goc.ten}
            </Link>
            {t.thuMuc && (
              <>
                {" / "}
                <Link href={`${goc.href}?thu-muc=${encodeURIComponent(t.thuMuc)}`} className="font-semibold text-nhan hover:underline">
                  {t.thuMuc}
                </Link>
              </>
            )}
          </p>
          <h1 className="text-xl font-bold break-words">{tenGon(t.ten)}</h1>
          <p className="text-[13px] text-chu-phu">
            .{t.loai} · {kichThuoc(t.kichThuoc)} · cập nhật {ngayGioVN(t.ngay)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <NutChiaSe id={t.id} ma={t.chiaSe} />
          <a href={`/tep/${t.id}?tai`} className="rounded-md bg-nen-noi px-4 py-2 text-[14px] font-semibold hover:bg-nhan-nhat hover:text-nhan">
            Tải về
          </a>
        </div>
      </div>
      <XemTep key={t.id} id={t.id} kieu={kieu} />
    </>
  );
}

export default function TrangXem({ params }: PageProps<"/tai-lieu/xem/[id]">) {
  return (
    <Suspense fallback={<div className="mt-4 h-[70dvh] animate-pulse rounded-xl bg-nen-phu" />}>
      <NoiDung params={params} />
    </Suspense>
  );
}
