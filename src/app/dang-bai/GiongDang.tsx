"use client";
import { useEffect, useState } from "react";
import { CHU_DOC_TOI_DA, MODEL, QUYEN_GIONG, THONG_SO, doiPhatAm, gonNgay, ngayCua, type GiongDoc, type KhoDang, type PhatAm, type QuyenGiong, type TepDang, type ThongSo } from "@/lib/dang-bai-chung";
import type { TinhHinhEleven } from "@/lib/dang-bai-ngoai";
import { ChonKenh, FormSua, NUT_CHINH, NUT_PHU, O, O_NHAP, TRONG, goi, so } from "./chung";

type Soan = Omit<GiongDoc, "id"> & { id?: string };
const TS = Object.keys(THONG_SO) as ThongSo[];
const le = (x: number) => x.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const giongMoi = (ten = "", voiceId = "", quyen: QuyenGiong = "chua-ro"): Soan => ({ ten, voiceId, model: "eleven_v4", quyen, ghiChu: "", ...(Object.fromEntries(TS.map((t) => [t, THONG_SO[t].goc])) as Record<ThongSo, number>) });

export function GiongDang({ kho, duocSua, xong }: { kho: KhoDang; duocSua: boolean; xong: () => void }) {
  const [el, setEl] = useState<TinhHinhEleven | null>(null);
  const [loi, setLoi] = useState("");
  const [sua, setSua] = useState<Soan | null>(null);
  const [lan, setLan] = useState(0);
  useEffect(() => {
    if (!duocSua) return;
    let con = true;
    goi("eleven", {}).then(
      (r) => {
        if (!con) return;
        setEl(r.eleven ?? null);
        setLoi("");
      },
      (e: Error) => con && setLoi(e.message),
    );
    return () => {
      con = false;
    };
  }, [duocSua, lan]);
  return (
    <div className="space-y-8">
      <section>
        {duocSua && (
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setSua(giongMoi())} className={NUT_PHU}>
              Thêm giọng
            </button>
            {el?.coKhoa && el.hanMuc != null && el.daDung != null && (
              <p className="text-[14px] text-chu-phu">
                ElevenLabs còn <strong className="so text-chu">{so(Math.max(0, el.hanMuc - el.daDung))}</strong>/{so(el.hanMuc)} ký tự
                {el.lamMoi != null && `, làm mới ngày ${gonNgay(ngayCua(el.lamMoi))}`}
              </p>
            )}
            {el && !el.coKhoa && <p className="text-[14px] text-cam-dam">Hub chưa có khoá ElevenLabs: vẫn lưu được danh sách giọng, chưa tạo được tiếng.</p>}
            {loi && (
              <p role="alert" className="text-[14px] text-[#a52727]">
                {loi}
              </p>
            )}
          </div>
        )}
        {kho.giong.length ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {kho.giong.map((g) => {
              const mau = el?.ds.find((x) => x.voiceId === g.voiceId)?.ngheMau;
              const kenh = kho.kenh.filter((k) => k.giong === g.id);
              return (
                <li key={g.id} className="flex min-w-0 flex-col rounded-xl bg-the p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 text-[17px] font-bold">{g.ten}</p>
                    <span className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold ${g.quyen === "chua-ro" ? "bg-[#fbeaea] text-[#c02f2f]" : "bg-[#e8f5ee] text-[#137a42]"}`}>{QUYEN_GIONG[g.quyen]}</span>
                  </div>
                  <p className="mt-1 text-[13px] text-chu-phu">{MODEL[g.model]?.ten}</p>
                  <p className="so mt-1 text-[13px] text-chu-phu">{MODEL[g.model]?.thongSo.map((t) => `${THONG_SO[t].ten} ${le(g[t])}`).join(" · ")}</p>
                  <p className="mt-1 text-[13px]">{kenh.length ? `Giọng mặc định của ${kenh.map((k) => k.ten).join(", ")}` : <span className="text-chu-phu">Chưa kênh nào dùng làm mặc định</span>}</p>
                  {g.ghiChu && <p className="mt-1 text-[13px] text-chu-phu">{g.ghiChu}</p>}
                  <div className="mt-auto flex items-center gap-3 pt-3">
                    {mau ? <audio controls preload="none" src={mau} aria-label={`Nghe mẫu ${g.ten}`} className="h-9 min-w-0 flex-1" /> : <span className="flex-1 text-[13px] text-chu-phu">Chưa có tiếng mẫu</span>}
                    {duocSua && (
                      <button type="button" onClick={() => setSua(g)} className="text-[14px] font-semibold text-nhan hover:underline">
                        Sửa
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={TRONG}>Chưa có giọng nào.</p>
        )}
      </section>
      {duocSua && kho.giong.length > 0 && <TaoTieng kho={kho} coKhoa={!!el?.coKhoa} xong={() => { xong(); setLan((x) => x + 1); }} />}
      <BangPhatAm key={JSON.stringify(kho.phatAm)} kho={kho} duocSua={duocSua} xong={xong} />
      <section>
        <h3 className="mb-1 text-lg font-bold">Giọng văn theo kênh</h3>
        <p className="mb-3 text-[14px] text-chu-phu">Cách viết của từng kênh, hiện ngay lúc soạn bài. Sửa ở phần Kênh.</p>
        <ul className="ds-ios rounded-xl bg-the">
          {kho.kenh.map((k) => (
            <li key={k.id} className="px-4 py-3">
              <p className="font-semibold">{k.ten}</p>
              <p className="mt-0.5 text-[14px] whitespace-pre-wrap text-chu-phu">{k.giongVan || "Chưa ghi giọng văn."}</p>
            </li>
          ))}
        </ul>
      </section>
      {sua && <SuaGiong goc={sua} el={el} dong={() => setSua(null)} xong={xong} />}
    </div>
  );
}

function SuaGiong({ goc, el, dong, xong }: { goc: Soan; el: TinhHinhEleven | null; dong: () => void; xong: () => void }) {
  const [g, setG] = useState(goc);
  return (
    <FormSua
      ten={goc.id ? "Sửa giọng" : "Thêm giọng"}
      dong={dong}
      luu={async () => {
        await goi("luu-giong", g);
        xong();
      }}
      xoa={
        goc.id
          ? {
              hoi: `Xoá giọng "${goc.ten}" khỏi Hub? Giọng trên ElevenLabs không bị ảnh hưởng.`,
              lam: async () => {
                await goi("xoa-giong", { id: goc.id });
                xong();
              },
            }
          : undefined
      }
    >
      {el?.coKhoa && (
        <O nhan="Lấy từ tài khoản ElevenLabs">
          <select
            value={el.ds.some((x) => x.voiceId === g.voiceId) ? g.voiceId : ""}
            onChange={(e) => {
              const x = el.ds.find((v) => v.voiceId === e.target.value);
              if (x) setG({ ...g, voiceId: x.voiceId, ten: g.ten || x.ten, quyen: g.quyen === "chua-ro" && x.loai === "premade" ? "thu-vien" : g.quyen });
            }}
            className={O_NHAP}
          >
            <option value="">Chọn giọng, hoặc dán mã bên dưới</option>
            {el.ds.map((x) => (
              <option key={x.voiceId} value={x.voiceId}>
                {x.ten}
              </option>
            ))}
          </select>
          {el.conNua && <span className="mt-1 block text-[13px] text-chu-phu">Đang hiện 100 giọng đầu. Giọng khác thì dán Voice ID.</span>}
        </O>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
        <O nhan="Tên gọi trong Hub">
          <input required maxLength={80} value={g.ten} onChange={(e) => setG({ ...g, ten: e.target.value })} className={O_NHAP} />
        </O>
        <O nhan="Voice ID">
          <input required value={g.voiceId} onChange={(e) => setG({ ...g, voiceId: e.target.value.trim() })} className={O_NHAP} />
        </O>
      </div>
      <O nhan="Model đọc">
        <select value={g.model} onChange={(e) => setG({ ...g, model: e.target.value })} className={O_NHAP}>
          {Object.entries(MODEL).map(([ma, m]) => (
            <option key={ma} value={ma}>
              {m.ten}: {m.moTa}
            </option>
          ))}
        </select>
      </O>
      {MODEL[g.model].thongSo.map((t) => (
        <label key={t} className="block">
          <span className="mb-1 flex justify-between text-[13px] font-semibold text-chu-phu">
            {THONG_SO[t].ten}
            <span className="so">{le(g[t])}</span>
          </span>
          <input type="range" min={THONG_SO[t].tu} max={THONG_SO[t].den} step={t === "onDinh" && g.model === "eleven_v3" ? 0.5 : 0.05} value={g[t]} onChange={(e) => setG({ ...g, [t]: Number(e.target.value) })} className="w-full accent-nhan" />
        </label>
      ))}
      <O nhan="Quyền dùng giọng">
        <select value={g.quyen} onChange={(e) => setG({ ...g, quyen: e.target.value as QuyenGiong })} className={O_NHAP}>
          {Object.entries(QUYEN_GIONG).map(([ma, ten]) => (
            <option key={ma} value={ma}>
              {ten}
            </option>
          ))}
        </select>
        {g.quyen === "chua-ro" && <span className="mt-1 block text-[13px] text-cam-dam">Giọng chưa rõ quyền thì lưu được nhưng chưa tạo tiếng được.</span>}
      </O>
      <O nhan="Ghi chú">
        <input maxLength={500} value={g.ghiChu} onChange={(e) => setG({ ...g, ghiChu: e.target.value })} placeholder="Chủ giọng là ai, văn bản đồng ý để ở đâu, hợp với nội dung nào…" className={O_NHAP} />
      </O>
    </FormSua>
  );
}

function TaoTieng({ kho, coKhoa, xong }: { kho: KhoDang; coKhoa: boolean; xong: () => void }) {
  const [kenh, setKenh] = useState<string | null>(null);
  const [giong, setGiong] = useState(kho.giong[0].id);
  const [chu, setChu] = useState("");
  const [ten, setTen] = useState("");
  const [ban, setBan] = useState(false);
  const [loi, setLoi] = useState("");
  const [kq, setKq] = useState<TepDang | null>(null);
  const doc = doiPhatAm(chu, kho.phatAm);
  const g = kho.giong.find((x) => x.id === giong) ?? kho.giong[0];
  return (
    <section className="rounded-xl bg-the p-5">
      <h3 className="mb-3 text-lg font-bold">Tạo giọng đọc</h3>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBan(true);
          setLoi("");
          try {
            setKq((await goi("tao-tieng", { giong: g.id, chu, ten, kenh })).tep ?? null);
            xong();
          } catch (x) {
            setLoi(x instanceof Error ? x.message : "Chưa tạo được.");
          } finally {
            setBan(false);
          }
        }}
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-3">
          <O nhan="Kênh">
            <ChonKenh
              kho={kho}
              chon={kenh}
              doi={(k) => {
                setKenh(k);
                const mac = kho.kenh.find((x) => x.id === k)?.giong;
                if (mac) setGiong(mac);
              }}
            />
          </O>
          <O nhan="Giọng">
            <select value={g.id} onChange={(e) => setGiong(e.target.value)} className={O_NHAP}>
              {kho.giong.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.ten}
                </option>
              ))}
            </select>
          </O>
          <O nhan="Tên tệp">
            <input maxLength={120} value={ten} onChange={(e) => setTen(e.target.value)} placeholder="Để trống: lấy câu đầu" className={O_NHAP} />
          </O>
        </div>
        <O nhan="Lời đọc">
          <textarea rows={6} value={chu} onChange={(e) => setChu(e.target.value)} className={`${O_NHAP} resize-y`} />
        </O>
        {doc !== chu && (
          <details className="text-[13px]">
            <summary className="cursor-pointer font-semibold text-chu-phu">Xem lời sau khi đổi phát âm</summary>
            <p className="mt-2 whitespace-pre-wrap">{doc}</p>
          </details>
        )}
        {loi && (
          <p role="alert" className="rounded-lg bg-[#fbeaea] px-4 py-2.5 text-[14px] text-[#a52727]">
            {loi}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={ban || !coKhoa || !chu.trim() || chu.length > CHU_DOC_TOI_DA || g.quyen === "chua-ro"} className={NUT_CHINH}>
            {ban ? "Đang đọc…" : "Tạo tiếng"}
          </button>
          <span className={`so text-[13px] ${chu.length > CHU_DOC_TOI_DA ? "font-semibold text-[#c02f2f]" : "text-chu-phu"}`}>
            {so(chu.length)}/{so(CHU_DOC_TOI_DA)} ký tự{doc !== chu && `, tính phí khoảng ${so(doc.length)}`}
          </span>
          {g.quyen === "chua-ro" && <span className="text-[13px] text-cam-dam">Giọng này chưa rõ quyền dùng.</span>}
        </div>
        {kq && (
          <div className="rounded-lg bg-nen-phu p-3">
            <p className="mb-2 text-[14px]">
              Đã cất <strong>{kq.ten}</strong> vào Media.
            </p>
            <audio key={kq.id} controls src={`/dang-bai/tep/${kq.id}`} className="w-full" />
          </div>
        )}
      </form>
    </section>
  );
}

function BangPhatAm({ kho, duocSua, xong }: { kho: KhoDang; duocSua: boolean; xong: () => void }) {
  const [ds, setDs] = useState<PhatAm[]>(kho.phatAm);
  const [bao, setBao] = useState("");
  const doi = (i: number, x: Partial<PhatAm>) => setDs(ds.map((d, j) => (j === i ? { ...d, ...x } : d)));
  return (
    <section>
      <h3 className="mb-1 text-lg font-bold">Bảng phát âm</h3>
      <p className="mb-3 text-[14px] text-chu-phu">Từ viết tắt, tên riêng, mã cổ phiếu. Hub tự thay trước khi gửi đi đọc, dùng chung cho mọi giọng.</p>
      <div className="space-y-2">
        {ds.map((d, i) => (
          <div key={i} className="grid grid-cols-[1fr_1.4fr_auto] items-center gap-2">
            <input aria-label={`Từ gốc ${i + 1}`} disabled={!duocSua} maxLength={60} value={d.goc} onChange={(e) => doi(i, { goc: e.target.value })} placeholder="VN-Index" className={O_NHAP} />
            <input aria-label={`Cách đọc ${i + 1}`} disabled={!duocSua} maxLength={200} value={d.doc} onChange={(e) => doi(i, { doc: e.target.value })} placeholder="vi en in đếch" className={O_NHAP} />
            {duocSua ? (
              <button type="button" onClick={() => setDs(ds.filter((_, j) => j !== i))} aria-label={`Bỏ ${d.goc || "dòng này"}`} className="px-2 text-[13px] font-semibold text-[#c02f2f]">
                Bỏ
              </button>
            ) : (
              <span />
            )}
          </div>
        ))}
        {!ds.length && <p className="text-[14px] text-chu-phu">Chưa có từ nào.</p>}
      </div>
      {duocSua && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => setDs([...ds, { goc: "", doc: "" }])} className={NUT_PHU}>
            Thêm từ
          </button>
          {JSON.stringify(ds) !== JSON.stringify(kho.phatAm) && (
            <button
              type="button"
              onClick={() =>
                goi("luu-phat-am", { ds }).then(
                  () => {
                    setBao("");
                    xong();
                  },
                  (e: Error) => setBao(e.message),
                )
              }
              className={NUT_CHINH}
            >
              Lưu bảng phát âm
            </button>
          )}
          {bao && (
            <span role="alert" className="text-[14px] text-[#a52727]">
              {bao}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
