// Danh mục chủ đề của Kho repo, chia theo nhóm để hiện ở cột bên trái
export type ChuDe = { ma: string; ten: string; nhom: string };

export const CHU_DE: ChuDe[] = [
  { ma: "ai-agent-mcp", ten: "AI Agent & MCP", nhom: "AI" },
  { ma: "tro-ly-lap-trinh", ten: "Trợ lý lập trình AI", nhom: "AI" },
  { ma: "skill-prompt", ten: "Skill, Prompt & Mẫu cho AI", nhom: "AI" },
  { ma: "nen-tang-rag", ten: "Nền tảng AI, RAG & Workflow", nhom: "AI" },
  { ma: "mo-hinh-ai", ten: "Mô hình AI & chạy LLM trên máy", nhom: "AI" },
  { ma: "ai-anh-giong-noi", ten: "AI ảnh & giọng nói", nhom: "AI" },
  { ma: "video-slide", ten: "Dựng video & Slide", nhom: "AI" },
  { ma: "tai-lieu-ocr", ten: "Tài liệu, PDF & OCR", nhom: "AI" },
  { ma: "hoc-ai", ten: "Học AI & Machine Learning", nhom: "AI" },
  { ma: "thu-thap-du-lieu", ten: "Thu thập dữ liệu & Tự động trình duyệt", nhom: "Dữ liệu & Web" },
  { ma: "frontend-giao-dien", ten: "Frontend & Giao diện", nhom: "Lập trình" },
  { ma: "backend-csdl", ten: "Backend, API & Cơ sở dữ liệu", nhom: "Lập trình" },
  { ma: "do-hoa-3d", ten: "Đồ họa, 3D & Biểu đồ", nhom: "Lập trình" },
  { ma: "devops-tu-host", ten: "DevOps, Docker & Tự host", nhom: "Hạ tầng" },
  { ma: "bao-mat", ten: "Bảo mật", nhom: "Hạ tầng" },
  { ma: "tien-ich-nang-suat", ten: "Tiện ích & Năng suất", nhom: "Ứng dụng" },
  { ma: "hoc-lap-trinh", ten: "Sách, Lộ trình & Tổng hợp", nhom: "Học tập" },
];

export const tenChuDe = (ma: string) => CHU_DE.find((c) => c.ma === ma)?.ten ?? "Khác";
