"use client";
import { useState } from "react";
import { ThanhChon } from "@/components/ThanhChon";
import { DS_NEN, NEN, congNgay, dauTuan, gioDich, gonNgay, ngayCua, ngayGioGon, type Bai, type Dich, type KhoDang, type SoLieu } from "@/lib/dang-bai-chung";
import { DauNen, FormSua, NUT_PHU, O, O_NHAP, TRONG, goi, so } from "./chung";

type Ky = "7" | "30" | "90";
type Dong = { b: Bai; d: Dich };
const MAU = "#2f6ea8";
const TRE = 15 * 60;
const cong = (ds: Dong[], f: (s: SoLieu) => number | null) => ds.reduce((t, x) => t + ((x.d.so && f(x.d.so)) ?? 0), 0);
const tuongTac = (s: SoLieu) => (s.thich ?? 0) + (s.binhLuan ?? 0) + (s.chiaSe ?? 0);

export function SoLieuDang({ kho, bai, bay, duocSua, xong }: { kho: KhoDang; bai: Bai[]; bay: number; duocSua: boolean; xong: () => void }) {
  const [ky, setKy] = useState<Ky>("30");
  const [sua, setSua] = useState<Dong | null>(null);
  const [ban, setBan] = useState(false);
  const [bao, setBao] = useState<{ ok: boolean; chu: string } | null>(null);
  const nay = ngayCua(bay);
  const tu = congNgay(nay, 1 - Number(ky));
  const ds: Dong[] = bai.flatMap((b) => b.dich.filter((d) => d.dangLuc && ngayCua(d.dangLuc) >= tu).map((d) => ({ b, d }))).sort((x, y) => (y.d.so?.xem ?? -1) - (x.d.so?.xem ?? -1) || y.d.dangLuc! - x.d.dangLuc!);
  const coXem = ds.filter((x) => x.d.so?.xem != null);
  const xem = cong(ds, (s) => s.xem);
  const tt = cong(coXem, tuongTac);
  const coHen = ds.filter((x) => gioDich(x.b, x.d) != null);
  const dungGio = coHen.filter((x) => x.d.dangLuc! - gioDich(x.b, x.d)! <= TRE).length;

  // Cột theo ngày; 90 ngày thì gộp theo tuần cho dễ nhìn
  const theoTuan = ky === "90";
  const moc: string[] = [];
  for (let n = theoTuan ? dauTuan(tu) : tu; n <= nay; n = congNgay(n, theoTuan ? 7 : 1)) moc.push(n);
  const cot = moc.map((n) => ({ n, so: ds.filter((x) => { const g = ngayCua(x.d.dangLuc!); return (theoTuan ? dauTuan(g) : g) === n; }).length }));
  const theoKenh = kho.kenh.map((k) => ({ ten: k.ten, so: cong(coXem.filter((x) => x.b.kenh === k.id), (s) => s.xem), n: coXem.filter((x) => x.b.kenh === k.id).length })).filter((x) => x.n);
  const theoNen = DS_NEN.map((n) => ({ ten: NEN[n].ten, so: cong(coXem.filter((x) => x.d.nen === n), (s) => s.xem), n: coXem.filter((x) => x.d.nen === n).length })).filter((x) => x.n);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <ThanhChon<Ky> nhan="Khoảng thời gian" chon={ky} doi={setKy} ds={[{ ma: "7", ten: "7 ngày" }, { ma: "30", ten: "30 ngày" }, { ma: "90", ten: "90 ngày" }]} />
        {duocSua && (
          <button
            type="button"
            disabled={ban}
            onClick={async () => {
              setBan(true);
              setBao(null);
              try {
                const r = (await goi("cap-nhat-youtube", {})).so!;
                setBao({ ok: true, chu: `Đã lấy số YouTube cho ${r.bai} bài và ${r.taiKhoan} tài khoản.${r.thieu ? ` ${r.thieu} video không tìm thấy, có thể đã gỡ hoặc để riêng tư.` : ""}` });
                xong();
              } catch (e) {
                setBao({ ok: false, chu: e instanceof Error ? e.message : "Chưa lấy được số." });
              } finally {
                setBan(false);
              }
            }}
            className={NUT_PHU}
          >
            {ban ? "Đang lấy số…" : "Lấy số YouTube"}
          </button>
        )}
      </div>
      {bao && (
        <p role="status" className={`mb-4 rounded-lg px-4 py-3 text-[14px] ${bao.ok ? "bg-[#e8f5ee] text-[#137a42]" : "bg-[#fbeaea] text-[#a52727]"}`}>
          {bao.chu}
        </p>
      )}
      {ds.length ? (
        <div className="space-y-6">
          <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <OSo ten="Lượt đăng" so={so(ds.length)} phu={`${new Set(ds.map((x) => x.b.id)).size} bài`} />
            <OSo ten="Lượt xem" so={coXem.length ? so(xem) : "–"} phu={`${coXem.length}/${ds.length} lượt đăng đã có số`} />
            <OSo ten="Tương tác trên lượt xem" so={xem ? `${((tt / xem) * 100).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%` : "–"} phu="Thích, bình luận, chia sẻ" />
            <OSo ten="Đăng đúng giờ" so={coHen.length ? `${Math.round((dungGio / coHen.length) * 100)}%` : "–"} phu="Trễ không quá 15 phút" />
          </dl>
          <section className="rounded-xl bg-the p-5">
            <h3 className="font-bold">Số lượt đăng theo {theoTuan ? "tuần" : "ngày"}</h3>
            <Cot ds={cot} theoTuan={theoTuan} />
          </section>
          {coXem.length > 0 && (
            <div className="grid gap-4 xl:grid-cols-2">
              <Thanh ten="Lượt xem theo kênh" ds={theoKenh} />
              <Thanh ten="Lượt xem theo nền tảng" ds={theoNen} />
            </div>
          )}
          <section>
            <h3 className="mb-1 font-bold">Từng lượt đăng</h3>
            <p className="mb-3 text-[13px] text-chu-phu">Số là tổng tích luỹ tới lúc cập nhật. Facebook, Instagram và TikTok nhập tay. Số YouTube quá 30 ngày không làm mới sẽ tự bỏ theo điều khoản của YouTube.</p>
            <div className="overflow-x-auto rounded-xl bg-the">
              <table className="w-full min-w-[640px] text-[14px]">
                <thead>
                  <tr className="border-b border-vien text-left text-[13px] text-chu-phu">
                    <th className="px-4 py-2.5 font-semibold">Bài</th>
                    {["Xem", "Thích", "Bình luận", "Chia sẻ"].map((x) => (
                      <th key={x} className="px-3 py-2.5 text-right font-semibold">
                        {x}
                      </th>
                    ))}
                    <th className="px-4 py-2.5 text-right font-semibold">Cập nhật</th>
                  </tr>
                </thead>
                <tbody>
                  {ds.map((x) => (
                    <tr key={`${x.b.id}/${x.d.nen}`} className="border-b border-vien last:border-0">
                      <td className="max-w-72 px-4 py-2.5">
                        <span className="flex items-center gap-2">
                          <DauNen nen={x.d.nen} />
                          {x.d.link ? (
                            <a href={x.d.link} target="_blank" rel="noopener noreferrer" className="truncate font-semibold hover:underline">
                              {x.b.tieuDe}
                            </a>
                          ) : (
                            <span className="truncate font-semibold">{x.b.tieuDe}</span>
                          )}
                        </span>
                        <span className="text-[12px] text-chu-phu">
                          {kho.kenh.find((k) => k.id === x.b.kenh)?.ten} · {ngayGioGon(x.d.dangLuc!)}
                        </span>
                      </td>
                      {[x.d.so?.xem, x.d.so?.thich, x.d.so?.binhLuan, x.d.so?.chiaSe].map((s, i) => (
                        <td key={i} className="so px-3 py-2.5 text-right">
                          {s == null ? "–" : so(s)}
                        </td>
                      ))}
                      <td className="px-4 py-2.5 text-right text-[13px] whitespace-nowrap text-chu-phu">
                        {x.d.so && `${x.d.so.nguon === "youtube" ? "YouTube" : "Nhập tay"} ${gonNgay(ngayCua(x.d.so.luc))} `}
                        {duocSua && (
                          <button type="button" onClick={() => setSua(x)} aria-label={`Nhập số cho ${x.b.tieuDe} trên ${NEN[x.d.nen].ten}`} className="ml-1 font-semibold text-nhan hover:underline">
                            {x.d.so ? "Sửa" : "Nhập số"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        <p className={TRONG}>Chưa có bài nào được đánh dấu đã đăng trong {ky} ngày qua.</p>
      )}
      {sua && <NhapSo x={sua} dong={() => setSua(null)} xong={xong} />}
    </>
  );
}

const OSo = ({ ten, so, phu }: { ten: string; so: string; phu: string }) => (
  <div className="rounded-xl bg-the p-4">
    <dt className="text-[13px] font-semibold text-chu-phu">{ten}</dt>
    <dd className="mt-1 text-2xl font-bold">{so}</dd>
    <dd className="mt-0.5 text-[12px] text-chu-phu">{phu}</dd>
  </div>
);

// Một chuỗi số nên một màu, không cần chú giải; rê chuột hoặc dùng phím Tab để xem từng cột
function Cot({ ds, theoTuan }: { ds: { n: string; so: number }[]; theoTuan: boolean }) {
  const [tren, setTren] = useState<number | null>(null);
  const cao = Math.max(1, ...ds.map((x) => x.so));
  const ten = (n: string) => (theoTuan ? `Tuần ${gonNgay(n)}` : gonNgay(n));
  const buoc = Math.ceil(ds.length / 7);
  const x = tren == null ? null : ds[tren];
  return (
    <>
      <p className="so h-5 text-[13px] text-chu-phu" aria-live="polite">
        {x ? `${ten(x.n)}: ${x.so} lượt đăng` : `Cao nhất ${cao} lượt`}
      </p>
      <div className="mt-2 flex h-36 items-end gap-0.5 border-b border-vien-ro" onMouseLeave={() => setTren(null)}>
        {ds.map((c, i) => (
          <button key={c.n} type="button" aria-label={`${ten(c.n)}: ${c.so} lượt đăng`} onMouseEnter={() => setTren(i)} onFocus={() => setTren(i)} onBlur={() => setTren(null)} className="flex h-full min-w-0 flex-1 cursor-default items-end justify-center">
            <span className="block w-full max-w-6 rounded-t" style={{ height: `${(c.so / cao) * 100}%`, background: MAU, opacity: tren == null || tren === i ? 1 : 0.55 }} />
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex gap-0.5" aria-hidden>
        {ds.map((c, i) => (
          <span key={c.n} className="so relative h-4 min-w-0 flex-1 text-[11px] text-chu-phu">
            {i % buoc === 0 && <span className={`absolute whitespace-nowrap ${i ? "left-1/2 -translate-x-1/2" : "left-0"}`}>{gonNgay(c.n)}</span>}
          </span>
        ))}
      </div>
    </>
  );
}

function Thanh({ ten, ds }: { ten: string; ds: { ten: string; so: number; n: number }[] }) {
  const cao = Math.max(1, ...ds.map((x) => x.so));
  return (
    <section className="rounded-xl bg-the p-5">
      <h3 className="mb-3 font-bold">{ten}</h3>
      <ul className="space-y-3">
        {ds
          .toSorted((a, b) => b.so - a.so)
          .map((x) => (
            <li key={x.ten} title={`${x.ten}: ${so(x.so)} lượt xem từ ${x.n} lượt đăng`}>
              <p className="mb-1 text-[13px]">{x.ten}</p>
              <div className="flex items-center gap-2">
                <span className="h-4 rounded-r" style={{ width: `${(x.so / cao) * 78}%`, minWidth: 2, background: MAU }} />
                <span className="so text-[13px] font-semibold">{so(x.so)}</span>
              </div>
            </li>
          ))}
      </ul>
    </section>
  );
}

function NhapSo({ x, dong, xong }: { x: Dong; dong: () => void; xong: () => void }) {
  const [s, setS] = useState({ xem: x.d.so?.xem ?? null, thich: x.d.so?.thich ?? null, binhLuan: x.d.so?.binhLuan ?? null, chiaSe: x.d.so?.chiaSe ?? null });
  return (
    <FormSua
      ten={`${NEN[x.d.nen].ten}: nhập số`}
      dong={dong}
      rong="max-w-md"
      luu={async () => {
        await goi("luu-so", { id: x.b.id, nen: x.d.nen, ...s });
        xong();
      }}
    >
      <p className="text-[14px] font-semibold">{x.b.tieuDe}</p>
      <div className="grid grid-cols-2 gap-4">
        {([["xem", "Lượt xem"], ["thich", "Lượt thích"], ["binhLuan", "Bình luận"], ["chiaSe", "Chia sẻ"]] as const).map(([k, ten]) => (
          <O key={k} nhan={ten}>
            <input type="number" min={0} step={1} value={s[k] ?? ""} onChange={(e) => setS({ ...s, [k]: e.target.value === "" ? null : Number(e.target.value) })} className={O_NHAP} />
          </O>
        ))}
      </div>
    </FormSua>
  );
}
