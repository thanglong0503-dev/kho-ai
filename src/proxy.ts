import { NextResponse, type NextRequest } from "next/server";
import { TEN_COOKIE, docPhien } from "@/lib/phien";

// Cả trung tâm cần đăng nhập. Chưa cài tài khoản thì khoá hết (an toàn hơn mở toang).
// Trang Quản lý dữ liệu chỉ dành cho tài khoản có quyền sửa; tài khoản xem bị chặn ở đây và cả trong route xử lý.
export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const quyen = await docPhien(req.cookies.get(TEN_COOKIE)?.value);
  const laTrangQuanLy = pathname === "/quan-ly" || pathname.startsWith("/quan-ly/");

  if (quyen === "sua" || (quyen === "xem" && !laTrangQuanLy)) return NextResponse.next();

  if (quyen === "xem") {
    if (req.method !== "GET" || pathname !== "/quan-ly")
      return NextResponse.json({ loi: "Tài khoản này chỉ được xem, không được thêm hay sửa tệp." }, { status: 403 });
    const ve = req.nextUrl.clone();
    ve.pathname = "/";
    ve.search = "";
    return NextResponse.redirect(ve);
  }

  // Tệp tải về, dữ liệu hay route API: trả 401 thay vì trang đăng nhập
  if (req.method !== "GET" || pathname.startsWith("/tep/") || pathname.startsWith("/tai/") || pathname.startsWith("/tai-ngoai/"))
    return new NextResponse("Cần đăng nhập", { status: 401, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

  const url = req.nextUrl.clone();
  url.pathname = "/dang-nhap";
  url.search = pathname === "/" ? "" : `?tiep=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Bỏ qua tài nguyên tĩnh của Next, cổng báo cáo agent (tự kiểm tra mã báo cáo), logo (hiện cả ở trang đăng nhập), trang đăng nhập, link chia sẻ công khai và robots.txt
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|logo-mas.png|dang-nhap|chia-se/|api/agent/|robots.txt).*)"],
};
