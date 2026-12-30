// Claude điều khiển mục Đăng bài (qua MCP). Mọi thao tác đi qua đúng các hàm và chốt chặn của người dùng thường.
// Cố ý KHÔNG có: duyệt bài, mở lại sau khi dừng khẩn cấp, xoá bất cứ thứ gì, sửa thành viên hay tài khoản.
import {
  LoiDang, TAC_NHAN, bay, danhDauDang, datDung, docKho, doiCot, doiGio, lamLoat, luuBai, luuKenh, luuYTuong,
} from "@/lib/dang-bai";
import {
  DS_NEN, boDau, daDangHet, dichMoi, gioCua, gioTrongNgay, khungTrong, loiBai, nenCua, ngayCua, tinhKpi, tinhTrang, tuNgayGio, laVideo, congNgay,
  type Bai, type KhoDang,
} from "@/lib/dang-bai-chung";
import { canhBao, lanDung, soatRuiRo, timTrung, tongQuanKenh } from "@/lib/dang-bai-soat";

type Vao = Record<string, unknown>;
const chuoi = (x: unknown) => (typeof x === "string" ? x : undefined);
const vn = (t: number | null) => (t == null ? null : `${ngayCua(t)} ${gioCua(t)}`);

function timKenh(k: KhoDang, x: unknown) {
  const tim = boDau(chuoi(x) ?? "");
  const kenh = k.kenh.find((y) => y.id === x || boDau(y.ten) === tim);
  if (!kenh) throw new LoiDang(`Không có kênh "${chuoi(x) ?? ""}". Các kênh: ${k.kenh.map((y) => y.ten).join(", ")}.`, 404);
  return kenh;
}
function docGio(x: unknown): number {
  const m = chuoi(x)?.match(/^(20\d\d-\d\d-\d\d)[ T]([01]\d|2[0-3]):([0-5]\d)$/);
  if (!m || congNgay(m[1], 0) !== m[1]) throw new LoiDang('Giờ phải là giờ Việt Nam dạng "2027-01-05 08:30".');
  const t = tuNgayGio(m[1], `${m[2]}:${m[3]}`);
  if (t <= bay()) throw new LoiDang(`Giờ ${x} đã qua.`);
  return t;
}
const timBai = (k: KhoDang, id: unknown) => {
  const b = k.bai.find((x) => x.id === id);
  if (!b) throw new LoiDang("Không tìm thấy bài này.", 404);
  return b;
};

const gon = (k: KhoDang, b: Bai, day = false) => ({
  id: b.id, v: b.v, kenh: k.kenh.find((x) => x.id === b.kenh)?.ten, tieuDe: b.tieuDe, trangThai: tinhTrang(b, bay()), gioDang: vn(b.lich),
  nen: b.dich.map((d) => d.nen), coVideo: !!b.video, gopY: b.gopY,
  ...(day && {
    noiDung: b.noiDung,
    noiDungRieng: Object.fromEntries(b.dich.filter((d) => d.noiDung != null).map((d) => [d.nen, d.noiDung])),
    video: k.tep.find((t) => t.id === b.video)?.ten ?? null,
    noiDang: b.dich.map((d) => ({ nen: d.nen, gio: vn(d.t ?? b.lich), dangLuc: vn(d.dangLuc), link: d.link, xem: d.so?.xem ?? null })),
    conThieu: loiBai(b), ruiRo: soatRuiRo(b), trungChuDe: timTrung(b.tieuDe, k, bay(), { bai: b.id }),
    nhatKy: b.nhatKy.slice(-10).map((x) => `${vn(x.luc)} ${x.ai}: ${x.viec}`),
  }),
});

