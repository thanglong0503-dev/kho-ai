"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function NutXoa({ id, ten }: { id: string; ten: string }) {
  const router = useRouter();
  const [dang, setDang] = useState(false);
  return (
    <button
      type="button"
      disabled={dang}
      onClick={async () => {
        if (!confirm(`Xoá "${ten}" khỏi kho? Không khôi phục được.`)) return;
        setDang(true);
        const r = await fetch("/quan-ly/xoa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
        setDang(false);
        if (r.ok) router.refresh();
        else alert("Chưa xoá được, thử lại sau.");
      }}
      className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-chu-phu hover:bg-nhan-nhat hover:text-nhan disabled:opacity-50"
    >
      {dang ? "Đang xoá…" : "Xoá"}
    </button>
  );
}
