"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { baoLoi, baoXong, hoiXacNhan } from "@/lib/bao";

export function NutXoa({ id, ten }: { id: string; ten: string }) {
  const router = useRouter();
  const [dang, setDang] = useState(false);
  return (
    <button
      type="button"
      disabled={dang}
      onClick={async () => {
        if (!(await hoiXacNhan({ tieuDe: `Xoá "${ten}"?`, chiTiet: "Tệp mất hẳn khỏi kho, không khôi phục được. Link chia sẻ của tệp (nếu có) cũng ngừng hoạt động.", nut: "Xoá tệp", nguyHiem: true }))) return;
        setDang(true);
        const r = await fetch("/quan-ly/xoa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
        setDang(false);
        if (r.ok) {
          baoXong(`Đã xoá "${ten}".`);
          router.refresh();
        } else baoLoi("Chưa xoá được, thử lại sau.");
      }}
      className="rounded-md px-3 py-1.5 text-[13px] font-semibold text-chu-phu hover:bg-nhan-nhat hover:text-nhan disabled:opacity-50"
    >
      {dang ? "Đang xoá…" : "Xoá"}
    </button>
  );
}
