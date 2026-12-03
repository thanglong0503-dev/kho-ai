import { gonThuMuc, suaTep } from "@/lib/kho-rieng";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Đổi thư mục và mô tả của một tệp, chỉ tài khoản có quyền sửa
export async function POST(req: Request) {
  if (!tuCungTrang(req)) return Response.json({ loi: "Yêu cầu không hợp lệ." }, { status: 403 });
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return Response.json({ loi: "Tài khoản này chỉ được xem." }, { status: 403 });
  const { id, thuMuc, moTa } = (await req.json().catch(() => ({}))) as { id?: string; thuMuc?: string; moTa?: string };
  const ok =
    typeof id === "string" &&
    /^[a-f0-9]{16}$/.test(id) &&
    (await suaTep(id, gonThuMuc(thuMuc), String(moTa ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 300) || null));
  return Response.json(ok ? { ok } : { loi: "Không tìm thấy tệp." }, { status: ok ? 200 : 404, headers: { "Cache-Control": "no-store" } });
}
