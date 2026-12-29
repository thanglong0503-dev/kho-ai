"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BieuTuong, OBieuTuong } from "@/components/BieuTuong";
import { NHOM_MENU } from "@/lib/menu";
import { tachTu, toDam, type KetQua, type TraLoiTim, type Tu } from "@/lib/tim-chung";

// Ô tìm chung cho cả Hub: bấm nút kính lúp trên đầu trang hoặc Ctrl K ở bất kỳ trang nào
const SO_DAU = 5;

function ToDam({ chu, tu }: { chu: string; tu: Tu[] }) {
  return toDam(chu, tu).map((x, i) => (x.dam ? <mark key={i} className="rounded-[3px] bg-cam-nhat/60 text-inherit">{x.chu}</mark> : x.chu));
}

export function TimChung() {
  const [mo, setMo] = useState(false);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
      // Trong trang soạn văn bản, Ctrl K vẫn là chèn link
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      e.preventDefault();
      setMo(true);
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, []);
  return (
    <>
      <button type="button" onClick={() => setMo(true)} aria-label="Tìm trong Hub (Ctrl K)" title="Tìm trong Hub (Ctrl K)" className="flex h-9 items-center gap-2 rounded-full bg-lop px-2.5 text-[13.5px] text-chu-phu hover:bg-lop-dam xl:pr-2 xl:pl-3">
        <BieuTuong ten="tim" co={17} />
        <span className="max-xl:hidden">Tìm</span>
        <kbd className="rounded-md bg-white px-1.5 py-0.5 text-[11px] max-xl:hidden">Ctrl K</kbd>
      </button>
      {mo && <HopTim dong={() => setMo(false)} />}
    </>
  );
}

