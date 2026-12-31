"use client";
import { useState } from "react";
import { NEN, chuDich, denGio, gioDich, ngayGioGon, type Bai, type Dich, type KhoDang } from "@/lib/dang-bai-chung";
import { cauNang } from "@/lib/dang-bai-soat";
import { DauNen, NUT_CHINH, NUT_PHU, NutChep, O_NHAP, type LamViec } from "./chung";
import { hoiXacNhan } from "@/lib/bao";

type Props = { dung: boolean; kho: KhoDang; bai: Bai[]; bay: number; duocSua: boolean; mo: (b: Bai) => void; lam: LamViec; loat: (viec: "duyet", ds: Bai[]) => Promise<void> };

export function CanLam({ dung, kho, bai, bay, duocSua, mo, lam, loat }: Props) {
  const [chon, setChon] = useState<Set<string>>(new Set());
  const [ban, setBan] = useState(false);
  const den = bai.flatMap((b) => b.dich.filter((d) => denGio(b, d, bay)).map((d) => ({ b, d }))).sort((x, y) => gioDich(x.b, x.d)! - gioDich(y.b, y.d)!);
  const cho = bai.filter((b) => b.trangThai === "cho-duyet").sort((a, b) => (a.lich ?? 0) - (b.lich ?? 0));
  // Khoá theo cả phiên bản: bài bị sửa sau khi tích thì tự bỏ tích, phải xem lại
  const khoa = (b: Bai) => `${b.id}/${b.v}`;
  // Bài có câu cần đọc kỹ thì phải mở ra duyệt từng bài
  const nang = new Map(cho.map((b) => [b.id, cauNang(b).length]));
  const chonDuoc = cho.filter((b) => !nang.get(b.id));
  const daChon = cho.filter((b) => chon.has(khoa(b)));
  const tenKenh = (b: Bai) => kho.kenh.find((k) => k.id === b.kenh)?.ten;
  const trong = "rounded-xl border border-dashed border-vien-ro p-6 text-center text-[14px] text-chu-phu";
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <section>
        <h2 className="mb-3 text-lg font-bold">Tới giờ đăng ({dung ? 0 : den.length})</h2>
        {dung ? (
          <p className={trong}>Đang dừng khẩn cấp. {den.length > 0 && `${den.length} lượt đăng đã qua giờ được giữ lại.`}</p>
        ) : den.length ? (
          <ul className="space-y-3">
            {den.map(({ b, d }) => (
              <TheDang key={`${b.id}/${d.nen}`} b={b} d={d} kho={kho} kenh={tenKenh(b)} duocSua={duocSua} lam={lam} />
            ))}
          </ul>
        ) : (
          <p className={trong}>Chưa có bài nào tới giờ.</p>
        )}
      </section>
      <section>
        <div className="mb-3 flex min-h-10 flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Chờ duyệt ({cho.length})</h2>
          {duocSua && cho.length > 1 && chonDuoc.length > 0 && (
            <span className="flex items-center gap-3">
              <button type="button" onClick={() => setChon(new Set(daChon.length === chonDuoc.length ? [] : chonDuoc.map(khoa)))} className="text-[14px] font-semibold text-nhan hover:underline">
                {daChon.length === chonDuoc.length ? "Bỏ chọn" : "Chọn hết"}
              </button>
              {daChon.length > 0 && (
                <button
                  type="button"
                  disabled={ban}
                  onClick={async () => {
                    if (!(await hoiXacNhan({ tieuDe: `Duyệt ${daChon.length} bài đã chọn?`, chiTiet: "Chỉ duyệt khi bạn đã xem từng bài.", nut: `Duyệt ${daChon.length} bài` }))) return;
                    setBan(true);
                    await loat("duyet", daChon);
                    setBan(false);
                  }}
                  className={NUT_CHINH}
                >
                  Duyệt {daChon.length} bài
                </button>
              )}
            </span>
          )}
        </div>
        {cho.length ? (
          <ul className="ds-ios rounded-xl bg-the">
            {cho.map((b) => (
              <li key={b.id} className="px-4 py-3">
                <div className="flex flex-wrap items-center gap-3">
                {duocSua && cho.length > 1 && (
                  <input
                    type="checkbox"
                    disabled={!!nang.get(b.id)}
                    aria-label={`Chọn ${b.tieuDe}`}
                    checked={chon.has(khoa(b))}
                    onChange={(e) => {
                      const s = new Set(chon);
                      if (e.target.checked) s.add(khoa(b));
                      else s.delete(khoa(b));
                      setChon(s);
                    }}
                    className="h-5 w-5 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1 basis-48">
                  <p className="font-semibold">{b.tieuDe}</p>
                  <p className="text-[13px] text-chu-phu">
                    {tenKenh(b)}
                    {b.lich != null && ` · ${ngayGioGon(b.lich)}`}
                    {b.lich != null && b.lich <= bay && <strong className="text-cam-dam"> · đã quá giờ</strong>}
                  </p>
                  {!!nang.get(b.id) && <p className="text-[13px] font-semibold text-[#a52727]">Có {nang.get(b.id)} câu cần đọc kỹ</p>}
                  <span className="mt-1.5 flex gap-1">
                    {b.dich.map((x) => (
                      <DauNen key={x.nen} nen={x.nen} />
                    ))}
                  </span>
                </div>
                <button type="button" onClick={() => mo(b)} className={NUT_CHINH}>
                  Xem và duyệt
                </button>
                </div>
                <details className="mt-2 text-[13px]">
                  <summary className="cursor-pointer font-semibold text-chu-phu">Xem nhanh</summary>
                  <div className="mt-2 grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
                    {b.video && <video controls preload="none" src={`/dang-bai/tep/${b.video}`} className="aspect-[9/16] w-32 rounded-lg bg-black" />}
                    <div className="max-h-56 space-y-2 overflow-y-auto">
                      <p className="whitespace-pre-wrap">{b.noiDung}</p>
                      {b.dich.map((x) => x.noiDung != null && (
                        <p key={x.nen} className="whitespace-pre-wrap">
                          <strong>{NEN[x.nen].ten}:</strong> {x.noiDung}
                        </p>
                      ))}
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        ) : (
          <p className={trong}>Không có bài nào chờ duyệt.</p>
        )}
      </section>
    </div>
  );
}

function TheDang({ b, d, kho, kenh, duocSua, lam }: { b: Bai; d: Dich; kho: KhoDang; kenh?: string; duocSua: boolean; lam: LamViec }) {
  const [link, setLink] = useState("");
  const [ban, setBan] = useState(false);
  const n = NEN[d.nen];
  const tk = kho.taiKhoan.find((t) => t.kenh === b.kenh && t.nen === d.nen);
  const lo = kho.thanhVien.find((x) => x.id === tk?.phuTrach);
  const video = kho.tep.find((t) => t.id === b.video);
  const bia = kho.tep.find((t) => t.id === b.bia);
  return (
    <li className="rounded-xl bg-the p-4">
      <p className="text-[13px] font-semibold text-cam-dam">
        {n.ten} · {ngayGioGon(gioDich(b, d)!)}
      </p>
      <p className="mt-0.5 font-bold">{b.tieuDe}</p>
      <p className="text-[13px] text-chu-phu">{[kenh, tk && `đăng vào ${tk.ten}`, lo && `${lo.ten} phụ trách`].filter(Boolean).join(" · ")}</p>
      {tk?.tamDung && <p className="mt-1 text-[13px] font-semibold text-[#a52727]">Tài khoản này đang tạm dừng, kiểm tra trước khi đăng.</p>}
      <p className="mt-2 max-h-28 overflow-y-auto rounded-lg bg-nen-phu p-3 text-[13px] whitespace-pre-wrap">{chuDich(b, d)}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {video && (
          <a href={`/dang-bai/tep/${video.id}?tai`} className={NUT_PHU}>
            Tải video
          </a>
        )}
        {bia && (
          <a href={`/dang-bai/tep/${bia.id}?tai`} className={NUT_PHU}>
            Tải ảnh bìa
          </a>
        )}
        {d.nen === "youtube" && <NutChep chu={b.tieuDe} nhan="Chép tiêu đề" />}
        <NutChep chu={chuDich(b, d)} nhan="Chép nội dung" />
        <a href={(d.nen === "instagram" && tk?.link) || n.mo} target="_blank" rel="noopener noreferrer" className={NUT_PHU}>
          Mở {n.ten.split(" ")[0]}
        </a>
      </div>
      {duocSua && (
        <form
          className="mt-3 flex flex-wrap gap-2 border-t border-vien pt-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setBan(true);
            await lam("da-dang", { id: b.id, v: b.v, nen: d.nen, xong: true, link }, `Đã ghi nhận "${b.tieuDe}" đăng trên ${n.ten}.`);
            setBan(false);
          }}
        >
          <input type="url" aria-label="Link bài đã đăng" value={link} onChange={(e) => setLink(e.target.value)} placeholder="Dán link bài đã đăng (nếu có)" className={`${O_NHAP} min-w-0 flex-1 basis-52`} />
          <button type="submit" disabled={ban} className={NUT_CHINH}>
            Đã đăng xong
          </button>
        </form>
      )}
    </li>
  );
}
