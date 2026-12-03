"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

const MUC = [
  { ma: "kpi", ten: "Bảng KPI", goiY: "Một tệp .html, thay bảng đang dùng" },
  { ma: "bao-cao", ten: "Báo cáo / Dashboard", goiY: "Tệp .html: biểu đồ, bảng tính, dashboard" },
  { ma: "tai-lieu", ten: "Tài liệu", goiY: "pdf, docx, pptx, xlsx, md…" },
  { ma: "data", ten: "Data", goiY: "csv, xlsx, json…" },
] as const;

export function FormTaiLen({ dsThuMuc }: { dsThuMuc: string[] }) {
  const router = useRouter();
  const [muc, setMuc] = useState<(typeof MUC)[number]["ma"]>("bao-cao");
  const [tep, setTep] = useState<File[]>([]);
  const [keo, setKeo] = useState(false);
  const [dangGui, setDangGui] = useState(false);
  const [thongBao, setThongBao] = useState<{ ok: boolean; chu: string } | null>(null);
  const oChon = useRef<HTMLInputElement>(null);
  const moTa = useRef<HTMLInputElement>(null);
  const [thuMuc, setThuMuc] = useState("");

  async function gui() {
    if (!tep.length) return;
    setDangGui(true);
    setThongBao(null);
    const f = new FormData();
    f.set("muc", muc);
    f.set("mo-ta", moTa.current?.value ?? "");
    f.set("thu-muc", thuMuc);
    tep.forEach((t) => f.append("tep", t));
    try {
      const r = await fetch("/quan-ly/tai-len", { method: "POST", body: f });
      const kq = (await r.json()) as { daLuu?: number; loi?: string };
      if (!r.ok) throw new Error(kq.loi ?? "Tải lên chưa được, thử lại sau.");
      setThongBao({ ok: true, chu: muc === "kpi" ? "Đã cập nhật bảng KPI." : `Đã lưu ${kq.daLuu} tệp.` });
      setTep([]);
      if (oChon.current) oChon.current.value = "";
      if (moTa.current) moTa.current.value = "";
      router.refresh();
    } catch (e) {
      setThongBao({ ok: false, chu: e instanceof Error ? e.message : "Tải lên chưa được." });
    } finally {
      setDangGui(false);
    }
  }

  return (
    <div className="rounded-3xl bg-nen-phu p-5 sm:p-6">
      <h2 className="text-lg font-bold">Tải tệp lên</h2>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {MUC.map((m) => (
          <button
            key={m.ma}
            type="button"
            onClick={() => {
              setMuc(m.ma);
              setTep([]);
              if (oChon.current) oChon.current.value = "";
            }}
            className={`rounded-2xl border p-3 text-left ${muc === m.ma ? "border-nhan bg-nhan-nhat" : "border-vien bg-nen hover:border-nhan/40"}`}
          >
            <p className={`font-semibold ${muc === m.ma ? "text-nhan" : ""}`}>{m.ten}</p>
            <p className="text-[12px] text-chu-phu">{m.goiY}</p>
          </button>
        ))}
      </div>
      <div
        onClick={() => oChon.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setKeo(true);
        }}
        onDragLeave={() => setKeo(false)}
        onDrop={(e) => {
          e.preventDefault();
          setKeo(false);
          setTep(Array.from(e.dataTransfer.files));
        }}
        className={`mt-3 cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center ${keo ? "border-nhan bg-nhan-nhat" : "border-vien bg-nen"}`}
      >
        <input
          ref={oChon}
          type="file"
          multiple={muc !== "kpi"}
          accept={muc === "kpi" || muc === "bao-cao" ? ".html,.htm" : undefined}
          className="hidden"
          onChange={(e) => setTep(Array.from(e.target.files ?? []))}
        />
        {tep.length ? (
          <p className="font-semibold break-all">{tep.map((t) => t.name).join(", ")}</p>
        ) : (
          <p className="text-chu-phu">
            Kéo thả tệp vào đây hoặc <span className="font-semibold text-nhan">chọn tệp</span>
          </p>
        )}
        <p className="mt-1 text-[12px] text-chu-phu">Tối đa 50 MB mỗi tệp. Trùng tên với tệp đã có trong mục thì thay bằng bản mới, link chia sẻ giữ nguyên.</p>
      </div>
      {muc !== "kpi" && (
        <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <input
            value={thuMuc}
            onChange={(e) => setThuMuc(e.target.value)}
            list="ds-thu-muc"
            placeholder="Thư mục, ví dụ: Backtest (không bắt buộc)"
            className="w-full rounded-xl border border-vien bg-nen px-4 py-2.5 outline-none focus:border-nhan"
          />
          <datalist id="ds-thu-muc">
            {dsThuMuc.map((x) => (
              <option key={x} value={x} />
            ))}
          </datalist>
          <input ref={moTa} placeholder="Mô tả ngắn (không bắt buộc)" className="w-full rounded-xl border border-vien bg-nen px-4 py-2.5 outline-none focus:border-nhan" />
        </div>
      )}
      {muc !== "kpi" && dsThuMuc.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5 text-[12px]">
          <span className="py-1 text-chu-phu">Thư mục đang có:</span>
          {dsThuMuc.map((x) => (
            <button key={x} type="button" onClick={() => setThuMuc(x)} className={`rounded-full px-2.5 py-1 font-semibold ${thuMuc === x ? "bg-nhan text-white" : "bg-nen text-chu-phu hover:text-nhan"}`}>
              {x}
            </button>
          ))}
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={gui}
          disabled={!tep.length || dangGui}
          className="rounded-full bg-nhan px-6 py-2.5 font-semibold text-white hover:bg-nhan-dam disabled:opacity-50"
        >
          {dangGui ? "Đang tải lên…" : "Lưu vào kho"}
        </button>
        {thongBao && <p className={`text-[14px] font-medium ${thongBao.ok ? "text-emerald-700" : "text-nhan"}`}>{thongBao.chu}</p>}
      </div>
    </div>
  );
}
