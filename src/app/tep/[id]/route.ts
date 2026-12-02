import { docTep } from "@/lib/kho-rieng";

// Trả tệp nội bộ đã giải mã. Proxy đã kiểm tra đăng nhập trước khi tới đây.
const KIEU: Record<string, string> = {
  html: "text/html; charset=utf-8",
  htm: "text/html; charset=utf-8",
  pdf: "application/pdf",
  md: "text/markdown; charset=utf-8",
  txt: "text/plain; charset=utf-8",
  csv: "text/csv; charset=utf-8",
  json: "application/json; charset=utf-8",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  svg: "image/svg+xml",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};
const MO_TRONG_TRINH_DUYET = new Set(["html", "htm", "pdf", "txt", "png", "jpg", "jpeg", "webp", "md", "csv", "json"]);

export async function GET(req: Request, { params }: RouteContext<"/tep/[id]">) {
  const { id } = await params;
  const kq = await docTep(id);
  if (!kq) return new Response("Không tìm thấy tệp", { status: 404, headers: { "Cache-Control": "no-store" } });
  const { tep, noiDung } = kq;
  const taiVe = new URL(req.url).searchParams.has("tai") || !MO_TRONG_TRINH_DUYET.has(tep.loai);
  return new Response(new Uint8Array(noiDung), {
    headers: {
      "Content-Type": KIEU[tep.loai] ?? "application/octet-stream",
      "Content-Disposition": `${taiVe ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(tep.ten)}`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
