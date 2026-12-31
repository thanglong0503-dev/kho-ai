"use client";
import { useState } from "react";
import { ngayGioGon, type KhoDang, type LanDung } from "@/lib/dang-bai-chung";
import type { RuiRo, Trung } from "@/lib/dang-bai-soat";
import { FormSua, NUT_PHU, O, O_NHAP, goi } from "./chung";
import { hoiXacNhan } from "@/lib/bao";

export function KetQuaSoat({ ds }: { ds: RuiRo[] }) {
  if (!ds.length) return <p className="text-[13px] text-chu-phu">Phần chữ không có câu nào cần lưu ý. Lời đọc và chữ trong video vẫn cần người xem.</p>;
  return (
    <div className={`rounded-lg px-4 py-3 text-[14px] ${ds.some((x) => x.nang) ? "bg-[#fbeaea] text-[#8f2020]" : "bg-cam-nen text-cam-dam"}`}>
      <p className="font-semibold">Cần đọc kỹ trước khi duyệt</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">
        {ds.map((x) => (
          <li key={x.loi + x.trich}>
            {x.loi}
            {x.trich && <>: “{x.trich}”</>}
          </li>
        ))}
      </ul>
      <p className="mt-1.5 text-[13px]">Hub chỉ soát phần chữ. Lời đọc và chữ trong video vẫn cần người xem.</p>
    </div>
  );
}

export function TrungChuDe({ ds, kho }: { ds: Trung[]; kho: KhoDang }) {
  if (!ds.length) return null;
  return (
    <div className="rounded-lg bg-cam-nen px-4 py-3 text-[13px] text-cam-dam">
      <p className="font-semibold">Có thể trùng chủ đề</p>
      <ul className="mt-1 space-y-0.5">
        {ds.map((x) => (
          <li key={x.la + x.id}>
            “{x.ten}” · {kho.kenh.find((k) => k.id === x.kenh)?.ten ?? "Chưa gán kênh"} · {x.khi}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function NutDung({ xong }: { xong: () => void }) {
  const [mo, setMo] = useState(false);
  const [lyDo, setLyDo] = useState("");
  return (
    <>
      <button type="button" onClick={() => setMo(true)} className={`${NUT_PHU} text-[#c02f2f]!`}>
        Dừng khẩn cấp
      </button>
      {mo && (
        <FormSua
          ten="Dừng khẩn cấp"
          dong={() => setMo(false)}
          nhanLuu="Dừng tất cả kênh"
          luu={async () => {
            await goi("dung-khan", { dung: true, lyDo });
            xong();
          }}
        >
          <p className="text-[14px]">Mọi bài chưa đăng của mọi kênh được giữ lại. Hub ngừng nhắc giờ và không ghi nhận đăng bài cho tới khi mở lại. Lịch và trạng thái duyệt giữ nguyên.</p>
          <p className="rounded-lg bg-cam-nen px-4 py-3 text-[14px] text-cam-dam">Bài đã hẹn giờ thẳng trong YouTube Studio, Meta hay TikTok thì phải vào đó để hủy.</p>
          <O nhan="Lý do">
            <input maxLength={300} value={lyDo} onChange={(e) => setLyDo(e.target.value)} placeholder="Ví dụ: thị trường giảm sàn, chờ ý kiến lãnh đạo" className={O_NHAP} />
          </O>
        </FormSua>
      )}
    </>
  );
}

export function BangDung({ dung, soCho, duocSua, moLai }: { dung: LanDung; soCho: number; duocSua: boolean; moLai: () => Promise<unknown> }) {
  const [ban, setBan] = useState(false);
  return (
    <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-lg bg-[#a52727] px-4 py-3 text-white">
      <div className="min-w-0 flex-1 basis-64">
        <p className="font-bold">Đang dừng khẩn cấp mọi kênh</p>
        <p className="text-[14px]">
          {dung.ai} dừng lúc {ngayGioGon(dung.luc)}
          {dung.lyDo && `: ${dung.lyDo}`}. Chưa đăng bài nào cho tới khi mở lại.
        </p>
      </div>
      {duocSua && (
        <button
          type="button"
          disabled={ban}
          onClick={async () => {
            if (!(await hoiXacNhan({ tieuDe: "Mở lại việc đăng bài?", chiTiet: soCho ? `${soCho} lượt đăng đã qua giờ sẽ hiện ngay ở Cần làm, hãy xem lại nội dung còn phù hợp không.` : undefined, nut: "Mở lại" }))) return;
            setBan(true);
            await moLai();
            setBan(false);
          }}
          className="h-10 rounded-full bg-white px-4 text-[14px] font-semibold text-[#a52727] disabled:opacity-50"
        >
          Mở lại
        </button>
      )}
    </div>
  );
}
