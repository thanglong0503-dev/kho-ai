// Đọc tin cho Radar từ nguồn công khai: báo (RSS), website công ty, trang biểu phí và tin tuyển dụng.
// Nguyên tắc: nói rõ mình là ai, đọc thưa, theo robots.txt. Trang nào chặn máy đọc thì KHÔNG đọc:
// website VNDirect và TCBS (trả 403), LinkedIn, Facebook, YouTube, ITviec, TopCV, JobsGO.
import { boThe, giaiMa, layThe } from "@/lib/doc-html";
import type { LoaiTin, TinTuyen } from "@/lib/radar-chung";

const UA = "DigitalHub-Radar/1.0 (doc trang cong khai, moi ngay hoac moi tuan mot lan)";
const nghi = (ms: number) => new Promise((r) => setTimeout(r, ms));
export async function taiTrang(url: string): Promise<string> {
  const r = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "vi" }, signal: AbortSignal.timeout(30_000), cache: "no-store" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}
// Hai luồng, nghỉ giữa các lượt để không làm phiền máy chủ của người ta
async function tungCai<T>(ds: T[], viec: (x: T) => Promise<void>) {
  const cho = [...ds];
  await Promise.all(
    Array.from({ length: 2 }, async () => {
      for (let x = cho.shift(); x !== undefined; x = cho.shift()) {
        await viec(x);
        await nghi(300);
      }
    }),
  );
}

const ngayVN = (d = new Date()) => new Date(+d + 7 * 3600e3).toISOString().slice(0, 10);
const doiNgay = (s: string | undefined) => {
  const d = new Date(s ?? "");
  return Number.isNaN(+d) ? null : ngayVN(d);
};
const ghepNgay = (n: string, t: string, y: string) => `${y}-${t.padStart(2, "0")}-${n.padStart(2, "0")}`;
// Ngày đăng trong một đoạn chữ; bỏ các ngày nằm trong câu ("từ ngày 28/12/2026") và ngày ở tương lai
function timNgay(chu: string): string | null {
  const homNay = ngayVN();
  for (const m of chu.matchAll(/(ngày\s+)?\b(\d{1,2})(?:\s*[/.]\s*|\s+tháng\s+)(\d{1,2})(?:\s*[/.]\s*|,?\s+)(20\d{2})\b/gi)) {
    const n = ghepNgay(m[2], m[3], m[4]);
    if (!m[1] && Number(m[3]) <= 12 && n <= homNay) return n;
  }
  return null;
}
const sachHtml = (s: string) => s.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, "");
// Tiêu đề viết hoa toàn bộ thì hạ xuống cho dễ đọc, giữ nguyên tên viết tắt quen thuộc
const VIET_TAT = /\b(ssi|hsc|mbs|vps|kis|dnse|tcbs|masvn|etf|ipo|hose|hnx|ai|api|it|cfa|vn30)\b/gi;
const haChu = (s: string) => (s.length > 12 && s === s.toUpperCase() ? (s[0] + s.slice(1).toLowerCase()).replace(VIET_TAT, (x) => x.toUpperCase()).replace(/việt nam/g, "Việt Nam").replace(/world cup/g, "World Cup").replace(/\biboard\b/g, "iBoard") : s);

export type BaiViet = { link: string; cty: string; tieuDe: string; ngay: string | null; nguon: string; loai: LoaiTin };
export type KetQuaDoc = { bai: BaiViet[]; daDoc: string[]; loi: string[]; docDuoc: number };

