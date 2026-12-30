"use client";
import { useState } from "react";
import { DS_NEN, NEN, gonNgay, maKenhYoutube, ngayCua, type KhoDang, type Nen, type TaiKhoan } from "@/lib/dang-bai-chung";
import { ChonKenh, ChonNguoi, DauNen, FormSua, NUT_PHU, O, O_NHAP, TRONG, goi, so } from "./chung";

type Soan = Omit<TaiKhoan, "id" | "theoDoi"> & { id?: string; soTheoDoi: number | null };

export function TaiKhoanDang({ kho, locKenh, duocSua, xong }: { kho: KhoDang; locKenh: string; duocSua: boolean; xong: () => void }) {
  const [nen, setNen] = useState<Nen | "">("");
  const [tt, setTt] = useState<"" | "chay" | "dung" | "chua-gan">("");
  const [tim, setTim] = useState("");
  const [sua, setSua] = useState<Soan | null>(null);
  const ds = kho.taiKhoan
    .filter((t) => (!locKenh || t.kenh === locKenh) && (!nen || t.nen === nen) && (!tt || (tt === "chua-gan" ? !t.kenh : t.tamDung === (tt === "dung"))) && t.ten.toLocaleLowerCase("vi").includes(tim.trim().toLocaleLowerCase("vi")))
    .sort((a, b) => a.ten.localeCompare(b.ten, "vi"));
  const nhom = [...kho.kenh.map((k) => ({ id: k.id as string | null, ten: k.ten, mau: k.mau })), { id: null, ten: "Chưa gán kênh", mau: "#8a949c" }].map((k) => ({ ...k, ds: ds.filter((t) => t.kenh === k.id) }));
  // Kênh thiếu nền tảng nào thì hiện sẵn để thêm, chỉ khi không lọc
  const thieu = (k: string) => DS_NEN.filter((n) => !kho.taiKhoan.some((t) => t.kenh === k && t.nen === n));
  const dangLoc = !!(nen || tt || tim.trim());
  const them = (kenh: string | null, n: Nen = "youtube") => setSua({ nen: n, ten: "", link: null, kenh, phuTrach: null, tamDung: false, ghiChu: "", soTheoDoi: null });
  const oLoc = "h-10 rounded-full bg-lop px-4 text-[14px] font-semibold text-chu-phu";
  return (
    <>
      <p className="mb-4 max-w-2xl text-[14px] text-chu-phu">Sổ tài khoản của mọi kênh. Hub chưa nối đăng tự động nên các tài khoản đều đăng tay. Không lưu mật khẩu ở đây.</p>
      <div className="mb-4 flex flex-wrap gap-2">
        <input type="search" aria-label="Tìm tài khoản" value={tim} onChange={(e) => setTim(e.target.value)} placeholder="Tìm tài khoản…" className="h-10 min-w-0 flex-1 basis-44 rounded-full bg-lop px-4 outline-none focus:bg-white" />
        <select aria-label="Lọc theo nền tảng" value={nen} onChange={(e) => setNen(e.target.value as Nen | "")} className={oLoc}>
          <option value="">Mọi nền tảng</option>
          {DS_NEN.map((n) => (
            <option key={n} value={n}>
              {NEN[n].ten.split(" ")[0]}
            </option>
          ))}
        </select>
        <select aria-label="Lọc theo trạng thái" value={tt} onChange={(e) => setTt(e.target.value as typeof tt)} className={oLoc}>
          <option value="">Mọi trạng thái</option>
          <option value="chay">Đang dùng</option>
          <option value="dung">Tạm dừng</option>
          <option value="chua-gan">Chưa gán kênh</option>
        </select>
        {duocSua && (
          <button type="button" onClick={() => them(locKenh || null)} className={NUT_PHU}>
            Thêm tài khoản
          </button>
        )}
      </div>
      <div className="space-y-6">
        {nhom
          .filter((k) => k.ds.length || (!dangLoc && k.id && (!locKenh || k.id === locKenh)))
          .map((k) => (
            <section key={k.id ?? "le"}>
              <h3 className="mb-2 flex items-center gap-2 text-[15px] font-bold">
                <span className="h-3 w-3 rounded-full" style={{ background: k.mau }} />
                {k.ten}
              </h3>
              {k.ds.length > 0 && (
                <ul className="ds-ios rounded-xl bg-the">
                  {k.ds.map((t) => (
                    <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3">
                      <DauNen nen={t.nen} />
                      <div className="min-w-0 flex-1 basis-44">
                        <p className="truncate font-semibold">{t.ten}</p>
                        <p className="truncate text-[13px] text-chu-phu">{[NEN[t.nen].ten.split(" ")[0], kho.thanhVien.find((x) => x.id === t.phuTrach)?.ten, t.ghiChu].filter(Boolean).join(" · ")}</p>
                      </div>
                      <p className="so text-[13px] text-chu-phu">
                        {t.theoDoi ? (
                          <>
                            <strong className="text-[15px] text-chu">{so(t.theoDoi.so)}</strong> theo dõi · {gonNgay(ngayCua(t.theoDoi.luc))}
                          </>
                        ) : (
                          "Chưa có số theo dõi"
                        )}
                      </p>
                      <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${t.tamDung ? "bg-[#fbeaea] text-[#c02f2f]" : "bg-nen-noi text-chu-phu"}`}>{t.tamDung ? "Tạm dừng" : "Đăng tay"}</span>
                      {t.link && (
                        <a href={t.link} target="_blank" rel="noopener noreferrer" className="text-[14px] font-semibold text-nhan hover:underline">
                          Mở
                        </a>
                      )}
                      {duocSua && (
                        <button type="button" onClick={() => setSua({ ...t, soTheoDoi: t.theoDoi?.so ?? null })} className="text-[14px] font-semibold text-nhan hover:underline">
                          Sửa
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {duocSua && !dangLoc && k.id && thieu(k.id).length > 0 && (
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[14px]">
                  {thieu(k.id).map((n) => (
                    <button key={n} type="button" onClick={() => them(k.id, n)} className="font-semibold text-nhan hover:underline">
                      + {NEN[n].ten.split(" ")[0]}
                    </button>
                  ))}
                </p>
              )}
            </section>
          ))}
        {dangLoc && !ds.length && <p className={TRONG}>Không có tài khoản nào khớp bộ lọc.</p>}
      </div>
      {sua && (
        <FormSua
          ten={sua.id ? "Sửa tài khoản" : "Thêm tài khoản"}
          dong={() => setSua(null)}
          luu={async () => {
            await goi("luu-tai-khoan", sua);
            xong();
          }}
          xoa={
            sua.id
              ? {
                  hoi: `Xoá tài khoản "${sua.ten}" khỏi Hub? Tài khoản thật trên mạng xã hội không bị ảnh hưởng.`,
                  lam: async () => {
                    await goi("xoa-tai-khoan", { id: sua.id });
                    xong();
                  },
                }
              : undefined
          }
        >
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
            <O nhan="Nền tảng">
              <select value={sua.nen} onChange={(e) => setSua({ ...sua, nen: e.target.value as Nen })} className={O_NHAP}>
                {DS_NEN.map((n) => (
                  <option key={n} value={n}>
                    {NEN[n].ten.split(" ")[0]}
                  </option>
                ))}
              </select>
            </O>
            <O nhan="Kênh">
              <ChonKenh kho={kho} chon={sua.kenh} doi={(kenh) => setSua({ ...sua, kenh })} />
            </O>
          </div>
          <O nhan="Tên tài khoản">
            <input required maxLength={100} value={sua.ten} onChange={(e) => setSua({ ...sua, ten: e.target.value })} placeholder="Ví dụ: MAPS Academy" className={O_NHAP} />
          </O>
          <O nhan="Link tài khoản">
            <input type="url" value={sua.link ?? ""} onChange={(e) => setSua({ ...sua, link: e.target.value || null })} placeholder={sua.nen === "youtube" ? "https://www.youtube.com/@ten-kenh" : "https://"} className={O_NHAP} />
          </O>
          {sua.nen === "youtube" && sua.link && !maKenhYoutube(sua.link) && <p className="-mt-2 text-[13px] text-cam-dam">Dùng link dạng youtube.com/@tên hoặc youtube.com/channel/UC… thì Hub mới tự lấy được số người đăng ký.</p>}
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
            <O nhan="Người phụ trách">
              <ChonNguoi kho={kho} chon={sua.phuTrach} doi={(phuTrach) => setSua({ ...sua, phuTrach })} />
            </O>
            <O nhan="Số người theo dõi">
              <input type="number" min={0} step={1} value={sua.soTheoDoi ?? ""} onChange={(e) => setSua({ ...sua, soTheoDoi: e.target.value === "" ? null : Number(e.target.value) })} className={O_NHAP} />
            </O>
          </div>
          <O nhan="Ghi chú">
            <input maxLength={500} value={sua.ghiChu} onChange={(e) => setSua({ ...sua, ghiChu: e.target.value })} placeholder="Ai giữ quyền quản trị, số điện thoại xác minh thuộc bộ phận nào…" className={O_NHAP} />
          </O>
          <label className="flex items-center gap-2.5 text-[15px]">
            <input type="checkbox" checked={sua.tamDung} onChange={(e) => setSua({ ...sua, tamDung: e.target.checked })} className="h-4 w-4" />
            Tạm dừng: không chọn sẵn khi soạn bài và cảnh báo khi tới giờ đăng
          </label>
        </FormSua>
      )}
    </>
  );
}
