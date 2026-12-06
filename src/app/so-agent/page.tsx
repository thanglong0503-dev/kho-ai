import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { BangAgent } from "@/components/SoAgent";
import { ChiNguoiSua } from "@/components/ChiNguoiSua";
import { chatLuong } from "@/lib/chat-luong";
import { docQuyTrinh } from "@/lib/quy-trinh";
import { BAY_NGAY, BA_MUOI_NGAY, bayGio, docNhatKyGanDay, gioTietKiem, tongHop } from "@/lib/nhat-ky-agent";
import { MUC_TIEU, NHOM_AGENT, docSoAgent } from "@/lib/so-agent";

export const metadata: Metadata = { title: "Sổ agent" };

function O({ nhan, so, phu }: { nhan: string; so: React.ReactNode; phu: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-nen-phu p-5">
      <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">{nhan}</p>
      <p className="so mt-1 text-3xl font-bold">{so}</p>
      <div className="mt-1 text-[13px] text-chu-phu">{phu}</div>
    </div>
  );
}

async function NoiDung() {
  await connection();
  const [ds, nk30, qts] = await Promise.all([docSoAgent(), docNhatKyGanDay(BA_MUOI_NGAY), docQuyTrinh()]);
  const duAnCo = new Set(qts.map((q) => q.id));
  const nk = nk30.filter((l) => l.t >= bayGio() - BAY_NGAY);
  const tuan = tongHop(nk);
  const tietKiem = gioTietKiem(nk30, new Map(ds.map((a) => [a.id, a.phutLamTay ?? 0])));
  const coKhai = ds.filter((a) => a.phutLamTay).length;
  const thongKe = Object.fromEntries(
    ds
      .map((a) => [a.id, { ...tongHop(nk.filter((l) => l.agent === a.id)), datLanDau: chatLuong(nk30, a.id, bayGio() - BA_MUOI_NGAY, bayGio() + 1, duAnCo)?.datLanDau ?? null }] as const)
      .filter(([, t]) => t.luot > 0 || t.datLanDau != null),
  );
  const chayThat = ds.filter((a) => a.trangThai === "Chạy thật").length;
  const dangLam = ds.filter((a) => a.trangThai === "Đang xây" || a.trangThai === "Chạy thử").length;
  const chuaGiao = ds.filter((a) => !a.phuTrach || !a.duPhong).length;
  const cuoi = MUC_TIEU[MUC_TIEU.length - 1];
  return (
    <>
      {ds.length > 0 && (
        <>
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <O
              nhan="Agent chạy thật"
              so={
                <>
                  {chayThat}
                  <span className="text-lg font-semibold text-xam-chu"> / {cuoi.so}</span>
                </>
              }
              phu={
                <>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-sm bg-nen-noi">
                    <div className="h-full bg-cam" style={{ width: `${Math.min(100, (chayThat / cuoi.so) * 100)}%` }} />
                  </div>
                  <p className="mt-1.5">{MUC_TIEU.map((m) => `≥ ${m.so} ${m.moc}`).join(" · ")}</p>
                </>
              }
            />
            <O
              nhan="Lượt chạy 7 ngày"
              so={tuan.luot.toLocaleString("vi-VN")}
              phu={
                tuan.luot
                  ? `Thành công ${Math.round(((tuan.luot - tuan.loi) / tuan.luot) * 100)}% · chi phí ${Math.round(tuan.chiPhi).toLocaleString("vi-VN")} đ`
                  : `Chưa có báo cáo · ${dangLam} agent đang xây, chạy thử`
              }
            />
            <O
              nhan="Giờ tiết kiệm 30 ngày"
              so={tietKiem.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}
              phu={`≈ ${(tietKiem / 8).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} ngày công · ${coKhai}/${ds.length} agent đã khai phút làm tay`}
            />
            <O nhan="Thiếu người phụ trách" so={chuaGiao} phu="Chưa có phụ trách hoặc dự phòng" />
          </section>
          <section className="mt-3 grid gap-2 sm:grid-cols-5">
            {NHOM_AGENT.map((n) => {
              const trong = ds.filter((a) => a.nhom === n);
              return (
                <div key={n} className="rounded-lg border border-vien px-4 py-3">
                  <p className="text-[12px] font-semibold text-cam-dam">{n}</p>
                  <p className="so mt-0.5 text-[15px]">
                    <b>{trong.filter((a) => a.trangThai === "Chạy thật").length}</b>
                    <span className="text-chu-phu"> chạy thật / {trong.length} agent</span>
                  </p>
                </div>
              );
            })}
          </section>
          <div className="mt-8" />
        </>
      )}
      <BangAgent ds={ds} thongKe={thongKe} />
    </>
  );
}

export default function SoAgent() {
  return (
    <>
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-cam-dam uppercase">MAPS Harness</p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">Sổ agent</h1>
        <p className="mt-3 max-w-2xl text-chu-phu">
          Danh bạ các agent của dây chuyền: mỗi agent làm việc gì, nhận gì và giao gì, ai phụ trách, ai dự phòng, có điểm duyệt của người không, và runbook khi gặp lỗi. Dữ liệu lưu trên máy chủ của team, không nằm trên GitHub.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/quy-trinh" className="inline-flex rounded-md bg-nhan px-4 py-2 text-[14px] font-semibold text-white hover:bg-nhan-dam">
            Xem quy trình làm việc của các agent
          </Link>
        <ChiNguoiSua>
          <Link href="/quan-ly/ma-bao-cao" className="inline-flex rounded-md bg-nen-noi px-4 py-2 text-[14px] font-semibold hover:text-nhan">
            Mã báo cáo và cách nối agent
          </Link>
        </ChiNguoiSua>
        </div>
      </section>
      <Suspense fallback={<div className="h-60 animate-pulse rounded-xl bg-nen-phu" />}>
        <NoiDung />
      </Suspense>
    </>
  );
}