function HopTim({ dong }: { dong: () => void }) {
  const router = useRouter();
  const khung = useRef<HTMLDialogElement>(null);
  const danhSach = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  // Kết quả kèm từ khoá đã hỏi, để tô đậm đúng từ trong lúc đang gõ tiếp
  const [kq, setKq] = useState<(TraLoiTim & { q: string }) | null>(null);
  const [loi, setLoi] = useState("");
  const [chon, setChon] = useState(0);
  const [moRong, setMoRong] = useState<string[]>([]);
  const hen = useRef<ReturnType<typeof setTimeout> | null>(null);
  const huy = useRef<AbortController | null>(null);

  function hoi(cau: string, tre: number) {
    if (hen.current) clearTimeout(hen.current);
    huy.current?.abort();
    hen.current = setTimeout(async () => {
      const c = new AbortController();
      huy.current = c;
      try {
        const r = await fetch("/tim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: cau }), signal: c.signal });
        if (!r.ok) throw new Error(r.status === 401 ? "Phiên đăng nhập đã hết. Tải lại trang để đăng nhập." : "Chưa tìm được, thử lại sau.");
        const d = (await r.json()) as TraLoiTim;
        if (c.signal.aborted) return;
        setLoi("");
        setKq({ ...d, q: cau });
        // Máy chủ còn đang đọc chữ trong tệp thì hỏi lại để bổ sung kết quả
        if (d.conDoc && cau.trim()) hoi(cau, 1500);
      } catch (e) {
        if (!c.signal.aborted) setLoi(e instanceof TypeError ? "Mất kết nối, thử lại sau." : (e as Error).message);
      }
    }, tre);
  }
  const hoiRef = useRef(hoi);

  useEffect(() => {
    khung.current?.showModal();
    // Mở ô là báo máy chủ đọc sẵn chữ của các tệp mới, gõ xong là có kết quả
    hoiRef.current("", 0);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      if (hen.current) clearTimeout(hen.current);
      huy.current?.abort();
    };
  }, []);

  const coTu = !!q.trim();
  const tu = tachTu(kq?.q ?? "");
  const nhom = coTu && kq?.q.trim() ? kq.nhom.map((n) => ({ ...n, hien: moRong.includes(n.ma) ? n.ds : n.ds.slice(0, SO_DAU) })) : [];
  const dsPhang = nhom.flatMap((n) => n.hien);
  const dangTim = coTu && kq?.q !== q && !loi;

  function moKetQua(k: KetQua) {
    dong();
    if (k.ngoai) window.open(k.href, "_blank", "noopener");
    // Địa chỉ có tham số (thư mục, nguồn skill) chỉ được đọc lúc mở trang, nên tải hẳn trang mới
    else if (k.href.includes("?")) location.assign(k.href);
    else router.push(k.href);
  }
  function phim(e: React.KeyboardEvent) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter") {
      e.preventDefault();
      if (dsPhang[chon] && !dangTim) moKetQua(dsPhang[chon]);
    } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && dsPhang.length) {
      e.preventDefault();
      const moi = (chon + (e.key === "ArrowDown" ? 1 : -1) + dsPhang.length) % dsPhang.length;
      setChon(moi);
      danhSach.current?.querySelector(`[data-so="${moi}"]`)?.scrollIntoView({ block: "nearest" });
    }
  }

  return (
    <dialog
      ref={khung}
      aria-label="Tìm trong Hub"
      onClose={dong}
      onClick={(e) => e.target === e.currentTarget && dong()}
      className="bang-noi mx-auto mt-[max(10px,8dvh)] mb-0 w-[min(680px,calc(100vw-20px))] max-w-none overflow-hidden p-0 text-chu backdrop:bg-black/30"
    >
      <div className="flex max-h-[min(720px,84dvh)] flex-col">
        <div className="flex items-center gap-3 border-b border-vien px-4">
          <BieuTuong ten="tim" co={20} className="shrink-0 text-chu-phu" />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setChon(0);
              setMoRong([]);
              hoi(e.target.value, 180);
            }}
            onKeyDown={phim}
            role="combobox"
            aria-expanded={dsPhang.length > 0}
            aria-controls="kq-tim"
            aria-activedescendant={dsPhang.length ? `kq-${chon}` : undefined}
            aria-label="Từ cần tìm"
            placeholder="Tìm tài liệu, chữ trong tệp, skill, repo, tin đối thủ…"
            autoComplete="off"
            className="h-14 min-w-0 flex-1 bg-transparent text-[16px] outline-none"
          />
          <button type="button" onClick={dong} className="shrink-0 rounded-md bg-lop px-2 py-1 text-[12px] font-semibold text-chu-phu hover:text-chu">
            Đóng
          </button>
        </div>

        <div ref={danhSach} id="kq-tim" role="listbox" aria-label="Kết quả" className={`min-h-0 flex-1 overflow-y-auto p-2 ${dangTim ? "opacity-60" : ""}`}>
          {loi && <p className="px-3 py-4 text-chu-phu">{loi}</p>}
          {!coTu && (
            <>
              <p className="px-3 pt-2 pb-1 text-[13px] text-chu-phu">Gõ có dấu hay không dấu đều được. Hub tìm cả chữ bên trong PowerPoint, Word, Excel, PDF và báo cáo.</p>
              <div className="grid gap-0.5 sm:grid-cols-2">
                {NHOM_MENU.flatMap((n) =>
                  n.muc.map((m) => (
                    <button key={m.href} type="button" onClick={() => moKetQua({ ten: m.ten, phu: "", href: m.href })} className="flex items-center gap-3 rounded-[14px] px-2.5 py-2 text-left font-semibold hover:bg-lop">
                      <OBieuTuong ten={m.bieuTuong} mau={n.mau} co={30} />
                      {m.ten}
                    </button>
                  )),
                )}
              </div>
            </>
          )}
          {nhom.map((n, i) => {
            const dau = nhom.slice(0, i).reduce((s, x) => s + x.hien.length, 0);
            return (
              <section key={n.ma} className="pb-2">
                <h3 className="px-3 pt-2 pb-1 text-[12.5px] font-semibold text-chu-phu">
                  {n.ten} <span className="so font-normal">· {n.tong}</span>
                </h3>
                {n.hien.map((k, j) => {
                  const so = dau + j;
                  return (
                    <button
                      key={`${k.href}|${k.ten}|${j}`}
                      type="button"
                      id={`kq-${so}`}
                      data-so={so}
                      role="option"
                      aria-selected={so === chon}
                      onPointerMove={() => so !== chon && setChon(so)}
                      onClick={() => moKetQua(k)}
                      className={`flex w-full items-start gap-3 rounded-[14px] px-3 py-2 text-left ${so === chon ? "bg-nhan-nhat" : ""}`}
                    >
                      {k.nhan && <span className="mt-0.5 grid h-8 w-11 shrink-0 place-items-center rounded-lg bg-lop text-[10.5px] font-bold text-nhan">{k.nhan.slice(0, 5)}</span>}
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold break-words">
                          <ToDam chu={k.ten} tu={tu} />
                          {k.ngoai && <BieuTuong ten="ngoai" co={13} className="ml-1.5 inline-block align-[-1px] text-chu-phu" />}
                        </span>
                        <span className="block truncate text-[12.5px] text-chu-phu">
                          <ToDam chu={k.phu} tu={tu} />
                        </span>
                        {k.doan && (
                          <span className="mt-0.5 line-clamp-2 text-[13px] text-chu-phu">
                            {!!k.trang && <b className="text-cam-dam">Trang {k.trang}: </b>}
                            <ToDam chu={k.doan} tu={tu} />
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
                {n.ds.length > n.hien.length && (
                  <button type="button" onClick={() => setMoRong([...moRong, n.ma])} className="rounded-md px-3 py-1.5 text-[13px] font-semibold text-nhan hover:underline">
                    Xem thêm {n.ds.length - n.hien.length} kết quả
                  </button>
                )}
              </section>
            );
          })}
          {coTu && !dangTim && !loi && !nhom.length && <p className="px-3 py-6 text-center text-chu-phu">{kq?.conDoc ? "Đang đọc nội dung các tệp…" : "Không tìm thấy. Thử ít từ hơn hoặc từ khác."}</p>}
        </div>
        {coTu && !!kq?.conDoc && <p className="border-t border-vien px-4 py-2 text-[12.5px] text-chu-phu">Đang đọc nội dung {kq.conDoc} tệp mới, kết quả sẽ tự bổ sung.</p>}
      </div>
    </dialog>
  );
}
