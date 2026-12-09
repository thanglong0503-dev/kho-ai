import { ghiTepSoan } from "@/lib/kho-rieng";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Lưu bản mới của tài liệu soạn trên web (tự lưu hoặc bấm Lưu). Giữ nguyên id và link.
const TOI_DA = 20 * 1024 * 1024;
const loi = (thongBao: string, ma = 400) => Response.json({ loi: thongBao }, { status: ma, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  if (!tuCungTrang(req)) return loi("Yêu cầu không hợp lệ.", 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return loi("Tài khoản này chỉ được xem.", 403);
  if (Number(req.headers.get("content-length") ?? 0) > TOI_DA) return loi("Tài liệu lớn hơn 20 MB.");
  const b = (await req.json().catch(() => null)) as { id?: string; ten?: string; noiDung?: { kieu?: string } } | null;
  if (!b || typeof b.id !== "string" || !/^[a-f0-9]{16}$/.test(b.id)) return loi("Không tìm thấy tài liệu.", 404);
  const nd = b.noiDung;
  const hopLe =
    (nd?.kieu === "hdoc" && typeof (nd as { html?: unknown }).html === "string" && typeof (nd as { json?: unknown }).json === "object") ||
    (nd?.kieu === "hsheet" && Array.isArray((nd as { sheets?: unknown }).sheets));
  if (!hopLe) return loi("Nội dung không hợp lệ.");
  const buf = Buffer.from(JSON.stringify(nd));
  if (buf.length > TOI_DA) return loi("Tài liệu lớn hơn 20 MB.");
  const ten = String(b.ten ?? "").replace(/[\u0000-\u001f\\/]/g, "").replace(/\s+/g, " ").trim().slice(0, 150) || null;
  const tep = await ghiTepSoan(b.id, buf, ten);
  if (!tep || tep.loai !== nd!.kieu) return loi("Không tìm thấy tài liệu.", 404);
  return Response.json({ ten: tep.ten, ngay: tep.ngay }, { headers: { "Cache-Control": "no-store" } });
}
