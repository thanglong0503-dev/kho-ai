import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";
import { timChung } from "@/lib/tim-kiem";

// Ô tìm chung của Hub, dùng được với cả tài khoản xem. Nhận từ khoá qua POST để không lưu lại trên địa chỉ và nhật ký máy chủ.
export async function POST(req: Request) {
  const khong = { headers: { "Cache-Control": "no-store" } };
  if (!tuCungTrang(req)) return Response.json({ loi: "Yêu cầu không hợp lệ." }, { status: 403, ...khong });
  if (!(await docPhien(cookieTuHeader(req)))) return Response.json({ loi: "Cần đăng nhập." }, { status: 401, ...khong });
  const { q } = (await req.json().catch(() => ({}))) as { q?: unknown };
  return Response.json(await timChung(typeof q === "string" ? q.slice(0, 120) : ""), khong);
}
