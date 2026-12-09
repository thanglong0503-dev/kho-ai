import { luuAnhSoan } from "@/lib/kho-rieng";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Ảnh dán (Ctrl+V, ảnh chụp màn hình) hoặc kéo thả vào trang văn bản: lưu trên máy chủ của team, mở qua /tep/<id> sau đăng nhập
const TOI_DA = 10 * 1024 * 1024;
const KIEU: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
const loi = (thongBao: string, ma = 400) => Response.json({ loi: thongBao }, { status: ma, headers: { "Cache-Control": "no-store" } });

// Kiểm tra mấy byte đầu để chắc là ảnh thật, không tin mỗi kiểu tệp trình duyệt gửi
function dungAnh(loai: string, b: Buffer) {
  if (loai === "png") return b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (loai === "jpg") return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  if (loai === "gif") return b.subarray(0, 4).toString("latin1") === "GIF8";
  return b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP";
}

export async function POST(req: Request) {
  if (!tuCungTrang(req)) return loi("Yêu cầu không hợp lệ.", 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return loi("Tài khoản này chỉ được xem.", 403);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return loi("Không đọc được ảnh gửi lên.");
  }
  const cua = String(form.get("cua") ?? "");
  const tep = form.get("anh");
  if (!/^[a-f0-9]{16}$/.test(cua)) return loi("Không tìm thấy tài liệu.", 404);
  if (!(tep instanceof File) || !tep.size) return loi("Chưa có ảnh.");
  if (tep.size > TOI_DA) return loi("Ảnh lớn hơn 10 MB.");
  const loai = KIEU[tep.type];
  const buf = Buffer.from(await tep.arrayBuffer());
  if (!loai || !dungAnh(loai, buf)) return loi("Chỉ nhận ảnh PNG, JPG, WEBP hoặc GIF.");
  const kq = await luuAnhSoan(cua, loai, buf);
  if (!kq) return loi("Không tìm thấy tài liệu.", 404);
  return Response.json({ src: `/tep/${kq.id}` }, { headers: { "Cache-Control": "no-store" } });
}
