// Tìm kiếm chung cho cả Hub: tệp trong kho (kể cả chữ bên trong), trang, skill, repo, tool AI, tin radar, agent, quy trình.
// Chữ của mỗi tệp được đọc một lần rồi cất ở <kho>/chi-muc/<id>.json; tệp đổi thì đọc lại, tệp xoá thì xoá theo.
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { BO_DU_AN, REPO, SKILL, SKILL_CA_NHAN, SKILL_MIEN_PHI, SKILL_NGOAI, TOOL_AI } from "@/lib/du-lieu";
import { docChu } from "@/lib/doc-chu";
import { kieuXem, laTepSoan, MO_TRONG_TRINH_DUYET, ngayVN, nhanSoan, tenGon } from "@/lib/hien-tep";
import { docMucLuc, docTep, duongChiMuc, THU_MUC_CHI_MUC, type Muc, type TepRieng } from "@/lib/kho-rieng";
import { NHOM_MENU } from "@/lib/menu";
import { docQuyTrinh } from "@/lib/quy-trinh";
import { docRadar } from "@/lib/radar";
import { locTin, ngayGon, tenCty } from "@/lib/radar-chung";
import { docSoAgent } from "@/lib/so-agent";
import { choDuTu, phang, tachTu, type KetQua, type NhomKetQua, type TraLoiTim, type Tu } from "@/lib/tim-chung";

// ---- Chữ trong tệp ----
const BAN = 2; // tăng lên khi đổi cách đọc chữ để đọc lại từ đầu
type ChiMuc = { khoa: string; chu: string };
const khoaTep = (t: TepRieng) => `${BAN}|${t.ngay}|${t.kichThuoc}`;
// Giữ bản không dấu trong bộ nhớ để tìm nhanh; chữ gốc chỉ đọc từ đĩa khi cần trích đoạn
const nho = new Map<string, { khoa: string; phang: string }>();
const docChiMuc = async (id: string) => JSON.parse(await readFile(duongChiMuc(id), "utf8").catch(() => "null")) as ChiMuc | null;

let dangDoc: Promise<void> | null = null;
const canDoc = (ds: TepRieng[]) => ds.filter((t) => nho.get(t.id)?.khoa !== khoaTep(t));

async function docMoi() {
  const ml = await docMucLuc();
  const ds = tatCa(ml).map((x) => x.t);
  const con = new Set(ds.map((t) => t.id));
  for (const id of nho.keys()) if (!con.has(id)) nho.delete(id);
  await mkdir(THU_MUC_CHI_MUC, { recursive: true });
  for (const x of await readdir(THU_MUC_CHI_MUC)) if (!con.has(x.replace(/\.json$/, ""))) await rm(path.join(THU_MUC_CHI_MUC, x), { force: true });
  for (const t of canDoc(ds)) {
    const khoa = khoaTep(t);
    let cm = await docChiMuc(t.id).catch(() => null);
    if (cm?.khoa !== khoa) {
      // Tệp hỏng hoặc đặt mật khẩu thì coi như không có chữ, vẫn tìm được theo tên
      const f = await docTep(t.id);
      cm = { khoa, chu: f ? await docChu(t.loai, f.noiDung).catch(() => "") : "" };
      if (f) await writeFile(duongChiMuc(t.id), JSON.stringify(cm));
    }
    nho.set(t.id, { khoa, phang: phang(cm.chu) });
    // Nhường chỗ cho các yêu cầu khác giữa hai tệp
    await new Promise((r) => setTimeout(r, 0));
  }
}
const batDauDoc = () =>
  (dangDoc ??= docMoi()
    .catch((e) => console.error("Đọc chữ để tìm kiếm:", e))
    .finally(() => {
      dangDoc = null;
    }));

// ---- Chấm điểm ----
function diemTen(tu: Tu[], ten: string, phu: string) {
  const goc = ten.normalize("NFC");
  const t = phang(goc);
  const c = choDuTu(t, goc, tu, Infinity, true);
  if (c) return c.lien ? (c.tai === 0 ? 90 : 80) : 70;
  // Tên viết liền như "BaoCaoQ3": chấp nhận từ nằm giữa chữ, trừ từ quá ngắn
  if (tu.every((x) => x.chu.length > 2 && t.includes(x.chu) && (!x.dau || goc.toLowerCase().includes(x.dau)))) return 55;
  const ca = `${goc} ${phu}`.normalize("NFC");
  const p = choDuTu(phang(ca), ca, tu, Infinity, true);
  return p ? (p.lien ? 45 : 35) : 0;
}

