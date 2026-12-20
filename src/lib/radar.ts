// Kho dữ liệu Radar đối thủ và bộ tự quét chạy ngay trên máy chủ của Hub (lịch ở LICH, khởi động từ instrumentation.ts).
// Lưu ở radar.json trong thư mục lưu trữ riêng (như KPI và tài liệu): KHÔNG nằm trên GitHub.
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { CONG_TY, LICH, radarRong, type AppCty, type BanAndroid, type BanIos, type BanPhatHanh, type DuLieuRadar, type LichHien, type MaNguon, type Phi, type TinTuyen } from "@/lib/radar-chung";
import { TRANG_PHI, docBao, docPhi, docTuyen, docWeb, khoaLink, loaiBai, mayChu, type KetQuaDoc, type KetQuaTuyen } from "@/lib/radar-nguon";

const THU_MUC = process.env.HUB_THU_MUC_LUU || path.join(process.cwd(), "du-lieu-luu");
const TEP = path.join(THU_MUC, "radar.json");

export async function docRadar(): Promise<DuLieuRadar> {
  try {
    return { ...radarRong(), ...(JSON.parse(await readFile(TEP, "utf8")) as Partial<DuLieuRadar>) };
  } catch {
    return radarRong();
  }
}
async function ghi(d: DuLieuRadar) {
  await mkdir(THU_MUC, { recursive: true });
  const tam = `${TEP}.${randomBytes(4).toString("hex")}.tam`;
  await writeFile(tam, JSON.stringify(d));
  // Trên Windows, tệp đang có người đọc thì đổi tên bị từ chối trong chốc lát: thử lại vài lần
  for (let lan = 0; ; lan++) {
    try {
      return await rename(tam, TEP);
    } catch (e) {
      if (lan >= 5) {
        await rm(tam, { force: true });
        throw e;
      }
      await new Promise((r) => setTimeout(r, 80 * (lan + 1)));
    }
  }
}
// Next gói mỗi route một bản mã riêng, nên trạng thái dùng chung phải đặt ở globalThis:
// hàng đợi ghi tệp và cờ "đang quét" để hai nơi không quét hay ghi chồng lên nhau
type ChungRadar = { hangDoi: Promise<unknown>; dangQuet: Promise<void> | null; buoc: string | null; hen: boolean };
const chung = ((globalThis as { __radar?: ChungRadar }).__radar ??= { hangDoi: Promise.resolve(), dangQuet: null, buoc: null, hen: false });
function lanLuot<T>(viec: () => Promise<T>): Promise<T> {
  const kq = chung.hangDoi.then(viec, viec);
  chung.hangDoi = kq.catch(() => {});
  return kq;
}

const ngayVN = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);

// Gộp lịch sử phát hành theo phiên bản: store chỉ giữ 25 bản gần nhất, Hub giữ lại cả các bản cũ hơn đã đọc
function gopLichSu(cu: BanPhatHanh[] = [], moi: BanPhatHanh[] = []) {
  const m = new Map(cu.map((b) => [b.phienBan, b]));
  for (const b of moi) m.set(b.phienBan, b);
  return [...m.values()].sort((a, b) => (b.ngay ?? "").localeCompare(a.ngay ?? "")).slice(0, 300);
}
function gopApp(cu: AppCty | undefined, moi: AppCty): AppCty {
  const ios = moi.ios ? { ...moi.ios, bieuTuong: moi.ios.bieuTuong ?? cu?.ios?.bieuTuong ?? null, lichSu: gopLichSu(cu?.ios?.lichSu, moi.ios.lichSu) } : (cu?.ios ?? null);
  const moc = new Map([...(cu?.moc ?? []), ...moi.moc].map((x) => [x.ngay, x]));
  return { ios, android: moi.android ?? cu?.android ?? null, moc: [...moc.values()].sort((a, b) => a.ngay.localeCompare(b.ngay)).slice(-120) };
}

// Nạp một gói dữ liệu (biểu phí, ma trận, tuyển dụng…). Phần nào có trong gói thì thay phần đó, phần khác giữ nguyên.
// Phí hoặc lãi margin khác bản đang có thì tự ghi thành một tin thay đổi.
const laDoiTuong = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const phanTram = (x: number) => `${x.toLocaleString("vi-VN", { maximumFractionDigits: 3 })}%`;

