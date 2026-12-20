import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";
import { napRadar } from "@/lib/radar";

// Nạp tệp radar.json (biểu phí, ma trận tính năng, tuyển dụng…) từ trang Radar; chỉ tài khoản có quyền sửa
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!tuCungTrang(req)) return tra({ loi: "Yêu cầu không hợp lệ." }, 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return tra({ loi: "Tài khoản này chỉ được xem." }, 403);
  if (Number(req.headers.get("content-length") ?? 0) > 5 * 1024 * 1024) return tra({ loi: "Tệp quá 5 MB." }, 413);
  const kq = await napRadar(await req.json().catch(() => null));
  return "loi" in kq ? tra(kq, 400) : tra(kq);
}
