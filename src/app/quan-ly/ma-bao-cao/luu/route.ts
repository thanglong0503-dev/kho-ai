import { datDieuKhien, taoMa, thuHoiMa } from "@/lib/nhat-ky-agent";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Tạo hoặc thu hồi mã báo cáo; chỉ tài khoản có quyền sửa
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!tuCungTrang(req)) return tra({ loi: "Yêu cầu không hợp lệ." }, 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return tra({ loi: "Tài khoản này chỉ được xem." }, 403);
  const v = (await req.json().catch(() => ({}))) as { ten?: string; thuHoi?: string; dieuKhien?: string; bat?: boolean };
  if (typeof v.thuHoi === "string") return (await thuHoiMa(v.thuHoi)) ? tra({ ok: true }) : tra({ loi: "Không tìm thấy mã." }, 404);
  if (typeof v.dieuKhien === "string") return (await datDieuKhien(v.dieuKhien, v.bat === true)) ? tra({ ok: true }) : tra({ loi: "Không tìm thấy mã." }, 404);
  const ten = String(v.ten ?? "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 60);
  if (!ten) return tra({ loi: "Nhập tên người hoặc máy dùng mã này." }, 400);
  return tra({ ma: await taoMa(ten) });
}
