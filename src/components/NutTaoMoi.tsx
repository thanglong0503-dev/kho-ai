"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { baoLoi } from "@/lib/bao";

// Tạo tài liệu mới soạn ngay trên web (văn bản kiểu Word, bảng tính kiểu Excel) trong thư mục đang xem.
// Dùng ở trang Tài liệu và ngay trong trang đang soạn, để tạo thêm bao nhiêu tài liệu cũng được.
export function NutTaoMoi({ thuMuc, nho = false }: { thuMuc: string | null; nho?: boolean }) {
  const router = useRouter();
  const [mo, setMo] = useState(false);
  const [dangGui, setDangGui] = useState(false);
  // Chỉ coi là "đang tạo" trong lúc gửi và lúc chuyển trang; quay lại trang này thì nút dùng được ngay
  const [dangChuyen, chuyen] = useTransition();
  const dang = dangGui || dangChuyen;

  async function tao(kieu: "hdoc" | "hsheet") {
    setMo(false);
    setDangGui(true);
    try {
      const r = await fetch("/quan-ly/soan/tao", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kieu, thuMuc }) });
      const kq = (await r.json().catch(() => ({}))) as { id?: string; loi?: string };
      if (!r.ok || !kq.id) return baoLoi(kq.loi ?? "Chưa tạo được, thử lại sau.");
      chuyen(() => router.push(`/tai-lieu/soan/${kq.id}`));
    } catch {
      baoLoi("Chưa tạo được, kiểm tra mạng rồi thử lại.");
    } finally {
      setDangGui(false);
    }
  }

  const muc = "flex w-full flex-col rounded-md px-3 py-2 text-left hover:bg-nhan-nhat";
  return (
    <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMo(false)}>
      <button
        type="button"
        disabled={dang}
        onClick={() => setMo(!mo)}
        aria-expanded={mo}
        className={`rounded-md border border-nhan text-nhan hover:bg-nhan-nhat disabled:opacity-50 ${nho ? "px-3.5 py-2 text-[14px] font-semibold" : "px-3.5 py-1.5"}`}
      >
        {dang ? "Đang tạo…" : "+ Tạo mới"}
      </button>
      {mo && (
        <div className="absolute right-0 z-30 mt-1 w-64 rounded-xl border border-vien bg-nen p-1.5 font-normal shadow-lg">
          <button type="button" onClick={() => tao("hdoc")} className={muc}>
            <span className="font-semibold">Văn bản</span>
            <span className="text-[12px] text-chu-phu">Kiểu Google Docs / Word: chữ, bảng, dán ảnh</span>
          </button>
          <button type="button" onClick={() => tao("hsheet")} className={muc}>
            <span className="font-semibold">Bảng tính</span>
            <span className="text-[12px] text-chu-phu">Kiểu Google Sheets / Excel: ô, công thức, lọc</span>
          </button>
        </div>
      )}
    </div>
  );
}
