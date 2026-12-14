"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { DongLenh } from "@/components/NutChep";
import { TheSkill } from "@/components/TheSkill";
import { saoGon } from "@/lib/dinh-dang";

// Một mục trong kho skill. nguon tách rõ skill của Team với skill miễn phí trên mạng và bộ trọn gói.
export type Nguon = "team" | "mien-phi" | "tron-goi" | "ca-nhan";
type ThongTinCaNhan = { trangThai: string; nguon?: string; giayPhep?: string; thuongMai?: string; dungLuong?: string; viTri?: string; lenh?: string[]; ghiChu?: string };
export type MucSkill = {
  khoa: string;
  nguon: Nguon;
  chuDe: string;
  href: string;
  nhan: string;
  tieuDe: string;
  moTa: string;
  chip: string[];
  nut: string;
  noiBat?: boolean;
  // Chỉ bộ trọn gói: cài thẳng từ kho gốc bằng lệnh
  tronGoi?: { lenh: string[]; ghiChu?: string; nguon: string; giayPhep?: string; sao: number };
  // Chỉ skill cá nhân: trạng thái, vị trí trên máy, lệnh chạy
  caNhan?: ThongTinCaNhan;
};

const NGUON: { ma: Nguon; ten: string; moTa: string }[] = [
  { ma: "team", ten: "Của Team", moTa: "Do team Digital Business tự xây và kiểm tra trước khi đưa lên." },
  { ma: "mien-phi", ten: "Skill miễn phí trên mạng", moTa: "Skill mã nguồn mở chọn lọc từ cộng đồng, có giới thiệu tiếng Việt, prompt cài và file zip. Skill thuộc về tác giả gốc." },
  { ma: "tron-goi", ten: "Bộ trọn gói", moTa: "Kho skill lớn của tác giả khác, cài thẳng từ kho gốc bằng lệnh để luôn có bản mới." },
  { ma: "ca-nhan", ten: "Skill cá nhân", moTa: "Tool AI và skill đang có trên máy cá nhân: tải từ GitHub về chạy local, tự xây, cất sẵn, và các repo đã xem nhưng không cài. Mỗi mục ghi chỗ cài, lệnh chạy và có dùng thương mại được không." },
];

const khongDau = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

