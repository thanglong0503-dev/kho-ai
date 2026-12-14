import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BoLocKhoSkill, type MucSkill } from "@/components/BoLocSkill";
import { DongLenh } from "@/components/NutChep";
import { chipSao } from "@/components/TheSkill";
import { BO_DU_AN, REPO_KHO, SKILL, SKILL_CA_NHAN, SKILL_MIEN_PHI, SKILL_NGOAI, TEN_MARKETPLACE } from "@/lib/du-lieu";
import { dungLuong } from "@/lib/dinh-dang";

export const metadata: Metadata = {
  title: "Kho skill",
  description: "Skill của nhóm và skill mã nguồn mở chọn lọc cho Claude, mỗi skill có giới thiệu tiếng Việt, prompt cài và file zip.",
};

// Chủ đề cho skill của Team (dữ liệu skill sinh lại mỗi lần build nên gán ở đây)
const CHU_DE_TEAM: [RegExp, string][] = [
  [/^mas-ci-/, "Phân tích đối thủ (CI)"],
  [/^(maps-bang-ke-hoach|mas-action-plan-deck|mas-de-xuat|mas-ke-hoach)$/, "Kế hoạch & Báo cáo"],
  [/^mas-tai-lieu$/, "Thiết kế & Hình ảnh"],
];
const chuDeTeam = (ten: string) => CHU_DE_TEAM.find(([r]) => r.test(ten))?.[1] ?? "Khác";

export default function TrangKhoSkill() {
  const ds: MucSkill[] = [
    ...BO_DU_AN.map((b) => ({
      khoa: `bo-${b.ten}`,
      nguon: "team" as const,
      chuDe: b.nhom,
      href: `/kho-skill/bo/${b.ten}`,
      nhan: "Bộ dự án",
      tieuDe: b.tieuDe,
      moTa: b.moTa,
      chip: [`${b.skill.length} skill`, `${b.agent.length} agent`, dungLuong(b.dungLuongZip)],
      nut: "Xem chi tiết, tải bộ dự án",
      noiBat: true,
    })),
    ...SKILL.map((s) => ({
      khoa: s.ten,
      nguon: "team" as const,
      chuDe: chuDeTeam(s.ten),
      href: `/kho-skill/${s.ten}`,
      nhan: `v${s.phienBan}`,
      tieuDe: s.ten,
      moTa: s.moTa,
      chip: [s.tacGia, `${s.tep.length} tệp`, dungLuong(s.dungLuongZip)],
      nut: "Xem và cài",
    })),
    ...SKILL_MIEN_PHI.map((s) => ({
      khoa: `mp-${s.ten}`,
      nguon: "mien-phi" as const,
      chuDe: s.nhom,
      href: `/kho-skill/mien-phi/${s.ten}`,
      nhan: "Miễn phí",
      tieuDe: s.tieuDe,
      moTa: s.moTa,
      chip: [s.tacGia, s.giayPhep, chipSao(s.sao)].filter(Boolean),
      nut: "Xem chi tiết, lấy prompt cài",
    })),
    ...SKILL_NGOAI.map((s) => ({
      khoa: `ng-${s.ten}`,
      nguon: "tron-goi" as const,
      chuDe: s.nhom,
      href: `https://github.com/${s.nguon}`,
      nhan: "Trọn gói",
      tieuDe: s.ten,
      moTa: s.moTa,
      chip: [],
      nut: "",
      tronGoi: { lenh: s.claudeCode, ghiChu: s.ghiChu ?? undefined, nguon: s.nguon, giayPhep: s.giayPhep ?? undefined, sao: s.sao },
    })),
    ...SKILL_CA_NHAN.map((s) => ({
      khoa: `cn-${s.ten}`,
      nguon: "ca-nhan" as const,
      chuDe: s.nhom,
      href: s.nguon ? `https://github.com/${s.nguon}` : "#",
      nhan: s.trangThai,
      tieuDe: s.tieuDe,
      moTa: s.moTa,
      chip: [s.trangThai, s.thuongMai ?? "", s.giayPhep ?? ""].filter(Boolean),
      nut: "",
      caNhan: { trangThai: s.trangThai, nguon: s.nguon, giayPhep: s.giayPhep, thuongMai: s.thuongMai, dungLuong: s.dungLuong, viTri: s.viTri, lenh: s.lenh, ghiChu: s.ghiChu },
    })),
  ];
  return (
    <>
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-cam-dam uppercase">Kho skill dùng chung</p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">Kho skill</h1>
        <p className="mt-3 max-w-2xl text-chu-phu">
          Mỗi skill là một quy trình đóng gói sẵn để Claude làm giúp một việc từ đầu đến cuối. Chọn nguồn, rồi chọn chủ đề ở cột bên trái để xem skill phù hợp.
        </p>
      </section>

      <Suspense>
        <BoLocKhoSkill
          ds={ds}
          ghiChuTeam={
            <div className="mt-6 max-w-2xl rounded-lg border border-vien p-4">
              <p className="text-[14px] font-semibold">Dùng Claude Code? Thêm kho skill của Team bằng một lệnh:</p>
              <div className="mt-2">
                <DongLenh lenh={`/plugin marketplace add ${REPO_KHO}`} />
              </div>
              <p className="mt-2 text-[13px] text-chu-phu">
                Sau đó gõ <code>/plugin</code> để chọn skill trong kho <b>{TEN_MARKETPLACE}</b>.{" "}
                <Link href="/huong-dan" className="text-nhan underline">
                  Hướng dẫn chi tiết
                </Link>
              </p>
            </div>
          }
        />
      </Suspense>
    </>
  );
}
