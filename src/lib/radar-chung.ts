// Radar đối thủ: kiểu dữ liệu, danh sách công ty và bộ lọc tin. Tệp này dùng được ở cả máy chủ lẫn trình duyệt.
// Repo công khai nên ở đây chỉ có thông tin ai cũng tra được (tên công ty, mã app trên store).
// Biểu phí, ma trận tính năng, khoảng trống của MAS… nằm trong kho lưu riêng của máy chủ (xem radar.ts).

export type CongTy = { ma: string; ten: string; app: string; ios: string; android: string; web: string };
export const CONG_TY: CongTy[] = [
  { ma: "MAS", ten: "Mirae Asset", app: "MAPS", ios: "6648769690", android: "com.masvn.mts.pro", web: "https://www.masvn.com" },
  { ma: "VPS", ten: "VPS", app: "SmartOne", ios: "1431656423", android: "vn.com.vpbs.smartone", web: "https://www.vps.com.vn" },
  { ma: "SSI", ten: "SSI", app: "iBoard Pro", ios: "6444309036", android: "org.ssi.iBoardSSI.Pro", web: "https://www.ssi.com.vn" },
  { ma: "TCBS", ten: "TCBS", app: "TCInvest", ios: "1037255487", android: "com.fss.tcbs.mobiletrading", web: "https://www.tcbs.com.vn" },
  { ma: "Vietcap", ten: "Vietcap", app: "Vietcap", ios: "6446997591", android: "com.vcsc.vietcap", web: "https://www.vietcap.com.vn" },
  { ma: "HSC", ten: "HSC", app: "HSC ONE", ios: "6476192374", android: "vn.com.hsc.lotus.trading", web: "https://www.hsc.com.vn" },
  { ma: "MBS", ten: "MBS", app: "MBS Mobile", ios: "1547250446", android: "vn.com.mbs.m24np", web: "https://www.mbs.com.vn" },
  { ma: "VNDirect", ten: "VNDirect", app: "DSTOCK", ios: "1478350268", android: "vn.com.vndirect.protrade", web: "https://www.vndirect.com.vn" },
  { ma: "KIS", ten: "KIS Việt Nam", app: "iKIS", ios: "6474399998", android: "com.koreainvestment.vietnam", web: "https://kisvn.vn" },
  { ma: "VPBankS", ten: "VPBankS", app: "NEO Invest", ios: "1629564549", android: "com.chungkhoanvpbank.mobiletrading", web: "https://www.vpbanks.com.vn" },
  { ma: "Pinetree", ten: "Pinetree", app: "AlphaTrading", ios: "1492258153", android: "com.pinetree.alphatrading", web: "https://pinetree.vn" },
  { ma: "DNSE", ten: "DNSE", app: "Entrade X", ios: "1529981425", android: "vn.com.encapital.arrow", web: "https://www.dnse.com.vn" },
];
export const MAS = "MAS";
export const tenCty = (ma: string) => (ma === "NGANH" ? "Toàn ngành" : (CONG_TY.find((c) => c.ma === ma)?.ten ?? ma));

export type BanPhatHanh = { phienBan: string; ngay: string | null; ghiChu: string | null };
export type BanIos = {
  phienBan: string | null;
  ngay: string | null;
  diem: number | null;
  soDanhGia: number | null;
  bieuTuong: string | null;
  anh: string[];
  lichSu: BanPhatHanh[];
};
export type BanAndroid = { phienBan: string | null; ngay: string | null; diem: number | null; soDanhGia: string | null; luotTai: string | null };
export type MocDiem = { ngay: string; diem: number | null; soDanhGia: number | null };
export type AppCty = { ios: BanIos | null; android: BanAndroid | null; moc: MocDiem[] };

export type Phi = { online: number | null; onlineChu: string; margin: number | null; marginChu: string; ngay: string; nguon: string; may?: string };
// may: ngày máy chủ đọc được số từ trang biểu phí (không có là số cập nhật tay)
// o: mỗi công ty một chuỗi, mỗi ký tự một cột: 2 = đã thấy, 1 = một phần, 0 = chưa thấy
export type MaTran = { nhom: string; cot: string[]; o: Record<string, string> };
export type TinTuyen = { cty: string; chucDanh: string; nhom: string; cap: string; noi: string; ngay: string; luong: string; link: string; den?: string | null; dau?: string; dong?: string };
// den: hạn nộp; dau: ngày Radar thấy lần đầu; dong: ngày tin biến mất hoặc hết hạn
export type KhoangTrong = { ten: string; doiThu: string; uuTien: number; goiY: string };
export type LoaiTin = "Tính năng mới" | "Cải tiến" | "Khuyến mại" | "Phí & margin" | "Tin công ty" | "Sửa lỗi";
export const LOAI_TIN: LoaiTin[] = ["Tính năng mới", "Khuyến mại", "Phí & margin", "Tin công ty", "Cải tiến"];
export type Tin = { id: string; cty: string; ngay: string; loai: LoaiTin; tieuDe: string; chiTiet: string[]; nguon: string; link: string | null; soBan: number };

