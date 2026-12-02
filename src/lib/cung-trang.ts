// Chặn yêu cầu ghi dữ liệu gửi từ trang khác (cookie sameSite=lax đã chặn phần lớn, đây là lớp thứ hai)
export function tuCungTrang(req: Request) {
  if (req.headers.get("sec-fetch-site") === "same-origin") return true;
  const nguon = req.headers.get("origin");
  try {
    return !!nguon && new URL(nguon).host === new URL(req.url).host;
  } catch {
    return false;
  }
}
