// Soát chữ của bài, dò trùng chủ đề và cảnh báo sớm. Hàm thuần, chạy được cả trên máy chủ lẫn trình duyệt.
// Chỉ đọc tiêu đề và phần chữ đi kèm; lời đọc và chữ trong video thì người duyệt vẫn phải xem.
import { DS_NEN, NEN, dangDauTien, denGio, gioDich, lichKhung, ngayCua, ngayGioGon, type Bai, type Kenh, type KhoDang } from "@/lib/dang-bai-chung";

export type RuiRo = { nang: boolean; loi: string; trich: string };

// phuDinh: số từ được phép đứng giữa "không/chưa/tránh…" và cụm này mà vẫn hiểu là câu phủ định ("không phải là khuyến nghị mua")
const CUM: { mau: string; loi: string; phuDinh: number }[] = [
  { mau: "khuyến nghị (?:mua|bán|nắm giữ)", loi: "Khuyến nghị mua bán", phuDinh: 8 },
  { mau: "(?<!có )nên (?:mua|bán|gom|xuống tiền)(?: vào| ra)?|(?:mua|bán|gom|múc|chốt) (?:ngay|gấp|liền)|xuống tiền ngay|điểm mua đẹp|tất tay|all[- ]?in|full margin", loi: "Kêu gọi mua bán", phuDinh: 3 },
  { mau: "(?:cam kết|đảm bảo|bảo đảm|chắc chắn|bao)(?: có| sẽ| mang lại| về)? (?:lợi nhuận|lãi|sinh lời|sinh lãi|thắng|có lời|lời)|chắc chắn(?: sẽ)? tăng", loi: "Hứa hẹn kết quả", phuDinh: 4 },
  { mau: "lãi chắc|không (?:có |bao giờ |hề )?(?:rủi ro|lỗ)|phi rủi ro|(?:nhân đôi|nhân ba|x[235]) tài khoản|làm giàu nhanh|giàu nhanh", loi: "Hứa hẹn kết quả", phuDinh: 6 },
];
const DS_MAU = CUM.map((c) => ({ ...c, re: new RegExp(`(?<![\\p{L}\\p{N}])(?:${c.mau})(?![\\p{L}\\p{N}])`, "giu") }));
const SO_CO_DON_VI = /\d[\d.,]*\s*(?:%|phần trăm|nghìn tỷ|tỷ|triệu|điểm|đồng|usd)(?![\p{L}\p{N}])/iu;
const CO_NGAY = /\d{1,2}[/.-]\d{1,2}|20\d\d|tháng \d|quý (?:\d|i|v)/iu;
const CO_NGUON = /nguồn|theo (?:số liệu|báo cáo|thống kê|công bố|hose|hnx|vsdc|ubcknn|ngân hàng nhà nước|cục thống kê|fed|imf)/iu;
const CO_MIEN_TRU = /không phải (?:là )?(?:lời )?(?:khuyến nghị|khuyên|tư vấn)|không (?:khuyến nghị|tư vấn) (?:mua|đầu tư)|chỉ (?:mang tính|để|nhằm mục đích) (?:tham khảo|giáo dục|cung cấp thông tin)/iu;

// Câu miễn trừ hay liệt kê bằng dấu phẩy ("không phải tư vấn, khuyến nghị mua"); các cụm khác thì dấu phẩy là hết ý phủ định
function biPhuDinh(chu: string, tai: number, soTu: number) {
  const truoc = chu.slice(Math.max(0, tai - 90), tai).split(/[.!?\n;:]/).at(-1)!;
  const cach = soTu >= 8 ? "[\\s,]+" : "\\s+";
  return new RegExp(`(?:^|[^\\p{L}])(?:không|chưa|đừng|chẳng|tránh|chớ)(?:${cach}[\\p{L}\\p{N}]+){0,${soTu}}${cach}$`, "iu").test(truoc);
}

