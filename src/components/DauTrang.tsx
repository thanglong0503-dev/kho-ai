"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { dangXuat } from "@/app/dang-nhap/actions";
import { useDuocSua } from "@/components/ChiNguoiSua";

export const MENU = [
  { href: "/", ten: "Trung tâm" },
  { href: "/kpi-digital", ten: "KPI Digital" },
  { href: "/bao-cao", ten: "Báo cáo" },
  { href: "/kho-skill", ten: "Kho skill" },
  { href: "/kho-repo", ten: "Kho repo" },
  { href: "/kho-tool-ai", ten: "Tool AI" },
  { href: "/tai-lieu", ten: "Tài liệu" },
  { href: "/du-lieu", ten: "Data" },
  { href: "/quan-ly", ten: "Quản lý dữ liệu" },
  { href: "/huong-dan", ten: "Hướng dẫn" },
];

export function DauTrang() {
  const duong = usePathname();
  const duocSua = useDuocSua();
  const dangNhap = duong === "/dang-nhap";
  const dangO = (href: string) => (href === "/" ? duong === "/" : duong === href || duong.startsWith(href + "/"));
  return (
    <header className="sticky top-0 z-30 border-b border-vien bg-nen/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:gap-5">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-bold whitespace-nowrap">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-nhan text-[11px] text-white">DB</span>
          <span className="max-sm:hidden">Digital Business Hub</span>
        </Link>
        {!dangNhap && (
          <>
            <nav className="flex min-w-0 flex-1 gap-0.5 overflow-x-auto text-[14px] whitespace-nowrap [scrollbar-width:none]">
              {MENU.filter((m) => duocSua || m.href !== "/quan-ly").map((m) => (
                <Link
                  key={m.href}
                  href={m.href}
                  className={`rounded-full px-2.5 py-1.5 whitespace-nowrap sm:px-3 ${dangO(m.href) ? "bg-nhan-nhat font-semibold text-nhan" : "text-chu-phu hover:bg-nen-noi hover:text-chu"}`}
                >
                  {m.ten}
                </Link>
              ))}
            </nav>
            <form action={dangXuat} className="shrink-0">
              <button className="rounded-full px-2.5 py-1.5 text-[13px] text-chu-phu hover:bg-nen-noi hover:text-chu">Thoát</button>
            </form>
          </>
        )}
      </div>
    </header>
  );
}
