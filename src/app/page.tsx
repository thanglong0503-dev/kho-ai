import Link from "next/link";
import { CHU_DE } from "@/lib/chu-de";
import { REPO, SKILL, SKILL_NGOAI } from "@/lib/du-lieu";
import { saoGon, soVN } from "@/lib/dinh-dang";

export default function TrangChu() {
  const tongSao = REPO.reduce((t, r) => t + r.sao, 0);
  const moiThem = [...REPO].sort((a, b) => b.them.localeCompare(a.them) || b.sao - a.sao).slice(0, 6);
  return (
    <>
      <section className="py-14 sm:py-20">
        <p className="text-[13px] font-semibold tracking-wider text-nhan uppercase">Kho dùng chung cho người làm việc với AI</p>
        <h1 className="mt-3 max-w-3xl text-4xl leading-[1.2] font-bold sm:text-5xl">Skill cho Claude và repo mã nguồn mở, gom về một chỗ</h1>
        <p className="mt-4 max-w-2xl text-[17px] text-chu-phu">
          Kho skill để cả nhóm tải về và cài cho Claude của mình. Kho repo tuyển chọn các dự án GitHub đáng chú ý, có giới thiệu tiếng Việt dễ hiểu.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/kho-skill" className="rounded-full bg-chu px-6 py-3 font-semibold text-nen">Mở Kho skill</Link>
          <Link href="/kho-repo" className="rounded-full bg-nen-noi px-6 py-3 font-semibold">Duyệt Kho repo</Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Link href="/kho-skill" className="group rounded-3xl bg-nen-phu p-7 hover:bg-nen-noi">
          <p className="text-[13px] font-semibold text-chu-phu uppercase">Kho skill</p>
          <p className="mt-2 text-5xl font-bold so">{SKILL.length + SKILL_NGOAI.length}</p>
          <p className="mt-1 text-chu-phu">{SKILL.length} skill của nhóm tải về được · {SKILL_NGOAI.length} bộ skill mã nguồn mở có ghi nguồn</p>
          <p className="mt-5 font-semibold text-nhan group-hover:underline">Cài cho Claude →</p>
        </Link>
        <Link href="/kho-repo" className="group rounded-3xl bg-nen-phu p-7 hover:bg-nen-noi">
          <p className="text-[13px] font-semibold text-chu-phu uppercase">Kho repo</p>
          <p className="mt-2 text-5xl font-bold so">{soVN(REPO.length)}</p>
          <p className="mt-1 text-chu-phu">{CHU_DE.length} chủ đề · {saoGon(tongSao)} lượt gắn sao trên GitHub</p>
          <p className="mt-5 font-semibold text-nhan group-hover:underline">Tìm repo →</p>
        </Link>
      </section>

      <section className="mt-14">
        <h2 className="text-xl font-bold">Repo mới thêm</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {moiThem.map((r) => (
            <a key={r.ten} href={`https://github.com/${r.ten}`} target="_blank" rel="noopener" className="rounded-2xl border border-vien p-4 hover:bg-nen-phu">
              <p className="truncate font-semibold">{r.ten}</p>
              <p className="mt-1 line-clamp-2 text-[14px] text-chu-phu">{r.moTa}</p>
              <p className="mt-2 text-[13px] text-sao so">★ {saoGon(r.sao)}</p>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
