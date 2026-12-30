import { ghiPhanTam, KICH_THUOC_TOI_DA } from "@/lib/kho-rieng";

// Nhận một phần của tệp đang tải lên và ghi vào tệp tạm. Nơi gọi phải tự kiểm tra quyền trước.
const PHAN_TOI_DA = 5 * 1024 * 1024;
const loi = (thongBao: string, ma = 400) => Response.json({ loi: thongBao }, { status: ma, headers: { "Cache-Control": "no-store" } });

export async function nhanPhan(req: Request) {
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