export function soatRuiRo(b: Pick<Bai, "tieuDe" | "noiDung" | "dich">): RuiRo[] {
  const kq: RuiRo[] = [];
  const them = (r: RuiRo) => !kq.some((x) => x.loi === r.loi && x.trich === r.trich) && kq.push(r);
  // Mỗi nơi đăng một bản chữ: bản chung chỉ tính khi còn nơi dùng nó
  const ban = [...new Set([...(b.dich.length && b.dich.every((d) => d.noiDung != null) ? [] : [b.noiDung]), ...b.dich.flatMap((d) => (d.noiDung != null ? [d.noiDung] : []))])].map((x) => x.normalize("NFC"));
  const tieuDe = b.tieuDe.normalize("NFC");
  for (const chu of [tieuDe, ...ban])
    for (const { re, loi, phuDinh } of DS_MAU)
      for (const m of chu.matchAll(re)) if (!biPhuDinh(chu, m.index, phuDinh)) them({ nang: true, loi, trich: m[0] });
  for (const chu of ban) {
    if (!chu.trim()) continue;
    const ca = `${tieuDe}\n${chu}`;
    const so = ca.match(SO_CO_DON_VI)?.[0];
    if (so && !/ví dụ|giả sử|minh h[oọ]/iu.test(ca)) {
      if (!CO_NGUON.test(ca)) them({ nang: false, loi: "Có số liệu nhưng chưa ghi nguồn", trich: so });
      if (!CO_NGAY.test(ca)) them({ nang: false, loi: "Có số liệu nhưng chưa ghi ngày", trich: so });
    }
    if (!CO_MIEN_TRU.test(chu)) them({ nang: false, loi: "Thiếu dòng miễn trừ", trich: "" });
  }
  return kq;
}
export const cauNang = (b: Pick<Bai, "tieuDe" | "noiDung" | "dich">) => soatRuiRo(b).filter((x) => x.nang);

// ---- Trùng chủ đề ----
const TU_BO = new Set("là gì và của cho có không một các những với trong khi thì được bị để từ ở ra vào này đó nào sao thế như về hay hoặc bạn mình ta người phần tập số bài video shorts maps mas hiểu nhanh giây phút".split(" "));
const tuCua = (s: string) => new Set((s.normalize("NFC").toLocaleLowerCase("vi").match(/[\p{L}\p{N}]+/gu) ?? []).filter((x) => !TU_BO.has(x) && !/^\d+$/.test(x)));
// Tiêu đề có ngày (bản tin hằng ngày) thì lặp lại là bình thường
const theoNgay = (s: string) => /\d{1,2}[/.-]\d{1,2}|hôm nay|sáng nay|tuần này/iu.test(s.normalize("NFC"));
export type Trung = { la: "bai" | "y-tuong"; id: string; ten: string; kenh: string | null; khi: string };
export function timTrung(ten: string, kho: Pick<KhoDang, "bai" | "yTuong">, bay: number, bo: { bai?: string; yTuong?: string } = {}): Trung[] {
  const a = tuCua(ten);
  if (a.size < 2 || theoNgay(ten)) return [];
  const giong = (khac: string) => {
    if (theoNgay(khac)) return 0;
    const b = tuCua(khac);
    let chung = 0;
    for (const x of a) if (b.has(x)) chung++;
    return chung < 2 ? 0 : (2 * chung) / (a.size + b.size);
  };
  const kq: (Trung & { d: number })[] = [];
  for (const b of kho.bai) {
    if (b.id === bo.bai) continue;
    const dang = dangDauTien(b);
    if (dang != null && dang < bay - 60 * 86400) continue;
    const d = giong(b.tieuDe);
    if (d >= 0.7) kq.push({ la: "bai", id: b.id, ten: b.tieuDe, kenh: b.kenh, khi: dang != null ? `đã đăng ${ngayGioGon(dang)}` : b.lich != null ? `hẹn ${ngayGioGon(b.lich)}` : "chưa xếp lịch", d });
  }
  for (const y of kho.yTuong) {
    // Ý tưởng đã thành bài thì tính ở bài
    if (y.id === bo.yTuong || y.bai || y.cot === "xong") continue;
    const d = giong(y.ten);
    if (d >= 0.7) kq.push({ la: "y-tuong", id: y.id, ten: y.ten, kenh: y.kenh, khi: "đang là ý tưởng", d });
  }
  return kq.sort((x, y) => y.d - x.d).slice(0, 5);
}

// ---- Dừng khẩn cấp ----
export const lanDung = (kho: Pick<KhoDang, "dungKhan">) => kho.dungKhan.find((x) => !x.moLai) ?? null;

