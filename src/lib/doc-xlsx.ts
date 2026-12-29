// Đọc tệp .xlsx trên trình duyệt thành dữ liệu cho trình bảng tính Univer, chỉ để xem.
// Lấy giá trị Excel đã tính sẵn (không tính lại công thức), định dạng ô, viền, ô gộp, độ rộng, vùng cố định.
import { strFromU8, unzipSync } from "fflate";
import type { SoUniver } from "@/lib/bang-univer";

type Kieu = Record<string, unknown>;
const GIAI_NEN_TOI_DA = 300 * 1024 * 1024;

const con = (e: Element | null | undefined, ten: string) => (e ? Array.from(e.children).filter((x) => x.localName === ten) : []);
const mot = (e: Element | null | undefined, ten: string) => con(e, ten)[0] ?? null;
const bat = (e: Element | null) => !!e && !["0", "false", "none"].includes(e.getAttribute("val") ?? "1");

// Định dạng số có sẵn của Excel (mã dưới 164 không ghi trong tệp)
const SO_SAN: Record<number, string> = {
  1: "0", 2: "0.00", 3: "#,##0", 4: "#,##0.00", 9: "0%", 10: "0.00%", 11: "0.00E+00", 12: "# ?/?", 13: "# ??/??",
  14: "dd/mm/yyyy", 15: "d-mmm-yy", 16: "d-mmm", 17: "mmm-yy", 18: "h:mm AM/PM", 19: "h:mm:ss AM/PM", 20: "h:mm", 21: "h:mm:ss", 22: "dd/mm/yyyy h:mm",
  37: "#,##0;(#,##0)", 38: "#,##0;[Red](#,##0)", 39: "#,##0.00;(#,##0.00)", 40: "#,##0.00;[Red](#,##0.00)",
  41: "#,##0;-#,##0;\"-\"", 42: "#,##0;-#,##0;\"-\"", 43: "#,##0.00;-#,##0.00;\"-\"", 44: "#,##0.00;-#,##0.00;\"-\"",
  45: "mm:ss", 46: "[h]:mm:ss", 47: "mm:ss.0", 48: "##0.0E+0", 49: "@",
};
const VIEN: Record<string, number> = { thin: 1, hair: 2, dotted: 3, dashed: 4, dashDot: 5, dashDotDot: 6, double: 7, medium: 8, mediumDashed: 9, mediumDashDot: 10, mediumDashDotDot: 11, slantDashDot: 12, thick: 13 };
const MAU_SO = "000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 800000 008000 000080 808000 800080 008080 C0C0C0 808080 9999FF 993366 FFFFCC CCFFFF 660066 FF8080 0066CC CCCCFF 000080 FF00FF FFFF00 00FFFF 800080 800000 008080 0000FF 00CCFF CCFFFF CCFFCC FFFF99 99CCFF FF99CC CC99FF FFCC99 3366FF 33CCCC 99CC00 FFCC00 FF9900 FF6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333".split(" ");

// Sắc độ (tint) theo cách của Excel: dương là pha về trắng, âm là pha về đen
function phaMau(hex: string, tint: number) {
  if (!tint) return hex;
  return [0, 2, 4]
    .map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16);
      return Math.round(tint < 0 ? v * (1 + tint) : v + (255 - v) * tint).toString(16).padStart(2, "0");
    })
    .join("");
}

const viTri = (ref: string): [number, number] => {
  const m = /^\$?([A-Z]+)\$?(\d+)$/.exec(ref);
  if (!m) return [0, 0];
  let c = 0;
  for (const k of m[1]) c = c * 26 + k.charCodeAt(0) - 64;
  return [Number(m[2]) - 1, c - 1];
};

