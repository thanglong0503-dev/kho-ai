import type { Metadata } from "next";

export const metadata: Metadata = { title: "Digital Lab" };

// Digital Lab: nền tảng backtest của Phòng KDS (mã nguồn Python ở F:\MAPS\digital-lab).
// Hub không chạy Python nên gắn bản tính sẵn: `python -m dlab xuat-tinh <repo>/public/digital-lab`
// ghi giao diện + kết quả vào public/digital-lab/. Tệp tĩnh vẫn đi qua proxy đăng nhập như mọi trang khác.
export default function DigitalLab() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 py-3">
        <div>
          <h1 className="text-xl font-bold">Digital Lab</h1>
          <p className="text-[13px] text-chu-phu">Backtest chiến lược, rổ VN30 theo thời điểm, sự kiện FED và các cú sốc lớn · kết quả tính sẵn, bản demo</p>
        </div>
        <a href="/digital-lab/index.html" target="_blank" rel="noopener" className="rounded-md bg-nen-noi px-4 py-2 text-[14px] font-semibold hover:bg-nhan-nhat hover:text-nhan">
          Mở toàn màn hình
        </a>
      </div>
      {/* Giao diện Digital Lab là trang HTML riêng (tự nhận chế độ nhúng khi nằm trong iframe) nên nhúng nguyên trạng, tràn hết chiều ngang */}
      <div className="ml-[calc(50%-50vw)] w-screen border-t border-vien">
        <iframe src="/digital-lab/index.html" title="Digital Lab" className="block h-[calc(100dvh-8.5rem)] min-h-[560px] w-full bg-white" />
      </div>
    </>
  );
}
