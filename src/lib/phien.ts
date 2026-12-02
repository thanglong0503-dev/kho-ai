// Phiên đăng nhập dùng chung một tài khoản: cookie chứa HMAC(tài khoản + mật khẩu, nhãn cố định).
// Tài khoản và mật khẩu đặt trong biến môi trường HUB_TAI_KHOAN, HUB_MAT_KHAU (không ghi vào mã vì repo công khai).
// Đổi một trong hai là mọi phiên cũ tự hết hiệu lực.
// Dùng Web Crypto để chạy được cả trong proxy lẫn server action.

export const TEN_COOKIE = "dbhub_phien";
export const HAN_PHIEN_GIAY = 60 * 60 * 24 * 30;

const ma = new TextEncoder();

async function hmac(khoa: string, noiDung: string) {
  const k = await crypto.subtle.importKey("raw", ma.encode(khoa), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const chuKy = new Uint8Array(await crypto.subtle.sign("HMAC", k, ma.encode(noiDung)));
  return Buffer.from(chuKy).toString("base64url");
}

export const taiKhoanCai = () => {
  const tk = process.env.HUB_TAI_KHOAN;
  const mk = process.env.HUB_MAT_KHAU;
  return tk && mk ? { tk, mk } : null;
};

export async function maPhien() {
  const c = taiKhoanCai();
  return c ? hmac(`${c.tk}
${c.mk}`, "dbhub-phien-v1") : null;
}

// So sánh qua HMAC với khoá ngẫu nhiên mỗi lần để thời gian so không lộ độ dài hay ký tự đúng
export async function giongNhau(a: string, b: string) {
  const khoa = crypto.randomUUID();
  return (await hmac(khoa, a)) === (await hmac(khoa, b));
}

export async function phienHopLe(giaTri: string | undefined) {
  const dung = await maPhien();
  return !!dung && !!giaTri && (await giongNhau(giaTri, dung));
}
