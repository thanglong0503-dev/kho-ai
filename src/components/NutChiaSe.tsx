"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDuocSua } from "@/components/ChiNguoiSua";
import { baoLoi, baoXong, hoiChu, hoiXacNhan } from "@/lib/bao";

// Đang chia sẻ: ai đăng nhập cũng sao chép được link; chỉ tài khoản quyền sửa mới bật hoặc tắt chia sẻ.
// kpi: bảng KPI có số liệu nội bộ nên hỏi lại trước khi mở link công khai
export function NutChiaSe({ id, ma, nho = false, kpi = false }: { id: string; ma: string | null | undefined; nho?: boolean; kpi?: boolean }) {
  const router = useRouter();
  const duocSua = useDuocSua();
  const [dang, setDang] = useState(false);
  const [daChep, setDaChep] = useState(false);
  const co = nho ? "px-3 py-1.5 text-[13px]" : "px-4 py-2 text-[14px]";

  async function chep(m: string) {
    const link = `${location.origin}/chia-se/${m}`;
    try {
      await navigator.clipboard.writeText(link);
      setDaChep(true);
      baoXong("Đã chép link chia sẻ.");
      setTimeout(() => setDaChep(false), 2000);
    } catch {
      await hoiChu({ tieuDe: "Sao chép link này", chiTiet: "Trình duyệt không cho chép tự động. Bấm Ctrl+C để chép.", nut: "Xong", o: { nhan: "Link chia sẻ", giaTri: link } });
    }
  }

  async function dat(bat: boolean) {
    if (!bat && !(await hoiXacNhan({ tieuDe: "Tắt chia sẻ?", chiTiet: "Link đã gửi cho mọi người sẽ không mở được nữa.", nut: "Tắt chia sẻ", nguyHiem: true }))) return;
    if (bat && kpi && !(await hoiXacNhan({ tieuDe: "Mở link công khai cho bảng KPI?", chiTiet: "Ai có link đều xem được toàn bộ số liệu trong bảng mà không cần đăng nhập. Tắt chia sẻ bất cứ lúc nào để link ngừng hoạt động.", nut: "Mở link công khai", nguyHiem: true }))) return;
    setDang(true);
    const r = await fetch("/quan-ly/chia-se", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, bat }) });
    const kq = (await r.json().catch(() => ({}))) as { ma?: string | null; loi?: string };
    setDang(false);
    if (!r.ok) return baoLoi(kq.loi ?? "Chưa đổi được, thử lại sau.");
    if (bat && kq.ma) await chep(kq.ma);
    router.refresh();
  }

  if (ma)
    return (
      <span className="inline-flex flex-wrap items-center gap-1">
        <button type="button" onClick={() => chep(ma)} className={`rounded-md bg-nhan-nhat font-semibold text-nhan hover:bg-nhan hover:text-white ${co}`}>
          {daChep ? "Đã chép link" : "Chép link chia sẻ"}
        </button>
        {duocSua && (
          <button type="button" disabled={dang} onClick={() => dat(false)} className={`rounded-md font-semibold text-chu-phu hover:bg-nen-noi hover:text-chu disabled:opacity-50 ${co}`}>
            Tắt chia sẻ
          </button>
        )}
      </span>
    );
  if (!duocSua) return null;
  return (
    <button type="button" disabled={dang} onClick={() => dat(true)} className={`rounded-md bg-nen-noi font-semibold hover:bg-nhan-nhat hover:text-nhan disabled:opacity-50 ${co}`}>
      {dang ? "Đang tạo link…" : "Chia sẻ công khai"}
    </button>
  );
}
