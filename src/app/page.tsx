import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { TheRepo } from "@/components/TheRepo";
import { CHU_DE } from "@/lib/chu-de";
import { BO_DU_AN, REPO, SKILL, SKILL_MIEN_PHI, SKILL_NGOAI, TOOL_AI } from "@/lib/du-lieu";
import { saoGon, soVN } from "@/lib/dinh-dang";
import { docMucLuc } from "@/lib/kho-rieng";
import { docSoAgent } from "@/lib/so-agent";

type Nhanh = { href: string; nhom: string; ten: string; so: React.ReactNode; moTa: string; hanhDong: string; noiBat?: boolean };

function TheNhanh({ n }: { n: Nhanh }) {
  return (
    <Link
      href={n.href}
      className={`group flex min-w-0 flex-col rounded-xl p-6 transition-colors ${n.noiBat ? "border-t-4 border-cam bg-nhan text-white hover:bg-nhan-dam" : "border-t-4 border-transparent bg-nen-phu hover:border-cam hover:bg-nen-noi"}`}
    >
      <p className={`text-[12px] font-semibold tracking-wider uppercase ${n.noiBat ? "text-cam-nhat" : "text-cam-dam"}`}>{n.nhom}</p>
      <p className="mt-1 text-xl font-bold">{n.ten}</p>
      <p className="so mt-4 text-4xl font-bold">{n.so}</p>
      <p className={`mt-1 text-[14px] ${n.noiBat ? "text-white/85" : "text-chu-phu"}`}>{n.moTa}</p>
      <p className={`mt-auto pt-5 text-[14px] font-semibold group-hover:underline ${n.noiBat ? "text-white" : "text-nhan"}`}>{n.hanhDong} →</p>
    </Link>
  );
}

async function SoTep({ muc }: { muc: "bao-cao" | "tai-lieu" | "data" }) {
  await connection();
  const ml = await docMucLuc();
  return <>{ml[muc].length}</>;
}

async function SoAgentChayThat() {
  await connection();
  const ds = await docSoAgent();
  return <>{ds.filter((a) => a.trangThai === "Chạy thật").length}<span className="text-xl text-xam-chu">/{ds.length}</span></>;
}

export default function TrangChu() {
  const tongSao = REPO.reduce((t, r) => t + r.sao, 0);
  const moiThem = [...REPO].sort((a, b) => b.them.localeCompare(a.them) || b.sao - a.sao).slice(0, 6);
  const soSkill = BO_DU_AN.length + SKILL.length + SKILL_MIEN_PHI.length + SKILL_NGOAI.length;
  const nhanh: Nhanh[] = [
    { href: "/kpi-digital", nhom: "Hiệu quả kinh doanh", ten: "KPI Digital", so: "KPI", moTa: "AUM, NAV, khách hàng, tăng trưởng và báo cáo tuần", hanhDong: "Xem bảng KPI", noiBat: true },
    { href: "/bao-cao", nhom: "Báo cáo", ten: "Báo cáo & Dashboard", so: <Suspense fallback="…"><SoTep muc="bao-cao" /></Suspense>, moTa: "Biểu đồ backtest, bảng margin và phí, dashboard HTML", hanhDong: "Xem báo cáo" },
    { href: "/digital-lab", nhom: "Phân tích đầu tư", ten: "Digital Lab", so: "Lab", moTa: "Backtest chiến lược, rổ VN30, sự kiện FED và cú sốc lớn", hanhDong: "Mở Digital Lab" },
    { href: "/so-agent", nhom: "MAPS Harness", ten: "Sổ agent", so: <Suspense fallback="…"><SoAgentChayThat /></Suspense>, moTa: "Agent chạy thật, người phụ trách, runbook từng agent", hanhDong: "Mở sổ agent" },
    { href: "/kho-skill", nhom: "Tài sản AI", ten: "Kho skill", so: soSkill, moTa: `${BO_DU_AN.length + SKILL.length} của team · ${SKILL_MIEN_PHI.length} miễn phí · ${SKILL_NGOAI.length} bộ trọn gói`, hanhDong: "Cài cho Claude" },
    { href: "/kho-repo", nhom: "Tài sản AI", ten: "Kho repo", so: soVN(REPO.length), moTa: `${CHU_DE.length} chủ đề · ${saoGon(tongSao)} sao GitHub`, hanhDong: "Tìm repo" },
    { href: "/kho-tool-ai", nhom: "Tài sản AI", ten: "Tool AI", so: TOOL_AI.length, moTa: "Công cụ AI chọn lọc · tin AI làm mới mỗi giờ", hanhDong: "Đọc tin hôm nay" },
    { href: "/tai-lieu", nhom: "Kiến thức", ten: "Tài liệu nội bộ", so: <Suspense fallback="…"><SoTep muc="tai-lieu" /></Suspense>, moTa: "Quy trình, biểu mẫu, tài liệu đào tạo", hanhDong: "Mở tài liệu" },
    { href: "/du-lieu", nhom: "Dữ liệu", ten: "Data", so: <Suspense fallback="…"><SoTep muc="data" /></Suspense>, moTa: "Bảng số liệu, dữ liệu chiến dịch", hanhDong: "Xem dữ liệu" },
  ];
  return (
    <>
      <div className="flex items-end justify-between gap-3 pt-8 pb-4">
        <h1 className="text-xl font-bold">Trung tâm</h1>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {nhanh.map((n) => (
          <TheNhanh key={n.href} n={n} />
        ))}
      </section>

      <section className="mt-14">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-xl font-bold">Repo mới thêm</h2>
          <Link href="/kho-repo" className="text-[14px] font-semibold text-nhan">
            Xem tất cả →
          </Link>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {moiThem.map((r) => (
            <TheRepo key={r.ten} r={r} />
          ))}
        </div>
      </section>
    </>
  );
}
