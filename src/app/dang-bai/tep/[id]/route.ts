import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { docKho, duongVideo } from "@/lib/dang-bai";

const KIEU: Record<string, string> = { mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4" };

// Trả video theo từng đoạn (Range) để tua được và không đọc cả tệp vào bộ nhớ. Proxy đã kiểm tra đăng nhập.
export async function GET(req: Request, { params }: RouteContext<"/dang-bai/tep/[id]">) {
  const { id } = await params;
  const tep = (await docKho()).tep.find((t) => t.id === id);
  const s = tep && (await stat(duongVideo(tep.id)).catch(() => null));
  if (!tep || !s) return new Response("Không tìm thấy tệp", { status: 404, headers: { "Cache-Control": "no-store" } });
  const headers: Record<string, string> = {
    "Content-Type": KIEU[tep.loai] ?? "application/octet-stream",
    "Content-Disposition": `${new URL(req.url).searchParams.has("tai") ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(tep.ten)}`,
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
  };
  let tu = 0;
  let den = s.size - 1;
  const m = req.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  const coDoan = !!m && !!(m[1] || m[2]);
  if (m && coDoan) {
    if (m[1]) {
      tu = Number(m[1]);
      if (m[2]) den = Math.min(den, Number(m[2]));
    } else tu = Math.max(0, s.size - Number(m[2]));
    if (tu > den) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${s.size}` } });
    headers["Content-Range"] = `bytes ${tu}-${den}/${s.size}`;
  }
  headers["Content-Length"] = String(den - tu + 1);
  const luong = Readable.toWeb(createReadStream(duongVideo(tep.id), { start: tu, end: den })) as unknown as ReadableStream;
  return new Response(luong, { status: coDoan ? 206 : 200, headers });
}