export function docXlsx(duLieu: ArrayBuffer, id: string): { so: SoUniver; coHinh: boolean } {
  let tong = 0;
  let coHinh = false;
  const tep = unzipSync(new Uint8Array(duLieu), {
    filter: (f) => {
      if (/^xl\/(charts|media)\//.test(f.name)) coHinh = true;
      if (!/^xl\/(workbook|styles|sharedStrings)\.xml$|^xl\/_rels\/workbook\.xml\.rels$|^xl\/theme\/|^xl\/worksheets\/[^/]+\.xml$/i.test(f.name)) return false;
      tong += f.originalSize;
      if (tong > GIAI_NEN_TOI_DA) throw new Error("Tệp giải nén quá lớn");
      return true;
    },
  });
  const xml = (ten: string) => (tep[ten] ? new DOMParser().parseFromString(strFromU8(tep[ten]), "application/xml").documentElement : null);

  const so = xml("xl/workbook.xml");
  if (!so) throw new Error("Không phải tệp .xlsx");
  const lienKet = new Map(con(xml("xl/_rels/workbook.xml.rels"), "Relationship").map((r) => [r.getAttribute("Id"), r.getAttribute("Target") ?? ""]));

  // Màu chủ đề
  const cheDo = xml(Object.keys(tep).find((x) => x.startsWith("xl/theme/")) ?? "")?.getElementsByTagNameNS("*", "clrScheme")[0];
  const mauChuDe = ["lt1", "dk1", "lt2", "dk2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"].map((k) => {
    const m = mot(cheDo, k)?.firstElementChild;
    return (m?.getAttribute("lastClr") ?? m?.getAttribute("val") ?? "000000").slice(-6);
  });
  const mau = (e: Element | null): { rgb: string } | undefined => {
    if (!e) return undefined;
    const chuDe = e.getAttribute("theme");
    const chiSo = e.getAttribute("indexed");
    const goc = e.getAttribute("rgb")?.slice(-6) ?? (chuDe !== null ? mauChuDe[Number(chuDe)] : chiSo !== null ? MAU_SO[Number(chiSo) < 8 ? Number(chiSo) : Number(chiSo) - 8] : undefined);
    return goc && /^[0-9a-f]{6}$/i.test(goc) ? { rgb: `#${phaMau(goc, Number(e.getAttribute("tint") ?? 0))}` } : undefined;
  };

  // Kiểu ô: ghép phông, nền, viền, căn lề, định dạng số thành một kiểu của Univer
  const st = xml("xl/styles.xml");
  const dinhDang = new Map(con(mot(st, "numFmts"), "numFmt").map((x) => [Number(x.getAttribute("numFmtId")), x.getAttribute("formatCode") ?? ""]));
  const phong = con(mot(st, "fonts"), "font").map((f): Kieu => ({
    ff: mot(f, "name")?.getAttribute("val") ?? "Arial",
    fs: Number(mot(f, "sz")?.getAttribute("val") ?? 11),
    ...(bat(mot(f, "b")) ? { bl: 1 } : {}),
    ...(bat(mot(f, "i")) ? { it: 1 } : {}),
    ...(bat(mot(f, "u")) ? { ul: { s: 1 } } : {}),
    ...(bat(mot(f, "strike")) ? { st: { s: 1 } } : {}),
    ...(mau(mot(f, "color")) ? { cl: mau(mot(f, "color")) } : {}),
  }));
  const nen = con(mot(st, "fills"), "fill").map((f): Kieu => {
    const p = mot(f, "patternFill");
    const m = p && p.getAttribute("patternType") === "solid" ? mau(mot(p, "fgColor")) : mau(mot(mot(mot(f, "gradientFill"), "stop"), "color"));
    return m ? { bg: m } : {};
  });
  const vien = con(mot(st, "borders"), "border").map((b): Kieu => {
    const bd: Kieu = {};
    for (const [ten, k] of [["left", "l"], ["right", "r"], ["top", "t"], ["bottom", "b"]]) {
      const c = mot(b, ten);
      const s = VIEN[c?.getAttribute("style") ?? ""];
      if (s) bd[k] = { s, cl: mau(mot(c, "color")) ?? { rgb: "#000000" } };
    }
    return Object.keys(bd).length ? { bd } : {};
  });
  const NGANG: Record<string, number> = { left: 1, center: 2, right: 3, justify: 4, centerContinuous: 2, distributed: 4 };
  const DOC: Record<string, number> = { top: 1, center: 2, bottom: 3 };
  const styles: Record<string, Kieu> = {};
  con(mot(st, "cellXfs"), "xf").forEach((x, i) => {
    const n = (t: string) => Number(x.getAttribute(t) ?? 0);
    const cl = mot(x, "alignment");
    const mauSo = dinhDang.get(n("numFmtId")) ?? SO_SAN[n("numFmtId")];
    styles[`k${i}`] = {
      ...phong[n("fontId")],
      ...nen[n("fillId")],
      ...vien[n("borderId")],
      ...(NGANG[cl?.getAttribute("horizontal") ?? ""] ? { ht: NGANG[cl!.getAttribute("horizontal")!] } : {}),
      vt: DOC[cl?.getAttribute("vertical") ?? "bottom"] ?? 3,
      ...(cl?.getAttribute("wrapText") === "1" ? { tb: 3 } : {}),
      ...(mauSo && mauSo !== "General" ? { n: { pattern: mauSo } } : {}),
    };
  });

  // Chuỗi dùng chung; bỏ phần phiên âm (rPh)
  const chu = (e: Element | null) => (e ? [...con(e, "t"), ...con(e, "r").flatMap((r) => con(r, "t"))].map((t) => t.textContent ?? "").join("") : "");
  const chuoi = con(xml("xl/sharedStrings.xml"), "si").map(chu);

  const sheets: SoUniver["sheets"] = {};
  const sheetOrder: string[] = [];
  for (const [i, s] of con(mot(so, "sheets"), "sheet").entries()) {
    if ((s.getAttribute("state") ?? "visible") !== "visible") continue;
    const rid = Array.from(s.attributes).find((a) => a.localName === "id" && a.name !== "sheetId")?.value ?? "";
    const dich = lienKet.get(rid) ?? "";
    const t = xml(dich.startsWith("/") ? dich.slice(1) : `xl/${dich}`);
    if (!t) continue;

    const cellData: Record<string, Record<string, { v?: string | number; t?: number; s?: string }>> = {};
    const rowData: Record<string, Kieu> = {};
    let cuoiR = 0;
    let cuoiC = 0;
    let r = -1;
    for (const h of con(mot(t, "sheetData"), "row")) {
      r = h.hasAttribute("r") ? Number(h.getAttribute("r")) - 1 : r + 1;
      const cao = Number(h.getAttribute("ht"));
      const an = h.getAttribute("hidden") === "1";
      if (cao || an) rowData[r] = { ...(cao ? { h: Math.round((cao * 4) / 3), ia: 0 } : {}), ...(an ? { hd: 1 } : {}) };
      let c = -1;
      for (const o of con(h, "c")) {
        c = o.hasAttribute("r") ? viTri(o.getAttribute("r")!)[1] : c + 1;
        const loai = o.getAttribute("t") ?? "n";
        const tho = mot(o, "v")?.textContent ?? null;
        const v = loai === "s" ? chuoi[Number(tho)] : loai === "inlineStr" ? chu(mot(o, "is")) : loai === "b" ? (tho === "1" ? "TRUE" : "FALSE") : loai === "n" && tho !== null ? Number(tho) : tho;
        const coChu = v !== null && v !== undefined && v !== "";
        (cellData[r] ??= {})[c] = { ...(coChu ? { v, t: typeof v === "number" ? 2 : 1 } : {}), s: `k${o.getAttribute("s") ?? 0}` };
        if (coChu) {
          cuoiR = Math.max(cuoiR, r);
          cuoiC = Math.max(cuoiC, c);
        }
      }
    }

    const mergeData = con(mot(t, "mergeCells"), "mergeCell").map((m) => {
      const [a, b] = (m.getAttribute("ref") ?? "A1").split(":");
      const [r1, c1] = viTri(a);
      const [r2, c2] = viTri(b ?? a);
      cuoiR = Math.max(cuoiR, r1);
      cuoiC = Math.max(cuoiC, c1);
      return { startRow: r1, endRow: r2, startColumn: c1, endColumn: c2 };
    });
    // Nhiều tệp tô kiểu tới tận hàng một triệu: chỉ giữ tới một đoạn sau ô có dữ liệu cuối cùng
    const rowCount = Math.max(cuoiR + 30, 60);
    const columnCount = Math.max(cuoiC + 6, 20);
    for (const k of Object.keys(cellData)) {
      if (Number(k) >= rowCount) delete cellData[k];
      else for (const c of Object.keys(cellData[k])) if (Number(c) >= columnCount) delete cellData[k][c];
    }
    for (const k of Object.keys(rowData)) if (Number(k) >= rowCount) delete rowData[k];

    const columnData: Record<string, Kieu> = {};
    for (const c of con(mot(t, "cols"), "col")) {
      const an = c.getAttribute("hidden") === "1";
      const rong = Number(c.getAttribute("width"));
      for (let k = Number(c.getAttribute("min")) - 1; k < Math.min(Number(c.getAttribute("max")), columnCount); k++) columnData[k] = { ...(rong ? { w: Math.round(rong * 7 + 5) } : {}), ...(an ? { hd: 1 } : {}) };
    }
    const mac = mot(t, "sheetFormatPr");
    const macRong = Math.round(Number(mac?.getAttribute("defaultColWidth") ?? 0) * 7 + 5);
    const defaultColumnWidth = macRong > 5 ? macRong : 88;
    // Hàng không ghi sẵn chiều cao mà có ô xuống dòng: ước lượng số dòng để chữ không bị che
    for (const [k, hang] of Object.entries(cellData)) {
      if (rowData[k]) continue;
      let cao = 0;
      for (const [c, o] of Object.entries(hang)) {
        const ks = styles[o.s ?? ""];
        if (ks?.tb !== 3 || typeof o.v !== "string") continue;
        const co = Number(ks.fs ?? 11);
        const soChu = Math.max(1, Math.floor(Number(columnData[c]?.w ?? defaultColumnWidth) / (co * 0.75)));
        cao = Math.max(cao, o.v.split("\n").reduce((s, d) => s + Math.max(1, Math.ceil(d.length / soChu)), 0) * co * 1.75);
      }
      if (cao > 24) rowData[k] = { h: Math.min(545, Math.round(cao)), ia: 0 };
    }
    const nhin = mot(mot(t, "sheetViews"), "sheetView");
    const co = mot(nhin, "pane");
    const xSplit = Number(co?.getAttribute("xSplit") ?? 0);
    const ySplit = Number(co?.getAttribute("ySplit") ?? 0);
    const sid = `trang-${i + 1}`;
    sheets[sid] = {
      id: sid,
      name: s.getAttribute("name") ?? `Trang ${i + 1}`,
      rowCount,
      columnCount,
      cellData,
      rowData,
      columnData,
      mergeData: mergeData.map((m) => ({ ...m, endRow: Math.min(m.endRow, rowCount - 1), endColumn: Math.min(m.endColumn, columnCount - 1) })),
      defaultColumnWidth,
      defaultRowHeight: Math.round((Number(mac?.getAttribute("defaultRowHeight") ?? 15) * 4) / 3),
      showGridlines: nhin?.getAttribute("showGridLines") === "0" ? 0 : 1,
      ...(co?.getAttribute("state")?.startsWith("frozen") && (xSplit || ySplit) ? { freeze: { xSplit, ySplit, startRow: ySplit || -1, startColumn: xSplit || -1 } } : {}),
    } as SoUniver["sheets"][string];
    sheetOrder.push(sid);
  }
  if (!sheetOrder.length) throw new Error("Tệp không có trang tính nào");
  return { so: { id, name: "", sheetOrder, sheets, styles: styles as SoUniver["styles"] }, coHinh };
}
