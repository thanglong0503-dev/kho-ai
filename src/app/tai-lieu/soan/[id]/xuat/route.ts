import { docTep, laTepSoan } from "@/lib/kho-rieng";
import { tenGon } from "@/lib/hien-tep";
import { docNoiDung, docxTuVanBan, htmlTuBangTinh, htmlTuVanBan, xlsxTuBangTinh, type BangTinh, type VanBan } from "@/lib/xuat-soan";

// Xuất tài liệu soạn trên web: ?dang=docx (văn bản), ?dang=xlsx (bảng tính), ?dang=html (xem/in ra PDF; thêm &in để mở hộp in).
// Proxy đã kiểm tra đăng nhập trước khi tới đây.
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export async function GET(req: Request, { params }: RouteContext<"/tai-lieu/soan/[id]/xuat">) {
  const { id } = await params;
  const kq = await docTep(id);
  if (!kq || kq.muc !== "tai-lieu" || !laTepSoan(kq.tep.loai)) return new Response("Không tìm thấy tài liệu", { status: 404, headers: { "Cache-Control": "no-store" } });
  const url = new URL(req.url);
  const dang = url.searchParams.get("dang") ?? "html";
  const nd = docNoiDung(kq.tep, kq.noiDung);
  const ten = tenGon(kq.tep.ten);
  const chung = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff" };
  const taiVe = (buf: Buffer, kieu: string, duoi: string) =>
    new Response(new Uint8Array(buf), { headers: { ...chung, "Content-Type": kieu, "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(`${ten}.${duoi}`)}` } });

  if (dang === "docx" && nd.kieu === "hdoc") return taiVe(await docxTuVanBan(kq.tep, nd as VanBan), DOCX, "docx");
  if (dang === "xlsx" && nd.kieu === "hsheet") return taiVe(xlsxTuBangTinh(nd as BangTinh), XLSX, "xlsx");
  if (dang !== "html") return new Response("Định dạng không hỗ trợ", { status: 400, headers: chung });
  const inNgay = url.searchParams.has("in");
  const html = nd.kieu === "hdoc" ? await htmlTuVanBan(kq.tep, nd as VanBan, inNgay) : htmlTuBangTinh(kq.tep, nd as BangTinh, inNgay);
  // Chạy trong hộp cát như báo cáo HTML: nội dung do người dùng soạn không đụng được phiên đăng nhập
  return new Response(html, {
    headers: { ...chung, "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": "sandbox allow-scripts allow-modals allow-popups; default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'" },
  });
}
