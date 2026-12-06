import { kiemTraMa } from "@/lib/nhat-ky-agent";
import { conCho, dsViec, ketThucViec, kiemLich, nhanViec } from "@/lib/hop-viec";
import { docQuyTrinh } from "@/lib/quy-trinh";

// Bộ chạy nền hỏi hộp việc.
//   GET  /api/agent/hop-viec[?du-an=<mã>]           → việc đang chờ (cũ nhất trước); đồng thời thả việc của lịch tới hạn
//   GET  /api/agent/hop-viec?chay-nen=1             → chỉ việc của các quy trình đã bật "Cho bộ chạy nền tự làm"
//   POST /api/agent/hop-viec {id, hanhDong: "nhan"}  → nhận việc (409 nếu đã có người nhận / quy trình đang bận)
//   POST /api/agent/hop-viec {id, hanhDong: "xong" | "loi", ketQua}
// Dùng cùng mã báo cáo: Authorization: Bearer dbh_...
const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const coMa = async (req: Request) => !!(await kiemTraMa((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim()));

export async function GET(req: Request) {
  if (!(await coMa(req))) return tra({ loi: "Mã báo cáo không đúng hoặc đã bị thu hồi." }, 401);
  await kiemLich();
  const tham = new URL(req.url).searchParams;
  const duAn = tham.get("du-an") ?? undefined;
  const chiChayNen = tham.get("chay-nen") === "1";
  const duocChay = chiChayNen ? new Set((await docQuyTrinh()).filter((q) => q.chayNen).map((q) => q.id)) : null;
  const cho = (await dsViec(duAn)).filter((v) => conCho(v) && (!duocChay || duocChay.has(v.duAn))).reverse();
  return tra({ viec: cho });
}

export async function POST(req: Request) {
  if (!(await coMa(req))) return tra({ loi: "Mã báo cáo không đúng hoặc đã bị thu hồi." }, 401);
  const v = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = String(v.id ?? "");
  if (v.hanhDong === "nhan") {
    const kq = await nhanViec(id);
    return "loi" in kq ? tra({ loi: kq.loi }, 409) : tra(kq);
  }
  if (v.hanhDong === "xong" || v.hanhDong === "loi") {
    const ok = await ketThucViec(id, v.hanhDong === "xong", String(v.ketQua ?? ""));
    return ok ? tra({ ok: true }) : tra({ loi: "Không tìm thấy việc." }, 404);
  }
  return tra({ loi: "hanhDong phải là nhan, xong hoặc loi." }, 400);
}
