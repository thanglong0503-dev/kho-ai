// Đăng bài đa kênh: kiểu dữ liệu, giới hạn từng nền tảng và phép tính giờ, dùng chung cho máy chủ và trình duyệt.
export const DS_NEN = ["youtube", "facebook", "instagram", "tiktok"] as const;
export type Nen = (typeof DS_NEN)[number];
// toiDa: số ký tự tối đa của phần mô tả / caption; mo: nơi mở để đăng tay
export const NEN: Record<Nen, { ten: string; ngan: string; toiDa: number; mo: string }> = {
  youtube: { ten: "YouTube Shorts", ngan: "YT", toiDa: 5000, mo: "https://studio.youtube.com" },
  facebook: { ten: "Facebook Reels", ngan: "FB", toiDa: 63206, mo: "https://business.facebook.com/latest/home" },
  instagram: { ten: "Instagram Reels", ngan: "IG", toiDa: 2200, mo: "https://www.instagram.com" },
  tiktok: { ten: "TikTok", ngan: "TT", toiDa: 2200, mo: "https://www.tiktok.com/tiktokstudio/upload" },
};
export const TIEU_DE_TOI_DA = 100;

// thu: 0 là Chủ nhật, 1–6 là Thứ hai tới Thứ bảy
export type KhungGio = { thu: number[]; gio: string };
export type Kenh = { id: string; ten: string; mau: string; moTa: string; khungGio: KhungGio[]; giong: string | null; giongVan: string; chanBai: string };
// Tài khoản mạng xã hội. Mỗi kênh có tối đa một tài khoản trên một nền tảng.
export type TheoDoi = { so: number; luc: number; nguon: "youtube" | "tay" };
export type TaiKhoan = { id: string; nen: Nen; ten: string; link: string | null; kenh: string | null; phuTrach: string | null; tamDung: boolean; ghiChu: string; theoDoi: TheoDoi | null };
// Thành viên là danh sách tên để ghi nhật ký; Hub vẫn đăng nhập bằng tài khoản dùng chung
export type ThanhVien = { id: string; ten: string; viec: string; duyet: boolean };
export const DS_COT = ["moi", "dang-lam", "cho-gop-y", "xong"] as const;
export type Cot = (typeof DS_COT)[number];
export const TEN_COT: Record<Cot, string> = { moi: "Ý tưởng mới", "dang-lam": "Đang làm", "cho-gop-y": "Chờ góp ý", xong: "Xong" };
export type YTuong = { id: string; v: number; ten: string; noiDung: string; kenh: string | null; cot: Cot; tep: string | null; nguoi: string | null; bai: string | null; tao: number; sua: number };

