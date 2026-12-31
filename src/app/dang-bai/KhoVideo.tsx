"use client";
import { useState } from "react";
import { dungLuong } from "@/lib/dinh-dang";
import { daDangHet, gonNgay, laAnh, laTieng, laVideo, ngayCua, type KhoDang, type TepDang } from "@/lib/dang-bai-chung";
import { ChonKenh, FormSua, NUT_PHU, O, O_NHAP, TRONG, goi, type LamViec } from "./chung";
import { TaiTep } from "./TaiTep";
import { hoiXacNhan } from "@/lib/bao";

const giay = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
type Loai = "" | "video" | "anh" | "tieng";
type Dung = "" | "chua" | "dang" | "xong";

export function KhoVideo({ kho, locKenh, duocSua, lam, xong }: { kho: KhoDang; locKenh: string; duocSua: boolean; lam: LamViec; xong: () => void }) {
  const [tim, setTim] = useState("");
  const [loai, setLoai] = useState<Loai>("");
  const [dung, setDung] = useState<Dung>("");
  const [sua, setSua] = useState<TepDang | null>(null);
  const [hien, setHien] = useState(24);
  const baiCua = (t: TepDang) => kho.bai.filter((b) => b.video === t.id || b.bia === t.id);
  const ttDung = (t: TepDang): Dung => {
    const b = baiCua(t);
    return !b.length ? "chua" : b.every(daDangHet) ? "xong" : "dang";
  };
  const cuaKenh = kho.tep.filter((t) => !t.mau && (!locKenh || t.kenh === locKenh));
  const ds = cuaKenh.filter(
    (t) => t.ten.toLocaleLowerCase("vi").includes(tim.trim().toLocaleLowerCase("vi")) && (!loai || { video: laVideo, anh: laAnh, tieng: laTieng }[loai](t)) && (!dung || ttDung(t) === dung),
  );
  const daXong = cuaKenh.filter((t) => ttDung(t) === "xong");
  const tong = (x: TepDang[]) => dungLuong(x.reduce((s, t) => s + t.kichThuoc, 0));
  const oLoc = "h-10 rounded-full bg-lop px-4 text-[14px] font-semibold text-chu-phu";
  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2">
        <input type="search" aria-label="Tìm tệp" value={tim} onChange={(e) => setTim(e.target.value)} placeholder="Tìm theo tên tệp…" className="h-10 min-w-0 flex-1 basis-44 rounded-full bg-lop px-4 outline-none focus:bg-white" />
        <select aria-label="Lọc theo loại" value={loai} onChange={(e) => setLoai(e.target.value as Loai)} className={oLoc}>
          <option value="">Mọi loại</option>
          <option value="video">Video</option>
          <option value="anh">Ảnh</option>
          <option value="tieng">Giọng đọc</option>
        </select>
        <select aria-label="Lọc theo tình trạng dùng" value={dung} onChange={(e) => setDung(e.target.value as Dung)} className={oLoc}>
          <option value="">Đã và chưa dùng</option>
          <option value="chua">Chưa vào bài nào</option>
          <option value="dang">Trong bài chưa đăng xong</option>
          <option value="xong">Đã đăng xong</option>
        </select>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {duocSua && <TaiTep kenh={locKenh} loai="tat-ca" nhan="Tải tệp lên" nhieu xong={xong} />}
        {ds.length > 0 && (
          <p className="text-[14px] text-chu-phu">
            {ds.length} tệp, {tong(ds)}
          </p>
        )}
        {duocSua && daXong.length > 0 && (
          <button
            type="button"
            onClick={async () => (await hoiXacNhan({ tieuDe: `Xoá ${daXong.length} tệp của các bài đã đăng xong (${tong(daXong)})?`, chiTiet: "Bài vẫn còn trong Hub, chỉ tệp bị xoá và không lấy lại được.", nut: `Xoá ${daXong.length} tệp`, nguyHiem: true })) && void lam("xoa-tep", { ds: daXong.map((t) => t.id) }, `Đã dọn ${daXong.length} tệp.`)}
            className={`${NUT_PHU} ml-auto`}
          >
            Dọn tệp đã đăng ({tong(daXong)})
          </button>
        )}
      </div>
      {ds.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {ds.slice(0, hien).map((t) => {
            const url = `/dang-bai/tep/${t.id}`;
            const bai = baiCua(t);
            const y = kho.yTuong.filter((x) => x.tep === t.id).length;
            return (
              <li key={t.id} className="flex flex-col overflow-hidden rounded-xl bg-the">
                <div className={`grid aspect-square place-items-center ${laTieng(t) ? "bg-nhan-nhat p-3" : "bg-black"}`}>
                  {laVideo(t) ? (
                    <video controls preload="metadata" src={`${url}#t=0.5`} className="h-full w-full object-contain" />
                  ) : laTieng(t) ? (
                    <audio controls preload="none" src={url} className="w-full" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={url} alt={t.ten} loading="lazy" className="h-full w-full object-contain" />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-3">
                  <p className="truncate text-[14px] font-semibold" title={t.ten}>
                    {t.ten}
                  </p>
                  <p className="so mt-0.5 text-[12px] text-chu-phu">
                    {[t.giay && giay(t.giay), t.rong && t.cao && `${t.rong}×${t.cao}`, dungLuong(t.kichThuoc), gonNgay(ngayCua(t.ngay))].filter(Boolean).join(" · ")}
                  </p>
                  <p className="mt-1 text-[12px] text-chu-phu">
                    {[kho.kenh.find((k) => k.id === t.kenh)?.ten ?? "Chưa gán kênh", bai.length > 0 && `${bai.length} bài`, y > 0 && `${y} ý tưởng`].filter(Boolean).join(" · ")}
                  </p>
                  <p className="mt-auto flex gap-4 pt-2 text-[13px] font-semibold">
                    <a href={`${url}?tai`} className="text-nhan hover:underline">
                      Tải về
                    </a>
                    {duocSua && (
                      <button type="button" onClick={() => setSua(t)} className="text-nhan hover:underline">
                        Sửa
                      </button>
                    )}
                    {duocSua && ttDung(t) !== "dang" && (
                      <button type="button" onClick={async () => (await hoiXacNhan({ tieuDe: `Xoá "${t.ten}" khỏi kho?`, chiTiet: "Không lấy lại được.", nut: "Xoá tệp", nguyHiem: true })) && void lam("xoa-tep", { ds: [t.id] }, "Đã xoá tệp.")} className="text-[#c02f2f] hover:underline">
                        Xoá
                      </button>
                    )}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={TRONG}>{cuaKenh.length ? "Không có tệp nào khớp bộ lọc." : `Chưa có tệp nào${locKenh ? " của kênh này" : ""}.`}</p>
      )}
      {ds.length > hien && (
        <button type="button" onClick={() => setHien(hien + 48)} className={`${NUT_PHU} mx-auto mt-4 flex`}>
          Xem thêm {ds.length - hien} tệp
        </button>
      )}
      {duocSua && (
        <label className="mt-6 flex flex-wrap items-center gap-2 text-[14px] text-chu-phu">
          Tự xoá video và ảnh bìa của bài đã đăng xong
          <select
            value={kho.tuDon ?? ""}
            onChange={async (e) => {
              const n = e.target.value ? Number(e.target.value) : null;
              if (n == null || (await hoiXacNhan({ tieuDe: `Tự xoá tệp sau ${n} ngày?`, chiTiet: `Từ giờ Hub sẽ tự xoá tệp của các bài đã đăng xong quá ${n} ngày, kể cả tệp đang có. Tệp đã xoá không lấy lại được.`, nut: "Bật tự xoá", nguyHiem: true }))) void lam("tu-don", { ngay: n }, n ? `Đã bật tự dọn sau ${n} ngày.` : "Đã tắt tự dọn.");
            }}
            className="h-9 rounded-full bg-lop px-3 font-semibold"
          >
            <option value="">Không tự xoá</option>
            {[7, 14, 30, 60].map((n) => (
              <option key={n} value={n}>
                sau {n} ngày
              </option>
            ))}
          </select>
        </label>
      )}
      {sua && (
        <FormSua
          ten="Sửa tệp"
          dong={() => setSua(null)}
          luu={async () => {
            await goi("sua-tep", sua);
            xong();
          }}
        >
          <O nhan="Tên tệp">
            <input required maxLength={190} value={sua.ten} onChange={(e) => setSua({ ...sua, ten: e.target.value })} className={O_NHAP} />
          </O>
          <O nhan="Kênh">
            <ChonKenh kho={kho} chon={sua.kenh} doi={(kenh) => setSua({ ...sua, kenh })} />
          </O>
        </FormSua>
      )}
    </>
  );
}
