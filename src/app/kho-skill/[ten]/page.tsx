import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { CachCai } from "@/components/CachCai";
import { SKILL } from "@/lib/du-lieu";
import { dungLuong, ngayVN } from "@/lib/dinh-dang";

export const generateStaticParams = () => SKILL.map((s) => ({ ten: s.ten }));

export async function generateMetadata({ params }: PageProps<"/kho-skill/[ten]">): Promise<Metadata> {
  const { ten } = await params;
  const s = SKILL.find((x) => x.ten === ten);
  return s ? { title: s.ten, description: s.moTa } : {};
}

export default async function TrangSkill({ params }: PageProps<"/kho-skill/[ten]">) {
  const { ten } = await params;
  const s = SKILL.find((x) => x.ten === ten);
  if (!s) notFound();
  // Nội dung SKILL.md do chính kho soạn và đã duyệt, không phải dữ liệu người lạ gửi lên
  const html = await marked.parse(s.noiDung);
  return (
    <>
      <section className="py-10">
        <Link href="/kho-skill" className="text-[14px] text-chu-phu hover:text-chu">
          ← Kho skill
        </Link>
        <h1 className="mt-3 font-mono text-3xl font-bold break-all">{s.ten}</h1>
        <p className="mt-3 max-w-3xl text-[17px] text-chu-phu">{s.moTa}</p>
        <p className="mt-3 text-[13px] text-chu-phu">
          Phiên bản {s.phienBan} · cập nhật {ngayVN(s.capNhat)} · {s.tep.length} tệp
          {s.tacGia && ` · ${s.tacGia}`}
        </p>
      </section>

      <CachCai ten={s.ten} dungLuong={dungLuong(s.dungLuongZip)} />

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_280px]">
        <article className="bai-viet min-w-0 rounded-3xl border border-vien p-6 sm:p-8">
          <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">Nội dung SKILL.md</p>
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </article>
        <aside>
          <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">Các tệp trong skill</p>
          <ul className="mt-3 space-y-1 text-[13px]">
            {s.tep.map((t) => (
              <li key={t.duong} className="flex justify-between gap-3">
                <span className="font-mono break-all">{t.duong}</span>
                <span className="whitespace-nowrap text-chu-phu">{dungLuong(t.co)}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