const TOI_DA_NHOM = 30;
type Cham = { diem: number; phu2: number; kq: KetQua; cho?: { goc: string; viTri: number } };
const xep = (ds: Cham[]) => ds.sort((a, b) => b.diem - a.diem || b.phu2 - a.phu2);
const thanhNhom = (ma: string, ten: string, ds: Cham[]): NhomKetQua => ({ ma, ten, tong: ds.length, ds: xep(ds).slice(0, TOI_DA_NHOM).map((x) => x.kq) });

const MUC_TEN: Record<Muc | "kpi", string> = { "bao-cao": "Báo cáo", "tai-lieu": "Tài liệu", data: "Data", kpi: "KPI Digital" };
const tatCa = (ml: Awaited<ReturnType<typeof docMucLuc>>): { t: TepRieng; muc: Muc | "kpi" }[] => [
  ...(["tai-lieu", "bao-cao", "data"] as const).flatMap((muc) => ml[muc].map((t) => ({ t, muc }))),
  ...(ml.kpi ? [{ t: ml.kpi, muc: "kpi" as const }] : []),
];
function noiMo(t: TepRieng, muc: Muc | "kpi"): { href: string; ngoai?: boolean } {
  if (muc === "kpi") return { href: "/kpi-digital" };
  if (muc === "bao-cao") return { href: `/bao-cao/${t.id}` };
  if (laTepSoan(t.loai)) return { href: `/tai-lieu/soan/${t.id}` };
  if (kieuXem(t.loai)) return { href: `/tai-lieu/xem/${t.id}` };
  if (MO_TRONG_TRINH_DUYET.has(t.loai)) return { href: `/tep/${t.id}`, ngoai: true };
  // Loại không xem được trên web: mở đúng thư mục chứa nó thay vì tự tải về
  return { href: `/${muc === "data" ? "du-lieu" : "tai-lieu"}${t.thuMuc ? `?thu-muc=${encodeURIComponent(t.thuMuc)}` : ""}` };
}

// Các từ phải nằm gần nhau (khoảng một câu) mới coi là tệp nói về điều cần tìm
const KHOANG = 160;
async function timTep(tu: Tu[]): Promise<NhomKetQua> {
  const coDau = tu.some((x) => x.dau);
  const ds: Cham[] = [];
  for (const { t, muc } of tatCa(await docMucLuc())) {
    let diem = diemTen(tu, tenGon(t.ten), `${t.moTa ?? ""} ${t.thuMuc ?? ""} ${t.loai}`);
    const chu = nho.get(t.id)?.phang ?? "";
    let c = chu ? choDuTu(chu, null, tu, KHOANG, false) : null;
    // Khớp khi bỏ dấu rồi mới mở chữ gốc: để trích đoạn, và so lại cho đúng dấu nếu người dùng gõ có dấu
    const goc = c ? (await docChiMuc(t.id).catch(() => null))?.chu : null;
    if (goc && coDau) c = choDuTu(chu, goc, tu, KHOANG, false);
    if (c) diem = Math.max(diem, c.lien ? 30 : 15);
    if (!diem) continue;
    ds.push({
      diem,
      phu2: t.ngay,
      cho: c && goc ? { goc, viTri: c.tai } : undefined,
      kq: { ten: tenGon(t.ten), nhan: nhanSoan(t.loai) ?? t.loai.toUpperCase(), phu: [MUC_TEN[muc], t.thuMuc, ngayVN(t.ngay)].filter(Boolean).join(" · "), ...noiMo(t, muc) },
    });
  }
  // Trích đoạn chữ quanh chỗ tìm thấy, chỉ cho các kết quả sẽ hiện
  for (const x of xep(ds).slice(0, TOI_DA_NHOM)) {
    if (!x.cho) continue;
    const { goc, viTri } = x.cho;
    const truoc = goc.slice(0, viTri);
    const dauTrang = truoc.lastIndexOf("\f") + 1;
    const cuoi = goc.indexOf("\f", viTri);
    const dau = Math.max(dauTrang, viTri - 60);
    const het = Math.min(cuoi < 0 ? goc.length : cuoi, viTri + 170);
    // Cắt ở khoảng trắng để không đứt giữa chữ
    const cach = dau > dauTrang ? goc.indexOf(" ", dau) + 1 : dau;
    const a = cach <= viTri ? cach : dau;
    x.kq.doan = `${a > dauTrang ? "…" : ""}${goc.slice(a, het).trim()}${het < goc.length ? "…" : ""}`;
    if (goc.includes("\f")) x.kq.trang = truoc.split("\f").length;
  }
  return thanhNhom("tep", "Tài liệu, báo cáo, dữ liệu", ds);
}

