import { ghiPhanTam, KICH_THUOC_TOI_DA } from "@/lib/kho-rieng";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Nhận từng phần nhỏ của một tệp đang tải lên và ghi vào tệp tạm. Tệp nặng gửi một lần dễ bị cắt giữa đường
// (Next.js chỉ chuyển tiếp 10 MB đầu qua proxy) và tốn bộ nhớ, nên trình duyệt chia ra gửi lần lượt.
const PHAN_TOI_DA = 5 * 1024 * 1024;
const loi = (thongBao: string, ma = 400) => Response.json({ loi: thongBao }, { status: ma, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  if (!tuCungTrang(req)) return loi("Yêu cầu không hợp lệ.", 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return loi("Tài khoản này chỉ được xem.", 403);
  const q = new URL(req.url).searchParams;
  const ma = q.get("ma") ?? "";
  const tu = Number(q.get("tu"));
  if (!/^[a-f0-9]{32}$/.test(ma) || !Number.isSafeInteger(tu) || tu < 0) return loi("Yêu cầu không hợp lệ.");
  if (Number(req.headers.get("content-length") ?? 0) > PHAN_TOI_DA) return loi("Phần gửi lên quá lớn.", 413);
  const phan = Buffer.from(await req.arrayBuffer());
  if (!phan.length || phan.length > PHAN_TOI_DA) return loi("Phần gửi lên không hợp lệ.");
  if (tu + phan.length > KICH_THUOC_TOI_DA) return loi("Tệp quá lớn.", 413);
  if (!(await ghiPhanTam(ma, tu, phan))) return loi("Tệp gửi lên bị thiếu một phần, hãy tải lại từ đầu.", 409);
  return Response.json({ daNhan: tu + phan.length }, { headers: { "Cache-Control": "no-store" } });
}
