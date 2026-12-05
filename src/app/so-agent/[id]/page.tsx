import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ThaoTacAgent } from "@/components/SoAgent";
import { MAU_TRANG_THAI, docSoAgent } from "@/lib/so-agent";
import { BAY_NGAY, bayGio, docNhatKyGanDay, tongHop } from "@/lib/nhat-ky-agent";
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
  const nk = (await docNhatKyGanDay(30 * 24 * 3600)).filter((l) => l.agent === a.id).sort((x, y) => y.t - x.t);
  const moc = bayGio() - BAY_NGAY;
  const tuan = tongHop(nk.filter((l) => l.t >= moc));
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
            {nk.length ? (
              <>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {[
                    ["Lượt 7 ngày", tuan.luot.toLocaleString("vi-VN")],
                    ["Lỗi", tuan.loi.toLocaleString("vi-VN")],
                    ["Chi phí", `${Math.round(tuan.chiPhi / 1000).toLocaleString("vi-VN")}k`],
                  ].map(([n, v]) => (
                    <div key={n} className="rounded-md bg-nen-phu px-2 py-2.5">
                      <p className="so text-xl font-bold">{v}</p>
                      <p className="text-[11px] text-chu-phu">{n}</p>
                    </div>
                  ))}
                </div>
                {tuan.loiGanNhat && (
                  <p className="mt-3 rounded-md bg-[#fbeaea] px-3 py-2 text-[13px] text-[#d93a3a]">
                    Lỗi gần nhất {ngayGioVN(tuan.loiGanNhat.t)}: {tuan.loiGanNhat.loi}
                  </p>
                )}
                <ul className="mt-3 max-h-80 space-y-1.5 overflow-y-auto text-[13px]">
                  {nk.slice(0, 30).map((l, i) => (
                    <li key={i} className="flex gap-2 border-t border-vien pt-1.5">
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${l.ok ? "bg-[#1b9e57]" : "bg-[#d93a3a]"}`} />
                      <span className="min-w-0">
                        <span className="text-chu-phu">{ngayGioVN(l.t)}</span>
                        {l.giay != null && <span className="text-xam-chu"> · {Math.round(l.giay)} giây</span>}
                        {l.chiPhi != null && <span className="text-xam-chu"> · {Math.round(l.chiPhi).toLocaleString("vi-VN")} đ</span>}
                        <span className="text-xam-chu"> · {l.nguon}</span>
                        {(l.loi || l.ghiChu) && <span className="block break-words">{l.loi ?? l.ghiChu}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-2 text-[14px] text-chu-phu">Chưa có báo cáo. Khi agent gửi báo cáo sau mỗi lần chạy, ô này hiện số lượt, lỗi và chi phí.</p>
            )}
            <p className="mt-3 border-t border-vien pt-3 text-[12px] text-chu-phu">
              Mã agent để gửi báo cáo: <code className="rounded bg-nen-noi px-1.5 py-0.5 text-chu">{a.id}</code>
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
