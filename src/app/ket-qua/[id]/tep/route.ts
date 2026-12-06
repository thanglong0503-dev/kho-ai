import { marked } from "marked";
import { docKetQua } from "@/lib/ket-qua";
import { traTep } from "@/lib/tra-tep";

// Trả tệp kết quả của agent (proxy đã kiểm tra đăng nhập). ?xem với tệp .md: dựng thành trang HTML để đọc.
// Mọi trang HTML chạy trong hộp cát, không có quyền chạy script với .md, nên nội dung agent viết không đụng được phiên Hub.
export async function GET(req: Request, { params }: RouteContext<"/ket-qua/[id]/tep">) {
  const { id } = await params;
  const kq = await docKetQua(id);
  if (!kq) return new Response("Không tìm thấy kết quả", { status: 404, headers: { "Cache-Control": "no-store" } });
  const { tep, noiDung } = kq;
  if (tep.loai === "md" && new URL(req.url).searchParams.has("xem")) {
    const than = await marked.parse(noiDung.toString("utf8"));
    const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${tep.ten.replace(/[<>&]/g, "")}</title>
<style>body{font-family:"Noto Sans",system-ui,sans-serif;color:#1c2430;line-height:1.6;max-width:860px;margin:0 auto;padding:24px 20px 60px;font-size:15px}
h1,h2,h3{color:#043b72;line-height:1.3}h1{font-size:26px}h2{font-size:20px;margin-top:28px}table{border-collapse:collapse;width:100%;margin:12px 0;font-size:14px;display:block;overflow-x:auto}
th,td{border:1px solid #dde3ea;padding:6px 10px;text-align:left;vertical-align:top}th{background:#f4f6f9}code{background:#f4f6f9;padding:1px 4px;border-radius:4px;font-size:13px}
pre{background:#f4f6f9;padding:12px;border-radius:6px;overflow-x:auto}a{color:#043b72}blockquote{border-left:3px solid #f58220;margin:0;padding-left:12px;color:#55606e}</style></head><body>${than}</body></html>`;
    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, nofollow",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "sandbox allow-popups allow-popups-to-escape-sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src https: data:",
      },
    });
  }
  return traTep(req, { id: tep.id, ten: tep.ten, loai: tep.loai, kichThuoc: tep.kichThuoc, moTa: null, ngay: tep.t }, noiDung, true);
}