// Bố cục giống Kho repo: chọn nguồn trước (mặc định Của Team), cột chủ đề bên trái, lưới skill bên phải.
// Không hiện tất cả cùng lúc: mỗi lần chỉ một nguồn.
export function BoLocKhoSkill({ ds, ghiChuTeam }: { ds: MucSkill[]; ghiChuTeam?: React.ReactNode }) {
  const thamSo = useSearchParams();
  const [nguon, setNguon] = useState<Nguon>(() => {
    const n = thamSo.get("nguon");
    return NGUON.some((x) => x.ma === n) ? (n as Nguon) : "team";
  });
  const [chuDe, setChuDe] = useState(() => thamSo.get("chu-de") ?? "");
  const [tuKhoa, setTuKhoa] = useState("");

  const demNguon = useMemo(() => {
    const d = new Map<Nguon, number>();
    for (const s of ds) d.set(s.nguon, (d.get(s.nguon) ?? 0) + 1);
    return d;
  }, [ds]);
  const trongNguon = useMemo(() => ds.filter((s) => s.nguon === nguon), [ds, nguon]);
  const cacChuDe = useMemo(() => {
    const d = new Map<string, number>();
    for (const s of trongNguon) d.set(s.chuDe, (d.get(s.chuDe) ?? 0) + 1);
    return [...d];
  }, [trongNguon]);
  const chuDeHien = cacChuDe.some(([c]) => c === chuDe) ? chuDe : "";
  const loc = useMemo(() => {
    const tk = khongDau(tuKhoa.trim());
    return trongNguon.filter((s) => (!chuDeHien || s.chuDe === chuDeHien) && (!tk || khongDau(`${s.tieuDe} ${s.moTa} ${s.khoa} ${s.chuDe} ${s.chip.join(" ")}`).includes(tk)));
  }, [trongNguon, chuDeHien, tuKhoa]);

  const ganUrl = (n: Nguon, c: string) => {
    const q = new URLSearchParams();
    if (n !== "team") q.set("nguon", n);
    if (c) q.set("chu-de", c);
    history.replaceState(null, "", q.size ? `?${q}` : location.pathname);
  };
  const chonNguon = (n: Nguon) => {
    setNguon(n);
    setChuDe("");
    setTuKhoa("");
    ganUrl(n, "");
  };
  const chonChuDe = (c: string) => {
    setChuDe(c);
    ganUrl(nguon, c);
  };
  const thongTin = NGUON.find((x) => x.ma === nguon)!;

  return (
    <div>
      {/* Chọn nguồn: tách rõ của Team với skill trên mạng */}
      <div className="flex gap-1 overflow-x-auto border-b border-vien [scrollbar-width:none]">
        {NGUON.map((n) => (
          <button
            key={n.ma}
            type="button"
            onClick={() => chonNguon(n.ma)}
            className={`-mb-px border-b-[3px] px-4 py-3 text-[15px] font-semibold whitespace-nowrap ${nguon === n.ma ? "border-cam text-nhan" : "border-transparent text-chu-phu hover:text-nhan"}`}
          >
            {n.ten} <span className="font-normal text-xam-chu so">{demNguon.get(n.ma) ?? 0}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 max-w-3xl text-[14px] text-chu-phu">{thongTin.moTa}</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-2 text-[14px]">
            <button
              type="button"
              onClick={() => chonChuDe("")}
              className={`flex w-full justify-between rounded-md px-3 py-1.5 ${!chuDeHien ? "bg-nen-noi font-semibold text-nhan" : "text-chu-phu hover:text-chu"}`}
            >
              Tất cả chủ đề <span className="so">{trongNguon.length}</span>
            </button>
            <p className="mt-4 px-3 text-[11px] font-semibold tracking-wider text-cam-dam uppercase">Chủ đề</p>
            {cacChuDe.map(([c, so]) => (
              <button
                key={c}
                type="button"
                onClick={() => chonChuDe(c)}
                className={`mt-0.5 flex w-full justify-between gap-2 rounded-md px-3 py-1.5 text-left ${chuDeHien === c ? "bg-nen-noi font-semibold text-nhan" : "text-chu-phu hover:text-chu"}`}
              >
                <span>{c}</span>
                <span className="so">{so}</span>
              </button>
            ))}
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <input
              value={tuKhoa}
              onChange={(e) => setTuKhoa(e.target.value)}
              placeholder="Tìm skill, ví dụ: excel, thiết kế, báo cáo…"
              className="h-10 min-w-0 flex-1 basis-64 rounded-md border border-vien bg-nen px-4 outline-none focus:border-nhan"
            />
            <select value={chuDeHien} onChange={(e) => chonChuDe(e.target.value)} className="h-10 max-w-full rounded-md border border-vien bg-nen px-3 lg:hidden" aria-label="Chủ đề">
              <option value="">Tất cả chủ đề</option>
              {cacChuDe.map(([c, so]) => (
                <option key={c} value={c}>
                  {c} ({so})
                </option>
              ))}
            </select>
          </div>
          <p className="mt-3 text-[13px] text-chu-phu">
            {thongTin.ten}
            {chuDeHien && (
              <>
                {" / "}
                <b className="text-chu">{chuDeHien}</b>
              </>
            )}{" "}
            · {loc.length} mục
          </p>

          {nguon === "ca-nhan" ? (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {loc.map((s) => (
                <TheCaNhan key={s.khoa} s={s} />
              ))}
            </div>
          ) : nguon === "tron-goi" ? (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {loc.map((s) => (
                <TheTronGoi key={s.khoa} s={s} />
              ))}
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {loc.map((s) => (
                <TheSkill key={s.khoa} href={s.href} nhom={s.chuDe} nhan={s.nhan} tieuDe={s.tieuDe} moTa={s.moTa} chip={s.chip} nut={s.nut} noiBat={s.noiBat} />
              ))}
            </div>
          )}
          {loc.length === 0 && <p className="mt-10 text-center text-chu-phu">Không có skill nào khớp. Thử từ khóa khác hoặc chọn &ldquo;Tất cả chủ đề&rdquo;.</p>}
          {nguon === "team" && ghiChuTeam}
        </div>
      </div>
    </div>
  );
}

const MAU_TRANG_THAI: Record<string, string> = {
  "Đang dùng": "bg-[#e6f4ea] text-[#1e6b34]",
  "Cất sẵn": "bg-[#fff4e5] text-cam-dam",
  "Không cài": "bg-nen-noi text-chu-phu",
};

function TheCaNhan({ s }: { s: MucSkill }) {
  const c = s.caNhan!;
  return (
    <article className="flex min-w-0 flex-col rounded-xl border border-vien p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">{s.chuDe}</p>
          <p className="mt-1 font-semibold">{s.tieuDe}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-semibold whitespace-nowrap ${MAU_TRANG_THAI[c.trangThai] ?? "bg-nen-noi text-chu-phu"}`}>{c.trangThai}</span>
      </div>
      <p className="mt-1 text-[14px] text-chu-phu">{s.moTa}</p>
      {(c.thuongMai || c.dungLuong || c.giayPhep) && (
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[13px]">
          {c.thuongMai && (
            <>
              <dt className="text-chu-phu">Thương mại</dt>
              <dd>{c.thuongMai}</dd>
            </>
          )}
          {c.giayPhep && (
            <>
              <dt className="text-chu-phu">Giấy phép</dt>
              <dd>{c.giayPhep}</dd>
            </>
          )}
          {c.dungLuong && (
            <>
              <dt className="text-chu-phu">Dung lượng</dt>
              <dd>{c.dungLuong}</dd>
            </>
          )}
        </dl>
      )}
      {c.lenh && c.lenh.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {c.lenh.map((l) => (
            <DongLenh key={l} lenh={l} />
          ))}
        </div>
      )}
      {c.viTri && (
        <p className="mt-2 text-[12px] break-all text-chu-phu">
          Nằm ở: <code className="font-mono">{c.viTri}</code>
        </p>
      )}
      {c.ghiChu && <p className="mt-1 text-[12px] text-chu-phu">{c.ghiChu}</p>}
      {c.nguon && (
        <p className="mt-3 text-[12px]">
          <a href={`https://github.com/${c.nguon}`} target="_blank" rel="noopener" className="font-semibold text-chu hover:text-nhan">
            Nguồn: {c.nguon} →
          </a>
        </p>
      )}
    </article>
  );
}

function TheTronGoi({ s }: { s: MucSkill }) {
  const t = s.tronGoi!;
  return (
    <article className="flex min-w-0 flex-col rounded-xl border border-vien p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">{s.chuDe}</p>
          <p className="mt-1 font-semibold">{s.tieuDe}</p>
        </div>
        {t.sao > 0 && <span className="text-[13px] font-semibold whitespace-nowrap text-sao so">★ {saoGon(t.sao)}</span>}
      </div>
      <p className="mt-1 text-[14px] text-chu-phu">{s.moTa}</p>
      {t.lenh.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {t.lenh.map((l) => (
            <DongLenh key={l} lenh={l} />
          ))}
        </div>
      )}
      {t.ghiChu && <p className="mt-2 text-[12px] text-chu-phu">{t.ghiChu}</p>}
      <p className="mt-3 flex flex-wrap gap-x-3 text-[12px] text-chu-phu">
        <a href={`https://github.com/${t.nguon}`} target="_blank" rel="noopener" className="font-semibold text-chu hover:text-nhan">
          Nguồn: {t.nguon} →
        </a>
        {t.giayPhep && <span>Giấy phép {t.giayPhep}</span>}
      </p>
    </article>
  );
}
