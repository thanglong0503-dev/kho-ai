import { LoiDang, nhanTep } from "@/lib/dang-bai";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Chốt một tệp video / ảnh bìa đã gửi đủ các phần (các phần đi qua /quan-ly/tai-len/phan)
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!tuCungTrang(req)) return tra({ loi: "Yêu cầu không hợp lệ." }, 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return tra({ loi: "Tài khoản này chỉ được xem." }, 403);
  const v = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (!/^[a-f0-9]{32}$/.test(String(v.ma))) return tra({ loi: "Yêu cầu không hợp lệ." }, 400);
  try {
    return tra({ tep: await nhanTep(v) });
  } catch (e) {
    if (e instanceof LoiDang) return tra({ loi: e.message }, e.ma);
    console.error("Đăng bài, tải lên:", e);
    return tra({ loi: "Hub chưa lưu được tệp, thử lại sau." }, 500);
  }
}
