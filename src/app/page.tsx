import Link from "next/link";
import { TheRepo } from "@/components/TheRepo";
import { CHU_DE } from "@/lib/chu-de";
import { BO_DU_AN, REPO, SKILL, SKILL_MIEN_PHI, SKILL_NGOAI, TOOL_AI } from "@/lib/du-lieu";
import { saoGon, soVN } from "@/lib/dinh-dang";

export default function TrangChu() {
  const tongSao = REPO.reduce((t, r) => t + r.sao, 0);
  const moiThem = [...REPO].sort((a, b) => b.them.localeCompare(a.them) || b.sao - a.sao).slice(0, 6);
  const soSkill = BO_DU_AN.length + SKILL.length + SKILL_MIEN_PHI.length + SKILL_NGOAI.length;
  return (
    <>
      <section className="py-14 sm:py-20">
        <p className="text-[13px] font-semibold tracking-wider text-nhan uppercase">Kho dùng chung cho người làm việc với AI</p>
        <h1 className="mt-3 max-w-3xl text-4xl leading-[1.2] font-bold sm:text-5xl">Skill cho Claude, repo mã nguồn mở và tool AI, gom về một chỗ</h1>
        <p className="mt-4 max-w-2xl text-[17px] text-chu-phu">
          Kho skill để cả nhóm cài cho Claude của mình. Kho repo tuyển chọn các dự án GitHub đáng chú ý, có giới thiệu tiếng Việt dễ hiểu. Kho tool
          AI gom tin công nghệ AI mỗi ngày và các công cụ dùng được ngay.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/kho-skill" className="rounded-full bg-chu px-6 py-3 font-semibold text-nen">
            Mở Kho skill
          </Link>
          <Link href="/kho-repo" className="rounded-full bg-nen-noi px-6 py-3 font-semibold">
            Duyệt Kho repo
          </Link>
          <Link href="/kho-tool-ai" className="rounded-full bg-nen-noi px-6 py-3 font-semibold">
            Tin và tool AI
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Link href="/kho-skill" className="group rounded-3xl bg-nen-phu p-7 hover:bg-nen-noi">
          <p className="text-[13px] font-semibold text-chu-phu uppercase">Kho skill</p>
          <p className="mt-2 text-5xl font-bold so">{soSkill}</p>
          <p className="mt-1 text-chu-phu">
            {BO_DU_AN.length + SKILL.length} của nhóm · {SKILL_MIEN_PHI.length} skill miễn phí · {SKILL_NGOAI.length} bộ trọn gói
          </p>
          <p className="mt-5 font-semibold text-nhan group-hover:underline">Cài cho Claude →</p>
        </Link>
        <Link href="/kho-repo" className="group rounded-3xl bg-nen-phu p-7 hover:bg-nen-noi">
          <p className="text-[13px] font-semibold text-chu-phu uppercase">Kho repo</p>
          <p className="mt-2 text-5xl font-bold so">{soVN(REPO.length)}</p>
          <p className="mt-1 text-chu-phu">
            {CHU_DE.length} chủ đề · {saoGon(tongSao)} lượt gắn sao trên GitHub
          </p>
          <p className="mt-5 font-semibold text-nhan group-hover:underline">Tìm repo →</p>
        </Link>
        <Link href="/kho-tool-ai" className="group rounded-3xl bg-nen-phu p-7 hover:bg-nen-noi">
          <p className="text-[13px] font-semibold text-chu-phu uppercase">Kho tool AI</p>
          <p className="mt-2 text-5xl font-bold so">{TOOL_AI.length}</p>
          <p className="mt-1 text-chu-phu">công cụ AI chọn lọc · tin nhanh AI làm mới mỗi giờ</p>
          <p className="mt-5 font-semibold text-nhan group-hover:underline">Đọc tin hôm nay →</p>
        </Link>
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