// Lịch tự quét: máy chủ tự chạy, không cần ai mở trang. ky: số ngày giữa hai lượt
export const LICH = [
  { ma: "bao", ten: "Báo tài chính", ky: 1 },
  { ma: "app", ten: "App Store, Google Play", ky: 7 },
  { ma: "tuyen", ten: "Tin tuyển dụng", ky: 7 },
  { ma: "web", ten: "Website công ty", ky: 7 },
  { ma: "phi", ten: "Biểu phí, lãi margin", ky: 14 },
] as const;
export type MaNguon = (typeof LICH)[number]["ma"];
// luc: lần đọc được gần nhất; thu: lần thử gần nhất (giây); moi: số mục mới của lần đó
export type LuotQuet = { luc: number | null; thu: number; moi: number; loi: string[] };

export type DuLieuRadar = {
  lich: Partial<Record<MaNguon, LuotQuet>>;
  // Bài báo và tin website đã lọc; daThay giữ link đã đọc để lượt sau khỏi đọc lại
  bai: { link: string; cty: string; tieuDe: string; ngay: string; nguon: string; loai: LoaiTin }[];
  daThay: string[];
  soBaiDoc: number;
  trangPhi: Record<string, string[]>;
  app: Record<string, AppCty>;
  phi: Record<string, Phi>;
  thiPhan: { ky: string; kyTruoc: string; nguon: string; link: string; o: Record<string, [number, number]> } | null;
  maTran: MaTran[];
  ngayMaTran: string | null;
  tuyen: TinTuyen[];
  ngayTuyen: string | null;
  khoangTrong: KhoangTrong[];
  // Câu tóm tắt tiếng Việt do người viết cho một bản phát hành, khoá "<mã>|<phiên bản>"; không có thì dùng ghi chú gốc
  tomTat: Record<string, { loai: LoaiTin; chu: string }>;
  // Thay đổi phí, lãi margin máy chủ tự ghi lại khi nạp bản mới khác bản cũ
  doiPhi: { ngay: string; cty: string; chu: string; nguon: string; link?: string; chiTiet?: string[] }[];
};
export const radarRong = (): DuLieuRadar => ({
  lich: {},
  bai: [],
  daThay: [],
  soBaiDoc: 0,
  trangPhi: {},
  app: {},
  phi: {},
  thiPhan: null,
  maTran: [],
  ngayMaTran: null,
  tuyen: [],
  ngayTuyen: null,
  khoangTrong: [],
  tomTat: {},
  doiPhi: [],
});

// Câu chung chung ("sửa lỗi", "cải thiện hiệu năng", lời cảm ơn…) không cho biết đối thủ làm gì nên bị lọc bỏ
const CHUNG_CHUNG =
  /\b(bugs?|hot ?fix|performance|stability|stabilize|thank you|thanks)\b|(update|improve) ux|ui\/ux enhancements|fix(ed)? (some|issues)|optimize|sửa lỗi|khắc phục|lỗi nhỏ|hiệu (năng|suất)|cải hiện|phiên bản mới$|^tính năng nổi bật|^cập nhật mới:?$|^tối ưu trải nghiệm:?$|chúng tôi đã tiến hành|trải nghiệm tốt hơn|cảm ơn|^version [\d.]+ of/i;
const KHUYEN_MAI = /khuyến m[ạã]i|đua top|ưu đãi|phần quà|hoàn tiền|thi đua|chương trình|promotion|voucher|đón lộc/i;
const MOI =
  /ra mắt|public tính năng|lần đầu|bổ sung|^thêm|thêm (sản phẩm|mới|tính năng)|mở kết nối|hỗ trợ (liên kết|đặt|lệnh)|introduc|launch|^(added|add|provide|support|integrate|new)\b|chứng chỉ quỹ/i;

const tachCau = (s: string) =>
  s
    .split(/\n+|(?:^|\s)[•–-]\s+|(?<=[.!;])\s+(?=\p{Lu})/u)
    .map((x) =>
      x
        .replace(/^(\d+\.|[•–-])\s*/, "")
        .replace(/\s+/g, " ")
        .replace(/[.;:,\s]+$/, "")
        .trim(),
    )
    .filter((x) => x.length > 4);

