import { kiemTraMa } from "@/lib/nhat-ky-agent";
import { docRadar, napRadar, quetRadar, trangThaiQuet } from "@/lib/radar";

// Cổng Radar cho agent chạy nền (cùng mã báo cáo: Authorization: Bearer dbh_...)
//   GET  /api/agent/radar          đọc toàn bộ dữ liệu
//   POST /api/agent/radar?quet=1   quét mọi nguồn ngay (chạy nền)
//   POST /api/agent/radar {phi | maTran | tuyen | khoangTrong | thiPhan | tomTat…}   cập nhật phần gửi lên; phí đổi thì tự thành tin
const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const coMa = async (req: Request) => !!(await kiemTraMa((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim()));

export async function GET(req: Request) {
  if (!(await coMa(req))) return tra({ loi: "Mã báo cáo không đúng hoặc đã bị thu hồi." }, 401);
  return tra(await docRadar());
}

export async function POST(req: Request) {
  if (!(await coMa(req))) return tra({ loi: "Mã báo cáo không đúng hoặc đã bị thu hồi." }, 401);
  if (new URL(req.url).searchParams.get("quet")) {
    quetRadar().catch((e) => console.error("Radar: quét lỗi", e));
    return tra(trangThaiQuet(), 202);
  }
  if (Number(req.headers.get("content-length") ?? 0) > 5 * 1024 * 1024) return tra({ loi: "Gói quá 5 MB." }, 413);
  const kq = await napRadar(await req.json().catch(() => null));
  return "loi" in kq ? tra(kq, 400) : tra(kq);
}
