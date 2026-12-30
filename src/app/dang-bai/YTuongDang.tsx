"use client";
import { useState } from "react";
import { DS_COT, TEN_COT, laAnh, laTieng, laVideo, type Cot, type KhoDang, type YTuong } from "@/lib/dang-bai-chung";
import { timTrung } from "@/lib/dang-bai-soat";
import { TrungChuDe } from "./Soat";
import { ChonKenh, ChonNguoi, FormSua, NUT_PHU, O, O_NHAP, goi, type LamViec } from "./chung";

type Soan = Omit<YTuong, "id" | "v" | "bai" | "tao" | "sua"> & Partial<Pick<YTuong, "id" | "v" | "bai">>;
type Props = { kho: KhoDang; bay: number; locKenh: string; duocSua: boolean; lam: LamViec; xong: () => void; moBai: (id: string) => void; soanTu: (y: YTuong) => void };

export function YTuongDang({ kho, bay, locKenh, duocSua, lam, xong, moBai, soanTu }: Props) {
  const [tim, setTim] = useState("");
  const [nguoi, setNguoi] = useState("");
  const [sua, setSua] = useState<Soan | null>(null);
  const [keo, setKeo] = useState<YTuong | null>(null);
  const [tren, setTren] = useState<Cot | null>(null);
  const ds = kho.yTuong
    .filter((y) => (!locKenh || y.kenh === locKenh) && (!nguoi || y.nguoi === nguoi) && `${y.ten} ${y.noiDung}`.toLocaleLowerCase("vi").includes(tim.trim().toLocaleLowerCase("vi")))
    .sort((a, b) => b.sua - a.sua);
  const doiCot = (y: YTuong, cot: Cot) => y.cot !== cot && void lam("doi-cot", { id: y.id, v: y.v, cot }, `Đã chuyển "${y.ten}" sang ${TEN_COT[cot]}.`);
  const them = (cot: Cot) => setSua({ ten: "", noiDung: "", kenh: locKenh || null, cot, tep: null, nguoi: null });
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        <input type="search" aria-label="Tìm ý tưởng" value={tim} onChange={(e) => setTim(e.target.value)} placeholder="Tìm ý tưởng…" className="h-10 min-w-0 flex-1 basis-44 rounded-full bg-lop px-4 outline-none focus:bg-white" />
        {kho.thanhVien.length > 0 && (
          <select aria-label="Lọc theo người làm" value={nguoi} onChange={(e) => setNguoi(e.target.value)} className="h-10 rounded-full bg-lop px-4 text-[14px] font-semibold text-chu-phu">
            <option value="">Mọi người</option>
            {kho.thanhVien.map((x) => (
              <option key={x.id} value={x.id}>
                {x.ten}
              </option>
            ))}
          </select>
        )}
        {duocSua && (
          <button type="button" onClick={() => them("moi")} className={NUT_PHU}>
            Thêm ý tưởng
          </button>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {DS_COT.map((c) => {
          const cot = ds.filter((y) => y.cot === c);
          return (
            <section
              key={c}
              aria-label={TEN_COT[c]}
              onDragOver={(e) => {
                if (!keo) return;
                e.preventDefault();
                setTren(c);
              }}
              onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setTren(null)}
              onDrop={(e) => {
                e.preventDefault();
                if (keo) doiCot(keo, c);
                setKeo(null);
                setTren(null);
              }}
              className={`rounded-xl p-2.5 ${tren === c ? "bg-nhan-nhat" : "bg-nen-noi"}`}
            >
              <h3 className="mb-2 flex items-center justify-between px-1.5 text-[14px] font-bold">
                <span>
                  {TEN_COT[c]} <span className="so font-medium text-chu-phu">{cot.length}</span>
                </span>
                {duocSua && c !== "xong" && (
                  <button type="button" onClick={() => them(c)} aria-label={`Thêm ý tưởng vào ${TEN_COT[c]}`} className="grid h-8 w-8 place-items-center rounded-full text-lg text-nhan hover:bg-lop-dam">
                    +
                  </button>
                )}
              </h3>
              <ul className="min-h-16 space-y-2">
                {cot.map((y) => {
                  const kenh = kho.kenh.find((k) => k.id === y.kenh);
                  const tep = kho.tep.find((t) => t.id === y.tep);
                  return (
                    <li key={y.id} draggable={duocSua} onDragStart={() => setKeo(y)} onDragEnd={() => setKeo(null)} className={`rounded-lg bg-the p-3 ${duocSua ? "cursor-grab" : ""} ${keo?.id === y.id ? "opacity-50" : ""}`}>
                      <button type="button" onClick={() => setSua(y)} className="block w-full text-left">
                        {tep && laAnh(tep) && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={`/dang-bai/tep/${tep.id}`} alt="" loading="lazy" className="mb-2 h-28 w-full rounded-md object-cover" />
                        )}
                        <span className="block text-[15px] font-semibold">{y.ten}</span>
                        {y.noiDung && <span className="mt-1 line-clamp-3 block text-[13px] whitespace-pre-wrap text-chu-phu">{y.noiDung}</span>}
                      </button>
                      <p className="mt-2 text-[12px] text-chu-phu">
                        {[kenh?.ten, kho.thanhVien.find((x) => x.id === y.nguoi)?.ten, tep && !laAnh(tep) && (laVideo(tep) ? "Có video" : "Có tiếng")].filter(Boolean).join(" · ") || "Chưa gán kênh"}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                        {duocSua ? (
                          <select aria-label={`Chuyển cột cho ${y.ten}`} value={y.cot} onChange={(e) => doiCot(y, e.target.value as Cot)} className="h-8 rounded-md bg-lop px-2 text-[12px]">
                            {DS_COT.map((x) => (
                              <option key={x} value={x}>
                                {TEN_COT[x]}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span />
                        )}
                        {y.bai ? (
                          <button type="button" onClick={() => moBai(y.bai!)} className="font-semibold text-nhan hover:underline">
                            Mở bài
                          </button>
                        ) : (
                          duocSua && (
                            <button type="button" onClick={() => soanTu(y)} className="font-semibold text-nhan hover:underline">
                              Soạn thành bài
                            </button>
                          )
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      {sua && (
        <FormSua
          ten={sua.id ? "Ý tưởng" : "Thêm ý tưởng"}
          dong={() => setSua(null)}
          luu={async () => {
            if (!duocSua) return;
            await goi("luu-y-tuong", sua);
            xong();
          }}
          nhanLuu={duocSua ? undefined : "Đóng"}
          xoa={
            sua.id && duocSua
              ? {
                  hoi: `Xoá ý tưởng "${sua.ten}"? Không lấy lại được.`,
                  lam: async () => {
                    await goi("xoa-y-tuong", { id: sua.id, v: sua.v });
                    xong();
                  },
                }
              : undefined
          }
        >
          {sua.cot !== "xong" && !sua.bai && <TrungChuDe kho={kho} ds={timTrung(sua.ten, kho, bay, { yTuong: sua.id })} />}
          <fieldset disabled={!duocSua} className="space-y-4">
            <O nhan="Tên ý tưởng">
              <input required maxLength={200} value={sua.ten} onChange={(e) => setSua({ ...sua, ten: e.target.value })} className={O_NHAP} />
            </O>
            <O nhan="Ghi chú, dàn ý, link tham khảo">
              <textarea rows={7} maxLength={20000} value={sua.noiDung} onChange={(e) => setSua({ ...sua, noiDung: e.target.value })} className={`${O_NHAP} resize-y`} />
            </O>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
              <O nhan="Kênh">
                <ChonKenh kho={kho} chon={sua.kenh} doi={(kenh) => setSua({ ...sua, kenh })} />
              </O>
              <O nhan="Người làm">
                <ChonNguoi kho={kho} chon={sua.nguoi} doi={(x) => setSua({ ...sua, nguoi: x })} />
              </O>
              <O nhan="Cột">
                <select value={sua.cot} onChange={(e) => setSua({ ...sua, cot: e.target.value as Cot })} className={O_NHAP}>
                  {DS_COT.map((x) => (
                    <option key={x} value={x}>
                      {TEN_COT[x]}
                    </option>
                  ))}
                </select>
              </O>
              <O nhan="Tệp kèm (lấy từ Media)">
                <select value={sua.tep ?? ""} onChange={(e) => setSua({ ...sua, tep: e.target.value || null })} className={O_NHAP}>
                  <option value="">Không kèm tệp</option>
                  {kho.tep.filter((t) => !t.mau || t.id === sua.tep).map((t) => (
                    <option key={t.id} value={t.id}>
                      {laTieng(t) ? "Tiếng" : laVideo(t) ? "Video" : "Ảnh"}: {t.ten}
                    </option>
                  ))}
                </select>
              </O>
            </div>
          </fieldset>
        </FormSua>
      )}
    </>
  );
}
