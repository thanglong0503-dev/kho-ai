// Chạy một lần khi máy chủ khởi động: bật đồng hồ tự quét của Radar đối thủ.
// Chỉ bật ở bản chạy thật; lúc phát triển hay build thì không đọc trang của ai cả.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { henLich } = await import("@/lib/radar");
  henLich();
}
