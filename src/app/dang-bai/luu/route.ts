import {
  LoiDang, capNhatYoutube, datDung, datTuDon, docHetBai, lamLoat, luuKpi, nhapLoat, danhDauDang, doiCot, doiGio, duyetBai, luuBai, luuGiong, luuKenh, luuPhatAm, luuSo, luuTaiKhoan, luuThanhVien, luuYTuong,
  suaTep, taoTieng, xoaBai, xoaGiong, xoaKenh, xoaTaiKhoan, xoaTep, xoaThanhVien, xoaYTuong,
} from "@/lib/dang-bai";
import { LoiNgoai, tinhHinhEleven } from "@/lib/dang-bai-ngoai";
import { tuCungTrang } from "@/lib/cung-trang";
import { cookieTuHeader, docPhien } from "@/lib/phien";

// Mọi thao tác ghi của mục Đăng bài đi qua đây. Chỉ tài khoản có quyền sửa.
export async function POST(req: Request) {
  const tra = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!tuCungTrang(req)) return tra({ loi: "Yêu cầu không hợp lệ." }, 403);
  if ((await docPhien(cookieTuHeader(req))) !== "sua") return tra({ loi: "Tài khoản này chỉ được xem." }, 403);
  if (Number(req.headers.get("content-length") ?? 0) > 3 * 1024 * 1024) return tra({ loi: "Nội dung quá dài." }, 413);
  const v = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!v) return tra({ loi: "Yêu cầu không hợp lệ." }, 400);
  try {
    switch (v.viec) {
      case "luu-kenh": await luuKenh(v); break;
      case "xoa-kenh": await xoaKenh(v.id); break;
      case "luu-bai": return tra({ bai: await luuBai(v) });
      case "xoa-bai": await xoaBai(v.id, v.v); break;
      case "doi-gio": await doiGio(v); break;
      case "duyet": await duyetBai(v); break;
      case "da-dang": await danhDauDang(v); break;
      case "xoa-tep": await xoaTep(v.ds); break;
      case "sua-tep": await suaTep(v); break;
      case "luu-tai-khoan": await luuTaiKhoan(v); break;
      case "xoa-tai-khoan": await xoaTaiKhoan(v.id); break;
      case "luu-thanh-vien": await luuThanhVien(v); break;
      case "xoa-thanh-vien": await xoaThanhVien(v.id); break;
      case "luu-y-tuong": await luuYTuong(v); break;
      case "doi-cot": await doiCot(v); break;
      case "xoa-y-tuong": await xoaYTuong(v); break;
      case "luu-giong": await luuGiong(v); break;
      case "xoa-giong": await xoaGiong(v.id); break;
      case "luu-phat-am": await luuPhatAm(v.ds); break;
      case "eleven": return tra({ eleven: await tinhHinhEleven() });
      case "tao-tieng": return tra({ tep: await taoTieng(v) });
      case "luu-so": await luuSo(v); break;
      case "cap-nhat-youtube": return tra({ so: await capNhatYoutube() });
      case "lam-loat": return tra({ loat: await lamLoat(v) });
      case "nhap-loat": return tra({ nhap: await nhapLoat(v) });
      case "luu-kpi": await luuKpi(v); break;
      case "dung-khan": await datDung(v); break;
      case "tu-don": await datTuDon(v.ngay); break;
      case "het-bai": return tra({ dsBai: await docHetBai() });
      default: return tra({ loi: "Yêu cầu không hợp lệ." }, 400);
    }
    return tra({ ok: true });
  } catch (e) {
    if (e instanceof LoiDang) return tra({ loi: e.message }, e.ma);
    if (e instanceof LoiNgoai) return tra({ loi: e.message }, 502);
    console.error("Đăng bài:", e);
    return tra({ loi: "Hub chưa lưu được, thử lại sau." }, 500);
  }
}
