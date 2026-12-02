import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { DauTrang } from "@/components/DauTrang";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
  title: { default: "Digital Business Hub", template: "%s · Digital Business Hub" },
  description: "Trung tâm nội bộ của team Digital Business: KPI Digital, kho skill, kho repo, tool AI, tài liệu và dữ liệu.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${inter.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col overflow-x-clip font-sans text-[15px]">
        <DauTrang />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16">{children}</main>
        <footer className="border-t border-vien py-6 text-center text-[13px] text-chu-phu">
          Digital Business Hub · Dùng nội bộ, không chia sẻ ra ngoài · Skill, repo và tin bên ngoài thuộc về tác giả gốc
        </footer>
      </body>
    </html>
  );
}
