"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useDuocSua } from "@/components/ChiNguoiSua";
import { ThanhChon } from "@/components/ThanhChon";
import { NEN, NHAN, denGio, gioDich, laAnh, laVideo, ngayGioGon, tinhTrang, type Bai, type KhoDang, type TinhTrang, type TomTat } from "@/lib/dang-bai-chung";
import { ChonToi, DauNen, NUT_CHINH, NUT_PHU, Nhan, goi, useToi, type LamViec } from "./chung";
import { CanLam } from "./CanLam";
import { GiongDang } from "./GiongDang";
import { KenhDang } from "./KenhDang";
import { KhoMau } from "./KhoMau";
import { KpiDang } from "./KpiDang";
import { KhoVideo } from "./KhoVideo";
import { LichDang } from "./LichDang";
import { NhapLoat } from "./NhapLoat";
import { SoLieuDang } from "./SoLieuDang";
import { TaiKhoanDang } from "./TaiKhoanDang";
import { ThanhVienDang } from "./ThanhVienDang";
import { YTuongDang } from "./YTuongDang";
import { canhBao, lanDung } from "@/lib/dang-bai-soat";
import { BangDung, NutDung } from "./Soat";
import { TongQuan } from "./TongQuan";
import { SoanBai, baiTrong, type BaiSoan } from "./SoanBai";

const NHOM = [
  { ten: "Nội dung", muc: [["tong-quan", "Tổng quan"], ["lich", "Lịch"], ["can-lam", "Cần làm"], ["bai", "Tất cả bài"], ["y-tuong", "Ý tưởng"]] },
  { ten: "Kho", muc: [["media", "Media"], ["mau", "Kho mẫu"], ["giong", "Giọng"]] },
  { ten: "Theo dõi", muc: [["kpi", "KPI"], ["so-lieu", "Số liệu"]] },
  { ten: "Thiết lập", muc: [["kenh", "Kênh"], ["tai-khoan", "Tài khoản"], ["thanh-vien", "Thành viên"]] },
] as const;
type Tab = (typeof NHOM)[number]["muc"][number][0];
const DS_TAB = NHOM.flatMap((n) => n.muc.map(([ma, ten]) => ({ ma: ma as Tab, ten })));
// Phần đang xem nằm trên địa chỉ (#media): tải lại trang hay bấm Quay lại vẫn đúng chỗ, gửi link cho đồng nghiệp được
const ngheDiaChi = (f: () => void) => {
  const ten = ["hashchange", "popstate", "doi-muc"];
  for (const t of ten) window.addEventListener(t, f);
  return () => {
    for (const t of ten) window.removeEventListener(t, f);
  };
};
const useTab = () => {
  const h = useSyncExternalStore(ngheDiaChi, () => location.hash.slice(1), () => "");
  return DS_TAB.find((x) => x.ma === h)?.ma ?? "tong-quan";
};
const doiTab = (t: Tab) => {
  // Phải qua history.pushState để Next biết địa chỉ mới; gán location.hash thì router.refresh() sẽ kéo về mục cũ
  if (location.hash !== `#${t}`) window.history.pushState(null, "", `#${t}`);
  window.dispatchEvent(new Event("doi-muc"));
};

