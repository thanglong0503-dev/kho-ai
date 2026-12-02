import { xoaTep } from "@/lib/kho-rieng";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

export async function POST(req: Request) {
  if (!tuCungTrang(req)) return Response.json({ loi: "Yêu cầu không hợp lệ." }, { status: 403 });
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return Response.json({ loi: "Tài khoản này chỉ được xem." }, { status: 403 });
  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  const ok = typeof id === "string" && /^[a-f0-9]{16}$/.test(id) && (await xoaTep(id));
  return Response.json(ok ? { ok } : { loi: "Không tìm thấy tệp." }, { status: ok ? 200 : 404, headers: { "Cache-Control": "no-store" } });
}
