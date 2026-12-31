"use client";
import { NutTaoMoi } from "@/components/NutTaoMoi";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Muc, TepRieng } from "@/lib/kho-rieng";
import { CHUA_PHAN_LOAI, kichThuoc, khongDau, kieuXem, laTepSoan, MO_TRONG_TRINH_DUYET, nhanSoan, ngayVN, tenGon } from "@/lib/hien-tep";
import { useDuocSua } from "@/components/ChiNguoiSua";
import { taiLen } from "@/lib/tai-len";
import { CAC_LOAI, CO, hopLoc, KHONG_LOC, loaiCua, LUC, NGUON, SAP, type KieuSap, type Loc } from "@/lib/loc-tep";
import { ThanhChon } from "@/components/ThanhChon";
import { NutChiaSe } from "@/components/NutChiaSe";
import { NutXoa } from "@/app/quan-ly/NutXoa";
import { baoLoi, baoXong, hoiChu, hoiXacNhan } from "@/lib/bao";

// Kho tệp xem theo thư mục, bố cục giống trang Kho repo: cột thư mục bên trái, nội dung bên phải.
// Tài khoản quyền sửa tạo / đổi tên / xoá thư mục, tải tệp thẳng vào thư mục đang xem và chuyển tệp sang thư mục khác.
// quanLy: hiện thêm nút xoá tệp (chỉ ở trang Quản lý). Mọi route trên máy chủ vẫn tự kiểm tra quyền.
type Props = { ds: TepRieng[]; muc: Muc; thuMuc: string[]; quanLy?: boolean; trong?: React.ReactNode };

const TAT_CA = "";

async function goiThuMuc(muc: Muc, hanhDong: "tao" | "doi-ten" | "xoa", ten: string, tenMoi?: string) {
  const r = await fetch("/quan-ly/thu-muc", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ muc, hanhDong, ten, tenMoi }) });
  const kq = (await r.json().catch(() => ({}))) as { loi?: string };
  if (!r.ok) baoLoi(kq.loi ?? "Chưa làm được, thử lại sau.");
  return r.ok;
}