// ---- Phân loại và lọc ----
const KM = /khuyến m[ạã]i|ưu đãi|đua top|quà tặng|săn quà|tặng (quà|tiền|ngay)|hoàn tiền|miễn phí|tích thưởng|rinh|voucher|thi đua|lì xì|nhận (ngay|quà|đặc quyền)|hoàn (phí|đến)|giải thưởng \d/i;
const PHI = /biểu (phí|giá)|phí giao dịch|lãi suất (margin|vay|ký quỹ|cho vay)|zero[- ]?fee|gói (vay|margin)/i;
const MOI = /ra mắt|tính năng|nâng cấp (ứng dụng|app|giao diện)|phiên bản mới|mở rộng tiện ích|tích hợp|kết nối|sản phẩm mới|nền tảng (giao dịch|đầu tư|mới|số)|trợ lý (ảo|AI)|\bAI\b|\bMCP\b|\bAPI\b|chính thức phân phối/i;
export const loaiBai = (s: string): LoaiTin => (KM.test(s) ? "Khuyến mại" : PHI.test(s) ? "Phí & margin" : MOI.test(s) ? "Tính năng mới" : "Tin công ty");
// Thông báo thủ tục ngày nào cũng có, không cho biết công ty đang làm gì
const THU_TUC =
  /chứng quyền|danh mục|danh sách (giao dịch|chứng khoán)|đấu giá|nghị quyết|nghỉ (lễ|ngày|tết|giao dịch)|lịch nghỉ|báo cáo (ngày|tài chính|kết quả|quản trị|thường niên|tình hình)|giải chấp|cầm cố|sang hose|chuyển (giao dịch|sàn|cổ phiếu|trái phiếu)|nâng cấp hệ thống|bảo trì|gián đoạn|thời gian (truy cập|giao dịch)|lãi suất kỳ|tính quyền|cbtt|công bố thông tin|đăng ký cuối cùng|đại hội|mật khẩu|bảo mật|dữ liệu cá nhân|giá thanh toán|chào bán|bản cáo bạch|lừa đảo|giả mạo|bản tin|nhận định|khuyến nghị|kiểm toán|thỏa thuận cổ phần|người nội bộ|trái chủ|trái phiếu [a-z]+\d|hủy niêm yết|khôi phục dịch vụ|hạn mức|trúng thưởng|danh sách top|khuyến cáo|email/i;

// ---- Báo tài chính (RSS) ----
const BAO = [
  ["CafeF", "https://cafef.vn/thi-truong-chung-khoan.rss"],
  ["CafeF", "https://cafef.vn/doanh-nghiep.rss"],
  ["Vietstock", "https://vietstock.vn/830/chung-khoan/co-phieu.rss"],
  ["Vietstock", "https://vietstock.vn/737/doanh-nghiep/hoat-dong-kinh-doanh.rss"],
  ["VnEconomy", "https://vneconomy.vn/chung-khoan.rss"],
  ["VietnamBiz", "https://vietnambiz.vn/chung-khoan.rss"],
  ["Tin nhanh Chứng khoán", "https://www.tinnhanhchungkhoan.vn/rss/chung-khoan-1.rss"],
  ["Tin nhanh Chứng khoán", "https://www.tinnhanhchungkhoan.vn/rss/home.rss"],
  ["Người Quan Sát", "https://nguoiquansat.vn/rss/chung-khoan"],
  ["Thời báo Tài chính", "https://thoibaotaichinhvietnam.vn/rss_feed/chung-khoan"],
  ["VnExpress", "https://vnexpress.net/rss/kinh-doanh.rss"],
] as const;
const TEN_TREN_BAO: [string, RegExp][] = [
  ["MAS", /mirae asset/i],
  ["VPBankS", /vpbanks\b|chứng khoán vpbank|\bVPX\b/i],
  ["VPS", /\bVPS\b|\bVCK\b/],
  ["SSI", /\bSSI\b/],
  ["TCBS", /\bTCBS\b|\bTCX\b|chứng khoán kỹ thương|techcom securities/i],
  ["Vietcap", /vietcap|\bVCI\b/i],
  ["HSC", /\bHSC\b/],
  ["MBS", /\bMBS\b/],
  ["VNDirect", /vndirect/i],
  ["KIS", /\bKIS\b/],
  ["Pinetree", /pinetree/i],
  ["DNSE", /\bDNSE\b/],
];
const NGANH = /công ty chứng khoán|\bCTCK\b|thị phần môi giới/i;
// Bài nhận định thị trường chỉ trích lời công ty chứng khoán chứ không nói về chính công ty đó
const NHAN_DINH = /vn-?index|khuyến nghị|giá mục tiêu|mua ròng|bán ròng|tự doanh|nhận định|dự báo|đọc gì trước|chủ đề đầu tư|phiên (sáng|chiều|\d)|chứng quyền|cổ phiếu (nào|đáng|tiềm năng)|:\s*(cổ phiếu|thị trường)|blog/i;

