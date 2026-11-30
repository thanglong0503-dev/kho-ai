import type { Metadata } from "next";
import Link from "next/link";
import { DongLenh } from "@/components/NutChep";
import { REPO_KHO, SKILL, SKILL_NGOAI, TEN_MARKETPLACE } from "@/lib/du-lieu";
import { dungLuong, ngayVN, saoGon } from "@/lib/dinh-dang";

export const metadata: Metadata = {
  title: "Kho skill",
  description: "Kho skill dùng chung để cài cho Claude: tải zip cho ứng dụng Claude hoặc cài bằng lệnh trong Claude Code.",
};

export default function TrangKhoSkill() {
  const nhomNgoai = [...new Set(SKILL_NGOAI.map((s) => s.nhom))];
  return (
    <>
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-nhan uppercase">Kho skill dùng chung</p>
        <h1 className="mt-2 text-4xl leading-[1.2] font-bold">Kho skill cho Claude</h1>
        <p className="mt-3 max-w-2xl text-chu-phu">
          Skill là gói hướng dẫn giúp Claude làm một việc theo đúng quy trình của nhóm. Cài một lần, Claude tự dùng khi gặp đúng việc. Dùng được trên
          ứng dụng Claude (tải file zip) và Claude Code (cài bằng lệnh, tự lấy bản mới).
        </p>
        <div className="mt-6 max-w-xl rounded-2xl border border-vien p-4">
          <p className="text-[14px] font-semibold">Dùng Claude Code? Thêm cả kho bằng một lệnh:</p>
          <div className="mt-2">
            <DongLenh lenh={`/plugin marketplace add ${REPO_KHO}`} />
          </div>
          <p className="mt-2 text-[13px] text-chu-phu">
            Sau đó gõ <code>/plugin</code> để chọn skill muốn cài từ kho <b>{TEN_MARKETPLACE}</b>.{" "}
            <Link href="/huong-dan" className="text-nhan underline">
              Hướng dẫn chi tiết
            </Link>
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold">Skill của nhóm</h2>
        <p className="mt-1 text-[14px] text-chu-phu">Tải về và cài trực tiếp. Mỗi skill đã được kiểm tra trước khi đưa lên kho.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {SKILL.map((s) => (
            <Link key={s.ten} href={`/kho-skill/${s.ten}`} className="group flex min-w-0 flex-col rounded-3xl bg-nen-phu p-6 hover:bg-nen-noi">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[15px] font-semibold">{s.ten}</p>
                <span className="rounded-full bg-nhan-nhat px-2.5 py-0.5 text-[12px] font-semibold text-nhan">v{s.phienBan}</span>
              </div>
              <p className="mt-2 flex-1 text-[14px] text-chu-phu">{s.moTa}</p>
              <p className="mt-4 text-[12px] text-chu-phu">
                {s.tep.length} tệp · {dungLuong(s.dungLuongZip)} · cập nhật {ngayVN(s.capNhat)}
              </p>
              <p className="mt-3 font-semibold text-nhan group-hover:underline">Xem và cài →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-xl font-bold">Bộ skill mã nguồn mở nên dùng</h2>
        <p className="mt-1 text-[14px] text-chu-phu">
          Skill của tác giả khác, cài thẳng từ kho gốc để luôn có bản mới và đúng giấy phép. Kho này chỉ giới thiệu và ghi nguồn, không chép lại.
        </p>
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