// ---- Cảnh báo sớm ----
export type CanhBao = { gap: boolean; chu: string; bai?: string; muc: "can-lam" | "kpi" | "kenh" | "tai-khoan"; kenh: string };
const GIO = 3600;
const guiLuc = (b: Bai) => b.nhatKy.findLast((x) => /gửi duyệt|chờ duyệt/i.test(x.viec))?.luc ?? b.sua;
export function canhBao(kho: KhoDang, bay: number): CanhBao[] {
  const kq: CanhBao[] = [];
  const dung = !!lanDung(kho);
  for (const b of kho.bai) {
    const dau = b.dich.reduce<number | null>((m, d) => (!d.dangLuc && gioDich(b, d) != null && (m == null || gioDich(b, d)! < m) ? gioDich(b, d) : m), null);
    if (b.trangThai === "da-duyet") {
      const tre = dung ? [] : b.dich.filter((d) => denGio(b, d, bay) && bay - gioDich(b, d)! >= 2 * GIO);
      if (tre.length) kq.push({ gap: true, chu: `"${b.tieuDe}" quá giờ đăng ${khoang(bay - Math.min(...tre.map((d) => gioDich(b, d)!)))} (${tre.map((d) => NEN[d.nen].ten.split(" ")[0]).join(", ")}).`, bai: b.id, muc: "can-lam", kenh: b.kenh });
      continue;
    }
    const cho = b.trangThai === "cho-duyet";
    if (dau != null && dau <= bay + 24 * GIO) {
      // Nháp có giờ đã qua từ lâu coi như bỏ dở, không nhắc mãi
      if (cho || dau > bay - 48 * GIO) kq.push({ gap: true, chu: `"${b.tieuDe}" ${dau <= bay ? "đã quá giờ đăng" : `đăng sau ${khoang(dau - bay)} nữa`} mà ${cho ? "chưa được duyệt" : b.trangThai === "can-sua" ? "còn góp ý chưa sửa" : "vẫn là bản nháp"}.`, bai: b.id, muc: "can-lam", kenh: b.kenh });
    } else if (cho && bay - guiLuc(b) >= 24 * GIO) kq.push({ gap: false, chu: `"${b.tieuDe}" chờ duyệt ${khoang(bay - guiLuc(b))}.`, bai: b.id, muc: "can-lam", kenh: b.kenh });
  }
  for (const k of kho.kenh) {
    if (!k.khungGio.length) kq.push({ gap: false, chu: `${k.ten} chưa đặt khung giờ đăng.`, muc: "kenh", kenh: k.id });
    else {
      const trong = khungSapToi(k, kho.bai, bay).filter((x) => !x.bai);
      if (trong.length) kq.push({ gap: trong[0].t <= bay + 24 * GIO, chu: `${k.ten} thiếu ${trong.length} video trong 3 ngày tới, sớm nhất ${ngayGioGon(trong[0].t)}.`, muc: "kpi", kenh: k.id });
    }
    const nghi = kho.taiKhoan.filter((t) => t.kenh === k.id && t.tamDung);
    if (nghi.length) kq.push({ gap: false, chu: `${k.ten} có tài khoản đang tạm dừng: ${nghi.map((t) => `${t.ten} (${NEN[t.nen].ten.split(" ")[0]})`).join(", ")}.`, muc: "tai-khoan", kenh: k.id });
  }
  return kq.sort((a, b) => Number(b.gap) - Number(a.gap));
}
const khoang = (giay: number) => (giay < GIO ? `${Math.max(1, Math.round(giay / 60))} phút` : giay < 48 * GIO ? `${Math.round(giay / GIO)} giờ` : `${Math.round(giay / 86400)} ngày`);
export const khungSapToi = (k: Kenh, bai: Bai[], bay: number) => lichKhung(k, bai, bay, 4).flatMap((n) => n.khung).filter((x) => x.t > bay && x.t <= bay + 72 * GIO);

// ---- Tổng quan từng kênh ----
export function tongQuanKenh(kho: KhoDang, bay: number) {
  const dau = bay - 30 * 86400;
  return kho.kenh.map((k) => {
    const tk = kho.taiKhoan.filter((t) => t.kenh === k.id);
    const bai = kho.bai.filter((b) => b.kenh === k.id);
    const noi30 = bai.flatMap((b) => b.dich.filter((d) => d.dangLuc && d.dangLuc >= dau));
    const coXem = noi30.filter((d) => d.so?.xem != null);
    const theoDoi = tk.filter((t) => t.theoDoi);
    const khung = khungSapToi(k, bai, bay);
    const ke = bai.filter((b) => b.lich != null && b.lich > bay && !dangDauTien(b)).sort((a, b) => a.lich! - b.lich!);
    return {
      k,
      nen: DS_NEN.map((nen) => ({ nen, tk: tk.find((t) => t.nen === nen) ?? null })),
      // null: chưa có số nào, khác với bằng 0
      theoDoi: theoDoi.length ? theoDoi.reduce((s, t) => s + t.theoDoi!.so, 0) : null,
      xem30: coXem.length ? coXem.reduce((s, d) => s + d.so!.xem!, 0) : null,
      thieuSo: noi30.length - coXem.length,
      khung: khung.length,
      khungCo: khung.filter((x) => x.bai).length,
      ke: ke[0] ?? null,
      duToi: ke.length ? ngayCua(ke.at(-1)!.lich!) : null,
    };
  });
}