export function BangDangBai({ kho, tom, bayGio }: { kho: KhoDang; tom: TomTat; bayGio: number }) {
  const router = useRouter();
  const duocSua = useDuocSua();
  const tab = useTab();
  const toi = useToi();
  const [locKenh, setLocKenh] = useState("");
  const [nhap, setNhap] = useState(false);
  const [soan, setSoan] = useState<BaiSoan | null>(null);
  const [bao, setBao] = useState<{ ok: boolean; chu: string } | null>(null);
  // Giờ hiện tại nhích mỗi 20 giây để bài tới giờ tự hiện lên, không cần tải lại
  const [bay, setBay] = useState(bayGio);
  useEffect(() => {
    const h = setInterval(() => setBay(Math.floor(Date.now() / 1000)), 20_000);
    // Mỗi phút lấy lại dữ liệu để thấy bài đồng nghiệp vừa sửa hoặc duyệt
    const l = setInterval(() => document.visibilityState === "visible" && router.refresh(), 60_000);
    return () => {
      clearInterval(h);
      clearInterval(l);
    };
  }, [router]);

  const dung = lanDung(kho);
  useNhacGio(kho, bay, !!dung);

  const lam: LamViec = async (viec, v, xong) => {
    try {
      await goi(viec, v);
      setBao(xong ? { ok: true, chu: xong } : null);
      return true;
    } catch (e) {
      setBao({ ok: false, chu: e instanceof Error ? e.message : "Chưa lưu được." });
      return false;
    } finally {
      router.refresh();
    }
  };

  const lamLoat = async (viec: "duyet" | "gui-duyet" | "xep-lich", ds: Bai[]) => {
    try {
      const r = (await goi("lam-loat", { lam: viec, ds: ds.map((b) => ({ id: b.id, v: b.v })) })).loat!;
      const ten = { duyet: "Đã duyệt", "gui-duyet": "Đã gửi duyệt", "xep-lich": "Đã xếp lịch" }[viec];
      setBao({ ok: !r.vuong.length, chu: `${ten} ${r.xong} bài.${r.vuong.length ? ` Chưa làm được ${r.vuong.length} bài: ${r.vuong.slice(0, 5).join(" ")}${r.vuong.length > 5 ? " …" : ""}` : ""}` });
    } catch (e) {
      setBao({ ok: false, chu: e instanceof Error ? e.message : "Chưa lưu được." });
    } finally {
      router.refresh();
    }
  };

  const bai = locKenh ? kho.bai.filter((b) => b.kenh === locKenh) : kho.bai;
  const soGap = canhBao(kho, bay).filter((x) => x.gap && (!locKenh || x.kenh === locKenh)).length;
  const soCanLam = bai.reduce((s, b) => s + (b.trangThai === "cho-duyet" ? 1 : dung ? 0 : b.dich.filter((d) => denGio(b, d, bay)).length), 0);
  const moBai = (b: Bai) => setSoan(b);
  const moMoi = (lich: number | null = null) => setSoan(baiTrong(kho, locKenh || kho.kenh[0]?.id || "", lich));
  const xong = () => router.refresh();
  const soTab: Partial<Record<Tab, number>> = {
    "tong-quan": soGap || undefined,
    "can-lam": soCanLam,
    bai: bai.length,
    "y-tuong": kho.yTuong.filter((y) => y.cot !== "xong" && (!locKenh || y.kenh === locKenh)).length,
    media: kho.tep.filter((t) => !t.mau).length,
    mau: kho.tep.filter((t) => t.mau).length,
    giong: kho.giong.length,
    kenh: kho.kenh.length,
    "tai-khoan": kho.taiKhoan.length,
    "thanh-vien": kho.thanhVien.length,
  };

  return (
    <div className="lg:grid lg:grid-cols-[176px_minmax(0,1fr)] lg:gap-7">
      <nav aria-label="Phần của mục Đăng bài" className="sticky top-24 hidden self-start lg:block">
        {NHOM.map((n) => (
          <div key={n.ten} className="mb-4">
            <p className="mb-1 px-3 text-[12px] font-semibold text-chu-phu">{n.ten}</p>
            {n.muc.map(([ma, ten]) => (
              <a
                key={ma}
                href={`#${ma}`}
                onClick={(e) => {
                  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                  e.preventDefault();
                  doiTab(ma);
                }}
                aria-current={tab === ma ? "page" : undefined} className={`flex items-center justify-between rounded-lg px-3 py-2 text-[15px] font-semibold ${tab === ma ? "bg-nhan-nhat text-nhan" : "hover:bg-lop"}`}>
                {ten}
                {soTab[ma] != null && <span className={`so text-[13px] ${(ma === "can-lam" && soCanLam) || ma === "tong-quan" ? "rounded-full bg-cam-dam px-1.5 text-white" : "font-medium text-chu-phu"}`}>{soTab[ma]}</span>}
              </a>
            ))}
          </div>
        ))}
        {duocSua && kho.thanhVien.length > 0 && <ChonToi kho={kho} />}
      </nav>
      <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="max-w-full lg:hidden">
          <ThanhChon<Tab> nhan="Phần của mục Đăng bài" chon={tab} doi={doiTab} ds={DS_TAB.map((x) => ({ ...x, so: soTab[x.ma] }))} />
        </div>
        <h2 className="hidden text-xl font-bold lg:block">{DS_TAB.find((x) => x.ma === tab)?.ten}</h2>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {!["kenh", "thanh-vien", "giong"].includes(tab) && (
            <select aria-label="Lọc theo kênh" value={locKenh} onChange={(e) => setLocKenh(e.target.value)} className="h-10 max-w-52 rounded-full bg-lop px-4 text-[14px] font-semibold text-chu-phu">
              <option value="">Tất cả kênh</option>
              {kho.kenh.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.ten}
                </option>
              ))}
            </select>
          )}
          {duocSua && !dung && ["tong-quan", "can-lam"].includes(tab) && <NutDung xong={xong} />}
          <NutNhac />
          {duocSua && kho.kenh.length > 0 && ["lich", "bai", "y-tuong", "kpi"].includes(tab) && (
            <button type="button" onClick={() => setNhap(true)} className={NUT_PHU}>
              Nhập từ Excel
            </button>
          )}
          {duocSua && kho.kenh.length > 0 && (
            <button type="button" onClick={() => moMoi()} className={NUT_CHINH}>
              Soạn bài
            </button>
          )}
        </div>
      </div>

      {duocSua && kho.thanhVien.length > 0 && (
        <div className="mb-4 max-w-60 lg:hidden">
          <ChonToi kho={kho} />
        </div>
      )}
      {duocSua && kho.thanhVien.length > 0 && !kho.thanhVien.some((x) => x.id === toi) && <p className="mb-4 rounded-lg bg-cam-nen px-4 py-3 text-[14px] text-cam-dam">Chọn tên của bạn ở ô Bạn là để nhật ký ghi đúng người soạn, người duyệt.</p>}

      {dung && <BangDung dung={dung} soCho={kho.bai.reduce((s, b) => s + b.dich.filter((d) => denGio(b, d, bay)).length, 0)} duocSua={duocSua} moLai={() => lam("dung-khan", { dung: false }, "Đã mở lại. Xem các bài đã qua giờ ở Cần làm trước khi đăng.")} />}

      <div role="status" aria-live="polite">
        {bao && (
          <p className={`mb-4 flex items-start justify-between gap-3 rounded-lg px-4 py-3 text-[14px] ${bao.ok ? "bg-[#e8f5ee] text-[#137a42]" : "bg-[#fbeaea] text-[#a52727]"}`}>
            {bao.chu}
            <button type="button" onClick={() => setBao(null)} className="shrink-0 font-semibold underline">
              Ẩn
            </button>
          </p>
        )}
      </div>

      {tab === "tong-quan" && <TongQuan kho={kho} tom={tom} bay={bay} locKenh={locKenh} mo={moBai} toi={doiTab} />}
      {tab === "lich" && <LichDang kho={kho} bai={bai} bay={bay} duocSua={duocSua} mo={moBai} moMoi={moMoi} lam={lam} />}
      {tab === "can-lam" && <CanLam dung={!!dung} kho={kho} bai={bai} bay={bay} duocSua={duocSua} mo={moBai} lam={lam} loat={lamLoat} />}
      {tab === "bai" && <TatCaBai kho={kho} bai={bai} bay={bay} anDi={tom.anDi} locKenh={locKenh} duocSua={duocSua} mo={moBai} loat={lamLoat} />}
      {tab === "kpi" && <KpiDang kho={kho} tom={tom} bay={bay} locKenh={locKenh} duocSua={duocSua} xong={xong} mo={moBai} moMoi={(k, t) => setSoan(baiTrong(kho, k, t))} />}
      {tab === "y-tuong" && (
        <YTuongDang
          kho={kho}
          bay={bay}
          locKenh={locKenh}
          duocSua={duocSua}
          lam={lam}
          xong={xong}
          moBai={(id) => {
            const b = kho.bai.find((x) => x.id === id);
            if (b) moBai(b);
          }}
          soanTu={(y) => {
            const tep = kho.tep.find((t) => t.id === y.tep);
            setSoan({ ...baiTrong(kho, y.kenh || locKenh || kho.kenh[0]?.id || "", null), yTuong: y.id, tieuDe: y.ten, noiDung: y.noiDung, video: tep && laVideo(tep) ? tep.id : null, bia: tep && laAnh(tep) ? tep.id : null });
          }}
        />
      )}
      {tab === "mau" && <KhoMau kho={kho} locKenh={locKenh} duocSua={duocSua} lam={lam} xong={xong} />}
      {tab === "media" && <KhoVideo kho={kho} locKenh={locKenh} duocSua={duocSua} lam={lam} xong={xong} />}
      {tab === "giong" && <GiongDang kho={kho} duocSua={duocSua} xong={xong} />}
      {tab === "so-lieu" && <SoLieuDang kho={kho} bai={bai} bay={bay} duocSua={duocSua} xong={xong} />}
      {tab === "kenh" && <KenhDang kho={kho} duocSua={duocSua} lam={lam} xong={xong} />}
      {tab === "tai-khoan" && <TaiKhoanDang kho={kho} locKenh={locKenh} duocSua={duocSua} xong={xong} />}
      {tab === "thanh-vien" && <ThanhVienDang kho={kho} duocSua={duocSua} xong={xong} />}

      {nhap && (
        <NhapLoat
          kho={kho}
          bay={bay}
          locKenh={locKenh}
          dong={() => setNhap(false)}
          xong={(chu) => {
            setNhap(false);
            setBao({ ok: true, chu });
            router.refresh();
          }}
        />
      )}
      {soan && (
        <SoanBai
          key={soan.id ?? "moi"}
          goc={soan}
          kho={kho}
          bay={bay}
          duocSua={duocSua}
          dong={() => setSoan(null)}
          nhanBan={(b) => setSoan({ ...b, id: undefined })}
          xong={(chu) => {
            setSoan(null);
            setBao({ ok: true, chu });
            router.refresh();
          }}
        />
      )}
      </div>
    </div>
  );
}

