"use client";
import { useState } from "react";
import { BieuTuong } from "@/components/BieuTuong";
import { ThanhChon } from "@/components/ThanhChon";
import { TEN_THU, congNgay, dauTuan, gioCua, gonNgay, ngayCua, thuCua, tuNgayGio, type Bai, type KhoDang } from "@/lib/dang-bai-chung";
import { DauNen, Nhan, type LamViec } from "./chung";

type Props = { kho: KhoDang; bai: Bai[]; bay: number; duocSua: boolean; mo: (b: Bai) => void; moMoi: (lich: number | null) => void; lam: LamViec };

export function LichDang({ kho, bai, bay, duocSua, mo, moMoi, lam }: Props) {
  const homNay = ngayCua(bay);
  const [kieu, setKieu] = useState<"tuan" | "thang">("tuan");
  const [moc, setMoc] = useState(homNay);
  const [keo, setKeo] = useState<string | null>(null);
  const [tren, setTren] = useState<string | null>(null);
  const kenh = new Map(kho.kenh.map((k) => [k.id, k]));

  const thang = moc.slice(0, 7);
  const dau = dauTuan(kieu === "tuan" ? moc : `${thang}-01`);
  const cuoiThang = congNgay(`${congNgay(`${thang}-01`, 32).slice(0, 7)}-01`, -1);
  const soNgay = kieu === "tuan" ? 7 : (Date.parse(dauTuan(cuoiThang)) - Date.parse(dau)) / 86400000 + 7;
  const ngay = Array.from({ length: soNgay }, (_, i) => congNgay(dau, i));
  const dich = (n: number) => setMoc(kieu === "tuan" ? congNgay(moc, 7 * n) : n > 0 ? congNgay(cuoiThang, 1) : `${congNgay(`${thang}-01`, -1).slice(0, 7)}-01`);
  // Không dùng Map.groupBy: máy chủ chạy Node 20 chưa có hàm này
  const theoNgay = new Map<string, Bai[]>();
  for (const b of bai.filter((x) => x.lich != null).sort((x, y) => x.lich! - y.lich!)) {
    const n = ngayCua(b.lich!);
    theoNgay.set(n, [...(theoNgay.get(n) ?? []), b]);
  }
  const chuaXep = bai.filter((b) => b.lich == null);

  const tha = (n: string) => {
    const b = kho.bai.find((x) => x.id === keo);
    setKeo(null);
    setTren(null);
    if (!b) return;
    // Bài chưa có giờ thì lấy khung giờ của kênh trong ngày đó, không có thì 09:00
    const khung = kenh.get(b.kenh)?.khungGio.filter((x) => x.thu.includes(thuCua(n))).map((x) => x.gio).sort()[0];
    const t = tuNgayGio(n, b.lich == null ? (khung ?? "09:00") : gioCua(b.lich));
    if (t === b.lich) return;
    void lam("doi-gio", { id: b.id, v: b.v, t }, `Đã xếp "${b.tieuDe}" vào ${gioCua(t)} ngày ${gonNgay(n)}.${t < bay ? " Giờ này đã qua." : ""}`);
  };

  const the = (b: Bai, gon: boolean) => {
    const keoDuoc = duocSua && !b.dich.some((d) => d.dangLuc);
    return (
      <button
        key={b.id}
        type="button"
        draggable={keoDuoc}
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", b.id);
          e.dataTransfer.effectAllowed = "move";
          setKeo(b.id);
        }}
        onDragEnd={() => {
          setKeo(null);
          setTren(null);
        }}
        onClick={() => mo(b)}
        style={{ borderLeftColor: kenh.get(b.kenh)?.mau }}
        className={`block w-full min-w-0 rounded-md border-l-4 bg-nen-phu px-2 py-1.5 text-left hover:bg-nhan-nhat ${keoDuoc ? "cursor-grab" : ""} ${keo === b.id ? "opacity-40" : ""}`}
      >
        <span className="flex flex-wrap items-center gap-1">
          {b.lich != null && <span className="so text-[12px] font-semibold">{gioCua(b.lich)}</span>}
          {!gon && b.dich.map((d) => <DauNen key={d.nen} nen={d.nen} xong={!!d.dangLuc} />)}
        </span>
        <span className={`text-[13px] leading-snug ${gon ? "block truncate" : "line-clamp-2"}`}>{b.tieuDe}</span>
        <span className="mt-1 block">
          <Nhan bai={b} bay={bay} />
        </span>
      </button>
    );
  };

  const nutTron = "grid h-9 w-9 place-items-center rounded-full bg-lop hover:bg-lop-dam";
  return (
    <div className="rounded-xl bg-the p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button type="button" aria-label="Trước" onClick={() => dich(-1)} className={nutTron}>
          <BieuTuong ten="phai" co={18} className="rotate-180" />
        </button>
        <button type="button" aria-label="Sau" onClick={() => dich(1)} className={nutTron}>
          <BieuTuong ten="phai" co={18} />
        </button>
        <button type="button" onClick={() => setMoc(homNay)} className="h-9 rounded-full bg-lop px-4 text-[14px] font-semibold text-nhan hover:bg-lop-dam">
          Hôm nay
        </button>
        <h2 className="so text-[17px] font-bold">{kieu === "tuan" ? `${gonNgay(dau)} – ${gonNgay(congNgay(dau, 6))}/${congNgay(dau, 6).slice(0, 4)}` : `Tháng ${Number(thang.slice(5))}/${thang.slice(0, 4)}`}</h2>
        <div className="ml-auto">
          <ThanhChon nhan="Kiểu lịch" chon={kieu} doi={setKieu} ds={[{ ma: "tuan", ten: "Tuần" }, { ma: "thang", ten: "Tháng" }] as const} />
        </div>
      </div>

      <div className="grid gap-px overflow-hidden rounded-lg border border-vien bg-vien md:grid-cols-7">
        {TEN_THU.slice(1).concat("CN").map((t) => (
          <div key={t} className="bg-the px-2 py-1.5 text-center text-[12px] font-semibold text-chu-phu max-md:hidden">
            {t}
          </div>
        ))}
        {ngay.map((n) => {
          const ds = theoNgay.get(n) ?? [];
          const ngoai = kieu === "thang" && n.slice(0, 7) !== thang;
          return (
            <div
              key={n}
              onDragOver={(e) => {
                if (!keo) return;
                e.preventDefault();
                setTren(n);
              }}
              onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setTren(null)}
              onDrop={(e) => {
                e.preventDefault();
                tha(n);
              }}
              className={`group/ngay min-w-0 space-y-1.5 p-1.5 ${kieu === "tuan" ? "md:min-h-80" : "md:min-h-28"} ${tren === n ? "bg-nhan-nhat" : "bg-the"} ${ngoai ? "max-md:hidden" : ""} ${kieu === "thang" && !ds.length ? "max-md:hidden" : ""}`}
            >
              <div className="flex h-7 items-center justify-between px-1">
                <span className={`so text-[13px] font-semibold ${n === homNay ? "rounded-full bg-cam-dam px-2 py-0.5 text-white" : ngoai ? "text-xam-chu" : "text-chu-phu"}`}>
                  <span className="md:hidden">{TEN_THU[thuCua(n)]} </span>
                  {gonNgay(n)}
                </span>
                {duocSua && n >= homNay && (
                  <button
                    type="button"
                    aria-label={`Soạn bài cho ngày ${gonNgay(n)}`}
                    onClick={() => moMoi(tuNgayGio(n, n === homNay ? gioCua(bay + 3600) >= "01:00" ? gioCua(bay + 3600) : "23:59" : "09:00"))}
                    className="grid h-7 w-7 place-items-center rounded-full text-lg leading-none text-nhan hover:bg-lop focus:opacity-100 md:opacity-0 md:group-hover/ngay:opacity-100"
                  >
                    +
                  </button>
                )}
              </div>
              {(kieu === "thang" ? ds.slice(0, 4) : ds).map((b) => the(b, kieu === "thang"))}
              {kieu === "thang" && ds.length > 4 && (
                <button
                  type="button"
                  onClick={() => {
                    setMoc(n);
                    setKieu("tuan");
                  }}
                  className="px-1 text-[12px] font-semibold text-nhan hover:underline"
                >
                  Còn {ds.length - 4} bài
                </button>
              )}
            </div>
          );
        })}
      </div>

      {chuaXep.length > 0 && (
        <section className="mt-4">
          <h3 className="mb-2 text-[14px] font-bold">
            Chưa xếp lịch <span className="font-normal text-chu-phu">({chuaXep.length}){duocSua && " · kéo vào một ngày để xếp"}</span>
          </h3>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{chuaXep.map((b) => the(b, false))}</div>
        </section>
      )}
    </div>
  );
}
