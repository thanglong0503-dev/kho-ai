import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ThaoTacAgent } from "@/components/SoAgent";
import { MAU_TRANG_THAI, docSoAgent } from "@/lib/so-agent";
import { BAY_NGAY, BA_MUOI_NGAY, bayGio, congToken, docNhatKyGanDay, docSoToken, gioTietKiem, laLinkWeb, tokenMoi, tongHop } from "@/lib/nhat-ky-agent";
import { ngayGioVN } from "@/lib/hien-tep";
import { type ChatLuong, chatLuong } from "@/lib/chat-luong";
import { docQuyTrinh } from "@/lib/quy-trinh";
import { DongLenh, KhoiChep } from "@/components/NutChep";
import type { Agent } from "@/lib/agent-chung";

export const metadata: Metadata = { title: "Sổ agent" };

// Agent nằm trong kho riêng nên không biết trước lúc build: dựng sẵn một mã giả cho phần khung trang
export const generateStaticParams = () => [{ id: "000000000000" }];

function Dong({ nhan, children }: { nhan: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-vien py-3 sm:grid-cols-[200px_1fr]">
      <p className="text-[13px] font-semibold text-chu-phu">{nhan}</p>
      <div className="text-[15px]">{children || <span className="text-xam-chu">Chưa điền</span>}</div>
    </div>
  );
}

const dong = (s?: string) => (s ?? "").split("\n").map((x) => x.trim()).filter(Boolean);

function Buoc({ so, tieuDe, children }: { so: number; tieuDe: string; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[32px_1fr] gap-3 border-t border-vien py-4">
      <span className="so flex h-8 w-8 items-center justify-center rounded-full bg-nhan text-[14px] font-bold text-white">{so}</span>
      <div className="min-w-0">
        <p className="font-semibold">{tieuDe}</p>
        <div className="mt-2 text-[14px]">{children}</div>
      </div>
    </li>
  );
}

const chuaCo = <p className="text-xam-chu">Chưa điền. Bấm &ldquo;Sửa thông tin&rdquo; để thêm.</p>;