export async function docBao(): Promise<KetQuaDoc> {
  const kq: KetQuaDoc = { bai: [], daDoc: [], loi: [], docDuoc: 0 };
  await tungCai([...BAO], async ([ten, url]) => {
    try {
      const khoi = (await taiTrang(url)).match(/<item[\s>][\s\S]*?<\/item>/gi) ?? [];
      if (!khoi.length) throw new Error("trống");
      kq.docDuoc++;
      for (const k of khoi) {
        const tieuDe = boThe(layThe(k, "title"));
        const link = giaiMa(layThe(k, "link")).trim();
        if (!link.startsWith("http")) continue;
        kq.daDoc.push(link);
        const cty = TEN_TREN_BAO.find(([, re]) => re.test(tieuDe))?.[0] ?? (NGANH.test(tieuDe) ? "NGANH" : null);
        if (!cty || NHAN_DINH.test(tieuDe) || THU_TUC.test(tieuDe)) continue;
        kq.bai.push({ link, cty, tieuDe, ngay: doiNgay(giaiMa(layThe(k, "pubDate")).trim()) ?? ngayVN(), nguon: ten, loai: loaiBai(tieuDe) });
      }
    } catch {
      if (!kq.loi.includes(ten)) kq.loi.push(ten);
    }
  });
  return kq;
}

// ---- Website công ty: trang danh sách tin ----
const WEB: { cty: string; ten: string; url: string; bai: RegExp }[] = [
  { cty: "SSI", ten: "SSI", url: "https://www.ssi.com.vn/tin-tuc/tin-tuc-su-kien-ssi", bai: /\/tin-tuc\/tin-tuc-su-kien-ssi\/[^?]+/ },
  { cty: "VPS", ten: "VPS", url: "https://vps.com.vn/ve-chung-toi/tin-tuc-bao-chi", bai: /\/bai-viet\// },
  { cty: "Vietcap", ten: "Vietcap", url: "https://www.vietcap.com.vn/tin-tuc", bai: /\/tin-tuc\/(?!tin-)[^/?]+$/ },
  { cty: "HSC", ten: "HSC", url: "https://www.hsc.com.vn/vi/pressroom/news", bai: /^\/vi\/[a-z0-9-]{20,}$/ },
  { cty: "KIS", ten: "KIS Việt Nam", url: "https://kisvn.vn/tin-tuc", bai: /^\/[a-z0-9-]{20,}$/ },
  { cty: "DNSE", ten: "DNSE", url: "https://www.dnse.com.vn/tin-tuc/trang/thong-bao", bai: /^\/tin-tuc\/(?!trang\/)[^?]+/ },
  { cty: "MBS", ten: "MBS", url: "https://www.mbs.com.vn/feed/", bai: /./ },
  { cty: "Pinetree", ten: "Pinetree", url: "https://pinetree.vn/feed/", bai: /./ },
];

function baiTrongTrang(trang: string, goc: string, re: RegExp) {
  const s = sachHtml(trang);
  const the = [...s.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)].filter((m) => re.test(giaiMa(m[1]).replace(new URL(goc).origin, "")));
  const theoLink = new Map<string, { tieuDe: string; ngay: string | null }>();
  the.forEach((m, i) => {
    const link = new URL(giaiMa(m[1]), goc).href;
    const tit = /<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i.exec(m[2])?.[1] ?? /\btitle="([^"]+)"/i.exec(m[0].slice(0, m[0].indexOf(">")))?.[1] ?? /<img\b[^>]*\balt="([^"]{15,})"/i.exec(m[2])?.[1] ?? m[2];
    const tieuDe = haChu(
      boThe(tit)
        .replace(/^(tin mới nhất\s*)?\d{1,2}[./]\d{1,2}[./]\d{4}\s*/i, "")
        .replace(/(\s*\d{1,2}\/\d{1,2}\/\d{4})+$/, ""),
    );
    // Ngày nằm trong thẻ hoặc ngay sau thẻ, trước bài kế tiếp
    const ketThuc = m.index + m[0].length;
    const keTiep = the.slice(i + 1).find((x) => x[1] !== m[1])?.index ?? ketThuc + 1500;
    const ngay = timNgay(boThe(m[2]).replace(tieuDe, " ")) ?? timNgay(boThe(s.slice(ketThuc, Math.min(keTiep, ketThuc + 1500))));
    const cu = theoLink.get(link);
    theoLink.set(link, { tieuDe: cu && cu.tieuDe.length >= 15 ? cu.tieuDe : tieuDe, ngay: cu?.ngay ?? ngay });
  });
  return [...theoLink].map(([link, x]) => ({ link, ...x })).filter((x) => x.tieuDe.length >= 15 && x.tieuDe.length <= 260);
}

