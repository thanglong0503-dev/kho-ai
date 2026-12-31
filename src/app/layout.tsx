import type { Metadata } from "next";
import { Noto_Sans } from "next/font/google";
import { DauTrang } from "@/components/DauTrang";
import { ThongBao } from "@/components/ThongBao";
import "./globals.css";

// Noto Sans là font chuẩn của bộ nhận diện MAS
const noto = Noto_Sans({ variable: "--font-noto", subsets: ["latin", "vietnamese"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "Digital Business Hub", template: "%s · Digital Business Hub" },
  description: "Trung tâm nội bộ của team Digital Business: KPI Digital, kho skill, kho repo, tool AI, tài liệu và dữ liệu.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${noto.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col overflow-x-clip font-sans text-[15px]">
        <DauTrang />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16">{children}</main>
        <footer className="px-4 py-6 text-center max-md:pb-28 text-[12px] tracking-wide text-xam-chu">
          Digital Business Hub · Dùng nội bộ, không chia sẻ ra ngoài · Skill, repo và tin bên ngoài thuộc về tác giả gốc
        </footer>
        <ThongBao />
      </body>
    </html>
  );
}