export function napRadar(goi: unknown): Promise<{ loi: string } | { phan: string[]; doiPhi: number }> {
  return lanLuot(async () => {
    if (!laDoiTuong(goi)) return { loi: "Tệp không đúng định dạng Radar (cần một đối tượng JSON)." };
    const d = await docRadar();
    const g = goi as Partial<DuLieuRadar>;
    const ma = new Set(CONG_TY.map((c) => c.ma));
    const phan: string[] = [];
    let doi = 0;
    if (laDoiTuong(g.phi)) {
      for (const [cty, p] of Object.entries(g.phi)) {
        if (!ma.has(cty) || !laDoiTuong(p)) continue;
        const cu = d.phi[cty];
        const moi: Phi = { ...p };
        for (const [k, ten] of [["online", "Phí giao dịch online"], ["margin", "Lãi margin"]] as const) {
          const truoc = cu?.[k];
          const sau = p[k];
          // Số máy đọc thẳng từ trang biểu phí luôn mới hơn tệp nạp tay
          if (cu && TRANG_PHI.some((t) => t.cty === cty && d.trangPhi[`${t.url}#${k}`])) {
            moi[k] = cu[k];
            moi[`${k}Chu`] = cu[`${k}Chu`];
            moi.may = cu.may;
            continue;
          }
          if (truoc == null || sau == null || truoc === sau) continue;
          d.doiPhi.push({ ngay: ngayVN(), cty, chu: `${ten}: ${phanTram(truoc)} → ${phanTram(sau)}`, nguon: p.nguon ?? "Biểu phí công ty" });
          doi++;
        }
        d.phi[cty] = moi;
      }
      phan.push("biểu phí");
    }
    if (laDoiTuong(g.app)) {
      for (const [cty, a] of Object.entries(g.app)) {
        if (!ma.has(cty) || !laDoiTuong(a)) continue;
        const cu = d.app[cty];
        const goiMoi: AppCty = { ios: a.ios ?? null, android: a.android ?? null, moc: Array.isArray(a.moc) ? a.moc : [] };
        // Gói nạp cũ hơn bản máy chủ vừa quét thì chỉ bổ sung lịch sử, không đè phiên bản đang có
        d.app[cty] = cu?.ios && (cu.ios.ngay ?? "") >= (goiMoi.ios?.ngay ?? "") ? gopApp(goiMoi, cu) : gopApp(cu, goiMoi);
      }
      phan.push("ứng dụng");
    }
    if (laDoiTuong(g.thiPhan) && laDoiTuong(g.thiPhan.o)) {
      d.thiPhan = g.thiPhan;
      phan.push("thị phần");
    }
    if (Array.isArray(g.maTran)) {
      d.maTran = g.maTran;
      d.ngayMaTran = g.ngayMaTran ?? ngayVN();
      phan.push("ma trận tính năng");
    }
    if (Array.isArray(g.tuyen)) {
      // Chỉ thêm tin chưa có, không đè lên tin máy chủ tự đọc được
      const co = new Set(d.tuyen.map((t) => khoaLink(t.link)));
      d.tuyen.push(...g.tuyen.filter((t) => laDoiTuong(t) && typeof t.link === "string" && t.link.startsWith("https://") && !co.has(khoaLink(t.link))));
      if ((g.ngayTuyen ?? "") > (d.ngayTuyen ?? "")) d.ngayTuyen = g.ngayTuyen!;
      phan.push("tuyển dụng");
    }
    if (Array.isArray(g.khoangTrong)) {
      d.khoangTrong = g.khoangTrong;
      phan.push("khoảng trống");
    }
    if (laDoiTuong(g.tomTat)) {
      d.tomTat = { ...d.tomTat, ...g.tomTat };
      phan.push("tóm tắt");
    }
    if (!phan.length) return { loi: "Tệp không có phần dữ liệu nào Radar nhận được." };
    await ghi(d);
    return { phan, doiPhi: doi };
  });
}

// ---- Quét store. Chỉ đọc trang công khai, nói rõ mình là ai, mỗi lượt khoảng 25 trang, mỗi tuần một lần ----
const UA = "DigitalHub-Radar/1.0 (doc trang ung dung cong khai, moi tuan mot lan)";
const tai = (url: string) => fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "vi" }, signal: AbortSignal.timeout(20_000), cache: "no-store" });
const tron = (x: unknown) => (typeof x === "number" ? Math.round(x * 100) / 100 : null);
const boNhay = (s: string) => {
  try {
    return JSON.parse(`"${s}"`) as string;
  } catch {
    return s;
  }
};

