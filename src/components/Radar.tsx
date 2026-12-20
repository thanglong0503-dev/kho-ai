"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BieuTuong } from "@/components/BieuTuong";
import { ChiNguoiSua } from "@/components/ChiNguoiSua";
import { ThanhChon } from "@/components/ThanhChon";
import {
  CONG_TY,
  LOAI_TIN,
  MANG_SO,
  MAS,
  moNhanh,
  ngayGon,
  phongBan,
  so,
  tenCty,
  type BanAndroid,
  type CongTy,
  type KhoangTrong,
  type LichHien,
  type LoaiTin,
  type MaTran,
  type MocDiem,
  type Phi,
  type Tin,
  type TinTuyen,
} from "@/lib/radar-chung";

export type CtyGon = CongTy & {
  bieuTuong: string | null;
  anh: string[];
  iosBan: string | null;
  iosNgay: string | null;
  diem: number | null;
  danhGia: number | null;
  moc: MocDiem[];
  play: BanAndroid | null;
  soBan: number;
  phi: Phi | null;
  thiPhan: [number, number] | null;
};
type DuLieu = {
  cty: CtyGon[];
  tin: Tin[];
  pheu: { daDoc: number; khongLap: number; coNoiDung: number };
  thiPhan: { ky: string; kyTruoc: string; nguon: string; link: string } | null;
  maTran: MaTran[];
  ngayMaTran: string | null;
  tuyen: TinTuyen[];
  ngayTuyen: string | null;
  khoangTrong: KhoangTrong[];
  dong: { cty: string; chucDanh: string; dong: string }[];
  lich: LichHien[];
};

const THE = "rounded-xl bg-the";
const NHAN_NHO = "text-[13px] text-chu-phu";
const MAU_LOAI: Record<LoaiTin, string> = {
  "Tính năng mới": "bg-cam-nen text-cam-dam",
  "Khuyến mại": "bg-nhan text-white",
  "Phí & margin": "bg-nhan-nhat text-nhan",
  "Tin công ty": "bg-nhan-nhat text-nhan",
  "Cải tiến": "bg-lop text-chu-phu",
  "Sửa lỗi": "bg-lop text-chu-phu",
};

