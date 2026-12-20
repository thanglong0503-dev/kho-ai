"use client";
import { useState } from "react";
import { ThanhChon } from "@/components/ThanhChon";

// Chuyển giữa các mục trong trang Quản lý; nội dung từng tab do máy chủ dựng sẵn
export function TabQuanLy({ tab }: { tab: { ma: string; ten: string; so: number; noiDung: React.ReactNode }[] }) {
  const [chon, setChon] = useState(tab[1]?.ma ?? tab[0].ma);
  return (
    <div>
      <ThanhChon nhan="Mục dữ liệu" ds={tab} chon={chon} doi={setChon} />
      <div className="pt-5">{tab.find((t) => t.ma === chon)?.noiDung}</div>
    </div>
  );
}