export async function docWeb(daThay: Set<string>): Promise<KetQuaDoc> {
  const kq: KetQuaDoc = { bai: [], daDoc: [], loi: [], docDuoc: 0 };
  await tungCai(WEB, async (w) => {
    try {
      const trang = await taiTrang(w.url);
      const ds = /<rss/i.test(trang.slice(0, 600))
        ? (trang.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? []).map((k) => ({ link: giaiMa(layThe(k, "link")).trim(), tieuDe: haChu(boThe(layThe(k, "title"))), ngay: doiNgay(giaiMa(layThe(k, "pubDate")).trim()) }))
        : baiTrongTrang(trang, w.url, w.bai);
      if (!ds.length) throw new Error("trống");
      kq.docDuoc++;
      for (const b of ds) {
        kq.daDoc.push(b.link);
        if (daThay.has(b.link) || THU_TUC.test(b.tieuDe)) continue;
        // Trang danh sách không ghi ngày thì mở bài ra tìm
        if (!b.ngay) {
          await nghi(300);
          const bai = await taiTrang(b.link).catch(() => "");
          b.ngay = doiNgay(/"datePublished"\s*:\s*"([^"]+)"|article:published_time"\s+content="([^"]+)"/.exec(bai)?.slice(1).find(Boolean)) ?? timNgay(boThe(sachHtml(bai)));
        }
        if (b.ngay) kq.bai.push({ link: b.link, cty: w.cty, tieuDe: b.tieuDe, ngay: b.ngay, nguon: `Website ${w.ten}`, loai: loaiBai(b.tieuDe) });
      }
    } catch {
      kq.loi.push(w.ten);
    }
  });
  return kq;
}

// ---- Trang biểu phí ----
// so: con số máy chắc chắn đọc đúng (đưa thẳng lên biểu đồ). theoDoi: canh cả trang, dòng có % nào đổi là báo.
type TrangPhi = { cty: string; ten: string; url: string; so?: Partial<Record<"online" | "margin", RegExp>>; theoDoi: boolean };
export const TRANG_PHI: TrangPhi[] = [
  { cty: "SSI", ten: "Biểu giá giao dịch chủ động", url: "https://www.ssi.com.vn/khach-hang-ca-nhan/bieu-phi/bieu-gia-dich-vu-giao-dich-chu-dong", so: { online: /Dưới 100 triệu đồng\s*([\d.,]+)\s*%/i }, theoDoi: true },
  { cty: "SSI", ten: "Biểu giá dịch vụ tài chính", url: "https://www.ssi.com.vn/khach-hang-ca-nhan/bieu-phi/bieu-gia-dich-vu-tai-chinh", so: { margin: /Giao dịch ký quỹ\s*Lãi suất:\s*([\d.,]+)\s*%/i }, theoDoi: true },
  { cty: "MBS", ten: "Biểu phí giao dịch cơ sở", url: "https://www.mbs.com.vn/bieu-phi-giao-dich-chung-khoan-co-so/", so: { online: /Phí dịch vụ theo Giá trị giao dịch:\s*([\d.,]+)\s*%/i }, theoDoi: true },
  { cty: "KIS", ten: "Biểu phí", url: "https://kisvn.vn/san-pham-dich-vu/dich-vu-chung-khoan/bieu-phi-4206-4206", so: { online: /Dưới 50 triệu\/ngày\s*([\d.,]+)\s*%/i }, theoDoi: true },
  { cty: "KIS", ten: "Giao dịch ký quỹ", url: "https://kisvn.vn/san-pham-dich-vu/dich-vu-ho-tro-tai-chinh/giao-dich-margin-ky-quy-11298", so: { margin: /Giao dịch Ký quỹ:\s*([\d.,]+)\s*%/i }, theoDoi: true },
  { cty: "Vietcap", ten: "Biểu phí dịch vụ", url: "https://www.vietcap.com.vn/huong-dan-chung/bieu-phi-dich-vu", so: { online: /không có chuyên viên tư vấn\)\s*([\d.,]+)\s*%/i }, theoDoi: true },
  // Trang này có bảng giá cổ phiếu chạy liên tục nên chỉ đọc đúng con số lãi suất
  { cty: "DNSE", ten: "Lãi suất margin", url: "https://www.dnse.com.vn/san-pham/margin", so: { margin: /Ưu đãi.{0,200}?Lãi suất\s*([\d.,]+)\s*%\/năm/i }, theoDoi: false },
];
export type KetQuaPhi = { trang: TrangPhi; so: Partial<Record<"online" | "margin", number>>; dong: string[] };

