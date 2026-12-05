import { themViec } from "@/lib/hop-viec";
import { docQuyTrinh } from "@/lib/quy-trinh";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Người quản lý giao việc cho một quy trình trên Hub; bộ chạy nền sẽ nhận ở lần thức dậy kế tiếp
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!tuCungTrang(req)) return tra({ loi: "Yêu cầu không hợp lệ." }, 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return tra({ loi: "Tài khoản này chỉ được xem." }, 403);
  const v = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const qt = (await docQuyTrinh()).find((q) => q.id === v.duAn);
  if (!qt) return tra({ loi: "Không tìm thấy quy trình." }, 404);
  const deBai = String(v.deBai ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").trim().slice(0, 1000);
  if (!deBai) return tra({ loi: "Ghi đề bài để agent biết làm gì." }, 400);
  const lanChay = String(v.lanChay ?? "").trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  if (!lanChay) return tra({ loi: "Thiếu mã lần chạy." }, 400);
  const viec = await themViec({ duAn: qt.id, lanChay, deBai, nguon: "giao" });
  return tra({ ok: true, id: viec.id, lanChay });
}
