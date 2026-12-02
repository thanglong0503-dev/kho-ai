"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { HAN_PHIEN_GIAY, TEN_COOKIE, giongNhau, maPhien, taiKhoanCai } from "@/lib/phien";

// Chỉ cho quay về đường dẫn nội bộ, tránh bị lợi dụng chuyển hướng sang trang lạ
const diemDen = (x: FormDataEntryValue | null) => {
  const s = typeof x === "string" ? x : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/";
};

export async function dangNhap(_truoc: string | null, form: FormData): Promise<string | null> {
  const c = taiKhoanCai();
  if (!c) return "Trung tâm chưa được cài tài khoản. Người quản trị cần đặt biến HUB_TAI_KHOAN và HUB_MAT_KHAU trên Vibe Host.";
  const tk = String(form.get("tai-khoan") ?? "").trim().toLowerCase();
  const mk = String(form.get("mat-khau") ?? "");
  // Kiểm tra cả hai rồi mới kết luận, để không lộ là sai tài khoản hay sai mật khẩu
  const dungTk = await giongNhau(tk, c.tk.toLowerCase());
  const dungMk = await giongNhau(mk, c.mk);
  if (!dungTk || !dungMk) {
    // Chậm lại một chút để đoán mật khẩu hàng loạt tốn thời gian
    await new Promise((r) => setTimeout(r, 900));
    return "Tài khoản hoặc mật khẩu chưa đúng.";
  }
  (await cookies()).set(TEN_COOKIE, (await maPhien())!, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: HAN_PHIEN_GIAY,
  });
  redirect(diemDen(form.get("tiep")));
}

export async function dangXuat() {
  (await cookies()).delete(TEN_COOKIE);
  redirect("/dang-nhap");
}
