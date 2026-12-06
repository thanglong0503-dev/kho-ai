// Kiểu và hàm thuần của Quy trình, dùng chung cho máy chủ và trình duyệt

// sau: các bước phải xong trước bước này (mũi tên đi vào). duyet: người duyệt xong mới được làm bước kế.
// dauVao, dauRa: bước cần gì, giao ra gì (agent đọc; Hub tự chuyển link kết quả của bước trước sang bước sau).
// vongSua: khi bước này kết luận phải sửa (ví dụ QC trả FIX) thì quay về bước `den`, tối đa `toiDa` vòng.
export type VongSua = { den: string; khi: string; toiDa: number };
export type Buoc = {
  id: string;
  ten: string;
  agent: string;
  sau: string[];
  duyet: boolean;
  huongDan: string;
  x: number;
  y: number;
  dauVao?: string;
  dauRa?: string;
  vongSua?: VongSua[];
  // luuTaiLieu: tên thư mục trong Tài liệu; khi người duyệt bấm Duyệt bước này, Hub tự lưu tệp kết quả của bước vào đó
  luuTaiLieu?: string;
};
// lich: tự giao việc định kỳ (giờ Việt Nam). kieu "tuan": các thứ trong `thu` (0 = Chủ nhật … 6 = thứ Bảy);
// kieu "thang": ngày `ngay` (1–28) mỗi tháng. Lịch cũ không có kieu là "tuan".
export type Lich = { bat: boolean; thu: number[]; gio: number; deBai: string; kieu?: "tuan" | "thang"; ngay?: number };
export const moTaLich = (l: Lich) =>
  l.kieu === "thang" ? `Ngày ${l.ngay ?? 1} hằng tháng lúc ${l.gio}h` : `${l.thu.map((t) => ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][t]).join(", ")} lúc ${l.gio}h`;
// chayNen: bộ chạy nền trên máy được tự nhận việc của quy trình này (chỉ bật cho quy trình không cần đăng nhập, không đăng gì ra ngoài)
export type QuyTrinh = { id: string; ten: string; moTa: string; buoc: Buoc[]; ngay: number; lich?: Lich; chayNen?: boolean };

// Lần đến hạn gần nhất của lịch, tính tới thời điểm `bay` (giây). Việt Nam là UTC+7, không đổi giờ mùa hè.
export function lanDenHan(lich: Lich | undefined, bay: number): number | null {
  if (!lich?.bat) return null;
  const LECH = 7 * 3600;
  const ngayVN = Math.floor((bay + LECH) / 86400);
  if (lich.kieu === "thang") {
    // Tìm lùi tối đa 62 ngày tới ngày `ngay` gần nhất đã qua giờ hẹn
    for (let lui = 0; lui <= 62; lui++) {
      const ngay = ngayVN - lui;
      const luc = ngay * 86400 + lich.gio * 3600 - LECH;
      if (new Date(ngay * 86400 * 1000).getUTCDate() === (lich.ngay ?? 1) && luc <= bay) return luc;
    }
    return null;
  }
  if (!lich.thu.length) return null;
  for (let lui = 0; lui <= 7; lui++) {
    const ngay = ngayVN - lui;
    const thu = (ngay + 4) % 7; // 1/1/1970 là thứ Năm
    const luc = ngay * 86400 + lich.gio * 3600 - LECH;
    if (lich.thu.includes(thu) && luc <= bay) return luc;
  }
  return null;
}

// Thứ tự làm: bước nào hết bước phải chờ thì làm trước; cùng lúc thì bước nằm trên, bên trái trước.
// Trả về ít bước hơn đầu vào nghĩa là quy trình có vòng.
export function sapThuTu(buoc: Buoc[]): Buoc[] {
  const con = new Map(buoc.map((b) => [b.id, b.sau.filter((s) => s !== b.id).length]));
  const kq: Buoc[] = [];
  const truoc = (a: Buoc, b: Buoc) => a.y - b.y || a.x - b.x;
  let san = buoc.filter((b) => con.get(b.id) === 0).sort(truoc);
  while (san.length) {
    const b = san.shift()!;
    kq.push(b);
    for (const k of buoc) {
      if (!k.sau.includes(b.id)) continue;
      const n = (con.get(k.id) ?? 0) - 1;
      con.set(k.id, n);
      if (n === 0) san = [...san, k].sort(truoc);
    }
  }
  return kq;
}

// Xếp tự động: mỗi tầng (số bước phải chờ dài nhất) một cột, trái sang phải
export function xepTuDong(buoc: Buoc[]): Buoc[] {
  const tang = new Map<string, number>();
  for (const b of sapThuTu(buoc)) tang.set(b.id, b.sau.length ? Math.max(...b.sau.map((s) => (tang.get(s) ?? 0) + 1)) : 0);
  const dem = new Map<number, number>();
  return buoc.map((b) => {
    const t = tang.get(b.id) ?? 0;
    const i = dem.get(t) ?? 0;
    dem.set(t, i + 1);
    return { ...b, x: t * 280, y: i * 150 };
  });
}

// Các bước đứng sau một bước (đi theo mũi tên), không gồm chính nó
export function cacBuocSau(buoc: Buoc[], id: string): Set<string> {
  const kq = new Set<string>();
  const hang = [id];
  while (hang.length) {
    const x = hang.pop()!;
    for (const b of buoc) {
      if (!b.sau.includes(x) || kq.has(b.id)) continue;
      kq.add(b.id);
      hang.push(b.id);
    }
  }
  return kq;
}
// Các bước đứng trước một bước: vòng sửa chỉ được quay về những bước này
export function cacBuocTruoc(buoc: Buoc[], id: string): Set<string> {
  const theoId = new Map(buoc.map((b) => [b.id, b]));
  const kq = new Set<string>();
  const hang = [id];
  while (hang.length) {
    for (const s of theoId.get(hang.pop()!)?.sau ?? []) {
      if (kq.has(s)) continue;
      kq.add(s);
      hang.push(s);
    }
  }
  return kq;
}

