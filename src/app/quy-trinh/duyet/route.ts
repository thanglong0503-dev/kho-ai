import { ghiLuot } from "@/lib/nhat-ky-agent";
import { themViec } from "@/lib/hop-viec";
import { themBaiHoc } from "@/lib/bai-hoc";
import { buocLamDuoc, docQuyTrinh, tinhLanChay } from "@/lib/quy-trinh";
import { nhatKyQuyTrinh, thanhDongLan } from "@/lib/lan-chay";
import { luuKhiDuyet } from "@/lib/luu-khi-duyet";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Người duyệt bấm Duyệt / Trả về trên trang Quy trình. Ghi một dòng "duyet" vào nhật ký;
// agent đọc trạng thái lần chạy (/api/agent/lan-chay) để biết làm tiếp hay sửa theo góp ý.
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!tuCungTrang(req)) return tra({ loi: "Yêu cầu không hợp lệ." }, 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return tra({ loi: "Tài khoản này chỉ được xem." }, 403);
  const v = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const qt = (await docQuyTrinh()).find((q) => q.id === v.duAn);
  const b = qt?.buoc.find((x) => x.id === v.buoc);
  const lan = typeof v.lanChay === "string" ? v.lanChay.trim().slice(0, 60) : "";
  if (!qt || !b || !lan) return tra({ loi: "Không tìm thấy bước cần duyệt." }, 404);
  const ok = v.duyet === true;
  const gopY = String(v.gopY ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").trim().slice(0, 500);
  if (!ok && !gopY) return tra({ loi: "Trả về thì ghi góp ý để agent biết sửa gì." }, 400);
  await ghiLuot({
    t: Math.floor(Date.now() / 1000),
    agent: b.agent,
    ok,
    giay: null,
    chiPhi: null,
    loi: null,
    ghiChu: gopY || null,
    nguon: "Hub (tài khoản sửa)",
    lanChay: lan,
    duAn: qt.id,
    buoc: b.id,
    loai: "duyet",
  });
  if (!ok) await themBaiHoc(qt.id, { buoc: b.id, noiDung: gopY, nguon: "tra-ve", lanChay: lan });
  // Bước có đặt thư mục Tài liệu: lưu bản đã duyệt (lỗi lưu không làm hỏng việc duyệt)
  const daLuu = ok ? await luuKhiDuyet(qt, b.id, lan).catch(() => null) : null;
  // Đánh thức bộ chạy nền: làm tiếp sau khi duyệt, hoặc sửa theo góp ý.
  // Duyệt bước cuối (lần chạy đã hoàn tất, không còn bước nào làm được) thì không thả việc thừa vào hộp.
  const tinh = tinhLanChay(qt.buoc, (await nhatKyQuyTrinh(qt.id)).filter((l) => l.lanChay === lan).map(thanhDongLan));
  if (!buocLamDuoc(qt.buoc, tinh).length) return tra({ ok: true, hoanTat: true, daLuu });
  await themViec({ duAn: qt.id, lanChay: lan, nguon: "duyet", deBai: ok ? `Đã duyệt bước "${b.ten}": làm tiếp.` : `Trả về bước "${b.ten}": ${gopY}` });
  return tra({ ok: true, daLuu });
}
