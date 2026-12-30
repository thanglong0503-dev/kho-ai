// Kho của mục Đăng bài: kênh, bài, video. Dữ liệu ghi vào thư mục lưu trữ riêng (không vào repo, vì repo công khai).
// Luật chốt chặn nằm ở đây, không nằm ở giao diện:
// - chỉ bài đang "chờ duyệt" mới duyệt được, và phải đúng phiên bản người duyệt đang xem;
// - sửa nội dung sau khi duyệt thì bài quay về bản nháp; chỉ đổi giờ thì giữ nguyên trạng thái;
// - chỉ bài đã duyệt mới đánh dấu đã đăng được;
// - bài có câu kêu gọi mua bán hay hứa hẹn kết quả thì người duyệt phải xác nhận đã đọc, và không duyệt hàng loạt được;
// - đang dừng khẩn cấp thì không ghi nhận đăng bài nào;
// - danh sách thành viên có người duyệt thì phải chọn đúng một người trong số đó mới duyệt được.
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { chuyenTepTam, loaiTep } from "@/lib/kho-rieng";
import {
  CHU_DOC_TOI_DA, DS_COT, DS_NEN, DUOI_ANH, DUOI_TIENG, DUOI_VIDEO, MODEL, NEN, QUYEN_GIONG, THONG_SO, boDau, congNgay, dangDauTien, daDangHet, dichMoi, doiPhatAm, gioDaCo, khungKe, laAnh, laLoaiMau, laVideo, loiBai, lichKhung, maKenhYoutube, maVideoYoutube, ngayCua, nenCua, tuNgayGio,
  type Bai, type Cot, type Dich, type GiongDoc, type Kenh, type KhoDang, type Nen, type QuyenGiong, type SoLieu, type TaiKhoan, type TepDang, type ThongSo, type TomTat,
} from "@/lib/dang-bai-chung";
import { canhBao, cauNang, lanDung, soatRuiRo, timTrung } from "@/lib/dang-bai-soat";
import { LoiNgoai, docTiengEleven, soKenhYoutube, soVideoYoutube } from "@/lib/dang-bai-ngoai";

const GOC = path.join(process.env.HUB_THU_MUC_LUU || path.join(process.cwd(), "du-lieu-luu"), "dang-bai");
const TEP = path.join(GOC, "dang-bai.json");
export const duongVideo = (id: string) => path.join(GOC, "tep", id);

const KENH_TRONG = { giong: null, giongVan: "", chanBai: "" };
const KENH_DAU: Kenh[] = [
  { id: "academy", ten: "MAPS Academy", mau: "#043b72", moTa: "Kiến thức đầu tư", ...KENH_TRONG, khungGio: [] },
  { id: "ban-tin", ten: "Bản tin thị trường", mau: "#cb6015", moTa: "Nhịp Thị Trường mỗi sáng", ...KENH_TRONG, khungGio: [{ thu: [1, 2, 3, 4, 5], gio: "09:30" }] },
  { id: "tui-tien", ten: "Kinh tế Túi Tiền", mau: "#1b7f5a", moTa: "Kinh tế gần với chi tiêu hằng ngày", ...KENH_TRONG, khungGio: [] },
];

const TRONG = (): KhoDang => ({ kenh: structuredClone(KENH_DAU), bai: [], tep: [], taiKhoan: [], thanhVien: [], yTuong: [], giong: [], phatAm: [], kpi: { tuNgay: "2027-01-01", mucTieu: 2000, kenh: {} }, tuDon: null, dungKhan: [] });

export async function docKho(): Promise<KhoDang> {
  let chu: string;
  try {
    chu = await readFile(TEP, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return TRONG();
    throw e;
  }
  // Tệp hỏng thì báo lỗi, không trả kho rỗng: lần ghi sau sẽ xoá mất dữ liệu thật
  const k = { ...TRONG(), ...(JSON.parse(chu) as KhoDang) };
  // Điều khoản YouTube: số liệu công khai lấy bằng khoá API không được giữ quá 30 ngày nếu không làm mới
  const cu = bay() - 30 * 86400;
  for (const b of k.bai) for (const d of b.dich) if (d.so?.nguon === "youtube" && d.so.luc < cu) d.so = null;
  for (const t of k.taiKhoan) if (t.theoDoi?.nguon === "youtube" && t.theoDoi.luc < cu) t.theoDoi = null;
  return k;
}
async function ghi(k: KhoDang) {
  await mkdir(GOC, { recursive: true });
  const tam = `${TEP}.${randomBytes(4).toString("hex")}.tam`;
  await writeFile(tam, JSON.stringify(k, null, 1));
  await rename(tam, TEP);
}

export class LoiDang extends Error {
  constructor(chu: string, public ma = 400) {
    super(chu);
  }
}
let hangDoi: Promise<unknown> = Promise.resolve();
function sua<T>(viec: (k: KhoDang) => T | Promise<T>): Promise<T> {
  const chay = async () => {
    const k = await docKho();
    const kq = await viec(k);
    const don = tuDon(k);
    await ghi(k);
    for (const id of don) await rm(duongVideo(id), { force: true });
    return kq;
  };
  const kq = hangDoi.then(chay, chay);
  hangDoi = kq.catch(() => {});
  return kq;
}

// Tự dọn: khi người quản lý đã bật, bỏ tệp của bài đăng xong hết quá số ngày đã đặt (chạy kèm mỗi lần ghi kho)
function tuDon(k: KhoDang): string[] {
  if (!k.tuDon) return [];
  const han = Math.floor(Date.now() / 1000) - k.tuDon * 86400;
  const giu = new Set(k.yTuong.filter((y) => y.cot !== "xong").map((y) => y.tep));
  const cu = new Set<string>();
  for (const b of k.bai) {
    const xong = daDangHet(b) && b.dich.every((d) => d.dangLuc! < han);
    for (const id of [b.video, b.bia]) if (id) (xong ? cu : giu).add(id);
  }
  const bo = k.tep.filter((t) => !t.mau && cu.has(t.id) && !giu.has(t.id)).map((t) => t.id);
  if (bo.length) k.tep = k.tep.filter((t) => !bo.includes(t.id));
  return bo;
}

export const bay = () => Math.floor(Date.now() / 1000);
const maMoi = () => randomBytes(6).toString("hex");
const chu = (x: unknown, dai: number) => (typeof x === "string" ? x : "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").slice(0, dai);
const luc = (x: unknown) => (typeof x === "number" && Number.isSafeInteger(x) && x > 1.6e9 && x < 4.1e9 ? x : null);
const soDuong = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && x > 0 && x < 1e6 ? Math.round(x) : null);
const laLink = (s: string) => /^https:\/\/[^\s]+$/i.test(s);
type Vao = Record<string, unknown>;

