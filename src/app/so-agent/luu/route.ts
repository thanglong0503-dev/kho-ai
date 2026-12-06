import { docSoAgent, khoiTaoTheoJD, lamSach, luuAgent, xoaAgent } from "@/lib/so-agent";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Thêm, sửa, xoá agent trong Sổ agent; chỉ tài khoản có quyền sửa
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!tuCungTrang(req)) return tra({ loi: "Yêu cầu không hợp lệ." }, 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return tra({ loi: "Tài khoản này chỉ được xem." }, 403);
  const v = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = typeof v.id === "string" && /^[a-f0-9]{12}$/.test(v.id) ? v.id : null;
  if (v.khoiTao === true) return (await khoiTaoTheoJD()) ? tra({ ok: true }) : tra({ loi: "Sổ đã có agent." }, 409);
  if (v.xoa === true) return id && (await xoaAgent(id)) ? tra({ ok: true }) : tra({ loi: "Không tìm thấy agent." }, 404);
  // chiSua: chỉ đổi các trường gửi lên, giữ nguyên phần còn lại của agent
  if (v.chiSua === true) {
    const cu = id ? (await docSoAgent()).find((a) => a.id === id) : null;
    if (!cu) return tra({ loi: "Không tìm thấy agent." }, 404);
    const { chiSua: _bo, ...moi } = v;
    void _bo;
    const du = lamSach({ ...cu, ...moi });
    if (!du) return tra({ loi: "Chưa nhập tên agent." }, 400);
    return tra({ id: await luuAgent(id, du) });
  }
  const du = lamSach(v);
  if (!du) return tra({ loi: "Chưa nhập tên agent." }, 400);
  const kq = await luuAgent(id, du);
  return kq ? tra({ id: kq }) : tra({ loi: "Không tìm thấy agent." }, 404);
}
