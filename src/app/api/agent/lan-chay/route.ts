import { kiemTraMa } from "@/lib/nhat-ky-agent";
import { docQuyTrinh, sapThuTu, buocLamDuoc, tinhLanChay } from "@/lib/quy-trinh";
import { docSoAgent } from "@/lib/so-agent";
import { nhatKyQuyTrinh, thanhDongLan, tomTatLanChay } from "@/lib/lan-chay";
import { docBaiHoc } from "@/lib/bai-hoc";

// Agent hỏi trạng thái lần chạy để làm tiếp đúng chỗ (kể cả sau khi bị ngắt giữa chừng).
//   GET /api/agent/lan-chay?du-an=<mã quy trình>             → các lần chạy 90 ngày, lần nào còn dở
//   GET /api/agent/lan-chay?du-an=<mã>&lan=<mã lần chạy>     → từng bước: trạng thái, lý do làm lại, kết quả,
//                                                               đầu vào (kết quả các bước trước), và các bước làm được ngay
// Dùng cùng mã báo cáo: Authorization: Bearer dbh_...
export async function GET(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!(await kiemTraMa((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim()))) return tra({ loi: "Mã báo cáo không đúng hoặc đã bị thu hồi." }, 401);
  const sp = new URL(req.url).searchParams;
  const maQt = sp.get("du-an");
  const lan = sp.get("lan");
  if (!maQt) return tra({ loi: "Thiếu du-an." }, 400);
  const [ds, agent] = await Promise.all([docQuyTrinh(), docSoAgent()]);
  const qt = ds.find((q) => q.id === maQt);
  if (!qt) return tra({ loi: `Không có quy trình "${maQt.slice(0, 60)}".` }, 404);
  const nk = await nhatKyQuyTrinh(qt.id);
  if (!lan) return tra({ id: qt.id, ten: qt.ten, lanChay: tomTatLanChay(qt, nk).slice(0, 20) });
  const dong = nk.filter((l) => l.lanChay === lan);
  const tinh = tinhLanChay(qt.buoc, dong.map(thanhDongLan));
  const tenAgent = new Map(agent.map((a) => [a.id, a.ten]));
  const tenBuoc = new Map(qt.buoc.map((b) => [b.id, b.ten]));
  const kq = (id: string) => tinh.get(id)?.ketQua;
  const baiHoc = await docBaiHoc(qt.id);
  return tra({
    id: qt.id,
    ten: qt.ten,
    lanChay: lan,
    moi: dong.length === 0,
    lamTiep: buocLamDuoc(qt.buoc, tinh).map((b) => b.id),
    hoanTat: [...tinh.values()].every((x) => x.trangThai === "xong"),
    buoc: sapThuTu(qt.buoc).map((b, i) => {
      const x = tinh.get(b.id)!;
      return {
        thuTu: i + 1,
        id: b.id,
        ten: b.ten,
        agent: b.agent ? { id: b.agent, ten: tenAgent.get(b.agent) ?? null } : null,
        trangThai: x.trangThai,
        lyDo: x.lyDo,
        ketQua: x.ketQua ? { link: x.ketQua.link, tepHub: x.ketQua.tepHub ?? null, ghiChu: x.ketQua.ghiChu, luc: x.ketQua.t } : null,
        nguoiDuyet: b.duyet,
        huongDan: b.huongDan,
        dauVao: b.dauVao ?? "",
        dauRa: b.dauRa ?? "",
        nhanTu: b.sau.map((s) => ({ id: s, ten: tenBuoc.get(s), link: kq(s)?.link ?? null, ghiChu: kq(s)?.ghiChu ?? null })),
        vongSua: (b.vongSua ?? []).map((v) => ({ ve: { id: v.den, ten: tenBuoc.get(v.den) }, khi: v.khi, toiDa: v.toiDa, daDung: x.vong[v.den] ?? 0 })),
        baiHoc: baiHoc.filter((h) => h.buoc === b.id).slice(0, 5).map((h) => ({ noiDung: h.noiDung, dem: h.dem, ghim: h.ghim })),
      };
    }),
  });
}
