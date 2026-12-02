"use client";
import { useSyncExternalStore } from "react";

// Chỉ hiện phần bên trong với tài khoản có quyền sửa. Đây chỉ là ẩn nút cho gọn giao diện;
// quyền thật được kiểm tra ở proxy và route xử lý trên máy chủ.
const docQuyen = () => document.cookie.match(/(?:^|;\s*)dbhub_quyen=([^;]+)/)?.[1] ?? null;
const khongDoi = () => () => {};

export function useDuocSua() {
  return useSyncExternalStore(khongDoi, () => docQuyen() === "sua", () => false);
}

export function ChiNguoiSua({ children }: { children: React.ReactNode }) {
  return useDuocSua() ? <>{children}</> : null;
}
