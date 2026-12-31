"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  DS_NEN, NEN, TIEU_DE_TOI_DA, chuDich, daDangHet, gioCua, khungTrong, dichMoi, laAnh, laVideo, loiBai, nenCua, luuYVideo, ngayCua, ngayGioGon, tinhTrang, tuNgayGio,
  type Bai, type Dich, type KhoDang, type Nen,
} from "@/lib/dang-bai-chung";
import { soatRuiRo, timTrung } from "@/lib/dang-bai-soat";
import { CuaSo, NUT_CHINH, NUT_PHU, NUT_XOA, Nhan, O_NHAP, goi } from "./chung";
import { KetQuaSoat, TrungChuDe } from "./Soat";
import { TaiTep } from "./TaiTep";
import { hoiXacNhan } from "@/lib/bao";

export type BaiSoan = Omit<Bai, "id"> & { id?: string; yTuong?: string };
export const baiTrong = (kho: KhoDang, kenh: string, lich: number | null): BaiSoan => ({
  v: 0, kenh, tieuDe: "", noiDung: "", video: null, bia: null, lich, dich: nenCua(kho, kenh).map(dichMoi), trangThai: "nhap", gopY: null, nhatKy: [], tao: 0, sua: 0,
});
// Ô chọn ngày giờ của trình duyệt tính theo giờ máy; ở đây luôn hiểu là giờ Việt Nam
const raO = (t: number | null) => (t == null ? "" : `${ngayCua(t)}T${gioCua(t)}`);
const tuO = (s: string) => (/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(s) ? tuNgayGio(s.slice(0, 10), s.slice(11, 16)) : null);

type Props = { goc: BaiSoan; kho: KhoDang; bay: number; duocSua: boolean; dong: () => void; xong: (chu: string) => void; nhanBan: (b: BaiSoan) => void };