export async function docPhi(): Promise<{ trang: KetQuaPhi[]; loi: string[] }> {
  const kq: { trang: KetQuaPhi[]; loi: string[] } = { trang: [], loi: [] };
  await tungCai(TRANG_PHI, async (t) => {
    try {
      const chu = boThe(sachHtml(await taiTrang(t.url)).replace(/<(header|footer|nav)\b[\s\S]*?<\/\1>/gi, " "));
      const so: KetQuaPhi["so"] = {};
      for (const [k, re] of Object.entries(t.so ?? {}) as ["online" | "margin", RegExp][]) {
        const x = Number(re.exec(chu)?.[1]?.replace(",", "."));
        // Ngoài khoảng hợp lý thì coi như đọc hỏng, không đưa lên
        if (k === "online" ? x > 0 && x < 1 : x > 3 && x < 25) so[k] = x;
        else kq.loi.push(`${t.cty}: ${t.ten}`);
      }
      const dong = t.theoDoi ? [...chu.matchAll(/[^%]{0,70}?\b\d{1,2}(?:[.,]\d+)?\s*%/g)].map((m) => m[0].trim()) : [];
      kq.trang.push({ trang: t, so, dong: [...new Set(dong)].slice(0, 120) });
    } catch {
      kq.loi.push(`${t.cty}: ${t.ten}`);
    }
  });
  return kq;
}

