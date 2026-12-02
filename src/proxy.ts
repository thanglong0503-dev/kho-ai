import { NextResponse, type NextRequest } from "next/server";
import { TEN_COOKIE, phienHopLe } from "@/lib/phien";

// Cả trung tâm cần đăng nhập bằng mật khẩu chung (HUB_MAT_KHAU). Chưa cài mật khẩu thì khoá hết (an toàn hơn mở toang).
export async function proxy(req: NextRequest) {
  if (await phienHopLe(req.cookies.get(TEN_COOKIE)?.value)) return NextResponse.next();

  const { pathname, search } = req.nextUrl;
  // Tệp tải về, dữ liệu hay route API: trả 401 thay vì trang đăng nhập
  if (req.method !== "GET" || pathname.startsWith("/tep/") || pathname.startsWith("/tai/") || pathname.startsWith("/tai-ngoai/"))
    return new NextResponse("Cần đăng nhập", { status: 401, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

  const url = req.nextUrl.clone();
  url.pathname = "/dang-nhap";
  url.search = pathname === "/" ? "" : `?tiep=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Bỏ qua tài nguyên tĩnh của Next, trang đăng nhập và robots.txt
  matcher: ["/((?!_next/static|_next/image|favicon.ico|dang-nhap|robots.txt).*)"],
};
