"use client";
import { useMemo, useRef, useState } from "react";
import { ngayGioGon, type KhoDang } from "@/lib/dang-bai-chung";
import { COT_MAU, docBangNhap, tachBang } from "./bang-dan";
import { CuaSo, DauNen, NUT_CHINH, NUT_PHU, NutChep, O, O_NHAP, goi } from "./chung";
import { hoiXacNhan } from "@/lib/bao";

export function NhapLoat({ kho, bay, locKenh, dong, xong }: { kho: KhoDang; bay: number; locKenh: string; dong: () => void; xong: (chu: string) => void }) {
  const [chu, setChu] = useState("");
  const [kenh, setKenh] = useState(locKenh || kho.kenh[0]?.id || "");
  const [vao, setVao] = useState<"bai" | "y-tuong">("bai");
  const [tuXep, setTuXep] = useState(true);
  const [ban, setBan] = useState(false);
  const [loi, setLoi] = useState("");
  const tep = useRef<HTMLInputElement>(null);
  // Giờ hiện tại nhích đều; giữ mốc lúc mở để bảng xem trước không tự nhảy
  const [luc] = useState(bay);
  const kq = useMemo(() => (chu.trim() ? docBangNhap(tachBang(chu), kho, luc, kenh, tuXep && vao === "bai") : null), [chu, kho, luc, kenh, tuXep, vao]);
  const dong_ = Array.isArray(kq) ? kq : [];
  const tot = dong_.filter((d) => (vao === "bai" ? !d.loi.length : d.kenh && d.tieuDe && d.tieuDe.length <= 200));
  const hong = dong_.length - tot.length;

  async function docTep(f: File) {
    setLoi("");
    try {
      if (/\.xlsx$/i.test(f.name)) {
        const { docXlsx } = await import("@/lib/doc-xlsx");
        const { so } = docXlsx(await f.arrayBuffer(), "nhap");
        const o = so.sheets[so.sheetOrder[0]]?.cellData ?? {};
        const bang = Object.keys(o).map(Number).sort((a, b) => a - b).map((r) => {
          const c = o[r];
          return Array.from({ length: Math.max(-1, ...Object.keys(c).map(Number)) + 1 }, (_, i) => String(c[i]?.v ?? ""));
        });
        setChu(bang.map((d) => d.map((x) => (/["\t\n]/.test(x) ? `"${x.replaceAll('"', '""')}"` : x)).join("\t")).join("\n"));
      } else setChu(await f.text());
    } catch {
      setLoi("Chưa đọc được tệp này. Thử chép vùng ô trong Excel rồi dán vào khung bên dưới.");
    }
  }

  return (
    <CuaSo ten="Nhập từ Excel" dong={async () => (!chu.trim() || (await hoiXacNhan({ tieuDe: "Bỏ bảng đang nhập?", chiTiet: "Phần đã dán vào đây sẽ mất.", nut: "Bỏ bảng", nguyHiem: true }))) && dong()} rong="max-w-5xl">
      <p className="mb-3 text-[14px] text-chu-phu">Chép cả vùng ô trong Excel hoặc Google Sheets, gồm dòng tên cột, rồi dán vào đây. Chỉ bắt buộc cột Tiêu đề; ngày ghi ngày trước, tháng sau, ví dụ 05/01/2027.</p>
      <div className="mb-3 flex flex-wrap gap-2">
        <NutChep chu={COT_MAU.join("\t")} nhan="Chép dòng tên cột mẫu" />
        <input ref={tep} type="file" accept=".xlsx,.csv,.tsv,.txt" className="hidden" onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void docTep(f);
          e.target.value = "";
        }} />
        <button type="button" onClick={() => tep.current?.click()} className={NUT_PHU}>
          Chọn tệp .xlsx, .csv
        </button>
      </div>
      <textarea aria-label="Bảng dán vào" rows={6} value={chu} onChange={(e) => setChu(e.target.value)} placeholder={`${COT_MAU.join("\t")}\nMAPS Academy\t05/01\t12:00\tLãi kép là gì\t…`} className={`${O_NHAP} resize-y font-mono text-[13px]`} />
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
        <O nhan="Nhập thành">
          <select value={vao} onChange={(e) => setVao(e.target.value as "bai" | "y-tuong")} className={O_NHAP}>
            <option value="bai">Bài nháp</option>
            <option value="y-tuong">Ý tưởng (chỉ lấy kênh, tiêu đề, nội dung)</option>
          </select>
        </O>
        <O nhan="Kênh cho dòng không ghi kênh">
          <select value={kenh} onChange={(e) => setKenh(e.target.value)} className={O_NHAP}>
            {kho.kenh.map((k) => (
              <option key={k.id} value={k.id}>
                {k.ten}
              </option>
            ))}
          </select>
        </O>
      </div>
      {vao === "bai" && (
        <label className="mt-3 flex items-center gap-2.5 text-[15px]">
          <input type="checkbox" checked={tuXep} onChange={(e) => setTuXep(e.target.checked)} className="h-4 w-4" />
          Dòng không ghi ngày thì tự xếp vào khung giờ trống của kênh
        </label>
      )}
      {typeof kq === "string" && <p className="mt-4 rounded-lg bg-cam-nen px-4 py-3 text-[14px] text-cam-dam">{kq}</p>}
      {dong_.length > 0 && (
        <div className="mt-4 max-h-96 overflow-auto rounded-lg border border-vien">
          <table className="w-full min-w-[720px] text-[13px]">
            <thead className="sticky top-0 bg-nen-phu text-left text-chu-phu">
              <tr>
                {["Dòng", "Kênh", "Tiêu đề", ...(vao === "bai" ? ["Giờ đăng", "Nền tảng"] : []), "Kiểm tra"].map((x) => (
                  <th key={x} className="px-3 py-2 font-semibold">
                    {x}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dong_.map((d) => (
                <tr key={d.so} className="border-t border-vien align-top">
                  <td className="so px-3 py-2 text-chu-phu">{d.so}</td>
                  <td className="px-3 py-2">{d.tenKenh}</td>
                  <td className="max-w-80 px-3 py-2 font-semibold">{d.tieuDe}</td>
                  {vao === "bai" && (
                    <>
                      <td className="so px-3 py-2 whitespace-nowrap">{d.lich == null ? "Chưa xếp" : ngayGioGon(d.lich)}</td>
                      <td className="px-3 py-2">
                        <span className="flex gap-1">
                          {d.nen.map((n) => (
                            <DauNen key={n} nen={n} />
                          ))}
                        </span>
                      </td>
                    </>
                  )}
                  <td className="px-3 py-2">
                    {vao === "bai" && d.loi.length > 0 && <span className="block font-semibold text-[#a52727]">{d.loi.join(". ")}</span>}
                    {vao === "bai" && d.luuY.length > 0 && <span className="block text-cam-dam">{d.luuY.join(". ")}</span>}
                    {(vao === "y-tuong" ? tot.includes(d) : !d.loi.length && !d.luuY.length) && <span className="text-[#137a42]">Nhập được</span>}
                    {vao === "y-tuong" && !tot.includes(d) && <span className="font-semibold text-[#a52727]">Thiếu kênh hoặc tiêu đề</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {loi && (
        <p role="alert" className="mt-4 rounded-lg bg-[#fbeaea] px-4 py-2.5 text-[14px] text-[#a52727]">
          {loi}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
        {hong > 0 && <span className="text-[14px] text-[#a52727]">{hong} dòng lỗi sẽ không được nhập</span>}
        <button
          type="button"
          disabled={ban || !tot.length}
          onClick={async () => {
            setBan(true);
            setLoi("");
            try {
              const r = (await goi("nhap-loat", { vao, ds: tot.map(({ kenh, tieuDe, noiDung, nen, video, lich }) => ({ kenh, tieuDe, noiDung, nen, video, lich })) })).nhap!;
              xong(`Đã nhập ${r.them} ${vao === "bai" ? "bài nháp" : "ý tưởng"}.${r.trung ? ` Bỏ qua ${r.trung} dòng trùng.` : ""}`);
            } catch (e) {
              setLoi(e instanceof Error ? e.message : "Chưa nhập được.");
              setBan(false);
            }
          }}
          className={NUT_CHINH}
        >
          {ban ? "Đang nhập…" : `Nhập ${tot.length} dòng`}
        </button>
      </div>
    </CuaSo>
  );
}
