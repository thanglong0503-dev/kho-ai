import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DongLenh } from "@/components/NutChep";
import { AnhRepo, TheRepo } from "@/components/TheRepo";
import { tenChuDe } from "@/lib/chu-de";
import { LAM_MOI_GITHUB, REPO, REPO_CHO_DUONG } from "@/lib/du-lieu";
import { ngayVN, saoGon, soVN } from "@/lib/dinh-dang";

export const generateStaticParams = () => REPO.map((r) => ({ ten: r.duong }));

export async function generateMetadata({ params }: PageProps<"/kho-repo/[ten]">): Promise<Metadata> {
  const { ten } = await params;
  const r = REPO_CHO_DUONG.get(ten);
  return r ? { title: r.ten, description: r.moTa, openGraph: { images: [`https://opengraph.githubassets.com/1/${r.ten}`] } } : {};
}

export default async function TrangRepo({ params }: PageProps<"/kho-repo/[ten]">) {
  const { ten } = await params;
  const r = REPO_CHO_DUONG.get(ten);
  if (!r) notFound();
  const [chu, tenRepo] = r.ten.split("/");
  const cungChuDe = REPO.filter((x) => x.chuDe === r.chuDe && x.ten !== r.ten)
    .sort((a, b) => b.sao - a.sao)
    .slice(0, 3);
  const thongTin: [string, string][] = [
    ["Sao", soVN(r.sao)],
    ["Fork", r.fork === null ? "–" : soVN(r.fork)],
    ["Ngôn ngữ", r.ngonNgu ?? "Khác"],
    ["Issue đang mở", r.issue === null ? "–" : soVN(r.issue)],
    ["Giấy phép", r.giayPhep ?? "Chưa ghi"],
    ["Cập nhật gần nhất", ngayVN(r.capNhat)],
    ["Nhánh mặc định", r.nhanh],
    ["Đưa vào kho", ngayVN(r.them)],
  ];

  return (
    <>
      <nav className="flex items-center gap-2 pt-6 text-[14px] text-chu-phu">
        <Link href="/kho-repo" className="hover:text-chu">
          Kho repo
        </Link>
        <span>/</span>
        <span className="truncate text-chu">{tenRepo}</span>
      </nav>

      <section className="mt-4 rounded-3xl bg-nen-phu p-6 sm:p-8">
        <p className="text-[12px] font-semibold tracking-wider text-nhan uppercase">Chủ đề · {tenChuDe(r.chuDe)}</p>
        <p className="mt-3 text-chu-phu">{chu} /</p>
        <h1 className="text-3xl leading-[1.2] font-bold break-all sm:text-4xl">{tenRepo}</h1>
        <p className="mt-3 max-w-3xl text-[17px]">{r.moTa}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-[13px]">
          <span className="rounded-full border border-vien px-3 py-1 font-semibold text-sao">★ {saoGon(r.sao)} sao</span>
          {r.ngonNgu && <span className="rounded-full border border-vien px-3 py-1">{r.ngonNgu}</span>}
          <span className="rounded-full border border-vien px-3 py-1">{tenChuDe(r.chuDe)}</span>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href={`https://github.com/${r.ten}`} target="_blank" rel="noopener" className="rounded-full bg-nhan px-5 py-2.5 font-semibold text-white">
            Mở trên GitHub ↗
          </a>
          {r.trangChu && (
            <a href={r.trangChu} target="_blank" rel="noopener" className="rounded-full bg-nen-noi px-5 py-2.5 font-semibold">
              Trang chủ dự án ↗
            </a>
          )}
          <Link href={`/kho-repo?chu-de=${r.chuDe}`} className="rounded-full bg-nen-noi px-5 py-2.5 font-semibold">
            Repo cùng chủ đề
          </Link>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
          <div className="overflow-hidden rounded-2xl border border-vien">
            <div className="flex items-center gap-2 border-b border-vien bg-nen-phu px-4 py-2 text-[12px] text-chu-phu">
              <span className="flex gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-vien" />
                <i className="h-2.5 w-2.5 rounded-full bg-vien" />
                <i className="h-2.5 w-2.5 rounded-full bg-vien" />
              </span>
              <span className="truncate">github.com/{r.ten}</span>
            </div>
            <AnhRepo ten={r.ten} />
          </div>

          {r.moTaGoc && (
            <section className="rounded-2xl border border-vien p-5">
              <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">Mô tả gốc trên GitHub</p>
              <p className="mt-2">{r.moTaGoc}</p>
            </section>
          )}

          <section className="rounded-2xl border border-vien p-5">
            <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">Tải về máy</p>
            <p className="mt-2 text-[14px] text-chu-phu">Chép lệnh dưới đây vào cửa sổ dòng lệnh (cần cài Git) để tải mã nguồn về máy:</p>
            <div className="mt-3">
              <DongLenh lenh={`git clone https://github.com/${r.ten}.git`} />
            </div>
            <p className="mt-3 text-[13px] text-chu-phu">
              Không dùng Git: mở repo trên GitHub, bấm nút <b>Code</b> rồi <b>Download ZIP</b>. Đọc README và giấy phép trước khi dùng.
            </p>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-vien p-5">
            <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">Thông tin repo</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-[14px]">
              {thongTin.map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-[12px] text-chu-phu">{k}</dt>
                  <dd className="truncate font-semibold so">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[12px] text-chu-phu">
              Số liệu lấy từ GitHub{LAM_MOI_GITHUB ? `, làm mới ngày ${ngayVN(LAM_MOI_GITHUB)}` : ""}.
            </p>
          </section>
          {r.chuDeGH.length > 0 && (
            <section className="rounded-2xl border border-vien p-5">
              <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">Từ khóa trên GitHub</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {r.chuDeGH.map((t) => (
                  <span key={t} className="rounded-full bg-nen-noi px-2.5 py-0.5 text-[12px]">
                    {t}
                  </span>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>

      {cungChuDe.length > 0 && (
        <section className="mt-12">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold tracking-wider text-nhan uppercase">Cùng chủ đề</p>
              <h2 className="mt-1 text-xl font-bold">{tenChuDe(r.chuDe)}</h2>
            </div>
            <Link href={`/kho-repo?chu-de=${r.chuDe}`} className="text-[14px] font-semibold text-nhan">
              Xem tất cả →
            </Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cungChuDe.map((x) => (
              <TheRepo key={x.ten} r={x} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
