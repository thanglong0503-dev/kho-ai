import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { docKetQua } from "@/lib/ket-qua";
import { docQuyTrinh } from "@/lib/quy-trinh";
import { kichThuoc, ngayGioVN } from "@/lib/hien-tep";

export const metadata: Metadata = { title: "Kết quả agent" };
// Mã mẫu cho bước dựng; trang thật đọc kho lúc có yêu cầu
export const generateStaticParams = () => [{ id: "0000000000000000" }];

const XEM_TRONG_KHUNG = new Set(["md", "txt", "csv", "json", "html", "htm", "pdf", "svg"]);
const ANH = new Set(["png", "jpg", "jpeg", "webp"]);

async function NoiDung({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const kq = await docKetQua(id);
  if (!kq) notFound();
  const { tep } = kq;
  const qt = tep.duAn ? (await docQuyTrinh()).find((q) => q.id === tep.duAn) : undefined;
  const tenBuoc = qt?.buoc.find((b) => b.id === tep.buoc)?.ten ?? tep.buoc;
  const goc = `/ket-qua/${tep.id}/tep`;
  return (
    <>
      <section className="py-8">
        <p className="text-[13px] font-semibold tracking-wider text-cam-dam uppercase">
          {qt ? (
            <Link href={`/quy-trinh/${qt.id}${tep.lanChay ? `?lan=${encodeURIComponent(tep.lanChay)}` : ""}`} className="hover:underline">
              {qt.ten}
            </Link>
          ) : (
            "Kết quả agent"
          )}
          {tep.lanChay && <span className="text-chu-phu normal-case"> · {tep.lanChay}</span>}
        </p>
        <h1 className="mt-2 text-2xl leading-[1.3] font-bold break-all">{tep.ten}</h1>
        <p className="mt-2 text-[14px] text-chu-phu">
          {tenBuoc ? `Bước ${tenBuoc} · ` : ""}
          {kichThuoc(tep.kichThuoc)} · tải lên {ngayGioVN(tep.t)}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={tep.loai === "md" ? `${goc}?xem` : goc} target="_blank" className="rounded-md bg-nhan px-4 py-2 text-[14px] font-semibold text-white hover:bg-nhan-dam">
            Mở toàn màn hình
          </a>
          <a href={`${goc}?tai`} className="rounded-md bg-nen-noi px-4 py-2 text-[14px] font-semibold hover:text-nhan">
            Tải về
          </a>
        </div>
      </section>
      {XEM_TRONG_KHUNG.has(tep.loai) ? (
        <iframe src={tep.loai === "md" ? `${goc}?xem` : goc} title={tep.ten} className="h-[75vh] w-full rounded-xl border border-vien bg-white" />
      ) : ANH.has(tep.loai) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={goc} alt={tep.ten} className="max-w-full rounded-xl border border-vien" />
      ) : tep.loai === "mp4" ? (
        <video src={goc} controls className="max-h-[75vh] w-full rounded-xl border border-vien bg-black" />
      ) : (
        <p className="rounded-xl border border-dashed border-vien-ro p-8 text-center text-chu-phu">Tệp .{tep.loai} không xem trước được trên web. Bấm Tải về để mở bằng ứng dụng.</p>
      )}
    </>
  );
}

export default function TrangKetQua({ params }: PageProps<"/ket-qua/[id]">) {
  return (
    <Suspense fallback={<div className="mt-8 h-80 animate-pulse rounded-xl bg-nen-phu" />}>
      <NoiDung params={params} />
    </Suspense>
  );
}
