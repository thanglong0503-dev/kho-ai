"use client";
import { useState } from "react";
import { NEN, ngayGioGon, tinhKpi, type Bai, type KhoDang, type TomTat } from "@/lib/dang-bai-chung";
import { canhBao, tongQuanKenh, type CanhBao } from "@/lib/dang-bai-soat";
import { NUT_PHU, so } from "./chung";

type Props = { kho: KhoDang; tom: TomTat; bay: number; locKenh: string; mo: (b: Bai) => void; toi: (muc: CanhBao["muc"]) => void };
const TEN_MUC: Record<CanhBao["muc"], string> = { "can-lam": "Xem", kpi: "Xem khung trống", kenh: "Đặt khung giờ", "tai-khoan": "Xem tài khoản" };

export function TongQuan({ kho, tom, bay, locKenh, mo, toi }: Props) {
  const [het, setHet] = useState(false);
  const dong = tongQuanKenh(kho, bay).filter((x) => !locKenh || x.k.id === locKenh);
  const bao = canhBao(kho, bay).filter((x) => !locKenh || x.kenh === locKenh);
  const kpi = tinhKpi(kho.kpi, kho.kenh, tom, bay).dong.filter((x) => !locKenh || x.k.id === locKenh);
  const cong = (ds: (number | null)[]) => (ds.some((x) => x != null) ? ds.reduce<number>((s, x) => s + (x ?? 0), 0) : null);
  const thieuSo = dong.reduce((s, x) => s + x.thieuSo, 0);
  const o = [
    { ten: "Kênh", so: dong.length, phu: `${dong.reduce((s, x) => s + x.nen.filter((n) => n.tk && !n.tk.tamDung).length, 0)} tài khoản đang chạy` },
    { ten: "Người theo dõi", so: cong(dong.map((x) => x.theoDoi)), phu: "Cộng các tài khoản đã có số" },
    { ten: "Lượt xem", so: cong(dong.map((x) => x.xem30)), phu: `Video đăng 30 ngày qua${thieuSo ? `, ${thieuSo} nơi chưa có số` : ""}` },
    { ten: "Video đã đăng", so: kpi.reduce((s, x) => s + x.daDang, 0), phu: `Chỉ tiêu ${so(kpi.reduce((s, x) => s + x.mucTieu, 0))} năm ${kho.kpi.tuNgay.slice(0, 4)}` },
  ];
  const hien = het ? bao : bao.slice(0, 6);
  const o1 = "px-3 py-3 align-top";
  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {o.map((x) => (
          <div key={x.ten} className="rounded-xl bg-the p-4">
            <dt className="text-[13px] font-semibold text-chu-phu">{x.ten}</dt>
            <dd className="so mt-1 text-2xl font-bold">{x.so == null ? <span className="text-base font-semibold text-chu-phu">Chưa có số</span> : so(x.so)}</dd>
            <dd className="mt-1 text-[13px] text-chu-phu">{x.phu}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h3 className="mb-3 text-lg font-bold">Cảnh báo ({bao.length})</h3>
        {bao.length ? (
          <ul className="ds-ios rounded-xl bg-the">
            {hien.map((x, i) => (
              <li key={i} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3">
                <span className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold ${x.gap ? "bg-[#fbeaea] text-[#a52727]" : "bg-cam-nen text-cam-dam"}`}>{x.gap ? "Gấp" : "Lưu ý"}</span>
                <span className="min-w-0 flex-1 basis-56 text-[14px]">{x.chu}</span>
                <button
                  type="button"
                  onClick={() => {
                    const b = x.bai && kho.bai.find((y) => y.id === x.bai);
                    if (b) mo(b);
                    else toi(x.muc);
                  }}
                  className="text-[14px] font-semibold text-nhan hover:underline"
                >
                  {x.bai ? "Mở bài" : TEN_MUC[x.muc]}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-vien-ro p-6 text-center text-[14px] text-chu-phu">Mọi kênh đủ video trong 3 ngày tới và không có bài nào trễ.</p>
        )}
        {bao.length > 6 && (
          <button type="button" onClick={() => setHet(!het)} className={`${NUT_PHU} mt-3`}>
            {het ? "Thu gọn" : `Xem cả ${bao.length} cảnh báo`}
          </button>
        )}
      </section>

      <section>
        <h3 className="mb-3 text-lg font-bold">Từng kênh</h3>
        <div className="overflow-x-auto rounded-xl bg-the">
          <table className="w-full min-w-[720px] text-left text-[14px]">
            <thead className="border-b border-vien text-[13px] text-chu-phu">
              <tr>
                {["Kênh", "Tài khoản", "Theo dõi", "Lượt xem 30 ngày", "Đã đăng", "3 ngày tới", "Bài kế tiếp"].map((x) => (
                  <th key={x} scope="col" className="px-3 py-2.5 font-semibold whitespace-nowrap">
                    {x}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-vien">
              {dong.map((x) => {
                const kp = kpi.find((y) => y.k.id === x.k.id)!;
                return (
                  <tr key={x.k.id}>
                    <th scope="row" className={`${o1} font-semibold`}>
                      <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ background: x.k.mau }} />
                      {x.k.ten}
                    </th>
                    <td className={o1}>
                      <span className="flex gap-1">
                        {x.nen.map(({ nen, tk }) => {
                          const tt = !tk ? "chưa có tài khoản" : tk.tamDung ? "đang tạm dừng" : `đang chạy, ${tk.ten}`;
                          return (
                            <span key={nen} title={`${NEN[nen].ten}: ${tt}`} className={`rounded px-1 py-0.5 text-[11px] leading-none font-bold ${!tk ? "border border-dashed border-vien-ro text-chu-phu" : tk.tamDung ? "bg-[#fbeaea] text-[#a52727] line-through" : "bg-[#e8f5ee] text-[#137a42]"}`}>
                              {NEN[nen].ngan}
                              <span className="sr-only"> {tt}</span>
                            </span>
                          );
                        })}
                      </span>
                    </td>
                    <td className={`${o1} so`}>{x.theoDoi == null ? <span className="text-chu-phu">Chưa có số</span> : so(x.theoDoi)}</td>
                    <td className={`${o1} so`}>{x.xem30 == null ? <span className="text-chu-phu">Chưa có số</span> : so(x.xem30)}</td>
                    <td className={`${o1} so whitespace-nowrap`}>
                      {so(kp.daDang)}/{so(kp.mucTieu)}
                    </td>
                    <td className={`${o1} whitespace-nowrap`}>{!x.k.khungGio.length ? <span className="text-chu-phu">Chưa đặt giờ</span> : x.khung === 0 ? <span className="text-chu-phu">Không có khung</span> : <span className={x.khungCo < x.khung ? "font-semibold text-[#a52727]" : "text-[#137a42]"}>{x.khungCo < x.khung ? `Thiếu ${x.khung - x.khungCo}/${x.khung}` : `Đủ ${x.khung}`}</span>}</td>
                    <td className={`${o1} whitespace-nowrap`}>
                      {x.ke ? (
                        <button type="button" title={x.ke.tieuDe} onClick={() => mo(x.ke!)} className="font-semibold text-nhan hover:underline">
                          {ngayGioGon(x.ke.lich!)}
                        </button>
                      ) : (
                        <span className="text-chu-phu">Chưa có</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[13px] text-chu-phu">Nhãn tài khoản: nền xanh là đang chạy, gạch ngang là tạm dừng, viền đứt là chưa có. Tình trạng này do người quản lý đặt ở phần Tài khoản, Hub chưa tự kiểm tra với nền tảng.</p>
      </section>
    </div>
  );
}
