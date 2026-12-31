"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { baoLoi, hoiChu, hoiXacNhan } from "@/lib/bao";

type Ma = { id: string; ten: string; ngay: string; lanCuoi: string | null; luot: number; dieuKhien: boolean };

// Tạo mã cho từng người hoặc từng máy chạy agent; mã gốc chỉ hiện một lần lúc tạo
export function QuanLyMa({ ds, viDuAgent, goc }: { ds: Ma[]; viDuAgent: string; goc: string }) {
  const router = useRouter();
  const [ten, setTen] = useState("");
  const [moi, setMoi] = useState<string | null>(null);
  const [daChep, setDaChep] = useState(false);
  const [dang, setDang] = useState(false);

  async function gui(body: object) {
    setDang(true);
    const r = await fetch("/quan-ly/ma-bao-cao/luu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const kq = (await r.json().catch(() => ({}))) as { ma?: string; loi?: string };
    setDang(false);
    if (!r.ok) {
      baoLoi(kq.loi ?? "Chưa làm được, thử lại sau.");
      return null;
    }
    router.refresh();
    return kq;
  }

  const ma = moi ?? "dbh_MA_CUA_BAN";
  const ps = `$ma = "${ma}"
Invoke-RestMethod -Method Post -Uri "${goc}/api/agent/bao-cao" \`
  -Headers @{ Authorization = "Bearer $ma" } -ContentType "application/json; charset=utf-8" \`
  -Body ([Text.Encoding]::UTF8.GetBytes('{"agent":"${viDuAgent}","ketQua":"ok","giay":42,"chiPhi":3500}'))`;
  const py = `import json, os, urllib.request

def bao_cao(agent, ok=True, giay=None, chi_phi=None, loi=None, ghi_chu=None):
    """Gọi ở cuối mỗi lần agent chạy. Lỗi mạng không làm hỏng agent."""
    body = {"agent": agent, "ketQua": "ok" if ok else "loi", "giay": giay, "chiPhi": chi_phi, "loi": loi, "ghiChu": ghi_chu}
    req = urllib.request.Request("${goc}/api/agent/bao-cao", data=json.dumps(body).encode(),
        headers={"Authorization": "Bearer " + os.environ["HUB_MA_BAO_CAO"], "Content-Type": "application/json"})
    try:
        urllib.request.urlopen(req, timeout=10)
    except Exception as e:
        print("Không gửi được báo cáo:", e)

# Ví dụ: bao_cao("${viDuAgent}", ok=True, giay=42, chi_phi=3500)`;

  return (
    <div className="space-y-8">
      <section className="rounded-xl bg-the p-5">
        <h2 className="text-lg font-bold">Tạo mã mới</h2>
        <p className="mt-1 text-[14px] text-chu-phu">Mỗi người hoặc mỗi máy chạy agent một mã riêng, để biết báo cáo đến từ đâu và thu hồi riêng khi cần.</p>
        <form
          className="mt-3 flex flex-wrap gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            const kq = await gui({ ten });
            if (kq?.ma) {
              setMoi(kq.ma);
              setTen("");
              setDaChep(false);
            }
          }}
        >
          <input value={ten} onChange={(e) => setTen(e.target.value)} placeholder="Máy chủ dây chuyền video, hoặc Long" className="h-10 min-w-0 flex-1 basis-64 rounded-md border border-vien bg-nen px-4 outline-none focus:border-nhan" />
          <button disabled={dang || !ten.trim()} className="h-10 rounded-md bg-nhan px-5 text-[14px] font-semibold text-white hover:bg-nhan-dam disabled:opacity-50">
            Tạo mã
          </button>
        </form>
        {moi && (
          <div className="mt-4 rounded-lg border-2 border-cam bg-cam-nen p-4">
            <p className="text-[14px] font-semibold">Mã mới (chỉ hiện một lần, hãy chép ngay và cất vào biến môi trường của máy chạy agent):</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <code className="rounded-md bg-nen px-3 py-2 text-[13px] break-all">{moi}</code>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(moi).catch(() => hoiChu({ tieuDe: "Chép mã này", chiTiet: "Trình duyệt không cho chép tự động. Bấm Ctrl+C để chép.", nut: "Xong", o: { nhan: "Mã", giaTri: moi } }));
                  setDaChep(true);
                }}
                className="rounded-md bg-nhan px-3 py-2 text-[13px] font-semibold text-white"
              >
                {daChep ? "Đã chép" : "Chép mã"}
              </button>
            </div>
            <p className="mt-2 text-[12px] text-chu-phu">Không dán mã vào code, tài liệu hay repo GitHub. Lộ mã thì thu hồi và tạo mã mới.</p>
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-bold">Mã đang dùng</h2>
        {ds.length ? (
          <div className="mt-3 overflow-x-auto rounded-xl border border-vien">
            <table className="w-full min-w-[560px] text-[14px]">
              <thead className="bg-nen-phu text-left text-[12px] text-chu-phu">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Người / máy</th>
                  <th className="px-3 py-2.5 font-semibold">Tạo lúc</th>
                  <th className="px-3 py-2.5 font-semibold">Báo cáo 7 ngày</th>
                  <th className="px-3 py-2.5 font-semibold">Lần cuối</th>
                  <th className="px-3 py-2.5 font-semibold">Điều khiển Đăng bài</th>
                  <th className="px-3 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {ds.map((m) => (
                  <tr key={m.id} className="border-t border-vien">
                    <td className="px-4 py-3 font-semibold">{m.ten}</td>
                    <td className="px-3 py-3 text-chu-phu">{m.ngay}</td>
                    <td className="so px-3 py-3">{m.luot}</td>
                    <td className="px-3 py-3 text-chu-phu">{m.lanCuoi ?? "Chưa có"}</td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={m.dieuKhien}
                        aria-label={`Cho ${m.ten} điều khiển Đăng bài`}
                        disabled={dang}
                        onClick={async () => (m.dieuKhien || (await hoiXacNhan({ tieuDe: `Cho mã "${m.ten}" điều khiển Đăng bài?`, chiTiet: "Claude dùng mã này sẽ soạn, sửa bài, xếp lịch và gửi duyệt được. Mã vẫn không duyệt, không xoá bài được.", nut: "Cho phép" }))) && void gui({ dieuKhien: m.id, bat: !m.dieuKhien })}
                        className={`rounded-full px-3 py-1 text-[13px] font-semibold ${m.dieuKhien ? "bg-[#e8f5ee] text-[#137a42]" : "bg-nen-noi text-chu-phu"}`}
                      >
                        {m.dieuKhien ? "Đang bật" : "Đang tắt"}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        disabled={dang}
                        onClick={async () => {
                          if (await hoiXacNhan({ tieuDe: `Thu hồi mã của "${m.ten}"?`, chiTiet: "Agent dùng mã này sẽ không gửi báo cáo được nữa.", nut: "Thu hồi", nguyHiem: true })) await gui({ thuHoi: m.id });
                        }}
                        className="rounded-md px-3 py-1.5 text-[13px] font-semibold text-chu-phu hover:bg-nen-noi hover:text-[#d93a3a]"
                      >
                        Thu hồi
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-2 text-chu-phu">Chưa có mã nào.</p>
        )}
      </section>

      <section>
        <h2 className="text-lg font-bold">Nối agent vào Sổ agent</h2>
        <p className="mt-1 max-w-3xl text-[14px] text-chu-phu">
          Ở cuối mỗi lần agent chạy, gửi một dòng báo cáo. <b>agent</b> là mã agent (xem trên trang chi tiết agent) hoặc đúng tên trong sổ; <b>ketQua</b> là <code>ok</code> hoặc <code>loi</code>; <b>giay</b> là thời gian chạy; <b>chiPhi</b> là chi phí API tính bằng đồng; <b>loi</b> là lý do khi lỗi.
        </p>
        <p className="mt-4 text-[13px] font-semibold text-chu-phu">Thử nhanh bằng PowerShell</p>
        <pre className="mt-1 overflow-x-auto rounded-lg border border-vien bg-nen-phu p-4 text-[12.5px]">{ps}</pre>
        <p className="mt-4 text-[13px] font-semibold text-chu-phu">Gắn vào agent viết bằng Python (mã đặt trong biến môi trường HUB_MA_BAO_CAO)</p>
        <pre className="mt-1 overflow-x-auto rounded-lg border border-vien bg-nen-phu p-4 text-[12.5px]">{py}</pre>
      </section>
    </div>
  );
}
