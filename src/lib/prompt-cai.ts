// Prompt cài skill miễn phí cho Claude Code: tải đúng thư mục skill từ kho gốc, không chạy script khi cài
import { nguonSkill, type SkillMienPhi } from "@/lib/du-lieu";

export function promptCai(s: SkillMienPhi) {
  const oGoc = !s.duongDan;
  return [
    `Cài giúp tôi skill mã nguồn mở "${s.ten}" (tác giả ${s.tacGia}, giấy phép ${s.giayPhep}).`,
    oGoc ? `Skill nằm ở gốc repo: ${nguonSkill(s)}` : `Thư mục skill trên GitHub: ${nguonSkill(s)}`,
    "",
    oGoc
      ? "1. Chỉ lấy tệp SKILL.md cùng các thư mục con của skill (nếu có). Trong lúc cài không chạy script nào của kho."
      : "1. Chỉ tải đúng thư mục trên (thư mục có tệp SKILL.md). Trong lúc cài không chạy script nào của kho.",
    `2. Đặt vào thư mục skill cá nhân của Claude Code: ~/.claude/skills/${s.ten}/ (Windows: %USERPROFILE%\.claude\skills\${s.ten}\).`,
    "3. Đọc SKILL.md rồi giải thích ngắn bằng tiếng Việt: skill làm được gì, gọi bằng câu thế nào, có cần cài hay chuẩn bị thêm gì không.",
    "",
    "Nếu không tải được thì báo lỗi rồi dừng, không tự viết một skill khác để thay thế.",
  ].join("\n");
}