// ---- Tuyển dụng ----
// Trang nhà tuyển dụng trên VietnamWorks, gồm cả các công ty chứng khoán ngoài 12 công ty theo dõi chính
const VNW = "https://www.vietnamworks.com";
const NHA_TUYEN: [string, string][] = [
  ["SSI", "/company/cong-ty-co-phan-chung-khoan-ssi"],
  ["TCBS", "/company/techcom-securities"],
  ["HSC", "/company/cong-ty-co-phan-chung-khoan-thanh-pho-ho-chi-minh-hsc"],
  ["VNDirect", "/company/vndirect"],
  ["VNDirect", "/nha-tuyen-dung/vndirect-khcn-c420844"],
  ["Pinetree", "/company/pinetree"],
  ["Vietcap", "/nha-tuyen-dung/vietcap-securities-joint-stock-company-c37908"],
  ["KIS", "/nha-tuyen-dung/cong-ty-co-phan-chung-khoan-kis-viet-nam-c161689"],
  ["DNSE", "/nha-tuyen-dung/cong-ty-co-phan-chung-khoan-dnse-c291306"],
  ["VPS", "/nha-tuyen-dung/cong-ty-co-phan-chung-khoan-vps-c392218"],
  ["VPS", "/nha-tuyen-dung/cong-ty-co-phan-chung-khoan-vps-vps-c26138"],
  ["VPBankS", "/nha-tuyen-dung/cong-ty-co-phan-chung-khoan-vpbank-c348723"],
  ["MAS", "/nha-tuyen-dung/mirae-asset-securities-vietnam-jsc-c40191"],
  ["KB Securities (KBSV)", "/company/kb-securities-viet-nam-join-stock-company"],
  ["An Bình (ABS)", "/nha-tuyen-dung/cong-ty-co-phan-chung-khoan-an-binh-c14393"],
  ["Phú Hưng (PHS)", "/nha-tuyen-dung/cong-ty-co-phan-chung-khoan-phu-hung-phs-c20119"],
  ["VietinBank Securities", "/nha-tuyen-dung/cong-ty-co-phan-chung-khoan-vietinbank-c91935"],
  ["ACBS", "/nha-tuyen-dung/cong-ty-tnhh-chung-khoan-acb-c6822"],
  ["VCBS", "/nha-tuyen-dung/cong-ty-tnhh-chung-khoan-nhtmcp-ngoai-thuong-viet-nam-c166990"],
  ["Shinhan Securities", "/nha-tuyen-dung/shinhan-securities-vietnam-c310030"],
  ["Maybank Securities", "/nha-tuyen-dung/maybank-securities-limited-c28387"],
  ["Kafi", "/nha-tuyen-dung/cong-ty-co-phan-chung-khoan-kafi-c314470"],
  ["TPS", "/nha-tuyen-dung/cong-ty-co-phan-chung-khoan-tien-phong-c317247"],
  ["Up", "/nha-tuyen-dung/cong-ty-co-phan-chung-khoan-up-c161026"],
  ["Xuân Thiện", "/nha-tuyen-dung/cong-ty-co-phan-chung-khoan-xuan-thien-c381660"],
  ["Agriseco", "/nha-tuyen-dung/cong-ty-co-phan-chung-khoan-agribank-c203669"],
];
// Tên trên CareerLink → mã công ty của Radar
const TEN_TUYEN: [string, RegExp][] = [...TEN_TREN_BAO, ["FPTS", /fpt/i], ["KB Securities (KBSV)", /\bkb/i], ["An Bình (ABS)", /an bình/i], ["ACBS", /\bacb/i], ["VCBS", /vietcombank|ngoại thương/i]];

