import { gonThuMuc, laHtml, luuTep, loaiTep, type Muc } from "@/lib/kho-rieng";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Tải tệp vào kho nội bộ. Proxy đã kiểm tra đăng nhập trước khi tới đây.
const TOI_DA = 50 * 1024 * 1024;
const MUC = new Set(["kpi", "bao-cao", "tai-lieu", "data"]);

const loi = (thongBao: string, ma = 400) => Response.json({ loi: thongBao }, { status: ma, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  if (!tuCungTrang(req)) return loi("Yêu cầu không hợp lệ.", 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return loi("Tài khoản này chỉ được xem.", 403);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return loi("Không đọc được tệp gửi lên.");
  }
  const muc = String(form.get("muc") ?? "");
  if (!MUC.has(muc)) return loi("Chưa chọn mục lưu.");
  const moTa = String(form.get("mo-ta") ?? "").trim().slice(0, 300) || null;
  const thuMuc = muc === "kpi" ? null : gonThuMuc(form.get("thu-muc"));
  const ds = form.getAll("tep").filter((x): x is File => x instanceof File && x.size > 0);
  if (!ds.length) return loi("Chưa chọn tệp nào.");
  if (muc === "kpi" && (ds.length > 1 || !laHtml(loaiTep(ds[0].name)))) return loi("Bảng KPI cần đúng một tệp .html.");
  const khongPhaiHtml = muc === "bao-cao" ? ds.find((t) => !laHtml(loaiTep(t.name))) : undefined;
  if (khongPhaiHtml) return loi(`Mục Báo cáo chỉ nhận tệp .html ("${khongPhaiHtml.name}" không phải). Tệp khác hãy đưa vào Tài liệu hoặc Data.`);
  const qua = ds.find((t) => t.size > TOI_DA);
  if (qua) return loi(`Tệp "${qua.name}" lớn hơn 50 MB.`);

  let daLuu = 0;
  for (const t of ds) {
    // Bỏ phần đường dẫn và ký tự điều khiển trong tên tệp
    const ten = t.name.replace(/^.*[\\/]/, "").replace(/[\u0000-\u001f]/g, "").slice(0, 160) || "tep";
    await luuTep(muc as Muc | "kpi", ten, Buffer.from(await t.arrayBuffer()), moTa, thuMuc);
    daLuu += 1;
  }
  return Response.json({ daLuu }, { headers: { "Cache-Control": "no-store" } });
}
