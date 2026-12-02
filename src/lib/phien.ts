// Phiên đăng nhập bằng hai tài khoản dùng chung:
//   quyền "sua": HUB_TAI_KHOAN / HUB_MAT_KHAU          (thêm, thay, xoá tệp)
//   quyền "xem": HUB_TAI_KHOAN_XEM / HUB_MAT_KHAU_XEM  (chỉ xem)
// Tài khoản đặt trong biến môi trường, không ghi vào mã vì repo công khai.
// Cookie có dạng "<quyền>.<HMAC(tài khoản + mật khẩu của quyền đó)>": đổi tài khoản hay mật khẩu là phiên cũ hết hiệu lực.
// Dùng Web Crypto để chạy được cả trong proxy lẫn server action.

export const TEN_COOKIE = "dbhub_phien";
// Cookie phụ, trình duyệt đọc được, chỉ để ẩn hiện nút trên giao diện. Quyền thật luôn kiểm tra ở máy chủ.
export const TEN_COOKIE_QUYEN = "dbhub_quyen";
export const HAN_PHIEN_GIAY = 60 * 60 * 24 * 30;

export type Quyen = "sua" | "xem";
type TaiKhoan = { tk: string; mk: string; quyen: Quyen };

const ma = new TextEncoder();

async function hmac(khoa: string, noiDung: string) {
  const k = await crypto.subtle.importKey("raw", ma.encode(khoa), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const chuKy = new Uint8Array(await crypto.subtle.sign("HMAC", k, ma.encode(noiDung)));
  return Buffer.from(chuKy).toString("base64url");
}

export function danhSachTaiKhoan(): TaiKhoan[] {
  const e = process.env;
  const ds: TaiKhoan[] = [];
  if (e.HUB_TAI_KHOAN && e.HUB_MAT_KHAU) ds.push({ tk: e.HUB_TAI_KHOAN, mk: e.HUB_MAT_KHAU, quyen: "sua" });
  if (e.HUB_TAI_KHOAN_XEM && e.HUB_MAT_KHAU_XEM) ds.push({ tk: e.HUB_TAI_KHOAN_XEM, mk: e.HUB_MAT_KHAU_XEM, quyen: "xem" });
  return ds;
}

export async function maPhien(t: TaiKhoan) {
  return `${t.quyen}.${await hmac(`${t.tk}\n${t.mk}`, `dbhub-phien-v2-${t.quyen}`)}`;
}

// So sánh qua HMAC với khoá ngẫu nhiên mỗi lần để thời gian so không lộ độ dài hay ký tự đúng
export async function giongNhau(a: string, b: string) {
  const khoa = crypto.randomUUID();
  return (await hmac(khoa, a)) === (await hmac(khoa, b));
}

// Trả quyền của phiên, hoặc null khi chưa đăng nhập / phiên không còn hợp lệ
export async function docPhien(giaTri: string | undefined): Promise<Quyen | null> {
  if (!giaTri) return null;
  const quyen = giaTri.split(".")[0];
  const t = danhSachTaiKhoan().find((x) => x.quyen === quyen);
  return t && (await giongNhau(giaTri, await maPhien(t))) ? t.quyen : null;
}

// Đọc quyền từ cookie trong header (dùng cho route handler)
export function cookieTuHeader(req: Request) {
  const m = (req.headers.get("cookie") ?? "").match(new RegExp(`(?:^|;\\s*)${TEN_COOKIE}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : undefined;
}
