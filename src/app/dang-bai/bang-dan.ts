// Đọc bảng dán từ Excel / Google Sheets thành các dòng để nhập hàng loạt
import { NEN, boDau, congNgay, gioDaCo, gioTrongNgay, khungKe, laVideo, nenCua, ngayCua, tuNgayGio, type KhoDang, type Nen } from "@/lib/dang-bai-chung";

export type DongNhap = { so: number; kenh: string | null; tenKenh: string; tieuDe: string; noiDung: string; nen: Nen[]; video: string | null; lich: number | null; loi: string[]; luuY: string[] };

// Ô có xuống dòng được Excel bọc trong dấu nháy kép
export function tachBang(chu: string): string[][] {
  const dong: string[][] = [[]];
  const ngan = chu.includes("\t") ? "\t" : /^[^\n]*;/.test(chu) ? ";" : ",";
  let o = "";
  let trong = false;
  const het = () => {
    dong.at(-1)!.push(o.trim());
    o = "";
  };
  for (let i = 0; i < chu.length; i++) {
    const c = chu[i];
    if (trong) {
      if (c === '"' && chu[i + 1] === '"') o += chu[++i];
      else if (c === '"') trong = false;
      else o += c;
    } else if (c === '"' && !o) trong = true;
    else if (c === ngan) het();
    else if (c === "\n") {
      het();
      dong.push([]);
    } else if (c !== "\r") o += c;
  }
  het();
  return dong.filter((d) => d.some(Boolean));
}

const COT: Record<string, string> = {
  kenh: "kenh", ngay: "ngay", "ngay dang": "ngay", gio: "gio", "gio dang": "gio", "tieu de": "tieuDe", "ten bai": "tieuDe", "ten video": "tieuDe", "chu de": "tieuDe",
  "noi dung": "noiDung", "mo ta": "noiDung", caption: "noiDung", "nen tang": "nen", "dang len": "nen", video: "video", "tep video": "video", "ten tep": "video",
};
export const COT_MAU = ["Kênh", "Ngày", "Giờ", "Tiêu đề", "Nội dung", "Nền tảng", "Video"];
const TAT_NEN: Record<string, Nen> = { yt: "youtube", youtube: "youtube", "youtube shorts": "youtube", shorts: "youtube", fb: "facebook", facebook: "facebook", "facebook reels": "facebook", ig: "instagram", instagram: "instagram", "instagram reels": "instagram", tt: "tiktok", tiktok: "tiktok" };

const hopLe = (n: string) => !Number.isNaN(Date.parse(n)) && congNgay(n, 0) === n;
function docNgay(s: string, nay: string): string | null {
  const hai = (x: string) => x.padStart(2, "0");
  let n: string | null = null;
  let m = s.match(/^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2}|\d{4}))?$/);
  if (m) {
    const nam = m[3] ? (m[3].length === 2 ? `20${m[3]}` : m[3]) : nay.slice(0, 4);
    n = `${nam}-${hai(m[2])}-${hai(m[1])}`;
    // Không ghi năm và ngày đã qua thì hiểu là năm sau (lịch tháng 1 soạn từ tháng 12)
    if (!m[3] && hopLe(n) && n < nay) n = `${Number(nam) + 1}${n.slice(4)}`;
  } else if ((m = s.match(/^(20\d\d)-(\d{1,2})-(\d{1,2})/))) n = `${m[1]}-${hai(m[2])}-${hai(m[3])}`;
  // Excel lưu ngày thành số ngày tính từ 30/12/1899
  else if (/^\d{5}(\.\d+)?$/.test(s)) n = congNgay("1899-12-30", Math.floor(Number(s)));
  return n && hopLe(n) ? n : null;
}
function docGio(s: string): string | null {
  const m = s.match(/^(\d{1,2})(?:[:hg](\d{1,2})?)?(?::\d{2})?$/i);
  if (m) return Number(m[1]) < 24 && Number(m[2] ?? 0) < 60 ? `${m[1].padStart(2, "0")}:${(m[2] ?? "0").padStart(2, "0")}` : null;
  if (/^0?[.,]\d+$/.test(s)) {
    const p = Math.round(Number(s.replace(",", ".")) * 1440);
    return p < 1440 ? `${String(Math.floor(p / 60)).padStart(2, "0")}:${String(p % 60).padStart(2, "0")}` : null;
  }
  return null;
}