// Hướng dẫn cho người mới: cần có gì, lấy skill thế nào, prompt mẫu, gửi báo cáo về Hub
function CachDung({ a }: { a: Agent }) {
  const canCo = dong(a.canCo);
  const cai = dong(a.cachCai);
  return (
    <div className="mb-8 rounded-xl border border-vien p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">Cách dùng</h2>
        {a.banSkill && <p className="text-[12px] text-chu-phu">Bản skill: {a.banSkill}</p>}
      </div>
      <p className="text-[13px] text-chu-phu">Người mới làm theo 4 bước dưới đây là chạy được agent này bằng tài khoản Claude của chính mình.</p>
      <ol className="mt-3">
        <Buoc so={1} tieuDe="Chuẩn bị">
          {canCo.length ? (
            <ul className="space-y-1">
              {canCo.map((x) => (
                <li key={x} className="flex gap-2">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-cam" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          ) : (
            chuaCo
          )}
          <p className="mt-2 text-[12px] text-chu-phu">Khoá API và mật khẩu: mỗi người tự đặt vào biến môi trường trên máy mình, không gửi qua chat hay ghi vào skill.</p>
        </Buoc>
        <Buoc so={2} tieuDe="Lấy skill">
          {cai.length ? (
            <div className="space-y-1.5">{cai.map((x) => (x.startsWith("/") ? <DongLenh key={x} lenh={x} /> : <p key={x}>{x}</p>))}</div>
          ) : (
            chuaCo
          )}
        </Buoc>
        <Buoc so={3} tieuDe="Chạy thử lần đầu">
          {a.promptMau ? <KhoiChep noiDung={a.promptMau} tieuDe="Prompt mẫu" /> : chuaCo}
          {a.nguoiDuyet && <p className="mt-2 text-[12px] text-chu-phu">Agent này có điểm duyệt: gửi kết quả cho {a.phuTrach || "người phụ trách"} xem trước khi chuyển bước.</p>}
        </Buoc>
        <Buoc so={4} tieuDe="Lưu mã báo cáo vào máy (làm một lần)">
          <p>Xin lead một mã báo cáo mang tên bạn. Một mã dùng chung cho mọi agent. Mở PowerShell, thay chữ trong ngoặc bằng mã rồi chạy:</p>
          <div className="mt-2">
            <DongLenh lenh={`[Environment]::SetEnvironmentVariable("HUB_MA_BAO_CAO", "dán mã vào đây", "User")`} />
          </div>
          <p className="mt-2">
            Mở lại Claude Code là xong. Dự án MAPS đã cài sẵn tự báo cáo: mỗi lần chạy xong, lượt chạy tự hiện ở ô Nhật ký chạy, không phải gõ thêm gì.
          </p>
          <p className="mt-1 text-[12px] text-chu-phu">
            Dự án chưa cài tự báo cáo: dặn Claude &ldquo;chạy xong gửi báo cáo về Hub cho agent {a.id}&rdquo;.
          </p>
        </Buoc>
      </ol>
    </div>
  );
}

async function ChiTiet({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const ds = await docSoAgent();
  const a = ds.find((x) => x.id === id);
  if (!a) notFound();
  // Agent đứng trước / sau trong dây chuyền: khớp đầu ra của agent này với đầu vào của agent khác (gợi ý, không bắt buộc)
  const cungNhom = ds.filter((x) => x.id !== a.id && x.nhom === a.nhom);
  // 60 ngày để so chất lượng 30 ngày này với 30 ngày trước; các ô khác vẫn chỉ dùng 30 ngày
  const [nk60, qts] = await Promise.all([docNhatKyGanDay(2 * BA_MUOI_NGAY), docQuyTrinh()]);
  const bay = bayGio();
  const duAnCo = new Set(qts.map((q) => q.id));
  const clNay = chatLuong(nk60, a.id, bay - BA_MUOI_NGAY, bay + 1, duAnCo);
  const clTruoc = chatLuong(nk60, a.id, bay - 2 * BA_MUOI_NGAY, bay - BA_MUOI_NGAY, duAnCo);
  const nk = nk60.filter((l) => l.agent === a.id && l.t >= bay - BA_MUOI_NGAY).sort((x, y) => y.t - x.t);
  const moc = bayGio() - BAY_NGAY;
  const tuan = tongHop(nk.filter((l) => l.t >= moc));
  const tietKiem = gioTietKiem(nk.filter((l) => l.t >= bayGio() - BA_MUOI_NGAY), new Map([[a.id, a.phutLamTay ?? 0]]));
  const tenAgent = new Map(ds.map((x) => [x.id, x.ten]));
  // Token 30 ngày: chỉ tính các lượt có gửi kèm số token
  const coTk = nk.filter((l) => l.token);
  const tongTk = congToken(coTk.map((l) => l.token));
  return (
    <>
      <section className="py-8">
        <p className="text-[13px] text-chu-phu">
          <Link href="/so-agent" className="hover:text-nhan">
            Sổ agent
          </Link>{" "}
          / <span className="font-semibold text-cam-dam">{a.nhom}</span>
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl leading-[1.25] font-bold">{a.ten}</h1>
          <span className={`rounded-md px-2.5 py-1 text-[13px] font-semibold ${MAU_TRANG_THAI[a.trangThai]}`}>{a.trangThai}</span>
        </div>
        <p className="mt-2 max-w-3xl text-chu-phu">{a.viec}</p>
        <p className="mt-1 text-[12px] text-xam-chu">Cập nhật {ngayGioVN(a.ngay)}</p>
        <div className="mt-4">
          <ThaoTacAgent a={a} />
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <CachDung a={a} />
          <Dong nhan="Nhận đầu vào">{a.dauVao}</Dong>
          <Dong nhan="Giao kết quả">{a.dauRa}</Dong>
          <Dong nhan="Điểm duyệt của người">{a.nguoiDuyet ? "Có, người duyệt trước khi chuyển bước" : "Không"}</Dong>
          <Dong nhan="Người phụ trách">{a.phuTrach}</Dong>
          <Dong nhan="Người dự phòng">{a.duPhong}</Dong>
          <Dong nhan="Chạy ở đâu">{a.noiChay}</Dong>
          <Dong nhan="Công cụ, mô hình, skill">{a.congCu}</Dong>
          <div className="border-t border-vien pt-4">
            <h2 className="text-lg font-bold">Runbook</h2>
            <p className="text-[13px] text-chu-phu">Các bước xử lý khi agent gặp lỗi, để người dự phòng tự làm được.</p>
            {a.runbook ? (
              <div className="mt-3 rounded-lg border border-vien bg-nen-phu p-4 text-[14px] leading-relaxed whitespace-pre-wrap">{a.runbook}</div>
            ) : (
              <p className="mt-3 rounded-lg border border-dashed border-vien-ro p-4 text-[14px] text-xam-chu">Chưa có runbook. Bấm &ldquo;Sửa thông tin&rdquo; để viết.</p>
            )}
          </div>
        </div>
        <aside>
          <KhungChatLuong nay={clNay} truoc={clTruoc} />
          <div className="rounded-xl border border-vien p-5">
            <p className="text-[12px] font-semibold tracking-wider text-cam-dam uppercase">Nhật ký chạy</p>
            {!a.phutLamTay && <p className="mt-1 text-[12px] text-chu-phu">Khai &ldquo;Làm tay mất bao nhiêu phút&rdquo; trong Sửa thông tin để tính giờ tiết kiệm.</p>}
            {nk.length ? (
              <>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {[
                    ["Lượt 7 ngày", tuan.luot.toLocaleString("vi-VN")],
                    ["Lỗi", tuan.loi.toLocaleString("vi-VN")],
                    ["Giờ tiết kiệm 30 ngày", a.phutLamTay ? tietKiem.toLocaleString("vi-VN", { maximumFractionDigits: 1 }) : "–"],
                  ].map(([n, v]) => (
                    <div key={n} className="rounded-md bg-nen-phu px-2 py-2.5">
                      <p className="so text-xl font-bold">{v}</p>
                      <p className="text-[11px] text-chu-phu">{n}</p>
                    </div>
                  ))}
                </div>
                {tongTk && (
                  <p className="mt-3 text-[13px] text-chu-phu">
                    Token 30 ngày: <b className="so text-chu">{docSoToken(tokenMoi(tongTk))}</b> token mới qua {coTk.length} lượt, trung bình{" "}
                    <b className="so text-chu">{docSoToken(Math.round(tokenMoi(tongTk) / coTk.length))}</b>/lượt · đọc lại cache {docSoToken(tongTk.cacheDoc)}
                  </p>
                )}
                {tuan.loiGanNhat && (
                  <p className="mt-3 rounded-md bg-[#fbeaea] px-3 py-2 text-[13px] text-[#d93a3a]">
                    Lỗi gần nhất {ngayGioVN(tuan.loiGanNhat.t)}: {tuan.loiGanNhat.loi}
                  </p>
                )}
                <ul className="mt-3 max-h-80 space-y-1.5 overflow-y-auto text-[13px]">
                  {nk.slice(0, 30).map((l, i) => (
                    <li key={i} className="flex gap-2 border-t border-vien pt-1.5">
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${l.ok ? "bg-[#1b9e57]" : "bg-[#d93a3a]"}`} />
                      <span className="min-w-0">
                        <span className="text-chu-phu">{ngayGioVN(l.t)}</span>
                        {l.giay != null && <span className="text-xam-chu"> · {Math.round(l.giay)} giây</span>}
                        {l.chiPhi != null && <span className="text-xam-chu"> · {Math.round(l.chiPhi).toLocaleString("vi-VN")} đ</span>}
                        {l.token && (
                          <span className="text-xam-chu" title={`vào ${l.token.vao} · ghi cache ${l.token.cacheGhi} · ra ${l.token.ra} · đọc cache ${l.token.cacheDoc}`}>
                            {" "}
                            · {docSoToken(tokenMoi(l.token))} token
                          </span>
                        )}
                        <span className="text-xam-chu"> · {l.nguon}</span>
                        {l.loai === "tin" && <span className="text-cam-dam"> · tin trao đổi</span>}
                        {l.gui && <span className="text-chu-phu"> → {tenAgent.get(l.gui) ?? "agent đã xoá"}</span>}
                        {(l.loi || l.ghiChu) && <span className="block break-words">{l.loi ?? l.ghiChu}</span>}
                        {l.tepHub && (
                          <a href={`/ket-qua/${l.tepHub}`} target="_blank" className="block font-semibold text-nhan hover:underline">
                            Xem kết quả trên Hub →
                          </a>
                        )}
                        {l.link &&
                          (laLinkWeb(l.link) ? (
                            <a href={l.link} target="_blank" rel="noopener noreferrer" className="block truncate font-semibold text-nhan hover:underline">
                              Mở kết quả →
                            </a>
                          ) : (
                            <span className="block font-mono text-[12px] break-all text-chu-phu">Tệp: {l.link}</span>
                          ))}
                        {l.lanChay && (
                          <Link href={l.duAn ? `/quy-trinh/${l.duAn}?lan=${encodeURIComponent(l.lanChay)}` : "#"} className="block text-[12px] text-xam-chu hover:text-nhan">
                            Lần chạy {l.lanChay}
                          </Link>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-2 text-[14px] text-chu-phu">Chưa có báo cáo. Khi agent gửi báo cáo sau mỗi lần chạy, ô này hiện số lượt, lỗi và chi phí.</p>
            )}
            <p className="mt-3 border-t border-vien pt-3 text-[12px] text-chu-phu">
              Mã agent để gửi báo cáo: <code className="rounded bg-nen-noi px-1.5 py-0.5 text-chu">{a.id}</code>
            </p>
          </div>
          {cungNhom.length > 0 && (
            <div className="mt-4 rounded-xl bg-nen-phu p-5">
              <p className="text-[12px] font-semibold tracking-wider text-chu-phu uppercase">Cùng nhóm {a.nhom}</p>
              <ul className="mt-2 space-y-1.5 text-[14px]">
                {cungNhom.map((x) => (
                  <li key={x.id}>
                    <Link href={`/so-agent/${x.id}`} className="font-semibold text-nhan hover:underline">
                      {x.ten}
                    </Link>{" "}
                    <span className="text-[12px] text-xam-chu">· {x.trangThai}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

export default function TrangAgent({ params }: PageProps<"/so-agent/[id]">) {
  return (
    <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-xl bg-nen-phu" />}>
      <ChiTiet params={params} />
    </Suspense>
  );
}

// Chất lượng: đạt ngay lần đầu, vòng sửa, token mỗi lần chạy; so với 30 ngày trước để biết sửa skill có hiệu quả không
function KhungChatLuong({ nay, truoc }: { nay: ChatLuong | null; truoc: ChatLuong | null }) {
  const pt = (x: number) => `${Math.round(x * 100)}%`;
  const so = (x: number) => x.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
  const dong: [string, (c: ChatLuong) => string, (c: ChatLuong) => number | null, boolean][] = [
    ["Bước đã làm", (c) => String(c.soBuoc), () => null, true],
    ["Đạt ngay lần đầu", (c) => pt(c.datLanDau), (c) => c.datLanDau, true],
    ["Vòng sửa trung bình", (c) => so(c.vongTB), (c) => c.vongTB, false],
    ["Token mới mỗi lần chạy", (c) => (c.tokenTB == null ? "–" : docSoToken(Math.round(c.tokenTB))), (c) => c.tokenTB, false],
  ];
  return (
    <div className="mb-4 rounded-xl border border-vien p-5">
      <p className="text-[12px] font-semibold tracking-wider text-cam-dam uppercase">Chất lượng</p>
      {nay || truoc ? (
        <table className="mt-3 w-full text-[13px]">
          <thead>
            <tr className="text-left text-[11px] text-chu-phu">
              <th className="pb-1 font-semibold" />
              <th className="pb-1 pl-3 text-right font-semibold">30 ngày qua</th>
              <th className="pb-1 pl-3 text-right font-semibold">Kỳ trước</th>
            </tr>
          </thead>
          <tbody>
            {dong.map(([ten, hien, giaTri, caoLaTot]) => {
              const a = nay ? giaTri(nay) : null;
              const b = truoc ? giaTri(truoc) : null;
              const tot = a != null && b != null && a !== b ? (a > b) === caoLaTot : null;
              return (
                <tr key={ten} className="border-t border-vien">
                  <td className="py-1.5">{ten}</td>
                  <td className={`so py-1.5 pl-3 text-right font-semibold ${tot === true ? "text-[#1b9e57]" : tot === false ? "text-[#d93a3a]" : ""}`}>{nay ? hien(nay) : "–"}</td>
                  <td className="so py-1.5 pl-3 text-right text-chu-phu">{truoc ? hien(truoc) : "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <p className="mt-2 text-[13px] text-chu-phu">Chưa có số liệu. Chỉ số tính từ các bước agent làm trong một quy trình (báo cáo có mã lần chạy và mã bước).</p>
      )}
      <p className="mt-2 text-[12px] text-chu-phu">Đạt ngay lần đầu: bước không bị người duyệt trả về và không bị bước kiểm tra bắt sửa. Xanh là tốt lên, đỏ là kém đi so với kỳ trước (30 ngày liền trước đó).</p>
    </div>
  );
}
