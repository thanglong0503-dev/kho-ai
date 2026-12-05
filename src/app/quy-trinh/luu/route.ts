import { lamSach, luuQuyTrinh, xoaQuyTrinh } from "@/lib/quy-trinh";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Thêm, sửa, xoá quy trình; chỉ tài khoản có quyền sửa
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!tuCungTrang(req)) return tra({ loi: "Yêu cầu không hợp lệ." }, 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return tra({ loi: "Tài khoản này chỉ được xem." }, 403);
  const v = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = typeof v.id === "string" && /^[a-z0-9-]{1,48}$/.test(v.id) ? v.id : null;
  if (v.xoa === true) return id && (await xoaQuyTrinh(id)) ? tra({ ok: true }) : tra({ loi: "Không tìm thấy quy trình." }, 404);
  const kq = lamSach(v);
  if (kq.loi !== undefined) return tra({ loi: kq.loi }, 400);
  const ma = await luuQuyTrinh(id, kq.du);
  return ma ? tra({ id: ma }) : tra({ loi: "Không tìm thấy quy trình." }, 404);
}
