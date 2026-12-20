import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";
import { themTay } from "@/lib/radar";

// Thêm tay một tin từ LinkedIn, Facebook…; chỉ tài khoản có quyền sửa
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!tuCungTrang(req)) return tra({ loi: "Yêu cầu không hợp lệ." }, 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return tra({ loi: "Tài khoản này chỉ được xem." }, 403);
  const kq = await themTay(await req.json().catch(() => null));
  return "loi" in kq ? tra(kq, 400) : tra(kq);
}
