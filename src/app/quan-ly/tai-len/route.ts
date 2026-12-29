import { gonThuMuc, laHtml, loaiTep, luuTepTam, xoaTepTam, type Muc } from "@/lib/kho-rieng";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Chốt một tệp đã gửi xong các phần (xem ./phan) vào kho nội bộ. Proxy đã kiểm tra đăng nhập trước khi tới đây.
const MUC = new Set(["kpi", "bao-cao", "tai-lieu", "data"]);
const loi = (thongBao: string, ma = 400) => Response.json({ loi: thongBao }, { status: ma, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  if (!tuCungTrang(req)) return loi("Yêu cầu không hợp lệ.", 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return loi("Tài khoản này chỉ được xem.", 403);
  const b = (await req.json().catch(() => null)) as { ma?: unknown; ten?: unknown; kichThuoc?: unknown; muc?: unknown; moTa?: unknown; thuMuc?: unknown } | null;
  const ma = String(b?.ma ?? "");
  if (!b || !/^[a-f0-9]{32}$/.test(ma)) return loi("Không đọc được tệp gửi lên, hãy tải lại trang rồi thử lại.");
  const muc = String(b.muc ?? "");
  // Bỏ phần đường dẫn và ký tự điều khiển trong tên tệp
  const ten = String(b.ten ?? "").replace(/^.*[\\/]/, "").replace(/[\u0000-\u001f]/g, "").slice(0, 160) || "tep";
  const html = laHtml(loaiTep(ten));
  const sai = !MUC.has(muc)
    ? "Chưa chọn mục lưu."
    : muc === "kpi" && !html
      ? "Bảng KPI cần đúng một tệp .html."
      : muc === "bao-cao" && !html
        ? `Mục Báo cáo chỉ nhận tệp .html ("${ten}" không phải). Tệp khác hãy đưa vào Tài liệu hoặc Data.`
        : null;
  if (sai) {
    await xoaTepTam(ma);
    return loi(sai);
  }
  const moTa = String(b.moTa ?? "").trim().slice(0, 300) || null;
  const thuMuc = muc === "kpi" ? null : gonThuMuc(b.thuMuc);
  const tep = await luuTepTam(muc as Muc | "kpi", ten, ma, Number(b.kichThuoc), moTa, thuMuc);
  if (!tep) return loi(`Tệp "${ten}" chưa lên đủ, hãy thử tải lại.`, 409);
  return Response.json({ id: tep.id }, { headers: { "Cache-Control": "no-store" } });
}
