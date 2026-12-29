"use client";
import { NutTaoMoi } from "@/components/NutTaoMoi";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import type { Muc, TepRieng } from "@/lib/kho-rieng";
import { CHUA_PHAN_LOAI, kichThuoc, khongDau, kieuXem, laTepSoan, MO_TRONG_TRINH_DUYET, nhanSoan, ngayVN, tenGon } from "@/lib/hien-tep";
import { useDuocSua } from "@/components/ChiNguoiSua";
import { taiLen } from "@/lib/tai-len";
import { CAC_LOAI, CO, hopLoc, KHONG_LOC, loaiCua, LUC, NGUON, SAP, type KieuSap, type Loc } from "@/lib/loc-tep";
import { ThanhChon } from "@/components/ThanhChon";
import { NutChiaSe } from "@/components/NutChiaSe";
import { NutXoa } from "@/app/quan-ly/NutXoa";

// Kho tệp xem theo thư mục, bố cục giống trang Kho repo: cột thư mục bên trái, nội dung bên phải.
// Tài khoản quyền sửa tạo / đổi tên / xoá thư mục, tải tệp thẳng vào thư mục đang xem và chuyển tệp sang thư mục khác.
// quanLy: hiện thêm nút xoá tệp (chỉ ở trang Quản lý). Mọi route trên máy chủ vẫn tự kiểm tra quyền.
type Props = { ds: TepRieng[]; muc: Muc; thuMuc: string[]; quanLy?: boolean; trong?: React.ReactNode };

const TAT_CA = "";

async function goiThuMuc(muc: Muc, hanhDong: "tao" | "doi-ten" | "xoa", ten: string, tenMoi?: string) {
  const r = await fetch("/quan-ly/thu-muc", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ muc, hanhDong, ten, tenMoi }) });
  const kq = (await r.json().catch(() => ({}))) as { loi?: string };
  if (!r.ok) alert(kq.loi ?? "Chưa làm được, thử lại sau.");
  return r.ok;
}

