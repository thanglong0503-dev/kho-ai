import { kiemTraMa } from "@/lib/nhat-ky-agent";
import { luuKetQua, TOI_DA_TEP } from "@/lib/ket-qua";

// Agent tải tệp kết quả của một bước lên Hub để người quản lý xem trên web.
//   POST /api/agent/ket-qua?ten=<tên tệp>&du-an=<mã quy trình>&lan-chay=<mã lần chạy>&buoc=<mã bước>
//   Thân yêu cầu là nội dung tệp (byte thô). Trả về { id } để gửi kèm báo cáo trong trường tepHub.
// Dùng cùng mã báo cáo: Authorization: Bearer dbh_...
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!(await kiemTraMa((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim()))) return tra({ loi: "Mã báo cáo không đúng hoặc đã bị thu hồi." }, 401);
  const dai = Number(req.headers.get("content-length") ?? 0);
  if (dai > TOI_DA_TEP) return tra({ loi: "Tệp quá 20 MB." }, 413);
  const q = new URL(req.url).searchParams;
  const ten = q.get("ten");
  if (!ten) return tra({ loi: "Thiếu tên tệp (?ten=)." }, 400);
  const noiDung = Buffer.from(await req.arrayBuffer());
  const kq = await luuKetQua(ten, noiDung, { duAn: q.get("du-an"), lanChay: q.get("lan-chay"), buoc: q.get("buoc") });
  if ("loi" in kq) return tra({ loi: kq.loi }, 400);
  return tra({ id: kq.tep.id, kichThuoc: kq.tep.kichThuoc });
}
