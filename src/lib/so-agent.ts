// Sổ agent: danh bạ các agent của nhóm MAPS Harness (việc làm, trạng thái, người phụ trách, runbook).
// Lưu trong thư mục lưu trữ riêng trên Vibe Host như KPI và tài liệu: KHÔNG nằm trên GitHub, chỉ người đăng nhập mới xem.
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { AGENT_THEO_JD, NHOM_AGENT, NOI_CHAY, TRANG_THAI, type Agent } from "@/lib/agent-chung";
export * from "@/lib/agent-chung";

const THU_MUC = process.env.HUB_THU_MUC_LUU || path.join(process.cwd(), "du-lieu-luu");
const TEP = path.join(THU_MUC, "so-agent.json");

export async function docSoAgent(): Promise<Agent[]> {
  try {
    return (JSON.parse(await readFile(TEP, "utf8")) as { agent: Agent[] }).agent ?? [];
  } catch {
    return [];
  }
}

async function ghi(ds: Agent[]) {
  await mkdir(THU_MUC, { recursive: true });
  const tam = `${TEP}.${randomBytes(4).toString("hex")}.tam`;
  await writeFile(tam, JSON.stringify({ capNhat: Math.floor(Date.now() / 1000), agent: ds }, null, 1));
  await rename(tam, TEP);
}

let hangDoi: Promise<unknown> = Promise.resolve();
function lanLuot<T>(viec: () => Promise<T>): Promise<T> {
  const kq = hangDoi.then(viec, viec);
  hangDoi = kq.catch(() => {});
  return kq;
}

// Làm sạch dữ liệu gửi lên: chỉ nhận đúng các trường, cắt độ dài, giá trị lạ thì về mặc định
const chu = (x: unknown, max: number) => String(x ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);
const chon = <T extends readonly string[]>(ds: T, x: unknown): T[number] => (ds.includes(x as string) ? (x as T[number]) : ds[0]);

export function lamSach(v: Record<string, unknown>): Omit<Agent, "id" | "ngay"> | null {
  const ten = chu(v.ten, 80);
  if (!ten) return null;
  return {
    ten,
    viec: chu(v.viec, 300),
    nhom: chon(NHOM_AGENT, v.nhom),
    trangThai: chon(TRANG_THAI, v.trangThai),
    noiChay: chon(NOI_CHAY, v.noiChay),
    phuTrach: chu(v.phuTrach, 60),
    duPhong: chu(v.duPhong, 60),
    dauVao: chu(v.dauVao, 200),
    dauRa: chu(v.dauRa, 200),
    nguoiDuyet: v.nguoiDuyet === true,
    congCu: chu(v.congCu, 200),
    runbook: chu(v.runbook, 8000),
    cachCai: chu(v.cachCai, 2000),
    promptMau: chu(v.promptMau, 4000),
    canCo: chu(v.canCo, 2000),
    banSkill: chu(v.banSkill, 200),
    phutLamTay: Math.max(0, Math.min(100000, Math.round(Number(v.phutLamTay) || 0))),
  };
}

// Thêm (không có id) hoặc sửa (có id). Trả về id, hoặc null nếu không tìm thấy agent cần sửa.
export function luuAgent(id: string | null, du: Omit<Agent, "id" | "ngay">) {
  return lanLuot(async () => {
    const ds = await docSoAgent();
    const ngay = Math.floor(Date.now() / 1000);
    if (id) {
      const i = ds.findIndex((a) => a.id === id);
      if (i < 0) return null;
      ds[i] = { ...du, id, ngay };
    } else {
      id = randomBytes(6).toString("hex");
      ds.push({ ...du, id, ngay });
    }
    await ghi(ds);
    return id;
  });
}

// Nạp dây chuyền dự kiến theo JD khi sổ còn trống
export function khoiTaoTheoJD() {
  return lanLuot(async () => {
    const ds = await docSoAgent();
    if (ds.length) return false;
    const ngay = Math.floor(Date.now() / 1000);
    await ghi(AGENT_THEO_JD.map((a) => ({ ...a, id: randomBytes(6).toString("hex"), ngay })));
    return true;
  });
}

export function xoaAgent(id: string) {
  return lanLuot(async () => {
    const ds = await docSoAgent();
    const con = ds.filter((a) => a.id !== id);
    if (con.length === ds.length) return false;
    await ghi(con);
    return true;
  });
}