const timBai = (k: KhoDang, id: unknown) => {
  const b = k.bai.find((x) => x.id === id);
  if (!b) throw new LoiDang("Không tìm thấy bài này, có thể đã bị xoá.", 404);
  return b;
};
const dungBan = (b: Bai, v: unknown) => {
  if (b.v !== v) throw new LoiDang("Bài vừa được người khác sửa. Tải lại trang rồi làm lại.", 409);
};
const danhDau = (b: Bai) => {
  b.v++;
  b.sua = bay();
};
// Claude thao tác qua cổng MCP: tên ghi bằng khóa Symbol nên JSON gửi từ ngoài không giả được
export const TAC_NHAN = Symbol("tac-nhan");
const tenAi = (k: KhoDang, v: Vao) => (v as { [TAC_NHAN]?: string })[TAC_NHAN] ?? nguoi(k, v)?.ten ?? "Chưa chọn tên";
// Tên người đang thao tác (tự chọn trên trang, Hub không xác minh được vì đăng nhập chung)
const nguoi = (k: KhoDang, v: Vao) => k.thanhVien.find((x) => x.id === v.toi);
const ghiNhatKy = (k: KhoDang, b: Bai, v: Vao, viec: string) => {
  b.nhatKy = [...b.nhatKy, { luc: bay(), ai: tenAi(k, v), viec }].slice(-100);
};
const coKenh = (k: KhoDang, id: unknown) => (k.kenh.some((x) => x.id === id) ? String(id) : null);
const coNguoi = (k: KhoDang, id: unknown) => (k.thanhVien.some((x) => x.id === id) ? String(id) : null);

