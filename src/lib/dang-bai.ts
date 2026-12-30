// Kho của mục Đăng bài: kênh, bài, video. Dữ liệu ghi vào thư mục lưu trữ riêng (không vào repo, vì repo công khai).
// Luật chốt chặn nằm ở đây, không nằm ở giao diện:
// - chỉ bài đang "chờ duyệt" mới duyệt được, và phải đúng phiên bản người duyệt đang xem;
// - sửa nội dung sau khi duyệt thì bài quay về bản nháp; chỉ đổi giờ thì giữ nguyên trạng thái;
// - chỉ bài đã duyệt mới đánh dấu đã đăng được;
// - danh sách thành viên có người duyệt thì phải chọn đúng một người trong số đó mới duyệt được.
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { chuyenTepTam, loaiTep } from "@/lib/kho-rieng";
import {
  CHU_DOC_TOI_DA, DS_COT, DS_NEN, DUOI_ANH, DUOI_TIENG, DUOI_VIDEO, MODEL, NEN, QUYEN_GIONG, THONG_SO, daDangHet, doiPhatAm, laAnh, laVideo, loiBai, maKenhYoutube, maVideoYoutube,
  type Bai, type Cot, type Dich, type GiongDoc, type Kenh, type KhoDang, type Nen, type QuyenGiong, type SoLieu, type TaiKhoan, type TepDang, type ThongSo,
} from "@/lib/dang-bai-chung";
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

const TRONG = (): KhoDang => ({ kenh: structuredClone(KENH_DAU), bai: [], tep: [], taiKhoan: [], thanhVien: [], yTuong: [], giong: [], phatAm: [] });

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
    await ghi(k);
    return kq;
  };
  const kq = hangDoi.then(chay, chay);
  hangDoi = kq.catch(() => {});
  return kq;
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
// Tên người đang thao tác (tự chọn trên trang, Hub không xác minh được vì đăng nhập chung)
const nguoi = (k: KhoDang, v: Vao) => k.thanhVien.find((x) => x.id === v.toi);
const ghiNhatKy = (k: KhoDang, b: Bai, v: Vao, viec: string) => {
  b.nhatKy = [...b.nhatKy, { luc: bay(), ai: nguoi(k, v)?.ten ?? "Chưa chọn tên", viec }].slice(-100);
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

export const duyetBai = (v: Vao) =>
  sua((k) => {
    const ok = v.ok === true;
    const b = timBai(k, v.id);
    dungBan(b, v.v);
    if (k.thanhVien.some((x) => x.duyet) && !nguoi(k, v)?.duyet) throw new LoiDang("Chọn tên một người có quyền duyệt ở ô Bạn là, rồi duyệt lại.", 403);
    if (b.trangThai !== "cho-duyet") throw new LoiDang("Bài này không ở trạng thái chờ duyệt.");
    const loi = chu(v.gopY, 1000).trim();
    if (!ok && !loi) throw new LoiDang("Trả về thì ghi góp ý để người soạn biết sửa gì.");
    b.trangThai = ok ? "da-duyet" : "can-sua";
    b.gopY = ok ? null : loi;
    danhDau(b);
    ghiNhatKy(k, b, v, ok ? "Duyệt" : `Trả về: ${loi}`);
  });

export const danhDauDang = (v: Vao) =>
  sua((k) => {
    const xong = v.xong === true;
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
      const t: TepDang = { id, ten, loai, kichThuoc, ngay: bay(), kenh: k.kenh.some((x) => x.id === v.kenh) ? String(v.kenh) : null, rong: soDuong(v.rong), cao: soDuong(v.cao), giay: soDuong(v.giay) };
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
    t.kenh = coKenh(k, v.kenh);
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
