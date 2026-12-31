"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BieuTuong } from "@/components/BieuTuong";
import type { TinhHinhEleven } from "@/lib/dang-bai-ngoai";
import { NEN, NHAN, tinhTrang, type Bai, type KhoDang, type Nen, type TepDang } from "@/lib/dang-bai-chung";
import { hoiXacNhan } from "@/lib/bao";

export const NUT = "inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-semibold whitespace-nowrap disabled:opacity-50";
export const NUT_CHINH = `${NUT} bg-nhan text-white hover:bg-nhan-dam`;
export const NUT_PHU = `${NUT} bg-lop text-nhan hover:bg-lop-dam`;
export const NUT_XOA = `${NUT} bg-lop text-[#c02f2f] hover:bg-lop-dam`;
export const O_NHAP = "w-full rounded-xl border border-vien-ro bg-nen px-3.5 py-2.5 text-[15px] outline-none focus:border-nhan";

export const NHAN_O = "mb-1.5 block text-[13px] font-semibold text-chu-phu";
export const TRONG = "rounded-xl border border-dashed border-vien-ro p-8 text-center text-[15px] text-chu-phu";
export const so = (x: number) => x.toLocaleString("vi-VN");

// "Bạn là": tên người đang dùng máy này, nhớ trên trình duyệt để ghi nhật ký
const KHOA_TOI = "dang-bai-toi";
const nghe = (f: () => void) => {
  window.addEventListener("storage", f);
  window.addEventListener(KHOA_TOI, f);
  return () => {
    window.removeEventListener("storage", f);
    window.removeEventListener(KHOA_TOI, f);
  };
};
const docToi = () => localStorage.getItem(KHOA_TOI) ?? "";
export const useToi = () => useSyncExternalStore(nghe, docToi, () => "");
export function ChonToi({ kho }: { kho: KhoDang }) {
  const toi = useToi();
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-semibold text-chu-phu">Bạn là</span>
      <select
        value={kho.thanhVien.some((x) => x.id === toi) ? toi : ""}
        onChange={(e) => {
          localStorage.setItem(KHOA_TOI, e.target.value);
          window.dispatchEvent(new Event(KHOA_TOI));
        }}
        className="h-10 w-full rounded-xl bg-lop px-3 text-[14px] font-semibold"
      >
        <option value="">Chọn tên</option>
        {kho.thanhVien.map((x) => (
          <option key={x.id} value={x.id}>
            {x.ten}
          </option>
        ))}
      </select>
    </label>
  );
}

