import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
  title: { default: "Kho AI · Kho skill, Kho repo và Tool AI", template: "%s · Kho AI" },
  description: "Tuyển tập repo GitHub mã nguồn mở có giới thiệu tiếng Việt, và kho skill dùng chung để cài cho Claude.",
};

const MENU = [
  { href: "/kho-skill", ten: "Kho skill" },
  { href: "/kho-repo", ten: "Kho repo" },
  { href: "/kho-tool-ai", ten: "Tool AI" },
  { href: "/huong-dan", ten: "Hướng dẫn" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${inter.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans text-[15px]">
        <header className="sticky top-0 z-30 border-b border-vien bg-nen/90 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:gap-6">
            <Link href="/" className="flex shrink-0 items-center gap-2 font-bold whitespace-nowrap">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-chu text-[12px] text-nen">K</span>
              Kho AI
            </Link>
            <nav className="flex gap-0.5 overflow-x-auto text-[14px] whitespace-nowrap sm:gap-1">
              {MENU.map((m) => (
                <Link key={m.href} href={m.href} className="whitespace-nowrap rounded-full px-2 py-1.5 sm:px-3 text-chu-phu hover:bg-nen-noi hover:text-chu">
                  {m.ten}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16">{children}</main>
        <footer className="border-t border-vien py-6 text-center text-[13px] text-chu-phu">
          Kho AI · Số sao lấy từ GitHub, làm mới hằng tuần · Skill, repo và tin bên ngoài thuộc về tác giả gốc, xem giấy phép tại nguồn
        </footer>
      </body>
    </html>
  );
}
