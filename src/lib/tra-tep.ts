import type { TepRieng } from "@/lib/kho-rieng";

// Dựng phản hồi trả một tệp trong kho (dùng chung cho /tep/<id> sau đăng nhập và /chia-se/<mã> công khai)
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

export function traTep(req: Request, tep: TepRieng, noiDung: Buffer, congKhai = false) {
  const taiVe = new URL(req.url).searchParams.has("tai") || !MO_TRONG_TRINH_DUYET.has(tep.loai);
  const headers: Record<string, string> = {
    "Content-Type": KIEU[tep.loai] ?? "application/octet-stream",
    "Content-Disposition": `${taiVe ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(tep.ten)}`,
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
    "X-Content-Type-Options": "nosniff",
  };
  // Trang HTML/SVG mở qua link công khai chạy trong hộp cát (nguồn riêng), không đụng được phiên đăng nhập của Hub
  if (congKhai && ["html", "htm", "svg"].includes(tep.loai)) headers["Content-Security-Policy"] = "sandbox allow-scripts allow-popups allow-downloads";
  return new Response(new Uint8Array(noiDung), { headers });
}
