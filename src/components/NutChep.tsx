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

// Khối chữ nhiều dòng (prompt cài) kèm nút chép nổi bật
export function KhoiChep({ noiDung, nhan = "Chép prompt", tieuDe = "Prompt cài" }: { noiDung: string; nhan?: string; tieuDe?: string }) {
  const [daChep, setDaChep] = useState(false);
  return (
    <div className="overflow-hidden rounded-lg border border-vien">
      <div className="flex items-center justify-between gap-3 border-b border-vien bg-nen-phu px-4 py-2">
        <span className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">{tieuDe}</span>
        <button
          onClick={() => {
            navigator.clipboard.writeText(noiDung).then(() => {
              setDaChep(true);
              setTimeout(() => setDaChep(false), 1500);
            });
          }}
          className="rounded-md bg-nhan px-4 py-1.5 text-[13px] font-semibold text-nen hover:opacity-90"
        >
          {daChep ? "Đã chép" : nhan}
        </button>
      </div>
      <pre className="max-h-80 overflow-auto p-4 font-mono text-[13px] leading-relaxed whitespace-pre-wrap">{noiDung}</pre>
    </div>
  );
}
