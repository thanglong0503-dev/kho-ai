import { suaBaiHoc, themBaiHoc } from "@/lib/bai-hoc";
import { docQuyTrinh } from "@/lib/quy-trinh";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Thêm, sửa, ghim, xoá bài học trên trang Quy trình (chỉ tài khoản sửa)
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!tuCungTrang(req)) return tra({ loi: "Yêu cầu không hợp lệ." }, 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return tra({ loi: "Tài khoản này chỉ được xem." }, 403);
  const v = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const qt = (await docQuyTrinh()).find((q) => q.id === v.duAn);
  if (!qt) return tra({ loi: "Không tìm thấy quy trình." }, 404);
  if (typeof v.id === "string") {
    const ok = await suaBaiHoc(qt.id, v.id, { noiDung: typeof v.noiDung === "string" ? v.noiDung : undefined, ghim: typeof v.ghim === "boolean" ? v.ghim : undefined, xoa: v.xoa === true });
    return ok ? tra({ ok: true }) : tra({ loi: "Không tìm thấy bài học." }, 404);
  }
  if (!qt.buoc.some((b) => b.id === v.buoc)) return tra({ loi: "Chọn bước cho bài học." }, 400);
  const b = await themBaiHoc(qt.id, { buoc: String(v.buoc), noiDung: String(v.noiDung ?? ""), nguon: "tay" });
  return b ? tra({ ok: true }) : tra({ loi: "Ghi nội dung bài học." }, 400);
}
