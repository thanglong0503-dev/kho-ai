import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChiNguoiSua } from "@/components/ChiNguoiSua";
import { NutChiaSe } from "@/components/NutChiaSe";
import { docMucLuc } from "@/lib/kho-rieng";
import { ngayGioVN, tenGon } from "@/lib/hien-tep";

export const metadata: Metadata = { title: "Báo cáo" };

// Báo cáo nằm trong kho riêng nên không biết trước lúc build: dựng sẵn một mã giả cho phần khung trang (đầu trang đọc đường dẫn),
// còn mã thật được dựng lúc có người mở
export const generateStaticParams = () => [{ id: "0000000000000000" }];

async function XemBaoCao({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const ml = await docMucLuc();
  const t = ml["bao-cao"].find((x) => x.id === id);
  if (!t) notFound();
  // Báo cáo khác cùng thư mục để chuyển nhanh
  const cung = ml["bao-cao"].filter((x) => x.id !== t.id && (x.thuMuc ?? null) === (t.thuMuc ?? null)).slice(0, 8);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div className="min-w-0">
          <p className="text-[13px] text-chu-phu">
            <Link href="/bao-cao" className="hover:text-nhan">
              Báo cáo
            </Link>
            {t.thuMuc && (
              <>
                {" / "}
                <Link href={`/bao-cao?thu-muc=${encodeURIComponent(t.thuMuc)}`} className="font-semibold text-nhan hover:underline">
                  {t.thuMuc}
                </Link>
              </>
            )}
          </p>
          <h1 className="truncate text-xl font-bold">{tenGon(t.ten)}</h1>
          <p className="text-[13px] text-chu-phu">
            Cập nhật {ngayGioVN(t.ngay)}
            {t.moTa ? ` · ${t.moTa}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ChiNguoiSua>
            <Link href="/quan-ly" className="rounded-md px-4 py-2 text-[14px] font-semibold text-chu-phu hover:bg-nen-noi hover:text-chu">
              Cập nhật bản mới
            </Link>
          </ChiNguoiSua>
          <NutChiaSe id={t.id} ma={t.chiaSe} />
          <a href={`/tep/${t.id}`} target="_blank" rel="noopener" className="rounded-md bg-nen-noi px-4 py-2 text-[14px] font-semibold hover:bg-nhan-nhat hover:text-nhan">
            Mở toàn màn hình
          </a>
        </div>
      </div>
      {cung.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-3 text-[13px] whitespace-nowrap [scrollbar-width:none]">
          <span className="py-1.5 text-chu-phu">Cùng thư mục:</span>
          {cung.map((x) => (
            <Link key={x.id} href={`/bao-cao/${x.id}`} className="rounded-md bg-nen-phu px-3 py-1.5 font-semibold text-chu-phu hover:bg-nhan-nhat hover:text-nhan">
              {tenGon(x.ten)}
            </Link>
          ))}
        </div>
      )}
      {/* Trang HTML nhúng nguyên trạng, tràn hết chiều ngang; máy chủ đã cho chạy trong hộp cát */}
      <div className="ml-[calc(50%-50vw)] w-screen border-t border-vien">
        <iframe src={`/tep/${t.id}`} title={tenGon(t.ten)} className="block h-[calc(100dvh-9rem)] min-h-[560px] w-full bg-white" />
      </div>
    </>
  );
}

export default function TrangBaoCao({ params }: PageProps<"/bao-cao/[id]">) {
  return (
    <Suspense fallback={<div className="mt-4 h-[70dvh] animate-pulse rounded-xl bg-nen-phu" />}>
      <XemBaoCao params={params} />
    </Suspense>
  );
}
