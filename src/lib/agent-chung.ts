// Hằng số và kiểu dùng chung cho Sổ agent (cả máy chủ lẫn trình duyệt)
// Năm nhóm trách nhiệm theo JD Lead Harness Engineer 2027
export const NHOM_AGENT = ["AI Content", "AI GEO", "AI Research & QA", "AI Growth", "AI Ops"] as const;
export const TRANG_THAI = ["Đang xây", "Chạy thử", "Chạy thật", "Tạm dừng"] as const;
export const NOI_CHAY = ["Máy chủ của team", "Máy cá nhân"] as const;
// Mốc trong JD: ≥ 8 agent chạy thật (Q2, nhóm Content), ≥ 10 Q2 và ≥ 15 Q4 (cả nền tảng)
export const MUC_TIEU = [
  { moc: "Q2/2027", so: 10 },
  { moc: "Q4/2027", so: 15 },
];

export type Agent = {
  id: string;
  ten: string;
  viec: string;
  nhom: (typeof NHOM_AGENT)[number];
  trangThai: (typeof TRANG_THAI)[number];
  noiChay: (typeof NOI_CHAY)[number];
  phuTrach: string;
  duPhong: string;
  dauVao: string;
  dauRa: string;
  nguoiDuyet: boolean;
  congCu: string;
  runbook: string;
  // Phần "Cách dùng" cho người mới: lấy skill ở đâu, prompt mẫu, cần có gì trước khi chạy, bản skill đang dùng.
  // Không bắt buộc (agent tạo trước khi có phần này không có các trường đó).
  cachCai?: string;
  promptMau?: string;
  canCo?: string;
  banSkill?: string;
  // Làm tay một lần mất bao nhiêu phút, để tính giờ tiết kiệm (0 hoặc trống là không tính)
  phutLamTay?: number;
  ngay: number;
};


// Màu trạng thái: chỉ xanh lá cho "chạy thật" (đúng quy tắc token MAS: xanh/đỏ chỉ cho trạng thái tốt/xấu)
export const MAU_TRANG_THAI: Record<Agent["trangThai"], string> = {
  "Chạy thật": "bg-[#e8f5ee] text-[#1b9e57]",
  "Chạy thử": "bg-cam-nen text-cam-dam",
  "Đang xây": "bg-nen-noi text-nhan",
  "Tạm dừng": "bg-[#fbeaea] text-[#d93a3a]",
};

// Dây chuyền dự kiến theo JD Lead Harness Engineer 2027, để khởi tạo nhanh khi sổ còn trống (trạng thái "Đang xây")
export const AGENT_THEO_JD: Omit<Agent, "id" | "ngay">[] = [
  ["Agent nghiên cứu chủ đề", "AI Research & QA", "Đề xuất chủ đề từ báo cáo Trung tâm Phân tích, tin thị trường, câu hỏi nhà đầu tư", "Báo cáo phân tích, tin thị trường", "Danh sách chủ đề, dự trữ ≥ 30 ngày đăng", true],
  ["Agent viết kịch bản", "AI Content", "Viết kịch bản video ngắn theo chủ đề đã duyệt", "Chủ đề đã duyệt", "Kịch bản", true],
  ["Agent kiểm chứng số liệu", "AI Research & QA", "Đối chiếu mọi con số với nguồn thứ hai trước khi xuất bản", "Kịch bản, bài viết", "Kịch bản đã kiểm chứng, danh sách lỗi", true],
  ["Agent lồng tiếng", "AI Content", "Đọc kịch bản thành giọng nói", "Kịch bản đã kiểm chứng", "Tệp giọng đọc", false],
  ["Agent dựng video", "AI Content", "Ghép hình, giọng, nhạc thành video dọc", "Kịch bản, giọng đọc, hình ảnh", "Video bản nháp", false],
  ["Agent phụ đề & thumbnail", "AI Content", "Tạo phụ đề và ảnh bìa cho từng video", "Video bản nháp", "Video có phụ đề, thumbnail", false],
  ["Agent tuân thủ", "AI Research & QA", "Gắn nhãn AI và disclaimer theo Luật TTNT 134/2025/QH15, NĐ 142/2026", "Video, bài viết", "Nội dung có nhãn AI, sẵn sàng duyệt", true],
  ["Agent phân phối & UTM", "AI Growth", "Đăng đa nền tảng đúng lịch, gắn UTM cho mọi liên kết", "Nội dung đã duyệt, lịch đăng", "Bài đăng trên 10 kênh", false],
  ["Agent báo cáo phễu", "AI Growth", "Tổng hợp lượt xem → phiên web → tài khoản mở", "Số liệu kênh, GA4, CRM", "Dashboard phễu hằng tuần", false],
  ["Agent nội dung website", "AI GEO", "Chuyển video thành bài web, kho kiến thức, Hỏi đáp trên masvn.com", "Kịch bản, video đã đăng", "Bài viết web", true],
  ["Agent GEO", "AI GEO", "Tối ưu schema, thực thể, SEO kỹ thuật để công cụ AI trích dẫn", "Bài viết web", "Bài viết đã tối ưu", false],
  ["Agent đo hiển thị AI", "AI GEO", "Chạy bộ ≥ 200 câu hỏi trên ChatGPT, Gemini, Perplexity, AI Overviews", "Bộ câu hỏi", "Báo cáo tháng: tỷ lệ câu trả lời nhắc MAPS", false],
  ["Agent giám sát nền tảng", "AI Ops", "Theo dõi số agent, lỗi, chi phí API; cảnh báo khi vượt ngưỡng", "Nhật ký chạy của các agent", "Cảnh báo, báo cáo chi phí", false],
].map(([ten, nhom, viec, dauVao, dauRa, nguoiDuyet]) => ({
  ten: ten as string,
  nhom: nhom as Agent["nhom"],
  viec: viec as string,
  dauVao: dauVao as string,
  dauRa: dauRa as string,
  nguoiDuyet: nguoiDuyet as boolean,
  trangThai: "Đang xây",
  noiChay: "Máy chủ của team",
  phuTrach: "",
  duPhong: "",
  congCu: "",
  runbook: "",
}));