type Muc2 = { ten: string; phu: string; tim?: string; href: string; ngoai?: boolean; uuTien?: number };
const timTrong = (tu: Tu[], ma: string, ten: string, ds: Muc2[]) =>
  thanhNhom(
    ma,
    ten,
    ds.flatMap(({ tim, uuTien, ...kq }) => {
      const diem = diemTen(tu, kq.ten, `${kq.phu} ${tim ?? ""}`);
      return diem ? [{ diem, phu2: uuTien ?? 0, kq }] : [];
    }),
  );

const TRANG: Muc2[] = [{ ten: "Trung tâm", phu: "Trang chủ của Hub", href: "/" }, ...NHOM_MENU.flatMap((n) => n.muc.map((x) => ({ ten: x.ten, phu: x.moTa, href: x.href })))];
const DS_SKILL: Muc2[] = [
  ...BO_DU_AN.map((s) => ({ ten: s.tieuDe, phu: s.moTa, tim: s.ten, href: `/kho-skill/bo/${s.ten}`, uuTien: 4 })),
  ...SKILL.map((s) => ({ ten: s.ten, phu: s.moTa, href: `/kho-skill/${s.ten}`, uuTien: 3 })),
  ...SKILL_MIEN_PHI.map((s) => ({ ten: s.tieuDe, phu: s.moTa, tim: `${s.ten} ${s.nhom}`, href: `/kho-skill/mien-phi/${s.ten}`, uuTien: 2 })),
  ...SKILL_NGOAI.map((s) => ({ ten: s.ten, phu: s.moTa, tim: s.nguon, href: "/kho-skill?nguon=tron-goi", uuTien: 1 })),
  ...SKILL_CA_NHAN.map((s) => ({ ten: s.tieuDe, phu: s.moTa, tim: `${s.ten} ${s.nhom}`, href: "/kho-skill?nguon=ca-nhan" })),
];
const DS_REPO: Muc2[] = REPO.map((r) => ({ ten: r.ten, phu: r.moTa, href: `/kho-repo/${r.duong}`, uuTien: r.sao }));
const DS_TOOL: Muc2[] = TOOL_AI.map((t) => ({ ten: t.ten, phu: t.moTa, tim: t.nhom, href: t.link, ngoai: true }));

export async function timChung(cau: string): Promise<TraLoiTim> {
  const doc = batDauDoc();
  const tu = tachTu(cau);
  // Lần đầu sau khi máy chủ khởi động phải đọc lại chữ của mọi tệp: chờ một chút, chưa xong thì trả phần đã có
  await Promise.race([doc, new Promise((r) => setTimeout(r, 1500))]);
  const conDoc = canDoc(tatCa(await docMucLuc()).map((x) => x.t)).length;
  if (!tu.length) return { nhom: [], conDoc };
  const [tep, radar, agent, quyTrinh] = await Promise.all([timTep(tu), docRadar(), docSoAgent(), docQuyTrinh()]);
  const nhom = [
    timTrong(tu, "trang", "Trang trong Hub", TRANG),
    tep,
    timTrong(tu, "radar", "Radar đối thủ", locTin(radar).tin.map((t) => ({ ten: t.tieuDe, phu: `${tenCty(t.cty)} · ${t.loai} · ${ngayGon(t.ngay)}`, tim: t.chiTiet.join(" "), href: t.link ?? "/radar", ngoai: !!t.link, uuTien: Date.parse(t.ngay) || 0 }))),
    timTrong(tu, "agent", "Agent và quy trình", [
      ...agent.map((a) => ({ ten: a.ten, phu: a.viec, tim: `${a.nhom} ${a.phuTrach}`, href: `/so-agent/${a.id}`, uuTien: 1 })),
      ...quyTrinh.map((q) => ({ ten: q.ten, phu: q.moTa || "Quy trình", href: `/quy-trinh/${q.id}` })),
    ]),
    timTrong(tu, "skill", "Kho skill", DS_SKILL),
    timTrong(tu, "repo", "Kho repo", DS_REPO),
    timTrong(tu, "tool", "Tool AI", DS_TOOL),
  ].filter((n) => n.tong);
  return { nhom, conDoc };
}
