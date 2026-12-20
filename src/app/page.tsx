import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { BieuTuong, OBieuTuong } from "@/components/BieuTuong";
import { TheRepo } from "@/components/TheRepo";
import { BO_DU_AN, REPO, SKILL, SKILL_MIEN_PHI, SKILL_NGOAI, TOOL_AI } from "@/lib/du-lieu";
import { soVN } from "@/lib/dinh-dang";
import { docMucLuc } from "@/lib/kho-rieng";
import { NHOM_MENU } from "@/lib/menu";
import { docRadar } from "@/lib/radar";
import { locTin, ngayGon, tenCty } from "@/lib/radar-chung";
import { docSoAgent } from "@/lib/so-agent";

async function SoTep({ muc }: { muc: "bao-cao" | "tai-lieu" | "data" }) {
  await connection();
  return <>{(await docMucLuc())[muc].length}</>;
}

async function SoAgentChayThat() {
  await connection();
  const ds = await docSoAgent();
  return (
    <>
      {ds.filter((a) => a.trangThai === "Chạy thật").length}/{ds.length}
    </>
  );
}

// Ba tin đối thủ mới nhất, hiện ngay ở trang chủ
async function TinRadar() {
  await connection();
  const d = await docRadar();
  const tin = locTin(d)
    .tin.filter((t) => t.loai !== "Cải tiến")
    .slice(0, 3);
  if (!tin.length) return <p className="mt-4 text-[14.5px] text-chu-phu">Chưa có tin. Máy chủ sẽ tự quét sau khi khởi động khoảng một phút.</p>;
  return (
    <ul className="mt-3 space-y-3">
      {tin.map((t) => {
        const anh = d.app[t.cty]?.ios?.bieuTuong;
        return (
          <li key={t.id} className="flex items-center gap-3">
            {anh ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={anh} alt="" width={36} height={36} className="h-9 w-9 shrink-0 rounded-[9px] ring-1 ring-black/6" />
            ) : (
              <OBieuTuong ten="radar" mau="#043b72" co={36} />
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14.5px]">
                <b>{tenCty(t.cty)}</b> · {t.tieuDe}
              </span>
              <span className="so block text-[12.5px] text-chu-phu">
                {t.loai} · {ngayGon(t.ngay)}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default function TrangChu() {
  const moiThem = [...REPO].sort((a, b) => b.them.localeCompare(a.them) || b.sao - a.sao).slice(0, 6);
  // Con số cạnh từng mục trong danh sách; mục không có số thì bỏ trống
  const dem: Record<string, React.ReactNode> = {
    "/bao-cao": <Suspense fallback="…"><SoTep muc="bao-cao" /></Suspense>,
    "/so-agent": <Suspense fallback="…"><SoAgentChayThat /></Suspense>,
    "/kho-skill": soVN(BO_DU_AN.length + SKILL.length + SKILL_MIEN_PHI.length + SKILL_NGOAI.length),
    "/kho-repo": soVN(REPO.length),
    "/kho-tool-ai": TOOL_AI.length,
    "/tai-lieu": <Suspense fallback="…"><SoTep muc="tai-lieu" /></Suspense>,
    "/du-lieu": <Suspense fallback="…"><SoTep muc="data" /></Suspense>,
  };
  return (
    <>
      <h1 className="pt-8 pb-5 text-[30px] leading-tight font-bold">Trung tâm</h1>

      <section className="grid gap-4 lg:grid-cols-[2fr_3fr]">
        <Link href="/kpi-digital" className="flex min-h-48 flex-col rounded-xl bg-nhan p-6 text-white hover:bg-nhan-dam">
          <OBieuTuong ten="dong-ho" mau="#f58220" co={44} />
          <span className="mt-auto pt-6 text-[23px] font-bold">KPI Digital</span>
          <span className="mt-0.5 flex items-center justify-between gap-3 text-[14.5px] text-white/75">
            AUM, NAV, khách hàng, tăng trưởng và báo cáo tuần
            <BieuTuong ten="phai" co={18} net={2.4} />
          </span>
        </Link>
        <Link href="/radar" className="min-w-0 rounded-xl bg-the p-6 hover:shadow-[0_8px_30px_-12px_rgb(4_25_55/0.3)]">
          <span className="flex items-center justify-between gap-3">
            <span className="text-[19px] font-bold">Radar đối thủ</span>
            <BieuTuong ten="phai" co={18} net={2.4} className="text-xam-chu" />
          </span>
          <Suspense fallback={<div className="mt-4 h-32 animate-pulse rounded-lg" />}>
            <TinRadar />
          </Suspense>
        </Link>
      </section>

      <section className="mt-8 grid items-start gap-x-4 gap-y-7 md:grid-cols-2">
        {NHOM_MENU.map((n) => (
          <div key={n.ma} className="min-w-0">
            <h2 className="mb-2 px-4 text-[14px] font-semibold tracking-normal text-chu-phu">{n.ten}</h2>
            <div className="ds-ios overflow-hidden rounded-xl bg-the [--thut:64px]">
              {n.muc.map((m) => (
                <Link key={m.href} href={m.href} className="flex items-center gap-3.5 px-4 py-2.5 hover:bg-nen-phu active:bg-lop">
                  <OBieuTuong ten={m.bieuTuong} mau={n.mau} co={34} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-semibold">{m.ten}</span>
                    <span className="block truncate text-[13px] text-chu-phu">{m.moTa}</span>
                  </span>
                  <span className="so text-[15px] text-xam-chu">{dem[m.href]}</span>
                  <BieuTuong ten="phai" co={14} net={2.4} className="text-vien-ro" />
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3 px-1">
          <h2 className="text-[19px] font-bold">Repo mới thêm</h2>
          <Link href="/kho-repo" className="text-[14px] font-semibold text-nhan">
            Xem tất cả
          </Link>
        </div>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {moiThem.map((r) => (
            <TheRepo key={r.ten} r={r} />
          ))}
        </div>
      </section>
    </>
  );
}
