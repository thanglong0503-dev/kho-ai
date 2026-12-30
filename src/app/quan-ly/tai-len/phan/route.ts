import { nhanPhan } from "@/lib/nhan-phan";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Nhận từng phần nhỏ của một tệp đang tải lên và ghi vào tệp tạm. Tệp nặng gửi một lần dễ bị cắt giữa đường
// (Next.js chỉ chuyển tiếp 10 MB đầu qua proxy) và tốn bộ nhớ, nên trình duyệt chia ra gửi lần lượt.
const loi = (thongBao: string, ma = 400) => Response.json({ loi: thongBao }, { status: ma, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  if (!tuCungTrang(req)) return loi("Yêu cầu không hợp lệ.", 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return loi("Tài khoản này chỉ được xem.", 403);
  return nhanPhan(req);
}