// Giọng đọc ElevenLabs. Mỗi đời model nhận một bộ thông số khác nhau; chỉ liệt kê model đọc được tiếng Việt.
export type ThongSo = "onDinh" | "giongGoc" | "phongCach" | "tocDo";
export const MODEL: Record<string, { ten: string; moTa: string; thongSo: ThongSo[] }> = {
  eleven_v4: { ten: "Eleven v4", moTa: "Mới nhất, sát giọng gốc nhất", thongSo: ["onDinh", "giongGoc"] },
  eleven_v3: { ten: "Eleven v3", moTa: "Model dây chuyền video MAPS đang dùng", thongSo: ["onDinh", "giongGoc"] },
  eleven_flash_v2_5: { ten: "Flash v2.5", moTa: "Nhanh, rẻ hơn, có chỉnh tốc độ", thongSo: ["onDinh", "giongGoc", "phongCach", "tocDo"] },
};
export const THONG_SO: Record<ThongSo, { ten: string; tu: number; den: number; goc: number }> = {
  onDinh: { ten: "Độ ổn định", tu: 0, den: 1, goc: 0.5 },
  giongGoc: { ten: "Độ giống giọng gốc", tu: 0, den: 1, goc: 0.75 },
  phongCach: { ten: "Nhấn phong cách", tu: 0, den: 1, goc: 0 },
  tocDo: { ten: "Tốc độ", tu: 0.7, den: 1.2, goc: 1 },
};
export const QUYEN_GIONG = { "cua-minh": "Giọng của mình", "duoc-phep": "Đã được chủ giọng đồng ý", "thu-vien": "Giọng thư viện ElevenLabs", "chua-ro": "Chưa rõ quyền dùng" } as const;
export type QuyenGiong = keyof typeof QUYEN_GIONG;
export type GiongDoc = { id: string; ten: string; voiceId: string; model: string; quyen: QuyenGiong; ghiChu: string } & Record<ThongSo, number>;
export type PhatAm = { goc: string; doc: string };
export const CHU_DOC_TOI_DA = 3000;
// Thay các từ trong bảng phát âm, một lượt duy nhất, chỉ khớp trọn từ, từ dài xét trước
export function doiPhatAm(chu: string, ds: PhatAm[]) {
  if (!ds.length) return chu;
  const tra = new Map(ds.map((x) => [x.goc.toLocaleLowerCase("vi"), x.doc]));
  const mau = [...tra.keys()].sort((a, b) => b.length - a.length).map((x) => x.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&"));
  return chu.replace(new RegExp(`(?<![\\p{L}\\p{N}])(?:${mau.join("|")})(?![\\p{L}\\p{N}])`, "giu"), (x) => tra.get(x.toLocaleLowerCase("vi")) ?? x);
}

export type SoLieu = { xem: number | null; thich: number | null; binhLuan: number | null; chiaSe: number | null; luc: number; nguon: "youtube" | "tay" };
export const maVideoYoutube = (link: string | null) => link?.match(/^https:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:shorts\/|watch\?(?:[^#]*&)?v=))([\w-]{11})(?![\w-])/)?.[1] ?? null;
// Tài khoản YouTube: link dạng /@tên hoặc /channel/UC…
export const maKenhYoutube = (link: string | null) => {
  const m = link?.match(/^https:\/\/(?:www\.|m\.)?youtube\.com\/(?:(@[^/?#]+)|channel\/(UC[\w-]{22}))/);
  return m ? (m[1] ? { handle: decodeURIComponent(m[1]) } : { id: m[2] }) : null;
};
export type TepDang = { id: string; ten: string; loai: string; kichThuoc: number; ngay: number; kenh: string | null; rong: number | null; cao: number | null; giay: number | null; mau?: LoaiMau | null; ghiChu?: string };
// Kho mẫu: tệp dùng chung nhiều lần (intro, outro, bìa mẫu…). Không vào danh sách video để đăng và không bao giờ bị dọn tự động.
export const LOAI_MAU = { intro: "Intro", outro: "Outro", bia: "Ảnh bìa", "video-mau": "Video mẫu", nen: "Hình nền, khung", logo: "Logo", nhac: "Nhạc, âm thanh", khac: "Khác" } as const;
export type LoaiMau = keyof typeof LOAI_MAU;
export const laLoaiMau = (x: unknown): x is LoaiMau => typeof x === "string" && Object.hasOwn(LOAI_MAU, x);
// noiDung null: dùng nội dung chung; t null: đăng cùng giờ chung
export type Dich = { nen: Nen; noiDung: string | null; t: number | null; dangLuc: number | null; link: string | null; so: SoLieu | null };
export type DongNhatKy = { luc: number; ai: string; viec: string };
export type TrangThai = "nhap" | "cho-duyet" | "can-sua" | "da-duyet";
export type Bai = {
  id: string;
  v: number;
  kenh: string;
  tieuDe: string;
  noiDung: string;
  video: string | null;
  bia: string | null;
  lich: number | null;
  dich: Dich[];
  trangThai: TrangThai;
  gopY: string | null;
  nhatKy: DongNhatKy[];
  maNgoai?: string | null; // mã video bên dây chuyền: gửi lại cùng mã thì thay bản cũ, không tạo bài mới
  tao: number;
  sua: number;
};
export type KhoDang = { kenh: Kenh[]; bai: Bai[]; tep: TepDang[]; taiKhoan: TaiKhoan[]; thanhVien: ThanhVien[]; yTuong: YTuong[]; giong: GiongDoc[]; phatAm: PhatAm[]; kpi: Kpi; tuDon: number | null; dungKhan: LanDung[] };
// Dừng khẩn cấp: mỗi lần dừng một dòng, dòng chưa có moLai là đang dừng
export type LanDung = { luc: number; ai: string; lyDo: string; moLai: { luc: number; ai: string } | null };
// KPI tính theo số video: một video đăng lên nhiều nền tảng vẫn là một. kenh: chỉ tiêu riêng; kênh không ghi thì chia đều phần còn lại.
export type Kpi = { tuNgay: string; mucTieu: number; kenh: Record<string, number> };
// Phần tính sẵn trên máy chủ từ toàn bộ bài (trang chỉ nhận bài gần đây cho nhẹ)
export type TomTat = { daDang: Record<string, number>; gan30: Record<string, number>; anDi: number };

export const DUOI_VIDEO = ["mp4", "mov", "webm"];
export const DUOI_ANH = ["jpg", "jpeg", "png", "webp"];
export const DUOI_TIENG = ["mp3", "wav", "m4a"];
export const laAnh = (t: { loai: string }) => DUOI_ANH.includes(t.loai);
export const laTieng = (t: { loai: string }) => DUOI_TIENG.includes(t.loai);
export const laVideo = (t: { loai: string }) => DUOI_VIDEO.includes(t.loai);

export const gioDich = (b: Bai, d: Dich) => d.t ?? b.lich;
export const chuDich = (b: Pick<Bai, "noiDung">, d: Pick<Dich, "noiDung">) => d.noiDung ?? b.noiDung;
export const daDangHet = (b: Bai) => b.dich.length > 0 && b.dich.every((d) => d.dangLuc);
export const denGio = (b: Bai, d: Dich, bay: number) => b.trangThai === "da-duyet" && !d.dangLuc && gioDich(b, d) != null && gioDich(b, d)! <= bay;

export type TinhTrang = TrangThai | "toi-gio" | "da-dang";
export function tinhTrang(b: Bai, bay: number): TinhTrang {
  if (daDangHet(b)) return "da-dang";
  return b.dich.some((d) => denGio(b, d, bay)) ? "toi-gio" : b.trangThai;
}
export const NHAN: Record<TinhTrang, { ten: string; lop: string }> = {
  nhap: { ten: "Bản nháp", lop: "bg-nen-noi text-chu-phu" },
  "cho-duyet": { ten: "Chờ duyệt", lop: "bg-cam-nen text-cam-dam" },
  "can-sua": { ten: "Cần sửa", lop: "bg-[#fbeaea] text-[#c02f2f]" },
  "da-duyet": { ten: "Đã duyệt", lop: "bg-nhan-nhat text-nhan" },
  "toi-gio": { ten: "Tới giờ đăng", lop: "bg-cam-dam text-white" },
  "da-dang": { ten: "Đã đăng", lop: "bg-[#e8f5ee] text-[#137a42]" },
};

// Những điều phải sửa trước khi gửi duyệt
export function loiBai(b: Pick<Bai, "tieuDe" | "noiDung" | "video" | "lich" | "dich">): string[] {
  const l: string[] = [];
  if (!b.tieuDe.trim()) l.push("Chưa có tiêu đề.");
  if (b.tieuDe.length > TIEU_DE_TOI_DA) l.push(`Tiêu đề dài quá ${TIEU_DE_TOI_DA} ký tự.`);
  if (!b.dich.length) l.push("Chưa chọn nền tảng nào.");
  if (!b.video) l.push("Chưa chọn video.");
  if (b.dich.some((d) => (d.t ?? b.lich) == null)) l.push("Chưa chọn giờ đăng.");
  for (const d of b.dich) {
    const chu = chuDich(b, d);
    if (!chu.trim()) l.push(`${NEN[d.nen].ten}: chưa có nội dung.`);
    if (chu.length > NEN[d.nen].toiDa) l.push(`${NEN[d.nen].ten}: nội dung dài quá ${NEN[d.nen].toiDa.toLocaleString("vi-VN")} ký tự.`);
    if (d.nen === "youtube" && /[<>]/.test(b.tieuDe + chu)) l.push("YouTube không nhận ký tự < và >.");
    if (d.nen === "instagram" && (chu.match(/#[\p{L}\p{N}_]+/gu) ?? []).length > 30) l.push("Instagram chỉ nhận tối đa 30 hashtag.");
  }
  return l;
}
// Lưu ý về video, không chặn
export function luuYVideo(t: TepDang | undefined, nen: Nen[]): string[] {
  const l: string[] = [];
  if (!t) return l;
  if (t.rong && t.cao && t.rong >= t.cao) l.push("Video không phải khổ dọc.");
  if (t.giay && t.giay > 180 && nen.includes("youtube")) l.push("Video dài hơn 3 phút sẽ không thành YouTube Shorts.");
  return l;
}

// Nền tảng chọn sẵn: các tài khoản đang chạy của kênh; kênh chưa gán tài khoản nào thì chọn cả bốn
export const nenCua = (kho: Pick<KhoDang, "taiKhoan">, kenh: string): Nen[] => {
  const co = DS_NEN.filter((n) => kho.taiKhoan.some((t) => t.kenh === kenh && t.nen === n && !t.tamDung));
  return co.length ? co : [...DS_NEN];
};
export const dichMoi = (nen: Nen): Dich => ({ nen, noiDung: null, t: null, dangLuc: null, link: null, so: null });
export const boDau = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/\s+/g, " ").trim();
export const dangDauTien = (b: Bai) => b.dich.reduce<number | null>((m, d) => (d.dangLuc && (m == null || d.dangLuc < m) ? d.dangLuc : m), null);

// ---- Giờ Việt Nam (UTC+7, không đổi giờ mùa) ----
const VN = 7 * 3600;
const hai = (n: number) => String(n).padStart(2, "0");
const lich = (t: number) => new Date((t + VN) * 1000);
export const ngayCua = (t: number) => lich(t).toISOString().slice(0, 10);
export const gioCua = (t: number) => lich(t).toISOString().slice(11, 16);
export const tuNgayGio = (ngay: string, gio: string) => Math.floor(Date.parse(`${ngay}T${gio}:00Z`) / 1000) - VN;
export const congNgay = (ngay: string, n: number) => new Date(Date.parse(`${ngay}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
export const thuCua = (ngay: string) => new Date(`${ngay}T00:00:00Z`).getUTCDay();
export const TEN_THU = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
export const dauTuan = (ngay: string) => congNgay(ngay, -((thuCua(ngay) + 6) % 7));
export const gonNgay = (ngay: string) => `${ngay.slice(8)}/${ngay.slice(5, 7)}`;
export const ngayGioGon = (t: number) => {
  const d = lich(t);
  return `${hai(d.getUTCHours())}:${hai(d.getUTCMinutes())} · ${TEN_THU[d.getUTCDay()]} ${gonNgay(ngayCua(t))}`;
};

export const gioTrongNgay = (k: Kenh, ngay: string) => [...new Set(k.khungGio.filter((x) => x.thu.includes(thuCua(ngay))).map((x) => x.gio))].sort();
export const gioDaCo = (kenh: string, bai: Bai[], tru?: string) => new Set(bai.filter((b) => b.kenh === kenh && b.id !== tru && b.lich != null).map((b) => b.lich!));

// Khung giờ trống gần nhất của kênh; null khi kênh chưa đặt khung giờ hoặc 180 ngày tới đã kín.
// Xếp nhiều bài liền nhau thì truyền cùng một tập ban và thêm giờ vừa lấy vào đó.
export function khungKe(k: Kenh, ban: Set<number>, bay: number): number | null {
  if (!k.khungGio.length) return null;
  for (let i = 0, ngay = ngayCua(bay); i < 180; i++, ngay = congNgay(ngay, 1))
    for (const g of gioTrongNgay(k, ngay)) {
      const t = tuNgayGio(ngay, g);
      if (t > bay && !ban.has(t)) return t;
    }
  return null;
}
export const khungTrong = (k: Kenh, bai: Bai[], bay: number, tru?: string) => khungKe(k, gioDaCo(k.id, bai, tru), bay);

// Lịch khung giờ của kênh trong soNgay ngày tới, kèm bài đang nằm ở từng khung (null là còn trống)
export const lichKhung = (k: Kenh, bai: Bai[], bay: number, soNgay: number) => {
  const theoGio = new Map(bai.filter((b) => b.kenh === k.id && b.lich != null).map((b) => [b.lich!, b]));
  return Array.from({ length: soNgay }, (_, i) => congNgay(ngayCua(bay), i)).map((ngay) => ({
    ngay,
    khung: gioTrongNgay(k, ngay).map((g) => tuNgayGio(ngay, g)).filter((t) => t > bay || theoGio.has(t)).map((t) => ({ t, bai: theoGio.get(t) ?? null })),
  }));
};

// ---- KPI ----
export function tinhKpi(kpi: Kpi, dsKenh: Kenh[], tom: TomTat, bay: number) {
  const nay = ngayCua(bay);
  const den = `${Number(kpi.tuNgay.slice(0, 4)) + 1}${kpi.tuNgay.slice(4)}`;
  const cach = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
  const tong = cach(kpi.tuNgay, den);
  const qua = Math.min(tong, Math.max(0, cach(kpi.tuNgay, nay)));
  const con = tong - qua;
  const rieng = dsKenh.filter((k) => kpi.kenh[k.id] != null);
  const chung = dsKenh.length - rieng.length;
  const conLai = Math.max(0, kpi.mucTieu - rieng.reduce((s, k) => s + kpi.kenh[k.id], 0));
  let le = chung ? conLai % chung : 0;
  const dong = dsKenh.map((k) => {
    const mucTieu = kpi.kenh[k.id] ?? Math.floor(conLai / chung) + (le-- > 0 ? 1 : 0);
    const daDang = tom.daDang[k.id] ?? 0;
    return {
      k,
      mucTieu,
      daDang,
      canToiNay: Math.floor((mucTieu * qua) / tong),
      canMoiTuan: con ? (Math.max(0, mucTieu - daDang) * 7) / con : 0,
      khungMoiTuan: k.khungGio.reduce((s, x) => s + x.thu.length, 0),
    };
  });
  const cong = (f: (d: (typeof dong)[number]) => number) => dong.reduce((s, d) => s + f(d), 0);
  const nhip30 = Object.values(tom.gan30).reduce((s, n) => s + n, 0) / 30;
  const daDang = cong((d) => d.daDang);
  return { dong, den: congNgay(den, -1), con, qua, daDang, chiTieu: cong((d) => d.mucTieu), canToiNay: Math.floor((kpi.mucTieu * qua) / tong), canMoiTuan: con ? (Math.max(0, kpi.mucTieu - daDang) * 7) / con : 0, khungMoiTuan: cong((d) => d.khungMoiTuan), nhipMoiTuan: nhip30 * 7, duBao: Math.round(daDang + nhip30 * con) };
}
