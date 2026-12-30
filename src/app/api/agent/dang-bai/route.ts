import { LoiDang, choTrong, nhanMau, nhanTuDayChuyen } from "@/lib/dang-bai";
import { kiemTraMa } from "@/lib/nhat-ky-agent";

// Dây chuyền video nối với mục Đăng bài. Dùng cùng mã báo cáo: Authorization: Bearer dbh_...
//   GET  /api/agent/dang-bai?ngay=14   khung giờ còn trống của từng kênh
//   POST /api/agent/dang-bai           gửi một video thành bài chờ duyệt (tệp gửi trước qua /api/agent/dang-bai/phan)
//                                     thân có "mau" (intro, outro, bia…) thì tệp vào Kho mẫu, không tạo bài
// Mã báo cáo không duyệt bài được và không đánh dấu đã đăng được.
const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const ma = (req: Request) => kiemTraMa((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim());
const SAI_MA = { loi: "Mã báo cáo không đúng hoặc đã bị thu hồi." };

export async function GET(req: Request) {
  if (!(await ma(req))) return tra(SAI_MA, 401);
  const n = Number(new URL(req.url).searchParams.get("ngay") ?? 14);
  return tra(await choTrong(Number.isInteger(n) && n >= 1 && n <= 60 ? n : 14));
}

export async function POST(req: Request) {
  const m = await ma(req);
  if (!m) return tra(SAI_MA, 401);
  if (Number(req.headers.get("content-length") ?? 0) > 1024 * 1024) return tra({ loi: "Nội dung quá dài." }, 413);
  const v = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const tepSai = (x: unknown) => !!x && !/^[a-f0-9]{32}$/.test(String((x as { ma?: unknown }).ma));
  if (!v || typeof v !== "object" || tepSai(v.video) || tepSai(v.bia) || tepSai(v.tep)) return tra({ loi: "Yêu cầu không hợp lệ." }, 400);
  try {
    return tra("mau" in v ? await nhanMau(v) : await nhanTuDayChuyen(v, m.ten));
  } catch (e) {
    if (e instanceof LoiDang) return tra({ loi: e.message }, e.ma);
    console.error("Đăng bài, dây chuyền:", e);
    return tra({ loi: "Hub chưa lưu được, thử lại sau." }, 500);
  }
}
