import { kiemTraMa } from "@/lib/nhat-ky-agent";
import { docBaiHoc, themBaiHoc } from "@/lib/bai-hoc";
import { docQuyTrinh } from "@/lib/quy-trinh";

// Sổ bài học cho agent.
//   GET  /api/agent/bai-hoc?du-an=<mã>[&buoc=<mã bước>]
//   POST /api/agent/bai-hoc {duAn, buoc, noiDung, lanChay?}   (agent tự rút ra một quy tắc ngắn sau khi sửa xong)
const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const coMa = async (req: Request) => !!(await kiemTraMa((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim()));

export async function GET(req: Request) {
  if (!(await coMa(req))) return tra({ loi: "Mã báo cáo không đúng hoặc đã bị thu hồi." }, 401);
  const sp = new URL(req.url).searchParams;
  const duAn = sp.get("du-an");
  if (!duAn) return tra({ loi: "Thiếu du-an." }, 400);
  const buoc = sp.get("buoc");
  return tra({ baiHoc: (await docBaiHoc(duAn)).filter((b) => !buoc || b.buoc === buoc) });
}

export async function POST(req: Request) {
  if (!(await coMa(req))) return tra({ loi: "Mã báo cáo không đúng hoặc đã bị thu hồi." }, 401);
  const v = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const qt = (await docQuyTrinh()).find((q) => q.id === v.duAn);
  if (!qt || !qt.buoc.some((b) => b.id === v.buoc)) return tra({ loi: "Không tìm thấy quy trình hoặc bước." }, 404);
  const b = await themBaiHoc(qt.id, { buoc: String(v.buoc), noiDung: String(v.noiDung ?? ""), nguon: "agent", lanChay: v.lanChay ? String(v.lanChay).slice(0, 60) : null });
  return b ? tra({ ok: true, id: b.id, dem: b.dem }) : tra({ loi: "Nội dung trống." }, 400);
}
