import type { TenBieuTuong } from "@/components/BieuTuong";

// Menu của Hub, gom theo nhóm việc. Thanh đầu trang, thanh tab điện thoại và trang Trung tâm đều đọc từ đây:
// thêm trang mới chỉ cần thêm một dòng vào đúng nhóm.
export type MucMenu = { href: string; ten: string; moTa: string; bieuTuong: TenBieuTuong };
export type NhomMenu = { ma: string; ten: string; bieuTuong: TenBieuTuong; mau: string; muc: MucMenu[] };

export const NHOM_MENU: NhomMenu[] = [
  {
    ma: "kinh-doanh",
    ten: "Kinh doanh",
    bieuTuong: "bieu-do",
    mau: "#043b72",
    muc: [
      { href: "/kpi-digital", ten: "KPI Digital", moTa: "AUM, NAV, khách hàng, tăng trưởng", bieuTuong: "dong-ho" },
      { href: "/radar", ten: "Radar đối thủ", moTa: "12 công ty chứng khoán đang làm gì", bieuTuong: "radar" },
      { href: "/bao-cao", ten: "Báo cáo", moTa: "Biểu đồ, bảng phí, dashboard HTML", bieuTuong: "bieu-do" },
      { href: "/dang-bai", ten: "Đăng bài", moTa: "Lịch đăng, duyệt bài, video đa kênh", bieuTuong: "lich" },
      { href: "/digital-lab", ten: "Digital Lab", moTa: "Backtest chiến lược, rổ VN30", bieuTuong: "binh" },
    ],
  },
  {
    ma: "agent",
    ten: "Agent",
    bieuTuong: "tia",
    mau: "#d96a0b",
    muc: [
      { href: "/so-agent", ten: "Sổ agent", moTa: "Ai chạy việc gì, runbook từng agent", bieuTuong: "nguoi" },
      { href: "/quy-trinh", ten: "Quy trình", moTa: "Giao việc, theo dõi và duyệt kết quả", bieuTuong: "luong" },
    ],
  },
  {
    ma: "kho-ai",
    ten: "Kho AI",
    bieuTuong: "hop",
    mau: "#2f6ea8",
    muc: [
      { href: "/kho-skill", ten: "Kho skill", moTa: "Skill cài cho Claude", bieuTuong: "manh-ghep" },
      { href: "/kho-repo", ten: "Kho repo", moTa: "Repo GitHub chọn lọc theo chủ đề", bieuTuong: "ma" },
      { href: "/kho-tool-ai", ten: "Tool AI", moTa: "Công cụ AI và tin AI mỗi giờ", bieuTuong: "lap-lanh" },
    ],
  },
  {
    ma: "tai-lieu",
    ten: "Tài liệu",
    bieuTuong: "thu-muc",
    mau: "#48535b",
    muc: [
      { href: "/tai-lieu", ten: "Tài liệu nội bộ", moTa: "Quy trình, biểu mẫu, soạn Word và Excel", bieuTuong: "trang" },
      { href: "/du-lieu", ten: "Data", moTa: "Bảng số liệu, dữ liệu chiến dịch", bieuTuong: "co-so" },
      { href: "/huong-dan", ten: "Hướng dẫn", moTa: "Cách cài skill và vận hành agent", bieuTuong: "hoi" },
    ],
  },
];

// Trang Kết quả của agent mở từ Quy trình nên tính vào nhóm Agent
const PHU: Record<string, string> = { "/ket-qua": "agent" };
export const dangO = (duong: string, href: string) => duong === href || duong.startsWith(`${href}/`);
export const nhomCua = (duong: string) =>
  NHOM_MENU.find((n) => n.muc.some((m) => dangO(duong, m.href)))?.ma ?? Object.entries(PHU).find(([h]) => dangO(duong, h))?.[1] ?? null;