// ghi: các trường Claude đưa; trường không đưa thì giữ như cũ (bài mới thì lấy mặc định)
async function ghiBai(k: KhoDang, x: Vao, ai: object) {
  const cu = x.id ? timBai(k, x.id) : null;
  if (cu && cu.v !== x.v) throw new LoiDang("Bài đã đổi từ lần bạn đọc. Đọc lại bài rồi sửa.", 409);
  const kenh = x.kenh !== undefined || !cu ? timKenh(k, x.kenh) : timKenh(k, cu.kenh);
  if (x.nen !== undefined && (!Array.isArray(x.nen) || x.nen.some((n) => !DS_NEN.includes(n)))) throw new LoiDang(`Nền tảng chỉ nhận: ${DS_NEN.join(", ")}.`);
  const nen = Array.isArray(x.nen) ? DS_NEN.filter((n) => (x.nen as unknown[]).includes(n)) : cu ? cu.dich.map((d) => d.nen) : nenCua(k, kenh.id);
  const rieng = (x.noiDungRieng ?? {}) as Vao;
  const video = chuoi(x.video);
  const tep = video ? k.tep.find((t) => laVideo(t) && !t.mau && (t.id === video || t.ten === video)) : null;
  if (video && !tep) throw new LoiDang(`Không có video "${video}" trong Media.`, 404);
  let lich = cu?.lich ?? null;
  if (x.gio === "khung-trong") {
    lich = khungTrong(kenh, k.bai, bay(), cu?.id);
    if (lich == null) throw new LoiDang(`${kenh.ten} chưa đặt khung giờ hoặc đã kín lịch.`);
  } else if (x.gio !== undefined) lich = docGio(x.gio);
  // Bài mới trùng hẳn tên với bài cùng kênh thì từ chối: hay gặp khi Claude làm lại một việc đã làm
  const tieuDe = chuoi(x.tieuDe) ?? cu?.tieuDe ?? "";
  const trung = !cu && k.bai.find((b) => b.kenh === kenh.id && boDau(b.tieuDe) === boDau(tieuDe));
  if (trung) throw new LoiDang(`Kênh đã có bài "${trung.tieuDe}" (id ${trung.id}).`, 409);
  const bai = await luuBai({
    ...(cu ?? {}), id: cu?.id, v: cu?.v, kenh: kenh.id, tieuDe, noiDung: chuoi(x.noiDung) ?? cu?.noiDung ?? "", video: tep?.id ?? cu?.video ?? null, bia: cu?.bia ?? null, lich,
    dich: nen.map((n) => {
      const c = cu?.dich.find((d) => d.nen === n) ?? dichMoi(n);
      return { ...c, noiDung: n in rieng ? (chuoi(rieng[n]) ?? null) : c.noiDung };
    }),
    yTuong: x.yTuong, guiDuyet: x.guiDuyet === true, ...ai,
  });
  return bai;
}