function lichSuIos(trang: string): BanPhatHanh[] {
  const re = /\{"\$kind":"TitledParagraph","text":"((?:[^"\\]|\\.)*)","style":"detail"[^}]*?"primarySubtitle":"([^"]*)","secondarySubtitle":"([^"]*)"\}/g;
  return [...trang.matchAll(re)].map((m) => {
    const n = new Date(m[3]);
    return {
      phienBan: m[2].replace(/^(Version|Phiên bản)\s*/i, ""),
      ngay: Number.isNaN(n.getTime()) ? null : n.toISOString().slice(0, 10),
      ghiChu: boNhay(m[1]).replace(/\r/g, "").trim().slice(0, 1200) || null,
    };
  });
}

type KetQuaStore = {
  trackId: number;
  version?: string;
  currentVersionReleaseDate?: string;
  releaseNotes?: string;
  averageUserRating?: number;
  userRatingCount?: number;
  artworkUrl512?: string;
  artworkUrl100?: string;
  screenshotUrls?: string[];
};

async function quetIos(x: KetQuaStore | undefined, id: string): Promise<BanIos | null> {
  if (!x) return null;
  const lichSu = await tai(`https://apps.apple.com/vn/app/id${id}`)
    .then((r) => (r.ok ? r.text() : ""))
    .then(lichSuIos)
    .catch((): BanPhatHanh[] => []);
  const ngay = x.currentVersionReleaseDate?.slice(0, 10) ?? null;
  if (x.version && !lichSu.some((b) => b.phienBan === x.version)) lichSu.unshift({ phienBan: x.version, ngay, ghiChu: x.releaseNotes?.trim().slice(0, 1200) ?? null });
  return {
    phienBan: x.version ?? null,
    ngay,
    diem: tron(x.averageUserRating),
    soDanhGia: x.userRatingCount ?? null,
    bieuTuong: (x.artworkUrl512 ?? x.artworkUrl100)?.replace(/\/\d+x\d+bb\.\w+$/, "/128x128bb.png") ?? null,
    anh: (x.screenshotUrls ?? []).slice(0, 8).map((u) => u.replace(/\/\d+x\d+[a-z]*\.(jpg|png|webp)$/i, "/400x0w.webp")),
    lichSu,
  };
}

