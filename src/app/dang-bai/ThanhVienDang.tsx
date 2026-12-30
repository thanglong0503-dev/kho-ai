"use client";
import { useState } from "react";
import type { KhoDang, ThanhVien } from "@/lib/dang-bai-chung";
import { FormSua, NUT_PHU, O, O_NHAP, TRONG, goi } from "./chung";

export function ThanhVienDang({ kho, duocSua, xong }: { kho: KhoDang; duocSua: boolean; xong: () => void }) {
  const [sua, setSua] = useState<(Omit<ThanhVien, "id"> & { id?: string }) | null>(null);
  return (
    <>
      <p className="mb-4 max-w-2xl text-[14px] text-chu-phu">
        Danh sách tên để giao việc và ghi nhật ký. Hub vẫn đăng nhập bằng tài khoản dùng chung nên mỗi người tự chọn tên mình ở ô Bạn là; Hub không xác minh được danh tính. Khi đã có người được duyệt, chỉ những tên đó mới duyệt được bài.
      </p>
      {duocSua && (
        <button type="button" onClick={() => setSua({ ten: "", viec: "", duyet: false })} className={`${NUT_PHU} mb-4`}>
          Thêm thành viên
        </button>
      )}
      {kho.thanhVien.length ? (
        <ul className="ds-ios rounded-xl bg-the">
          {kho.thanhVien.map((x) => {
            const tk = kho.taiKhoan.filter((t) => t.phuTrach === x.id).length;
            const y = kho.yTuong.filter((t) => t.nguoi === x.id && t.cot !== "xong").length;
            return (
              <li key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                <div className="min-w-0 flex-1 basis-40">
                  <p className="font-semibold">{x.ten}</p>
                  {x.viec && <p className="text-[13px] text-chu-phu">{x.viec}</p>}
                </div>
                <p className="text-[13px] text-chu-phu">
                  {tk} tài khoản · {y} ý tưởng đang làm
                </p>
                {x.duyet && <span className="rounded bg-nhan-nhat px-1.5 py-0.5 text-[11px] font-semibold text-nhan">Được duyệt bài</span>}
                {duocSua && (
                  <button type="button" onClick={() => setSua(x)} className="text-[14px] font-semibold text-nhan hover:underline">
                    Sửa
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={TRONG}>Chưa có thành viên nào.</p>
      )}
      {sua && (
        <FormSua
          ten={sua.id ? "Sửa thành viên" : "Thêm thành viên"}
          dong={() => setSua(null)}
          luu={async () => {
            await goi("luu-thanh-vien", { id: sua.id, ten: sua.ten, viecLam: sua.viec, duyet: sua.duyet });
            xong();
          }}
          xoa={
            sua.id
              ? {
                  hoi: `Xoá "${sua.ten}" khỏi danh sách? Nhật ký cũ vẫn giữ tên.`,
                  lam: async () => {
                    await goi("xoa-thanh-vien", { id: sua.id });
                    xong();
                  },
                }
              : undefined
          }
        >
          <O nhan="Tên">
            <input required maxLength={60} value={sua.ten} onChange={(e) => setSua({ ...sua, ten: e.target.value })} className={O_NHAP} />
          </O>
          <O nhan="Việc phụ trách">
            <input maxLength={100} value={sua.viec} onChange={(e) => setSua({ ...sua, viec: e.target.value })} placeholder="Ví dụ: Kịch bản, dựng video" className={O_NHAP} />
          </O>
          <label className="flex items-center gap-2.5 text-[15px]">
            <input type="checkbox" checked={sua.duyet} onChange={(e) => setSua({ ...sua, duyet: e.target.checked })} className="h-4 w-4" />
            Được duyệt bài
          </label>
        </FormSua>
      )}
    </>
  );
}