// Báo của trình duyệt khi có bài tới giờ (chỉ khi trang Đăng bài đang mở)
function useNhacGio(kho: KhoDang, bay: number, dung: boolean) {
  const daBao = useRef<Set<string> | null>(null);
  useEffect(() => {
    const den = kho.bai.flatMap((b) => b.dich.filter((d) => denGio(b, d, bay)).map((d) => ({ khoa: `${b.id}/${d.nen}/${gioDich(b, d)}`, b, d })));
    const cu = daBao.current;
    daBao.current = new Set(den.map((x) => x.khoa));
    // Lần đầu mở trang thì chỉ ghi nhớ, không báo dồn các bài đã trễ
    if (dung || !cu || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    for (const x of den) {
      if (cu.has(x.khoa)) continue;
      try {
        new Notification(`Tới giờ đăng ${NEN[x.d.nen].ten}`, { body: x.b.tieuDe, tag: x.khoa });
      } catch {
        // Điện thoại Android không cho tạo thông báo kiểu này; danh sách Cần làm vẫn hiện
      }
    }
  }, [kho, bay, dung]);
}
function NutNhac() {
  const [quyen, setQuyen] = useState(() => (typeof Notification === "undefined" ? "khong" : Notification.permission));
  if (quyen !== "default") return null;
  return (
    <button type="button" onClick={async () => setQuyen(await Notification.requestPermission())} className={NUT_PHU} title="Trình duyệt báo khi có bài tới giờ, trong lúc trang này đang mở">
      Bật nhắc giờ
    </button>
  );
}

type TatCa = { kho: KhoDang; bai: Bai[]; bay: number; anDi: number; locKenh: string; duocSua: boolean; mo: (b: Bai) => void; loat: (viec: "gui-duyet" | "xep-lich", ds: Bai[]) => Promise<void> };
function TatCaBai({ kho, bai: baiGan, bay, anDi, locKenh, duocSua, mo, loat }: TatCa) {
  const [cu, setCu] = useState<Bai[] | null>(null);
  const [hien, setHien] = useState(100);
  const [chon, setChon] = useState<Set<string>>(new Set());
  const [ban, setBan] = useState(false);
  const coRoi = new Set(baiGan.map((b) => b.id));
  const bai = cu ? [...baiGan, ...cu.filter((b) => !coRoi.has(b.id) && !kho.bai.some((x) => x.id === b.id) && (!locKenh || b.kenh === locKenh))] : baiGan;
  const [loc, setLoc] = useState<TinhTrang | "">("");
  const [tim, setTim] = useState("");
  const tenKenh = new Map(kho.kenh.map((k) => [k.id, k]));
  const ds = bai
    .filter((b) => (!loc || tinhTrang(b, bay) === loc) && `${b.tieuDe} ${b.noiDung}`.toLocaleLowerCase("vi").includes(tim.trim().toLocaleLowerCase("vi")))
    .sort((a, b) => (b.lich ?? Infinity) - (a.lich ?? Infinity) || b.sua - a.sua);
  const chonDuoc = (b: Bai) => duocSua && !b.dich.some((d) => d.dangLuc) && (b.trangThai === "nhap" || b.trangThai === "can-sua" || b.lich == null);
  const daChon = ds.filter((b) => chon.has(b.id) && chonDuoc(b));
  const coTheChon = ds.filter(chonDuoc);
  const chay = async (viec: "gui-duyet" | "xep-lich", l: Bai[]) => {
    setBan(true);
    await loat(viec, l);
    setChon(new Set());
    setBan(false);
  };
  const chuaXep = daChon.filter((b) => b.lich == null);
  const chuaGui = daChon.filter((b) => b.trangThai === "nhap" || b.trangThai === "can-sua");
  return (
    <>
      {coTheChon.length > 0 && (
        <div className="mb-3 flex min-h-10 flex-wrap items-center gap-3">
          <button type="button" onClick={() => setChon(new Set(daChon.length === coTheChon.length ? [] : coTheChon.map((b) => b.id)))} className="text-[14px] font-semibold text-nhan hover:underline">
            {daChon.length === coTheChon.length ? "Bỏ chọn" : `Chọn ${coTheChon.length} bài chưa xong`}
          </button>
          {chuaXep.length > 0 && (
            <button type="button" disabled={ban} onClick={() => void chay("xep-lich", chuaXep)} className={NUT_PHU}>
              Xếp {chuaXep.length} bài vào khung trống
            </button>
          )}
          {chuaGui.length > 0 && (
            <button type="button" disabled={ban} onClick={() => void chay("gui-duyet", chuaGui)} className={NUT_PHU}>
              Gửi duyệt {chuaGui.length} bài
            </button>
          )}
        </div>
      )}
      <div className="mb-3 flex flex-wrap gap-2">
        <input type="search" aria-label="Tìm bài" value={tim} onChange={(e) => setTim(e.target.value)} placeholder="Tìm theo tiêu đề, nội dung…" className="h-10 min-w-0 flex-1 rounded-full bg-lop px-4 outline-none focus:bg-white" />
        <select aria-label="Lọc theo trạng thái" value={loc} onChange={(e) => setLoc(e.target.value as TinhTrang | "")} className="h-10 rounded-full bg-lop px-4 text-[14px] font-semibold text-chu-phu">
          <option value="">Mọi trạng thái</option>
          {Object.entries(NHAN).map(([m, n]) => (
            <option key={m} value={m}>
              {n.ten}
            </option>
          ))}
        </select>
      </div>
      {ds.length ? (
        <ul className="ds-ios rounded-xl bg-the">
          {ds.slice(0, hien).map((b) => (
            <li key={b.id} className="flex items-center">
              {chonDuoc(b) && (
                <input
                  type="checkbox"
                  aria-label={`Chọn ${b.tieuDe}`}
                  checked={chon.has(b.id)}
                  onChange={(e) => {
                    const s = new Set(chon);
                    if (e.target.checked) s.add(b.id);
                    else s.delete(b.id);
                    setChon(s);
                  }}
                  className="ml-4 h-5 w-5 shrink-0"
                />
              )}
              <button type="button" onClick={() => mo(b)} className="flex w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 text-left hover:bg-nen-phu">
                <span className="h-9 w-1 shrink-0 rounded-full" style={{ background: tenKenh.get(b.kenh)?.mau }} />
                <span className="min-w-0 flex-1 basis-52">
                  <span className="block truncate font-semibold">{b.tieuDe}</span>
                  <span className="block truncate text-[13px] text-chu-phu">
                    {tenKenh.get(b.kenh)?.ten} · {b.lich == null ? "Chưa xếp lịch" : ngayGioGon(b.lich)}
                  </span>
                </span>
                <span className="flex gap-1">
                  {b.dich.map((d) => (
                    <DauNen key={d.nen} nen={d.nen} xong={!!d.dangLuc} />
                  ))}
                </span>
                <Nhan bai={b} bay={bay} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-vien-ro p-8 text-center text-chu-phu">{bai.length ? "Không có bài nào khớp bộ lọc." : "Chưa có bài nào. Bấm Soạn bài để bắt đầu."}</p>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {ds.length > hien && (
          <button type="button" onClick={() => setHien(hien + 200)} className={NUT_PHU}>
            Xem thêm {ds.length - hien} bài
          </button>
        )}
        {anDi > 0 && !cu && (
          <button type="button" disabled={ban} onClick={() => goi("het-bai", {}).then((r) => setCu(r.dsBai ?? []), () => setCu(null))} className={NUT_PHU}>
            Xem cả {anDi} bài đăng xong từ lâu
          </button>
        )}
      </div>
    </>
  );
}
