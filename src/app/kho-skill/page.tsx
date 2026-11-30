import type { Metadata } from "next";
import Link from "next/link";
import { BoLocSkill } from "@/components/BoLocSkill";
import { DongLenh } from "@/components/NutChep";
import { TheSkill } from "@/components/TheSkill";
import { BO_DU_AN, NHOM_SKILL, REPO_KHO, SKILL, SKILL_MIEN_PHI, SKILL_NGOAI, TEN_MARKETPLACE } from "@/lib/du-lieu";
import { dungLuong, saoGon } from "@/lib/dinh-dang";

export const metadata: Metadata = {
  title: "Kho skill",
  description: "Skill của nhóm và skill mã nguồn mở chọn lọc cho Claude, mỗi skill có giới thiệu tiếng Việt, prompt cài và file zip.",
};

function TieuDeMuc({ nhan, ten, moTa }: { nhan: string; ten: string; moTa: string }) {
  return (
    <div>
      <p className="text-[12px] font-semibold tracking-wider text-nhan uppercase">{nhan}</p>
      <h2 className="mt-1 text-2xl font-bold">{ten}</h2>
      <p className="mt-1 max-w-3xl text-[14px] text-chu-phu">{moTa}</p>
    </div>
  );
}

export default function TrangKhoSkill() {
  const nhomNgoai = [...new Set(SKILL_NGOAI.map((s) => s.nhom))];
  const gon = SKILL_MIEN_PHI.map(({ ten, tieuDe, nhom, moTa, tacGia, giayPhep, sao }) => ({ ten, tieuDe, nhom, moTa, tacGia, giayPhep, sao }));
  return (
    <>
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-nhan uppercase">Kho skill dùng chung</p>
        <h1 className="mt-2 text-4xl leading-[1.2] font-bold">
          Skill AI làm sẵn,
          <br />
          cài là dùng.
        </h1>
        <p className="mt-3 max-w-2xl text-chu-phu">
          Mỗi skill là một quy trình đóng gói sẵn để Claude làm giúp một việc từ đầu đến cuối. Có skill và bộ dự án của nhóm, cùng{" "}
          {SKILL_MIEN_PHI.length} skill mã nguồn mở chọn lọc, mỗi mục có giới thiệu tiếng Việt, prompt cài và file zip.
        </p>
        <div className="mt-6 flex flex-wrap gap-6 text-[14px]">
          <p>
            <b className="text-2xl so">{BO_DU_AN.length + SKILL.length}</b> <span className="text-chu-phu">của nhóm</span>
          </p>
          <p>
            <b className="text-2xl so">{SKILL_MIEN_PHI.length}</b> <span className="text-chu-phu">skill miễn phí</span>
          </p>
          <p>
            <b className="text-2xl so">{SKILL_NGOAI.length}</b> <span className="text-chu-phu">bộ skill trọn gói</span>
          </p>
        </div>
      </section>

      <section>
        <TieuDeMuc
          nhan="Của nhóm Digital"
          ten="Bộ dự án và skill của nhóm"
          moTa="Do nhóm tự xây và đã kiểm tra trước khi đưa lên. Bộ dự án là cả một thư mục làm việc cho Claude Code; skill lẻ cài được cho cả ứng dụng Claude."
        />
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BO_DU_AN.map((b) => (
            <TheSkill
              key={b.ten}
              href={`/kho-skill/bo/${b.ten}`}
              nhom={b.nhom}
              nhan="Bộ dự án"
              tieuDe={b.tieuDe}
              moTa={b.moTa}
              chip={[`${b.skill.length} skill`, `${b.agent.length} agent`, dungLuong(b.dungLuongZip)]}
              nut="Xem chi tiết, tải bộ dự án"
              noiBat
            />
          ))}
          {SKILL.map((s) => (
            <TheSkill
              key={s.ten}
              href={`/kho-skill/${s.ten}`}
              nhom="Skill của nhóm"
              nhan={`v${s.phienBan}`}
              tieuDe={s.ten}
              moTa={s.moTa}
              chip={[s.tacGia, `${s.tep.length} tệp`, dungLuong(s.dungLuongZip)]}
              nut="Xem và cài"
            />
          ))}
        </div>
        <div className="mt-5 max-w-2xl rounded-2xl border border-vien p-4">
          <p className="text-[14px] font-semibold">Dùng Claude Code? Thêm kho skill của nhóm bằng một lệnh:</p>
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
      </section>

      <section className="mt-16" id="mien-phi">
        <TieuDeMuc
          nhan="Mã nguồn mở"
          ten="Skill miễn phí"
          moTa={`${SKILL_MIEN_PHI.length} skill chọn lọc từ cộng đồng, xếp theo công việc. Mỗi mục có trang giới thiệu tiếng Việt, prompt cài cho Claude Code và file zip cho ứng dụng Claude. Skill thuộc về tác giả gốc, kho chỉ giới thiệu và ghi nguồn.`}
        />
        <div className="mt-5">
          <BoLocSkill ds={gon} nhom={NHOM_SKILL} />
        </div>
      </section>

      <section className="mt-16">
        <TieuDeMuc
          nhan="Cài cả bộ"
          ten="Bộ skill trọn gói"
          moTa="Kho skill lớn của tác giả khác, cài thẳng từ kho gốc bằng lệnh để luôn có bản mới và đúng giấy phép."
        />
        {nhomNgoai.map((n) => (
          <div key={n} className="mt-6">
            <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">{n}</p>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {SKILL_NGOAI.filter((s) => s.nhom === n).map((s) => (
                <article key={s.ten} className="flex min-w-0 flex-col rounded-2xl border border-vien p-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold">{s.ten}</p>
                    {s.sao > 0 && <span className="text-[13px] font-semibold whitespace-nowrap text-sao so">★ {saoGon(s.sao)}</span>}
                  </div>
                  <p className="mt-1 text-[14px] text-chu-phu">{s.moTa}</p>
                  {s.claudeCode.length > 0 && (
                    <div className="mt-3 space-y-1.5">
                      {s.claudeCode.map((l) => (
                        <DongLenh key={l} lenh={l} />
                      ))}
                    </div>
                  )}
                  {s.ghiChu && <p className="mt-2 text-[12px] text-chu-phu">{s.ghiChu}</p>}
                  <p className="mt-3 flex flex-wrap gap-x-3 text-[12px] text-chu-phu">
                    <a href={`https://github.com/${s.nguon}`} target="_blank" rel="noopener" className="font-semibold text-chu hover:text-nhan">
                      Nguồn: {s.nguon} →
                    </a>
                    {s.giayPhep && <span>Giấy phép {s.giayPhep}</span>}
                  </p>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
