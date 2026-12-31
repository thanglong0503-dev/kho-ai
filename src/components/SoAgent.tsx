"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { MAU_TRANG_THAI, NHOM_AGENT, NOI_CHAY, TRANG_THAI, type Agent } from "@/lib/agent-chung";
import { useDuocSua } from "@/components/ChiNguoiSua";
import { baoLoi, hoiXacNhan } from "@/lib/bao";

const khongDau = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

async function guiAgent(body: object) {
  const r = await fetch("/so-agent/luu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const kq = (await r.json().catch(() => ({}))) as { id?: string; loi?: string };
  if (!r.ok) baoLoi(kq.loi ?? "Chưa lưu được, thử lại sau.");
  return r.ok ? kq : null;
}

// Danh sách agent: cột nhóm JD bên trái (giống Kho repo), tìm kiếm, lọc trạng thái
export function BangAgent({ ds, thongKe = {} }: { ds: Agent[]; thongKe?: Record<string, { luot: number; loi: number; datLanDau?: number | null }> }) {
  const router = useRouter();
  const duocSua = useDuocSua();
  const [nhom, setNhom] = useState("");
  const [trangThai, setTrangThai] = useState("");
  const [tim, setTim] = useState("");
  const [moThem, setMoThem] = useState(false);

  const dem = useMemo(() => {
    const d = new Map<string, number>();
    for (const a of ds) d.set(a.nhom, (d.get(a.nhom) ?? 0) + 1);
    return d;
  }, [ds]);
  const loc = useMemo(() => {
    const k = khongDau(tim.trim());
    return ds
      .filter((a) => (!nhom || a.nhom === nhom) && (!trangThai || a.trangThai === trangThai))
      .filter((a) => !k || khongDau(`${a.ten} ${a.viec} ${a.phuTrach} ${a.duPhong} ${a.congCu}`).includes(k))
      .sort((a, b) => TRANG_THAI.indexOf(b.trangThai === "Tạm dừng" ? "Đang xây" : b.trangThai) - TRANG_THAI.indexOf(a.trangThai === "Tạm dừng" ? "Đang xây" : a.trangThai) || NHOM_AGENT.indexOf(a.nhom) - NHOM_AGENT.indexOf(b.nhom));
  }, [ds, nhom, trangThai, tim]);

  if (!ds.length)
    return (
      <div className="rounded-xl border border-dashed border-vien-ro p-8">
        <p className="font-semibold">Sổ agent đang trống</p>
        <p className="mt-1 max-w-2xl text-[14px] text-chu-phu">
          Khai báo từng agent của dây chuyền: nó làm việc gì, nhận gì và giao gì, ai phụ trách, ai dự phòng, có điểm duyệt của người không, và runbook khi gặp lỗi.
        </p>
        {duocSua && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                if (await guiAgent({ khoiTao: true })) router.refresh();
              }}
              className="rounded-md bg-nhan px-4 py-2 text-[14px] font-semibold text-white hover:bg-nhan-dam"
            >
              Khởi tạo 13 agent theo JD
            </button>
            <button type="button" onClick={() => setMoThem(true)} className="rounded-md bg-nen-noi px-4 py-2 text-[14px] font-semibold hover:text-nhan">
              Thêm từng agent
            </button>
          </div>
        )}
        {moThem && <FormAgent xong={() => setMoThem(false)} />}
      </div>
    );

  const nutCot = (ma: string, ten: string, so: number) => (
    <button
      key={ma || "tat-ca"}
      type="button"
      onClick={() => setNhom(ma)}
      className={`mt-0.5 flex w-full justify-between gap-2 rounded-md px-3 py-1.5 text-left ${nhom === ma ? "bg-nen-noi font-semibold text-nhan" : "text-chu-phu hover:text-chu"}`}
    >
      <span>{ten}</span>
      <span className="so">{so}</span>
    </button>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[230px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-20 text-[14px]">
          {nutCot("", "Tất cả agent", ds.length)}
          <p className="mt-4 px-3 text-[11px] font-semibold text-cam-dam">Nhóm trách nhiệm</p>
          {NHOM_AGENT.map((n) => nutCot(n, n, dem.get(n) ?? 0))}
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex flex-wrap gap-2">
          <input
            value={tim}
            onChange={(e) => setTim(e.target.value)}
            placeholder="Tìm agent, việc, người phụ trách…"
            className="h-10 min-w-0 flex-1 basis-60 rounded-md border border-vien bg-nen px-4 outline-none focus:border-nhan"
          />
          <select value={nhom} onChange={(e) => setNhom(e.target.value)} className="h-10 rounded-md border border-vien bg-nen px-3 lg:hidden" aria-label="Nhóm">
            <option value="">Mọi nhóm</option>
            {NHOM_AGENT.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <select value={trangThai} onChange={(e) => setTrangThai(e.target.value)} className="h-10 rounded-md border border-vien bg-nen px-3" aria-label="Trạng thái">
            <option value="">Mọi trạng thái</option>
            {TRANG_THAI.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          {duocSua && (
            <button type="button" onClick={() => setMoThem(!moThem)} className="h-10 rounded-md bg-nhan px-4 text-[14px] font-semibold text-white hover:bg-nhan-dam">
              {moThem ? "Đóng" : "+ Thêm agent"}
            </button>
          )}
        </div>
        {moThem && <FormAgent macDinhNhom={(nhom || undefined) as Agent["nhom"] | undefined} xong={() => setMoThem(false)} />}

        <div className="mt-4 overflow-x-auto rounded-xl border border-vien">
          <table className="w-full min-w-[800px] text-[14px]">
            <thead className="bg-nen-phu text-left text-[12px] text-chu-phu">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Agent · việc làm</th>
                <th className="px-3 py-2.5 font-semibold">Nhóm</th>
                <th className="px-3 py-2.5 font-semibold">Trạng thái</th>
                <th className="px-3 py-2.5 font-semibold">Người duyệt</th>
                <th className="px-3 py-2.5 font-semibold">7 ngày</th>
                <th className="px-3 py-2.5 font-semibold">Phụ trách / dự phòng</th>
              </tr>
            </thead>
            <tbody>
              {loc.map((a) => (
                <tr key={a.id} className="border-t border-vien align-top hover:bg-nen-phu">
                  <td className="px-4 py-3">
                    <Link href={`/so-agent/${a.id}`} className="font-semibold text-nhan hover:underline">
                      {a.ten}
                    </Link>
                    <p className="mt-0.5 text-[13px] text-chu-phu">{a.viec}</p>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-chu-phu">{a.nhom}</td>
                  <td className="px-3 py-3">
                    <span className={`inline-block rounded-md px-2 py-0.5 text-[12px] font-semibold whitespace-nowrap ${MAU_TRANG_THAI[a.trangThai]}`}>{a.trangThai}</span>
                  </td>
                  <td className="px-3 py-3 text-chu-phu">{a.nguoiDuyet ? "Có" : "Không"}</td>
                  <td className="so px-3 py-3 whitespace-nowrap">
                    {thongKe[a.id] ? (
                      <>
                        {thongKe[a.id].luot} lượt
                        {thongKe[a.id].loi > 0 && <span className="block text-[12px] font-semibold text-[#d93a3a]">{thongKe[a.id].loi} lỗi</span>}
                        {thongKe[a.id].datLanDau != null && <span className="block text-[12px] text-chu-phu">đạt lần đầu {Math.round(thongKe[a.id].datLanDau! * 100)}%</span>}
                      </>
                    ) : (
                      <span className="text-xam-chu">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-chu-phu">
                    {a.phuTrach || <span className="text-xam-chu">Chưa giao</span>}
                    {a.duPhong && <span className="text-xam-chu"> / {a.duPhong}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loc.length && <p className="p-6 text-center text-chu-phu">Không có agent nào khớp bộ lọc.</p>}
        </div>
      </div>
    </div>
  );
}

// Form thêm hoặc sửa một agent (route trên máy chủ vẫn tự kiểm tra quyền)
export function FormAgent({ a, macDinhNhom, xong }: { a?: Agent; macDinhNhom?: Agent["nhom"]; xong: () => void }) {
  const router = useRouter();
  const [dang, setDang] = useState(false);
  const o = "w-full rounded-md border border-vien bg-nen px-3 py-2 text-[14px] outline-none focus:border-nhan";
  const nhan = "mb-1 block text-[12px] font-semibold text-chu-phu";
  return (
    <form
      className="mt-4 grid gap-3 rounded-xl border border-vien bg-nen-phu p-5 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const v: Record<string, unknown> = Object.fromEntries(f.entries());
        v.nguoiDuyet = f.get("nguoiDuyet") === "co";
        if (a) v.id = a.id;
        setDang(true);
        const kq = await guiAgent(v);
        setDang(false);
        if (!kq) return;
        xong();
        if (!a && kq.id) router.push(`/so-agent/${kq.id}`);
        else router.refresh();
      }}
    >
      <label className="sm:col-span-2">
        <span className={nhan}>Tên agent *</span>
        <input name="ten" required defaultValue={a?.ten} placeholder="Agent viết kịch bản" className={o} />
      </label>
      <label className="sm:col-span-2">
        <span className={nhan}>Việc nó làm</span>
        <input name="viec" defaultValue={a?.viec} placeholder="Viết kịch bản video ngắn 45 giây từ chủ đề đã duyệt" className={o} />
      </label>
      <label>
        <span className={nhan}>Nhóm trách nhiệm (JD)</span>
        <select name="nhom" defaultValue={a?.nhom ?? macDinhNhom} className={o}>
          {NHOM_AGENT.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <label>
        <span className={nhan}>Trạng thái</span>
        <select name="trangThai" defaultValue={a?.trangThai} className={o}>
          {TRANG_THAI.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <label>
        <span className={nhan}>Nhận đầu vào</span>
        <input name="dauVao" defaultValue={a?.dauVao} placeholder="Chủ đề đã duyệt" className={o} />
      </label>
      <label>
        <span className={nhan}>Giao kết quả</span>
        <input name="dauRa" defaultValue={a?.dauRa} placeholder="Kịch bản" className={o} />
      </label>
      <label>
        <span className={nhan}>Người phụ trách</span>
        <input name="phuTrach" defaultValue={a?.phuTrach} placeholder="Long" className={o} />
      </label>
      <label>
        <span className={nhan}>Người dự phòng</span>
        <input name="duPhong" defaultValue={a?.duPhong} placeholder="Harness Specialist" className={o} />
      </label>
      <label>
        <span className={nhan}>Chạy ở đâu</span>
        <select name="noiChay" defaultValue={a?.noiChay} className={o}>
          {NOI_CHAY.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <label>
        <span className={nhan}>Có điểm duyệt của người?</span>
        <select name="nguoiDuyet" defaultValue={a?.nguoiDuyet ? "co" : "khong"} className={o}>
          <option value="co">Có, người duyệt trước khi chuyển bước</option>
          <option value="khong">Không</option>
        </select>
      </label>
      <label className="sm:col-span-2">
        <span className={nhan}>Làm tay một lần mất bao nhiêu phút? (để tính giờ tiết kiệm; để 0 nếu chưa biết)</span>
        <input name="phutLamTay" type="number" min={0} defaultValue={a?.phutLamTay ?? 0} className={o} />
      </label>
      <label className="sm:col-span-2">
        <span className={nhan}>Công cụ, mô hình, skill dùng</span>
        <input name="congCu" defaultValue={a?.congCu} placeholder="Claude Sonnet, skill mas-tai-lieu, ffmpeg" className={o} />
      </label>
      <label className="sm:col-span-2">
        <span className={nhan}>Runbook: gặp lỗi thì làm gì (mỗi bước một dòng)</span>
        <textarea
          name="runbook"
          rows={6}
          defaultValue={a?.runbook}
          placeholder={"1. Xem lỗi gần nhất trong nhật ký chạy\n2. Thiếu tệp đầu vào: chạy lại agent đứng trước\n3. Vẫn lỗi sau 2 lần: báo người phụ trách, chuyển người dự phòng"}
          className={o}
        />
      </label>
      <p className="mt-2 border-t border-vien pt-3 text-[13px] font-bold sm:col-span-2">Cách dùng (cho người mới)</p>
      <label className="sm:col-span-2">
        <span className={nhan}>Lấy skill ở đâu, cài thế nào (mỗi bước một dòng; dòng bắt đầu bằng / là lệnh, có nút chép)</span>
        <textarea name="cachCai" rows={3} defaultValue={a?.cachCai} placeholder={"Mở Claude Code trong thư mục dự án MAPS\n/plugin marketplace add <kho skill>"} className={o} />
      </label>
      <label className="sm:col-span-2">
        <span className={nhan}>Prompt mẫu để bắt đầu</span>
        <textarea name="promptMau" rows={3} defaultValue={a?.promptMau} placeholder="Làm 1 video MAPS - Academy theo skill kv-video, dừng trước khi đăng." className={o} />
      </label>
      <label className="sm:col-span-2">
        <span className={nhan}>Cần có trước khi chạy (mỗi mục một dòng)</span>
        <textarea name="canCo" rows={3} defaultValue={a?.canCo} placeholder={"Tài khoản Claude riêng\nKhoá ElevenLabs trong biến môi trường"} className={o} />
      </label>
      <label className="sm:col-span-2">
        <span className={nhan}>Bản skill đang dùng</span>
        <input name="banSkill" defaultValue={a?.banSkill} placeholder="kv-video-script, sửa lần cuối 27/10/2026" className={o} />
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <button disabled={dang} className="rounded-md bg-nhan px-5 py-2 text-[14px] font-semibold text-white hover:bg-nhan-dam disabled:opacity-50">
          {dang ? "Đang lưu…" : a ? "Lưu thay đổi" : "Thêm vào sổ"}
        </button>
        <button type="button" onClick={xong} className="rounded-md px-4 py-2 text-[14px] font-semibold text-chu-phu hover:bg-nen-noi">
          Huỷ
        </button>
      </div>
    </form>
  );
}

// Nút sửa và xoá trên trang chi tiết, chỉ tài khoản quyền sửa thấy
export function ThaoTacAgent({ a }: { a: Agent }) {
  const router = useRouter();
  const duocSua = useDuocSua();
  const [sua, setSua] = useState(false);
  if (!duocSua) return null;
  return (
    <div>
      <div className="flex gap-2">
        <button type="button" onClick={() => setSua(!sua)} className="rounded-md bg-nen-noi px-4 py-2 text-[14px] font-semibold hover:text-nhan">
          {sua ? "Đóng" : "Sửa thông tin"}
        </button>
        <button
          type="button"
          onClick={async () => {
            if (!(await hoiXacNhan({ tieuDe: `Xoá "${a.ten}" khỏi sổ agent?`, nut: "Xoá agent", nguyHiem: true }))) return;
            if (await guiAgent({ id: a.id, xoa: true })) router.push("/so-agent");
          }}
          className="rounded-md px-4 py-2 text-[14px] font-semibold text-chu-phu hover:bg-nen-noi hover:text-[#d93a3a]"
        >
          Xoá
        </button>
      </div>
      {sua && <FormAgent a={a} xong={() => setSua(false)} />}
    </div>
  );
}