async function quetAndroid(id: string): Promise<BanAndroid | null> {
  const r = await tai(`https://play.google.com/store/apps/details?id=${id}&hl=vi&gl=VN`);
  if (!r.ok) return null;
  const s = await r.text();
  const m = /\[\[\["(\d[\w.\-]*)"\]\],/.exec(s);
  const ngay = m && /\[\["(\d{1,2}) thg (\d{1,2}), (\d{4})",\[\d+/.exec(s.slice(m.index, m.index + 6000));
  const diem = /aria-label="Được xếp hạng ([\d,]+) sao/.exec(s)?.[1]?.replace(",", ".");
  return {
    phienBan: m?.[1] ?? null,
    ngay: ngay ? `${ngay[3]}-${ngay[2].padStart(2, "0")}-${ngay[1].padStart(2, "0")}` : null,
    diem: diem ? Number(diem) : null,
    soDanhGia: />([\d,.]+\s*(?:N|Tr)?)\s*bài đánh giá</.exec(s)?.[1]?.trim() ?? null,
    luotTai: />([\d.,]+\s*(?:N|Tr|K)?\+)<\/div><div[^>]*>Lượt tải/.exec(s)?.[1] ?? null,
  };
}

async function quetApp(): Promise<{ moi: number; loi: string[]; duoc: boolean }> {
  const ngay = ngayVN();
  const loi: string[] = [];
  const tra = await tai(`https://itunes.apple.com/lookup?id=${CONG_TY.map((c) => c.ios).join(",")}&country=vn`)
    .then((r) => r.json() as Promise<{ results?: KetQuaStore[] }>)
    .catch(() => ({ results: [] as KetQuaStore[] }));
  const theoId = new Map((tra.results ?? []).map((x) => [String(x.trackId), x]));
  const moi: Record<string, AppCty> = {};
  const cho = [...CONG_TY];
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      for (let c = cho.shift(); c; c = cho.shift()) {
        const [ios, android] = await Promise.all([quetIos(theoId.get(c.ios), c.ios).catch(() => null), quetAndroid(c.android).catch(() => null)]);
        if (!ios) loi.push(`${c.ten}: App Store`);
        if (!android?.phienBan) loi.push(`${c.ten}: Google Play`);
        moi[c.ma] = { ios, android, moc: ios ? [{ ngay, diem: ios.diem, soDanhGia: ios.soDanhGia }] : [] };
      }
    }),
  );
  const soMoi = await sua((d) => {
    let n = 0;
    for (const [cty, a] of Object.entries(moi)) {
      if (a.ios?.phienBan && a.ios.phienBan !== d.app[cty]?.ios?.phienBan) n++;
      d.app[cty] = gopApp(d.app[cty], a);
    }
    return n;
  });
  return { moi: soMoi, loi, duoc: Object.values(moi).some((a) => a.ios) };
}

// Đọc, sửa rồi ghi lại trong cùng một lượt của hàng đợi
const sua = <T>(viec: (d: DuLieuRadar) => T): Promise<T> =>
  lanLuot(async () => {
    const d = await docRadar();
    const kq = viec(d);
    await ghi(d);
    return kq;
  });

const tu = (s: string) => new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
function giongNhau(a: string, b: string) {
  const [x, y] = [tu(a), tu(b)];
  const chungNhau = [...x].filter((t) => y.has(t)).length;
  return chungNhau / (x.size + y.size - chungNhau || 1);
}
// Hai tiêu đề kể cùng một chuyện: giống quá nửa, hoặc câu ngắn nằm gần trọn trong câu dài
function cungChuyen(a: string, b: string) {
  const gon = (s: string) => s.replace(/\bCEO\b/g, "tổng giám đốc");
  const [x, y] = [tu(gon(a)), tu(gon(b))];
  const chungNhau = [...x].filter((t) => y.has(t)).length;
  return giongNhau(gon(a), gon(b)) >= 0.5 || (Math.min(x.size, y.size) >= 6 && chungNhau / Math.min(x.size, y.size) >= 0.85);
}
const cachNgay = (a: string, b: string) => Math.abs(+new Date(a) - +new Date(b)) / 86400e3;

// Thêm bài mới; nhiều báo cùng đưa một chuyện thì gộp làm một tin, ghi đủ tên nguồn
function gopBai(d: DuLieuRadar, kq: KetQuaDoc): number {
  const thay = new Set(d.daThay);
  const cuNhat = new Date(Date.now() - 180 * 86400e3).toISOString().slice(0, 10);
  let n = 0;
  for (const b of [...kq.bai].sort((x, y) => (x.ngay ?? "").localeCompare(y.ngay ?? ""))) {
    if (thay.has(b.link) || !b.ngay || b.ngay < cuNhat) continue;
    const trung = d.bai.find((x) => x.link === b.link || (x.cty === b.cty && cachNgay(x.ngay, b.ngay!) <= 5 && cungChuyen(x.tieuDe, b.tieuDe)));
    if (trung) {
      if (!trung.nguon.split(", ").includes(b.nguon)) trung.nguon += `, ${b.nguon}`;
      continue;
    }
    d.bai.push({ ...b, ngay: b.ngay });
    n++;
  }
  const linkMoi = [...new Set(kq.daDoc)].filter((l) => !thay.has(l));
  d.soBaiDoc += linkMoi.length;
  d.daThay = [...d.daThay, ...linkMoi].slice(-8000);
  d.bai = d.bai.sort((a, b) => b.ngay.localeCompare(a.ngay)).slice(0, 1500);
  return n;
}

function gopTuyen(d: DuLieuRadar, kq: KetQuaTuyen): number {
  const homNay = ngayVN();
  const lanDau = !d.lich.tuyen?.luc;
  const thay = new Set<string>();
  const ds = d.tuyen;
  let n = 0;
  for (const t of kq.tin) {
    const khoa = khoaLink(t.link);
    const cu = ds.find((x) => khoaLink(x.link) === khoa);
    if (cu) {
      // Ngày đăng lần đầu đọc được thì giữ, vì trang công ty không ghi ngày
      Object.assign(cu, { ...t, ngay: cu.ngay < t.ngay ? cu.ngay : t.ngay, dau: cu.dau, dong: undefined });
      thay.add(khoa);
      continue;
    }
    // Cùng một vị trí đăng ở hai nơi: giữ bản đọc trước (trang của chính công ty)
    if (ds.some((x) => !x.dong && x.cty === t.cty && mayChu(x.link) !== mayChu(t.link) && giongNhau(x.chucDanh, t.chucDanh) >= 0.6)) continue;
    // Lượt đọc đầu tiên: trang không ghi ngày đăng thì không biết tin mới hay cũ, nên không coi là mới
    ds.push({ ...t, dau: !lanDau ? homNay : t.ngay < homNay ? t.ngay : "2000-01-01" });
    thay.add(khoa);
    n++;
  }
  const phu = new Set(kq.phu);
  for (const t of ds) {
    if (t.dong) continue;
    const matTin = phu.has(`${t.cty}|${mayChu(t.link)}`) && !thay.has(khoaLink(t.link));
    // Tin không ghi hạn và không nằm trong danh sách nào đọc trọn được: quá 45 ngày coi như hết
    const quaLau = !t.den && !thay.has(khoaLink(t.link)) && cachNgay(t.ngay, homNay) > 45;
    if (matTin || quaLau || (t.den && t.den < homNay)) t.dong = homNay;
  }
  // Tin vừa đóng mà công ty vẫn còn tin mở gần như y hệt (đăng lại) thì bỏ hẳn, không báo là đã đóng
  d.tuyen = ds.filter((t) => t.dong !== homNay || !ds.some((x) => !x.dong && x.cty === t.cty && giongNhau(x.chucDanh, t.chucDanh) >= 0.6)).sort((a, b) => b.ngay.localeCompare(a.ngay)).slice(0, 2000);
  d.ngayTuyen = homNay;
  return n;
}

async function quetPhi() {
  const kq = await docPhi();
  const homNay = ngayVN();
  const moi = await sua((d) => {
    let n = 0;
    for (const { trang, so, dong } of kq.trang) {
      const nguon = `Website ${CONG_TY.find((c) => c.ma === trang.cty)?.ten} · ${trang.ten}`;
      let doiSo = false;
      for (const [k, ten] of [["online", "Phí giao dịch online"], ["margin", "Lãi margin"]] as const) {
        const sau = so[k];
        if (sau == null) continue;
        const p: Phi = (d.phi[trang.cty] ??= { online: null, onlineChu: "", margin: null, marginChu: "", ngay: homNay, nguon: "Biểu phí trên web công ty" });
        // Chỉ báo "đổi phí" khi khác với chính số máy đọc lần trước; số khảo sát tay có thể tính theo cách khác
        const khoa = `${trang.url}#${k}`;
        const truoc = d.trangPhi[khoa] ? Number(d.trangPhi[khoa][0]) : null;
        d.trangPhi[khoa] = [String(sau)];
        if (p[k] !== sau || (truoc != null && truoc !== sau)) {
          p[k] = sau;
          p[`${k}Chu`] = `Đọc từ trang “${trang.ten}” ngày ${homNay.split("-").reverse().join("/")}${truoc != null ? `; trước đó ${phanTram(truoc)}` : ""}`;
          if (truoc != null && truoc !== sau) {
            d.doiPhi.push({ ngay: homNay, cty: trang.cty, chu: `${ten}: ${phanTram(truoc)} → ${phanTram(sau)}`, nguon, link: trang.url });
            doiSo = true;
            n++;
          }
        }
        p.ngay = homNay;
        p.may = homNay;
      }
      const cu = d.trangPhi[trang.url];
      if (trang.theoDoi && dong.length) {
        const them = dong.filter((x) => !cu?.includes(x));
        const bo = (cu ?? []).filter((x) => !dong.includes(x));
        if (cu && !doiSo && (them.length || bo.length)) {
          d.doiPhi.push({ ngay: homNay, cty: trang.cty, chu: `Trang "${trang.ten}" vừa đổi nội dung`, nguon, link: trang.url, chiTiet: [...them.map((x) => `Mới: ${x}`), ...bo.map((x) => `Bỏ: ${x}`)].slice(0, 8) });
          n++;
        }
        d.trangPhi[trang.url] = dong;
      }
    }
    return n;
  });
  return { moi, loi: kq.loi, duoc: kq.trang.length > 0 };
}

const VIEC: Record<MaNguon, () => Promise<{ moi: number; loi: string[]; duoc: boolean }>> = {
  app: quetApp,
  phi: quetPhi,
  bao: async () => {
    const kq = await docBao();
    return { moi: await sua((d) => gopBai(d, kq)), loi: kq.loi, duoc: kq.docDuoc > 0 };
  },
  web: async () => {
    const kq = await docWeb(new Set((await docRadar()).daThay));
    return { moi: await sua((d) => gopBai(d, kq)), loi: kq.loi, duoc: kq.docDuoc > 0 };
  },
  tuyen: async () => {
    const kq = await docTuyen(new Map((await docRadar()).tuyen.filter((t) => !t.dong).map((t) => [khoaLink(t.link), t])));
    return { moi: await sua((d) => gopTuyen(d, kq)), loi: kq.loi, duoc: kq.docDuoc > 0 };
  },
};

const giay = () => Math.floor(Date.now() / 1000);
// Nguồn đến hạn: đã quá số ngày trong lịch; lần vừa rồi hỏng thì 6 giờ sau mới thử lại
export const denHan = (d: DuLieuRadar): MaNguon[] =>
  LICH.filter(({ ma, ky }) => {
    const l = d.lich[ma];
    return !l || (giay() - (l.luc ?? 0) >= ky * 86400 - 1800 && (l.luc === l.thu || giay() - l.thu > 6 * 3600));
  }).map((x) => x.ma);

const gioVN = (g: number) => {
  const s = new Date((g + 7 * 3600) * 1000).toISOString();
  return `${s.slice(11, 16)} ngày ${s.slice(8, 10)}/${s.slice(5, 7)}`;
};
export function lichHien(d: DuLieuRadar): LichHien[] {
  const den = new Set(denHan(d));
  return LICH.map(({ ma, ten, ky }) => {
    const l = d.lich[ma];
    return { ma, ten, ky, luc: l?.luc ? gioVN(l.luc) : null, sau: den.has(ma) ? null : gioVN(l!.luc === l!.thu ? l!.thu + ky * 86400 : l!.thu + 6 * 3600), moi: l?.moi ?? 0, loi: l?.loi ?? [] };
  });
}

export const trangThaiQuet = () => ({ dang: !!chung.dangQuet, buoc: chung.buoc });

// Quét lần lượt các nguồn. Đang quét dở thì dùng chung lượt đó, không chạy chồng.
export function quetRadar(nguon: readonly MaNguon[] = LICH.map((x) => x.ma)): Promise<void> {
  chung.dangQuet ??= (async () => {
    for (const ma of nguon) {
      chung.buoc = LICH.find((x) => x.ma === ma)!.ten;
      const kq = await VIEC[ma]().catch((e) => {
        console.error("Radar: lỗi khi quét", ma, e);
        return { moi: 0, loi: ["Không đọc được"], duoc: false };
      });
      const thu = giay();
      await sua((d) => {
        d.lich[ma] = { luc: kq.duoc ? thu : (d.lich[ma]?.luc ?? null), thu, moi: kq.moi, loi: kq.loi };
      });
    }
  })().finally(() => {
    chung.dangQuet = null;
    chung.buoc = null;
  });
  return chung.dangQuet;
}

export async function quetDenHan() {
  const ds = denHan(await docRadar());
  if (ds.length) await quetRadar(ds);
}
// Đồng hồ của máy chủ: một phút sau khi khởi động, rồi cứ 30 phút xem nguồn nào đến hạn
export function henLich() {
  if (chung.hen) return;
  chung.hen = true;
  const chay = () => quetDenHan().catch((e) => console.error("Radar: lịch tự quét lỗi", e));
  setTimeout(chay, 60_000).unref();
  setInterval(chay, 30 * 60_000).unref();
}

// Thêm tay một tin thấy trên LinkedIn, Facebook… (các nơi không cho máy đọc tự động)
export async function themTay(x: unknown): Promise<{ loi: string } | { ok: true }> {
  if (!laDoiTuong(x)) return { loi: "Thiếu dữ liệu." };
  const chu = (k: string, n: number) => (typeof x[k] === "string" ? (x[k] as string).replace(/\s+/g, " ").trim().slice(0, n) : "");
  const [cty, tieuDe, link] = [chu("cty", 40), chu("tieuDe", 240), chu("link", 600)];
  if (!cty || tieuDe.length < 5) return { loi: "Cần chọn công ty và ghi tiêu đề." };
  if (!/^https:\/\/[^\s"<>]+$/.test(link)) return { loi: "Đường dẫn cần bắt đầu bằng https://" };
  const ngay = ngayVN();
  return sua((d) => {
    if (d.bai.some((b) => b.link === link) || d.tuyen.some((t) => t.link === link)) return { loi: "Đường dẫn này đã có trong Radar." };
    if (x.loai === "tuyen") d.tuyen.unshift({ cty, chucDanh: tieuDe, nhom: "", cap: "", noi: chu("noi", 40), ngay, dau: ngay, den: null, luong: "Thương lượng", link } satisfies TinTuyen);
    else d.bai.unshift({ link, cty, tieuDe, ngay, nguon: `${mayChu(link)} (thêm tay)`, loai: loaiBai(tieuDe) });
    return { ok: true as const };
  });
}
