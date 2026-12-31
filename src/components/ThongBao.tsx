"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BieuTuong } from "@/components/BieuTuong";
import { docBao, ngheBao, tatBao, type Bao } from "@/lib/bao";

const RONG = { bao: [], hoi: [] };
const NUT = "h-10 rounded-full px-5 text-[14px] font-semibold";

export function ThongBao() {
  const { bao, hoi } = useSyncExternalStore(ngheBao, docBao, () => RONG);
  const khung = useRef<HTMLDivElement>(null);
  const moi = bao.at(-1)?.id;
  // Popover nằm ở lớp trên cùng nên không bị cửa sổ đang mở che; mở lại mỗi khi có thông báo mới để luôn ở trên
  useEffect(() => {
    const k = khung.current;
    if (!k?.showPopover) return;
    if (k.matches(":popover-open")) k.hidePopover();
    if (moi) k.showPopover();
  }, [moi]);
  const cau = hoi.at(-1);
  return (
    <>
      <div ref={khung} popover="manual" className="khung-bao">
        {bao.map((b) => (
          <TheBao key={b.id} b={b} />
        ))}
      </div>
      {cau && <HopHoi key={cau.id} cau={cau} />}
    </>
  );
}

function TheBao({ b }: { b: Bao }) {
  const [giu, setGiu] = useState(false);
  // Rê chuột hoặc đang chọn bằng bàn phím thì chưa tự tắt, để đọc và bấm kịp
  useEffect(() => {
    if (giu) return;
    const h = setTimeout(() => tatBao(b.id), b.ok && !b.nut ? 4000 : 9000);
    return () => clearTimeout(h);
  }, [giu, b]);
  return (
    <div
      role={b.ok ? "status" : "alert"}
      onPointerEnter={() => setGiu(true)}
      onPointerLeave={() => setGiu(false)}
      onFocus={() => setGiu(true)}
      onBlur={() => setGiu(false)}
      className="the-bao flex items-start gap-3 rounded-lg bg-the py-3 pr-2 pl-3.5 text-[14px] text-chu"
    >
      <span aria-hidden className={`mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full text-white ${b.ok ? "bg-[#137a42]" : "bg-[#c02f2f]"}`}>
        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d={b.ok ? "m5 10.5 3.2 3.2L15 7" : "M10 5v6M10 14.6v.1"} />
        </svg>
      </span>
      <p className="min-w-0 flex-1 break-words">{b.chu}</p>
      {b.nut && (
        <button
          type="button"
          onClick={() => {
            tatBao(b.id);
            b.nut?.lam();
          }}
          className="shrink-0 rounded-md px-1.5 font-semibold text-nhan hover:underline"
        >
          {b.nut.ten}
        </button>
      )}
      <button type="button" onClick={() => tatBao(b.id)} aria-label="Đóng thông báo" className="-my-1 grid h-7 w-7 shrink-0 place-items-center rounded-full text-chu-phu hover:bg-lop">
        <BieuTuong ten="dong" co={14} />
      </button>
    </div>
  );
}

function HopHoi({ cau }: { cau: ReturnType<typeof docBao>["hoi"][number] }) {
  const o = useRef<HTMLDialogElement>(null);
  const [chu, setChu] = useState(cau.o?.giaTri ?? "");
  useEffect(() => {
    const d = o.current;
    d?.showModal();
    // showModal tự đưa tiêu điểm vào phần tử đầu tiên, nên đặt lại đúng chỗ đã đánh dấu
    d?.querySelector<HTMLElement>("[data-dau]")?.focus();
    // Phím bấm trong hộp hỏi không lọt ra phím tắt của trang bên dưới
    const chan = (e: KeyboardEvent) => e.stopPropagation();
    d?.addEventListener("keydown", chan);
    return () => {
      d?.removeEventListener("keydown", chan);
      d?.close();
    };
  }, []);
  const huy = () => cau.tra(null);
  const thieu = !!cau.o?.batBuoc && !chu.trim();
  return (
    <dialog
      ref={o}
      aria-labelledby="hoi-tieu-de"
      aria-describedby={cau.chiTiet ? "hoi-chi-tiet" : undefined}
      onCancel={(e) => {
        e.preventDefault();
        huy();
      }}
      onPointerDown={(e) => e.target === e.currentTarget && huy()}
      className="bang-noi hien-ra m-auto w-[min(440px,calc(100vw-24px))] max-w-none overflow-hidden p-0 text-chu backdrop:bg-black/40"
    >
      <form
        className="p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!thieu) cau.tra(chu);
        }}
      >
        <h2 id="hoi-tieu-de" className="text-lg font-bold break-words">
          {cau.tieuDe}
        </h2>
        {cau.chiTiet && (
          <p id="hoi-chi-tiet" className="mt-2 text-[14.5px] break-words text-chu-phu">
            {cau.chiTiet}
          </p>
        )}
        {!!cau.ds?.length && (
          <ul className="mt-3 max-h-40 space-y-1 overflow-y-auto rounded-lg bg-nen-phu px-3.5 py-2.5 text-[13.5px]" tabIndex={0} aria-label="Các tệp bị ảnh hưởng">
            {cau.ds.map((x, i) => (
              <li key={i} className="break-words">
                {x}
              </li>
            ))}
          </ul>
        )}
        {cau.o && (
          <label className="mt-4 block">
            <span className="mb-1.5 block text-[13px] font-semibold text-chu-phu">{cau.o.nhan}</span>
            <input
              data-dau
              value={chu}
              onChange={(e) => setChu(e.target.value)}
              onFocus={(e) => e.target.select()}
              placeholder={cau.o.goiY}
              className="w-full rounded-xl border border-vien-ro bg-nen px-3.5 py-2.5 text-[15px] outline-none focus:border-nhan"
            />
          </label>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          {/* Việc không lấy lại được thì để sẵn ở nút Huỷ, lỡ bấm Enter cũng không mất gì */}
          <button type="button" data-dau={(!cau.o && cau.nguyHiem) || undefined} onClick={huy} className={`${NUT} bg-lop hover:bg-lop-dam`}>
            Huỷ
          </button>
          <button
            type="submit"
            data-dau={(!cau.o && !cau.nguyHiem) || undefined}
            disabled={thieu}
            className={`${NUT} text-white disabled:opacity-50 ${cau.nguyHiem ? "bg-[#c02f2f] hover:bg-[#a52727]" : "bg-nhan hover:bg-nhan-dam"}`}
          >
            {cau.nut}
          </button>
        </div>
      </form>
    </dialog>
  );
}
