import { kiemTraMa } from "@/lib/nhat-ky-agent";
import { docQuyTrinh, sapThuTu } from "@/lib/quy-trinh";
import { docSoAgent } from "@/lib/so-agent";

// Agent đọc quy trình để biết làm bước nào, theo thứ tự nào, bước nào phải chờ người duyệt.
//   GET /api/agent/quy-trinh            → danh sách quy trình
//   GET /api/agent/quy-trinh?du-an=<mã> → các bước theo đúng thứ tự làm
// Dùng cùng mã báo cáo: Authorization: Bearer dbh_...
export async function GET(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!(await kiemTraMa((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim()))) return tra({ loi: "Mã báo cáo không đúng hoặc đã bị thu hồi." }, 401);
  const [ds, agent] = await Promise.all([docQuyTrinh(), docSoAgent()]);
  const ma = new URL(req.url).searchParams.get("du-an");
  if (!ma) return tra({ quyTrinh: ds.map((q) => ({ id: q.id, ten: q.ten, moTa: q.moTa, soBuoc: q.buoc.length })) });
  const q = ds.find((x) => x.id === ma);
  if (!q) return tra({ loi: `Không có quy trình "${ma.slice(0, 60)}".` }, 404);
  const tenAgent = new Map(agent.map((a) => [a.id, a.ten]));
  const tenBuoc = new Map(q.buoc.map((b) => [b.id, b.ten]));
  return tra({
    id: q.id,
    ten: q.ten,
    moTa: q.moTa,
    capNhat: q.ngay,
    buoc: sapThuTu(q.buoc).map((b, i) => ({
      thuTu: i + 1,
      id: b.id,
      ten: b.ten,
      agent: b.agent ? { id: b.agent, ten: tenAgent.get(b.agent) ?? null } : null,
      choXong: b.sau.map((s) => ({ id: s, ten: tenBuoc.get(s) })),
      nguoiDuyet: b.duyet,
      huongDan: b.huongDan,
      dauVao: b.dauVao ?? "",
      dauRa: b.dauRa ?? "",
      vongSua: (b.vongSua ?? []).map((v) => ({ ve: { id: v.den, ten: tenBuoc.get(v.den) }, khi: v.khi, toiDa: v.toiDa })),
    })),
  });
}
