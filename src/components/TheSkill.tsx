import Link from "next/link";
import { soVN } from "@/lib/dinh-dang";

// Thẻ skill dùng chung cho skill miễn phí, skill của nhóm và bộ dự án
export function TheSkill({
  href,
  nhom,
  nhan,
  tieuDe,
  moTa,
  chip,
  nut,
  noiBat = false,
}: {
  href: string;
  nhom: string;
  nhan: string;
  tieuDe: string;
  moTa: string;
  chip: string[];
  nut: string;
  noiBat?: boolean;
}) {
  return (
    <Link
      href={href}
      prefetch={false}
      className={`group flex min-w-0 flex-col rounded-3xl border bg-nen p-6 transition hover:-translate-y-0.5 hover:border-nhan ${noiBat ? "border-nhan" : "border-vien"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">{nhom}</p>
        <span className="shrink-0 rounded-full bg-nhan-nhat px-2.5 py-0.5 text-[12px] font-semibold text-nhan">{nhan}</span>
      </div>
      <h3 className="mt-2 text-[19px] leading-snug font-bold">{tieuDe}</h3>
      <p className="mt-2 flex-1 text-[14px] text-chu-phu">{moTa}</p>
      <div className="mt-4 flex flex-wrap gap-1.5 text-[12px]">
        {chip.filter(Boolean).map((c) => (
          <span key={c} className="rounded-full border border-vien px-2.5 py-0.5">
            {c}
          </span>
        ))}
      </div>
      <span
        className={`mt-5 rounded-full px-5 py-2.5 text-center text-[14px] font-semibold transition ${
          noiBat ? "bg-nhan text-nen" : "border border-nhan text-nhan group-hover:bg-nhan group-hover:text-nen"
        }`}
      >
        {nut} →
      </span>
    </Link>
  );
}

export const chipSao = (sao: number) => (sao > 0 ? `★ ${soVN(sao)}` : "");
