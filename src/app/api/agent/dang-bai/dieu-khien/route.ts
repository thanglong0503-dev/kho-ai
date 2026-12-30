import { LoiDang } from "@/lib/dang-bai";
import { dieuKhien } from "@/lib/dang-bai-agent";
import { kiemTraMa } from "@/lib/nhat-ky-agent";

// Claude điều khiển mục Đăng bài qua MCP. Mã phải được bật riêng quyền này ở Quản lý > Mã báo cáo.
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  const m = await kiemTraMa((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim());
  if (!m) return tra({ loi: "Mã báo cáo không đúng hoặc đã bị thu hồi." }, 401);
  if (!m.dieuKhien) return tra({ loi: `Mã "${m.ten}" chưa được bật quyền điều khiển Đăng bài. Người quản lý bật ở Hub > Quản lý > Mã báo cáo.` }, 403);
  if (Number(req.headers.get("content-length") ?? 0) > 3 * 1024 * 1024) return tra({ loi: "Nội dung quá dài." }, 413);
  const v = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!v || typeof v !== "object" || Array.isArray(v)) return tra({ loi: "Yêu cầu không hợp lệ." }, 400);
  try {
    return tra(await dieuKhien(v, m.ten));
  } catch (e) {
    if (e instanceof LoiDang) return tra({ loi: e.message }, e.ma);
    console.error("Đăng bài, điều khiển:", e);
    return tra({ loi: "Hub chưa làm được, thử lại sau." }, 500);
  }
}