export function locGhiChu(ghiChu: string | null): { loai: LoaiTin; cau: string[] } {
  const cau = tachCau(ghiChu ?? "").filter((c) => !CHUNG_CHUNG.test(c));
  if (!cau.length) return { loai: "Sửa lỗi", cau: [] };
  const uuTien = (chon: string[]) => [...chon, ...cau.filter((c) => !chon.includes(c))];
  const moi = cau.filter((c) => MOI.test(c) && !KHUYEN_MAI.test(c));
  const km = cau.filter((c) => KHUYEN_MAI.test(c));
  if (moi.length) return { loai: "Tính năng mới", cau: uuTien(moi) };
  if (km.length) return { loai: "Khuyến mại", cau: uuTien(km) };
  return { loai: "Cải tiến", cau };
}

const trichNgan = (s: string, n: number) => {
  if (s.length <= n) return s;
  const cat = s.lastIndexOf(" ", n);
  return `${s.slice(0, cat > n / 2 ? cat : n)}…`;
};

// Phễu: mọi bản phát hành đọc được → gộp các bản lặp lại cùng một ghi chú → bỏ câu chung chung → tin đáng đọc
export function locTin(d: DuLieuRadar): { tin: Tin[]; daDoc: number; khongLap: number; coNoiDung: number } {
  const tin: Tin[] = [];
  let daDoc = d.soBaiDoc;
  let khongLap = d.bai.length;
  for (const c of CONG_TY) {
    const ls = [...(d.app[c.ma]?.ios?.lichSu ?? [])].sort((a, b) => (a.ngay ?? "").localeCompare(b.ngay ?? ""));
    daDoc += ls.length;
    const daThay = new Map<string, Tin | null>();
    for (const b of ls) {
      const tt = d.tomTat[`${c.ma}|${b.phienBan}`];
      const khoa = (b.ghiChu ?? "").toLowerCase().replace(/version [\d.]+/g, "").replace(/\s+/g, " ").trim().slice(0, 160);
      if (daThay.has(khoa) && !tt) {
        const cu = daThay.get(khoa);
        if (cu) cu.soBan++;
        continue;
      }
      khongLap++;
      const l = locGhiChu(b.ghiChu);
      let t: Tin | null = null;
      if (b.ngay && (tt || l.cau.length))
        t = {
          id: `app-${c.ma}-${b.phienBan}`,
          cty: c.ma,
          ngay: b.ngay,
          loai: tt?.loai ?? l.loai,
          tieuDe: tt?.chu ?? trichNgan(l.cau[0], 120),
          chiTiet: (tt ? l.cau : l.cau.slice(1)).map((x) => trichNgan(x, 220)).slice(0, 8),
          nguon: `App Store · ${c.app} ${b.phienBan}`,
          link: `https://apps.apple.com/vn/app/id${c.ios}`,
          soBan: 1,
        };
      daThay.set(khoa, t);
      if (t) tin.push(t);
    }
  }
  for (const b of d.bai) tin.push({ id: b.link, cty: b.cty, ngay: b.ngay, loai: b.loai, tieuDe: b.tieuDe, chiTiet: [], nguon: b.nguon, link: b.link, soBan: 1 });
  const coNoiDung = tin.length;
  for (const x of d.doiPhi)
    tin.push({ id: `phi-${x.cty}-${x.ngay}-${x.chu}`, cty: x.cty, ngay: x.ngay, loai: "Phí & margin", tieuDe: x.chu, chiTiet: x.chiTiet ?? [], nguon: x.nguon, link: x.link ?? null, soBan: 1 });
  tin.sort((a, b) => b.ngay.localeCompare(a.ngay) || a.cty.localeCompare(b.cty));
  return { tin, daDoc, khongLap, coNoiDung };
}

export const ngayGon = (s: string | null | undefined) => {
  const m = /(\d{4})-(\d{2})-(\d{2})/.exec(s ?? "");
  return m ? `${m[3]}/${m[2]}/${m[1]}` : s || "–";
};
export const so = (x: number | null | undefined, le = 2) => (x == null ? "–" : x.toLocaleString("vi-VN", { maximumFractionDigits: le }));

