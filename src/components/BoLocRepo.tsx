"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CHU_DE, tenChuDe } from "@/lib/chu-de";
import type { Repo } from "@/lib/du-lieu";
import { ngayVN, saoGon } from "@/lib/dinh-dang";

const MOI_TRANG = 24;
const SAP_XEP = { sao: "Nhiều sao nhất", moi: "Mới thêm", capNhat: "Mới cập nhật", ten: "Tên A–Z" } as const;
type KieuSap = keyof typeof SAP_XEP;

// Bỏ dấu tiếng Việt để gõ "tro ly" cũng ra "trợ lý"
const khongDau = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

export function BoLocRepo({ ds }: { ds: Repo[] }) {
  const [chuDe, setChuDe] = useState("");
  const [tuKhoa, setTuKhoa] = useState("");
  const [ngonNgu, setNgonNgu] = useState("");
  const [sap, setSap] = useState<KieuSap>("sao");
  const [trang, setTrang] = useState(1);
  const o = useRef<HTMLInputElement>(null);
  const dau = useRef<HTMLDivElement>(null);

  // Ctrl K hoặc / để nhảy vào ô tìm
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const dangGo = ["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName ?? "");
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !dangGo)) {
        e.preventDefault();
        o.current?.focus();
      }
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, []);

  const demChuDe = useMemo(() => {
    const d = new Map<string, number>();
    for (const r of ds) d.set(r.chuDe, (d.get(r.chuDe) ?? 0) + 1);
    return d;
  }, [ds]);
  const dsNgonNgu = useMemo(() => {
    const d = new Map<string, number>();
    for (const r of ds) if (r.ngonNgu) d.set(r.ngonNgu, (d.get(r.ngonNgu) ?? 0) + 1);
    return [...d].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([n]) => n);
  }, [ds]);

  const loc = useMemo(() => {
    const tk = khongDau(tuKhoa.trim());
    const kq = ds.filter(
      (r) =>
        (!chuDe || r.chuDe === chuDe) &&
        (!ngonNgu || r.ngonNgu === ngonNgu) &&
        (!tk || khongDau(`${r.ten} ${r.moTa} ${tenChuDe(r.chuDe)}`).includes(tk)),
    );
    const so = {
      sao: (a: Repo, b: Repo) => b.sao - a.sao,
      moi: (a: Repo, b: Repo) => b.them.localeCompare(a.them) || b.sao - a.sao,
      capNhat: (a: Repo, b: Repo) => b.capNhat.localeCompare(a.capNhat),
      ten: (a: Repo, b: Repo) => a.ten.localeCompare(b.ten),
    }[sap];
    return kq.sort(so);
  }, [ds, chuDe, ngonNgu, tuKhoa, sap]);

  const soTrang = Math.max(1, Math.ceil(loc.length / MOI_TRANG));
  const trangHien = Math.min(trang, soTrang);
  const nhom = [...new Set(CHU_DE.map((c) => c.nhom))];
  const chon = (ma: string) => {
    setChuDe(ma);
    setTrang(1);
  };
  const sangTrang = (t: number) => {
    setTrang(t);
    dau.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-2 text-[14px]">
          <button
            onClick={() => chon("")}
            className={`flex w-full justify-between rounded-lg px-3 py-1.5 ${!chuDe ? "bg-nen-noi font-semibold" : "text-chu-phu hover:text-chu"}`}
          >
            Tất cả repo <span className="so">{ds.length}</span>
          </button>
          {nhom.map((n) => (
            <div key={n} className="mt-4">
              <p className="px-3 text-[11px] font-semibold tracking-wider text-chu-phu uppercase">{n}</p>
              {CHU_DE.filter((c) => c.nhom === n).map((c) => (
                <button
                  key={c.ma}
                  onClick={() => chon(c.ma)}
                  className={`mt-0.5 flex w-full justify-between gap-2 rounded-lg px-3 py-1.5 text-left ${
                    chuDe === c.ma ? "bg-nen-noi font-semibold" : "text-chu-phu hover:text-chu"
                  }`}
                >
                  <span>{c.ten}</span>
                  <span className="so">{demChuDe.get(c.ma) ?? 0}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </aside>

      <div className="min-w-0" ref={dau}>
        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-0 flex-1 basis-64">
            <input
              ref={o}
              value={tuKhoa}
              onChange={(e) => {
                setTuKhoa(e.target.value);
                setTrang(1);
              }}
              placeholder="Tìm repo, ví dụ: agent, pdf, video…"
              className="h-10 w-full rounded-full border border-vien bg-nen px-4 pr-16 outline-none focus:border-nhan"
            />
            <kbd className="absolute top-2.5 right-3 rounded border border-vien px-1.5 text-[11px] text-chu-phu">Ctrl K</kbd>
          </div>
          <select value={chuDe} onChange={(e) => chon(e.target.value)} className="h-10 max-w-full rounded-full border border-vien bg-nen px-3 lg:hidden">
            <option value="">Tất cả chủ đề</option>
            {CHU_DE.map((c) => (
              <option key={c.ma} value={c.ma}>
                {c.ten}
              </option>
            ))}
          </select>
          <select
            value={ngonNgu}
            onChange={(e) => {
              setNgonNgu(e.target.value);
              setTrang(1);
            }}
            className="h-10 rounded-full border border-vien bg-nen px-3"
          >
            <option value="">Mọi ngôn ngữ</option>
            {dsNgonNgu.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <select value={sap} onChange={(e) => setSap(e.target.value as KieuSap)} className="h-10 rounded-full border border-vien bg-nen px-3">
            {Object.entries(SAP_XEP).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-3 text-[13px] text-chu-phu">
          {loc.length.toLocaleString("vi-VN")} repo phù hợp · trang {trangHien}/{soTrang}
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {loc.slice((trangHien - 1) * MOI_TRANG, trangHien * MOI_TRANG).map((r) => (
            <article key={r.ten} className="flex flex-col rounded-2xl border border-vien p-4">
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-full bg-nen-noi px-2.5 py-0.5 text-[12px] text-chu-phu">{tenChuDe(r.chuDe)}</span>
                <span className="text-[13px] font-semibold whitespace-nowrap text-sao so">★ {saoGon(r.sao)}</span>
              </div>
              <a href={`https://github.com/${r.ten}`} target="_blank" rel="noopener" className="mt-2 font-semibold break-all hover:text-nhan">
                {r.ten}
              </a>
              <p className="mt-1 flex-1 text-[14px] text-chu-phu">{r.moTa}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-chu-phu">
                {r.ngonNgu && <span>{r.ngonNgu}</span>}
                {r.giayPhep && r.giayPhep !== "NOASSERTION" && <span>{r.giayPhep}</span>}
                <span>cập nhật {ngayVN(r.capNhat)}</span>
                <span className="flex-1" />
                {r.trangChu && (
                  <a href={r.trangChu} target="_blank" rel="noopener" className="hover:text-chu">
                    Trang chủ
                  </a>
                )}
                <a href={`https://github.com/${r.ten}`} target="_blank" rel="noopener" className="font-semibold text-chu hover:text-nhan">
                  GitHub →
                </a>
              </div>
            </article>
          ))}
        </div>
        {loc.length === 0 && <p className="mt-10 text-center text-chu-phu">Không có repo nào khớp. Thử từ khóa khác hoặc bỏ bớt bộ lọc.</p>}

        {soTrang > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2">
            <button disabled={trangHien === 1} onClick={() => sangTrang(trangHien - 1)} className="h-9 rounded-full bg-nen-noi px-4 disabled:opacity-40">
              Trước
            </button>
            <span className="px-2 text-[14px] text-chu-phu so">
              {trangHien} / {soTrang}
            </span>
            <button
              disabled={trangHien === soTrang}
              onClick={() => sangTrang(trangHien + 1)}
              className="h-9 rounded-full bg-nen-noi px-4 disabled:opacity-40"
            >
              Tiếp
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
