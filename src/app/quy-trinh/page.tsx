import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { TaoQuyTrinh } from "@/components/QuyTrinh";
import { BA_MUOI_NGAY, docNhatKyGanDay } from "@/lib/nhat-ky-agent";
import { docQuyTrinh, moTaLich, type QuyTrinh } from "@/lib/quy-trinh";
import { docSoAgent } from "@/lib/so-agent";
import { ngayGioVN } from "@/lib/hien-tep";
import { conCho, dsViec, type Viec } from "@/lib/hop-viec";
import { dsKetQua, type KetQua } from "@/lib/ket-qua";
import { nhatKyQuyTrinh, tomTatLanChay } from "@/lib/lan-chay";

export const metadata: Metadata = { title: "Quy trình" };

async function DanhSach() {
  await connection();
  const [ds, nk, agent] = await Promise.all([docQuyTrinh(), docNhatKyGanDay(BA_MUOI_NGAY), docSoAgent()]);
  const tenAgent = new Map(agent.map((a) => [a.id, a.ten]));
  // Hộp thư báo: lần chạy đang chờ duyệt và việc còn trong hộp của từng quy trình
  const [tom, viec, ketQua] = await Promise.all([Promise.all(ds.map(async (q) => tomTatLanChay(q, await nhatKyQuyTrinh(q.id)))), dsViec(), dsKetQua()]);
  const choDuyet = new Map(ds.map((q, i) => [q.id, tom[i].filter((l) => l.choDuyet > 0)]));
  if (!ds.length) return <p className="rounded-xl border border-dashed border-vien-ro p-8 text-center text-chu-phu">Chưa có quy trình nào. Tài khoản quản lý tạo quy trình đầu tiên ở ô phía trên.</p>;
  return (
    <>
      <DangChay ds={ds} tom={tom} viec={viec} ketQua={ketQua} />
      <h2 className="mb-3 text-xl font-bold">Tất cả quy trình</h2>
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
                  Lịch: {moTaLich(q.lich)}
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
              <p className="mt-2 text-[13px] text-cam-dam">{viec.filter((v) => v.duAn === q.id && conCho(v)).length}
                {q.chayNen ? " việc đang chờ bộ chạy" : " việc chờ làm trong chat"}
              </p>
            )}
            <p className="mt-3 border-t border-vien pt-3 text-[13px] text-chu-phu">
              {lan ? `${lan} lần chạy 30 ngày · gần nhất ${ngayGioVN(cuoi)}` : "Chưa có lần chạy nào"}
            </p>
          </Link>
        );
      })}
      </div>
    </>
  );
}

type TomTat = ReturnType<typeof tomTatLanChay>[number];
const NGAY = 86400;

