import { gonThuMuc, taoTepSoan } from "@/lib/kho-rieng";
import { bangTinhTrong, vanBanTrong } from "@/lib/xuat-soan";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Tạo tài liệu mới soạn ngay trên web (văn bản kiểu Word hoặc bảng tính kiểu Excel) trong mục Tài liệu
const loi = (thongBao: string, ma = 400) => Response.json({ loi: thongBao }, { status: ma, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  if (!tuCungTrang(req)) return loi("Yêu cầu không hợp lệ.", 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return loi("Tài khoản này chỉ được xem.", 403);
  const b = (await req.json().catch(() => ({}))) as { kieu?: string; ten?: string; thuMuc?: string };
  if (b.kieu !== "hdoc" && b.kieu !== "hsheet") return loi("Chưa chọn loại tài liệu.");
  const ten = String(b.ten ?? "").replace(/[\u0000-\u001f\\/]/g, "").replace(/\s+/g, " ").trim().slice(0, 150) || (b.kieu === "hdoc" ? "Văn bản mới" : "Bảng tính mới");
  const noiDung = Buffer.from(JSON.stringify(b.kieu === "hdoc" ? vanBanTrong() : bangTinhTrong()));
  const tep = await taoTepSoan(`${ten}.${b.kieu}`, noiDung, gonThuMuc(b.thuMuc));
  return Response.json({ id: tep.id }, { headers: { "Cache-Control": "no-store" } });
}
