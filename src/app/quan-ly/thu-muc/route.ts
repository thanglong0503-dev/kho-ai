import { CAC_MUC, doiTenThuMuc, gonThuMuc, taoThuMuc, xoaThuMuc, type Muc } from "@/lib/kho-rieng";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Tạo, đổi tên, xoá thư mục; chỉ tài khoản có quyền sửa. Xoá thư mục không xoá tệp bên trong.
export async function POST(req: Request) {
  const loi = (thongBao: string, ma = 400) => Response.json({ loi: thongBao }, { status: ma, headers: { "Cache-Control": "no-store" } });
  if (!tuCungTrang(req)) return loi("Yêu cầu không hợp lệ.", 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return loi("Tài khoản này chỉ được xem.", 403);
  const { muc, hanhDong, ten, tenMoi } = (await req.json().catch(() => ({}))) as { muc?: string; hanhDong?: string; ten?: string; tenMoi?: string };
  if (!CAC_MUC.includes(muc as Muc)) return loi("Mục không hợp lệ.");
  const t = gonThuMuc(ten);
  if (!t) return loi("Chưa nhập tên thư mục.");
  let ok = false;
  if (hanhDong === "tao") ok = await taoThuMuc(muc as Muc, t);
  else if (hanhDong === "doi-ten") {
    const m = gonThuMuc(tenMoi);
    if (!m) return loi("Chưa nhập tên mới.");
    ok = await doiTenThuMuc(muc as Muc, t, m);
  } else if (hanhDong === "xoa") ok = await xoaThuMuc(muc as Muc, t);
  else return loi("Thao tác không hợp lệ.");
  return ok ? Response.json({ ok }, { headers: { "Cache-Control": "no-store" } }) : loi("Thư mục đã có hoặc không tìm thấy.", 409);
}
