// Bộ biểu tượng nét mảnh dùng chung (khung 24, nét 1.8), vẽ bằng SVG nên không cần tải thư viện
const NET = {
  nha: "M4 11.2 12 4.5l8 6.7M6 9.8V19a1 1 0 0 0 1 1h3.2v-5h3.6v5H17a1 1 0 0 0 1-1V9.8",
  "bieu-do": "M5 20v-7M10 20V6M15 20v-9.5M20 20V9",
  "dong-ho": "M4.6 17.5a8.5 8.5 0 1 1 14.8 0M12 14l3.8-4.6M12 14.2v.1",
  radar: "M12 12 18.2 5.8M20.5 12A8.5 8.5 0 1 1 12 3.5M16.6 12A4.6 4.6 0 1 1 12 7.4M12 12v.01",
  lich: "M5.5 5.5h13a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1ZM4.5 10h15M8.5 3.5v4M15.5 3.5v4M8.5 14.5l2.2 2 4.8-4",
  binh: "M9.5 4h5M10.5 4v6L5.6 18a1.4 1.4 0 0 0 1.2 2h10.4a1.4 1.4 0 0 0 1.2-2l-4.9-8V4M8 15h8",
  tia: "M13 3.5 5.5 13.5H12l-1 7 7.5-10H12z",
  nguoi: "M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 19.5c.4-3.2 2.8-5 6-5s5.6 1.8 6 5M16 5a3.3 3.3 0 0 1 0 6.3M18 14.9c1.7.8 2.7 2.3 3 4.6",
  luong: "M4 5h5v5H4zM15 14h5v5h-5zM9 7.5h5.5a3 3 0 0 1 3 3V14",
  hop: "M12 3.5 20 8v8l-8 4.5L4 16V8zM4.2 8.1 12 12.5l7.8-4.4M12 12.5v8",
  "manh-ghep": "M10 5.5a2 2 0 1 1 4 0V7h4v4h-1.5a2 2 0 1 0 0 4H18v4.5H6V15H4.5M6 15v-4M6 11V7h4V5.5",
  ma: "M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.5 5l-3 14",
  "lap-lanh": "M11 4.5 12.8 10l5.7 1.8-5.7 1.8L11 19.5l-1.8-5.9L3.5 11.8 9.2 10zM18.5 3.5v4M16.5 5.5h4",
  "thu-muc": "M3.5 7.5a1.5 1.5 0 0 1 1.5-1.5h4l2 2.5h8a1.5 1.5 0 0 1 1.5 1.5v7.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z",
  trang: "M7 3.5h7l4 4v13H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1ZM13.5 3.5V8H18M9 12.5h6M9 16h6",
  "co-so": "M4.5 6.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3ZM4.5 6.5v11c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-11M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3",
  hoi: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM9.7 9.6a2.4 2.4 0 1 1 3.6 2.1c-.8.5-1.3 1-1.3 1.9M12 16.5v.1",
  "chinh-sua": "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4ZM9 19.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z",
  ra: "M14 4.5H6.5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1H14M10.5 12H20M16.5 8.5 20 12l-3.5 3.5",
  "tai-khoan": "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20c.6-3.7 3.5-5.7 7.5-5.7s6.9 2 7.5 5.7",
  tim: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l4.5 4.5",
  "lam-moi": "M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9M19.5 4.5V9H15",
  dong: "M6.5 6.5l11 11M17.5 6.5l-11 11",
  phai: "M9.5 5.5 16 12l-6.5 6.5",
  xuong: "M6 9.5l6 6 6-6",
  ngoai: "M9 5H5.5v13.5H19V15M13 5h6v6M19 5l-8.5 8.5",
  len: "M12 16V4.5M7.5 9 12 4.5 16.5 9M5 19.5h14",
} as const;
export type TenBieuTuong = keyof typeof NET;

export function BieuTuong({ ten, co = 20, className = "", net = 1.8 }: { ten: TenBieuTuong; co?: number; className?: string; net?: number }) {
  return (
    <svg width={co} height={co} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={net} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`shrink-0 ${className}`}>
      <path d={NET[ten]} />
    </svg>
  );
}

// Ô vuông bo góc có nền màu, kiểu biểu tượng trong Cài đặt của iPhone
export function OBieuTuong({ ten, mau, co = 32 }: { ten: TenBieuTuong; mau: string; co?: number }) {
  return (
    <span className="grid shrink-0 place-items-center text-white" style={{ width: co, height: co, background: mau, borderRadius: co * 0.26 }}>
      <BieuTuong ten={ten} co={Math.round(co * 0.6)} />
    </span>
  );
}
