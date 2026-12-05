import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ThaoTacAgent } from "@/components/SoAgent";
import { MAU_TRANG_THAI, docSoAgent } from "@/lib/so-agent";
import { ngayGioVN } from "@/lib/hien-tep";

export const metadata: Metadata = { title: "Sổ agent" };

// Agent nằm trong kho riêng nên không biết trước lúc build: dựng sẵn một mã giả cho phần khung trang
export const generateStaticParams = () => [{ id: "000000000000" }];

function Dong({ nhan, children }: { nhan: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-vien py-3 sm:grid-cols-[200px_1fr]">
      <p className="text-[13px] font-semibold text-chu-phu">{nhan}</p>
      <div className="text-[15px]">{children || <span className="text-xam-chu">Chưa điền</span>}</div>
    </div>
  );
}

async function ChiTiet({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const ds = await docSoAgent();
  const a = ds.find((x) => x.id === id);
  if (!a) notFound();
  // Agent đứng trước / sau trong dây chuyền: khớp đầu ra của agent này với đầu vào của agent khác (gợi ý, không bắt buộc)
  const cungNhom = ds.filter((x) => x.id !== a.id && x.nhom === a.nhom);
  return (
    <>
      <section className="py-8">
        <p className="text-[13px] text-chu-phu">
          <Link href="/so-agent" className="hover:text-nhan">
            Sổ agent
          </Link>{" "}
          / <span className="font-semibold text-cam-dam">{a.nhom}</span>
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl leading-[1.25] font-bold">{a.ten}</h1>
          <span className={`rounded-md px-2.5 py-1 text-[13px] font-semibold ${MAU_TRANG_THAI[a.trangThai]}`}>{a.trangThai}</span>
        </div>
        <p className="mt-2 max-w-3xl text-chu-phu">{a.viec}</p>
        <p className="mt-1 text-[12px] text-xam-chu">Cập nhật {ngayGioVN(a.ngay)}</p>
        <div className="mt-4">
          <ThaoTacAgent a={a} />
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <Dong nhan="Nhận đầu vào">{a.dauVao}</Dong>
          <Dong nhan="Giao kết quả">{a.dauRa}</Dong>
          <Dong nhan="Điểm duyệt của người">{a.nguoiDuyet ? "Có, người duyệt trước khi chuyển bước" : "Không"}</Dong>
          <Dong nhan="Người phụ trách">{a.phuTrach}</Dong>
          <Dong nhan="Người dự phòng">{a.duPhong}</Dong>
          <Dong nhan="Chạy ở đâu">{a.noiChay}</Dong>
          <Dong nhan="Công cụ, mô hình, skill">{a.congCu}</Dong>
          <div className="border-t border-vien pt-4">
            <h2 className="text-lg font-bold">Runbook</h2>
            <p className="text-[13px] text-chu-phu">Các bước xử lý khi agent gặp lỗi, để người dự phòng tự làm được.</p>
            {a.runbook ? (
              <div className="mt-3 rounded-lg border border-vien bg-nen-phu p-4 text-[14px] leading-relaxed whitespace-pre-wrap">{a.runbook}</div>
            ) : (
              <p className="mt-3 rounded-lg border border-dashed border-vien-ro p-4 text-[14px] text-xam-chu">Chưa có runbook. Bấm &ldquo;Sửa thông tin&rdquo; để viết.</p>
            )}
          </div>
        </div>
        <aside>
          <div className="rounded-xl border border-vien p-5">
            <p className="text-[12px] font-semibold tracking-wider text-cam-dam uppercase">Nhật ký chạy</p>
            <p className="mt-2 text-[14px] text-chu-phu">
              Bước tiếp theo: mỗi lần agent chạy xong sẽ tự gửi một dòng báo cáo (thành công hay lỗi, thời gian, chi phí API) về đây. Khi đó ô này hiện số lượt chạy, lỗi gần nhất và chi phí theo tuần.
            </p>
          </div>
          {cungNhom.length > 0 && (
            <div className="mt-4 rounded-xl bg-nen-phu p-5">
              <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">Cùng nhóm {a.nhom}</p>
              <ul className="mt-2 space-y-1.5 text-[14px]">
                {cungNhom.map((x) => (
                  <li key={x.id}>
                    <Link href={`/so-agent/${x.id}`} className="font-semibold text-nhan hover:underline">
                      {x.ten}
                    </Link>{" "}
                    <span className="text-[12px] text-xam-chu">· {x.trangThai}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

export default function TrangAgent({ params }: PageProps<"/so-agent/[id]">) {
  return (
    <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-xl bg-nen-phu" />}>
      <ChiTiet params={params} />
    </Suspense>
  );
}
