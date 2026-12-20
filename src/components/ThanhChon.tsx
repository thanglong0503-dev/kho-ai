"use client";

// Thanh chọn phân đoạn kiểu iOS (segmented control). Nhiều mục quá thì kéo ngang được.
export function ThanhChon<T extends string>({ ds, chon, doi, nhan }: { ds: readonly { ma: T; ten: string; so?: number }[]; chon: T; doi: (ma: T) => void; nhan: string }) {
  return (
    <div role="tablist" aria-label={nhan} className="inline-flex max-w-full gap-0.5 overflow-x-auto rounded-[13px] bg-lop p-[3px] [scrollbar-width:none]">
      {ds.map((x) => (
        <button
          key={x.ma}
          type="button"
          role="tab"
          aria-selected={chon === x.ma}
          onClick={(e) => {
            doi(x.ma);
            // Màn hình hẹp: kéo mục vừa chọn vào giữa để không bị khuất
            e.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
          }}
          className={`h-8 shrink-0 rounded-[10px] px-3.5 text-[14px] font-semibold whitespace-nowrap transition-colors ${chon === x.ma ? "bg-white text-nhan shadow-[0_1px_4px_rgb(0_0_0/0.12)]" : "text-chu-phu hover:text-chu"}`}
        >
          {x.ten}
          {x.so != null && <span className="so ml-1.5 font-medium opacity-60">{x.so}</span>}
        </button>
      ))}
    </div>
  );
}