function Nhan({ loai }: { loai: LoaiTin }) {
  return <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-semibold whitespace-nowrap ${MAU_LOAI[loai]}`}>{loai}</span>;
}

function AnhCty({ c, ma, co = 40 }: { c?: CtyGon; ma: string; co?: number }) {
  const kieu = { width: co, height: co, borderRadius: co * 0.23 };
  if (c?.bieuTuong)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={c.bieuTuong} alt="" width={co} height={co} loading="lazy" style={kieu} className="shrink-0 bg-lop ring-1 ring-black/6" />;
  return (
    <span style={{ ...kieu, fontSize: co * 0.3 }} className="grid shrink-0 place-items-center bg-nhan-nhat font-bold text-nhan uppercase">
      {ma === "NGANH" ? "CK" : ma.slice(0, 3)}
    </span>
  );
}

function TieuDe({ children, phu }: { children: React.ReactNode; phu?: React.ReactNode }) {
  return (
    <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-3 px-1">
      <h2 className="text-[19px] font-bold">{children}</h2>
      {phu && <div className={NHAN_NHO}>{phu}</div>}
    </div>
  );
}

function Trong({ ten }: { ten: string }) {
  return (
    <div className={`${THE} p-8 text-center text-chu-phu`}>
      <p className="font-semibold text-chu">Chưa có {ten}</p>
      <p className="mt-1 text-[14px]">Người quản trị bấm “Nạp dữ liệu” ở đầu trang để đưa tệp lên, hoặc chờ agent cập nhật.</p>
    </div>
  );
}

function DongTin({ t, c, mo }: { t: Tin; c?: CtyGon; mo: (ma: string) => void }) {
  const [xem, setXem] = useState(false);
  return (
    <div className="flex gap-3 px-4 py-3.5">
      <button type="button" onClick={() => mo(t.cty)} aria-label={`Xem hồ sơ ${tenCty(t.cty)}`} className="h-fit rounded-[10px]">
        <AnhCty c={c} ma={t.cty} />
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[14px] font-bold">{tenCty(t.cty)}</span>
          <Nhan loai={t.loai} />
          <span className="so ml-auto text-[12.5px] text-xam-chu">{ngayGon(t.ngay)}</span>
        </div>
        <p className="mt-1 text-[15px] leading-snug">{t.tieuDe}</p>
        {xem && (
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px] text-chu-phu">
            {t.chiTiet.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        )}
        <p className="mt-1.5 flex flex-wrap gap-x-3 text-[12.5px] text-xam-chu">
          {t.link ? (
            <a href={t.link} target="_blank" rel="noopener" className="hover:text-nhan hover:underline">
              {t.nguon}
            </a>
          ) : (
            <span>{t.nguon}</span>
          )}
          {t.soBan > 1 && <span>Lặp lại ở {t.soBan} bản</span>}
          {t.chiTiet.length > 0 && (
            <button type="button" onClick={() => setXem(!xem)} className="font-semibold text-nhan">
              {xem ? "Thu gọn" : `Xem thêm ${t.chiTiet.length} ý`}
            </button>
          )}
        </p>
      </div>
    </div>
  );
}

// ---- Tổng quan ----
function Pheu({ d }: { d: DuLieu }) {
  const dangChuY = d.tin.filter((t) => t.loai !== "Cải tiến" && t.loai !== "Tin công ty").length;
  const tang = [
    { so: d.pheu.daDoc, ten: "bản cập nhật app, bài báo, bài web đã đọc" },
    { so: d.pheu.khongLap, ten: "nói về công ty chứng khoán, đã gộp bản lặp" },
    { so: d.tin.length, ten: "có nội dung cụ thể" },
    { so: dangChuY, ten: "tính năng mới, khuyến mại, phí" },
  ];
  const max = tang[0].so || 1;
  return (
    <section className="flex flex-col rounded-xl bg-nhan p-5 text-white sm:p-6">
      <h2 className="text-[17px] font-bold">Phễu thông tin</h2>
      <p className="mt-0.5 text-[13.5px] text-white/70">Đọc hết, bỏ phần thừa, giữ lại thứ đáng xem</p>
      <div className="mt-5 flex flex-1 flex-col gap-2">
        {tang.map((t, i) => (
          <div key={t.ten} className="flex min-h-14 flex-1 items-center gap-4">
            <div className="flex w-[50%] shrink-0 justify-center self-stretch">
              <div className={`rounded-[14px] ${i === 3 ? "bg-cam" : "bg-white"}`} style={{ width: `${Math.max(9, (t.so / max) * 100)}%`, opacity: i === 3 ? 1 : 0.22 + i * 0.12 }} />
            </div>
            <p className="min-w-0 text-[13px] leading-tight text-white/75">
              <b className="so block text-[25px] leading-tight text-white">{so(t.so)}</b>
              {t.ten}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

// Thứ hạng của MAS trên từng chỉ số; bằng nhau thì cùng hạng
function ViTriMas({ d }: { d: DuLieu }) {
  const hang = (lay: (c: CtyGon) => number | null | undefined, caoTot: boolean) => {
    const ds = d.cty.map((c) => ({ ma: c.ma, x: lay(c) })).filter((x): x is { ma: string; x: number } => x.x != null);
    const m = ds.find((x) => x.ma === MAS);
    if (!m) return null;
    const hon = ds.filter((x) => (caoTot ? x.x > m.x : x.x < m.x)).length;
    const dau = ds.reduce((a, b) => ((caoTot ? b.x > a.x : b.x < a.x) ? b : a));
    return { x: m.x, hang: hon + 1, tong: ds.length, dau, ngang: ds.filter((x) => x.x === m.x).length - 1 };
  };
  const dong = [
    { ten: "Thị phần HOSE", le: "%", r: hang((c) => c.thiPhan?.[0], true), ghi: "cao nhất" },
    { ten: "Phí giao dịch online", le: "%", r: hang((c) => c.phi?.online, false), ghi: "thấp nhất" },
    { ten: "Lãi margin niêm yết", le: "%/năm", r: hang((c) => c.phi?.margin, false), ghi: "thấp nhất" },
    { ten: "Điểm app trên App Store", le: "", r: hang((c) => c.diem, true), ghi: "cao nhất" },
    { ten: "Số đánh giá App Store", le: "", r: hang((c) => c.danhGia, true), ghi: "nhiều nhất" },
  ].filter((x) => x.r);
  return (
    <section className={`${THE} p-5 sm:p-6`}>
      <h2 className="text-[17px] font-bold">Mirae Asset đang đứng ở đâu</h2>
      <p className="mt-0.5 text-[13.5px] text-chu-phu">So với các công ty có số liệu cùng chỉ số</p>
      <div className="mt-4 space-y-3.5">
        {dong.map(({ ten, le, r, ghi }) => (
          <div key={ten}>
            <div className="flex items-baseline justify-between gap-3 text-[14.5px]">
              <span>{ten}</span>
              <span className="so shrink-0 font-bold">
                {so(r!.x)}
                {le}
              </span>
            </div>
            {/* Mỗi vạch là một hạng, vạch cam là MAS */}
            <div className="mt-1.5 flex gap-[3px]">
              {Array.from({ length: r!.tong }, (_, i) => (
                <span key={i} className={`h-[7px] flex-1 rounded-full ${i + 1 === r!.hang ? "bg-cam" : "bg-lop"}`} />
              ))}
            </div>
            <p className="so mt-1 text-[12.5px] text-chu-phu">
              Hạng {r!.hang}/{r!.tong}
              {r!.ngang > 0 && ` (ngang ${r!.ngang} công ty)`} · {ghi}: {tenCty(r!.dau.ma)} {so(r!.dau.x)}
              {le}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function TongQuan({ d, theoMa, mo, sang }: { d: DuLieu; theoMa: Map<string, CtyGon>; mo: (ma: string) => void; sang: (x: Muc) => void }) {
  // Mỗi công ty tối đa 2 tin để một công ty nhiều tin không chiếm hết chỗ
  const dem = new Map<string, number>();
  const noiBat = d.tin
    .filter((t) => {
      if (t.loai === "Cải tiến" || (dem.get(t.cty) ?? 0) >= 2) return false;
      dem.set(t.cty, (dem.get(t.cty) ?? 0) + 1);
      return true;
    })
    .slice(0, 6);
  const uuTien = [...d.khoangTrong].sort((a, b) => b.uuTien - a.uuTien).slice(0, 5);
  return (
    <div className="space-y-8">
      <div className="grid gap-4 lg:grid-cols-2">
        <Pheu d={d} />
        <ViTriMas d={d} />
      </div>
      <div className="grid items-start gap-x-4 gap-y-8 lg:grid-cols-[3fr_2fr]">
        <section className="min-w-0">
          <TieuDe
            phu={
              <button type="button" onClick={() => sang("tin")} className="font-semibold text-nhan">
                Xem tất cả
              </button>
            }
          >
            Đáng chú ý gần đây
          </TieuDe>
          <div className={`ds-ios ${THE} overflow-hidden [--thut:68px]`}>
            {noiBat.map((t) => (
              <DongTin key={t.id} t={t} c={theoMa.get(t.cty)} mo={mo} />
            ))}
            {!noiBat.length && <p className="p-6 text-chu-phu">Chưa có tin. Máy chủ đang quét lần đầu, trang sẽ tự cập nhật.</p>}
          </div>
        </section>
        {uuTien.length > 0 && (
          <section className="min-w-0">
            <TieuDe phu="Đề xuất, chưa phải việc đã chốt">Khoảng trống của MAPS</TieuDe>
            <div className={`ds-ios ${THE} overflow-hidden`}>
              {uuTien.map((k) => (
                <div key={k.ten} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[15px] font-semibold">{k.ten}</p>
                    <span className="mt-1.5 flex shrink-0 gap-1" title={`Ưu tiên ${k.uuTien}/3`} aria-label={`Ưu tiên ${k.uuTien} trên 3`}>
                      {[1, 2, 3].map((i) => (
                        <span key={i} className={`h-2 w-2 rounded-full ${i <= k.uuTien ? "bg-cam" : "bg-lop"}`} />
                      ))}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[13.5px] text-chu-phu">{k.goiY}</p>
                  <p className="mt-0.5 text-[12.5px] text-xam-chu">Đã có: {k.doiThu}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
      <LichQuet d={d} />
    </div>
  );
}

const CU_MOI: Record<number, string> = { 1: "Mỗi ngày", 7: "Mỗi tuần", 14: "2 tuần một lần" };
function LichQuet({ d }: { d: DuLieu }) {
  return (
    <section>
      <TieuDe phu="Máy chủ tự chạy, không cần ai mở trang">Lịch tự khảo sát</TieuDe>
      <div className={`ds-ios ${THE} overflow-hidden`}>
        {d.lich.map((l) => (
          <div key={l.ma} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-0.5 px-4 py-3 sm:grid-cols-[1.2fr_130px_1.3fr_1fr]">
            <div className="min-w-0">
              <p className="text-[15px] font-semibold">{l.ten}</p>
              {l.loi.length > 0 && <p className="text-[12.5px] text-cam-dam">Lần này chưa đọc được: {l.loi.join(", ")}</p>}
            </div>
            <span className="justify-self-end rounded-full bg-nhan-nhat px-2.5 py-1 text-[12.5px] font-semibold text-nhan sm:justify-self-start">{CU_MOI[l.ky]}</span>
            <p className="so text-[13.5px] text-chu-phu">{l.luc ? `Lần gần nhất ${l.luc}${l.moi ? `, có ${l.moi} mục mới` : ""}` : "Chưa quét lần nào"}</p>
            <p className="so text-right text-[13.5px] text-chu-phu">{l.sau ? `Lần tới ${l.sau}` : "Sắp chạy"}</p>
          </div>
        ))}
      </div>
      <p className="mt-2.5 px-1 text-[13px] text-chu-phu">
        Cập nhật tay: thị phần (theo quý), ma trận tính năng, phí của công ty có trang web không cho máy đọc. LinkedIn, Facebook, YouTube và ITviec không cho máy đọc tự động, nên mỗi hồ sơ công ty có nút mở nhanh; thấy tin hay thì người quản trị bấm “Thêm tin” để đưa vào Radar.
      </p>
    </section>
  );
}

// ---- Tin thay đổi ----
const boDau = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();

function TabTin({ d, theoMa, mo }: { d: DuLieu; theoMa: Map<string, CtyGon>; mo: (ma: string) => void }) {
  const [loai, setLoai] = useState<LoaiTin | "tat-ca">("tat-ca");
  const [cty, setCty] = useState<string | null>(null);
  const [tim, setTim] = useState("");
  const [so2, setSo2] = useState(30);
  const khop = useMemo(() => {
    const q = boDau(tim.trim());
    return d.tin.filter((t) => (!cty || t.cty === cty) && (!q || boDau([tenCty(t.cty), t.tieuDe, ...t.chiTiet].join(" ")).includes(q)));
  }, [d.tin, cty, tim]);
  const ds = khop.filter((t) => loai === "tat-ca" || t.loai === loai);
  const thang = new Map<string, Tin[]>();
  for (const t of ds.slice(0, so2)) {
    const k = `Tháng ${Number(t.ngay.slice(5, 7))}/${t.ngay.slice(0, 4)}`;
    thang.set(k, [...(thang.get(k) ?? []), t]);
  }
  const chip = (chon: boolean) => `flex h-9 shrink-0 items-center gap-1.5 rounded-full pr-3.5 pl-1.5 text-[13.5px] font-semibold ${chon ? "bg-nhan text-white" : "bg-the text-chu hover:bg-nhan-nhat"}`;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <ThanhChon nhan="Loại tin" chon={loai} doi={setLoai} ds={[{ ma: "tat-ca" as const, ten: "Tất cả", so: khop.length }, ...LOAI_TIN.map((l) => ({ ma: l, ten: l, so: khop.filter((t) => t.loai === l).length }))]} />
        <label className="flex h-[38px] min-w-52 flex-1 items-center gap-2 rounded-[13px] bg-lop px-3 text-chu-phu focus-within:ring-2 focus-within:ring-nhan/30">
          <BieuTuong ten="tim" co={17} />
          <input value={tim} onChange={(e) => setTim(e.target.value)} type="search" placeholder="Tìm: trái phiếu, AI, phái sinh…" aria-label="Tìm trong tin" className="min-w-0 flex-1 bg-transparent text-[15px] text-chu outline-none" />
        </label>
      </div>
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <button type="button" onClick={() => setCty(null)} className={`${chip(!cty)} pl-3.5!`}>
          Mọi công ty
        </button>
        {d.cty.map((c) => (
          <button key={c.ma} type="button" aria-pressed={cty === c.ma} onClick={() => setCty(cty === c.ma ? null : c.ma)} className={chip(cty === c.ma)}>
            <AnhCty c={c} ma={c.ma} co={25} />
            {c.ten}
          </button>
        ))}
        <button type="button" aria-pressed={cty === "NGANH"} onClick={() => setCty(cty === "NGANH" ? null : "NGANH")} className={`${chip(cty === "NGANH")} pl-3.5!`}>
          Toàn ngành
        </button>
      </div>
      <div className="mt-6 space-y-7">
        {[...thang].map(([k, t]) => (
          <section key={k}>
            <TieuDe phu={`${ds.filter((x) => `Tháng ${Number(x.ngay.slice(5, 7))}/${x.ngay.slice(0, 4)}` === k).length} tin`}>{k}</TieuDe>
            <div className={`ds-ios ${THE} overflow-hidden [--thut:68px]`}>
              {t.map((x) => (
                <DongTin key={x.id} t={x} c={theoMa.get(x.cty)} mo={mo} />
              ))}
            </div>
          </section>
        ))}
        {!ds.length && (
          <div className={`${THE} p-8 text-center text-chu-phu`}>
            <p className="font-semibold text-chu">Không có tin nào khớp</p>
            <p className="mt-1 text-[14px]">{cty && !tim && loai === "tat-ca" ? `Chưa thấy tin nào của ${tenCty(cty)} trong các nguồn đã đọc.` : "Thử bỏ bớt bộ lọc."}</p>
          </div>
        )}
        {ds.length > so2 && (
          <button type="button" onClick={() => setSo2(so2 + 40)} className="mx-auto block rounded-full bg-lop px-5 py-2 text-[14px] font-semibold text-nhan hover:bg-lop-dam">
            Xem thêm {Math.min(40, ds.length - so2)} tin cũ hơn
          </button>
        )}
      </div>
    </div>
  );
}

// ---- Công ty ----
function TabCongTy({ d, mo }: { d: DuLieu; mo: (ma: string) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {d.cty.map((c) => {
        const moi = d.tin.find((t) => t.cty === c.ma);
        return (
          <button key={c.ma} type="button" onClick={() => mo(c.ma)} className={`${THE} flex flex-col p-4 text-left transition-shadow hover:shadow-[0_8px_30px_-12px_rgb(4_25_55/0.3)]`}>
            <span className="flex w-full items-center gap-3">
              <AnhCty c={c} ma={c.ma} co={52} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[17px] font-bold">{c.ten}</span>
                <span className="block truncate text-[13.5px] text-chu-phu">
                  {c.app} {c.iosBan}
                </span>
              </span>
              <BieuTuong ten="phai" co={16} net={2.4} className="text-vien-ro" />
            </span>
            <span className="mt-4 grid w-full grid-cols-3 gap-2 text-center">
              {[
                ["Thị phần", c.thiPhan ? `${so(c.thiPhan[0])}%` : "–"],
                ["Margin", c.phi?.margin != null ? `${so(c.phi.margin)}%` : "–"],
                ["Điểm app", so(c.diem, 1)],
              ].map(([ten, x]) => (
                <span key={ten} className="rounded-[12px] bg-nen-phu py-2">
                  <span className="so block text-[16px] font-bold">{x}</span>
                  <span className="block text-[12px] text-chu-phu">{ten}</span>
                </span>
              ))}
            </span>
            <span className="mt-3 line-clamp-2 text-[13.5px] leading-snug text-chu-phu">{moi ? `${ngayGon(moi.ngay)}: ${moi.tieuDe}` : "Ghi chú cập nhật chỉ nêu sửa lỗi, hiệu năng."}</span>
          </button>
        );
      })}
    </div>
  );
}

function HoSo({ c, d, dong }: { c: CtyGon; d: DuLieu; dong: () => void }) {
  const hop = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const h = hop.current;
    h?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      h?.close();
    };
  }, []);
  const tin = d.tin.filter((t) => t.cty === c.ma);
  const tuyen = d.tuyen.filter((t) => t.cty === c.ma);
  const dau = c.moc.find((m) => m.soDanhGia != null);
  const tang = dau && c.danhGia != null && c.moc.length > 1 ? c.danhGia - (dau.soDanhGia ?? 0) : null;
  const dong2 = [
    c.thiPhan && d.thiPhan && { ten: "Thị phần môi giới HOSE", x: `${so(c.thiPhan[0])}%`, phu: `${d.thiPhan.ky}, kỳ trước ${so(c.thiPhan[1])}%` },
    c.phi?.online != null && { ten: "Phí giao dịch online", x: `${so(c.phi.online, 3)}%`, phu: c.phi.onlineChu },
    c.phi?.margin != null && { ten: "Lãi margin", x: `${so(c.phi.margin)}%/năm`, phu: c.phi.marginChu },
    { ten: "App Store", x: c.diem != null ? `${so(c.diem, 1)} ★` : "–", phu: `Bản ${c.iosBan ?? "?"}, ${ngayGon(c.iosNgay)} · ${so(c.danhGia)} đánh giá${tang != null && dau ? ` (${tang >= 0 ? "+" : ""}${so(tang)} từ ${ngayGon(dau.ngay)})` : ""}` },
    c.play && { ten: "Google Play", x: c.play.diem != null ? `${so(c.play.diem, 1)} ★` : "–", phu: `Bản ${c.play.phienBan ?? "?"}, ${ngayGon(c.play.ngay)} · ${c.play.luotTai ?? "?"} lượt tải` },
  ].filter((x): x is { ten: string; x: string; phu: string } => !!x);
  const coTinhNang = d.maTran.flatMap((m) => m.cot.map((ten, i) => ({ ten, muc: m.o[c.ma]?.[i] ?? "0" }))).filter((x) => x.muc !== "0");
  return (
    <dialog
      ref={hop}
      onClose={dong}
      onClick={(e) => e.target === e.currentTarget && dong()}
      aria-label={`Hồ sơ ${c.ten}`}
      className="truot-len m-auto max-h-[88dvh] w-[min(680px,100vw)] overflow-y-auto overscroll-contain rounded-[26px] bg-trang p-0 backdrop:bg-black/35 max-sm:mb-0 max-sm:max-h-[92dvh] max-sm:max-w-none max-sm:rounded-b-none"
    >
      <div className="kinh sticky top-0 z-10 flex items-center gap-3 border-b border-black/8 px-5 py-3.5">
        <AnhCty c={c} ma={c.ma} co={46} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[20px] leading-tight font-bold">{c.ten}</h2>
          <p className="text-[13.5px] text-chu-phu">
            {c.app} · {c.soBan} bản cập nhật đã lưu
          </p>
        </div>
        <button type="button" onClick={dong} aria-label="Đóng" className="grid h-8 w-8 place-items-center rounded-full bg-lop text-chu-phu hover:bg-lop-dam">
          <BieuTuong ten="dong" co={16} net={2.4} />
        </button>
      </div>
      <div className="space-y-6 p-4 sm:p-5">
        {c.anh.length > 0 && (
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:-mx-5 sm:px-5">
            {c.anh.map((a, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={a} src={a} alt={`Ảnh màn hình ${c.app} ${i + 1}`} loading="lazy" className="h-72 w-auto shrink-0 rounded-[18px] bg-lop ring-1 ring-black/6" />
            ))}
          </div>
        )}
        <div className={`ds-ios ${THE} overflow-hidden`}>
          {dong2.map((x) => (
            <div key={x.ten} className="px-4 py-3">
              <div className="flex justify-between gap-3 text-[15px]">
                <span>{x.ten}</span>
                <b className="so shrink-0">{x.x}</b>
              </div>
              <p className="mt-0.5 text-[13px] text-chu-phu">{x.phu}</p>
            </div>
          ))}
        </div>
        {coTinhNang.length > 0 && (
          <section>
            <TieuDe phu="Nhạt: một phần hoặc ở app riêng">Tính năng đã thấy</TieuDe>
            <div className="flex flex-wrap gap-1.5">
              {coTinhNang.map((x) => (
                <span key={x.ten} className={`rounded-full px-3 py-1 text-[13.5px] font-medium ${x.muc === "2" ? "bg-nhan text-white" : "bg-nhan-nhat text-nhan"}`}>
                  {x.ten}
                </span>
              ))}
            </div>
          </section>
        )}
        <section>
          <TieuDe phu={`${tin.length} tin`}>Đã làm gì</TieuDe>
          <div className={`ds-ios ${THE} overflow-hidden`}>
            {tin.slice(0, 12).map((t) => (
              <div key={t.id} className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <Nhan loai={t.loai} />
                  <span className="so ml-auto text-[12.5px] text-xam-chu">{ngayGon(t.ngay)}</span>
                </div>
                {t.link ? (
                  <a href={t.link} target="_blank" rel="noopener" className="mt-1 block text-[14.5px] leading-snug hover:text-nhan hover:underline">
                    {t.tieuDe}
                  </a>
                ) : (
                  <p className="mt-1 text-[14.5px] leading-snug">{t.tieuDe}</p>
                )}
              </div>
            ))}
            {!tin.length && <p className="p-4 text-[14px] text-chu-phu">Các bản cập nhật đã đọc chỉ ghi sửa lỗi, cải thiện hiệu năng.</p>}
          </div>
        </section>
        {tuyen.length > 0 && (
          <section>
            <TieuDe phu={`${tuyen.length} tin, đọc ngày ${ngayGon(d.ngayTuyen)}`}>Đang tuyển</TieuDe>
            <div className={`ds-ios ${THE} overflow-hidden`}>
              {tuyen.map((t) => (
                <DongTuyen key={t.link + t.chucDanh} t={t} />
              ))}
            </div>
          </section>
        )}
        <section>
          <TieuDe phu="Mở trang để tự xem, máy không đọc được">Xem trên nền tảng khác</TieuDe>
          <div className="flex flex-wrap gap-2">
            {moNhanh(c.ma).map((x) => (
              <a key={x.ten} href={x.link} target="_blank" rel="noopener" className="flex h-9 items-center gap-1.5 rounded-full bg-the px-3.5 text-[14px] font-semibold text-nhan hover:bg-nhan-nhat">
                {x.ten} <BieuTuong ten="ngoai" co={14} />
              </a>
            ))}
          </div>
        </section>
        <a href={c.web} target="_blank" rel="noopener" className="flex items-center justify-center gap-2 rounded-lg bg-the py-3 text-[15px] font-semibold text-nhan">
          Mở trang web công ty <BieuTuong ten="ngoai" co={16} />
        </a>
      </div>
    </dialog>
  );
}

// ---- So sánh ----
function Cham({ muc }: { muc: string }) {
  if (muc === "2") return <span className="inline-block h-3.5 w-3.5 rounded-full bg-nhan align-middle" role="img" aria-label="Đã thấy" />;
  if (muc === "1") return <span className="inline-block h-3.5 w-3.5 rounded-full border-[3px] border-cam align-middle" role="img" aria-label="Một phần" />;
  return <span className="inline-block h-[2px] w-2.5 rounded bg-vien-ro align-middle" role="img" aria-label="Chưa thấy" />;
}

function Cot({ d, lay, donVi, ghi, xepTang = false, le = 2, mo }: { d: DuLieu; lay: (c: CtyGon) => number | null | undefined; donVi: string; ghi?: (c: CtyGon) => string | null; xepTang?: boolean; le?: number; mo: (ma: string) => void }) {
  const ds = d.cty.map((c) => ({ c, x: lay(c) }));
  const co = ds.filter((x): x is { c: CtyGon; x: number } => x.x != null).sort((a, b) => (xepTang ? a.x - b.x : b.x - a.x));
  const thieu = ds.filter((x) => x.x == null);
  const max = Math.max(...co.map((x) => x.x), 0.0001);
  return (
    <div className={`${THE} p-2`}>
      {co.map(({ c, x }) => (
        <button key={c.ma} type="button" onClick={() => mo(c.ma)} className="grid w-full grid-cols-[128px_1fr] items-center gap-x-3 rounded-[14px] px-3 py-2 text-left hover:bg-nen-phu sm:grid-cols-[150px_1fr]">
          <span className={`flex min-w-0 items-center gap-2.5 text-[14px] ${c.ma === MAS ? "font-bold" : "font-medium"}`}>
            <AnhCty c={c} ma={c.ma} co={28} />
            <span className="truncate">{c.ten}</span>
          </span>
          <span className="flex min-w-0 items-center gap-2.5">
            <span className={`h-5 rounded-[6px] ${c.ma === MAS ? "bg-cam" : "bg-nhan"}`} style={{ width: `${Math.max(0.6, (x / max) * 72)}%` }} />
            <span className="so text-[14px] font-bold whitespace-nowrap">
              {so(x, le)}
              {donVi}
            </span>
          </span>
          {ghi?.(c) && <span className="col-start-2 text-[12.5px] leading-snug text-chu-phu">{ghi(c)}</span>}
        </button>
      ))}
      {thieu.length > 0 && <p className="px-3 py-2 text-[13px] text-xam-chu">Chưa có số: {thieu.map((x) => x.c.ten).join(", ")}</p>}
    </div>
  );
}

function TabSoSanh({ d, theoMa, mo }: { d: DuLieu; theoMa: Map<string, CtyGon>; mo: (ma: string) => void }) {
  const [xem, setXem] = useState<"tinh-nang" | "phi" | "thi-phan" | "app">("tinh-nang");
  const coPhi = d.cty.some((c) => c.phi);
  return (
    <div>
      <ThanhChon
        nhan="Chỉ số so sánh"
        chon={xem}
        doi={setXem}
        ds={[
          { ma: "tinh-nang", ten: "Tính năng app" },
          { ma: "phi", ten: "Phí & margin" },
          { ma: "thi-phan", ten: "Thị phần" },
          { ma: "app", ten: "Đánh giá app" },
        ]}
      />
      <div className="mt-6 space-y-8">
        {xem === "tinh-nang" &&
          (d.maTran.length ? (
            <>
              {d.maTran.map((m) => {
                const doiThu = Object.entries(m.o).filter(([k]) => k !== MAS);
                return (
                  <section key={m.nhom}>
                    <TieuDe>{m.nhom}</TieuDe>
                    <div className={`${THE} overflow-x-auto`}>
                      <table className="w-full min-w-[820px] border-collapse text-[13.5px]">
                        <thead>
                          <tr>
                            <th className="sticky left-0 z-[1] bg-the p-3 text-left font-semibold text-chu-phu">Công ty</th>
                            {m.cot.map((c) => (
                              <th key={c} className="w-[12%] p-3 text-center align-bottom text-[12.5px] leading-tight font-semibold text-chu-phu">
                                {c}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {[...d.cty].filter((c) => m.o[c.ma]).map((c) => (
                            <tr key={c.ma} className={`border-t border-vien ${c.ma === MAS ? "bg-cam-nen" : ""}`}>
                              <th className={`sticky left-0 z-[1] p-2.5 pl-3 text-left ${c.ma === MAS ? "bg-cam-nen font-bold" : "bg-the font-medium"}`}>
                                <button type="button" onClick={() => mo(c.ma)} className="flex items-center gap-2.5 whitespace-nowrap">
                                  <AnhCty c={theoMa.get(c.ma)} ma={c.ma} co={26} />
                                  {c.ten}
                                </button>
                              </th>
                              {m.cot.map((ten, i) => (
                                <td key={ten} className="p-2.5 text-center">
                                  <Cham muc={m.o[c.ma][i]} />
                                </td>
                              ))}
                            </tr>
                          ))}
                          <tr className="border-t border-vien-ro text-chu-phu">
                            <th className="sticky left-0 z-[1] bg-the p-3 text-left font-semibold whitespace-nowrap">Đối thủ đã có</th>
                            {m.cot.map((ten, i) => (
                              <td key={ten} className="so p-3 text-center font-semibold">
                                {doiThu.filter(([, v]) => v[i] === "2").length}/{doiThu.length}
                              </td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </section>
                );
              })}
              <p className="flex flex-wrap items-center gap-x-5 gap-y-1 px-1 text-[13px] text-chu-phu">
                <span><Cham muc="2" /> &nbsp;Đã thấy</span>
                <span><Cham muc="1" /> &nbsp;Một phần hoặc ở app riêng</span>
                <span><Cham muc="0" /> &nbsp;Chưa thấy trên store (không có nghĩa là không có)</span>
                <span>Đọc ngày {ngayGon(d.ngayMaTran)}</span>
              </p>
            </>
          ) : (
            <Trong ten="ma trận tính năng" />
          ))}
        {xem === "phi" &&
          (coPhi ? (
            <>
              <section>
                <TieuDe phu="% giá trị giao dịch, thấp đến cao">Phí giao dịch cổ phiếu online</TieuDe>
                <Cot d={d} lay={(c) => c.phi?.online} donVi="%" xepTang ghi={(c) => c.phi?.onlineChu ?? null} mo={mo} />
              </section>
              <section>
                <TieuDe phu="%/năm, mức niêm yết, thấp đến cao">Lãi vay margin</TieuDe>
                <Cot d={d} lay={(c) => c.phi?.margin} donVi="%" xepTang ghi={(c) => c.phi?.marginChu ?? null} mo={mo} />
              </section>
              <p className="px-1 text-[13px] text-chu-phu">
                Máy tự đọc 2 tuần một lần: {d.cty.filter((c) => c.phi?.may).map((c) => c.ten).join(", ") || "chưa có"}. Còn lại cập nhật tay. {d.cty.find((c) => c.phi && !c.phi.may)?.phi?.nguon}. Có nơi đã gồm phí trả Sở, có nơi chưa: đọc dòng ghi chú trước khi so. Gói margin ưu đãi có điều kiện không nằm trong biểu đồ này.
              </p>
            </>
          ) : (
            <Trong ten="biểu phí" />
          ))}
        {xem === "thi-phan" &&
          (d.thiPhan ? (
            <section>
              <TieuDe phu={d.thiPhan.ky}>Thị phần môi giới trên HOSE</TieuDe>
              <Cot
                d={d}
                lay={(c) => c.thiPhan?.[0]}
                donVi="%"
                ghi={(c) => {
                  if (!c.thiPhan) return null;
                  const x = Math.round((c.thiPhan[0] - c.thiPhan[1]) * 100) / 100;
                  return `${x > 0 ? "Tăng" : x < 0 ? "Giảm" : "Không đổi"} ${x ? `${so(Math.abs(x))} điểm %` : ""} so với ${d.thiPhan!.kyTruoc.toLowerCase()}`;
                }}
                mo={mo}
              />
              <p className="mt-3 px-1 text-[13px] text-chu-phu">
                Nguồn:{" "}
                <a href={d.thiPhan.link} target="_blank" rel="noopener" className="underline">
                  {d.thiPhan.nguon}
                </a>
                . Công ty ngoài top 10 không có số công bố.
              </p>
            </section>
          ) : (
            <Trong ten="số thị phần" />
          ))}
        {xem === "app" && (
          <>
            <section>
              <TieuDe phu="Thang 5 sao">Điểm trên App Store</TieuDe>
              <Cot d={d} lay={(c) => c.diem} donVi=" ★" mo={mo} />
            </section>
            <section>
              <TieuDe phu="Càng nhiều, điểm càng đáng tin">Số lượt đánh giá trên App Store</TieuDe>
              <Cot d={d} lay={(c) => c.danhGia} donVi="" ghi={(c) => (c.play ? `Google Play: ${so(c.play.diem, 1)} ★ · ${c.play.luotTai ?? "?"} lượt tải` : null)} mo={mo} />
            </section>
          </>
        )}
      </div>
    </div>
  );
}

// ---- Tuyển dụng ----
function DongTuyen({ t, cty, moi }: { t: TinTuyen; cty?: React.ReactNode; moi?: boolean }) {
  return (
    <a href={t.link} target="_blank" rel="noopener" className="flex items-center gap-3 px-4 py-3 hover:bg-nen-phu">
      {cty}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-snug font-semibold">
          {t.chucDanh}
          {moi && <span className="ml-2 rounded-full bg-cam-nen px-2 py-0.5 align-[1px] text-[11.5px] font-semibold text-cam-dam">Mới</span>}
        </span>
        <span className="mt-0.5 block text-[13px] text-chu-phu">{[cty && tenCty(t.cty), t.cap, t.noi, t.luong !== "Thương lượng" && t.luong, t.den && `hạn ${ngayGon(t.den).slice(0, 5)}`].filter(Boolean).join(" · ")}</span>
      </span>
      <span className="so shrink-0 text-[12.5px] text-xam-chu">{ngayGon(t.ngay).slice(0, 5)}</span>
      <BieuTuong ten="phai" co={14} net={2.4} className="text-vien-ro" />
    </a>
  );
}

// "Mới": Radar thấy lần đầu trong 7 ngày trước lần đọc gần nhất
const laMoi = (t: TinTuyen, moc: string | null) => !!moc && +new Date(moc) - +new Date(t.dau ?? t.ngay) < 7 * 86400e3;

function TabTuyen({ d, theoMa }: { d: DuLieu; theoMa: Map<string, CtyGon> }) {
  const [xem, setXem] = useState<"so" | "tat-ca">("so");
  const [cty, setCty] = useState<string | null>(null);
  if (!d.tuyen.length) return <Trong ten="tin tuyển dụng" />;
  const ds = d.tuyen.map((t) => ({ ...t, phong: phongBan(t.chucDanh) }));
  const mangSo = ds.filter((t) => MANG_SO.includes(t.phong));
  const loc = (xem === "so" ? mangSo : ds).filter((t) => !cty || t.cty === cty);
  const nhom = new Map<string, typeof ds>();
  for (const t of loc) nhom.set(t.phong, [...(nhom.get(t.phong) ?? []), t]);
  const dem = new Map<string, { tong: number; so: number }>();
  for (const t of ds) {
    const x = dem.get(t.cty) ?? { tong: 0, so: 0 };
    x.tong++;
    if (MANG_SO.includes(t.phong)) x.so++;
    dem.set(t.cty, x);
  }
  const cacCty = [...dem].sort((a, b) => b[1].tong - a[1].tong);
  const max = cacCty[0][1].tong;
  const soMoi = ds.filter((t) => laMoi(t, d.ngayTuyen)).length;
  return (
    <div className="space-y-7">
      <section>
        <TieuDe phu={`${ds.length} tin đang mở, ${soMoi} tin mới trong tuần`}>Ai đang tuyển nhiều</TieuDe>
        <div className={`${THE} grid gap-x-6 p-2 lg:grid-cols-2`}>
          {cacCty.map(([ma, x]) => (
            <button key={ma} type="button" aria-pressed={cty === ma} onClick={() => setCty(cty === ma ? null : ma)} className={`grid grid-cols-[150px_1fr] items-center sm:grid-cols-[200px_1fr] gap-x-3 rounded-[14px] px-3 py-2 text-left ${cty === ma ? "bg-nhan-nhat" : "hover:bg-nen-phu"}`}>
              <span className="flex min-w-0 items-center gap-2.5 text-[14px] font-medium">
                <AnhCty c={theoMa.get(ma)} ma={ma} co={28} />
                <span className="truncate">{tenCty(ma)}</span>
              </span>
              <span className="flex min-w-0 items-center gap-2">
                <span className="flex h-5 overflow-hidden rounded-[6px]" style={{ width: `${(x.tong / max) * 80}%` }}>
                  <span className="bg-cam" style={{ width: `${(x.so / x.tong) * 100}%` }} />
                  <span className="flex-1 bg-nhan" />
                </span>
                <span className="so text-[14px] font-bold">{x.tong}</span>
              </span>
            </button>
          ))}
        </div>
        <p className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 px-1 text-[13px] text-chu-phu">
          <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[3px] bg-cam" />Mảng số: kinh doanh số, dữ liệu, công nghệ, marketing</span>
          <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[3px] bg-nhan" />Các phòng ban khác</span>
        </p>
      </section>
      <div className="flex flex-wrap items-center gap-3">
        <ThanhChon
          nhan="Mảng việc"
          chon={xem}
          doi={setXem}
          ds={[
            { ma: "so", ten: "Mảng số", so: mangSo.length },
            { ma: "tat-ca", ten: "Mọi phòng ban", so: ds.length },
          ]}
        />
        {cty && (
          <button type="button" onClick={() => setCty(null)} className="flex h-9 items-center gap-1.5 rounded-full bg-nhan px-3.5 text-[13.5px] font-semibold text-white">
            {tenCty(cty)} <BieuTuong ten="dong" co={14} net={2.4} />
          </button>
        )}
      </div>
      <div className="columns-1 gap-4 lg:columns-2">
        {[...nhom].sort((a, b) => b[1].length - a[1].length).map(([ten, nh]) => (
          <section key={ten} className="mb-7 break-inside-avoid">
            <TieuDe phu={`${nh.length} tin`}>{ten}</TieuDe>
            <div className={`ds-ios ${THE} overflow-hidden [--thut:68px]`}>
              {nh.map((t) => (
                <DongTuyen key={t.link + t.chucDanh} t={t} moi={laMoi(t, d.ngayTuyen)} cty={<AnhCty c={theoMa.get(t.cty)} ma={t.cty} />} />
              ))}
            </div>
          </section>
        ))}
        {!loc.length && <p className={`${THE} p-8 text-center text-chu-phu`}>Không có tin nào khớp, thử chọn “Mọi phòng ban”.</p>}
      </div>
      {d.dong.length > 0 && (
        <section>
          <TieuDe phu="Tuyển xong, hết hạn hoặc đã gỡ">Vừa đóng</TieuDe>
          <div className={`ds-ios ${THE} overflow-hidden`}>
            {d.dong.slice(0, 12).map((t, i) => (
              <div key={i} className="flex justify-between gap-3 px-4 py-2.5 text-[14px]">
                <span className="min-w-0">
                  <b>{tenCty(t.cty)}</b> · {t.chucDanh}
                </span>
                <span className="so shrink-0 text-[12.5px] text-xam-chu">{ngayGon(t.dong).slice(0, 5)}</span>
              </div>
            ))}
          </div>
        </section>
      )}
      <p className="px-1 text-[13px] text-chu-phu">
        Đọc ngày {ngayGon(d.ngayTuyen)} từ VietnamWorks, CareerLink và trang tuyển dụng của KIS, Vietcap, HSC, MBS. Phòng ban do máy xếp theo tên chức danh, có thể lệch vài tin. KIS và Vietcap không ghi ngày đăng nên dùng ngày Radar thấy lần đầu. Tin chỉ đăng trên LinkedIn, ITviec hay TopCV không nằm trong số này, nên số tin ít chưa chắc là ít tuyển.
      </p>
    </div>
  );
}

// ---- Nút của người quản trị ----
type TrangThai = { dang: boolean; buoc: string | null };
function NutQuanTri({ bao }: { bao: (s: string) => void }) {
  const router = useRouter();
  const [ban, setBan] = useState(false);
  const [buoc, setBuoc] = useState<string | null>(null);
  const [them, setThem] = useState(false);
  const tep = useRef<HTMLInputElement>(null);
  const nap = async (f: File) => {
    setBan(true);
    try {
      const r = await fetch("/radar/nap", { method: "POST", body: await f.text(), headers: { "Content-Type": "application/json" } });
      const k = (await r.json()) as { loi?: string; phan?: string[]; doiPhi?: number };
      bao(r.ok ? `Đã nạp: ${k.phan?.join(", ")}.${k.doiPhi ? ` Phát hiện ${k.doiPhi} thay đổi phí.` : ""}` : (k.loi ?? "Không thực hiện được."));
      router.refresh();
    } catch {
      bao("Mất kết nối, hãy thử lại.");
    }
    setBan(false);
  };
  // Quét chạy nền trên máy chủ; trang hỏi tiến độ vài giây một lần, đóng trang thì máy chủ vẫn quét tiếp
  const quet = async () => {
    setBuoc("Đang bắt đầu");
    try {
      const r = await fetch("/radar/quet", { method: "POST" });
      if (!r.ok) throw new Error();
      for (let dang = true; dang; ) {
        await new Promise((x) => setTimeout(x, 2500));
        const k = (await (await fetch("/radar/quet")).json()) as TrangThai;
        dang = k.dang;
        if (k.buoc) setBuoc(k.buoc);
        router.refresh();
      }
      bao("Đã quét xong mọi nguồn. Xem từng nguồn ở “Lịch tự khảo sát”, cuối mục Tổng quan.");
    } catch {
      bao("Không hỏi được tiến độ. Máy chủ có thể vẫn đang quét, tải lại trang sau một phút.");
    }
    setBuoc(null);
  };
  const nut = "flex h-9 items-center gap-2 rounded-full px-4 text-[14px] font-semibold disabled:opacity-60";
  return (
    <div className="flex flex-wrap gap-2">
      <input
        ref={tep}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) await nap(f);
        }}
      />
      <button type="button" onClick={() => setThem(true)} className={`${nut} bg-lop text-nhan hover:bg-lop-dam`}>
        Thêm tin
      </button>
      <button type="button" disabled={ban} onClick={() => tep.current?.click()} className={`${nut} bg-lop text-nhan hover:bg-lop-dam`}>
        <BieuTuong ten="len" co={17} />
        {ban ? "Đang nạp…" : "Nạp dữ liệu"}
      </button>
      <button type="button" disabled={!!buoc} onClick={quet} className={`${nut} bg-nhan text-white hover:bg-nhan-dam`}>
        <BieuTuong ten="lam-moi" co={17} className={buoc ? "animate-spin" : ""} />
        {buoc ? `${buoc}…` : "Quét ngay"}
      </button>
      {them && <HopThem dong={() => setThem(false)} bao={bao} />}
    </div>
  );
}

function HopThem({ dong, bao }: { dong: () => void; bao: (s: string) => void }) {
  const router = useRouter();
  const hop = useRef<HTMLDialogElement>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [ban, setBan] = useState(false);
  useEffect(() => hop.current?.showModal(), []);
  const o = "mt-1 h-11 w-full rounded-[12px] bg-the px-3 text-[15px] outline-none focus:ring-2 focus:ring-nhan/30";
  return (
    <dialog ref={hop} onClose={dong} onClick={(e) => e.target === e.currentTarget && dong()} aria-label="Thêm tin" className="truot-len m-auto w-[min(460px,94vw)] rounded-[26px] bg-trang p-5 backdrop:bg-black/35">
      <form
        className="space-y-3.5"
        onSubmit={async (e) => {
          e.preventDefault();
          setBan(true);
          setLoi(null);
          try {
            const r = await fetch("/radar/them", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
            const k = (await r.json()) as { loi?: string };
            if (r.ok) {
              bao("Đã thêm vào Radar.");
              router.refresh();
              dong();
              return;
            }
            setLoi(k.loi ?? "Không lưu được.");
          } catch {
            setLoi("Mất kết nối, hãy thử lại.");
          }
          setBan(false);
        }}
      >
        <div>
          <h2 className="text-[20px] font-bold">Thêm tin</h2>
          <p className="mt-0.5 text-[13.5px] text-chu-phu">Dành cho tin thấy trên LinkedIn, Facebook, YouTube, ITviec… nơi máy không được đọc.</p>
        </div>
        <label className="block text-[13.5px] font-semibold">
          Loại
          <select name="loai" className={o}>
            <option value="tin">Tin về công ty (sản phẩm, khuyến mại, nhân sự…)</option>
            <option value="tuyen">Tin tuyển dụng</option>
          </select>
        </label>
        <label className="block text-[13.5px] font-semibold">
          Công ty
          <select name="cty" className={o}>
            {CONG_TY.map((c) => (
              <option key={c.ma} value={c.ma}>
                {c.ten}
              </option>
            ))}
            <option value="NGANH">Toàn ngành</option>
          </select>
        </label>
        <label className="block text-[13.5px] font-semibold">
          Tiêu đề hoặc tên vị trí
          <input name="tieuDe" required minLength={5} maxLength={240} className={o} />
        </label>
        <label className="block text-[13.5px] font-semibold">
          Đường dẫn
          <input name="link" type="url" required placeholder="https://" className={o} />
        </label>
        {loi && (
          <p role="alert" className="text-[14px] text-cam-dam">
            {loi}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={dong} className="h-10 rounded-full bg-lop px-5 text-[14.5px] font-semibold text-nhan hover:bg-lop-dam">
            Đóng
          </button>
          <button type="submit" disabled={ban} className="h-10 rounded-full bg-nhan px-5 text-[14.5px] font-semibold text-white hover:bg-nhan-dam disabled:opacity-60">
            {ban ? "Đang lưu…" : "Lưu"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

const MUC = [
  { ma: "tong-quan", ten: "Tổng quan" },
  { ma: "tin", ten: "Tin thay đổi" },
  { ma: "cong-ty", ten: "Công ty" },
  { ma: "so-sanh", ten: "So sánh" },
  { ma: "tuyen-dung", ten: "Tuyển dụng" },
] as const;
type Muc = (typeof MUC)[number]["ma"];

export function Radar(d: DuLieu) {
  const [muc, setMuc] = useState<Muc>("tong-quan");
  const [xem, setXem] = useState<string | null>(null);
  const [bao, setBao] = useState<string | null>(null);
  const theoMa = useMemo(() => new Map(d.cty.map((c) => [c.ma, c])), [d.cty]);
  const cty = xem ? theoMa.get(xem) : undefined;
  const router = useRouter();
  // Trang để mở sẵn thì tự lấy số mới: 5 phút một lần khi đang xem, và ngay khi quay lại tab
  useEffect(() => {
    const lamMoi = () => document.visibilityState === "visible" && router.refresh();
    const dongHo = setInterval(lamMoi, 5 * 60_000);
    document.addEventListener("visibilitychange", lamMoi);
    return () => {
      clearInterval(dongHo);
      document.removeEventListener("visibilitychange", lamMoi);
    };
  }, [router]);
  const bao1 = d.lich.find((l) => l.ma === "bao");
  const sang = (x: Muc) => {
    setMuc(x);
    window.scrollTo({ top: 0 });
  };
  return (
    <>
      <section className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pt-8 pb-5">
        <div>
          <h1 className="text-[30px] leading-tight font-bold">Radar đối thủ</h1>
          <p className="mt-1 text-[14.5px] text-chu-phu">
            {d.cty.length} công ty chứng khoán · tự khảo sát theo lịch
            {bao1?.luc ? `, mới nhất lúc ${bao1.luc}` : " · đang quét lần đầu"}
          </p>
        </div>
        <ChiNguoiSua>
          <NutQuanTri bao={setBao} />
        </ChiNguoiSua>
      </section>
      {bao && (
        <div role="status" className="mb-4 flex items-start justify-between gap-3 rounded-lg bg-nhan-nhat px-4 py-3 text-[14.5px] text-nhan">
          {bao}
          <button type="button" onClick={() => setBao(null)} aria-label="Ẩn thông báo" className="mt-0.5">
            <BieuTuong ten="dong" co={16} net={2.4} />
          </button>
        </div>
      )}
      <ThanhChon nhan="Mục của Radar" ds={MUC} chon={muc} doi={setMuc} />
      <div className="mt-6">
        {muc === "tong-quan" && <TongQuan d={d} theoMa={theoMa} mo={setXem} sang={sang} />}
        {muc === "tin" && <TabTin d={d} theoMa={theoMa} mo={setXem} />}
        {muc === "cong-ty" && <TabCongTy d={d} mo={setXem} />}
        {muc === "so-sanh" && <TabSoSanh d={d} theoMa={theoMa} mo={setXem} />}
        {muc === "tuyen-dung" && <TabTuyen d={d} theoMa={theoMa} />}
      </div>
      {cty && <HoSo key={cty.ma} c={cty} d={d} dong={() => setXem(null)} />}
    </>
  );
}
