// Xuất tài liệu soạn trên web ra .docx, .xlsx và trang HTML (để in ra PDF hoặc xem qua link chia sẻ).
// Chạy trên máy chủ. Ảnh trong văn bản được nhúng thẳng vào tệp xuất, chỉ nhận ảnh nằm trong kho của Hub.
import { strToU8, zipSync } from "fflate";
import { docTep, type TepRieng } from "@/lib/kho-rieng";
import { tenGon } from "@/lib/hien-tep";

// ---- Định dạng lưu ----
export type VanBan = { kieu: "hdoc"; json: unknown; html: string };
export type O = { v?: string | number | boolean; m?: string | number; f?: string; bl?: number; it?: number; fc?: string; bg?: string; ct?: { t?: string } };
export type Trang = {
  name: string;
  id?: string;
  order?: number;
  celldata?: { r: number; c: number; v: O | null }[];
  config?: { merge?: Record<string, { r: number; c: number; rs: number; cs: number }>; columnlen?: Record<string, number>; rowlen?: Record<string, number> };
  [k: string]: unknown;
};
// univer: dữ liệu đầy đủ của trình bảng tính (định dạng, lọc, ảnh…); sheets: bản gọn để xuất tệp
export type BangTinh = { kieu: "hsheet"; sheets: Trang[]; univer?: unknown };

export const vanBanTrong = (): VanBan => ({ kieu: "hdoc", json: { type: "doc", content: [{ type: "paragraph" }] }, html: "<p></p>" });
export const bangTinhTrong = (): BangTinh => ({ kieu: "hsheet", sheets: [{ name: "Trang 1", order: 0, celldata: [] }] });

export function docNoiDung(tep: TepRieng, noiDung: Buffer): VanBan | BangTinh {
  try {
    const d = JSON.parse(noiDung.toString("utf8"));
    if (tep.loai === "hdoc" && d?.kieu === "hdoc") return d as VanBan;
    if (tep.loai === "hsheet" && d?.kieu === "hsheet" && Array.isArray(d.sheets)) return d as BangTinh;
  } catch {}
  return tep.loai === "hsheet" ? bangTinhTrong() : vanBanTrong();
}

const thoat = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---- Văn bản ----
const KIEU_ANH: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif" };

