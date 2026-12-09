// Chuyển qua lại giữa bảng tính lưu trên Hub và dữ liệu của trình bảng tính Univer.
// Không phụ thuộc thư viện nào nên chạy được cả trên trình duyệt lẫn máy chủ.
import type { BangTinh, O, Trang } from "@/lib/xuat-soan";

type KieuO = { bl?: number; it?: number; cl?: { rgb?: string }; bg?: { rgb?: string } } | null | undefined;
type OUniver = { v?: string | number | boolean | null; f?: string | null; s?: string | KieuO; t?: number; p?: { body?: { dataStream?: string } } };
type TrangUniver = {
  id: string;
  name: string;
  rowCount?: number;
  columnCount?: number;
  cellData?: Record<string, Record<string, OUniver>>;
  mergeData?: { startRow: number; endRow: number; startColumn: number; endColumn: number }[];
  columnData?: Record<string, { w?: number }>;
  rowData?: Record<string, { h?: number }>;
  [k: string]: unknown;
};
export type SoUniver = {
  id: string;
  name?: string;
  sheetOrder: string[];
  sheets: Record<string, TrangUniver>;
  styles?: Record<string, KieuO>;
  [k: string]: unknown;
};

const HANG = 1000;
const COT = 26;

// Bảng tính tạo trước đây (chỉ có danh sách ô) mở bằng Univer
export function sangUniver(b: BangTinh, id: string): SoUniver {
  if (b.univer) return b.univer as SoUniver;
  const ds = [...(b.sheets.length ? b.sheets : [{ name: "Trang 1", celldata: [] } as Trang])].sort((a, c) => (a.order ?? 0) - (c.order ?? 0));
  const sheets: Record<string, TrangUniver> = {};
  const sheetOrder: string[] = [];
  ds.forEach((t, i) => {
    const sid = `trang-${i + 1}`;
    const cellData: Record<string, Record<string, OUniver>> = {};
    let maxR = 0;
    let maxC = 0;
    for (const { r, c, v: o } of t.celldata ?? []) {
      if (!o || (o.v == null && !o.f)) continue;
      const kieu: KieuO = o.bl || o.it || o.fc || o.bg ? { ...(o.bl ? { bl: 1 } : {}), ...(o.it ? { it: 1 } : {}), ...(o.fc ? { cl: { rgb: o.fc } } : {}), ...(o.bg ? { bg: { rgb: o.bg } } : {}) } : undefined;
      const so = typeof o.v === "number" || (o.ct?.t === "n" && o.v !== "" && Number.isFinite(Number(o.v)));
      (cellData[r] ??= {})[c] = {
        ...(o.v != null ? { v: so ? Number(o.v) : o.v } : {}),
        ...(o.f ? { f: o.f.startsWith("=") ? o.f : `=${o.f}` } : {}),
        ...(so ? { t: 2 } : {}),
        ...(kieu ? { s: kieu } : {}),
      };
      maxR = Math.max(maxR, r);
      maxC = Math.max(maxC, c);
    }
    const columnData: Record<string, { w: number }> = {};
    for (const [c, w] of Object.entries(t.config?.columnlen ?? {})) if (Number(w) > 0) columnData[c] = { w: Number(w) };
    const rowData: Record<string, { h: number }> = {};
    for (const [r, h] of Object.entries(t.config?.rowlen ?? {})) if (Number(h) > 0) rowData[r] = { h: Number(h) };
    sheets[sid] = {
      id: sid,
      name: t.name || `Trang ${i + 1}`,
      rowCount: Math.max(HANG, maxR + 50),
      columnCount: Math.max(COT, maxC + 5),
      cellData,
      mergeData: Object.values(t.config?.merge ?? {})
        .filter((m) => m && (m.rs > 1 || m.cs > 1))
        .map((m) => ({ startRow: m.r, endRow: m.r + m.rs - 1, startColumn: m.c, endColumn: m.c + m.cs - 1 })),
      columnData,
      rowData,
    };
    sheetOrder.push(sid);
  });
  return { id, name: "", sheetOrder, sheets, styles: {} };
}

// Rút từ dữ liệu Univer ra danh sách ô gọn, để máy chủ xuất .xlsx / in / chia sẻ
export function tuUniver(so: SoUniver): Trang[] {
  const kieuCua = (s: OUniver["s"]): KieuO => (typeof s === "string" ? so.styles?.[s] : s);
  return so.sheetOrder
    .map((sid, order) => {
      const t = so.sheets[sid];
      if (!t) return null;
      const celldata: NonNullable<Trang["celldata"]> = [];
      for (const [r, hang] of Object.entries(t.cellData ?? {}))
        for (const [c, x] of Object.entries(hang ?? {})) {
          if (!x) continue;
          const v = x.v ?? x.p?.body?.dataStream?.replace(/\r?\n$/, "").replace(/\r/g, "\n");
          if ((v == null || v === "") && !x.f) continue;
          const k = kieuCua(x.s);
          const o: O = {
            ...(v != null && v !== "" ? { v } : {}),
            ...(x.f ? { f: x.f } : {}),
            ...(x.t === 2 || typeof v === "number" ? { ct: { t: "n" } } : {}),
            ...(k?.bl ? { bl: 1 } : {}),
            ...(k?.it ? { it: 1 } : {}),
            ...(k?.cl?.rgb ? { fc: k.cl.rgb } : {}),
            ...(k?.bg?.rgb ? { bg: k.bg.rgb } : {}),
          };
          celldata.push({ r: Number(r), c: Number(c), v: o });
        }
      const merge: NonNullable<Trang["config"]>["merge"] = {};
      for (const m of t.mergeData ?? []) merge[`${m.startRow}_${m.startColumn}`] = { r: m.startRow, c: m.startColumn, rs: m.endRow - m.startRow + 1, cs: m.endColumn - m.startColumn + 1 };
      const columnlen: Record<string, number> = {};
      for (const [c, x] of Object.entries(t.columnData ?? {})) if (x?.w) columnlen[c] = x.w;
      return { name: t.name, order, celldata, config: { merge, columnlen } } as Trang;
    })
    .filter((t): t is Trang => !!t);
}
