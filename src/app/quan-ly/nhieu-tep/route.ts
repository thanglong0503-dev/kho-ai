import { chuyenNhieu, gonThuMuc, xoaNhieu } from "@/lib/kho-rieng";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Chuyển thư mục hoặc xoá nhiều tệp đã chọn, chỉ tài khoản có quyền sửa
export async function POST(req: Request) {
  const loi = (thongBao: string, ma = 400) => Response.json({ loi: thongBao }, { status: ma, headers: { "Cache-Control": "no-store" } });
  if (!tuCungTrang(req)) return loi("Yêu cầu không hợp lệ.", 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return loi("Tài khoản này chỉ được xem.", 403);
  const b = (await req.json().catch(() => null)) as { viec?: unknown; ids?: unknown; thuMuc?: unknown } | null;
  const ids = b?.ids;
  if (!Array.isArray(ids) || !ids.length || ids.length > 1000 || !ids.every((x) => typeof x === "string" && /^[a-f0-9]{16}$/.test(x))) return loi("Chưa chọn tệp nào.");
  if (b?.viec !== "chuyen" && b?.viec !== "xoa") return loi("Thao tác không hợp lệ.");
  const so = b.viec === "xoa" ? await xoaNhieu(ids) : await chuyenNhieu(ids, gonThuMuc(b.thuMuc));
  return so ? Response.json({ so }, { headers: { "Cache-Control": "no-store" } }) : loi("Các tệp này không còn trong kho.", 404);
}
