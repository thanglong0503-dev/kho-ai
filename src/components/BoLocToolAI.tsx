"use client";

import { useMemo, useState } from "react";

export type NgayTin = { nhan: string; tin: { tieuDe: string; link: string; nguon: string; gio: string; tomTat: string; tiengViet: boolean }[] };
export type ToolGon = { ten: string; nhom: string; gia: string; link: string; moTa: string };

function Nut({ chon, onClick, children }: { chon: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-[13px] whitespace-nowrap ${
        chon ? "border-nhan bg-nhan font-semibold text-white" : "border-vien text-chu-phu hover:text-chu"
      }`}
    >
      {children}
    </button>
  );
}

// Tin nhanh AI theo ngày, lọc tiếng Việt / tiếng Anh
export function TinNhanhAI({ ngay }: { ngay: NgayTin[] }) {
  const [ngu, setNgu] = useState<"" | "vi" | "en">("");
  const [soNgay, setSoNgay] = useState(1);
  const loc = useMemo(
    () =>
      ngay
        .map((d) => ({ ...d, tin: d.tin.filter((t) => !ngu || (ngu === "vi") === t.tiengViet) }))
        .filter((d) => d.tin.length > 0),
    [ngay, ngu],
  );
  const dem = (f: (t: NgayTin["tin"][number]) => boolean) => ngay.reduce((a, d) => a + d.tin.filter(f).length, 0);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Nut chon={ngu === ""} onClick={() => setNgu("")}>
          Tất cả <span className="opacity-70 so">{dem(() => true)}</span>
        </Nut>
        <Nut chon={ngu === "vi"} onClick={() => setNgu("vi")}>
          Báo Việt <span className="opacity-70 so">{dem((t) => t.tiengViet)}</span>
        </Nut>
        <Nut chon={ngu === "en"} onClick={() => setNgu("en")}>
          Quốc tế <span className="opacity-70 so">{dem((t) => !t.tiengViet)}</span>
        </Nut>
      </div>
      {loc.length === 0 && <p className="mt-8 text-chu-phu">Chưa đọc được tin nào lúc này, quay lại sau ít phút.</p>}
      {loc.slice(0, soNgay).map((d) => (
        <div key={d.nhan} className="mt-6">
          <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">
            {d.nhan} · <span className="so">{d.tin.length}</span> tin
          </p>
          <ul className="mt-3 divide-y divide-vien rounded-2xl border border-vien">
            {d.tin.map((t) => (
              <li key={t.link}>
                <a href={t.link} target="_blank" rel="noopener" className="flex gap-4 p-4 hover:bg-nen-phu">
                  <span className="w-11 shrink-0 pt-0.5 text-[13px] text-chu-phu so">{t.gio}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug">{t.tieuDe}</span>
                    {t.tomTat && <span className="mt-1 line-clamp-2 block text-[14px] text-chu-phu">{t.tomTat}</span>}
                    <span className="mt-1.5 block text-[12px] font-semibold text-nhan">{t.nguon} ↗</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {loc.length > soNgay && (
        <button onClick={() => setSoNgay(loc.length)} className="mt-5 rounded-full border border-vien px-5 py-2.5 text-[14px] font-semibold hover:border-nhan">
          Xem tin các ngày trước
        </button>
      )}
    </div>
  );
}

const MAU_GIA: Record<string, string> = {
  "Miễn phí": "bg-nhan-nhat text-nhan",
  "Có bản miễn phí": "border border-vien",
  "Trả phí": "bg-nen-noi text-chu-phu",
};

// Lưới công cụ AI lọc theo nhóm
export function LuoiToolAI({ ds, nhom }: { ds: ToolGon[]; nhom: string[] }) {
  const [chon, setChon] = useState("");
  const loc = ds.filter((t) => !chon || t.nhom === chon);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Nut chon={chon === ""} onClick={() => setChon("")}>
          Tất cả <span className="opacity-70 so">{ds.length}</span>
        </Nut>
        {nhom.map((n) => (
          <Nut key={n} chon={chon === n} onClick={() => setChon(n)}>
            {n} <span className="opacity-70 so">{ds.filter((t) => t.nhom === n).length}</span>
          </Nut>
        ))}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loc.map((t) => (
          <a
            key={t.ten}
            href={t.link}
            target="_blank"
            rel="noopener"
            className="flex min-w-0 flex-col rounded-3xl border border-vien p-5 transition hover:-translate-y-0.5 hover:border-nhan"
          >
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://www.google.com/s2/favicons?domain=${new URL(t.link).hostname}&sz=64`}
                alt=""
                width={32}
                height={32}
                loading="lazy"
                className="h-8 w-8 shrink-0 rounded-lg bg-white p-0.5"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{t.ten}</p>
                <p className="truncate text-[12px] text-chu-phu">{t.nhom}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${MAU_GIA[t.gia] ?? "border border-vien"}`}>{t.gia}</span>
            </div>
            <p className="mt-3 flex-1 text-[14px] text-chu-phu">{t.moTa}</p>
            <span className="mt-3 truncate text-[12px] font-semibold text-nhan">{new URL(t.link).hostname.replace(/^www\./, "")} ↗</span>
          </a>
        ))}
      </div>
    </div>
  );
}
