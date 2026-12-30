import { nhanPhan } from "@/lib/nhan-phan";
import { kiemTraMa } from "@/lib/nhat-ky-agent";

// Dây chuyền gửi tệp thành từng phần 4 MB, giống trình duyệt, nhưng xác thực bằng mã báo cáo
export async function POST(req: Request) {
  if (!(await kiemTraMa((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim())))
    return Response.json({ loi: "Mã báo cáo không đúng hoặc đã bị thu hồi." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  return nhanPhan(req);
}
