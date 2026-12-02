import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DongLenh } from "@/components/NutChep";
import { BO_DU_AN } from "@/lib/du-lieu";
import { dungLuong, ngayVN } from "@/lib/dinh-dang";

export const generateStaticParams = () => BO_DU_AN.map((b) => ({ ten: b.ten }));

export async function generateMetadata({ params }: PageProps<"/kho-skill/bo/[ten]">): Promise<Metadata> {
  const { ten } = await params;
  const b = BO_DU_AN.find((x) => x.ten === ten);
  return b ? { title: b.tieuDe, description: b.moTa } : {};
}

// Mô tả skill/agent viết dài cho máy đọc; trên web chỉ hiện câu đầu
const cauDau = (s: string) => {
  const c = s.split(/(?<=[.!?])\s/)[0];
  return c.length > 240 ? c.slice(0, c.lastIndexOf(" ", 237)) + "…" : c;
};

export default async function TrangBoDuAn({ params }: PageProps<"/kho-skill/bo/[ten]">) {
  const { ten } = await params;
  const b = BO_DU_AN.find((x) => x.ten === ten);
  if (!b) notFound();

  return (
    <>
      <nav className="pt-6 text-[14px] text-chu-phu">
        <Link href="/kho-skill" className="hover:text-chu">
          ← Kho skill
        </Link>
      </nav>

      <section className="mt-4 rounded-3xl bg-nen-phu p-6 sm:p-8">
        <p className="text-[12px] font-semibold tracking-wider text-nhan uppercase">Bộ dự án của nhóm · {b.nhom}</p>
        <h1 className="mt-2 text-3xl leading-[1.2] font-bold sm:text-4xl">{b.tieuDe}</h1>
        <p className="mt-3 max-w-3xl text-[17px] text-chu-phu">{b.moTa}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-[13px]">
          <span className="rounded-full bg-nhan-nhat px-3 py-1 font-semibold text-nhan">
            {b.skill.length} skill · {b.agent.length} agent
          </span>
          <span className="rounded-full border border-vien px-3 py-1">Phiên bản {b.phienBan}</span>
          <span className="rounded-full border border-vien px-3 py-1">Cập nhật {ngayVN(b.capNhat)}</span>
          <span className="rounded-full border border-vien px-3 py-1">{b.tacGia}</span>
          <span className="rounded-full border border-vien px-3 py-1">Dùng với {b.dungVoi.join(", ")}</span>
        </div>
        <a href={`/tai/${b.ten}.zip`} download className="mt-6 inline-flex max-w-full rounded-full bg-nhan px-6 py-3 font-semibold break-all text-white">
          Tải bộ dự án {b.ten}.zip · {dungLuong(b.dungLuongZip)}
        </a>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-8">
          <section>
            <h2 className="text-xl font-bold">Cài và chạy</h2>
            <ol className="mt-4 space-y-4">
              <li className="flex gap-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-nhan text-[14px] font-bold text-white">1</span>
                <p className="pt-1">
                  Tải file zip ở trên và giải nén ra một thư mục riêng, ví dụ <code>D:\{b.ten}</code>.
                </p>
              </li>
              <li className="flex gap-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-nhan text-[14px] font-bold text-white">2</span>
                <div className="min-w-0 flex-1 pt-1">
                  <p>Mở thư mục đó bằng Claude Code (ứng dụng Claude trên máy tính, tab Code, chọn thư mục), hoặc gõ trong cửa sổ dòng lệnh:</p>
                  <div className="mt-2">
                    <DongLenh lenh={`cd "D:\\${b.ten}"; claude`} />
                  </div>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-nhan text-[14px] font-bold text-white">3</span>
                <div className="min-w-0 flex-1 pt-1">
                  <p>Claude tự đọc CLAUDE.md, các skill và agent trong thư mục. Bắt đầu bằng câu:</p>
                  <div className="mt-2">
                    <DongLenh lenh={b.batDau} />
                  </div>
                </div>
              </li>
            </ol>
            <p className="mt-4 text-[13px] text-chu-phu">
              Skill trong bộ này dựa vào các tệp khác của dự án (brief kênh, bộ quy chuẩn, mẫu dựng phim), nên cài cả thư mục chứ không tách lẻ
              từng skill.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold">Bộ dự án làm gì</h2>
            <div className="mt-3 space-y-3">
              {b.lamGi.map((d) => (
                <p key={d}>{d}</p>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold">Quy trình từ tin tới phim</h2>
            <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {b.quyTrinh.map(([a, d], i) => (
                <li key={a} className="rounded-2xl border border-vien p-4">
                  <span className="text-[13px] font-bold text-nhan so">0{i + 1}</span>
                  <p className="mt-1 font-semibold">{a}</p>
                  <p className="text-[14px] text-chu-phu">{d}</p>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="text-xl font-bold">{b.skill.length} skill trong bộ</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {b.skill.map((s) => (
                <div key={s.ten} className="rounded-2xl bg-nen-phu p-4">
                  <p className="font-mono text-[14px] font-semibold">{s.ten}</p>
                  <p className="mt-1 text-[14px] text-chu-phu">{cauDau(s.moTa)}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold">{b.agent.length} agent chuyên trách</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {b.agent.map((s) => (
                <div key={s.ten} className="rounded-2xl border border-vien p-4">
                  <p className="font-mono text-[14px] font-semibold">{s.ten}</p>
                  <p className="mt-1 text-[14px] text-chu-phu">{cauDau(s.moTa)}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-vien p-5">
            <h2 className="font-bold">Cần chuẩn bị</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px]">
              {b.chuanBi.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>
          <section className="rounded-2xl border border-vien p-5">
            <h2 className="font-bold">Lưu ý</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px]">
              {b.luuY.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>
          <p className="text-[13px] text-chu-phu">{b.soTep} tệp trong bộ dự án.</p>
        </aside>
      </div>
    </>
  );
}