// Gửi một thao tác lên máy chủ; lỗi thì ném ra lời báo tiếng Việt
type KetQua = { loi?: string; bai?: Bai; tep?: TepDang; eleven?: TinhHinhEleven; so?: { bai: number; taiKhoan: number; thieu: number }; loat?: { xong: number; vuong: string[] }; nhap?: { them: number; trung: number }; dsBai?: Bai[] };
export async function goi(viec: string, v: object) {
  const r = await fetch("/dang-bai/luu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...v, viec, toi: docToi() }) }).catch(() => null);
  if (!r) throw new Error("Mất kết nối, kiểm tra mạng rồi thử lại.");
  const kq = (await r.json().catch(() => ({}))) as KetQua;
  if (!r.ok) throw new Error(kq.loi ?? (r.status === 401 ? "Phiên đăng nhập đã hết, hãy đăng nhập lại." : `Máy chủ báo lỗi ${r.status}.`));
  return kq;
}
export type LamViec = (viec: string, v: object, xong?: string) => Promise<boolean>;

export const Nhan = ({ bai, bay }: { bai: Bai; bay: number }) => {
  const n = NHAN[tinhTrang(bai, bay)];
  return <span className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${n.lop}`}>{n.ten}</span>;
};

export const DauNen = ({ nen, xong }: { nen: Nen; xong?: boolean }) => (
  <span title={`${NEN[nen].ten}${xong ? ": đã đăng" : ""}`} className={`rounded px-1 py-0.5 text-[10px] leading-none font-bold ${xong ? "bg-[#e8f5ee] text-[#137a42]" : "bg-nen-noi text-chu-phu"}`}>
    {NEN[nen].ngan}
  </span>
);

export function NutChep({ chu, nhan }: { chu: string; nhan: string }) {
  const [kq, setKq] = useState("");
  return (
    <button
      type="button"
      onClick={async () => {
        setKq(await navigator.clipboard.writeText(chu).then(() => "Đã chép", () => "Chưa chép được"));
        setTimeout(() => setKq(""), 1500);
      }}
      className={NUT_PHU}
    >
      {kq || nhan}
    </button>
  );
}

// Khung sửa dùng chung cho tài khoản, thành viên, giọng, ý tưởng: lưu, xoá, báo lỗi tại chỗ
export function FormSua({ ten, dong, luu, xoa, nhanLuu, rong = "max-w-xl", children }: { ten: string; dong: () => void; luu: () => Promise<unknown>; xoa?: { hoi: string; lam: () => Promise<unknown> }; nhanLuu?: string; rong?: string; children: React.ReactNode }) {
  const [ban, setBan] = useState(false);
  const [loi, setLoi] = useState("");
  const chay = async (viec: () => Promise<unknown>) => {
    setBan(true);
    setLoi("");
    try {
      await viec();
      dong();
    } catch (e) {
      setLoi(e instanceof Error ? e.message : "Chưa lưu được.");
      setBan(false);
    }
  };
  return (
    <CuaSo ten={ten} dong={dong} rong={rong}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          void chay(luu);
        }}
      >
        {children}
        {loi && (
          <p role="alert" className="rounded-lg bg-[#fbeaea] px-4 py-2.5 text-[14px] text-[#a52727]">
            {loi}
          </p>
        )}
        <div className="flex gap-2">
          {xoa && (
            <button type="button" disabled={ban} onClick={async () => (await hoiXacNhan({ tieuDe: xoa.hoi, nut: "Xoá", nguyHiem: true })) && void chay(xoa.lam)} className={NUT_XOA}>
              Xoá
            </button>
          )}
          <button type="submit" disabled={ban} className={`${NUT_CHINH} ml-auto`}>
            {ban ? "Đang lưu…" : (nhanLuu ?? "Lưu")}
          </button>
        </div>
      </form>
    </CuaSo>
  );
}
export const O = ({ nhan, children }: { nhan: string; children: React.ReactNode }) => (
  <label className="block">
    <span className={NHAN_O}>{nhan}</span>
    {children}
  </label>
);
export const ChonKenh = ({ kho, chon, doi, trong = "Chưa gán kênh" }: { kho: KhoDang; chon: string | null; doi: (x: string | null) => void; trong?: string }) => (
  <select value={chon ?? ""} onChange={(e) => doi(e.target.value || null)} className={O_NHAP}>
    <option value="">{trong}</option>
    {kho.kenh.map((k) => (
      <option key={k.id} value={k.id}>
        {k.ten}
      </option>
    ))}
  </select>
);
export const ChonNguoi = ({ kho, chon, doi }: { kho: KhoDang; chon: string | null; doi: (x: string | null) => void }) => (
  <select value={chon ?? ""} onChange={(e) => doi(e.target.value || null)} className={O_NHAP}>
    <option value="">Chưa giao</option>
    {kho.thanhVien.map((x) => (
      <option key={x.id} value={x.id}>
        {x.ten}
      </option>
    ))}
  </select>
);

// Cửa sổ dùng thẻ dialog của trình duyệt: tự giữ tiêu điểm bàn phím, Esc để đóng
export function CuaSo({ ten, dong, rong = "max-w-3xl", children }: { ten: string; dong: () => void; rong?: string; children: React.ReactNode }) {
  const o = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = o.current;
    d?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      d?.close();
    };
  }, []);
  return (
    <dialog
      ref={o}
      aria-label={ten}
      onCancel={(e) => {
        e.preventDefault();
        dong();
      }}
      className={`m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] ${rong} overflow-y-auto rounded-xl bg-the p-0 text-chu backdrop:bg-black/40`}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-vien bg-the px-5 py-3.5">
        <h2 className="min-w-0 truncate text-lg font-bold">{ten}</h2>
        <button type="button" onClick={dong} aria-label="Đóng" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lop hover:bg-lop-dam">
          <BieuTuong ten="dong" co={18} />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
