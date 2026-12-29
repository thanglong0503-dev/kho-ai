"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { dangXuat } from "@/app/dang-nhap/actions";
import { BieuTuong, OBieuTuong } from "@/components/BieuTuong";
import { useDuocSua } from "@/components/ChiNguoiSua";
import { TimChung } from "@/components/TimChung";
import { NHOM_MENU, dangO, nhomCua, type NhomMenu } from "@/lib/menu";

// Một dòng trong bảng xổ xuống (máy tính) hoặc tấm trượt lên (điện thoại)
function DongMuc({ nhom, duong, dong }: { nhom: NhomMenu; duong: string; dong: () => void }) {
  return nhom.muc.map((m) => {
    const mo = dangO(duong, m.href);
    return (
      <Link key={m.href} href={m.href} onClick={dong} aria-current={mo ? "page" : undefined} className={`flex items-center gap-3 rounded-[14px] px-2.5 py-2 ${mo ? "bg-nhan-nhat" : "hover:bg-lop active:bg-lop"}`}>
        <OBieuTuong ten={m.bieuTuong} mau={nhom.mau} co={34} />
        <span className="min-w-0 flex-1">
          <span className={`block text-[15px] leading-snug font-semibold ${mo ? "text-nhan" : ""}`}>{m.ten}</span>
          <span className="block truncate text-[12.5px] text-chu-phu">{m.moTa}</span>
        </span>
      </Link>
    );
  });
}

function TaiKhoan({ duocSua, dong }: { duocSua: boolean; dong: () => void }) {
  return (
    <>
      <p className="px-2.5 pt-1.5 pb-2 text-[12.5px] text-chu-phu">{duocSua ? "Tài khoản quản trị" : "Tài khoản xem"}</p>
      {duocSua && (
        <Link href="/quan-ly" onClick={dong} className="flex items-center gap-3 rounded-[14px] px-2.5 py-2 text-[15px] font-semibold hover:bg-lop">
          <OBieuTuong ten="chinh-sua" mau="#48535b" co={34} />
          Quản lý dữ liệu
        </Link>
      )}
      <form action={dangXuat}>
        <button className="flex w-full items-center gap-3 rounded-[14px] px-2.5 py-2 text-left text-[15px] font-semibold hover:bg-lop">
          <OBieuTuong ten="ra" mau="#80878d" co={34} />
          Thoát
        </button>
      </form>
    </>
  );
}