export async function dieuKhien(v: Vao, tenMa: string): Promise<object> {
  const ai = { [TAC_NHAN]: `Claude (${tenMa})` };
  const k = await docKho();
  const nay = bay();
  switch (v.viec) {
    case "tong-quan": {
      const dang = k.bai.reduce<Record<string, number>>((m, b) => {
        const t = b.dich.reduce<number | null>((x, d) => (d.dangLuc && (x == null || d.dangLuc < x) ? d.dangLuc : x), null);
        if (t != null && ngayCua(t) >= k.kpi.tuNgay) m[b.kenh] = (m[b.kenh] ?? 0) + 1;
        return m;
      }, {});
      const kpi = tinhKpi(k.kpi, k.kenh, { daDang: dang, gan30: {}, anDi: 0 }, nay);
      return {
        bayGio: vn(nay), dungKhanCap: lanDung(k), canhBao: canhBao(k, nay).map(({ gap, chu, bai }) => ({ gap, chu, bai })),
        choDuyet: k.bai.filter((b) => b.trangThai === "cho-duyet").length,
        kenh: tongQuanKenh(k, nay).map((x) => ({
          id: x.k.id, ten: x.k.ten, moTa: x.k.moTa, giongVan: x.k.giongVan, chanBai: x.k.chanBai, khungGio: x.k.khungGio,
          taiKhoan: x.nen.filter((n) => n.tk).map((n) => ({ nen: n.nen, ten: n.tk!.ten, tamDung: n.tk!.tamDung })),
          theoDoi: x.theoDoi, xem30Ngay: x.xem30, khung3Ngay: `${x.khungCo}/${x.khung}`,
          khungTrong: Array.from({ length: 14 }, (_, i) => congNgay(ngayCua(nay), i)).flatMap((n) => gioTrongNgay(x.k, n).map((g) => tuNgayGio(n, g))).filter((t) => t > nay && !k.bai.some((b) => b.kenh === x.k.id && b.lich === t)).slice(0, 14).map(vn),
          daDang: kpi.dong.find((d) => d.k.id === x.k.id)?.daDang, chiTieu: kpi.dong.find((d) => d.k.id === x.k.id)?.mucTieu,
          yTuongCho: k.yTuong.filter((y) => y.kenh === x.k.id && y.cot === "moi").length,
        })),
      };
    }
    case "xem-bai": {
      if (v.id) return { bai: gon(k, timBai(k, v.id), true) };
      const kenh = v.kenh ? timKenh(k, v.kenh).id : null;
      const tim = boDau(chuoi(v.tim) ?? "");
      const ds = k.bai.filter((b) => (!kenh || b.kenh === kenh) && (v.trangThai ? tinhTrang(b, nay) === v.trangThai : !daDangHet(b)) && (!tim || boDau(b.tieuDe).includes(tim))).sort((a, b) => (a.lich ?? Infinity) - (b.lich ?? Infinity));
      return { tong: ds.length, bai: ds.slice(0, 100).map((b) => gon(k, b)) };
    }
    case "xem-y-tuong": {
      const kenh = v.kenh ? timKenh(k, v.kenh).id : null;
      const ds = k.yTuong.filter((y) => (!kenh || y.kenh === kenh) && y.cot !== "xong");
      return { tong: ds.length, yTuong: ds.slice(0, 200).map((y) => ({ id: y.id, v: y.v, ten: y.ten, noiDung: y.noiDung.slice(0, 500), cot: y.cot, kenh: k.kenh.find((x) => x.id === y.kenh)?.ten ?? null })) };
    }
    case "xem-video": {
      const dung = new Set(k.bai.map((b) => b.video));
      return { video: k.tep.filter((t) => laVideo(t) && !t.mau).slice(0, 200).map((t) => ({ id: t.id, ten: t.ten, giay: t.giay, kenh: k.kenh.find((x) => x.id === t.kenh)?.ten ?? null, daGan: dung.has(t.id) })) };
    }
    case "ghi-bai": {
      const ds = Array.isArray(v.bai) ? (v.bai as Vao[]) : [];
      if (!ds.length || ds.length > 50) throw new LoiDang("Mỗi lần từ 1 tới 50 bài.");
      const xong: object[] = [];
      const loi: string[] = [];
      for (const x of ds)
        try {
          // Đọc lại kho sau mỗi bài để khung giờ vừa lấy không bị lấy lần nữa
          const b = await ghiBai(await docKho(), x ?? {}, ai);
          xong.push(gon(await docKho(), b, true));
        } catch (e) {
          if (!(e instanceof LoiDang)) throw e;
          loi.push(`${chuoi(x?.tieuDe) ?? chuoi(x?.id) ?? "?"}: ${e.message}`);
        }
      return { xong, loi };
    }
    case "xep-lich":
    case "gui-duyet":
      return lamLoat({ lam: v.viec, ds: v.ds, ...ai });
    case "doi-gio":
      await doiGio({ id: v.id, v: v.v, t: docGio(v.gio), ...ai });
      return { bai: gon(await docKho(), timBai(await docKho(), v.id)) };
    case "ghi-y-tuong": {
      const ds = Array.isArray(v.yTuong) ? (v.yTuong as Vao[]) : [];
      if (!ds.length || ds.length > 100) throw new LoiDang("Mỗi lần từ 1 tới 100 ý tưởng.");
      const vao = ds.map((x) => ({ ten: chuoi(x?.ten)?.trim(), noiDung: chuoi(x?.noiDung) ?? "", kenh: x?.kenh ? timKenh(k, x.kenh).id : null }));
      if (vao.some((x) => !x.ten)) throw new LoiDang("Ý tưởng cần có tên. Chưa ghi ý tưởng nào.");
      const boQua: string[] = [];
      const luuY: object[] = [];
      let them = 0;
      const co = new Set(k.yTuong.map((y) => `${y.kenh}\n${boDau(y.ten)}`));
      for (const x of vao) {
        const khoa = `${x.kenh}\n${boDau(x.ten!)}`;
        if (co.has(khoa)) {
          boQua.push(x.ten!);
          continue;
        }
        co.add(khoa);
        const trung = timTrung(x.ten!, k, nay);
        if (trung.length) luuY.push({ ten: x.ten, giong: trung.map((t) => `${t.ten} (${t.khi})`) });
        await luuYTuong({ ...x, cot: "moi" });
        them++;
      }
      return { them, daCo: boQua, coTheTrung: luuY };
    }
    case "doi-cot":
      await doiCot({ id: v.id, v: v.v, cot: v.cot });
      return { ok: true };
    case "khung-gio": {
      const kenh = timKenh(k, v.kenh);
      if (!Array.isArray(v.khungGio)) throw new LoiDang("Thiếu danh sách khung giờ.");
      await luuKenh({ ...kenh, khungGio: v.khungGio });
      return { ok: true, khungGio: (await docKho()).kenh.find((x) => x.id === kenh.id)!.khungGio };
    }
    case "da-dang":
      // Claude ghi nhận thì phải có link làm bằng chứng
      if (!/^https:\/\/\S+$/.test(chuoi(v.link) ?? "")) throw new LoiDang("Cần link bài đã đăng.");
      await danhDauDang({ id: v.id, v: v.v, nen: v.nen, xong: true, link: v.link, ...ai });
      return { bai: gon(await docKho(), timBai(await docKho(), v.id), true) };
    case "dung-khan":
      await datDung({ dung: true, lyDo: v.lyDo, ...ai });
      return { ok: true, nhac: "Đã dừng mọi kênh. Chỉ người dùng mở lại được, trên Hub." };
    default:
      throw new LoiDang("Claude không có quyền làm việc này. Việc duyệt, mở lại và xoá do người dùng làm trên Hub.", 403);
  }
}