// phu: các cặp công ty + trang đã đọc TRỌN danh sách; tin cũ của cặp đó mà không còn thấy thì coi là đã đóng
export type KetQuaTuyen = { tin: TinTuyen[]; phu: string[]; loi: string[]; docDuoc: number };
// VietnamWorks đổi đường dẫn mỗi lần công ty làm mới tin, chỉ có mã tin là giữ nguyên.
// Link dẫn tới trang tìm kiếm (?q=) thì giữ cả phần sau dấu hỏi
export const khoaLink = (u: string) => {
  const vnw = /vietnamworks\.com\/.*-(\d+)-jv/.exec(u)?.[1];
  return vnw ? `vnw-${vnw}` : /[?&](q|query)=/.test(u) ? u : u.split(/[?#]/)[0].replace(/\/$/, "");
};
export const mayChu = (u: string) => new URL(u).hostname.replace(/^www\./, "");

async function chiTietVnw(cty: string, link: string): Promise<TinTuyen | null> {
  const s = (await taiTrang(link)).replace(/\\"/g, '"');
  const lay = (k: string) => new RegExp(`"${k}":"((?:[^"\\\\]|\\\\.)*)"`).exec(s)?.[1]?.replace(/\\+u0026/g, "&").replace(/\\+\//g, "/").trim();
  const chucDanh = lay("jobTitle");
  if (!chucDanh) return null;
  return { cty, chucDanh: giaiMa(chucDanh), nhom: "", cap: lay("jobLevelVI") ?? "", noi: lay("cityNameVI") ?? "", ngay: doiNgay(lay("approvedOn")) ?? ngayVN(), den: doiNgay(lay("expiredOn")), luong: (lay("prettySalaryVI") || lay("prettySalary") || "Thương lượng").replace(/^\$+\s*/, "$$"), link };
}

export async function docTuyen(daCo: Map<string, TinTuyen>): Promise<KetQuaTuyen> {
  const kq: KetQuaTuyen = { tin: [], phu: [], loi: [], docDuoc: 0 };
  const homNay = ngayVN();
  const them = (t: TinTuyen) => {
    if (!t.den || t.den >= homNay) kq.tin.push({ ...t, chucDanh: t.chucDanh.replace(/^tuyển dụng\s+(?=\S)/i, ""), noi: t.noi.replace(/(Thành phố |TP\. ?)?Hồ Chí Minh/, "TP.HCM") });
  };
  const thu = async (ten: string, viec: () => Promise<void>) => {
    try {
      await viec();
      kq.docDuoc++;
    } catch {
      kq.loi.push(ten);
    }
  };

  // Trang tuyển dụng của chính công ty đọc trước; tin trùng trên VietnamWorks sẽ bị gộp vào đây
  await thu("Tuyển dụng KIS", async () => {
    const s = sachHtml(await taiTrang("https://kisvn.vn/ve-kis/tuyen-dung/danh-sach-tin-tuyen-dung"));
    const the = [...s.matchAll(/<a\b[^>]*href="(\/ve-kis\/tuyen-dung\/danh-sach-tin-tuyen-dung\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
    if (!the.length) throw new Error("trống");
    for (const m of the) {
      const o = [...m[2].matchAll(/<span[^>]*>([\s\S]*?)<\/span>/g)].map((x) => boThe(x[1])).filter(Boolean);
      const han = /(\d{2})\/(\d{2})\/(20\d{2})/.exec(boThe(m[2]));
      them({ cty: "KIS", chucDanh: boThe(layThe(m[2], "h3")), nhom: "", cap: o[1] ?? "", noi: (o[0] ?? "").replace("Thành phố Hồ Chí Minh", "TP.HCM"), ngay: homNay, den: han ? ghepNgay(han[1], han[2], han[3]) : null, luong: "Thương lượng", link: `https://kisvn.vn${m[1]}` });
    }
    kq.phu.push("KIS|kisvn.vn");
  });
  await thu("Tuyển dụng Vietcap", async () => {
    const s = await taiTrang("https://www.vietcap.com.vn/co-hoi-nghe-nghiep");
    const khoi = s.split('class="job-item row"').slice(1);
    if (!khoi.length) throw new Error("trống");
    const theo = new Map<string, TinTuyen>();
    for (const k of khoi) {
      const ten = haChu(boThe(/class="title">([\s\S]*?)<\/div>/.exec(k)?.[1] ?? ""));
      const href = /href="(\/co-hoi-nghe-nghiep\/[^"]+)"/.exec(k)?.[1];
      const noi = boThe(/class="label-1">([\s\S]*?)<\/span>/.exec(k)?.[1] ?? "").replace("TP. Hồ Chí Minh", "TP.HCM");
      if (!ten || !href) continue;
      const link = khoaLink(`https://www.vietcap.com.vn${href}`);
      const cu = theo.get(link);
      if (cu) cu.noi = cu.noi.includes(noi) ? cu.noi : `${cu.noi}, ${noi}`;
      else theo.set(link, { cty: "Vietcap", chucDanh: ten, nhom: "", cap: "", noi, ngay: homNay, den: null, luong: "Thương lượng", link });
    }
    theo.forEach(them);
    kq.phu.push("Vietcap|vietcap.com.vn");
  });
  await thu("Tuyển dụng HSC", async () => {
    const khoi = (await taiTrang("https://career.hsc.com.vn/sitemap.xml")).match(/<url>[\s\S]*?<\/url>/g) ?? [];
    if (!khoi.length) throw new Error("trống");
    for (const k of khoi) {
      const link = layThe(k, "loc").trim();
      if (!/\/recruitments\/[0-9a-f]{20,}$/.test(link)) continue;
      const cu = daCo.get(khoaLink(link));
      const ten = cu?.chucDanh ?? giaiMa(/property="og:title" content="([^"]+)"/.exec(await taiTrang(link))?.[1] ?? "");
      if (ten) them(cu ?? { cty: "HSC", chucDanh: ten, nhom: "", cap: "", noi: "", ngay: doiNgay(layThe(k, "lastmod").trim()) ?? homNay, den: null, luong: "Thương lượng", link });
      await nghi(200);
    }
    kq.phu.push("HSC|career.hsc.com.vn");
  });
  await thu("Tuyển dụng MBS", async () => {
    const dong = sachHtml(await taiTrang("https://www.mbs.com.vn/vi-tri-tuyen-dung/")).match(/<tr\b[\s\S]*?<\/tr>/g) ?? [];
    let so = 0;
    for (const r of dong) {
      const o = [...r.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((x) => x[1]);
      const link = /href="([^"]+)"/.exec(o[1] ?? "")?.[1];
      const [dang, han] = [boThe(o[0] ?? ""), boThe(o[3] ?? "")].map((x) => /(\d{2})\/(\d{2})\/(20\d{2})/.exec(x));
      if (!link || !dang) continue;
      so++;
      them({ cty: "MBS", chucDanh: boThe(o[1]).replace(/\s*MỚI$/, ""), nhom: "", cap: "", noi: boThe(o[2] ?? ""), ngay: ghepNgay(dang[1], dang[2], dang[3]), den: han ? ghepNgay(han[1], han[2], han[3]) : null, luong: "Thương lượng", link });
    }
    if (!so) throw new Error("trống");
  });

  const dsVnw: [string, string][] = [];
  const hong = new Set<string>();
  await tungCai(NHA_TUYEN, async ([cty, duong]) => {
    try {
      const s = await taiTrang(VNW + duong);
      for (const a of new Set([...s.matchAll(/([a-z0-9-]+-\d+-jv)\b/g)].map((m) => m[1]))) dsVnw.push([cty, `${VNW}/${a}`]);
      kq.docDuoc++;
    } catch {
      hong.add(cty);
      kq.loi.push(`VietnamWorks: ${cty}`);
    }
  });
  // Không thấy tin nào ở mọi công ty nghĩa là trang đã đổi cấu trúc, không phải cả ngành ngừng tuyển
  if (!dsVnw.length) kq.loi.push("VietnamWorks");
  else for (const [cty] of NHA_TUYEN) if (!hong.has(cty)) kq.phu.push(`${cty}|vietnamworks.com`);
  // Tin đã biết hạn nộp thì không mở lại; mỗi lượt mở tối đa 80 tin mới
  let mo = 0;
  await tungCai(dsVnw, async ([cty, link]) => {
    const cu = daCo.get(khoaLink(link));
    if (cu?.den) return them({ ...cu, link });
    if (mo++ >= 80) return;
    const t = await chiTietVnw(cty, link).catch(() => null);
    if (t) them(t);
    else if (cu) them(cu);
  });

  await thu("CareerLink", async () => {
    let so = 0;
    for (const trang of ["", "?page=2", "?page=3"]) {
      const s = await taiTrang(`https://www.careerlink.vn/viec-lam/k/ch%E1%BB%A9ng%20kho%C3%A1n${trang}`);
      for (const k of s.split('data-testid="job-result-row"').slice(1)) {
        so++;
        const ten = giaiMa(/<a\b[^>]*title="([^"]+)"[^>]*href="\/viec-lam-cua\//.exec(k)?.[1] ?? /alt="([^"]+)"/.exec(k)?.[1] ?? "");
        if (!/chứng khoán|securities/i.test(ten)) continue;
        const href = /href="(\/tim-viec-lam\/[^"]+\/\d+)"/.exec(k)?.[1];
        const o = [...sachHtml(k).matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((x) => boThe(x[1]));
        if (!href) continue;
        const cty = TEN_TUYEN.find(([, re]) => re.test(ten))?.[0] ?? ten.replace(/^công ty\s+(cổ phần|cp|tnhh( mtv)?)\s*(chứng khoán)?\s*/i, "").slice(0, 40);
        them({ cty, chucDanh: boThe(layThe(k, "h2")), nhom: "", cap: o[4] ?? "", noi: (o[1] ?? "").split(",").at(-1)?.trim().replace("Hồ Chí Minh", "TP.HCM") ?? "", ngay: doiNgay(/dateTime="([^"]+)"/i.exec(k)?.[1]) ?? homNay, den: null, luong: o[0] ?? "Thương lượng", link: `https://www.careerlink.vn${href}` });
      }
      await nghi(500);
    }
    if (!so) throw new Error("trống");
  });
  return kq;
}
