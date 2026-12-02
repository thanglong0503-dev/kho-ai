import { docTepChiaSe } from "@/lib/kho-rieng";
import { traTep } from "@/lib/tra-tep";

// Link công khai: ai có link là xem được, không cần đăng nhập. Chỉ có khi người quản trị bật chia sẻ cho tệp đó.
export async function GET(req: Request, { params }: RouteContext<"/chia-se/[ma]">) {
  const { ma } = await params;
  const kq = await docTepChiaSe(ma);
  if (!kq) return new Response("Link chia sẻ không còn hiệu lực.", { status: 404, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" } });
  return traTep(req, kq.tep, kq.noiDung, true);
}
