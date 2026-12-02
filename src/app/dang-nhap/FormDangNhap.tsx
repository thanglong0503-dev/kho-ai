"use client";
import { useActionState } from "react";
import { dangNhap } from "./actions";

export function FormDangNhap({ tiep }: { tiep: string }) {
  const [loi, gui, dangGui] = useActionState(dangNhap, null);
  return (
    <form action={gui} className="mt-7 space-y-3">
      <input type="hidden" name="tiep" value={tiep} />
      <label className="block text-[13px] font-semibold text-chu-phu" htmlFor="tai-khoan">
        Tài khoản
      </label>
      <input
        id="tai-khoan"
        name="tai-khoan"
        required
        autoFocus
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        className="w-full rounded-xl border border-vien bg-nen px-4 py-3 outline-none focus:border-nhan focus:ring-3 focus:ring-nhan/15"
      />
      <label className="block pt-1 text-[13px] font-semibold text-chu-phu" htmlFor="mat-khau">
        Mật khẩu
      </label>
      <input
        id="mat-khau"
        name="mat-khau"
        type="password"
        required
        autoComplete="current-password"
        className="w-full rounded-xl border border-vien bg-nen px-4 py-3 outline-none focus:border-nhan focus:ring-3 focus:ring-nhan/15"
      />
      {loi && <p className="text-[14px] font-medium text-nhan">{loi}</p>}
      <button disabled={dangGui} className="w-full rounded-full bg-nhan px-6 py-3 font-semibold text-white hover:bg-nhan-dam disabled:opacity-60">
        {dangGui ? "Đang kiểm tra…" : "Vào trung tâm"}
      </button>
    </form>
  );
}
