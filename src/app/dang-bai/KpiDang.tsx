"use client";
import { useState } from "react";
import { TEN_THU, gioCua, gonNgay, lichKhung, ngayCua, thuCua, tinhKpi, type Bai, type KhoDang, type TomTat } from "@/lib/dang-bai-chung";
import { FormSua, NUT_PHU, O, O_NHAP, goi, so } from "./chung";

type Props = { kho: KhoDang; tom: TomTat; bay: number; locKenh: string; duocSua: boolean; xong: () => void; mo: (b: Bai) => void; moMoi: (kenh: string, lich: number) => void };
const le = (x: number) => x.toLocaleString("vi-VN", { maximumFractionDigits: 1 });
const namDay = (n: string) => `${gonNgay(n)}/${n.slice(0, 4)}`;

export function KpiDang({ kho, tom, bay, locKenh, duocSua, xong, mo, moMoi }: Props) {
  const [sua, setSua] = useState(false);
  const k = tinhKpi(kho.kpi, kho.kenh, tom, bay);
  const chuaToi = ngayCua(bay) < kho.kpi.tuNgay;
  const lech = k.daDang - k.canToiNay;
  const thieuKhung = k.canMoiTuan - k.khungMoiTuan;
  const phan = Math.min(100, (k.daDang / kho.kpi.mucTieu) * 100);
  const dsKenh = kho.kenh.filter((x) => !locKenh || x.id === locKenh);
  const lich = dsKenh.map((x) => ({ k: x, ngay: lichKhung(x, kho.bai, bay, 14) }));
  const tong = lich.flatMap((x) => x.ngay.flatMap((n) => n.khung));
  const trong = tong.filter((x) => !x.bai).length;
  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-the p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-semibold text-chu-phu">
              Video đã đăng, {namDay(kho.kpi.tuNgay)} tới {namDay(k.den)}
            </p>
            <p className="mt-1 text-3xl font-bold">
              {so(k.daDang)} <span className="text-xl font-semibold text-chu-phu">/ {so(kho.kpi.mucTieu)}</span>
            </p>
          </div>
          {duocSua && (
            <button type="button" onClick={() => setSua(true)} className={NUT_PHU}>
              Đặt chỉ tiêu
            </button>
          )}
        </div>
        <div className="relative mt-4 h-3 rounded-full bg-nen-noi" role="img" aria-label={`Đạt ${le(phan)}%, theo tiến độ cần ${so(k.canToiNay)} video`}>
          <span className="absolute inset-y-0 left-0 rounded-full bg-[#2f6ea8]" style={{ width: `${phan}%` }} />
          {k.canToiNay > 0 && <span className="absolute -inset-y-1 w-0.5 bg-chu" style={{ left: `${Math.min(100, (k.canToiNay / kho.kpi.mucTieu) * 100)}%` }} />}
        </div>
        <p className="mt-2 text-[14px]">
          {chuaToi ? (
            `Chưa tới ngày bắt đầu. Cần đều đặn ${le(k.canMoiTuan)} video mỗi tuần.`
          ) : !k.con ? (
            "Đã hết kỳ."
          ) : (
            <>
              Theo tiến độ, tới hôm nay cần {so(k.canToiNay)} video: <strong className={lech < 0 ? "text-[#a52727]" : "text-[#137a42]"}>{lech < 0 ? `đang chậm ${so(-lech)}` : lech ? `đang nhanh hơn ${so(lech)}` : "đúng tiến độ"}</strong>.
            </>
          )}
        </p>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            ["Cần từ nay tới hết kỳ", `${le(k.canMoiTuan)} video/tuần`, `Còn ${so(k.con)} ngày`],
            ["Nhịp 30 ngày qua", `${le(k.nhipMoiTuan)} video/tuần`, chuaToi || !k.con ? "" : `Giữ nhịp này thì hết kỳ được khoảng ${so(k.duBao)}`],
            ["Khung giờ đã đặt", `${le(k.khungMoiTuan)} khung/tuần`, thieuKhung > 0.05 ? `Thiếu ${Math.ceil(thieuKhung)} khung mỗi tuần để đủ chỉ tiêu` : "Đủ chỗ cho chỉ tiêu"],
          ].map(([ten, s, phu]) => (
            <div key={ten}>
              <dt className="text-[13px] font-semibold text-chu-phu">{ten}</dt>
              <dd className="mt-0.5 text-lg font-bold">{s}</dd>
              <dd className={`text-[13px] ${phu.startsWith("Thiếu") ? "font-semibold text-cam-dam" : "text-chu-phu"}`}>{phu}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h3 className="mb-3 text-lg font-bold">Theo kênh</h3>
        <div className="overflow-x-auto rounded-xl bg-the">
          <table className="w-full min-w-[600px] text-[14px]">
            <thead>
              <tr className="border-b border-vien text-left text-[13px] text-chu-phu">
                <th className="px-4 py-2.5 font-semibold">Kênh</th>
                {["Đã đăng", "Chỉ tiêu", "So tiến độ", "Cần mỗi tuần", "Khung mỗi tuần"].map((x) => (
                  <th key={x} className="px-3 py-2.5 text-right font-semibold">
                    {x}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {k.dong
                .filter((d) => !locKenh || d.k.id === locKenh)
                .map((d) => {
                  const l = d.daDang - d.canToiNay;
                  return (
                    <tr key={d.k.id} className="border-b border-vien last:border-0">
                      <td className="px-4 py-2.5 font-semibold">
                        <span className="mr-2 inline-block h-3 w-3 rounded-full align-middle" style={{ background: d.k.mau }} />
                        {d.k.ten}
                      </td>
                      <td className="so px-3 py-2.5 text-right">{so(d.daDang)}</td>
                      <td className="so px-3 py-2.5 text-right">{so(d.mucTieu)}</td>
                      <td className={`so px-3 py-2.5 text-right font-semibold ${l < 0 ? "text-[#a52727]" : "text-[#137a42]"}`}>{l < 0 ? `Chậm ${so(-l)}` : l ? `Nhanh ${so(l)}` : "Đúng"}</td>
                      <td className="so px-3 py-2.5 text-right">{le(d.canMoiTuan)}</td>
                      <td className={`so px-3 py-2.5 text-right ${d.khungMoiTuan + 0.05 < d.canMoiTuan ? "font-semibold text-cam-dam" : ""}`}>{d.khungMoiTuan}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h3 className="text-lg font-bold">Khung giờ 14 ngày tới</h3>
        <p className="mb-3 text-[14px] text-chu-phu">{tong.length ? `${trong}/${tong.length} khung còn trống. ${duocSua ? "Bấm khung trống để soạn bài đúng giờ đó." : ""}` : "Chưa kênh nào đặt khung giờ. Đặt ở phần Kênh."}</p>
        {tong.length > 0 && (
          <>
            <div className="overflow-x-auto rounded-xl bg-the p-2">
              <table className="w-full min-w-[980px] border-separate border-spacing-1 text-[12px]">
                <thead>
                  <tr>
                    <th className="sticky left-0 bg-the px-2 text-left text-[13px] font-semibold text-chu-phu">Kênh</th>
                    {lich[0].ngay.map((n) => (
                      <th key={n.ngay} className="so font-semibold text-chu-phu">
                        {TEN_THU[thuCua(n.ngay)]}
                        <span className="block font-normal">{gonNgay(n.ngay)}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lich.map((x) => (
                    <tr key={x.k.id}>
                      <th className="sticky left-0 max-w-36 bg-the px-2 text-left text-[13px] font-semibold">{x.k.ten}</th>
                      {x.ngay.map((n) => (
                        <td key={n.ngay} className="space-y-1 align-top">
                          {n.khung.map((s) => {
                            const g = gioCua(s.t);
                            const b = s.bai;
                            if (b) {
                              const roi = b.trangThai === "da-duyet";
                              return (
                                <button key={s.t} type="button" onClick={() => mo(b)} title={b.tieuDe} className={`so block w-full rounded px-1 py-1 font-semibold ${roi ? "bg-nhan-nhat text-nhan" : "bg-cam-nen text-cam-dam"}`}>
                                  {g}
                                </button>
                              );
                            }
                            return (
                              <button key={s.t} type="button" disabled={!duocSua} onClick={() => moMoi(x.k.id, s.t)} aria-label={`Khung trống ${g} ngày ${gonNgay(n.ngay)} của ${x.k.ten}`} className="so block w-full rounded border border-dashed border-vien-ro px-1 py-1 text-chu-phu enabled:hover:bg-lop">
                                {g}
                              </button>
                            );
                          })}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-chu-phu">
              <span>
                <span className="mr-1.5 inline-block h-3 w-5 rounded bg-nhan-nhat align-middle" />
                Đã duyệt
              </span>
              <span>
                <span className="mr-1.5 inline-block h-3 w-5 rounded bg-cam-nen align-middle" />
                Có bài, chưa duyệt
              </span>
              <span>
                <span className="mr-1.5 inline-block h-3 w-5 rounded border border-dashed border-vien-ro align-middle" />
                Còn trống
              </span>
            </p>
          </>
        )}
      </section>
      {sua && <SuaKpi kho={kho} dong={() => setSua(false)} xong={xong} />}
    </div>
  );
}

function SuaKpi({ kho, dong, xong }: { kho: KhoDang; dong: () => void; xong: () => void }) {
  const [k, setK] = useState(kho.kpi);
  return (
    <FormSua
      ten="Đặt chỉ tiêu"
      dong={dong}
      luu={async () => {
        await goi("luu-kpi", k);
        xong();
      }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
        <O nhan="Số video trong một năm">
          <input type="number" required min={1} max={100000} value={k.mucTieu || ""} onChange={(e) => setK({ ...k, mucTieu: Number(e.target.value) })} className={O_NHAP} />
        </O>
        <O nhan="Bắt đầu từ ngày">
          <input type="date" required value={k.tuNgay} onChange={(e) => setK({ ...k, tuNgay: e.target.value })} className={O_NHAP} />
        </O>
      </div>
      <p className="text-[13px] text-chu-phu">Một video đăng lên nhiều nền tảng vẫn tính là một. Kênh để trống thì chia đều phần chỉ tiêu còn lại.</p>
      <div className="space-y-2">
        {kho.kenh.map((x) => (
          <label key={x.id} className="grid grid-cols-[1fr_8rem] items-center gap-3 text-[15px]">
            {x.ten}
            <input
              type="number"
              min={0}
              value={k.kenh[x.id] ?? ""}
              placeholder="Chia đều"
              onChange={(e) => {
                const kenh = { ...k.kenh };
                if (e.target.value === "") delete kenh[x.id];
                else kenh[x.id] = Number(e.target.value);
                setK({ ...k, kenh });
              }}
              className={O_NHAP}
            />
          </label>
        ))}
      </div>
    </FormSua>
  );
}