export function DauTrang() {
  const duong = usePathname();
  const duocSua = useDuocSua();
  // Nhóm đang mở: mã nhóm, "tai-khoan", hoặc null
  const [mo, setMo] = useState<string | null>(null);
  const khung = useRef<HTMLDivElement>(null);
  const hen = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nhomMo = nhomCua(duong);
  const dong = () => setMo(null);

  useEffect(() => {
    if (!mo) return;
    const phim = (e: KeyboardEvent) => e.key === "Escape" && setMo(null);
    const ngoai = (e: PointerEvent) => !khung.current?.contains(e.target as Node) && setMo(null);
    document.addEventListener("keydown", phim);
    document.addEventListener("pointerdown", ngoai);
    return () => {
      document.removeEventListener("keydown", phim);
      document.removeEventListener("pointerdown", ngoai);
    };
  }, [mo]);

  // Rê chuột là mở; rời ra chờ một chút mới đóng để kịp đưa chuột vào bảng
  const vao = (ma: string) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (hen.current) clearTimeout(hen.current);
    setMo(ma);
  };
  const roi = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    hen.current = setTimeout(() => setMo(null), 180);
  };
  const bam = (ma: string) => (e: React.MouseEvent) => {
    // Chuột đã mở bằng cách rê vào rồi thì bấm không đóng lại; chạm hoặc bàn phím thì bật/tắt
    const chuot = (e.nativeEvent as PointerEvent).pointerType === "mouse";
    setMo((c) => (c === ma && !chuot ? null : ma));
  };

  const vien = "flex h-8 items-center gap-1 rounded-full px-3.5 text-[14px] font-semibold whitespace-nowrap transition-colors";
  const chon = "bg-white text-nhan shadow-[0_1px_4px_rgb(0_0_0/0.12)]";
  const khong = "text-chu-phu hover:text-chu";
  if (duong === "/dang-nhap") return null;

  return (
    <div ref={khung}>
      <header className="kinh sticky top-0 z-30 border-b border-black/8">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4">
          <Link href="/" className="flex shrink-0 items-center gap-3 whitespace-nowrap lg:w-56" aria-label="Về Trung tâm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mas.png" alt="Mirae Asset" width={96} height={30} className="h-[25px] w-auto" />
            <span className="h-5 w-px bg-vien-ro md:max-lg:hidden" />
            <span className="text-[14px] font-bold tracking-tight text-nhan md:max-lg:hidden">Digital Hub</span>
          </Link>

          <nav aria-label="Menu chính" className="flex items-center gap-0.5 rounded-full bg-lop p-1 max-md:hidden">
            <Link href="/" className={`${vien} ${duong === "/" ? chon : khong}`}>
              Trung tâm
            </Link>
            {NHOM_MENU.map((n) => (
              <div key={n.ma} className="relative" onPointerEnter={vao(n.ma)} onPointerLeave={roi}>
                <button type="button" aria-expanded={mo === n.ma} onClick={bam(n.ma)} className={`${vien} ${nhomMo === n.ma ? chon : mo === n.ma ? "text-chu" : khong}`}>
                  {n.ten}
                  <BieuTuong ten="xuong" co={12} net={2.6} className={`opacity-50 transition-transform ${mo === n.ma ? "rotate-180" : ""}`} />
                </button>
                {mo === n.ma && (
                  <div className="absolute top-full left-1/2 z-40 w-[310px] -translate-x-1/2 pt-3">
                    <div className="bang-noi hien-ra p-2">
                      <DongMuc nhom={n} duong={duong} dong={dong} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-2 lg:w-56">
            <TimChung />
            <div className="relative" onPointerEnter={vao("tai-khoan")} onPointerLeave={roi}>
              <button type="button" aria-label="Tài khoản" aria-expanded={mo === "tai-khoan"} onClick={bam("tai-khoan")} className="grid h-9 w-9 place-items-center rounded-full bg-lop text-nhan hover:bg-lop-dam">
                <BieuTuong ten="tai-khoan" co={19} />
              </button>
              {mo === "tai-khoan" && (
                <div className="absolute top-full right-0 z-40 w-60 pt-3">
                  <div className="bang-noi hien-ra p-2">
                    <TaiKhoan duocSua={duocSua} dong={dong} />
                  </div>
                </div>
              )}
          </div>
          </div>
        </div>
      </header>

      {/* Điện thoại: thanh tab dưới đáy như ứng dụng iPhone, bấm nhóm thì trượt lên danh sách trang */}
      {mo && mo !== "tai-khoan" && (
        <div className="fixed inset-0 z-40 bg-black/25 md:hidden" onClick={dong}>
          <div className="bang-noi truot-len absolute inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] p-2" onClick={(e) => e.stopPropagation()}>
            {NHOM_MENU.filter((n) => n.ma === mo).map((n) => (
              <div key={n.ma}>
                <p className="px-2.5 pt-1.5 pb-1 text-[13px] font-semibold text-chu-phu">{n.ten}</p>
                <DongMuc nhom={n} duong={duong} dong={dong} />
              </div>
            ))}
          </div>
        </div>
      )}
      <nav aria-label="Menu chính trên điện thoại" className="kinh fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-black/8 pb-[env(safe-area-inset-bottom)] md:hidden">
        <Link href="/" onClick={dong} className={`flex flex-col items-center gap-0.5 pt-2 pb-1.5 text-[11px] font-medium ${duong === "/" && !mo ? "text-cam-dam" : "text-chu-phu"}`}>
          <BieuTuong ten="nha" co={24} />
          Trung tâm
        </Link>
        {NHOM_MENU.map((n) => (
          <button key={n.ma} type="button" aria-expanded={mo === n.ma} onClick={() => setMo(mo === n.ma ? null : n.ma)} className={`flex flex-col items-center gap-0.5 pt-2 pb-1.5 text-[11px] font-medium ${mo === n.ma || (!mo && nhomMo === n.ma) ? "text-cam-dam" : "text-chu-phu"}`}>
            <BieuTuong ten={n.bieuTuong} co={24} />
            {n.ten}
          </button>
        ))}
      </nav>
    </div>
  );
}
