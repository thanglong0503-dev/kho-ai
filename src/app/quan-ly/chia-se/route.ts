import { datChiaSe } from "@/lib/kho-rieng";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Bật/tắt link chia sẻ công khai, chỉ tài khoản có quyền sửa
export async function POST(req: Request) {
  if (!tuCungTrang(req)) return Response.json({ loi: "Yêu cầu không hợp lệ." }, { status: 403 });
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return Response.json({ loi: "Tài khoản này chỉ được xem." }, { status: 403 });
  const { id, bat } = (await req.json().catch(() => ({}))) as { id?: string; bat?: boolean };
  if (typeof id !== "string" || !/^[a-f0-9]{16}$/.test(id)) return Response.json({ loi: "Không tìm thấy tệp." }, { status: 404 });
  const ma = await datChiaSe(id, bat === true);
  if (ma === null && bat === true) return Response.json({ loi: "Không tìm thấy tệp." }, { status: 404 });
  return Response.json({ ma }, { headers: { "Cache-Control": "no-store" } });
}