// Thay ảnh /tep/<id> bằng dữ liệu nhúng; ảnh trỏ ra ngoài hoặc không còn thì bỏ (không để máy chủ tải địa chỉ lạ)
async function nhungAnh(html: string) {
  const the = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const thay = new Map<string, string>();
  for (const t of new Set(the)) {
    const id = t.match(/\ssrc="\/tep\/([a-f0-9]{16})"/)?.[1];
    const kq = id ? await docTep(id) : null;
    const kieu = kq && kq.muc === "anh" ? KIEU_ANH[kq.tep.loai] : undefined;
    thay.set(t, kq && kieu ? t.replace(/\ssrc="[^"]*"/, ` src="data:${kieu};base64,${kq.noiDung.toString("base64")}"`) : "");
  }
  return html.replace(/<img\b[^>]*>/gi, (t) => thay.get(t) ?? "");
}

export async function docxTuVanBan(tep: TepRieng, vb: VanBan) {
  const { default: HTMLtoDOCX } = await import("@turbodocx/html-to-docx");
  const html = await nhungAnh(vb.html || "<p></p>");
  const kq = await HTMLtoDOCX(`<!DOCTYPE html><html><body>${html}</body></html>`, null, {
    title: tenGon(tep.ten),
    font: "Arial",
    fontSize: 22,
    table: { row: { cantSplit: true } },
  });
  return Buffer.from(kq instanceof Blob ? await kq.arrayBuffer() : (kq as ArrayBuffer));
}

const CSS_TRANG = `body{font-family:"Noto Sans",Arial,sans-serif;color:#000;max-width:820px;margin:32px auto;padding:0 24px;line-height:1.6;font-size:15px}
h1{font-size:1.7em}h2{font-size:1.35em}h3{font-size:1.15em}h1,h2,h3{line-height:1.3;margin:1.2em 0 .5em}
img{max-width:100%;height:auto}table{border-collapse:collapse;margin:12px 0}th,td{border:1px solid #cdcecb;padding:6px 10px;vertical-align:top;text-align:left}
th{background:#f4f5f7}td>p,th>p{margin:0}ul[data-type=taskList]{list-style:none;padding-left:.2em}ul[data-type=taskList] li{display:flex;gap:.5em}ul[data-type=taskList] li>label{margin-top:.15em}hr{border:0;border-top:1px solid #c7c7c7}mark{padding:0 1px}a{color:#1155cc}blockquote{border-left:3px solid #f58220;margin:12px 0;padding-left:14px;color:#48535b}
.tieu-de-trang{color:#043b72;border-bottom:2px solid #f58220;padding-bottom:8px}
.bang td{min-width:64px;white-space:pre-wrap}.bang .so{text-align:right}.bang th{color:#48535b;font-weight:600}
@media print{body{margin:0;max-width:none}}`;

const trangHtml = (tieuDe: string, than: string, inNgay: boolean) =>
  `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${thoat(tieuDe)}</title><style>${CSS_TRANG}</style></head><body>${than}${inNgay ? "<script>addEventListener('load',()=>setTimeout(()=>print(),300))</script>" : ""}</body></html>`;

export async function htmlTuVanBan(tep: TepRieng, vb: VanBan, inNgay = false) {
  return trangHtml(tenGon(tep.ten), `<h1 class="tieu-de-trang">${thoat(tenGon(tep.ten))}</h1>${await nhungAnh(vb.html || "")}`, inNgay);
}

// ---- Bảng tính ----
const tenCot = (c: number) => {
  let s = "";
  for (let n = c + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
};
const laSo = (o: O) => typeof o.v === "number" || (o.ct?.t === "n" && o.v !== "" && o.v != null && Number.isFinite(Number(o.v)));
const oCo = (t: Trang) => (t.celldata ?? []).filter((x) => x.v && (x.v.v != null || x.v.f));
const xepTrang = (b: BangTinh) => [...b.sheets].sort((a, c) => (a.order ?? 0) - (c.order ?? 0));

export function htmlTuBangTinh(tep: TepRieng, b: BangTinh, inNgay = false) {
  const than = xepTrang(b)
    .map((t) => {
      const o = oCo(t);
      if (!o.length) return `<h2>${thoat(t.name)}</h2><p>(Trang trống)</p>`;
      const maxR = Math.max(...o.map((x) => x.r));
      const maxC = Math.max(...o.map((x) => x.c));
      const luoi = new Map(o.map((x) => [`${x.r}_${x.c}`, x.v as O]));
      let h = `<h2>${thoat(t.name)}</h2><table class="bang"><tr><th></th>${Array.from({ length: maxC + 1 }, (_, c) => `<th>${tenCot(c)}</th>`).join("")}</tr>`;
      for (let r = 0; r <= maxR; r++) {
        h += `<tr><th>${r + 1}</th>`;
        for (let c = 0; c <= maxC; c++) {
          const x = luoi.get(`${r}_${c}`);
          const kieu = x ? [x.bl ? "font-weight:700" : "", x.it ? "font-style:italic" : "", x.fc ? `color:${thoat(x.fc)}` : "", x.bg ? `background:${thoat(x.bg)}` : ""].filter(Boolean).join(";") : "";
          h += `<td${x && laSo(x) ? ' class="so"' : ""}${kieu ? ` style="${kieu}"` : ""}>${x ? thoat(x.m ?? x.v ?? "") : ""}</td>`;
        }
        h += "</tr>";
      }
      return `${h}</table>`;
    })
    .join("");
  return trangHtml(tenGon(tep.ten), `<h1 class="tieu-de-trang">${thoat(tenGon(tep.ten))}</h1>${than}`, inNgay);
}

// Tệp .xlsx tối giản: giá trị, công thức (kèm kết quả đã tính), in đậm/nghiêng, độ rộng cột, ô gộp
export function xlsxTuBangTinh(b: BangTinh) {
  const trang = xepTrang(b);
  const daDung = new Set<string>();
  const tenTrang = trang.map((t, i) => {
    let ten = String(t.name || `Trang ${i + 1}`).replace(/[[\]:*?/\\]/g, " ").slice(0, 31).trim() || `Trang ${i + 1}`;
    while (daDung.has(ten.toLowerCase())) ten = `${ten.slice(0, 27)} ${i + 1}`;
    daDung.add(ten.toLowerCase());
    return ten;
  });
  const tep: Record<string, Uint8Array> = {};
  const x = (s: string) => strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${s}`);
  const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

  tep["[Content_Types].xml"] = x(
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${trang
      .map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`)
      .join("")}</Types>`,
  );
  tep["_rels/.rels"] = x(
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
  );
  tep["xl/workbook.xml"] = x(`<workbook ${NS}><sheets>${tenTrang.map((t, i) => `<sheet name="${thoat(t)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets><calcPr fullCalcOnLoad="1"/></workbook>`);
  tep["xl/_rels/workbook.xml.rels"] = x(
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${trang
      .map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`)
      .join("")}<Relationship Id="rId${trang.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
  );
  // Kiểu 0 thường, 1 đậm, 2 nghiêng, 3 đậm nghiêng
  tep["xl/styles.xml"] = x(
    `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="4"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font><font><i/><sz val="11"/><name val="Arial"/></font><font><b/><i/><sz val="11"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf fontId="0"/><xf fontId="1" applyFont="1"/><xf fontId="2" applyFont="1"/><xf fontId="3" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
  );

  trang.forEach((t, i) => {
    const hang = new Map<number, string[]>();
    for (const { r, c, v: o } of oCo(t).sort((a, b) => a.r - b.r || a.c - b.c)) {
      if (!o) continue;
      const s = (o.bl ? 1 : 0) + (o.it ? 2 : 0);
      const dc = `${tenCot(c)}${r + 1}`;
      const kieu = s ? ` s="${s}"` : "";
      let the: string;
      if (o.f) {
        const f = `<f>${thoat(o.f.replace(/^=/, ""))}</f>`;
        the = laSo(o) ? `<c r="${dc}"${kieu}>${f}<v>${Number(o.v)}</v></c>` : `<c r="${dc}"${kieu} t="str">${f}<v>${thoat(o.v ?? "")}</v></c>`;
      } else if (typeof o.v === "boolean") the = `<c r="${dc}"${kieu} t="b"><v>${o.v ? 1 : 0}</v></c>`;
      else if (laSo(o)) the = `<c r="${dc}"${kieu}><v>${Number(o.v)}</v></c>`;
      else the = `<c r="${dc}"${kieu} t="inlineStr"><is><t xml:space="preserve">${thoat(o.v)}</t></is></c>`;
      hang.set(r, [...(hang.get(r) ?? []), the]);
    }
    const rong = Object.entries(t.config?.columnlen ?? {})
      .map(([c, px]) => [Number(c), Number(px)] as const)
      .filter(([c, px]) => Number.isInteger(c) && c >= 0 && px > 0)
      .sort((a, b) => a[0] - b[0])
      .map(([c, px]) => `<col min="${c + 1}" max="${c + 1}" width="${Math.round((px / 7) * 100) / 100}" customWidth="1"/>`);
    const gop = Object.values(t.config?.merge ?? {})
      .filter((m) => m && m.rs >= 1 && m.cs >= 1 && (m.rs > 1 || m.cs > 1))
      .map((m) => `<mergeCell ref="${tenCot(m.c)}${m.r + 1}:${tenCot(m.c + m.cs - 1)}${m.r + m.rs}"/>`);
    tep[`xl/worksheets/sheet${i + 1}.xml`] = x(
      `<worksheet ${NS}>${rong.length ? `<cols>${rong.join("")}</cols>` : ""}<sheetData>${[...hang.entries()]
        .map(([r, o]) => `<row r="${r + 1}">${o.join("")}</row>`)
        .join("")}</sheetData>${gop.length ? `<mergeCells count="${gop.length}">${gop.join("")}</mergeCells>` : ""}</worksheet>`,
    );
  });
  return Buffer.from(zipSync(tep, { level: 6 }));
}