async function goiNhieu(body: { viec: "chuyen" | "xoa"; ids: string[]; thuMuc?: string | null }) {
  const r = await fetch("/quan-ly/nhieu-tep", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  const kq = (await r?.json().catch(() => ({}))) as { so?: number; loi?: string } | undefined;
  if (r?.ok) return kq?.so ?? 0;
  baoLoi(kq?.loi ?? "Chưa làm được, kiểm tra mạng rồi thử lại.");
  return 0;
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
  const dangHien = xemThuMuc ? loc.filter((t) => !t.thuMuc) : loc;

  // ---- Chọn nhiều tệp ----
  const [chonNhieu, setChonNhieu] = useState(false);
  const [daTich, setDaTich] = useState<ReadonlySet<string>>(new Set());
  const [ban, setBan] = useState(false);
  // Chỉ tính tệp đang nhìn thấy: tệp bị bộ lọc hay thư mục khác che đi thì không bao giờ bị chuyển hoặc xoá theo
  const tepChon = chonNhieu ? dangHien.filter((t) => daTich.has(t.id)) : [];
  const tich = (id: string) => {
    const s = new Set(daTich);
    if (!s.delete(id)) s.add(id);
    setDaTich(s);
  };
  const thoiChon = () => {
    setChonNhieu(false);
    setDaTich(new Set());
  };
  async function chuyenDi(den: string | null) {
    const ds = tepChon.filter((t) => (t.thuMuc ?? null) !== den);
    if (!ds.length) return baoLoi("Các tệp đã chọn đang ở sẵn thư mục này.");
    setBan(true);
    const so = await goiNhieu({ viec: "chuyen", ids: ds.map((t) => t.id), thuMuc: den });
    setBan(false);
    if (!so) return;
    thoiChon();
    router.refresh();
    baoXong(`Đã chuyển ${so} tệp vào "${den ?? CHUA_PHAN_LOAI}".`, {
      ten: "Hoàn tác",
      lam: async () => {
        // Trả từng nhóm về đúng thư mục cũ
        const cu = new Map<string | null, string[]>();
        for (const t of ds) cu.set(t.thuMuc ?? null, [...(cu.get(t.thuMuc ?? null) ?? []), t.id]);
        let tra = 0;
        for (const [thuMucCu, ids] of cu) tra += await goiNhieu({ viec: "chuyen", ids, thuMuc: thuMucCu });
        if (tra) baoXong(`Đã trả ${tra} tệp về chỗ cũ.`);
        router.refresh();
      },
    });
  }
  async function xoaDi() {
    const chiaSe = tepChon.filter((t) => t.chiaSe).length;
    const dongY = await hoiXacNhan({
      tieuDe: `Xoá ${tepChon.length} tệp đã chọn?`,
      chiTiet: `Tệp mất hẳn khỏi kho, không khôi phục được.${chiaSe ? ` ${chiaSe} tệp đang chia sẻ công khai, link đã gửi sẽ không mở được nữa.` : ""}`,
      ds: tepChon.map((t) => tenGon(t.ten) + (laTepSoan(t.loai) ? "" : `.${t.loai}`)),
      nut: `Xoá ${tepChon.length} tệp`,
      nguyHiem: true,
    });
    if (!dongY) return;
    setBan(true);
    const so = await goiNhieu({ viec: "xoa", ids: tepChon.map((t) => t.id) });
    setBan(false);
    if (!so) return;
    thoiChon();
    router.refresh();
    baoXong(`Đã xoá ${so} tệp.`);
  }

  // ---- Tải lên: bấm nút hoặc kéo thả ----
  // Phần trăm đang tải lên; null là không tải gì
  const [dangTai, setDangTai] = useState<number | null>(null);
  async function guiLen(tep: File[], vao: string | null) {
    if (!tep.length || dangTai !== null) return;
    if (muc === "bao-cao" && tep.some((t) => !/\.html?$/i.test(t.name))) return baoLoi("Mục Báo cáo chỉ nhận tệp .html. Tệp khác hãy đưa vào Tài liệu hoặc Data.");
    // Máy chủ coi trùng tên trong cùng mục là thay bản mới, nên hỏi trước để không mất bản cũ ngoài ý muốn
    const trung = tep.filter((t) => ds.some((x) => x.ten === t.name));
    if (
      trung.length &&
      !(await hoiXacNhan({
        tieuDe: `Thay ${trung.length} tệp đã có bằng bản mới?`,
        chiTiet: "Kho đã có tệp trùng tên. Bản cũ sẽ mất hẳn, link chia sẻ (nếu có) mở ra bản mới.",
        ds: trung.map((t) => t.name),
        nut: "Thay bản mới",
        nguyHiem: true,
      }))
    )
      return;
    try {
      const so = await taiLen(tep, { muc, moTa: "", thuMuc: vao ?? "" }, setDangTai);
      baoXong(`Đã tải ${so} tệp lên${vao ? ` "${vao}"` : ""}.`);
    } catch (e) {
      baoLoi(e instanceof Error ? e.message : "Tải lên chưa được, thử lại sau.");
    } finally {
      setDangTai(null);
      router.refresh();
    }
  }
  // undefined: không kéo gì; null: thả vào kho, chưa phân loại; chữ: thư mục sẽ nhận tệp
  const [thaVao, setThaVao] = useState<string | null | undefined>(undefined);
  const coTep = (e: React.DragEvent) => sua && e.dataTransfer.types.includes("Files");
  // Kéo tệp vào thẻ thư mục nào thì vào thư mục đó, còn lại vào thư mục đang mở
  const noiTha = (e: React.DragEvent) => (e.target as Element).closest<HTMLElement>("[data-thu-muc]")?.dataset.thuMuc ?? (chon && chon !== CHUA_PHAN_LOAI ? chon : null);
  // Lỡ thả tệp ra ngoài khung thì trình duyệt không được bỏ trang Hub để mở tệp đó
  useEffect(() => {
    if (!sua) return;
    const chan = (e: DragEvent) => e.dataTransfer?.types.includes("Files") && e.preventDefault();
    addEventListener("dragover", chan);
    addEventListener("drop", chan);
    return () => {
      removeEventListener("dragover", chan);
      removeEventListener("drop", chan);
    };
  }, [sua]);
  const rongHet = !ds.length && !thuMuc.length;
  const trongThuMuc = chon !== TAT_CA && chon !== CHUA_PHAN_LOAI;

  async function taoMoi() {
    const ten = await hoiChu({ tieuDe: "Thư mục mới", nut: "Tạo thư mục", o: { nhan: "Tên thư mục", giaTri: "", goiY: "Ví dụ: Báo cáo Quý", batBuoc: true } });
    if (!ten?.trim()) return;
    if (await goiThuMuc(muc, "tao", ten.trim())) {
      router.refresh();
      chonThuMuc(ten.trim().replace(/\s+/g, " ").slice(0, 60));
    }
  }
  async function doiTen() {
    const moi = await hoiChu({ tieuDe: `Đổi tên thư mục "${chon}"`, nut: "Đổi tên", o: { nhan: "Tên mới", giaTri: chon, batBuoc: true } });
    if (!moi?.trim() || moi.trim() === chon) return;
    if (await goiThuMuc(muc, "doi-ten", chon, moi.trim())) {
      router.refresh();
      chonThuMuc(moi.trim().replace(/\s+/g, " ").slice(0, 60));
    }
  }
  async function xoa() {
    const so = dem.get(chon) ?? 0;
    if (!(await hoiXacNhan({ tieuDe: `Xoá thư mục "${chon}"?`, chiTiet: so ? `${so} tệp bên trong không bị xoá, sẽ chuyển về "${CHUA_PHAN_LOAI}".` : "Thư mục đang trống.", nut: "Xoá thư mục", nguyHiem: true }))) return;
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

      <div
        className="relative min-w-0"
        onDragOver={(e) => {
          if (!coTep(e)) return;
          e.preventDefault();
          const vao = noiTha(e);
          if (vao !== thaVao) setThaVao(vao);
        }}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setThaVao(undefined)}
        onDrop={(e) => {
          if (!coTep(e)) return;
          e.preventDefault();
          setThaVao(undefined);
          if (dangTai !== null) return baoLoi("Đang tải lên tệp khác, đợi xong rồi thả tiếp.");
          if ([...e.dataTransfer.items].some((x) => x.webkitGetAsEntry?.()?.isDirectory)) return baoLoi("Chưa nhận được cả thư mục. Hãy mở thư mục rồi kéo các tệp bên trong vào.");
          void guiLen([...e.dataTransfer.files], noiTha(e));
        }}
      >
        {thaVao !== undefined && (
          <>
            <div aria-hidden className="pointer-events-none absolute -inset-2 z-20 rounded-xl border-2 border-dashed border-nhan bg-nhan/5" />
            <p className="pointer-events-none fixed bottom-24 left-1/2 z-40 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full bg-nhan px-5 py-2.5 text-[14px] font-semibold text-white md:bottom-8">
              Thả để tải vào {thaVao ? `"${thaVao}"` : muc === "tai-lieu" ? "Tài liệu, chưa phân loại" : "kho, chưa phân loại"}
            </p>
          </>
        )}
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
          {sua && (
            <div className="flex flex-wrap gap-1.5 text-[13px] font-semibold">
              {dangHien.length > 0 && (
                <button type="button" aria-pressed={chonNhieu} onClick={() => (chonNhieu ? thoiChon() : setChonNhieu(true))} className={`rounded-md px-3 py-1.5 ${chonNhieu ? "bg-nhan-nhat text-nhan" : "text-chu-phu hover:bg-nen-noi hover:text-chu"}`}>
                  {chonNhieu ? "Thôi chọn" : "Chọn nhiều"}
                </button>
              )}
              {muc === "tai-lieu" && <NutTaoMoi thuMuc={trongThuMuc ? chon : null} />}
              <NutTaiVao muc={muc} thuMuc={trongThuMuc ? chon : null} dang={dangTai} gui={guiLen} />
              {/* Đang chọn tệp thì cất nút xoá thư mục đi, tránh nhầm với nút xoá tệp */}
              {trongThuMuc && !chonNhieu && (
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
                      <button type="button" data-thu-muc={x} onClick={() => chonThuMuc(x)} className={`flex w-full items-center gap-3 rounded-xl p-4 text-left hover:bg-nhan-nhat ${thaVao === x ? "bg-nhan-nhat outline-2 outline-nhan" : "bg-the"}`}>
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
                <LuoiTep ds={dangHien} muc={muc} thuMuc={thuMuc} sua={sua} quanLy={quanLy} hienThuMuc={false} tich={chonNhieu ? tich : null} daTich={daTich} />
              </>
            )}
          </>
        ) : loc.length ? (
          <div className="mt-4">
            <LuoiTep ds={loc} muc={muc} thuMuc={thuMuc} sua={sua} quanLy={quanLy} hienThuMuc={!chon} tich={chonNhieu ? tich : null} daTich={daTich} />
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-vien p-8 text-chu-phu">
            {dangTim || dangLoc ? "Không có tệp nào khớp. Thử bỏ bớt bộ lọc, đổi từ khoá hoặc chọn “Tất cả”." : sua ? "Thư mục đang trống. Kéo tệp thả vào đây, hoặc bấm “Tải tệp vào đây”." : "Thư mục đang trống."}
          </div>
        )}
        {/* Thanh việc cho các tệp đã tích; chừa chỗ để không che hàng tệp cuối */}
        {chonNhieu && dangHien.length > 0 && (
          <>
            <div aria-hidden className="h-24" />
            <div role="toolbar" aria-label="Việc với các tệp đã chọn" className="bang-noi truot-len fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 mx-auto flex w-fit max-w-[calc(100vw-1.5rem)] flex-wrap items-center justify-center gap-2 p-2.5 text-[14px] md:bottom-6">
              <span aria-live="polite" className="px-2 font-semibold">
                {tepChon.length ? `Đã chọn ${tepChon.length} tệp · ${kichThuoc(tepChon.reduce((s, t) => s + t.kichThuoc, 0))}` : "Bấm vào tệp để chọn"}
              </span>
              <button type="button" onClick={() => setDaTich(tepChon.length === dangHien.length ? new Set() : new Set(dangHien.map((t) => t.id)))} className="h-9 rounded-full bg-lop px-3.5 font-semibold hover:bg-lop-dam">
                {tepChon.length === dangHien.length ? "Bỏ chọn hết" : `Chọn cả ${dangHien.length}`}
              </button>
              <select
                value=""
                disabled={!tepChon.length || ban}
                onChange={(e) => void chuyenDi(e.target.value === CHUA_PHAN_LOAI ? null : e.target.value)}
                aria-label="Chuyển các tệp đã chọn tới thư mục"
                className="h-9 max-w-44 rounded-full bg-nhan px-3.5 font-semibold text-white disabled:opacity-40 [&>option]:bg-white [&>option]:text-chu"
              >
                <option value="" disabled>
                  Chuyển tới…
                </option>
                {[...thuMuc, CHUA_PHAN_LOAI].map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
              <button type="button" disabled={!tepChon.length || ban} onClick={xoaDi} className="h-9 rounded-full bg-lop px-3.5 font-semibold text-[#c02f2f] hover:bg-lop-dam disabled:opacity-40">
                Xoá
              </button>
            </div>
          </>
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
function NutTaiVao({ muc, thuMuc, dang, gui }: { muc: Muc; thuMuc: string | null; dang: number | null; gui: (tep: File[], vao: string | null) => Promise<void> }) {
  const o = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={o} type="file" multiple accept={muc === "bao-cao" ? ".html,.htm" : undefined} className="hidden" onChange={async (e) => {
          await gui(Array.from(e.target.files ?? []), thuMuc);
          if (o.current) o.current.value = "";
        }}
      />
      <button type="button" disabled={dang !== null} onClick={() => o.current?.click()} className="rounded-md bg-nhan px-3.5 py-1.5 text-white hover:bg-nhan-dam disabled:opacity-50">
        {dang !== null ? `Đang tải lên ${dang}%` : thuMuc ? "Tải tệp vào đây" : "Tải tệp lên"}
      </button>
    </>
  );
}

// tich: khác null là đang chọn nhiều, bấm vào thẻ để tích hoặc bỏ tích
function LuoiTep({ tich, daTich, ...p }: { ds: TepRieng[]; muc: Muc; thuMuc: string[]; sua: boolean; quanLy: boolean; hienThuMuc: boolean; tich: ((id: string) => void) | null; daTich: ReadonlySet<string> }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {p.ds.map((t) => (
        <TheTep key={t.id} t={t} {...p} tich={tich} co={daTich.has(t.id)} />
      ))}
    </ul>
  );
}

function TheTep({ t, muc, thuMuc, sua, quanLy, hienThuMuc, tich, co }: { t: TepRieng; muc: Muc; thuMuc: string[]; sua: boolean; quanLy: boolean; hienThuMuc: boolean; tich: ((id: string) => void) | null; co: boolean }) {
  const [moSua, setMoSua] = useState(false);
  const baoCao = muc === "bao-cao";
  const soan = laTepSoan(t.loai);
  return (
    <li className={`relative flex min-w-0 flex-col rounded-xl p-5 ${tich && co ? "bg-nhan-nhat outline-2 outline-nhan" : "bg-the"} ${tich ? "hover:bg-nhan-nhat" : ""}`}>
      {/* Nhãn phủ kín thẻ nên bấm chỗ nào cũng tích được; các nút của thẻ tạm ẩn */}
      {tich && (
        <label className="absolute inset-0 z-10 cursor-pointer rounded-xl">
          <input type="checkbox" checked={co} onChange={() => tich(t.id)} aria-label={`Chọn ${tenGon(t.ten)}`} className="absolute top-4 right-4 h-5 w-5 accent-nhan" />
        </label>
      )}
      <div className={`flex items-start gap-3 ${tich ? "pr-7" : ""}`}>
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
      {t.moTa && (!moSua || tich) && <p className="mt-3 text-[14px] text-chu-phu">{t.moTa}</p>}
      {moSua && !tich && <FormSua t={t} thuMuc={thuMuc} xong={() => setMoSua(false)} />}
      <div className={`mt-auto flex flex-wrap gap-2 pt-4 text-[14px] font-semibold ${tich ? "hidden" : ""}`}>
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
      {sua && !tich && (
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
        if (!r.ok) return baoLoi("Chưa lưu được, thử lại sau.");
        baoXong("Đã lưu.");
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
