// Đọc dữ liệu tĩnh của kho (chỉ chạy phía máy chủ, lúc build)
import repoJson from "../../du-lieu/repo.json";
import skillJson from "../../du-lieu/skill.json";
import skillNgoaiJson from "../../du-lieu/skill-ngoai.json";

export type Repo = {
  ten: string; // chủ/tên trên GitHub
  chuDe: string;
  sao: number;
  ngonNgu: string | null;
  moTa: string; // mô tả tiếng Việt
  capNhat: string; // lần đẩy mã gần nhất
  them: string; // ngày đưa vào kho
  trangChu: string;
  giayPhep: string | null;
};

export type Skill = {
  ten: string;
  moTa: string;
  phienBan: string;
  tacGia: string;
  tep: { duong: string; co: number }[];
  dungLuongZip: number;
  noiDung: string; // phần thân SKILL.md (markdown)
  capNhat: string;
};

export type SkillNgoai = {
  ten: string;
  moTa: string;
  nguon: string; // chủ/tên repo GitHub
  sao: number;
  giayPhep: string | null;
  claudeCode: string[]; // các lệnh cài trong Claude Code
  ghiChu: string;
  nhom: string;
};

export const REPO = repoJson as Repo[];
export const SKILL = skillJson as Skill[];
export const SKILL_NGOAI = skillNgoaiJson as SkillNgoai[];
export const TEN_MARKETPLACE = "kho-skill";
export const REPO_KHO = "thanglong0503-dev/kho-ai";
