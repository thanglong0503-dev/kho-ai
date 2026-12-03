"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { Muc, TepRieng } from "@/lib/kho-rieng";
import { CHUA_PHAN_LOAI, kichThuoc, khongDau, ngayVN, tenGon } from "@/lib/hien-tep";
import { NutChiaSe } from "@/components/NutChiaSe";
import { NutXoa } from "@/app/quan-ly/NutXoa";

// Danh sách tệp có bộ lọc theo thư mục, ô tìm kiếm và sắp xếp. Dùng cho Báo cáo, Tài liệu, Data và trang Quản lý.
// quanLy: hiện thêm nút sửa thư mục/mô tả và nút xoá (route trên máy chủ vẫn tự kiểm tra quyền).
type Props = { ds: TepRieng[]; muc: Muc; quanLy?: boolean; dsThuMuc?: string[]; trong?: React.ReactNode };

const TAT_CA = "__tat-ca__";

export function KhoTep({ ds, muc, quanLy = false, dsThuMuc = [], trong }: Props) {
  const [chon, setChon] = useState(TAT_CA);
  const [tim, setTim] = useState("");
  const [sapXep, setSapXep] = useState<"moi" | "ten">("moi");

  const thuMuc = (t: TepRieng) => t.thuMuc || CHUA_PHAN_LOAI;
  const nhom = useMemo(() => {
    const dem = new Map<string, number>();
    for (const t of ds) dem.set(t.thuMuc || CHUA_PHAN_LOAI, (dem.get(t.thuMuc || CHUA_PHAN_LOAI) ?? 0) + 1);
    // Thư mục theo vần, "Chưa phân loại" luôn cuối
    return [...dem.entries()].sort(([a], [b]) => (a === CHUA_PHAN_LOAI ? 1 : b === CHUA_PHAN_LOAI ? -1 : a.localeCompare(b, "vi")));
  }, [ds]);

  const loc = useMemo(() => {
    const k = khongDau(tim.trim());
    return ds
      .filter((t) => chon === TAT_CA || thuMuc(t) === chon)
      .filter((t) => !k || khongDau(`${t.ten} ${t.moTa ?? ""} ${t.thuMuc ?? ""} ${t.loai}`).includes(k))
      .sort((a, b) => (sapXep === "moi" ? b.ngay - a.ngay : a.ten.localeCompare(b.ten, "vi")));
  }, [ds, chon, tim, sapXep]);

  if (!ds.length) return <div className="rounded-3xl border border-dashed border-vien p-8 text-chu-phu">{trong ?? "Chưa có tệp."}</div>;

  // Đang xem tất cả và không tìm: chia nhóm theo thư mục cho dễ nhìn; còn lại hiện một lưới
  const chiaNhom = chon === TAT_CA && !tim.trim() && nhom.length > 1;
  const cacNhom = chiaNhom ? nhom.map(([ten]) => ({ ten, ds: loc.filter((t) => thuMuc(t) === ten) })) : [{ ten: "", ds: loc }];

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <input
            value={tim}
            onChange={(e) => setTim(e.target.value)}
            placeholder="Tìm theo tên, mô tả, thư mục…"
            className="w-full rounded-full border border-vien bg-nen px-5 py-2.5 text-[15px] outline-none focus:border-nhan"
          />
          {tim && (
            <button type="button" onClick={() => setTim("")} className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full px-2 text-[13px] text-chu-phu hover:text-chu">
              Xoá
            </button>
          )}
        </div>
        <select
          value={sapXep}
          onChange={(e) => setSapXep(e.target.value as "moi" | "ten")}
          className="rounded-full border border-vien bg-nen px-4 py-2.5 text-[14px] outline-none focus:border-nhan"
          aria-label="Sắp xếp"
        >
          <option value="moi">Mới cập nhật</option>
          <option value="ten">Tên A–Z</option>
        </select>
      </div>

      {nhom.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[[TAT_CA, ds.length] as const, ...nhom].map(([ten, so]) => (
            <button
              key={ten}
              type="button"
              onClick={() => setChon(ten)}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${chon === ten ? "bg-nhan text-white" : "bg-nen-phu text-chu-phu hover:bg-nhan-nhat hover:text-nhan"}`}
            >
              {ten === TAT_CA ? "Tất cả" : ten} <span className={chon === ten ? "text-white/80" : "font-normal"}>{so}</span>
            </button>
          ))}
        </div>
      )}

      {!loc.length && <p className="mt-6 text-chu-phu">Không có tệp nào khớp. Thử từ khác hoặc chọn &ldquo;Tất cả&rdquo;.</p>}

      {cacNhom
        .filter((n) => n.ds.length)
        .map((n) => (
          <section key={n.ten || "tat-ca"} className="mt-5">
            {n.ten && (
              <h3 className="mb-2.5 flex items-center gap-2 text-[15px] font-bold">
                <span className="h-4 w-1 rounded-full bg-nhan" />
                {n.ten} <span className="font-normal text-chu-phu">· {n.ds.length}</span>
              </h3>
            )}
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {n.ds.map((t) => (
                <TheTep key={t.id} t={t} muc={muc} quanLy={quanLy} dsThuMuc={dsThuMuc} hienThuMuc={!n.ten} />
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
}

function TheTep({ t, muc, quanLy, dsThuMuc, hienThuMuc }: { t: TepRieng; muc: Muc; quanLy: boolean; dsThuMuc: string[]; hienThuMuc: boolean }) {
  const [sua, setSua] = useState(false);
  const baoCao = muc === "bao-cao";
  return (
    <li className="flex min-w-0 flex-col rounded-3xl bg-nen-phu p-5">
      <div className="flex items-start gap-3">
        <span className={`grid h-10 w-12 shrink-0 place-items-center rounded-xl text-[11px] font-bold uppercase ${baoCao ? "bg-nhan text-white" : "bg-nhan-nhat text-nhan"}`}>
          {baoCao ? "BI" : t.loai || "tệp"}
        </span>
        <div className="min-w-0">
          <p className="font-semibold break-words">{tenGon(t.ten)}</p>
          <p className="mt-0.5 text-[12px] text-chu-phu">
            {hienThuMuc && t.thuMuc && <span className="font-semibold text-nhan">{t.thuMuc} · </span>}
            {t.chiaSe && <span className="font-semibold text-nhan">Công khai · </span>}
            {kichThuoc(t.kichThuoc)} · cập nhật {ngayVN(t.ngay)}
          </p>
        </div>
      </div>
      {t.moTa && !sua && <p className="mt-3 text-[14px] text-chu-phu">{t.moTa}</p>}
      {sua && <FormSua t={t} dsThuMuc={dsThuMuc} xong={() => setSua(false)} />}
      <div className="mt-auto flex flex-wrap gap-2 pt-4 text-[14px] font-semibold">
        {baoCao ? (
          <>
            <Link href={`/bao-cao/${t.id}`} className="rounded-full bg-nhan px-4 py-2 text-white hover:bg-nhan-dam">
              Xem
            </Link>
            <a href={`/tep/${t.id}`} target="_blank" rel="noopener" className="rounded-full bg-nen-noi px-4 py-2">
              Tab mới
            </a>
          </>
        ) : (
          <>
            <a href={`/tep/${t.id}`} target="_blank" rel="noopener" className="rounded-full bg-nhan px-4 py-2 text-white hover:bg-nhan-dam">
              Mở
            </a>
            <a href={`/tep/${t.id}?tai`} className="rounded-full bg-nen-noi px-4 py-2">
              Tải về
            </a>
          </>
        )}
        <NutChiaSe id={t.id} ma={t.chiaSe} />
      </div>
      {quanLy && (
        <div className="mt-2 flex gap-1 border-t border-vien pt-2">
          <button type="button" onClick={() => setSua(!sua)} className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-chu-phu hover:bg-nen-noi hover:text-chu">
            {sua ? "Đóng" : "Sửa thư mục, mô tả"}
          </button>
          <NutXoa id={t.id} ten={t.ten} />
        </div>
      )}
    </li>
  );
}

function FormSua({ t, dsThuMuc, xong }: { t: TepRieng; dsThuMuc: string[]; xong: () => void }) {
  const router = useRouter();
  const [thuMuc, setThuMuc] = useState(t.thuMuc ?? "");
  const [moTa, setMoTa] = useState(t.moTa ?? "");
  const [dang, setDang] = useState(false);
  const idDs = `thu-muc-${t.id}`;
  return (
    <form
      className="mt-3 space-y-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setDang(true);
        const r = await fetch("/quan-ly/sua", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: t.id, thuMuc, moTa }) });
        setDang(false);
        if (!r.ok) return alert("Chưa lưu được, thử lại sau.");
        xong();
        router.refresh();
      }}
    >
      <input
        value={thuMuc}
        onChange={(e) => setThuMuc(e.target.value)}
        list={idDs}
        placeholder="Thư mục, ví dụ: Backtest"
        className="w-full rounded-xl border border-vien bg-nen px-3 py-2 text-[14px] outline-none focus:border-nhan"
      />
      <datalist id={idDs}>
        {dsThuMuc.map((x) => (
          <option key={x} value={x} />
        ))}
      </datalist>
      <input
        value={moTa}
        onChange={(e) => setMoTa(e.target.value)}
        placeholder="Mô tả ngắn"
        className="w-full rounded-xl border border-vien bg-nen px-3 py-2 text-[14px] outline-none focus:border-nhan"
      />
      <button disabled={dang} className="rounded-full bg-nhan px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-nhan-dam disabled:opacity-50">
        {dang ? "Đang lưu…" : "Lưu"}
      </button>
    </form>
  );
}