export function docBangNhap(bang: string[][], kho: KhoDang, bay: number, macDinh: string, tuXep: boolean): DongNhap[] | string {
  if (bang.length < 2) return "Cần dòng tên cột và ít nhất một dòng nội dung.";
  const cot = bang[0].map((x) => COT[boDau(x)]);
  if (!cot.includes("tieuDe")) return `Dòng đầu phải là tên cột, ít nhất có cột Tiêu đề. Các cột nhận được: ${COT_MAU.join(", ")}.`;
  if (bang.length > 501) return "Mỗi lượt nhập tối đa 500 dòng. Chia bảng thành nhiều phần.";
  const nay = ngayCua(bay);
  const ban = new Map(kho.kenh.map((k) => [k.id, gioDaCo(k.id, kho.bai)]));
  const daThay = new Set<string>();
  const coSan = new Set(kho.bai.map((b) => `${b.kenh}\n${boDau(b.tieuDe)}`));
  const kq = bang.slice(1).map((d, i): DongNhap => {
    const o = (ten: string) => d[cot.indexOf(ten)] ?? "";
    const loi: string[] = [];
    const luuY: string[] = [];
    const kenh = o("kenh") ? kho.kenh.find((k) => k.id === o("kenh") || boDau(k.ten) === boDau(o("kenh"))) : kho.kenh.find((k) => k.id === macDinh);
    if (!kenh) loi.push(o("kenh") ? `Không có kênh "${o("kenh")}"` : "Chưa có kênh");
    const tieuDe = o("tieuDe").replace(/\s+/g, " ");
    if (!tieuDe) loi.push("Thiếu tiêu đề");
    if (tieuDe.length > 200) loi.push("Tiêu đề quá 200 ký tự");
    const khoa = `${kenh?.id}\n${boDau(tieuDe)}`;
    if (daThay.has(khoa)) luuY.push("Trùng dòng trên, sẽ bỏ qua");
    else if (coSan.has(khoa)) luuY.push("Hub đã có bài này, sẽ bỏ qua");
    daThay.add(khoa);

    const chuNen = boDau(o("nen"));
    const nenDoc = chuNen.split(/[,;/+&|]/).map((x) => x.trim()).filter(Boolean);
    const la = nenDoc.filter((x) => !TAT_NEN[x]);
    const tatCa = /^(tat ca|all)$/.test(chuNen);
    if (!tatCa && la.length) loi.push(`Không rõ nền tảng "${la.join(", ")}"`);
    const nen = tatCa ? (Object.keys(NEN) as Nen[]) : [...new Set(nenDoc.flatMap((x) => TAT_NEN[x] ?? []))];

    const tepVao = boDau(o("video"));
    const tep = tepVao ? kho.tep.find((t) => !t.mau && laVideo(t) && (boDau(t.ten) === tepVao || boDau(t.ten.replace(/\.\w+$/, "")) === tepVao)) : undefined;
    if (tepVao && !tep) luuY.push(`Chưa có video "${o("video")}" trong Media`);

    let lich: number | null = null;
    const ngay = o("ngay") ? docNgay(o("ngay"), nay) : null;
    const gio = o("gio") ? docGio(o("gio")) : null;
    if (o("ngay") && !ngay) loi.push(`Không đọc được ngày "${o("ngay")}"`);
    if (o("gio") && !gio) loi.push(`Không đọc được giờ "${o("gio")}"`);
    if (o("gio") && !o("ngay")) luuY.push("Có giờ nhưng thiếu ngày");
    if (ngay && kenh) {
      const trong = gioTrongNgay(kenh, ngay).find((g) => tuNgayGio(ngay, g) > bay && !ban.get(kenh.id)!.has(tuNgayGio(ngay, g)));
      lich = tuNgayGio(ngay, gio ?? trong ?? "09:00");
      if (lich <= bay) loi.push("Giờ đăng đã qua");
      else if (ban.get(kenh.id)!.has(lich)) luuY.push("Giờ này kênh đã có bài khác");
      ban.get(kenh.id)!.add(lich);
    }
    return { so: i + 2, kenh: kenh?.id ?? null, tenKenh: kenh?.ten ?? o("kenh"), tieuDe, noiDung: o("noiDung"), nen: nen.length ? nen : kenh ? nenCua(kho, kenh.id) : [], video: tep?.id ?? null, lich, loi, luuY };
  });
  // Dòng không ghi ngày xếp sau cùng, để không chiếm giờ của dòng đã ghi rõ
  if (tuXep)
    for (const d of kq) {
      const k = kho.kenh.find((x) => x.id === d.kenh);
      if (!k || d.lich != null || d.loi.length || d.luuY.some((x) => x.includes("bỏ qua"))) continue;
      d.lich = khungKe(k, ban.get(k.id)!, bay);
      if (d.lich == null) d.luuY.push(k.khungGio.length ? "180 ngày tới đã kín" : "Kênh chưa đặt khung giờ");
      else ban.get(k.id)!.add(d.lich);
    }
  return kq;
}
