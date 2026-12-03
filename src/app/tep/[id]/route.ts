import { docTep } from "@/lib/kho-rieng";
import { traTep } from "@/lib/tra-tep";

// Trả tệp nội bộ. Proxy đã kiểm tra đăng nhập trước khi tới đây.
export async function GET(req: Request, { params }: RouteContext<"/tep/[id]">) {
  const { id } = await params;
  const kq = await docTep(id);
  if (!kq) return new Response("Không tìm thấy tệp", { status: 404, headers: { "Cache-Control": "no-store" } });
  // Bảng KPI giữ nguyên như trước; báo cáo HTML chạy trong hộp cát
  return traTep(req, kq.tep, kq.noiDung, kq.muc !== "kpi");
}
