import type { TepRieng } from "@/lib/kho-rieng";
import { NutChiaSe } from "@/components/NutChiaSe";

export const kichThuoc = (b: number) => (b >= 1048576 ? `${(b / 1048576).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
export const ngayVN = (giay: number) => new Date(giay * 1000).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

export function DanhSachTep({ ds, trong }: { ds: TepRieng[]; trong: React.ReactNode }) {
  if (!ds.length) return <div className="rounded-3xl border border-dashed border-vien p-8 text-chu-phu">{trong}</div>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {ds.map((t) => (
        <li key={t.id} className="flex min-w-0 flex-col rounded-3xl bg-nen-phu p-5">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-12 shrink-0 place-items-center rounded-xl bg-nhan-nhat text-[11px] font-bold text-nhan uppercase">{t.loai || "tệp"}</span>
            <div className="min-w-0">
              <p className="font-semibold break-words">{t.ten.replace(/\.[^.]+$/, "")}</p>
              <p className="mt-0.5 text-[12px] text-chu-phu">
                {kichThuoc(t.kichThuoc)} · cập nhật {ngayVN(t.ngay)}
              </p>
            </div>
          </div>
          {t.moTa && <p className="mt-3 text-[14px] text-chu-phu">{t.moTa}</p>}
          <div className="mt-auto flex flex-wrap gap-2 pt-4 text-[14px] font-semibold">
            <a href={`/tep/${t.id}`} target="_blank" rel="noopener" className="rounded-full bg-nhan px-4 py-2 text-white hover:bg-nhan-dam">
              Mở
            </a>
            <a href={`/tep/${t.id}?tai`} className="rounded-full bg-nen-noi px-4 py-2">
              Tải về
            </a>
            <NutChiaSe id={t.id} ma={t.chiaSe} />
          </div>
        </li>
      ))}
    </ul>
  );
}