export function KhoTep({ ds, muc, thuMuc, quanLy = false, trong }: Props) {
  const router = useRouter();
  const thamSo = useSearchParams();
  const duocSua = useDuocSua();
  // Mở sẵn thư mục khi đi từ trang xem báo cáo (?thu-muc=...)
  const [chon, setChon] = useState(() => {
    const c = quanLy ? "" : (thamSo.get("thu-muc") ?? "");
    return c === CHUA_PHAN_LOAI || thuMuc.includes(c) ? c : TAT_CA;
  });
  const [tim, setTim] = useState("");
  const [sapXep, setSapXep] = useState<KieuSap>("moi");
  // Bộ lọc giữ nguyên khi chuyển thư mục
  const [boLoc, setBoLoc] = useState<Loc>(KHONG_LOC);
  const dangLoc = !!(boLoc.loai || boLoc.co || boLoc.luc || boLoc.nguon);

  const thuMucCua = (t: TepRieng) => t.thuMuc || CHUA_PHAN_LOAI;
  const dem = useMemo(() => {
    const d = new Map<string, number>();
    for (const t of ds) d.set(thuMucCua(t), (d.get(thuMucCua(t)) ?? 0) + 1);
    return d;
  }, [ds]);
  // Đang lọc thì số cạnh mỗi thư mục là số tệp khớp bộ lọc, để biết nên mở thư mục nào
  const demLoc = useMemo(() => {
    const d = new Map<string, number>();
    for (const t of ds) if (hopLoc(t, boLoc)) d.set(thuMucCua(t), (d.get(thuMucCua(t)) ?? 0) + 1);
    return d;
  }, [ds, boLoc]);
  const tongLoc = [...demLoc.values()].reduce((a, b) => a + b, 0);
  const soChuaPhanLoai = dem.get(CHUA_PHAN_LOAI) ?? 0;

  const chonThuMuc = (ten: string) => {
    setChon(ten);
    setTim("");
    // Giữ thư mục trên địa chỉ để tải lại hay gửi link vẫn mở đúng chỗ
    if (!quanLy) history.replaceState(null, "", ten ? `?thu-muc=${encodeURIComponent(ten)}` : location.pathname);
  };

  const dangTim = !!tim.trim();
  // Trước khi lọc theo loại, để đếm số tệp cho từng loại trên thanh chọn
  const truocLoai = useMemo(() => {
    const k = khongDau(tim.trim());
    return ds
      .filter((t) => chon === TAT_CA || thuMucCua(t) === chon)
      .filter((t) => !k || khongDau(`${t.ten} ${t.moTa ?? ""} ${t.thuMuc ?? ""} ${t.loai} ${t.loai === "hdoc" ? "van ban word" : t.loai === "hsheet" ? "bang tinh excel" : ""}`).includes(k))
      .filter((t) => hopLoc(t, boLoc, true));
  }, [ds, chon, tim, boLoc]);
  const loc = useMemo(() => truocLoai.filter((t) => hopLoc(t, boLoc)).sort(SAP[sapXep].so), [truocLoai, boLoc, sapXep]);
  // Chỉ hiện những loại đang có trong kho; loại đang chọn luôn hiện để còn bỏ chọn
  const cacLoai = CAC_LOAI.filter((l) => l.ma === boLoc.loai || ds.some((t) => loaiCua(t) === l.ma)).map((l) => ({ ...l, so: truocLoai.filter((t) => loaiCua(t) === l.ma).length }));
  // Trang đầu xếp theo thư mục; đang tìm, đang lọc hoặc đổi cách sắp xếp thì trải mọi tệp ra một danh sách
  const xemThuMuc = !chon && !dangTim && !dangLoc && sapXep === "moi";
  const boHet = () => {
    setBoLoc(KHONG_LOC);
    setTim("");
    setSapXep("moi");
  };

  const sua = duocSua || quanLy;
  const rongHet = !ds.length && !thuMuc.length;
  const trongThuMuc = chon !== TAT_CA && chon !== CHUA_PHAN_LOAI;

  async function taoMoi() {
    const ten = prompt("Tên thư mục mới, ví dụ: Báo cáo Quý, Hướng dẫn app");
    if (!ten?.trim()) return;
    if (await goiThuMuc(muc, "tao", ten.trim())) {
      router.refresh();
      chonThuMuc(ten.trim().replace(/\s+/g, " ").slice(0, 60));
    }
  }
  async function doiTen() {
    const moi = prompt(`Đổi tên thư mục "${chon}" thành:`, chon);
    if (!moi?.trim() || moi.trim() === chon) return;
    if (await goiThuMuc(muc, "doi-ten", chon, moi.trim())) {
      router.refresh();
      chonThuMuc(moi.trim().replace(/\s+/g, " ").slice(0, 60));
    }
  }
  async function xoa() {
    const so = dem.get(chon) ?? 0;
    if (!confirm(`Xoá thư mục "${chon}"?${so ? ` ${so} tệp bên trong KHÔNG bị xoá, sẽ chuyển về "${CHUA_PHAN_LOAI}".` : ""}`)) return;
    if (await goiThuMuc(muc, "xoa", chon)) {
      router.refresh();
      chonThuMuc(TAT_CA);
    }
  }

  const nutCot = (ten: string, nhan: string, so: number) => (
    <button
      key={ten || "tat-ca"}
      type="button"
      onClick={() => chonThuMuc(ten)}
      className={`mt-0.5 flex w-full justify-between gap-2 rounded-lg px-3 py-1.5 text-left ${chon === ten ? "bg-nen-noi font-semibold" : "text-chu-phu hover:text-chu"}`}
    >
      <span className="min-w-0 break-words">{nhan}</span>
      <span className="so">{so}</span>
    </button>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-2 text-[14px]">
          {nutCot(TAT_CA, "Tất cả", tongLoc)}
          <p className="mt-4 px-3 text-[11px] font-semibold text-chu-phu">Thư mục</p>
          {thuMuc.map((x) => nutCot(x, x, demLoc.get(x) ?? 0))}
          {!thuMuc.length && <p className="px-3 py-1.5 text-[13px] text-chu-phu">Chưa có thư mục.</p>}
          {soChuaPhanLoai > 0 && nutCot(CHUA_PHAN_LOAI, CHUA_PHAN_LOAI, demLoc.get(CHUA_PHAN_LOAI) ?? 0)}
          {sua && (
            <button type="button" onClick={taoMoi} className="mt-3 w-full rounded-md border border-dashed border-vien px-3 py-2 font-semibold text-chu-phu hover:border-nhan hover:text-nhan">
              + Thư mục mới
            </button>
          )}
        </div>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-0 flex-1 basis-64">
            <input
              value={tim}
              onChange={(e) => setTim(e.target.value)}
              placeholder={chon ? `Tìm trong ${chon}…` : "Tìm theo tên, mô tả, thư mục…"}
              className="h-10 w-full rounded-md border border-vien bg-nen px-4 pr-14 outline-none focus:border-nhan"
            />
            {tim && (
              <button type="button" onClick={() => setTim("")} className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md px-2 text-[13px] text-chu-phu hover:text-chu">
                Xoá
              </button>
            )}
          </div>
          <select value={chon} onChange={(e) => chonThuMuc(e.target.value)} className="h-10 max-w-full rounded-md border border-vien bg-nen px-3 lg:hidden" aria-label="Thư mục">
            <option value={TAT_CA}>Tất cả thư mục</option>
            {thuMuc.map((x) => (
              <option key={x} value={x}>
                {x} ({demLoc.get(x) ?? 0})
              </option>
            ))}
            {soChuaPhanLoai > 0 && <option value={CHUA_PHAN_LOAI}>{CHUA_PHAN_LOAI}</option>}
          </select>
          <select value={sapXep} onChange={(e) => setSapXep(e.target.value as KieuSap)} className={`${KIEU_CHON} ${sapXep !== "moi" ? DANG_CHON : "border-vien bg-nen"}`} aria-label="Sắp xếp">
            {Object.entries(SAP).map(([ma, x]) => (
              <option key={ma} value={ma}>
                {x.ten}
              </option>
            ))}
          </select>
          {sua && (
            <button type="button" onClick={taoMoi} className="h-10 rounded-md bg-nen-noi px-4 text-[14px] font-semibold hover:bg-nhan-nhat hover:text-nhan lg:hidden">
              + Thư mục
            </button>
          )}
        </div>

        {/* Bộ lọc: loại tệp, dung lượng, thời gian, nguồn. Áp dụng cho thư mục đang mở, hoặc cả kho khi ở "Tất cả" */}
        {!rongHet && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {cacLoai.length > 1 && <ThanhChon ds={[{ ma: "", ten: "Mọi loại", so: truocLoai.length }, ...cacLoai]} chon={boLoc.loai} doi={(loai) => setBoLoc({ ...boLoc, loai })} nhan="Lọc theo loại tệp" />}
            <ChonLoc nhan="Lọc theo dung lượng" ds={CO} chon={boLoc.co} doi={(co) => setBoLoc({ ...boLoc, co })} />
            <ChonLoc
              nhan="Lọc theo thời gian cập nhật"
              ds={LUC}
              chon={boLoc.luc}
              doi={(luc) => {
                const ngay = LUC.find((x) => x.ma === luc)?.ngay ?? 0;
                setBoLoc({ ...boLoc, luc, tuLuc: ngay ? Math.floor(Date.now() / 1000) - ngay * 86400 : 0 });
              }}
            />
            <ChonLoc nhan="Lọc theo nguồn và chia sẻ" ds={muc === "tai-lieu" ? NGUON : NGUON.slice(0, 3)} chon={boLoc.nguon} doi={(nguon) => setBoLoc({ ...boLoc, nguon })} />
            {(dangLoc || sapXep !== "moi") && (
              <button type="button" onClick={boHet} className="h-9 rounded-md px-3 text-[14px] font-semibold text-nhan hover:bg-nhan-nhat">
                Bỏ lọc
              </button>
            )}
          </div>
        )}

        {/* Đường dẫn và thao tác với thư mục đang mở */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[15px]">
            <button type="button" onClick={() => chonThuMuc(TAT_CA)} className={chon ? "text-chu-phu hover:text-nhan" : "font-bold"}>
              Tất cả
            </button>
            {chon && (
              <>
                <span className="px-1.5 text-chu-phu">/</span>
                <span className="font-bold">{chon}</span>
              </>
            )}
            <span className="ml-2 text-[13px] text-chu-phu">{xemThuMuc ? `${thuMuc.length} thư mục · ${ds.length} tệp` : `${loc.length} tệp${loc.length ? ` · ${kichThuoc(loc.reduce((s, t) => s + t.kichThuoc, 0))}` : ""}`}</span>
          </p>
          {sua && chon !== CHUA_PHAN_LOAI && (
            <div className="flex flex-wrap gap-1.5 text-[13px] font-semibold">
              {muc === "tai-lieu" && <NutTaoMoi thuMuc={trongThuMuc ? chon : null} />}
              <NutTaiVao muc={muc} thuMuc={trongThuMuc ? chon : null} />
              {trongThuMuc && (
                <>
                  <button type="button" onClick={doiTen} className="rounded-md px-3 py-1.5 text-chu-phu hover:bg-nen-noi hover:text-chu">
                    Đổi tên
                  </button>
                  <button type="button" onClick={xoa} className="rounded-md px-3 py-1.5 text-chu-phu hover:bg-nen-noi hover:text-nhan">
                    Xoá thư mục
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {rongHet ? (
          <div className="mt-4 rounded-xl border border-dashed border-vien p-8 text-chu-phu">{trong ?? "Chưa có tệp."}</div>
        ) : xemThuMuc ? (
          <>
            {/* Trang đầu: các thư mục như ổ đĩa, bấm để vào; tệp chưa phân loại để bên dưới */}
            {thuMuc.length > 0 && (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {thuMuc.map((x) => {
                  const moiNhat = ds.filter((t) => t.thuMuc === x).sort((a, b) => b.ngay - a.ngay)[0];
                  return (
                    <li key={x}>
                      <button type="button" onClick={() => chonThuMuc(x)} className="flex w-full items-center gap-3 rounded-xl bg-the p-4 text-left hover:bg-nhan-nhat">
                        <IconThuMuc />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold break-words">{x}</span>
                          <span className="block text-[12px] text-chu-phu">
                            {dem.get(x) ?? 0} tệp{moiNhat ? ` · cập nhật ${ngayVN(moiNhat.ngay)}` : " · đang trống"}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            {soChuaPhanLoai > 0 && (
              <>
                <h3 className="mt-7 mb-2.5 text-[15px] font-bold">
                  {CHUA_PHAN_LOAI} <span className="font-normal text-chu-phu">· {soChuaPhanLoai}</span>
                </h3>
                <LuoiTep ds={loc.filter((t) => !t.thuMuc)} muc={muc} thuMuc={thuMuc} sua={sua} quanLy={quanLy} hienThuMuc={false} />
              </>
            )}
          </>
        ) : loc.length ? (
          <div className="mt-4">
            <LuoiTep ds={loc} muc={muc} thuMuc={thuMuc} sua={sua} quanLy={quanLy} hienThuMuc={!chon} />
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-vien p-8 text-chu-phu">
            {dangTim || dangLoc ? "Không có tệp nào khớp. Thử bỏ bớt bộ lọc, đổi từ khoá hoặc chọn “Tất cả”." : sua ? "Thư mục đang trống. Bấm “Tải tệp vào đây” để thêm." : "Thư mục đang trống."}
          </div>
        )}
      </div>
    </div>
  );
}

const KIEU_CHON = "h-10 max-w-full rounded-md border px-3";
const DANG_CHON = "border-nhan bg-nhan-nhat font-semibold text-nhan";
function ChonLoc({ nhan, ds, chon, doi }: { nhan: string; ds: readonly { ma: string; ten: string }[]; chon: string; doi: (ma: string) => void }) {
  return (
    <select value={chon} onChange={(e) => doi(e.target.value)} aria-label={nhan} title={nhan} className={`h-9 max-w-full rounded-md border px-2.5 text-[14px] ${chon ? DANG_CHON : "border-vien bg-nen"}`}>
      {ds.map((x) => (
        <option key={x.ma} value={x.ma}>
          {x.ten}
        </option>
      ))}
    </select>
  );
}

function IconThuMuc() {
  return (
    <svg viewBox="0 0 24 24" className="h-10 w-10 shrink-0 text-cam" fill="currentColor" aria-hidden>
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.6c.66 0 1.3.26 1.77.73L12.4 6.2h6.1A2.5 2.5 0 0 1 21 8.7v8.8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11Z" opacity=".9" />
    </svg>
  );
}

// Tải tệp thẳng vào thư mục đang xem (cùng route với trang Quản lý)
function NutTaiVao({ muc, thuMuc }: { muc: Muc; thuMuc: string | null }) {
  const router = useRouter();
  const o = useRef<HTMLInputElement>(null);
  // Phần trăm đang tải lên; null là không tải gì
  const [dang, setDang] = useState<number | null>(null);
  async function gui(tep: File[]) {
    if (!tep.length) return;
    try {
      await taiLen(tep, { muc, moTa: "", thuMuc: thuMuc ?? "" }, setDang);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Tải lên chưa được, thử lại sau.");
    } finally {
      setDang(null);
      if (o.current) o.current.value = "";
      router.refresh();
    }
  }
  return (
    <>
      <input ref={o} type="file" multiple accept={muc === "bao-cao" ? ".html,.htm" : undefined} className="hidden" onChange={(e) => gui(Array.from(e.target.files ?? []))} />
      <button type="button" disabled={dang !== null} onClick={() => o.current?.click()} className="rounded-md bg-nhan px-3.5 py-1.5 text-white hover:bg-nhan-dam disabled:opacity-50">
        {dang !== null ? `Đang tải lên ${dang}%` : thuMuc ? "Tải tệp vào đây" : "Tải tệp lên"}
      </button>
    </>
  );
}

function LuoiTep(p: { ds: TepRieng[]; muc: Muc; thuMuc: string[]; sua: boolean; quanLy: boolean; hienThuMuc: boolean }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {p.ds.map((t) => (
        <TheTep key={t.id} t={t} {...p} />
      ))}
    </ul>
  );
}

function TheTep({ t, muc, thuMuc, sua, quanLy, hienThuMuc }: { t: TepRieng; muc: Muc; thuMuc: string[]; sua: boolean; quanLy: boolean; hienThuMuc: boolean }) {
  const [moSua, setMoSua] = useState(false);
  const baoCao = muc === "bao-cao";
  const soan = laTepSoan(t.loai);
  return (
    <li className="flex min-w-0 flex-col rounded-xl bg-the p-5">
      <div className="flex items-start gap-3">
        <span className={`grid h-10 w-12 shrink-0 place-items-center rounded-xl text-[11px] font-bold uppercase ${baoCao ? "bg-nhan text-white" : "bg-nhan-nhat text-nhan"}`}>
          {baoCao ? "BI" : (nhanSoan(t.loai) ?? (t.loai || "tệp"))}
        </span>
        <div className="min-w-0">
          <p className="font-semibold break-words">{tenGon(t.ten)}</p>
          <p className="mt-0.5 text-[12px] text-chu-phu">
            {hienThuMuc && t.thuMuc && <span className="font-semibold text-nhan">{t.thuMuc} · </span>}
            {t.chiaSe && <span className="font-semibold text-nhan">Công khai · </span>}
            {soan && <span className="font-semibold text-cam-dam">{t.loai === "hdoc" ? "Văn bản" : "Bảng tính"} soạn trên Hub · </span>}
            {kichThuoc(t.kichThuoc)} · cập nhật {ngayVN(t.ngay)}
          </p>
        </div>
      </div>
      {t.moTa && !moSua && <p className="mt-3 text-[14px] text-chu-phu">{t.moTa}</p>}
      {moSua && <FormSua t={t} thuMuc={thuMuc} xong={() => setMoSua(false)} />}
      <div className="mt-auto flex flex-wrap gap-2 pt-4 text-[14px] font-semibold">
        {soan ? (
          <>
            <Link href={`/tai-lieu/soan/${t.id}`} className="rounded-md bg-nhan px-4 py-2 text-white hover:bg-nhan-dam">
              {sua ? "Mở và sửa" : "Mở"}
            </Link>
            <a href={`/tai-lieu/soan/${t.id}/xuat?dang=${t.loai === "hdoc" ? "docx" : "xlsx"}`} className="rounded-md bg-nen-noi px-4 py-2">
              Tải {t.loai === "hdoc" ? ".docx" : ".xlsx"}
            </a>
          </>
        ) : baoCao ? (
          <>
            <Link href={`/bao-cao/${t.id}`} className="rounded-md bg-nhan px-4 py-2 text-white hover:bg-nhan-dam">
              Xem
            </Link>
            <a href={`/tep/${t.id}`} target="_blank" rel="noopener" className="rounded-md bg-nen-noi px-4 py-2">
              Tab mới
            </a>
          </>
        ) : (
          <>
            {kieuXem(t.loai) ? (
              <Link href={`/tai-lieu/xem/${t.id}`} className="rounded-md bg-nhan px-4 py-2 text-white hover:bg-nhan-dam">
                Xem
              </Link>
            ) : (
              MO_TRONG_TRINH_DUYET.has(t.loai) && (
                <a href={`/tep/${t.id}`} target="_blank" rel="noopener" className="rounded-md bg-nhan px-4 py-2 text-white hover:bg-nhan-dam">
                  Mở
                </a>
              )
            )}
            <a href={`/tep/${t.id}?tai`} className="rounded-md bg-nen-noi px-4 py-2">
              Tải về
            </a>
          </>
        )}
        <NutChiaSe id={t.id} ma={t.chiaSe} />
      </div>
      {sua && (
        <div className="mt-2 flex gap-1 border-t border-vien pt-2">
          <button type="button" onClick={() => setMoSua(!moSua)} className="rounded-md px-3 py-1.5 text-[13px] font-semibold text-chu-phu hover:bg-nen-noi hover:text-chu">
            {moSua ? "Đóng" : "Chuyển thư mục, sửa mô tả"}
          </button>
          {quanLy && <NutXoa id={t.id} ten={t.ten} />}
        </div>
      )}
    </li>
  );
}

function FormSua({ t, thuMuc, xong }: { t: TepRieng; thuMuc: string[]; xong: () => void }) {
  const router = useRouter();
  const [chon, setChon] = useState(t.thuMuc ?? "");
  const [moTa, setMoTa] = useState(t.moTa ?? "");
  const [dang, setDang] = useState(false);
  return (
    <form
      className="mt-3 space-y-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setDang(true);
        const r = await fetch("/quan-ly/sua", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: t.id, thuMuc: chon, moTa }) });
        setDang(false);
        if (!r.ok) return alert("Chưa lưu được, thử lại sau.");
        xong();
        router.refresh();
      }}
    >
      <select value={chon} onChange={(e) => setChon(e.target.value)} aria-label="Thư mục" className="w-full rounded-xl border border-vien bg-nen px-3 py-2 text-[14px] outline-none focus:border-nhan">
        <option value="">{CHUA_PHAN_LOAI}</option>
        {thuMuc.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
      <input value={moTa} onChange={(e) => setMoTa(e.target.value)} placeholder="Mô tả ngắn" className="w-full rounded-xl border border-vien bg-nen px-3 py-2 text-[14px] outline-none focus:border-nhan" />
      <button disabled={dang} className="rounded-md bg-nhan px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-nhan-dam disabled:opacity-50">
        {dang ? "Đang lưu…" : "Lưu"}
      </button>
    </form>
  );
}
