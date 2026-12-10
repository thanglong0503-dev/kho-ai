"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { dangXuat } from "@/app/dang-nhap/actions";
import { useDuocSua } from "@/components/ChiNguoiSua";

export const MENU = [
  { href: "/kpi-digital", ten: "KPI Digital" },
  { href: "/bao-cao", ten: "Báo cáo" },
  { href: "/digital-lab", ten: "Digital Lab" },
  { href: "/so-agent", ten: "Sổ agent" },
  { href: "/quy-trinh", ten: "Quy trình" },
  { href: "/kho-skill", ten: "Kho skill" },
  { href: "/kho-repo", ten: "Kho repo" },
  { href: "/kho-tool-ai", ten: "Tool AI" },
  { href: "/tai-lieu", ten: "Tài liệu" },
  { href: "/du-lieu", ten: "Data" },
  { href: "/quan-ly", ten: "Quản lý" },
  { href: "/huong-dan", ten: "Hướng dẫn" },
];

export function DauTrang() {
  const duong = usePathname();
  const duocSua = useDuocSua();
  const dangNhap = duong === "/dang-nhap";
  const dangO = (href: string) => (href === "/" ? duong === "/" : duong === href || duong.startsWith(href + "/"));
  return (
    // Đầu trang theo nhận diện MAS: thanh cam mảnh trên cùng, logo navy, mục đang mở gạch chân cam
    <header className="sticky top-0 z-30 border-t-4 border-cam border-b border-b-vien bg-nen">
      <div className="mx-auto flex h-14 max-w-7xl items-stretch gap-3 px-4 sm:gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-3 whitespace-nowrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mas.png" alt="Mirae Asset" width={96} height={30} className="h-[26px] w-auto" />
          <span className="h-5 w-px bg-vien-ro max-sm:hidden" />
          <span className="text-[13px] leading-tight font-bold tracking-wide text-nhan uppercase max-sm:hidden">
            Digital Business
            <span className="block text-[10px] font-semibold tracking-[0.18em] text-xam-chu">Hub nội bộ</span>
          </span>
        </Link>
        {!dangNhap && (
          <>
            <nav className="flex min-w-0 flex-1 items-stretch gap-0.5 overflow-x-auto text-[14px] whitespace-nowrap [scrollbar-width:none]">
              {MENU.filter((m) => duocSua || m.href !== "/quan-ly").map((m) => (
                <Link
                  key={m.href}
                  href={m.href}
                  className={`-mb-px flex items-center border-b-[3px] px-2.5 whitespace-nowrap sm:px-3 ${dangO(m.href) ? "border-cam font-semibold text-nhan" : "border-transparent text-chu-phu hover:text-nhan"}`}
                >
                  {m.ten}
                </Link>
              ))}
            </nav>
            <form action={dangXuat} className="flex shrink-0 items-center">
              <button className="rounded-md px-2.5 py-1.5 text-[13px] text-chu-phu hover:bg-nen-noi hover:text-chu">Thoát</button>
            </form>
          </>
        )}
      </div>
    </header>
  );
}
