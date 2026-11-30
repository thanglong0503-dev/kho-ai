import Link from "next/link";
import { tenChuDe } from "@/lib/chu-de";
import type { Repo } from "@/lib/du-lieu";
import { saoGon } from "@/lib/dinh-dang";

// Ảnh xem trước GitHub tự tạo cho mỗi repo (avatar, số người đóng góp, sao, fork)
export function AnhRepo({ ten, className = "" }: { ten: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://opengraph.githubassets.com/1/${ten}`}
      alt={`Ảnh giới thiệu ${ten} trên GitHub`}
      width={1200}
      height={600}
      loading="lazy"
      decoding="async"
      className={`aspect-[2/1] w-full bg-white object-cover ${className}`}
    />
  );
}

export function TheRepo({ r }: { r: Repo }) {
  const [chu, ten] = r.ten.split("/");
  return (
    <Link
      href={`/kho-repo/${r.duong}`}
      prefetch={false}
      className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-vien bg-nen transition hover:-translate-y-0.5 hover:border-nhan"
    >
      <AnhRepo ten={r.ten} className="border-b border-vien" />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-full bg-nhan-nhat px-2.5 py-0.5 text-[12px] font-medium text-nhan">{tenChuDe(r.chuDe)}</span>
          <span className="text-[13px] font-semibold whitespace-nowrap text-sao so">★ {saoGon(r.sao)}</span>
        </div>
        <p className="mt-2 break-all">
          <span className="text-chu-phu">{chu}/</span>
          <span className="font-semibold group-hover:text-nhan">{ten}</span>
        </p>
        <p className="mt-1 line-clamp-3 flex-1 text-[14px] text-chu-phu">{r.moTa}</p>
        <div className="mt-3 flex items-center gap-3 text-[12px] text-chu-phu">
          {r.ngonNgu && <span>{r.ngonNgu}</span>}
          {r.giayPhep && <span>{r.giayPhep}</span>}
          <span className="flex-1" />
          <span className="font-semibold text-chu group-hover:text-nhan">Chi tiết →</span>
        </div>
      </div>
    </Link>
  );
}