// Bảng "Đang chạy": nhìn một lần là biết lần chạy nào đang làm, chờ duyệt, kẹt hay vừa xong, khỏi mở từng quy trình
function DangChay({ ds, tom, viec, ketQua }: { ds: QuyTrinh[]; tom: TomTat[][]; viec: Viec[]; ketQua: KetQua[] }) {
  const bay = Math.max(0, ...tom.flat().map((l) => l.capNhat), ...viec.map((v) => v.t));
  type Dong = { q: QuyTrinh; ma: string; xong: number; tong: number; capNhat: number; nhan: string; mau: string; chiTiet: string; ketQua: TomTat["ketQuaCuoi"] };
  const dong: Dong[] = [];
  const vuaXong: Dong[] = [];
  ds.forEach((q, i) => {
    const viecCua = viec.filter((v) => v.duAn === q.id);
    for (const l of tom[i]) {
      if (bay - l.capNhat > 30 * NGAY) continue;
      const v = viecCua.find((x) => x.lanChay === l.ma && conCho(x));
      const dangLam = viecCua.find((x) => x.lanChay === l.ma && x.trangThai === "dang" && !conCho(x));
      // Kết quả mới nhất của lần chạy: tepHub kèm báo cáo, nếu không có thì tệp tải riêng lên Hub (ketQua xếp mới nhất trước)
      const tepRieng = ketQua.find((k) => k.duAn === q.id && k.lanChay === l.ma)?.id ?? null;
      const kqCuoi = l.ketQuaCuoi ? { ...l.ketQuaCuoi, tepHub: l.ketQuaCuoi.tepHub ?? tepRieng } : tepRieng ? { tepHub: tepRieng, link: null, ghiChu: null } : null;
      const goc = { q, ma: l.ma, xong: l.xong, tong: l.tong, capNhat: l.capNhat, ketQua: kqCuoi };
      if (l.hoanTat) {
        if (bay - l.capNhat <= 7 * NGAY) vuaXong.push({ ...goc, nhan: "Hoàn tất", mau: "bg-[#e8f5ee] text-[#1b9e57]", chiTiet: "" });
        continue;
      }
      if (dangLam) dong.push({ ...goc, nhan: "Agent đang làm", mau: "bg-[#e8f0fb] text-nhan", chiTiet: l.tenLamTiep.join(", ") });
      else if (l.tenChoDuyet.length) dong.push({ ...goc, nhan: "Chờ bạn duyệt", mau: "bg-[#f7f4ff] text-[#6b4fd8]", chiTiet: l.tenChoDuyet.join(", ") });
      else if (l.tenLoi.length) dong.push({ ...goc, nhan: "Lỗi", mau: "bg-[#fbeaea] text-[#d93a3a]", chiTiet: l.tenLoi.join(", ") });
      else if (v) dong.push({ ...goc, nhan: q.chayNen ? "Chờ bộ chạy nhận" : "Chờ làm trong chat", mau: "bg-cam-nen text-cam-dam", chiTiet: l.tenLamTiep.join(", ") });
      else dong.push({ ...goc, nhan: "Dừng giữa chừng", mau: "bg-nen-noi text-chu-phu", chiTiet: l.tenLamTiep.length ? `Làm tiếp được: ${l.tenLamTiep.join(", ")}` : "" });
    }
    // Việc mới giao, chưa có bước nào chạy
    for (const v of viecCua) {
      if (!conCho(v) || tom[i].some((l) => l.ma === v.lanChay)) continue;
      dong.push({ q, ma: v.lanChay, xong: 0, tong: q.buoc.length, capNhat: v.t, nhan: q.chayNen ? "Chờ bộ chạy nhận" : "Chờ làm trong chat", mau: "bg-cam-nen text-cam-dam", chiTiet: v.deBai.split("\n")[0].slice(0, 120), ketQua: null });
    }
  });
  dong.sort((a, b) => b.capNhat - a.capNhat);
  const the = (d: Dong) => (
    <li key={`${d.q.id}/${d.ma}`} className="grid gap-x-4 gap-y-1.5 border-t border-vien px-4 py-3 first:border-t-0 md:grid-cols-[1.3fr_1fr_1.4fr_auto] md:items-center">
      <div className="min-w-0">
        <Link href={`/quy-trinh/${d.q.id}?lan=${encodeURIComponent(d.ma)}`} className="font-semibold text-nhan hover:underline">
          {d.q.ten}
        </Link>
        <span className="block truncate text-[12px] text-chu-phu">{d.ma}</span>
      </div>
      <div>
        <div className="flex items-center gap-2 text-[12px] text-chu-phu">
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-nen-noi">
            <span className="block h-full rounded-full bg-cam" style={{ width: `${d.tong ? (100 * d.xong) / d.tong : 0}%` }} />
          </span>
          <span className="so shrink-0">
            {d.xong}/{d.tong} bước
          </span>
        </div>
      </div>
      <div className="min-w-0 text-[13px]">
        <span className={`mr-2 rounded px-1.5 py-0.5 text-[11px] font-semibold ${d.mau}`}>{d.nhan}</span>
        <span className="text-chu-phu">{d.chiTiet}</span>
      </div>
      <div className="flex items-center gap-3 text-[12px] text-chu-phu md:justify-end">
        <span>{ngayGioVN(d.capNhat)}</span>
        {d.ketQua?.tepHub ? (
          <Link href={`/ket-qua/${d.ketQua.tepHub}`} className="font-semibold text-nhan hover:underline">
            Xem kết quả
          </Link>
        ) : d.ketQua?.link && /^https?:\/\//i.test(d.ketQua.link) ? (
          <a href={d.ketQua.link} target="_blank" rel="noopener noreferrer" className="font-semibold text-nhan hover:underline">
            Xem kết quả
          </a>
        ) : null}
      </div>
    </li>
  );
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xl font-bold">
        Đang chạy <span className="text-[14px] font-normal text-chu-phu">({dong.length})</span>
      </h2>
      {dong.length ? (
        <DanhSachGon ds={dong} hien={5} the={the} />
      ) : (
        <p className="rounded-xl border border-dashed border-vien-ro p-5 text-[14px] text-chu-phu">Không có lần chạy nào đang dở. Giao việc ở Hộp việc của từng quy trình.</p>
      )}
      {vuaXong.length > 0 && (
        <details className="group mt-6">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-[15px] font-bold select-none">
            <span className="inline-block transition-transform group-open:rotate-90">›</span>
            Vừa hoàn tất (7 ngày) <span className="text-[14px] font-normal text-chu-phu">({vuaXong.length})</span>
          </summary>
          <div className="mt-3">
            <DanhSachGon ds={vuaXong.sort((a, b) => b.capNhat - a.capNhat)} hien={3} the={the} />
          </div>
        </details>
      )}
    </section>
  );
}

// Danh sách dài thì chỉ hiện vài dòng đầu, phần còn lại cuộn trong khung khi bấm "Xem thêm"
function DanhSachGon<T>({ ds, hien, the }: { ds: T[]; hien: number; the: (x: T) => React.ReactNode }) {
  if (ds.length <= hien) return <ul className="rounded-xl border border-vien">{ds.map(the)}</ul>;
  return (
    <div className="rounded-xl border border-vien">
      <ul>{ds.slice(0, hien).map(the)}</ul>
      <details className="group/them border-t border-vien">
        <summary className="cursor-pointer list-none px-4 py-2.5 text-[14px] font-semibold text-nhan select-none hover:underline">
          <span className="group-open/them:hidden">Xem thêm {ds.length - hien} lần chạy</span>
          <span className="hidden group-open/them:inline">Thu gọn</span>
        </summary>
        <ul className="max-h-[420px] overflow-y-auto border-t border-vien">{ds.slice(hien).map(the)}</ul>
      </details>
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