export function SoanBai({ goc, kho, bay, duocSua, dong, xong, nhanBan }: Props) {
  const router = useRouter();
  const [b, setB] = useState<BaiSoan>(goc);
  const [xem, setXem] = useState<"chung" | Nen>("chung");
  const [ban, setBan] = useState(false);
  const [loi, setLoi] = useState("");
  const [traVe, setTraVe] = useState(false);
  const [gopY, setGopY] = useState("");
  const [daSoat, setDaSoat] = useState(false);
  const doi = (x: Partial<BaiSoan>) => setB((c) => ({ ...c, ...x }));
  const daSua = JSON.stringify(b) !== JSON.stringify(goc);
  const dongHoi = async () => (!daSua || (await hoiXacNhan({ tieuDe: "Đóng và bỏ thay đổi?", chiTiet: "Bài có thay đổi chưa lưu.", nut: "Bỏ thay đổi", nguyHiem: true }))) && dong();

  const daDangMotPhan = goc.dich.some((d) => d.dangLuc);
  const khoa = !duocSua || daDangMotPhan;
  const kenh = kho.kenh.find((k) => k.id === b.kenh);
  const video = kho.tep.find((t) => t.id === b.video);
  const dangXem = b.dich.find((d) => d.nen === xem);
  const chu = dangXem ? chuDich(b, dangXem) : b.noiDung;
  const toiDa = dangXem ? NEN[dangXem.nen].toiDa : null;
  const thieu = loiBai(b);
  const ruiRo = soatRuiRo(b);
  const nang = ruiRo.filter((x) => x.nang);
  const luuY = luuYVideo(video, b.dich.map((d) => d.nen));
  const daQua = b.lich != null && b.lich <= bay && !daDangMotPhan;

  async function chay(viec: string, v: object, chuXong: string) {
    setBan(true);
    setLoi("");
    try {
      await goi(viec, v);
      xong(chuXong);
    } catch (e) {
      setLoi(e instanceof Error ? e.message : "Chưa lưu được.");
      setBan(false);
      router.refresh();
    }
  }
  const luu = (guiDuyet: boolean) => chay("luu-bai", { ...b, guiDuyet }, guiDuyet && goc.trangThai !== "da-duyet" ? "Đã gửi duyệt." : "Đã lưu bài.");
  const doiDich = (nen: Nen, x: Partial<Dich>) => doi({ dich: b.dich.map((d) => (d.nen === nen ? { ...d, ...x } : d)) });
  const batTat = (nen: Nen) => {
    const co = b.dich.some((d) => d.nen === nen);
    doi({ dich: DS_NEN.flatMap((n) => (n === nen ? (co ? [] : [dichMoi(n)]) : b.dich.filter((d) => d.nen === n))) });
    if (co && xem === nen) setXem("chung");
  };
  const chonTep = (la: "video" | "bia") => (
    <select aria-label={la === "video" ? "Video" : "Ảnh bìa"} disabled={khoa} value={b[la] ?? ""} onChange={(e) => doi({ [la]: e.target.value || null })} className={O_NHAP}>
      <option value="">{la === "video" ? "Chọn video trong kho" : "Không dùng ảnh bìa"}</option>
      {b[la] && !kho.tep.some((t) => t.id === b[la]) && <option value={b[la]!}>Tệp đã dọn khỏi kho</option>}
      {kho.tep
        .filter((t) => !t.mau)
        .filter(la === "video" ? laVideo : laAnh)
        .sort((x, y) => Number(y.kenh === b.kenh) - Number(x.kenh === b.kenh) || y.ngay - x.ngay)
        .map((t) => (
          <option key={t.id} value={t.id}>
            {t.ten}
          </option>
        ))}
    </select>
  );
  const nhan = "mb-1.5 block text-[13px] font-semibold text-chu-phu";

  return (
    <CuaSo ten={goc.id ? "Bài đăng" : "Soạn bài mới"} dong={dongHoi} rong="max-w-5xl">
      {goc.id && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-[13px] text-chu-phu">
          <Nhan bai={goc as Bai} bay={bay} />
          {goc.trangThai === "da-duyet" && !daDangMotPhan && duocSua && "Đổi giờ thì giữ nguyên duyệt; đổi nội dung thì phải duyệt lại."}
          {daDangMotPhan && "Bài đã đăng nên không sửa được nữa. Muốn đăng bản khác thì nhân bản."}
        </div>
      )}
      {goc.trangThai === "can-sua" && goc.gopY && (
        <p className="mb-4 rounded-lg bg-[#fbeaea] px-4 py-3 text-[14px] whitespace-pre-wrap text-[#8f2020]">
          <strong>Góp ý cần sửa:</strong> {goc.gopY}
        </p>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,1fr)_260px]">
        <div className="space-y-4">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
            <label>
              <span className={nhan}>Kênh</span>
              <select disabled={khoa} value={b.kenh} onChange={(e) => doi({ kenh: e.target.value, ...(!b.id && b.dich.every((d) => d.noiDung == null && d.t == null) ? { dich: nenCua(kho, e.target.value).map(dichMoi) } : {}) })} className={O_NHAP}>
                {kho.kenh.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.ten}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className={nhan}>Giờ đăng (giờ Việt Nam)</span>
              <input type="datetime-local" disabled={khoa} value={raO(b.lich)} onChange={(e) => doi({ lich: tuO(e.target.value) })} className={O_NHAP} />
            </label>
          </div>
          {!khoa && kenh && (
            <div className="-mt-2 flex flex-wrap items-center gap-2 text-[13px] text-chu-phu">
              {kenh.khungGio.length ? (
                <button
                  type="button"
                  onClick={() => {
                    const t = khungTrong(kenh, kho.bai, bay, b.id);
                    if (t) doi({ lich: t });
                    else setLoi("60 ngày tới không còn khung giờ trống cho kênh này.");
                  }}
                  className="font-semibold text-nhan hover:underline"
                >
                  Lấy khung giờ trống gần nhất
                </button>
              ) : (
                "Kênh chưa đặt khung giờ cố định (đặt ở phần Kênh)."
              )}
              {daQua && <span className="font-semibold text-cam-dam">Giờ này đã qua.</span>}
            </div>
          )}
          <label className="block">
            <span className={`${nhan} flex justify-between`}>
              Tiêu đề
              <span className={`so font-normal ${b.tieuDe.length > TIEU_DE_TOI_DA ? "text-[#c02f2f]" : ""}`}>
                {b.tieuDe.length}/{TIEU_DE_TOI_DA}
              </span>
            </span>
            <input disabled={khoa} value={b.tieuDe} onChange={(e) => doi({ tieuDe: e.target.value })} placeholder="Dùng làm tiêu đề YouTube và tên bài trên lịch" className={O_NHAP} />
          </label>

          {!khoa && <TrungChuDe kho={kho} ds={timTrung(b.tieuDe, kho, bay, { bai: b.id, yTuong: b.yTuong })} />}

          <fieldset>
            <legend className={nhan}>Đăng lên</legend>
            <div className="flex flex-wrap gap-2">
              {DS_NEN.map((n) => {
                const co = b.dich.some((d) => d.nen === n);
                return (
                  <button key={n} type="button" disabled={khoa} aria-pressed={co} onClick={() => batTat(n)} className={`h-9 rounded-full border px-3.5 text-[13px] font-semibold ${co ? "border-nhan bg-nhan-nhat text-nhan" : "border-vien-ro bg-nen text-chu-phu"}`}>
                    {NEN[n].ten}
                  </button>
                );
              })}
            </div>
            {b.dich.map((d) => {
              const t = kho.taiKhoan.find((x) => x.kenh === b.kenh && x.nen === d.nen);
              return t && !t.tamDung ? null : (
                <p key={d.nen} className="mt-1.5 text-[13px] text-cam-dam">
                  {t ? `Tài khoản ${t.ten} đang tạm dừng.` : `Kênh chưa gán tài khoản ${NEN[d.nen].ten.split(" ")[0]}.`}
                </p>
              );
            })}
          </fieldset>

          <div>
            <div role="tablist" aria-label="Nội dung theo nền tảng" className="mb-2 flex gap-4 overflow-x-auto overflow-y-hidden border-b border-vien">
              {(["chung", ...b.dich.map((d) => d.nen)] as const).map((x) => (
                <button key={x} type="button" role="tab" aria-selected={xem === x} onClick={() => setXem(x)} className={`border-b-2 py-2 text-[14px] font-semibold whitespace-nowrap ${xem === x ? "border-nhan text-nhan" : "border-transparent text-chu-phu"}`}>
                  {x === "chung" ? "Nội dung chung" : NEN[x].ten.split(" ")[0]}
                  {x !== "chung" && b.dich.find((d) => d.nen === x)?.noiDung != null && <span title="Có nội dung riêng"> •</span>}
                </button>
              ))}
            </div>
            <textarea
              aria-label={dangXem ? `Nội dung cho ${NEN[dangXem.nen].ten}` : "Nội dung chung"}
              disabled={khoa}
              rows={8}
              value={chu}
              onChange={(e) => (dangXem ? doiDich(dangXem.nen, { noiDung: e.target.value }) : doi({ noiDung: e.target.value }))}
              placeholder="Mô tả, caption, hashtag…"
              className={`${O_NHAP} resize-y`}
            />
            <div className="mt-1 flex flex-wrap justify-between gap-2 text-[13px] text-chu-phu">
              <span>
                {dangXem &&
                  (dangXem.noiDung == null ? (
                    "Đang dùng nội dung chung. Gõ vào đây để viết riêng."
                  ) : (
                    <button type="button" disabled={khoa} onClick={() => doiDich(dangXem.nen, { noiDung: null })} className="font-semibold text-nhan hover:underline">
                      Dùng lại nội dung chung
                    </button>
                  ))}
              </span>
              <span className={`so ${toiDa && chu.length > toiDa ? "font-semibold text-[#c02f2f]" : ""}`}>
                {chu.length.toLocaleString("vi-VN")}
                {toiDa && `/${toiDa.toLocaleString("vi-VN")}`} ký tự
              </span>
            </div>
            {!khoa && kenh?.chanBai && !chu.includes(kenh.chanBai) && (
              <button type="button" onClick={() => {
                const moi = `${chu.trimEnd()}${chu.trim() ? "\n\n" : ""}${kenh.chanBai}`;
                if (dangXem) doiDich(dangXem.nen, { noiDung: moi });
                else doi({ noiDung: moi });
              }} className="mt-1 text-[13px] font-semibold text-nhan hover:underline">
                Chèn phần cuối bài của kênh
              </button>
            )}
            {kenh?.giongVan && (
              <details className="mt-2 rounded-lg bg-nen-phu px-3.5 py-2.5 text-[13px]">
                <summary className="cursor-pointer font-semibold text-chu-phu">Giọng văn của kênh</summary>
                <p className="mt-2 whitespace-pre-wrap">{kenh.giongVan}</p>
              </details>
            )}
            {dangXem && (
              <label className="mt-3 block max-w-xs">
                <span className={nhan}>Giờ riêng cho {NEN[dangXem.nen].ten.split(" ")[0]} (để trống: theo giờ chung)</span>
                <input type="datetime-local" disabled={khoa} value={raO(dangXem.t)} onChange={(e) => doiDich(dangXem.nen, { t: tuO(e.target.value) })} className={O_NHAP} />
              </label>
            )}
          </div>
          {!daDangMotPhan && (b.noiDung.trim() || b.dich.some((d) => d.noiDung)) && <KetQuaSoat ds={ruiRo} />}
        </div>

        <div className="space-y-4">
          <div>
            <span className={nhan}>Video</span>
            {video ? (
              <video key={video.id} controls preload="metadata" src={`/dang-bai/tep/${video.id}#t=0.5`} className="mx-auto mb-2 max-h-96 w-full rounded-lg bg-black object-contain" />
            ) : (
              <div className="mb-2 grid aspect-[9/12] w-full place-items-center rounded-lg bg-nen-phu px-6 text-center text-[13px] text-chu-phu">{b.video ? "Video đã dọn khỏi kho" : "Chưa chọn video"}</div>
            )}
            {chonTep("video")}
            {luuY.map((x) => (
              <p key={x} className="mt-1.5 text-[13px] text-cam-dam">
                {x}
              </p>
            ))}
          </div>
          <div>
            <span className={nhan}>Ảnh bìa</span>
            {chonTep("bia")}
          </div>
          {!khoa && <TaiTep kenh={b.kenh} loai="ca-hai" nhan="Tải tệp mới vào kho" xong={() => router.refresh()} />}
        </div>
      </div>

      {daDangMotPhan && (
        <ul className="mt-5 space-y-2 rounded-lg bg-nen-phu p-4 text-[14px]">
          {goc.dich.map((d) => (
            <li key={d.nen} className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <strong>{NEN[d.nen].ten}</strong>
              {d.dangLuc ? `Đăng lúc ${ngayGioGon(d.dangLuc)}` : `Chưa đăng, hẹn ${ngayGioGon(d.t ?? goc.lich ?? 0)}`}
              {d.link && (
                <a href={d.link} target="_blank" rel="noopener noreferrer" className="font-semibold text-nhan underline">
                  Mở bài
                </a>
              )}
              {d.dangLuc && duocSua && (
                <button type="button" disabled={ban} onClick={() => chay("da-dang", { id: goc.id, v: goc.v, nen: d.nen, xong: false }, `Đã bỏ đánh dấu ${NEN[d.nen].ten}.`)} className="text-[13px] text-chu-phu underline">
                  Đánh dấu nhầm
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {goc.nhatKy.length > 0 && goc.id && (
        <details className="mt-5 text-[13px]">
          <summary className="cursor-pointer font-semibold text-chu-phu">Nhật ký ({goc.nhatKy.length})</summary>
          <ul className="mt-2 space-y-1">
            {goc.nhatKy.toReversed().map((x, i) => (
              <li key={i}>
                <span className="so text-chu-phu">{ngayGioGon(x.luc)}</span> · <strong>{x.ai}</strong> · {x.viec}
              </li>
            ))}
          </ul>
        </details>
      )}

      {duocSua && (
        <div className="sticky bottom-0 -mx-5 mt-6 -mb-5 border-t border-vien bg-the px-5 py-3.5">
          {loi && (
            <p role="alert" className="mb-3 rounded-lg bg-[#fbeaea] px-4 py-2.5 text-[14px] text-[#a52727]">
              {loi}
            </p>
          )}
          {!khoa && thieu.length > 0 && (b.tieuDe || b.noiDung) && <p className="mb-3 text-[13px] text-chu-phu">Cần có trước khi gửi duyệt: {thieu.join(" ")}</p>}
          {traVe && (
            <div className="mb-3 flex flex-wrap gap-2">
              <input aria-label="Góp ý" value={gopY} onChange={(e) => setGopY(e.target.value)} placeholder="Cần sửa gì?" className={`${O_NHAP} min-w-0 flex-1 basis-60`} />
              <button type="button" disabled={ban || !gopY.trim()} onClick={() => chay("duyet", { id: goc.id, v: goc.v, ok: false, gopY }, "Đã trả về kèm góp ý.")} className={NUT_CHINH}>
                Gửi góp ý
              </button>
            </div>
          )}
          {goc.trangThai === "cho-duyet" && !daSua && nang.length > 0 && (
            <label className="mb-3 flex items-start gap-2.5 text-[14px]">
              <input type="checkbox" checked={daSoat} onChange={(e) => setDaSoat(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0" />
              Đã đọc {nang.length} câu cần lưu ý và thấy đăng được. Hub ghi việc này vào nhật ký.
            </label>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {goc.id && (
              <button type="button" disabled={ban} onClick={async () => (await hoiXacNhan({ tieuDe: `Xoá bài "${goc.tieuDe}"?`, chiTiet: `Không lấy lại được.${daDangHet(goc as Bai) ? " Bài trên các nền tảng không bị ảnh hưởng." : ""}`, nut: "Xoá bài", nguyHiem: true })) && void chay("xoa-bai", { id: goc.id, v: goc.v }, "Đã xoá bài.")} className={NUT_XOA}>
                Xoá
              </button>
            )}
            {goc.id && (
              <button type="button" disabled={ban || daSua} onClick={() => nhanBan({ ...goc, v: 0, trangThai: "nhap", gopY: null, nhatKy: [], maNgoai: null, lich: null, dich: goc.dich.map((d) => ({ ...dichMoi(d.nen), noiDung: d.noiDung })) })} className={NUT_PHU}>
                Nhân bản
              </button>
            )}
            <span className="flex-1" />
            {goc.trangThai === "cho-duyet" && !daSua ? (
              <>
                <button type="button" disabled={ban} onClick={() => setTraVe((x) => !x)} className={NUT_PHU}>
                  Trả về
                </button>
                <button type="button" disabled={ban || (nang.length > 0 && !daSoat)} onClick={() => chay("duyet", { id: goc.id, v: goc.v, ok: true, daSoat }, "Đã duyệt bài.")} className={NUT_CHINH}>
                  Duyệt
                </button>
              </>
            ) : (
              !khoa && (
                <>
                  <button type="button" disabled={ban || !b.tieuDe.trim() || (!!goc.id && !daSua)} onClick={() => luu(false)} className={NUT_PHU}>
                    {goc.trangThai === "da-duyet" ? "Lưu thay đổi" : "Lưu nháp"}
                  </button>
                  {(tinhTrang(goc as Bai, 0) !== "da-duyet" || daSua) && (
                    <button type="button" disabled={ban || thieu.length > 0} onClick={() => luu(true)} className={NUT_CHINH}>
                      Gửi duyệt
                    </button>
                  )}
                </>
              )
            )}
          </div>
        </div>
      )}
    </CuaSo>
  );
}

