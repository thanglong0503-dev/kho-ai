"use client";

import { useState } from "react";

// Một dòng lệnh kèm nút chép
export function DongLenh({ lenh }: { lenh: string }) {
  const [daChep, setDaChep] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-xl border border-vien bg-nen-phu py-1.5 pr-1.5 pl-3">
      <code className="min-w-0 flex-1 overflow-x-auto font-mono text-[13px] whitespace-nowrap">{lenh}</code>
      <button
        onClick={() => {
          navigator.clipboard.writeText(lenh).then(() => {
            setDaChep(true);
            setTimeout(() => setDaChep(false), 1500);
          });
        }}
        className="shrink-0 rounded-lg bg-nen-noi px-3 py-1 text-[12px] font-semibold hover:bg-vien"
      >
        {daChep ? "Đã chép" : "Chép"}
      </button>
    </div>
  );
}
