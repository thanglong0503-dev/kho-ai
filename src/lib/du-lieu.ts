// Đọc dữ liệu tĩnh của kho (chỉ chạy phía máy chủ, lúc build)
import repoJson from "../../du-lieu/repo.json";
import skillJson from "../../du-lieu/skill.json";
import skillNgoaiJson from "../../du-lieu/skill-ngoai.json";
import mp1 from "../../du-lieu/skill-mien-phi-1.json";
import mp2 from "../../du-lieu/skill-mien-phi-2.json";
import mp3 from "../../du-lieu/skill-mien-phi-3.json";
import mp4 from "../../du-lieu/skill-mien-phi-4.json";
import zipNgoaiJson from "../../du-lieu/zip-ngoai.json";
import githubJson from "../../du-lieu/github.json";
import boDuAnJson from "../../du-lieu/bo-du-an.json";
import toolJson from "../../du-lieu/tool-ai.json";
import caNhanJson from "../../du-lieu/skill-ca-nhan.json";

// Số liệu GitHub làm mới hằng tuần bằng GitHub Actions (scripts/lam-moi-github.mjs)
export type SoLieuGithub = {
  sao: number;
  fork: number;
  issue: number;
  nhanh: string;
  ngonNgu: string | null;
  chuDe: string[];
  giayPhep: string | null;
  capNhat: string;
  moTaGoc: string;
  trangChu: string;
};
const GITHUB = githubJson as { lamMoiLuc: string; repo: Record<string, SoLieuGithub> };
export const LAM_MOI_GITHUB = GITHUB.lamMoiLuc;
export const soLieu = (ten: string): SoLieuGithub | undefined => GITHUB.repo[ten];

export type Repo = {
  ten: string; // chủ/tên trên GitHub
  duong: string; // đường dẫn trang chi tiết trong kho
  chuDe: string;
  sao: number;
  fork: number | null;
  issue: number | null;
  nhanh: string;
  ngonNgu: string | null;
  moTa: string; // mô tả tiếng Việt
  moTaGoc: string;
  chuDeGH: string[];
  capNhat: string; // lần đẩy mã gần nhất
  them: string; // ngày đưa vào kho
  trangChu: string;
  giayPhep: string | null;
};

type RepoGoc = Omit<Repo, "duong" | "fork" | "issue" | "nhanh">;
export const duongRepo = (ten: string) => ten.toLowerCase().replace("/", "--").replace(/[^a-z0-9._-]/g, "-");

export const REPO: Repo[] = (repoJson as RepoGoc[]).map((r) => {
  const g = soLieu(r.ten);
  return {
    ...r,
    duong: duongRepo(r.ten),
    sao: g?.sao ?? r.sao,
    fork: g?.fork ?? null,
    issue: g?.issue ?? null,
    nhanh: g?.nhanh ?? "main",
    ngonNgu: g?.ngonNgu ?? r.ngonNgu,
    moTaGoc: g?.moTaGoc || r.moTaGoc || "",
    chuDeGH: g?.chuDe?.length ? g.chuDe : (r.chuDeGH ?? []),
    capNhat: g?.capNhat || r.capNhat,
    trangChu: g?.trangChu || r.trangChu,
    giayPhep: g?.giayPhep ?? r.giayPhep,
  };
});
export const REPO_CHO_DUONG = new Map(REPO.map((r) => [r.duong, r]));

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

// Skill miễn phí: từng skill lẻ của tác giả khác, có trang giới thiệu tiếng Việt
export type SkillMienPhi = {
  ten: string;
  tieuDe: string;
  nhom: string;
  moTa: string;
  tacGia: string;
  repo: string;
  nhanh: string;
  duongDan: string;
  giayPhep: string;
  dungVoi: string[];
  lamGi: string[];
  hopVoi: string[];
  chuaHop: string;
  cacBuoc: [string, string][];
  viDu: { go: string; nhan: string; ketQua: string[]; thuThem: string };
  chuanBi: string[];
  luuY: string[];
  sao: number;
  zip: { dungLuong: number; soTep: number } | null;
};
const ZIP_NGOAI = zipNgoaiJson as Record<string, { dungLuong: number; soTep: number }>;
export const SKILL_MIEN_PHI: SkillMienPhi[] = ([...mp1, ...mp2, ...mp3, ...mp4] as Omit<SkillMienPhi, "sao" | "zip">[]).map((s) => ({
  ...s,
  sao: soLieu(s.repo)?.sao ?? 0,
  zip: ZIP_NGOAI[s.ten] ?? null,
}));
export const NHOM_SKILL = [...new Set(SKILL_MIEN_PHI.map((s) => s.nhom))];
export const nguonSkill = (s: SkillMienPhi) => `https://github.com/${s.repo}/tree/${s.nhanh}/${s.duongDan}`.replace(/\/$/, "");

// Bộ dự án: cả thư mục dự án Claude Code của nhóm (skill + agent + mã đi kèm)
export type BoDuAn = {
  ten: string;
  tieuDe: string;
  moTa: string;
  nhom: string;
  phienBan: string;
  tacGia: string;
  dungVoi: string[];
  batDau: string;
  lamGi: string[];
  quyTrinh: [string, string][];
  chuanBi: string[];
  luuY: string[];
  skill: { ten: string; moTa: string }[];
  agent: { ten: string; moTa: string }[];
  soTep: number;
  dungLuongZip: number;
  capNhat: string;
};
export const BO_DU_AN = boDuAnJson as BoDuAn[];

export type ToolAI = { ten: string; nhom: string; gia: string; link: string; moTa: string };
export const TOOL_AI = toolJson as ToolAI[];

export const SKILL = skillJson as Skill[];
export const SKILL_NGOAI = (skillNgoaiJson as SkillNgoai[]).map((s) => ({ ...s, sao: soLieu(s.nguon)?.sao ?? s.sao }));
// Skill và tool cá nhân trên máy của chủ Hub: tool AI chạy local, skill tải từ GitHub, skill tự xây, repo đã xem
export type SkillCaNhan = {
  ten: string;
  tieuDe: string;
  nhom: string;
  trangThai: string;
  moTa: string;
  nguon?: string;
  giayPhep?: string;
  thuongMai?: string;
  dungLuong?: string;
  viTri?: string;
  lenh?: string[];
  ghiChu?: string;
};
export const SKILL_CA_NHAN = caNhanJson as SkillCaNhan[];

export const TEN_MARKETPLACE = "kho-skill";
export const REPO_KHO = "thanglong0503-dev/kho-ai";