// ---- Tuyển dụng: xếp chức danh vào phòng ban ----
export const PHONG_BAN = [
  ["Nhân sự, kế toán, hành chính", /nhân sự|tuyển dụng|talent|human res|\bhr|c&b|kế toán|accountant|hành chính|thư ký|trợ lý (chủ tịch|giám đốc|tổng)|lễ tân|mua sắm|cung ứng|procurement|cơ điện/i],
  ["Kinh doanh số & sản phẩm", /kinh doanh số|digital|số hóa|khách hàng số|product|phát triển sản phẩm|\bpo\b|business operation|\b(ux|ui)\b|crm|lifecycle|ekyc|kỹ thuật số|trải nghiệm/i],
  ["Dữ liệu & AI", /\bdata\b|dữ liệu|\bai\b|machine learning|\bda\b|\bds\b|\bbi\b|quant/i],
  ["Công nghệ", /\bit\b|developer|devops|engineer|lập trình|phần mềm|hệ thống|mobile|frontend|backend|java|tester|\bqa\b|\bqc\b|an toàn thông tin|an ninh thông tin|security|mạng|công nghệ|ứng dụng|hạ tầng|business analyst|phân tích nghiệp vụ|\bba\b/i],
  ["Marketing & truyền thông", /marketing|truyền thông|thương hiệu|brand|content|nội dung|growth|thiết kế|design|\bpr\b|martech/i],
  ["Phân tích & đầu tư", /phân tích|nghiên cứu|research|analyst|tự doanh|quản lý quỹ|portfolio|trader|nghiệp vụ quỹ|financial analyst/i],
  ["Ngân hàng đầu tư & trái phiếu", /investment banking|ngân hàng đầu tư|\bib\b|corporate finance|tư vấn tài chính doanh nghiệp|bond|trái phiếu|nguồn vốn|thị trường vốn|capital market|tài sản nợ|\becm\b|\bdcm\b/i],
  ["Rủi ro, pháp chế, kiểm soát", /rủi ro|risk|liên tục kinh doanh|rửa tiền|pháp|legal|compliance|tuân thủ|kiểm soát|kiểm toán|audit/i],
  ["Môi giới & tư vấn khách hàng", /môi giới|broker|tư vấn|chăm sóc|quan hệ khách hàng|wealth|gia sản|sales|kinh doanh|đầu tư|khách hàng|margin|chi nhánh/i],
  ["Vận hành & dịch vụ", /vận hành|operation|dịch vụ|lưu ký|thanh toán|giao dịch|quầy/i],
] as const;
export type PhongBan = (typeof PHONG_BAN)[number][0] | "Khác";
export const phongBan = (chucDanh: string): PhongBan => PHONG_BAN.find(([, re]) => re.test(chucDanh))?.[0] ?? "Khác";
// Nhóm việc liên quan trực tiếp tới mảng kinh doanh số của MAS
export const MANG_SO: PhongBan[] = ["Kinh doanh số & sản phẩm", "Dữ liệu & AI", "Công nghệ", "Marketing & truyền thông"];

// ---- Nền tảng không cho máy đọc tự động: chỉ mở nhanh cho người xem ----
// Địa chỉ lấy từ chân trang website của chính công ty; công ty nào không ghi thì mở trang tìm kiếm
const MXH: Record<string, { linkedin?: string; facebook?: string; youtube?: string }> = {
  SSI: { linkedin: "ssi-securities-corporation", youtube: "channel/UC2WQT8Pr9eFV1PaYiF-VASw" },
  Vietcap: { linkedin: "vietcapital-securities", facebook: "chungkhoanVietcap", youtube: "channel/UCI9dUEG8CdXQi3L8bhx3iKg" },
  HSC: { linkedin: "ho-chi-minh-city-securities-corporation-hsc", facebook: "ctychungkhoanhsc", youtube: "c/HSCChungkhoanTpHCM" },
  MBS: { linkedin: "mbs-jsc", facebook: "CKMBS" },
  KIS: { linkedin: "kis-vietnam-securities-corporation", facebook: "chungkhoankisvn", youtube: "c/chungkhoankisvietnam" },
  VPBankS: { linkedin: "chungkhoanvpbank", facebook: "VPBankS", youtube: "@VPBankS" },
  Pinetree: { facebook: "chungkhoanpinetree", youtube: "c/PinetreeSecurities" },
  DNSE: { facebook: "ChungkhoanDNSE", youtube: "@dnse" },
};
export function moNhanh(ma: string): { ten: string; link: string }[] {
  const m = MXH[ma] ?? {};
  const q = encodeURIComponent(`chứng khoán ${tenCty(ma)}`);
  return [
    { ten: "LinkedIn", link: m.linkedin ? `https://www.linkedin.com/company/${m.linkedin}/posts/` : `https://www.linkedin.com/search/results/companies/?keywords=${q}` },
    { ten: "Việc làm LinkedIn", link: m.linkedin ? `https://www.linkedin.com/company/${m.linkedin}/jobs/` : `https://www.linkedin.com/jobs/search/?keywords=${q}&location=Vietnam` },
    { ten: "Facebook", link: m.facebook ? `https://www.facebook.com/${m.facebook}` : `https://www.facebook.com/search/pages/?q=${q}` },
    { ten: "YouTube", link: m.youtube ? `https://www.youtube.com/${m.youtube}` : `https://www.youtube.com/results?search_query=${q}` },
    { ten: "ITviec", link: `https://itviec.com/it-jobs?query=${q}` },
  ];
}
export type LichHien = { ma: MaNguon; ten: string; ky: number; luc: string | null; sau: string | null; moi: number; loi: string[] };