// ---- Kênh ----
export const luuKenh = (v: Vao) =>
  sua((k) => {
    const ten = chu(v.ten, 60).trim();
    if (!ten) throw new LoiDang("Kênh cần có tên.");
    const khungGio = (Array.isArray(v.khungGio) ? v.khungGio : []).slice(0, 20).map((x: Vao) => ({
      thu: [...new Set((Array.isArray(x?.thu) ? x.thu : []).filter((n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 6))] as number[],
      gio: chu(x?.gio, 5),
    }));
    if (khungGio.some((x) => !x.thu.length || !/^([01]\d|2[0-3]):[0-5]\d$/.test(x.gio))) throw new LoiDang("Mỗi khung giờ cần có giờ và ít nhất một ngày.");
    const moi = { ten, mau: /^#[0-9a-f]{6}$/i.test(String(v.mau)) ? String(v.mau) : "#043b72", moTa: chu(v.moTa, 200).trim(), khungGio, giong: k.giong.some((x) => x.id === v.giong) ? String(v.giong) : null, giongVan: chu(v.giongVan, 3000).trim(), chanBai: chu(v.chanBai, 1500).trim() };
    if (v.id) {
      const cu = k.kenh.find((x) => x.id === v.id);
      if (!cu) throw new LoiDang("Không tìm thấy kênh.", 404);
      Object.assign(cu, moi);
    } else {
      if (k.kenh.length >= 50) throw new LoiDang("Đã đủ 50 kênh.");
      k.kenh.push({ id: maMoi(), ...moi });
    }
  });

export const xoaKenh = (id: unknown) =>
  sua((k) => {
    if (k.bai.some((b) => b.kenh === id)) throw new LoiDang("Kênh còn bài đăng. Xoá hoặc chuyển bài sang kênh khác trước.");
    k.kenh = k.kenh.filter((x) => x.id !== id);
    for (const t of [...k.tep, ...k.taiKhoan, ...k.yTuong]) if (t.kenh === id) t.kenh = null;
  });

// ---- Bài ----
const phanNoiDung = (b: Bai) => JSON.stringify([b.kenh, b.tieuDe, b.noiDung, b.video, b.bia, b.dich.map((d) => [d.nen, d.noiDung])]);

export const luuBai = (v: Vao) =>
  sua((k) => {
    if (!k.kenh.some((x) => x.id === v.kenh)) throw new LoiDang("Chọn kênh cho bài.");
    const tepHopLe = (id: unknown, video: boolean) => {
      if (!id) return null;
      const t = k.tep.find((x) => x.id === id);
      if (!t || !(video ? laVideo(t) : laAnh(t))) throw new LoiDang(video ? "Video không còn trong kho." : "Ảnh bìa không còn trong kho.");
      return t.id;
    };
    const cu = v.id ? timBai(k, v.id) : null;
    if (cu) dungBan(cu, v.v);
    if (cu?.dich.some((d) => d.dangLuc)) throw new LoiDang("Bài đã đăng lên ít nhất một nền tảng nên không sửa được nữa. Hãy nhân bản thành bài mới.");
    const dsDich = (Array.isArray(v.dich) ? v.dich : []) as Vao[];
    const dich: Dich[] = DS_NEN.flatMap((nen) => {
      const d = dsDich.find((x) => x?.nen === nen);
      return d ? [{ nen, noiDung: typeof d.noiDung === "string" ? chu(d.noiDung, 70000) : null, t: luc(d.t), dangLuc: null, link: null, so: null }] : [];
    });
    const moi: Bai = {
      id: cu?.id ?? maMoi(),
      v: (cu?.v ?? 0) + 1,
      kenh: String(v.kenh),
      tieuDe: chu(v.tieuDe, 300).replace(/\s+/g, " ").trim(),
      noiDung: chu(v.noiDung, 70000),
      video: tepHopLe(v.video, true),
      bia: tepHopLe(v.bia, false),
      lich: luc(v.lich),
      dich,
      trangThai: cu?.trangThai ?? "nhap",
      gopY: cu?.gopY ?? null,
      nhatKy: cu?.nhatKy ?? [],
      tao: cu?.tao ?? bay(),
      sua: bay(),
    };
    if (!moi.tieuDe) throw new LoiDang("Bài cần có tiêu đề.");
    if (cu && (cu.trangThai === "da-duyet" || cu.trangThai === "cho-duyet")) {
      // Bỏ giờ đăng hoặc đổi nội dung thì phải duyệt lại
      if (phanNoiDung(cu) !== phanNoiDung(moi) || loiBai(moi).length) moi.trangThai = "nhap";
    }
    if (v.guiDuyet === true) {
      const l = loiBai(moi);
      if (l.length) throw new LoiDang(l.join(" "));
      if (moi.trangThai !== "da-duyet") moi.trangThai = "cho-duyet";
      moi.gopY = null;
    }
    ghiNhatKy(k, moi, v, moi.trangThai === "cho-duyet" && cu?.trangThai !== "cho-duyet" ? "Gửi duyệt" : cu ? (cu.trangThai === "da-duyet" && moi.trangThai === "nhap" ? "Sửa nội dung, cần duyệt lại" : "Sửa bài") : "Soạn bài");
    // Bài soạn từ một ý tưởng: gắn hai bên với nhau và chuyển ý tưởng sang cột Xong
    const y = !cu && k.yTuong.find((x) => x.id === v.yTuong);
    if (y) Object.assign(y, { bai: moi.id, cot: "xong", v: y.v + 1, sua: bay() });
    moi.maNgoai = cu?.maNgoai ?? null;
    if (cu) k.bai[k.bai.indexOf(cu)] = moi;
    else k.bai.push(moi);
    return moi;
  });

export const xoaBai = (id: unknown, v: unknown) =>
  sua((k) => {
    const b = timBai(k, id);
    dungBan(b, v);
    k.bai = k.bai.filter((x) => x !== b);
    for (const y of k.yTuong) if (y.bai === b.id) y.bai = null;
  });

// Kéo thả trên lịch: dời giờ chung, các nền tảng hẹn riêng giờ dời theo cùng khoảng
export const doiGio = (v: Vao) =>
  sua((k) => {
    const b = timBai(k, v.id);
    dungBan(b, v.v);
    const moi = luc(v.t);
    if (moi == null) throw new LoiDang("Giờ đăng không hợp lệ.");
    if (b.dich.some((d) => d.dangLuc)) throw new LoiDang("Bài đã bắt đầu đăng nên không dời được nữa.");
    if (b.lich != null) for (const d of b.dich) if (d.t != null) d.t += moi - b.lich;
    b.lich = moi;
    danhDau(b);
    ghiNhatKy(k, b, v, "Dời giờ đăng");
  });

// Có người giữ quyền duyệt thì chỉ người đó duyệt bài và mở lại sau khi dừng khẩn cấp
const canQuyenDuyet = (k: KhoDang, v: Vao, viec: string) => {
  if (k.thanhVien.some((x) => x.duyet) && !nguoi(k, v)?.duyet) throw new LoiDang(`Chọn tên một người có quyền duyệt ở ô Bạn là, rồi ${viec}.`, 403);
};
export const duyetBai = (v: Vao) => sua((k) => duyetMot(k, v));
function duyetMot(k: KhoDang, v: Vao) {
    const ok = v.ok === true;
    const b = timBai(k, v.id);
    dungBan(b, v.v);
    canQuyenDuyet(k, v, "duyệt lại");
    if (b.trangThai !== "cho-duyet") throw new LoiDang("Bài này không ở trạng thái chờ duyệt.");
    const loi = chu(v.gopY, 1000).trim();
    if (!ok && !loi) throw new LoiDang("Trả về thì ghi góp ý để người soạn biết sửa gì.");
    const nang = ok ? cauNang(b) : [];
    if (nang.length && v.daSoat !== true) throw new LoiDang(`Bài có câu cần đọc kỹ: ${nang.map((x) => `"${x.trich}"`).join(", ")}. Mở bài, xem rồi xác nhận mới duyệt được.`);
    b.trangThai = ok ? "da-duyet" : "can-sua";
    b.gopY = ok ? null : loi;
    danhDau(b);
    ghiNhatKy(k, b, v, ok ? (nang.length ? `Duyệt, đã xem câu: ${nang.map((x) => x.trich).join(", ")}` : "Duyệt") : `Trả về: ${loi}`);
}

// ---- Làm hàng loạt ----
// Từng bài vẫn qua đúng luật của bài lẻ; bài nào vướng thì bỏ qua và báo lại, không làm hỏng cả lượt
type ViecLoat = "duyet" | "gui-duyet" | "xep-lich";
export const lamLoat = (v: Vao) =>
  sua((k) => {
    const ds = (Array.isArray(v.ds) ? v.ds : []).slice(0, 500) as Vao[];
    const viec = v.lam as ViecLoat;
    if (!["duyet", "gui-duyet", "xep-lich"].includes(viec)) throw new LoiDang("Yêu cầu không hợp lệ.");
    const vuong: string[] = [];
    let xong = 0;
    const ban = new Map<string, Set<number>>();
    for (const x of ds) {
      const b = k.bai.find((y) => y.id === x?.id);
      try {
        if (viec === "duyet") duyetMot(k, { id: x?.id, v: x?.v, ok: true, toi: v.toi });
        else {
          const c = timBai(k, x?.id);
          dungBan(c, x.v);
          if (c.dich.some((d) => d.dangLuc)) throw new LoiDang("đã bắt đầu đăng.");
          if (viec === "gui-duyet") {
            if (c.trangThai === "da-duyet" || c.trangThai === "cho-duyet") throw new LoiDang("đã gửi duyệt hoặc đã duyệt.");
            const l = loiBai(c);
            if (l.length) throw new LoiDang(l.join(" "));
            c.trangThai = "cho-duyet";
            c.gopY = null;
          } else {
            if (c.lich != null) throw new LoiDang("đã có giờ đăng.");
            const kenh = k.kenh.find((y) => y.id === c.kenh)!;
            if (!ban.has(c.kenh)) ban.set(c.kenh, gioDaCo(c.kenh, k.bai));
            const t = khungKe(kenh, ban.get(c.kenh)!, bay());
            if (t == null) throw new LoiDang(kenh.khungGio.length ? "180 ngày tới đã kín khung giờ." : `kênh ${kenh.ten} chưa đặt khung giờ.`);
            ban.get(c.kenh)!.add(t);
            c.lich = t;
          }
          danhDau(c);
          ghiNhatKy(k, c, v, viec === "gui-duyet" ? "Gửi duyệt" : "Xếp vào khung giờ trống");
        }
        xong++;
      } catch (e) {
        if (!(e instanceof LoiDang)) throw e;
        // Thiếu quyền duyệt thì báo ngay, không lặp lại cho từng bài
        if (e.ma === 403) throw e;
        vuong.push(`${b?.tieuDe ?? "Bài đã xoá"}: ${e.message}`);
      }
    }
    return { xong, vuong };
  });

// Nhập từ bảng tính: vao = "bai" (bản nháp) hoặc "y-tuong". Trùng kênh và tiêu đề với cái đã có thì bỏ qua.
export const nhapLoat = (v: Vao) =>
  sua((k) => {
    const ds = (Array.isArray(v.ds) ? v.ds : []) as Vao[];
    if (!ds.length || ds.length > 500) throw new LoiDang("Mỗi lượt nhập từ 1 tới 500 dòng.");
    const laY = v.vao === "y-tuong";
    const khoa = (kenh: string | null, ten: string) => `${kenh}\n${boDau(ten)}`;
    const co = new Set(laY ? k.yTuong.map((y) => khoa(y.kenh, y.ten)) : k.bai.map((b) => khoa(b.kenh, b.tieuDe)));
    if (laY && k.yTuong.length + ds.length > 2000) throw new LoiDang("Quá 2.000 ý tưởng, hãy xoá bớt.");
    let trung = 0;
    let them = 0;
    for (const [i, x] of ds.entries()) {
      const kenh = coKenh(k, x?.kenh);
      const ten = chu(x?.tieuDe, 200).replace(/\s+/g, " ").trim();
      if (!ten || !kenh) throw new LoiDang(`Dòng ${i + 1} thiếu kênh hoặc tiêu đề. Chưa nhập dòng nào.`);
      if (co.has(khoa(kenh, ten))) {
        trung++;
        continue;
      }
      co.add(khoa(kenh, ten));
      const noiDung = chu(x.noiDung, 20000);
      if (laY) k.yTuong.push({ id: maMoi(), v: 1, ten, noiDung, kenh, cot: "moi", tep: null, nguoi: null, bai: null, tao: bay(), sua: bay() });
      else {
        const nen = DS_NEN.filter((n) => Array.isArray(x.nen) && x.nen.includes(n));
        const b: Bai = { id: maMoi(), v: 1, kenh, tieuDe: ten, noiDung, video: k.tep.find((t) => t.id === x.video && laVideo(t))?.id ?? null, bia: null, lich: luc(x.lich), dich: (nen.length ? nen : nenCua(k, kenh)).map(dichMoi), trangThai: "nhap", gopY: null, nhatKy: [], maNgoai: null, tao: bay(), sua: bay() };
        ghiNhatKy(k, b, v, "Nhập từ bảng tính");
        k.bai.push(b);
      }
      them++;
    }
    return { them, trung };
  });

// ---- Dừng khẩn cấp ----
export const datDung = (v: Vao) =>
  sua((k) => {
    const dang = lanDung(k);
    const ai = tenAi(k, v);
    if (v.dung === true) {
      if (dang) throw new LoiDang("Đang dừng rồi.", 409);
      k.dungKhan = [{ luc: bay(), ai, lyDo: chu(v.lyDo, 300).trim(), moLai: null }, ...k.dungKhan].slice(0, 50);
    } else {
      if (!dang) throw new LoiDang("Hub không ở trạng thái dừng.", 409);
      canQuyenDuyet(k, v, "mở lại");
      dang.moLai = { luc: bay(), ai };
    }
  });

// ---- KPI và dọn kho ----
export const luuKpi = (v: Vao) =>
  sua((k) => {
    const n = (x: unknown) => (typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= 100000 ? x : null);
    const mucTieu = n(v.mucTieu);
    const ngay = chu(v.tuNgay, 10);
    if (!mucTieu) throw new LoiDang("Nhập số video cần đạt.");
    if (!/^20\d\d-\d\d-\d\d$/.test(ngay) || Number.isNaN(Date.parse(ngay)) || congNgay(ngay, 0) !== ngay || ngay.endsWith("-02-29")) throw new LoiDang("Ngày bắt đầu không hợp lệ.");
    const vao = (v.kenh ?? {}) as Vao;
    const kenh = Object.fromEntries(k.kenh.flatMap((x) => (n(vao[x.id]) != null ? [[x.id, n(vao[x.id])!]] : [])));
    const tong = Object.values(kenh).reduce((s, x) => s + x, 0);
    if (tong > mucTieu) throw new LoiDang(`Chỉ tiêu riêng các kênh cộng lại là ${tong}, nhiều hơn mục tiêu ${mucTieu}.`);
    k.kpi = { tuNgay: ngay, mucTieu, kenh };
  });
export const datTuDon = (x: unknown) =>
  sua((k) => {
    if (x !== null && ![7, 14, 30, 60].includes(x as number)) throw new LoiDang("Số ngày không hợp lệ.");
    k.tuDon = x as number | null;
  });

// Dữ liệu cho trang: bài chưa xong, bài đăng trong 100 ngày qua và bài còn tệp trong kho. Bài cũ hơn chỉ gửi khi được hỏi.
export async function docTrang(): Promise<{ kho: KhoDang; tom: TomTat }> {
  const k = await docKho();
  const nay = bay();
  const dau = tuNgayGio(k.kpi.tuNgay, "00:00");
  const cuoi = tuNgayGio(`${Number(k.kpi.tuNgay.slice(0, 4)) + 1}${k.kpi.tuNgay.slice(4)}`, "00:00");
  const tom: TomTat = { daDang: {}, gan30: {}, anDi: 0 };
  const tep = new Set(k.tep.map((t) => t.id));
  k.bai = k.bai.filter((b) => {
    const t = dangDauTien(b);
    if (t != null && t >= dau && t < cuoi) tom.daDang[b.kenh] = (tom.daDang[b.kenh] ?? 0) + 1;
    if (t != null && t >= nay - 30 * 86400) tom.gan30[b.kenh] = (tom.gan30[b.kenh] ?? 0) + 1;
    const giu = !daDangHet(b) || b.dich.some((d) => d.dangLuc! >= nay - 100 * 86400) || (!!b.video && tep.has(b.video)) || (!!b.bia && tep.has(b.bia));
    if (!giu) tom.anDi++;
    return giu;
  });
  return { kho: k, tom };
}
export const docHetBai = async () => (await docKho()).bai;

// ---- Dây chuyền video gửi thành phẩm lên (mã báo cáo của agent). Chỉ tạo bài nháp hoặc bài chờ duyệt, không bao giờ duyệt. ----
export async function nhanTuDayChuyen(v: Vao, tenMa: string) {
  const maNgoai = chu(v.ma, 80).trim();
  if (!/^[\w.-]{1,80}$/.test(maNgoai)) throw new LoiDang("Thiếu mã video (chữ không dấu, số, gạch ngang).");
  const truoc = await docKho();
  const tim = boDau(chu(v.kenh, 60));
  const kenh = truoc.kenh.find((x) => x.id === tim || boDau(x.ten) === tim);
  if (!kenh) throw new LoiDang(`Hub không có kênh "${chu(v.kenh, 60)}". Các kênh: ${truoc.kenh.map((x) => x.ten).join(", ")}.`, 404);
  const kiem = (b?: Bai) => {
    if (b?.dich.some((d) => d.dangLuc)) throw new LoiDang("Video này đã đăng nên không thay được nữa. Dùng mã khác để tạo bài mới.", 409);
    if (b && b.kenh !== kenh.id) throw new LoiDang("Mã video này đang thuộc kênh khác.", 409);
    return b;
  };
  kiem(truoc.bai.find((x) => x.maNgoai === maNgoai));
  const tieuDe = chu(v.tieuDe, 300).replace(/\s+/g, " ").trim();
  if (!tieuDe) throw new LoiDang("Thiếu tiêu đề.");
  const nhan = async (x: unknown) => (x && typeof x === "object" ? await nhanTep({ ...(x as Vao), kenh: kenh.id }) : null);
  const video = await nhan(v.video);
  const bia = await nhan(v.bia);
  const bo: string[] = [];
  const kq = await sua((k) => {
    const cu = kiem(k.bai.find((x) => x.maNgoai === maNgoai));
    if (video && !laVideo(video)) throw new LoiDang("Tệp video phải là mp4, mov hoặc webm.");
    if (bia && !laAnh(bia)) throw new LoiDang("Ảnh bìa phải là jpg, png hoặc webp.");
    const rieng = (v.noiDungRieng ?? {}) as Vao;
    const dsNen = Array.isArray(v.nen) ? DS_NEN.filter((n) => (v.nen as unknown[]).includes(n)) : [];
    const nen = dsNen.length ? dsNen : cu ? cu.dich.map((d) => d.nen) : nenCua(k, kenh.id);
    const b: Bai = {
      id: cu?.id ?? maMoi(),
      v: (cu?.v ?? 0) + 1,
      kenh: kenh.id,
      tieuDe,
      noiDung: chu(v.noiDung, 70000),
      video: video?.id ?? cu?.video ?? null,
      bia: bia?.id ?? cu?.bia ?? null,
      lich: luc(v.lich) ?? cu?.lich ?? null,
      dich: nen.map((n) => ({ ...dichMoi(n), noiDung: typeof rieng[n] === "string" ? chu(rieng[n], 70000) : null, t: cu?.dich.find((d) => d.nen === n)?.t ?? null })),
      trangThai: "nhap",
      gopY: null,
      nhatKy: cu?.nhatKy ?? [],
      maNgoai,
      tao: cu?.tao ?? bay(),
      sua: bay(),
    };
    if (b.lich == null) b.lich = khungKe(k.kenh.find((x) => x.id === kenh.id)!, gioDaCo(kenh.id, k.bai, b.id), bay());
    const thieu = loiBai(b);
    b.trangThai = thieu.length ? "nhap" : "cho-duyet";
    b.nhatKy = [...b.nhatKy, { luc: bay(), ai: `Dây chuyền (${tenMa})`, viec: `${cu ? "Gửi bản mới" : "Gửi video"}${thieu.length ? "" : ", chờ duyệt"}` }].slice(-100);
    if (cu) k.bai[k.bai.indexOf(cu)] = b;
    else k.bai.push(b);
    // Bản video cũ không còn bài nào dùng thì bỏ cho khỏi đầy kho
    if (cu) for (const id of [cu.video, cu.bia]) if (id && id !== b.video && id !== b.bia && !k.bai.some((x) => x.video === id || x.bia === id) && !k.yTuong.some((y) => y.tep === id)) bo.push(id);
    k.tep = k.tep.filter((t) => !bo.includes(t.id));
    return { id: b.id, moi: !cu, trangThai: b.trangThai, lich: b.lich, thieu, ruiRo: soatRuiRo(b), trung: timTrung(b.tieuDe, k, bay(), { bai: b.id }) };
  }).catch(async (e) => {
    await xoaTep([video?.id, bia?.id].filter(Boolean)).catch(() => {});
    throw e;
  });
  for (const id of bo) await rm(duongVideo(id), { force: true });
  return kq;
}

// Máy trạm gửi tệp vào Kho mẫu. Trùng tên và cỡ trong cùng loại, cùng kênh thì coi như đã có.
export async function nhanMau(v: Vao) {
  if (!laLoaiMau(v.mau)) throw new LoiDang("Loại mẫu không đúng.");
  if (!v.tep || typeof v.tep !== "object") throw new LoiDang("Thiếu tệp.");
  const k = await docKho();
  const tim = boDau(chu(v.kenh, 60));
  const kenh = tim ? k.kenh.find((x) => x.id === tim || boDau(x.ten) === tim) : null;
  if (tim && !kenh) throw new LoiDang(`Hub không có kênh "${chu(v.kenh, 60)}".`, 404);
  const t = await nhanTep({ ...(v.tep as Vao), kenh: kenh?.id ?? null, mau: v.mau, ghiChu: v.ghiChu });
  const cu = k.tep.find((x) => x.mau === t.mau && x.ten === t.ten && x.kichThuoc === t.kichThuoc && x.kenh === t.kenh);
  if (cu) await xoaTep([t.id]);
  return { mau: cu?.id ?? t.id, moi: !cu };
}

// Dây chuyền hỏi: kênh nào còn khung giờ trống trong những ngày tới, để biết cần làm video cho kênh nào trước
export async function choTrong(soNgay: number) {
  const k = await docKho();
  const nay = bay();
  return {
    kenh: k.kenh.map((x) => {
      const l = lichKhung(x, k.bai, nay, soNgay).flatMap((n) => n.khung);
      return { id: x.id, ten: x.ten, coKhungGio: x.khungGio.length > 0, tong: l.length, trong: l.filter((s) => !s.bai).map((s) => s.t), yTuong: k.yTuong.filter((y) => y.kenh === x.id && y.cot === "moi").map((y) => y.ten).slice(0, 20) };
    }),
    homNay: ngayCua(nay),
    dung: lanDung(k),
    canhBao: canhBao(k, nay).map(({ gap, chu }) => ({ gap, chu })),
  };
}

export const danhDauDang = (v: Vao) =>
  sua((k) => {
    const xong = v.xong === true;
    if (xong && lanDung(k)) throw new LoiDang("Đang dừng khẩn cấp nên chưa đăng bài nào. Bài lỡ đăng rồi thì ghi nhận sau khi mở lại.", 409);
    const b = timBai(k, v.id);
    dungBan(b, v.v);
    if (b.trangThai !== "da-duyet") throw new LoiDang("Bài chưa được duyệt nên chưa đánh dấu đã đăng được.");
    const d = b.dich.find((x) => x.nen === (v.nen as Nen));
    if (!d) throw new LoiDang("Bài không đăng lên nền tảng này.");
    const l = chu(v.link, 500).trim();
    if (l && !laLink(l)) throw new LoiDang("Link bài đăng phải bắt đầu bằng https://");
    d.dangLuc = xong ? (d.dangLuc ?? bay()) : null;
    d.link = xong ? l || null : null;
    if (!xong) d.so = null;
    danhDau(b);
    ghiNhatKy(k, b, v, `${xong ? "Đánh dấu đã đăng" : "Bỏ đánh dấu đã đăng"} ${NEN[d.nen].ten}`);
  });

// ---- Tài khoản mạng xã hội ----
export const luuTaiKhoan = (v: Vao) =>
  sua((k) => {
    const ten = chu(v.ten, 100).trim();
    if (!ten) throw new LoiDang("Tài khoản cần có tên.");
    const nen = DS_NEN.find((n) => n === v.nen);
    if (!nen) throw new LoiDang("Chọn nền tảng.");
    const link = chu(v.link, 300).trim() || null;
    if (link && !laLink(link)) throw new LoiDang("Link tài khoản phải bắt đầu bằng https://");
    const cu = v.id ? k.taiKhoan.find((x) => x.id === v.id) : null;
    if (v.id && !cu) throw new LoiDang("Không tìm thấy tài khoản.", 404);
    const kenh = coKenh(k, v.kenh);
    const trung = kenh && k.taiKhoan.find((x) => x !== cu && x.kenh === kenh && x.nen === nen);
    if (trung) throw new LoiDang(`Kênh này đã có tài khoản ${NEN[nen].ten.split(" ")[0]} là "${trung.ten}".`);
    if (!cu && k.taiKhoan.length >= 200) throw new LoiDang("Đã đủ 200 tài khoản.");
    // Số người theo dõi: để nguyên ô thì giữ số cũ cùng nguồn; gõ số khác thì thành số nhập tay
    const so = soDem(v.soTheoDoi);
    const doiLink = cu?.link !== link;
    const theoDoi = so == null ? null : !doiLink && cu?.theoDoi?.so === so ? cu.theoDoi : { so, luc: bay(), nguon: "tay" as const };
    const moi: TaiKhoan = { id: cu?.id ?? maMoi(), nen, ten, link, kenh, phuTrach: coNguoi(k, v.phuTrach), tamDung: v.tamDung === true, ghiChu: chu(v.ghiChu, 500).trim(), theoDoi };
    if (cu) Object.assign(cu, moi);
    else k.taiKhoan.push(moi);
  });
export const xoaTaiKhoan = (id: unknown) => sua((k) => void (k.taiKhoan = k.taiKhoan.filter((x) => x.id !== id)));

// ---- Thành viên ----
export const luuThanhVien = (v: Vao) =>
  sua((k) => {
    const ten = chu(v.ten, 60).trim();
    if (!ten) throw new LoiDang("Thành viên cần có tên.");
    const cu = v.id ? k.thanhVien.find((x) => x.id === v.id) : null;
    if (v.id && !cu) throw new LoiDang("Không tìm thấy thành viên.", 404);
    if (k.thanhVien.some((x) => x !== cu && x.ten.toLocaleLowerCase("vi") === ten.toLocaleLowerCase("vi"))) throw new LoiDang("Đã có thành viên trùng tên.");
    if (!cu && k.thanhVien.length >= 100) throw new LoiDang("Đã đủ 100 thành viên.");
    const moi = { ten, viec: chu(v.viecLam, 100).trim(), duyet: v.duyet === true };
    if (cu) Object.assign(cu, moi);
    else k.thanhVien.push({ id: maMoi(), ...moi });
  });
export const xoaThanhVien = (id: unknown) =>
  sua((k) => {
    k.thanhVien = k.thanhVien.filter((x) => x.id !== id);
    for (const t of k.taiKhoan) if (t.phuTrach === id) t.phuTrach = null;
    for (const y of k.yTuong) if (y.nguoi === id) y.nguoi = null;
  });

// ---- Ý tưởng ----
const timY = (k: KhoDang, v: Vao) => {
  const y = k.yTuong.find((x) => x.id === v.id);
  if (!y) throw new LoiDang("Không tìm thấy ý tưởng này, có thể đã bị xoá.", 404);
  if (y.v !== v.v) throw new LoiDang("Ý tưởng vừa được người khác sửa. Tải lại trang rồi làm lại.", 409);
  return y;
};
const cotDung = (x: unknown): Cot => DS_COT.find((c) => c === x) ?? "moi";
export const luuYTuong = (v: Vao) =>
  sua((k) => {
    const ten = chu(v.ten, 200).trim();
    if (!ten) throw new LoiDang("Ý tưởng cần có tên.");
    const cu = v.id ? timY(k, v) : null;
    if (!cu && k.yTuong.length >= 2000) throw new LoiDang("Đã đủ 2.000 ý tưởng, hãy xoá bớt.");
    const moi = { ten, noiDung: chu(v.noiDung, 20000), kenh: coKenh(k, v.kenh), cot: cotDung(v.cot), tep: k.tep.find((t) => t.id === v.tep)?.id ?? null, nguoi: coNguoi(k, v.nguoi), sua: bay() };
    if (cu) Object.assign(cu, moi, { v: cu.v + 1 });
    else k.yTuong.push({ id: maMoi(), v: 1, bai: null, tao: bay(), ...moi });
  });
export const doiCot = (v: Vao) =>
  sua((k) => {
    if (!DS_COT.some((c) => c === v.cot)) throw new LoiDang("Cột không hợp lệ.");
    Object.assign(timY(k, v), { cot: cotDung(v.cot), v: Number(v.v) + 1, sua: bay() });
  });
export const xoaYTuong = (v: Vao) =>
  sua((k) => {
    const y = timY(k, v);
    k.yTuong = k.yTuong.filter((x) => x !== y);
  });

// ---- Giọng đọc ----
export const luuGiong = (v: Vao) =>
  sua((k) => {
    const ten = chu(v.ten, 80).trim();
    const voiceId = chu(v.voiceId, 60).trim();
    if (!ten) throw new LoiDang("Giọng cần có tên.");
    if (!/^[A-Za-z0-9]{10,40}$/.test(voiceId)) throw new LoiDang("Mã giọng ElevenLabs (Voice ID) không đúng dạng.");
    if (!Object.hasOwn(MODEL, String(v.model))) throw new LoiDang("Chọn model đọc.");
    if (!Object.hasOwn(QUYEN_GIONG, String(v.quyen))) throw new LoiDang("Ghi rõ quyền dùng giọng.");
    const cu = v.id ? k.giong.find((x) => x.id === v.id) : null;
    if (v.id && !cu) throw new LoiDang("Không tìm thấy giọng.", 404);
    if (!cu && k.giong.length >= 50) throw new LoiDang("Đã đủ 50 giọng.");
    const so = Object.fromEntries((Object.keys(THONG_SO) as ThongSo[]).map((t) => [t, typeof v[t] === "number" && Number.isFinite(v[t]) ? Math.min(THONG_SO[t].den, Math.max(THONG_SO[t].tu, v[t] as number)) : THONG_SO[t].goc])) as Record<ThongSo, number>;
    const moi: GiongDoc = { id: cu?.id ?? maMoi(), ten, voiceId, model: String(v.model), quyen: v.quyen as QuyenGiong, ghiChu: chu(v.ghiChu, 500).trim(), ...so };
    if (cu) Object.assign(cu, moi);
    else k.giong.push(moi);
  });
export const xoaGiong = (id: unknown) =>
  sua((k) => {
    k.giong = k.giong.filter((x) => x.id !== id);
    for (const x of k.kenh) if (x.giong === id) x.giong = null;
  });
export const luuPhatAm = (ds: unknown) =>
  sua((k) => {
    const sach = (Array.isArray(ds) ? ds : []).slice(0, 500).map((x: Vao) => ({ goc: chu(x?.goc, 60).trim(), doc: chu(x?.doc, 200).trim() })).filter((x) => x.goc && x.doc);
    const thay = new Set(sach.map((x) => x.goc.toLocaleLowerCase("vi")));
    if (thay.size !== sach.length) throw new LoiDang("Bảng phát âm có từ bị trùng.");
    k.phatAm = sach;
  });

// Đọc chữ thành tiếng rồi cất vào kho Media. Gọi ElevenLabs trước, xong mới ghi kho, để không giữ hàng đợi.
export async function taoTieng(v: Vao) {
  const k = await docKho();
  const g = k.giong.find((x) => x.id === v.giong);
  if (!g) throw new LoiDang("Chọn giọng đọc.");
  if (g.quyen === "chua-ro") throw new LoiDang("Giọng này chưa rõ quyền dùng. Ghi rõ quyền ở phần sửa giọng trước khi tạo tiếng.");
  const goc = chu(v.chu, CHU_DOC_TOI_DA + 1).trim();
  if (!goc) throw new LoiDang("Chưa có chữ để đọc.");
  const doc = doiPhatAm(goc, k.phatAm);
  if (goc.length > CHU_DOC_TOI_DA || doc.length > CHU_DOC_TOI_DA + 1500) throw new LoiDang(`Mỗi lần đọc tối đa ${CHU_DOC_TOI_DA.toLocaleString("vi-VN")} ký tự.`);
  const tieng = await docTiengEleven(g, doc).catch(raLoi);
  const id = randomBytes(8).toString("hex");
  await mkdir(path.join(GOC, "tep"), { recursive: true });
  await writeFile(duongVideo(id), tieng);
  const ten = (chu(v.ten, 120).trim().replace(/[\\/]/g, "-") || goc.slice(0, 40)).replace(/\.mp3$/i, "");
  return sua((x) => {
    // 128 kbit/giây: 16.000 byte mỗi giây
    const t: TepDang = { id, ten: `${ten}.mp3`, loai: "mp3", kichThuoc: tieng.length, ngay: bay(), kenh: coKenh(x, v.kenh), rong: null, cao: null, giay: Math.max(1, Math.round(tieng.length / 16000)) };
    x.tep.unshift(t);
    return t;
  });
}
const raLoi = (e: unknown): never => {
  if (e instanceof LoiNgoai) throw new LoiDang(e.message, 502);
  throw e;
};

// ---- Số liệu ----
const soDem = (x: unknown) => (typeof x === "number" && Number.isSafeInteger(x) && x >= 0 && x < 1e12 ? x : null);
export const luuSo = (v: Vao) =>
  sua((k) => {
    const d = timBai(k, v.id).dich.find((x) => x.nen === v.nen);
    if (!d?.dangLuc) throw new LoiDang("Chỉ nhập số cho nơi đã đăng.");
    const so: SoLieu = { xem: soDem(v.xem), thich: soDem(v.thich), binhLuan: soDem(v.binhLuan), chiaSe: soDem(v.chiaSe), luc: bay(), nguon: "tay" };
    d.so = [so.xem, so.thich, so.binhLuan, so.chiaSe].every((x) => x == null) ? null : so;
  });
export async function capNhatYoutube() {
  const k = await docKho();
  const video = k.bai.flatMap((b) => b.dich.flatMap((d) => (d.dangLuc && d.nen === "youtube" && maVideoYoutube(d.link)) || []));
  const kenh = k.taiKhoan.flatMap((t) => (t.nen === "youtube" && maKenhYoutube(t.link)) || []);
  const [soVideo, soKenh] = await Promise.all([soVideoYoutube([...new Set(video)]), soKenhYoutube(kenh)]).catch(raLoi);
  return sua((x) => {
    let bai = 0;
    let tk = 0;
    for (const b of x.bai)
      for (const d of b.dich) {
        const s = d.nen === "youtube" && d.dangLuc ? soVideo.get(maVideoYoutube(d.link) ?? "") : undefined;
        if (!s) continue;
        d.so = { ...s, chiaSe: d.so?.nguon === "tay" ? d.so.chiaSe : null, luc: bay(), nguon: "youtube" };
        bai++;
      }
    for (const t of x.taiKhoan) {
      const m = t.nen === "youtube" ? maKenhYoutube(t.link) : null;
      const s = m ? soKenh.get((m.handle ?? m.id!).toLowerCase()) : undefined;
      if (s == null) continue;
      t.theoDoi = { so: s, luc: bay(), nguon: "youtube" };
      tk++;
    }
    return { bai, taiKhoan: tk, thieu: new Set(video).size - soVideo.size };
  });
}

// ---- Video và ảnh bìa ----
export async function nhanTep(v: Vao) {
  const ten = chu(v.ten, 200).trim().replace(/[\\/]/g, "-");
  const loai = loaiTep(ten);
  if (![...DUOI_VIDEO, ...DUOI_ANH, ...DUOI_TIENG].includes(loai)) throw new LoiDang("Kho chỉ nhận video mp4, mov, webm, ảnh jpg, png, webp và tiếng mp3, wav, m4a.");
  const id = randomBytes(8).toString("hex");
  await mkdir(path.join(GOC, "tep"), { recursive: true });
  const kichThuoc = await chuyenTepTam(String(v.ma), Number(v.kichThuoc), duongVideo(id));
  if (!kichThuoc) throw new LoiDang("Tệp gửi lên bị thiếu một phần, hãy tải lại từ đầu.", 409);
  try {
    return await sua((k) => {
      const t: TepDang = { id, ten, loai, kichThuoc, ngay: bay(), kenh: k.kenh.some((x) => x.id === v.kenh) ? String(v.kenh) : null, rong: soDuong(v.rong), cao: soDuong(v.cao), giay: soDuong(v.giay), mau: laLoaiMau(v.mau) ? v.mau : null, ghiChu: chu(v.ghiChu, 1000).trim() };
      k.tep.unshift(t);
      return t;
    });
  } catch (e) {
    await rm(duongVideo(id), { force: true });
    throw e;
  }
}

export const suaTep = (v: Vao) =>
  sua((k) => {
    const t = k.tep.find((x) => x.id === v.id);
    if (!t) throw new LoiDang("Không tìm thấy tệp.", 404);
    const ten = chu(v.ten, 190).trim().replace(/[\\/]/g, "-");
    if (!ten) throw new LoiDang("Tệp cần có tên.");
    t.ten = loaiTep(ten) === t.loai ? ten : `${ten}.${t.loai}`;
    const mau = laLoaiMau(v.mau) ? v.mau : null;
    if (mau && !t.mau && (k.bai.some((b) => b.video === t.id || b.bia === t.id) || k.yTuong.some((y) => y.tep === t.id))) throw new LoiDang("Tệp này đang gắn với bài hoặc ý tưởng. Tải thêm một bản riêng vào Kho mẫu.");
    t.kenh = coKenh(k, v.kenh);
    t.mau = mau;
    t.ghiChu = chu(v.ghiChu, 1000).trim();
  });

const dangDung = (k: KhoDang, id: string) => k.bai.some((b) => (b.video === id || b.bia === id) && !daDangHet(b));

export async function xoaTep(ds: unknown) {
  const ids = new Set(Array.isArray(ds) ? ds : []);
  const xoa = await sua((k) => {
    const chon = k.tep.filter((t) => ids.has(t.id));
    if (chon.some((t) => dangDung(k, t.id))) throw new LoiDang("Có tệp đang nằm trong bài chưa đăng xong nên chưa xoá được.");
    k.tep = k.tep.filter((t) => !ids.has(t.id));
    for (const y of k.yTuong) if (y.tep && ids.has(y.tep)) y.tep = null;
    return chon.map((t) => t.id);
  });
  for (const id of xoa) await rm(duongVideo(id), { force: true });
}