// ---- Trạng thái một lần chạy ----
// Một dòng nhật ký đủ để tính trạng thái. loai "duyet": người duyệt (ok = duyệt, !ok = trả về kèm góp ý).
// traVe: bước này xong nhưng kết luận phải sửa, quay về bước traVe (theo vòng sửa đã khai).
export type DongLan = {
  t: number;
  ok: boolean;
  buoc: string | null;
  loai: string | null;
  traVe?: string | null;
  ghiChu: string | null;
  loi: string | null;
  link: string | null;
  tepHub?: string | null;
};
export type TrangThaiBuoc = "xong" | "choDuyet" | "loi" | "tiep" | "lamLai" | "cho";
export type TinhBuoc = {
  trangThai: TrangThaiBuoc;
  lyDo: string | null; // vì sao phải làm lại / chờ duyệt / lỗi gì
  ketQua: DongLan | null; // lần xong còn hiệu lực gần nhất
  vong: Record<string, number>; // số lần đã trả về từng bước đích
};

// Đọc nhật ký của một lần chạy theo thứ tự thời gian:
// - bước báo xong thì xong; bước báo xong kèm traVe (trong giới hạn vòng) thì bước đích và mọi bước sau nó phải làm lại;
// - vượt số vòng thì bước đó chuyển sang chờ người quyết;
// - người trả về một bước thì bước đó và các bước sau nó phải làm lại, kèm góp ý.
export function tinhLanChay(buoc: Buoc[], ds: DongLan[]): Map<string, TinhBuoc> {
  const theoId = new Map(buoc.map((b) => [b.id, b]));
  const ten = (id: string) => theoId.get(id)?.ten ?? id;
  type Tam = { xong: number; reset: number; loi: number; duyet: number; vuot: number; ketQua: DongLan | null; lyDo: string | null; loiMsg: string | null; tungXong: boolean; vong: Record<string, number> };
  const st = new Map<string, Tam>(buoc.map((b) => [b.id, { xong: -1, reset: -1, loi: -1, duyet: -1, vuot: -1, ketQua: null, lyDo: null, loiMsg: null, tungXong: false, vong: {} }]));
  const lamLai = (dich: string, i: number, lyDo: string) => {
    for (const id of [dich, ...cacBuocSau(buoc, dich)]) {
      const s = st.get(id)!;
      s.reset = i;
      s.lyDo = id === dich ? lyDo : `Làm lại vì bước "${ten(dich)}" phải sửa`;
    }
  };
  const theoGio = ds.map((l, i) => ({ l, i })).sort((a, b) => a.l.t - b.l.t || a.i - b.i);
  theoGio.forEach(({ l }, i) => {
    const s = l.buoc ? st.get(l.buoc) : undefined;
    if (!s || !l.buoc || l.loai === "tin") return;
    if (l.loai === "duyet") {
      if (l.ok) s.duyet = i;
      else lamLai(l.buoc, i, `Người duyệt trả về: ${l.ghiChu ?? "không ghi góp ý"}`);
      return;
    }
    if (!l.ok) {
      s.loi = i;
      s.loiMsg = l.loi;
      return;
    }
    s.xong = i;
    s.ketQua = l;
    s.tungXong = true;
    const v = l.traVe ? theoId.get(l.buoc)?.vongSua?.find((x) => x.den === l.traVe) : undefined;
    if (v && st.has(v.den)) {
      const n = (s.vong[v.den] ?? 0) + 1;
      s.vong[v.den] = n;
      if (n <= v.toiDa) lamLai(v.den, i, `${ten(l.buoc)} trả về (vòng ${n}/${v.toiDa}): ${l.ghiChu ?? v.khi}`);
      else s.vuot = i;
    }
  });
  const kq = new Map<string, TinhBuoc>();
  for (const b of sapThuTu(buoc)) {
    const s = st.get(b.id)!;
    const conHieuLuc = s.xong > s.reset;
    let trangThai: TrangThaiBuoc;
    let lyDo: string | null = null;
    if (conHieuLuc) {
      const vuot = s.vuot === s.xong;
      if ((b.duyet || vuot) && !(s.duyet > s.xong)) {
        trangThai = "choDuyet";
        lyDo = vuot ? `Đã hết số vòng sửa mà vẫn chưa đạt: người quyết duyệt cho qua hoặc trả về` : "Chờ người duyệt";
      } else trangThai = "xong";
    } else if (s.loi > Math.max(s.xong, s.reset)) {
      trangThai = "loi";
      lyDo = s.loiMsg;
    } else if (b.sau.every((x) => kq.get(x)?.trangThai === "xong")) {
      trangThai = s.tungXong && s.reset >= 0 ? "lamLai" : "tiep";
      lyDo = trangThai === "lamLai" ? s.lyDo : null;
    } else {
      trangThai = "cho";
      lyDo = s.reset >= 0 && s.tungXong ? s.lyDo : null;
    }
    kq.set(b.id, { trangThai, lyDo, ketQua: conHieuLuc ? s.ketQua : null, vong: s.vong });
  }
  return kq;
}
// Bước làm được ngay: đang chờ làm, làm lại, hoặc lỗi cần chạy lại, và mọi bước trước đã xong
export const buocLamDuoc = (buoc: Buoc[], tinh: Map<string, TinhBuoc>) =>
  sapThuTu(buoc).filter((b) => ["tiep", "lamLai", "loi"].includes(tinh.get(b.id)?.trangThai ?? "") && b.sau.every((x) => tinh.get(x)?.trangThai === "xong"));
