import type { Metadata } from "next";
import { Suspense } from "react";
import { LuoiToolAI, TinNhanhAI, type NgayTin } from "@/components/BoLocToolAI";
import { TOOL_AI } from "@/lib/du-lieu";
import { layTinAI } from "@/lib/tin-ai";

export const metadata: Metadata = {
  title: "Kho tool AI",
  description: "Tin nhanh về công nghệ AI cập nhật mỗi giờ từ báo Việt và trang quốc tế, cùng danh sách công cụ AI hay chọn lọc.",
};

const VUNG = "Asia/Ho_Chi_Minh";
const ngayKhoa = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: VUNG });

async function KhoiTin() {
  const { tin, luc } = await layTinAI();
  const homNay = ngayKhoa(new Date(luc));
  const homQua = ngayKhoa(new Date(+new Date(luc) - 86400000));
  const nhom = new Map<string, NgayTin>();
  for (const t of tin) {
    const d = new Date(t.ngay);
    const k = ngayKhoa(d);
    const thu = d.toLocaleDateString("vi-VN", { timeZone: VUNG, weekday: "long", day: "2-digit", month: "2-digit" });
    const nhan = k === homNay ? `Hôm nay, ${thu}` : k === homQua ? `Hôm qua, ${thu}` : thu;
    if (!nhom.has(k)) nhom.set(k, { nhan, tin: [] });
    nhom.get(k)!.tin.push({
      tieuDe: t.tieuDe,
      link: t.link,
      nguon: t.nguon,
      gio: d.toLocaleTimeString("vi-VN", { timeZone: VUNG, hour: "2-digit", minute: "2-digit", hour12: false }),
      tomTat: t.tomTat,
      tiengViet: t.tiengViet,
    });
  }
  const capNhat = new Date(luc).toLocaleTimeString("vi-VN", { timeZone: VUNG, hour: "2-digit", minute: "2-digit", hour12: false });
  return (
    <>
      <p className="mt-1 text-[13px] text-chu-phu">
        Cập nhật lúc {capNhat} · {tin.length} tin trong 4 ngày gần nhất · bấm vào tin để đọc bài gốc
      </p>
      <div className="mt-5">
        <TinNhanhAI ngay={[...nhom.values()]} />
      </div>
    </>
  );
}

export default function TrangKhoToolAI() {
  const nhom = [...new Set(TOOL_AI.map((t) => t.nhom))];
  return (
    <>
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-cam-dam uppercase">Kho tool AI</p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">
          Tin AI mỗi ngày,
          <br />
          công cụ AI dùng được ngay.
        </h1>
        <p className="mt-3 max-w-2xl text-chu-phu">
          Tin nhanh gom từ báo Việt và các trang công nghệ quốc tế, tự làm mới mỗi giờ. Bên dưới là {TOOL_AI.length} công cụ AI chọn lọc, xếp
          theo việc cần làm.
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-[14px]">
          <a href="#tin" className="rounded-md bg-nhan px-5 py-2.5 font-semibold text-white">
            Tin nhanh
          </a>
          <a href="#cong-cu" className="rounded-md border border-vien px-5 py-2.5 font-semibold hover:border-nhan">
            Công cụ AI
          </a>
        </div>
      </section>

      <section id="tin" className="scroll-mt-20">
        <p className="text-[12px] font-semibold tracking-wider text-cam-dam uppercase">Cập nhật hằng giờ</p>
        <h2 className="mt-1 text-2xl font-bold">Tin nhanh công nghệ AI</h2>
        <Suspense fallback={<p className="mt-5 text-chu-phu">Đang đọc tin…</p>}>
          <KhoiTin />
        </Suspense>
        <p className="mt-4 text-[12px] text-chu-phu">
          Nguồn: Genk, VnExpress, Tuổi Trẻ, Thanh Niên, Vietnamnet, TechCrunch, The Verge, OpenAI, Google, Hugging Face. Kho AI chỉ hiện tiêu
          đề và vài dòng tóm tắt, nội dung thuộc về tòa soạn gốc.
        </p>
      </section>

      <section id="cong-cu" className="mt-16 scroll-mt-20">
        <p className="text-[12px] font-semibold tracking-wider text-cam-dam uppercase">Chọn lọc</p>
        <h2 className="mt-1 text-2xl font-bold">Bộ công cụ AI hay</h2>
        <p className="mt-1 max-w-3xl text-[14px] text-chu-phu">
          Công cụ đã có tên tuổi, dùng được bằng tiếng Việt hoặc dễ dùng với người không biết lập trình. Giá ghi theo gói cơ bản, có thể thay đổi,
          xem trang chủ từng công cụ.
        </p>
        <div className="mt-5">
          <LuoiToolAI ds={TOOL_AI} nhom={nhom} />
        </div>
      </section>
    </>
  );
}
