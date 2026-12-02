// Kho dữ liệu nội bộ (KPI, tài liệu, data). Repo kho-ai để công khai nên tệp gốc nằm ở du-lieu-rieng/ (không đưa lên git);
// scripts/ma-hoa.mjs mã hoá AES-256-GCM sang du-lieu-ma-hoa/, máy chủ giải mã lúc có request bằng khoá HUB_KHOA_DU_LIEU.
import { createDecipheriv } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

export type TepRieng = { id: string; ten: string; loai: string; kichThuoc: number; moTa: string | null; ngay: number };
export type MucLuc = { capNhat: number; kpi: string | null; "tai-lieu": TepRieng[]; data: TepRieng[] };

const THU_MUC = path.join(process.cwd(), "du-lieu-ma-hoa");

function khoa() {
  const k = process.env.HUB_KHOA_DU_LIEU;
  if (!k) return null;
  const b = Buffer.from(k, "base64");
  return b.length === 32 ? b : null;
}

function giaiMa(goi: Buffer, k: Buffer) {
  const iv = goi.subarray(0, 12);
  const the = goi.subarray(12, 28);
  const d = createDecipheriv("aes-256-gcm", k, iv);
  d.setAuthTag(the);
  return Buffer.concat([d.update(goi.subarray(28)), d.final()]);
}

export const khoaDaCai = () => khoa() !== null;

// null khi chưa cài khoá, chưa có dữ liệu hoặc khoá sai
export async function docMucLuc(): Promise<MucLuc | null> {
  const k = khoa();
  if (!k) return null;
  try {
    return JSON.parse(giaiMa(await readFile(path.join(THU_MUC, "muc-luc.enc")), k).toString("utf8")) as MucLuc;
  } catch {
    return null;
  }
}

export async function docTep(id: string): Promise<{ tep: TepRieng; noiDung: Buffer } | null> {
  if (!/^[a-f0-9]{16}$/.test(id)) return null;
  const k = khoa();
  const ml = await docMucLuc();
  if (!k || !ml) return null;
  const tep = [...ml["tai-lieu"], ...ml.data].find((t) => t.id === id) ?? (ml.kpi === id ? { id, ten: "kpi-digital.html", loai: "html", kichThuoc: 0, moTa: null, ngay: ml.capNhat } : null);
  if (!tep) return null;
  try {
    return { tep, noiDung: giaiMa(await readFile(path.join(THU_MUC, "tep", `${id}.enc`)), k) };
  } catch {
    return null;
  }
}
