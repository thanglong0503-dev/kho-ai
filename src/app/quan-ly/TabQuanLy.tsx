"use client";
import { useState } from "react";

// Chuyển giữa các mục trong trang Quản lý; nội dung từng tab do máy chủ dựng sẵn
export function TabQuanLy({ tab }: { tab: { ma: string; ten: string; so: number; noiDung: React.ReactNode }[] }) {
  const [chon, setChon] = useState(tab[1]?.ma ?? tab[0].ma);
  return (
    <div>
      <div className="flex gap-1 overflow-x-auto border-b border-vien [scrollbar-width:none]">
        {tab.map((t) => (
          <button
            key={t.ma}
            type="button"
            onClick={() => setChon(t.ma)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-[15px] font-semibold whitespace-nowrap ${chon === t.ma ? "border-nhan text-nhan" : "border-transparent text-chu-phu hover:text-chu"}`}
          >
            {t.ten} <span className="font-normal">· {t.so}</span>
          </button>
        ))}
      </div>
      <div className="pt-5">{tab.find((t) => t.ma === chon)?.noiDung}</div>
    </div>
  );
}
