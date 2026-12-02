"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { HAN_PHIEN_GIAY, TEN_COOKIE, TEN_COOKIE_QUYEN, danhSachTaiKhoan, giongNhau, maPhien } from "@/lib/phien";

// Chỉ cho quay về đường dẫn nội bộ, tránh bị lợi dụng chuyển hướng sang trang lạ
const diemDen = (x: FormDataEntryValue | null) => {
  const s = typeof x === "string" ? x : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/";
};

export async function dangNhap(_truoc: string | null, form: FormData): Promise<string | null> {
  const ds = danhSachTaiKhoan();
  if (!ds.length) return "Trung tâm chưa được cài tài khoản. Người quản trị cần đặt biến HUB_TAI_KHOAN và HUB_MAT_KHAU trên Vibe Host.";
  const tk = String(form.get("tai-khoan") ?? "").trim().toLowerCase();
  const mk = String(form.get("mat-khau") ?? "");
  // So hết các tài khoản, kiểm tra cả tên lẫn mật khẩu rồi mới kết luận, để không lộ sai ở đâu
  let dung: (typeof ds)[number] | null = null;
  for (const t of ds) {
    const dungTk = await giongNhau(tk, t.tk.toLowerCase());
    const dungMk = await giongNhau(mk, t.mk);
    if (dungTk && dungMk && !dung) dung = t;
  }
  if (!dung) {
    // Chậm lại một chút để đoán mật khẩu hàng loạt tốn thời gian
    await new Promise((r) => setTimeout(r, 900));
    return "Tài khoản hoặc mật khẩu chưa đúng.";
  }
  const kho = await cookies();
  const chung = { sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: HAN_PHIEN_GIAY } as const;
  kho.set(TEN_COOKIE, await maPhien(dung), { ...chung, httpOnly: true });
  kho.set(TEN_COOKIE_QUYEN, dung.quyen, chung);
  redirect(diemDen(form.get("tiep")));
}

export async function dangXuat() {
  const kho = await cookies();
  kho.delete(TEN_COOKIE);
  kho.delete(TEN_COOKIE_QUYEN);
  redirect("/dang-nhap");
}
