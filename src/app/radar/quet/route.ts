import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";
import { quetRadar, trangThaiQuet } from "@/lib/radar";

export const GET = () => Response.json(trangThaiQuet(), { headers: { "Cache-Control": "no-store" } });

// Quét mọi nguồn ngay; chỉ tài khoản có quyền sửa. Mất chừng một phút nên chạy nền, trang hỏi tiến độ bằng GET
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!tuCungTrang(req)) return tra({ loi: "Yêu cầu không hợp lệ." }, 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return tra({ loi: "Tài khoản này chỉ được xem." }, 403);
  quetRadar().catch((e) => console.error("Radar: quét lỗi", e));
  return tra(trangThaiQuet());
}
