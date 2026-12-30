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
export type TepDang = { id: string; ten: string; loai: string; kichThuoc: number; ngay: number; kenh: string | null; rong: number | null; cao: number | null; giay: number | null };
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
  tao: number;
  sua: number;
};
export type KhoDang = { kenh: Kenh[]; bai: Bai[]; tep: TepDang[]; taiKhoan: TaiKhoan[]; thanhVien: ThanhVien[]; yTuong: YTuong[]; giong: GiongDoc[]; phatAm: PhatAm[] };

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

// Khung giờ trống gần nhất của kênh; null khi kênh chưa đặt khung giờ hoặc 60 ngày tới đã kín
export function khungTrong(k: Kenh, bai: Bai[], bay: number, tru?: string): number | null {
  const ban = new Set(bai.filter((b) => b.kenh === k.id && b.id !== tru).map((b) => b.lich));
  for (let i = 0, ngay = ngayCua(bay); i < 60; i++, ngay = congNgay(ngay, 1)) {
    const gio = k.khungGio.filter((x) => x.thu.includes(thuCua(ngay))).map((x) => x.gio).sort();
    for (const g of gio) {
      const t = tuNgayGio(ngay, g);
      if (t > bay && !ban.has(t)) return t;
    }
  }
  return null;
}
