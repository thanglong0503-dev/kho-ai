"use client";
import { useState } from "react";
import { DS_NEN, TEN_THU, type Kenh, type KhoDang } from "@/lib/dang-bai-chung";
import { CuaSo, DauNen, NUT_CHINH, NUT_PHU, NUT_XOA, O_NHAP, goi, type LamViec } from "./chung";
import { hoiXacNhan } from "@/lib/bao";

const THU = [1, 2, 3, 4, 5, 6, 0];
const MAU = ["#043b72", "#cb6015", "#1b7f5a", "#2f6ea8", "#8a5a00", "#7a2e2e", "#48535b", "#0f7c86"];
type KenhSoan = Omit<Kenh, "id"> & { id?: string };

export function KenhDang({ kho, duocSua, lam, xong }: { kho: KhoDang; duocSua: boolean; lam: LamViec; xong: () => void }) {
  const [sua, setSua] = useState<KenhSoan | null>(null);
  return (
    <>
      {duocSua && (
        <button type="button" onClick={() => setSua({ ten: "", mau: MAU[kho.kenh.length % MAU.length], moTa: "", khungGio: [], giong: null, giongVan: "", chanBai: "" })} className={`${NUT_PHU} mb-4`}>
          Thêm kênh
        </button>
      )}
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {kho.kenh.map((k) => (
          <li key={k.id} className="flex flex-col rounded-xl bg-the p-5">
            <p className="flex items-center gap-2.5 text-[17px] font-bold">
              <span className="h-4 w-4 shrink-0 rounded-full" style={{ background: k.mau }} />
              {k.ten}
            </p>
            {k.moTa && <p className="mt-1 text-[14px] text-chu-phu">{k.moTa}</p>}
            <p className="mt-3 text-[13px] text-chu-phu">
              {k.khungGio.length ? k.khungGio.map((x) => `${x.gio} ${THU.filter((n) => x.thu.includes(n)).map((n) => TEN_THU[n]).join(", ")}`).join(" · ") : "Chưa đặt khung giờ cố định"}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
              {DS_NEN.flatMap((n) => kho.taiKhoan.filter((t) => t.kenh === k.id && t.nen === n)).map((t) => (
                <DauNen key={t.id} nen={t.nen} />
              ))}
              {!kho.taiKhoan.some((t) => t.kenh === k.id) && <span className="text-chu-phu">Chưa gán tài khoản</span>}
              <span className="text-chu-phu">Giọng: {kho.giong.find((g) => g.id === k.giong)?.ten ?? "chưa chọn"}</span>
            </div>
            <div className="mt-auto flex items-center justify-between pt-4 text-[13px] text-chu-phu">
              {kho.bai.filter((b) => b.kenh === k.id).length} bài
              {duocSua && (
                <span className="flex gap-4">
                  <button type="button" onClick={() => setSua({ ...k, id: undefined, ten: "", mau: MAU[kho.kenh.length % MAU.length] })} className="font-semibold text-nhan hover:underline">
                    Nhân bản
                  </button>
                <button type="button" onClick={() => setSua(k)} className="font-semibold text-nhan hover:underline">
                  Sửa kênh
                </button>
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
      {sua && <SuaKenh goc={sua} kho={kho} dong={() => setSua(null)} coBai={kho.bai.some((b) => b.kenh === sua.id)} lam={lam} xong={xong} />}
    </>
  );
}

function SuaKenh({ goc, kho, dong, coBai, lam, xong }: { goc: KenhSoan; kho: KhoDang; dong: () => void; coBai: boolean; lam: LamViec; xong: () => void }) {
  const [k, setK] = useState(goc);
  const [ban, setBan] = useState(false);
  const [loi, setLoi] = useState("");
  const nhan = "mb-1.5 block text-[13px] font-semibold text-chu-phu";
  const doiKhung = (i: number, x: Partial<Kenh["khungGio"][number]>) => setK({ ...k, khungGio: k.khungGio.map((g, j) => (j === i ? { ...g, ...x } : g)) });
  return (
    <CuaSo ten={goc.id ? "Sửa kênh" : "Thêm kênh"} dong={dong} rong="max-w-xl">
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBan(true);
          setLoi("");
          try {
            await goi("luu-kenh", k);
            xong();
            dong();
          } catch (x) {
            setLoi(x instanceof Error ? x.message : "Chưa lưu được.");
            setBan(false);
          }
        }}
      >
        <label className="block">
          <span className={nhan}>Tên kênh</span>
          <input required maxLength={60} value={k.ten} onChange={(e) => setK({ ...k, ten: e.target.value })} className={O_NHAP} />
        </label>
        <label className="block">
          <span className={nhan}>Mô tả ngắn</span>
          <input maxLength={200} value={k.moTa} onChange={(e) => setK({ ...k, moTa: e.target.value })} className={O_NHAP} />
        </label>
        <fieldset>
          <legend className={nhan}>Màu trên lịch</legend>
          <div className="flex flex-wrap gap-2">
            {MAU.map((m, i) => (
              <button key={m} type="button" aria-label={`Màu ${i + 1}`} aria-pressed={k.mau === m} onClick={() => setK({ ...k, mau: m })} style={{ background: m }} className={`h-8 w-8 rounded-full ${k.mau === m ? "ring-2 ring-nhan ring-offset-2" : ""}`} />
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className={nhan}>Khung giờ đăng cố định (giờ Việt Nam)</legend>
          <div className="space-y-3">
            {k.khungGio.map((g, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2">
                <input type="time" required aria-label="Giờ đăng" value={g.gio} onChange={(e) => doiKhung(i, { gio: e.target.value })} className={`${O_NHAP} w-32`} />
                {THU.map((n) => (
                  <button key={n} type="button" aria-pressed={g.thu.includes(n)} onClick={() => doiKhung(i, { thu: g.thu.includes(n) ? g.thu.filter((x) => x !== n) : [...g.thu, n] })} className={`h-9 w-9 rounded-full text-[12px] font-semibold ${g.thu.includes(n) ? "bg-nhan text-white" : "bg-lop text-chu-phu"}`}>
                    {TEN_THU[n]}
                  </button>
                ))}
                <button type="button" onClick={() => setK({ ...k, khungGio: k.khungGio.filter((_, j) => j !== i) })} className="px-2 text-[13px] font-semibold text-[#c02f2f]">
                  Bỏ
                </button>
              </div>
            ))}
            <button type="button" onClick={() => setK({ ...k, khungGio: [...k.khungGio, { thu: [1, 2, 3, 4, 5], gio: "09:00" }] })} className="text-[14px] font-semibold text-nhan hover:underline">
              Thêm khung giờ
            </button>
          </div>
        </fieldset>
        <label className="block">
          <span className={nhan}>Giọng đọc mặc định</span>
          <select value={k.giong ?? ""} onChange={(e) => setK({ ...k, giong: e.target.value || null })} className={O_NHAP}>
            <option value="">Chưa chọn (thêm giọng ở phần Giọng)</option>
            {kho.giong.map((g) => (
              <option key={g.id} value={g.id}>
                {g.ten}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={nhan}>Giọng văn của kênh</span>
          <textarea rows={4} maxLength={3000} value={k.giongVan} onChange={(e) => setK({ ...k, giongVan: e.target.value })} placeholder="Xưng hô, độ dài câu, từ nên dùng, từ cần tránh…" className={`${O_NHAP} resize-y`} />
        </label>
        <label className="block">
          <span className={nhan}>Phần cuối bài (hashtag, miễn trừ trách nhiệm)</span>
          <textarea rows={3} maxLength={1500} value={k.chanBai} onChange={(e) => setK({ ...k, chanBai: e.target.value })} placeholder="Bấm một nút là chèn vào nội dung khi soạn bài" className={`${O_NHAP} resize-y`} />
        </label>
        {loi && (
          <p role="alert" className="rounded-lg bg-[#fbeaea] px-4 py-2.5 text-[14px] text-[#a52727]">
            {loi}
          </p>
        )}
        <div className="flex gap-2">
          {goc.id && !coBai && (
            <button
              type="button"
              disabled={ban}
              onClick={async () => {
                if ((await hoiXacNhan({ tieuDe: `Xoá kênh "${goc.ten}" khỏi Hub?`, nut: "Xoá kênh", nguyHiem: true })) && (await lam("xoa-kenh", { id: goc.id }, "Đã xoá kênh."))) dong();
              }}
              className={NUT_XOA}
            >
              Xoá kênh
            </button>
          )}
          <button type="submit" disabled={ban} className={`${NUT_CHINH} ml-auto`}>
            Lưu kênh
          </button>
        </div>
      </form>
    </CuaSo>
  );
}
