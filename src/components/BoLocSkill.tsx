"use client";

import { useMemo, useState } from "react";
import { TheSkill, chipSao } from "@/components/TheSkill";

export type SkillGon = { ten: string; tieuDe: string; nhom: string; moTa: string; tacGia: string; giayPhep: string; sao: number };

const khongDau = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

// Lọc skill miễn phí theo nhóm công việc và từ khóa
export function BoLocSkill({ ds, nhom }: { ds: SkillGon[]; nhom: string[] }) {
  const [chon, setChon] = useState("");
  const [tuKhoa, setTuKhoa] = useState("");
  const dem = useMemo(() => {
    const d = new Map<string, number>();
    for (const s of ds) d.set(s.nhom, (d.get(s.nhom) ?? 0) + 1);
    return d;
  }, [ds]);
  const loc = useMemo(() => {
    const tk = khongDau(tuKhoa.trim());
    return ds.filter((s) => (!chon || s.nhom === chon) && (!tk || khongDau(`${s.tieuDe} ${s.moTa} ${s.ten} ${s.tacGia} ${s.nhom}`).includes(tk)));
  }, [ds, chon, tuKhoa]);

  const nut = (ma: string, ten: string, so: number) => (
    <button
      key={ma || "tat-ca"}
      onClick={() => setChon(ma)}
      className={`rounded-full border px-3.5 py-1.5 text-[13px] whitespace-nowrap ${
        chon === ma ? "border-nhan bg-nhan font-semibold text-white" : "border-vien text-chu-phu hover:text-chu"
      }`}
    >
      {ten} <span className="ml-0.5 opacity-70 so">{so}</span>
    </button>
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {nut("", "Tất cả", ds.length)}
        {nhom.map((n) => nut(n, n, dem.get(n) ?? 0))}
      </div>
      <input
        value={tuKhoa}
        onChange={(e) => setTuKhoa(e.target.value)}
        placeholder="Tìm skill, ví dụ: excel, quảng cáo, báo cáo…"
        className="mt-4 h-10 w-full max-w-md rounded-full border border-vien bg-nen px-4 outline-none focus:border-nhan"
      />
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loc.map((s) => (
          <TheSkill
            key={s.ten}
            href={`/kho-skill/mien-phi/${s.ten}`}
            nhom={s.nhom}
            nhan="Miễn phí"
            tieuDe={s.tieuDe}
            moTa={s.moTa}
            chip={[s.tacGia, s.giayPhep, chipSao(s.sao)]}
            nut="Xem chi tiết, lấy prompt cài"
          />
        ))}
      </div>
      {loc.length === 0 && <p className="mt-8 text-center text-chu-phu">Không có skill nào khớp. Thử từ khóa khác.</p>}
    </div>
  );
}
