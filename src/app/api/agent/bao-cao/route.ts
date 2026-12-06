import { docSoAgent } from "@/lib/so-agent";
import { ghiLuot, kiemTraMa } from "@/lib/nhat-ky-agent";
import { themBaiHoc } from "@/lib/bai-hoc";
import { docQuyTrinh } from "@/lib/quy-trinh";
import { luuKhiDuyet } from "@/lib/luu-khi-duyet";

// Cổng nhận báo cáo từ agent. Không dùng phiên đăng nhập mà dùng mã báo cáo riêng:
//   Authorization: Bearer dbh_...
//   { "agent": "<mã agent hoặc đúng tên>", "ketQua": "ok" | "loi", "giay": 42, "chiPhi": 3500, "loi": "...", "ghiChu": "...",
//     "link": "https://... hoặc đường dẫn tệp", "lanChay": "id video", "duAn": "<mã quy trình>", "buoc": "<mã bước>",
//     "gui": "<agent nhận tiếp>", "loai": "tin" (tin trao đổi, không tính là lượt chạy) | "duyet" (người duyệt bước, cần buoc),
//     "tepHub": "<mã 16 ký tự từ /api/agent/ket-qua>" (bản tệp kết quả đã tải lên Hub),
//     "traVe": "<mã bước>" (bước xong nhưng phải sửa, quay về bước đó theo vòng sửa),
//     "token": { "vao": 12, "ra": 3400, "cacheGhi": 20000, "cacheDoc": 900000, "model": "claude-..." } }
// chiPhi tính bằng đồng. Mỗi yêu cầu tối đa 8 KB.
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  const ma = await kiemTraMa((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim());
  if (!ma) return tra({ loi: "Mã báo cáo không đúng hoặc đã bị thu hồi." }, 401);
  const noi = await req.text();
  if (noi.length > 8192) return tra({ loi: "Báo cáo quá dài (tối đa 8 KB)." }, 413);
  let v: Record<string, unknown>;
  try {
    v = JSON.parse(noi) as Record<string, unknown>;
  } catch {
    return tra({ loi: "Nội dung phải là JSON." }, 400);
  }
  const ten = String(v.agent ?? "").trim();
  const ds = await docSoAgent();
  const tim = (s: string) => ds.find((x) => x.id === s) ?? ds.find((x) => x.ten.toLowerCase() === s.toLowerCase());
  const a = tim(ten);
  if (!a) return tra({ loi: `Không có agent "${ten.slice(0, 80)}" trong Sổ agent. Dùng mã agent hoặc đúng tên trong sổ.` }, 404);
  const so = (x: unknown, max: number) => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? Math.min(x, max) : null);
  const chu = (x: unknown) => (x == null || x === "" ? null : String(x).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").slice(0, 500));
  const ok = !(v.ketQua === "loi" || v.ketQua === false || v.ok === false);
  const ngan = (x: unknown, max: number) => chu(x)?.trim().slice(0, max) || null;
  const gui = v.gui ? tim(String(v.gui).trim()) : undefined;
  if (v.gui && !gui) return tra({ loi: `Không có agent nhận "${String(v.gui).slice(0, 80)}" trong Sổ agent.` }, 404);
  const loai = v.loai === "tin" ? "tin" : v.loai === "duyet" ? "duyet" : null;
  if (loai === "duyet" && !(v.buoc && v.duAn && v.lanChay)) return tra({ loi: "Duyệt cần đủ duAn, lanChay và buoc." }, 400);
  const tk = v.token && typeof v.token === "object" ? (v.token as Record<string, unknown>) : null;
  const soNguyen = (x: unknown) => Math.round(so(x, 1e10) ?? 0);
  const token = tk
    ? { vao: soNguyen(tk.vao), ra: soNguyen(tk.ra), cacheGhi: soNguyen(tk.cacheGhi), cacheDoc: soNguyen(tk.cacheDoc), model: ngan(tk.model, 60) }
    : null;
  await ghiLuot({
    t: Math.floor(Date.now() / 1000),
    agent: a.id,
    ok,
    giay: so(v.giay, 86400),
    chiPhi: so(v.chiPhi, 1e9),
    loi: ok || loai === "duyet" ? null : (chu(v.loi) ?? "Không ghi lý do"),
    ghiChu: chu(v.ghiChu),
    nguon: ma.ten,
    link: ngan(v.link, 500),
    lanChay: ngan(v.lanChay, 60),
    duAn: ngan(v.duAn, 60),
    buoc: ngan(v.buoc, 20),
    gui: gui?.id ?? null,
    loai,
    traVe: ngan(v.traVe, 20),
    tepHub: typeof v.tepHub === "string" && /^[a-f0-9]{16}$/.test(v.tepHub) ? v.tepHub : null,
    token: loai ? null : token && token.vao + token.ra + token.cacheGhi + token.cacheDoc > 0 ? token : null,
  });
  // Sổ bài học: trả về trong chat, hoặc bước kiểm tra kết luận phải sửa bước trước
  const duAn = ngan(v.duAn, 60);
  const gopY = chu(v.ghiChu)?.trim();
  if (duAn && gopY) {
    if (loai === "duyet" && !ok && v.buoc) await themBaiHoc(duAn, { buoc: String(v.buoc), noiDung: gopY, nguon: "tra-ve", lanChay: ngan(v.lanChay, 60) });
    if (!loai && ok && v.traVe) await themBaiHoc(duAn, { buoc: String(v.traVe), noiDung: gopY, nguon: "fix", lanChay: ngan(v.lanChay, 60) });
  }
  // Duyệt ghi lại từ chat: bước có đặt thư mục Tài liệu thì lưu bản đã duyệt như khi bấm Duyệt trên Hub
  let daLuu: string | null = null;
  if (loai === "duyet" && ok && duAn && v.buoc && v.lanChay) {
    const qt = (await docQuyTrinh()).find((q) => q.id === duAn);
    if (qt) daLuu = await luuKhiDuyet(qt, String(v.buoc), String(v.lanChay).slice(0, 60)).catch(() => null);
  }
  return tra({ ok: true, agent: a.ten, daLuu });
}
