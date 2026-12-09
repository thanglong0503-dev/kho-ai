import { docTepChiaSe, laTepSoan } from "@/lib/kho-rieng";
import { traTep } from "@/lib/tra-tep";
import { docNoiDung, htmlTuBangTinh, htmlTuVanBan, type BangTinh, type VanBan } from "@/lib/xuat-soan";

// Link công khai: ai có link là xem được, không cần đăng nhập. Chỉ có khi người quản trị bật chia sẻ cho tệp đó.
export async function GET(req: Request, { params }: RouteContext<"/chia-se/[ma]">) {
  const { ma } = await params;
  const kq = await docTepChiaSe(ma);
  if (!kq) return new Response("Link chia sẻ không còn hiệu lực.", { status: 404, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" } });
  // Tài liệu soạn trên web: trả bản xem chỉ đọc (ảnh nhúng sẵn, không cần đăng nhập)
  if (kq.muc === "tai-lieu" && laTepSoan(kq.tep.loai)) {
    const nd = docNoiDung(kq.tep, kq.noiDung);
    const html = nd.kieu === "hdoc" ? await htmlTuVanBan(kq.tep, nd as VanBan) : htmlTuBangTinh(kq.tep, nd as BangTinh);
    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, nofollow",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "sandbox; default-src 'none'; img-src data:; style-src 'unsafe-inline'",
      },
    });
  }
  return traTep(req, kq.tep, kq.noiDung, true);
}
