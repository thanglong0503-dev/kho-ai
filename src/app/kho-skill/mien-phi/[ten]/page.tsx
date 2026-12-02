import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KhoiChep } from "@/components/NutChep";
import { TheSkill, chipSao } from "@/components/TheSkill";
import { SKILL_MIEN_PHI, nguonSkill } from "@/lib/du-lieu";
import { dungLuong, soVN } from "@/lib/dinh-dang";
import { promptCai } from "@/lib/prompt-cai";

export const generateStaticParams = () => SKILL_MIEN_PHI.map((s) => ({ ten: s.ten }));

export async function generateMetadata({ params }: PageProps<"/kho-skill/mien-phi/[ten]">): Promise<Metadata> {
  const { ten } = await params;
  const s = SKILL_MIEN_PHI.find((x) => x.ten === ten);
  return s ? { title: `${s.tieuDe} · skill ${s.ten}`, description: s.moTa } : {};
}

function Muc({ ten, children }: { ten: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-vien p-5 sm:p-6">
      <h2 className="text-lg font-bold">{ten}</h2>
      <div className="mt-3 text-[15px]">{children}</div>
    </section>
  );
}

export default async function TrangSkillMienPhi({ params }: PageProps<"/kho-skill/mien-phi/[ten]">) {
  const { ten } = await params;
  const s = SKILL_MIEN_PHI.find((x) => x.ten === ten);
  if (!s) notFound();
  const khac = SKILL_MIEN_PHI.filter((x) => x.nhom === s.nhom && x.ten !== s.ten).slice(0, 3);
  const coApp = s.dungVoi.includes("Ứng dụng Claude");
  const hoiDap: [string, string][] = [
    [
      "Cài thế nào?",
      `Dùng Claude Code: chép prompt cài ở trên, dán vào khung chat, Claude tự tải và đặt skill vào đúng chỗ.${
        coApp && s.zip ? " Dùng ứng dụng Claude: tải file zip, vào Customize → Skills, bấm tải skill lên." : ""
      } Cách cài từng bước có ở trang Hướng dẫn.`,
    ],
    [
      "Của ai, dùng cho công việc được không?",
      `Skill do ${s.tacGia} viết, phát hành theo giấy phép ${s.giayPhep}. Giấy phép này cho phép dùng, kể cả cho công việc, miễn giữ nguyên ghi chú bản quyền. Kho AI chỉ giới thiệu và ghi nguồn.`,
    ],
    [
      "Dùng tiếng Việt được không?",
      "Được. Skill viết bằng tiếng Anh nhưng bạn cứ giao việc bằng tiếng Việt, Claude vẫn làm theo quy trình của skill và trả lời bằng tiếng Việt.",
    ],
    ["Có mất phí không?", "Skill miễn phí. Bạn chỉ cần tài khoản Claude (gói trả phí để dùng Skills trên ứng dụng, hoặc Claude Code)."],
  ];

  return (
    <>
      <nav className="pt-6 text-[14px] text-chu-phu">
        <Link href="/kho-skill#mien-phi" className="hover:text-chu">
          ← Tất cả skill miễn phí
        </Link>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-6">
          <header>
            <p className="text-[12px] font-semibold tracking-wider text-nhan uppercase">{s.nhom}</p>
            <h1 className="mt-2 text-3xl leading-[1.2] font-bold sm:text-4xl">{s.tieuDe}</h1>
            <p className="mt-3 text-[17px] text-chu-phu">{s.moTa}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-[13px]">
              <span className="rounded-full bg-nhan-nhat px-3 py-1 font-semibold text-nhan">Miễn phí</span>
              <span className="rounded-full border border-vien px-3 py-1 font-mono">Skill {s.ten}</span>
              <span className="rounded-full border border-vien px-3 py-1">Dùng với {s.dungVoi.join(", ")}</span>
            </div>
          </header>

          <section className="space-y-3">
            <KhoiChep noiDung={promptCai(s)} />
            <p className="text-[13px] text-chu-phu">
              Dán vào khung chat của Claude Code. Skill do bên thứ ba viết, nên xem qua mã nguồn trước khi cho AI chạy trên dữ liệu quan trọng.
            </p>
            {coApp && s.zip && (
              <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-nen-phu p-4">
                <div className="min-w-0 flex-1 basis-60 text-[14px]">
                  <p className="font-semibold">Dùng ứng dụng Claude (claude.ai, Claude Desktop)?</p>
                  <p className="text-chu-phu">Tải zip rồi vào Customize → Skills → tải skill lên. Zip đã kèm giấy phép và ghi nguồn.</p>
                </div>
                <a href={`/tai-ngoai/${s.ten}.zip`} download className="rounded-full bg-nhan px-5 py-2.5 text-[14px] font-semibold whitespace-nowrap text-white">
                  Tải {s.ten}.zip · {dungLuong(s.zip.dungLuong)}
                </a>
              </div>
            )}
          </section>

          <Muc ten="Chưa có công cụ AI?">
            <ol className="grid gap-3 sm:grid-cols-3">
              {[
                ["Chọn công cụ", coApp ? "Ứng dụng Claude hoặc Claude Code." : "Claude Code trên máy tính."],
                ["Cài và đăng nhập", "Cài theo hướng dẫn của Anthropic. Không cần biết lập trình."],
                ["Dán prompt hoặc tải zip", "Rồi giao việc bằng tiếng Việt như bình thường."],
              ].map(([a, b], i) => (
                <li key={a} className="rounded-xl bg-nen-phu p-4">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-nhan text-[13px] font-bold text-white">{i + 1}</span>
                  <p className="mt-2 font-semibold">{a}</p>
                  <p className="text-[14px] text-chu-phu">{b}</p>
                </li>
              ))}
            </ol>
          </Muc>

          <Muc ten="Skill này làm gì">
            <div className="space-y-3">
              {s.lamGi.map((d) => (
                <p key={d}>{d}</p>
              ))}
            </div>
          </Muc>

          <Muc ten="Hợp với">
            <ul className="flex flex-wrap gap-2">
              {s.hopVoi.map((h) => (
                <li key={h} className="rounded-full bg-nen-phu px-3 py-1 text-[14px]">
                  {h}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[14px] text-chu-phu">
              <b className="text-chu">Chưa hợp:</b> {s.chuaHop}
            </p>
          </Muc>

          <Muc ten="AI làm theo các bước">
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {s.cacBuoc.map(([a, b], i) => (
                <li key={a} className="rounded-xl border border-vien p-4">
                  <span className="text-[13px] font-bold text-nhan so">0{i + 1}</span>
                  <p className="mt-1 font-semibold">{a}</p>
                  <p className="text-[14px] text-chu-phu">{b}</p>
                </li>
              ))}
            </ol>
          </Muc>

          <Muc ten="Ví dụ">
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-xl bg-nen-phu p-4">
                <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">Bạn gõ cho AI</p>
                <p className="mt-2">{s.viDu.go}</p>
              </div>
              <div className="rounded-xl bg-nhan-nhat p-4">
                <p className="text-[12px] font-semibold tracking-wider text-nhan uppercase">Bạn nhận về</p>
                <p className="mt-2 font-semibold">{s.viDu.nhan}</p>
                <ul className="mt-2 space-y-1 text-[14px]">
                  {s.viDu.ketQua.map((k) => (
                    <li key={k}>✓ {k}</li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="mt-3 text-[14px]">
              <span className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">Có thể thử thêm · </span>
              {s.viDu.thuThem}
            </p>
            <p className="mt-2 text-[12px] text-chu-phu">Ví dụ minh họa, kết quả thật tùy dữ liệu bạn đưa vào.</p>
          </Muc>

          <div className="grid gap-6 md:grid-cols-2">
            <Muc ten="Cần chuẩn bị">
              <ul className="list-disc space-y-1 pl-5 text-[14px]">
                {s.chuanBi.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </Muc>
            <Muc ten="Lưu ý">
              <ul className="list-disc space-y-1 pl-5 text-[14px]">
                {s.luuY.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </Muc>
          </div>

          <Muc ten="Hỏi đáp">
            <div className="divide-y divide-vien">
              {hoiDap.map(([h, d]) => (
                <details key={h} className="group py-3">
                  <summary className="cursor-pointer list-none font-semibold">
                    <span className="mr-2 inline-block text-nhan transition group-open:rotate-45">+</span>
                    {h}
                  </summary>
                  <p className="mt-2 pl-6 text-[14px] text-chu-phu">{d}</p>
                </details>
              ))}
            </div>
          </Muc>
        </div>

        <aside className="space-y-6">
          <div className="sticky top-20 space-y-6">
            <section className="rounded-2xl border border-vien p-5">
              <p className="text-2xl font-bold text-nhan">Miễn phí</p>
              <dl className="mt-3 space-y-2 text-[14px]">
                {(
                  [
                    ["Loại", "Skill mã nguồn mở"],
                    ["Tác giả", s.tacGia],
                    ["Giấy phép", s.giayPhep],
                    ["Sao GitHub (cả kho)", s.sao ? `★ ${soVN(s.sao)}` : "–"],
                    ["Nhận skill", coApp ? "Prompt cài hoặc file zip" : "Prompt cài cho Claude Code"],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3">
                    <dt className="text-chu-phu">{k}</dt>
                    <dd className="text-right font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <a
                href={nguonSkill(s)}
                target="_blank"
                rel="noopener"
                className="mt-4 block rounded-full border border-vien px-4 py-2 text-center text-[14px] font-semibold hover:border-nhan"
              >
                Mã nguồn trên GitHub ↗
              </a>
            </section>
          </div>
        </aside>
      </div>

      {khac.length > 0 && (
        <section className="mt-14">
          <p className="text-[12px] font-semibold tracking-wider text-nhan uppercase">Mục miễn phí khác</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {khac.map((x) => (
              <TheSkill
                key={x.ten}
                href={`/kho-skill/mien-phi/${x.ten}`}
                nhom={x.nhom}
                nhan="Miễn phí"
                tieuDe={x.tieuDe}
                moTa={x.moTa}
                chip={[x.tacGia, x.giayPhep, chipSao(x.sao)]}
                nut="Xem chi tiết"
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
