"use client";
import { useState } from "react";
import { dungLuong } from "@/lib/dinh-dang";
import { LOAI_MAU, laTieng, laVideo, type KhoDang, type LoaiMau, type TepDang } from "@/lib/dang-bai-chung";
import { ChonKenh, FormSua, O, O_NHAP, TRONG, goi, type LamViec } from "./chung";
import { TaiTep } from "./TaiTep";
import { hoiXacNhan } from "@/lib/bao";

const DS_LOAI = Object.entries(LOAI_MAU) as [LoaiMau, string][];

// Tệp dùng chung nhiều lần. Đang lọc một kênh thì hiện cả mẫu của kênh đó lẫn mẫu dùng chung.
export function KhoMau({ kho, locKenh, duocSua, lam, xong }: { kho: KhoDang; locKenh: string; duocSua: boolean; lam: LamViec; xong: () => void }) {
  const [loai, setLoai] = useState<LoaiMau | "">("");
  const [tim, setTim] = useState("");
  const [sua, setSua] = useState<TepDang | null>(null);
  const [taiLoai, setTaiLoai] = useState<LoaiMau>("intro");
  const cuaKenh = kho.tep.filter((t) => t.mau && (!locKenh || !t.kenh || t.kenh === locKenh));
  const chu = tim.trim().toLocaleLowerCase("vi");
  const ds = cuaKenh.filter((t) => (!loai || t.mau === loai) && `${t.ten} ${t.ghiChu ?? ""}`.toLocaleLowerCase("vi").includes(chu));
  const chonLoai = (l: LoaiMau | "") => {
    setLoai(l);
    if (l) setTaiLoai(l);
  };
  return (
    <>
      <p className="mb-3 text-[14px] text-chu-phu">Intro, outro, ảnh bìa và video mẫu để cả nhóm tải về dùng chung. Tệp ở đây không bị dọn tự động.</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {([["", "Tất cả"], ...DS_LOAI] as [LoaiMau | "", string][]).map(([ma, ten]) => {
          const n = ma ? cuaKenh.filter((t) => t.mau === ma).length : cuaKenh.length;
          return (
            <button key={ma} type="button" aria-pressed={loai === ma} onClick={() => chonLoai(ma)} className={`h-9 rounded-full px-4 text-[14px] font-semibold ${loai === ma ? "bg-nhan text-white" : "bg-lop text-chu-phu hover:bg-lop-dam"}`}>
              {ten} {n > 0 && <span className="so font-medium opacity-70">{n}</span>}
            </button>
          );
        })}
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input type="search" aria-label="Tìm mẫu" value={tim} onChange={(e) => setTim(e.target.value)} placeholder="Tìm theo tên hoặc ghi chú…" className="h-10 min-w-0 flex-1 basis-44 rounded-full bg-lop px-4 outline-none focus:bg-white" />
        {duocSua && (
          <>
            <select aria-label="Loại mẫu tải lên" value={taiLoai} onChange={(e) => setTaiLoai(e.target.value as LoaiMau)} className="h-10 rounded-full bg-lop px-4 text-[14px] font-semibold text-chu-phu">
              {DS_LOAI.map(([ma, ten]) => (
                <option key={ma} value={ma}>
                  {ten}
                </option>
              ))}
            </select>
            <TaiTep kenh={locKenh} mau={taiLoai} loai="tat-ca" nhan={`Tải lên ${LOAI_MAU[taiLoai].toLocaleLowerCase("vi")}`} nhieu xong={xong} />
          </>
        )}
      </div>
      {ds.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {ds.map((t) => {
            const url = `/dang-bai/tep/${t.id}`;
            return (
              <li key={t.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl bg-the">
                <div className={`grid aspect-square place-items-center ${laVideo(t) ? "bg-black" : "bg-nhan-nhat"} ${laTieng(t) ? "p-3" : ""}`}>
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
                  <p className="text-[12px] font-semibold text-cam-dam">{LOAI_MAU[t.mau!]}</p>
                  <p className="truncate text-[14px] font-semibold" title={t.ten}>
                    {t.ten}
                  </p>
                  <p className="so mt-0.5 text-[12px] text-chu-phu">
                    {[t.giay && `${t.giay} giây`, t.rong && t.cao && `${t.rong}×${t.cao}`, dungLuong(t.kichThuoc)].filter(Boolean).join(" · ")}
                  </p>
                  <p className="mt-1 text-[12px] text-chu-phu">{kho.kenh.find((k) => k.id === t.kenh)?.ten ?? "Dùng chung mọi kênh"}</p>
                  {t.ghiChu && <p className="mt-1 text-[13px] whitespace-pre-wrap">{t.ghiChu}</p>}
                  <p className="mt-auto flex gap-4 pt-2 text-[13px] font-semibold">
                    <a href={`${url}?tai`} className="text-nhan hover:underline">
                      Tải về
                    </a>
                    {duocSua && (
                      <button type="button" onClick={() => setSua(t)} className="text-nhan hover:underline">
                        Sửa
                      </button>
                    )}
                    {duocSua && (
                      <button type="button" onClick={async () => (await hoiXacNhan({ tieuDe: `Xoá mẫu "${t.ten}"?`, chiTiet: "Cả nhóm sẽ không tải được nữa và không lấy lại được.", nut: "Xoá mẫu", nguyHiem: true })) && void lam("xoa-tep", { ds: [t.id] }, "Đã xoá mẫu.")} className="text-[#c02f2f] hover:underline">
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
        <p className={TRONG}>{cuaKenh.length ? "Không có mẫu nào khớp." : "Chưa có mẫu nào. Chọn loại rồi tải tệp lên."}</p>
      )}
      {sua && (
        <FormSua
          ten="Sửa mẫu"
          dong={() => setSua(null)}
          luu={async () => {
            await goi("sua-tep", sua);
            xong();
          }}
        >
          <O nhan="Tên tệp">
            <input required maxLength={190} value={sua.ten} onChange={(e) => setSua({ ...sua, ten: e.target.value })} className={O_NHAP} />
          </O>
          <O nhan="Loại">
            <select value={sua.mau ?? "khac"} onChange={(e) => setSua({ ...sua, mau: e.target.value as LoaiMau })} className={O_NHAP}>
              {DS_LOAI.map(([ma, ten]) => (
                <option key={ma} value={ma}>
                  {ten}
                </option>
              ))}
            </select>
          </O>
          <O nhan="Kênh (để trống là dùng chung)">
            <ChonKenh kho={kho} chon={sua.kenh} doi={(kenh) => setSua({ ...sua, kenh })} />
          </O>
          <O nhan="Ghi chú">
            <textarea rows={3} maxLength={1000} value={sua.ghiChu ?? ""} onChange={(e) => setSua({ ...sua, ghiChu: e.target.value })} placeholder="Dùng khi nào, bản đang dùng hay bản cũ…" className={`${O_NHAP} resize-y`} />
          </O>
        </FormSua>
      )}
    </>
  );
}
