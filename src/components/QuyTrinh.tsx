"use client";

import "@xyflow/react/dist/style.css";
import {
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useDuocSua } from "@/components/ChiNguoiSua";
import { type Buoc, type Lich, type QuyTrinh, type TinhBuoc, type TrangThaiBuoc, buocLamDuoc, cacBuocTruoc, sapThuTu, tinhLanChay, xepTuDong } from "@/lib/quy-trinh-chung";
import { type Token, congToken, docSoToken, tokenMoi } from "@/lib/token-chung";
import type { BaiHoc } from "@/lib/bai-hoc-chung";
import { hoiXacNhan } from "@/lib/bao";

export type AgentGon = { id: string; ten: string; nhom: string; trangThai: string };
// Một dòng nhật ký gửi xuống trình duyệt (đã lọc theo quy trình)
export type DongNk = {
  t: number;
  agent: string;
  ok: boolean;
  giay: number | null;
  loi: string | null;
  ghiChu: string | null;
  nguon: string;
  link: string | null;
  lanChay: string | null;
  buoc: string | null;
  gui: string | null;
  loai: string | null;
  traVe: string | null;
  token: Token | null;
  tepHub: string | null;
};

// Một việc trong hộp việc (rút gọn gửi xuống trình duyệt)
export type ViecGon = { id: string; t: number; lanChay: string; deBai: string; nguon: string; trangThai: string; xong?: number; ketQua?: string };
type NutData = { b: Buoc };
type NutBuoc = Node<NutData, "buoc">;

const BoiCanh = createContext<{ thuTu: Map<string, number>; trangThai: Map<string, TrangThaiBuoc>; tenAgent: Map<string, string>; tokenBuoc: Map<string, Token>; tinh: Map<string, TinhBuoc> }>({
  thuTu: new Map(),
  trangThai: new Map(),
  tinh: new Map(),
  tenAgent: new Map(),
  tokenBuoc: new Map(),
});

const MAU: Record<TrangThaiBuoc, { vien: string; nhan: string; chu: string }> = {
  xong: { vien: "border-[#1b9e57]", nhan: "bg-[#e8f5ee] text-[#1b9e57]", chu: "Đã xong" },
  loi: { vien: "border-[#d93a3a]", nhan: "bg-[#fbeaea] text-[#d93a3a]", chu: "Lỗi" },
  choDuyet: { vien: "border-[#6b4fd8]", nhan: "bg-[#efeafd] text-[#6b4fd8]", chu: "Chờ duyệt" },
  lamLai: { vien: "border-cam", nhan: "bg-cam-nen text-cam-dam", chu: "Làm lại" },
  tiep: { vien: "border-cam", nhan: "bg-cam-nen text-cam-dam", chu: "Làm tiếp" },
  cho: { vien: "border-vien-ro", nhan: "bg-nen-noi text-chu-phu", chu: "Chưa tới" },
};

function NutBuocView({ data, selected }: NodeProps<NutBuoc>) {
  const { thuTu, trangThai, tenAgent, tokenBuoc, tinh } = useContext(BoiCanh);
  const soVong = Object.values(tinh.get(data.b.id)?.vong ?? {}).reduce((a, n) => a + n, 0);
  const b = data.b;
  const tt = trangThai.get(b.id);
  const tk = tokenBuoc.get(b.id);
  return (
    <div className={`w-[220px] rounded-xl border-2 bg-nen px-3.5 py-3 shadow-sm ${tt ? MAU[tt].vien : "border-vien-ro"} ${selected ? "ring-2 ring-nhan/40" : ""}`}>
      <Handle type="target" position={Position.Left} className="!h-3 !w-3 !border-2 !border-nen !bg-nhan" />
      <div className="flex items-center gap-2">
        <span className="so flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-nhan text-[12px] font-bold text-white">{thuTu.get(b.id) ?? "–"}</span>
        <p className="min-w-0 truncate text-[14px] font-semibold">{b.ten}</p>
      </div>
      <p className="mt-1.5 truncate text-[12px] text-chu-phu">{b.agent ? (tenAgent.get(b.agent) ?? "Agent đã xoá") : "Chưa giao agent"}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {b.duyet && <span className="rounded bg-nen-noi px-1.5 py-0.5 text-[11px] font-semibold text-nhan">Người duyệt</span>}
        {tt && <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${MAU[tt].nhan}`}>{MAU[tt].chu}</span>}
        {soVong > 0 && <span className="rounded bg-cam-nen px-1.5 py-0.5 text-[11px] font-semibold text-cam-dam">Trả về {soVong} lần</span>}
        {tk && <span className="so rounded bg-nen-noi px-1.5 py-0.5 text-[11px] font-semibold text-chu-phu">{docSoToken(tokenMoi(tk))} token</span>}
      </div>
      <Handle type="source" position={Position.Right} className="!h-3 !w-3 !border-2 !border-nen !bg-cam" />
      {/* Điểm neo ẩn ở đáy cho mũi tên vòng sửa, để nét đứt đi vòng phía dưới, không đè lên mũi tên chính */}
      <Handle id="vong-ra" type="source" position={Position.Bottom} isConnectable={false} className="!h-1 !min-h-0 !w-1 !min-w-0 !border-0 !bg-transparent" />
      <Handle id="vong-vao" type="target" position={Position.Bottom} isConnectable={false} className="!h-1 !min-h-0 !w-1 !min-w-0 !border-0 !bg-transparent" />
    </div>
  );
}
const LOAI_NUT = { buoc: NutBuocView };

const thanhNut = (b: Buoc): NutBuoc => ({ id: b.id, type: "buoc", position: { x: b.x, y: b.y }, data: { b } });
const thanhCanh = (buoc: Buoc[]): Edge[] =>
  buoc.flatMap((b) => b.sau.map((s) => ({ id: `${s}>${b.id}`, source: s, target: b.id, markerEnd: { type: "arrowclosed" as const }, style: { strokeWidth: 2 } })));
// Mỗi vòng sửa một làn riêng bên dưới mọi bước, để nét đứt và nhãn không đè lên bước hay lên nhau
const canhVong = (nodes: NutBuoc[]): Edge[] => {
  const day = nodes.reduce((m, n) => Math.max(m, n.position.y), 0);
  const viTri = new Map(nodes.map((n) => [n.id, n.position.y]));
  let lan = 0;
  return nodes.flatMap((n) =>
    (n.data.b.vongSua ?? []).map((v) => ({
      id: `v:${n.id}>${v.den}`,
      source: n.id,
      target: v.den,
      sourceHandle: "vong-ra",
      targetHandle: "vong-vao",
      type: "smoothstep",
      pathOptions: { offset: day - Math.max(n.position.y, viTri.get(v.den) ?? 0) + 36 + 30 * lan++, borderRadius: 12 },
      animated: true,
      deletable: false,
      selectable: false,
      focusable: false,
      label: `${v.khi || "phải sửa"} · tối đa ${v.toiDa}`,
      labelStyle: { fill: "#c25f0a", fontSize: 11, fontWeight: 600 },
      labelBgStyle: { fill: "#fff4ea" },
      style: { stroke: "#f58220", strokeWidth: 2, strokeDasharray: "6 4" },
      markerEnd: { type: "arrowclosed" as const, color: "#f58220" },
    })),
  );
};
// Ghép nút + mũi tên trên sơ đồ thành danh sách bước để lưu (mũi tên vòng sửa không tính)
const thanhBuoc = (nodes: NutBuoc[], edges: Edge[]): Buoc[] =>
  nodes.map((n) => ({ ...n.data.b, x: Math.round(n.position.x), y: Math.round(n.position.y), sau: edges.filter((e) => e.target === n.id).map((e) => e.source) }));

const gio = (t: number) => new Date(t * 1000).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "numeric", timeZone: "Asia/Ho_Chi_Minh" });
const maMoi = () => Math.random().toString(36).slice(2, 8);

// Gom nhật ký theo lần chạy, mới nhất lên đầu
function gomLanChay(nk: DongNk[]) {
  const m = new Map<string, DongNk[]>();
  for (const l of nk) if (l.lanChay) m.set(l.lanChay, [...(m.get(l.lanChay) ?? []), l]);
  return [...m].map(([ma, ds]) => ({ ma, ds: ds.sort((a, b) => a.t - b.t) })).sort((a, b) => b.ds[b.ds.length - 1].t - a.ds[a.ds.length - 1].t);
}

export function BanVeQuyTrinh({ qt, agent, nk, lanDau, viec, baiHoc }: { qt: QuyTrinh; agent: AgentGon[]; nk: DongNk[]; lanDau: string | null; viec: ViecGon[]; baiHoc: BaiHoc[] }) {
  const duocSua = useDuocSua();
  const router = useRouter();
  const [nodes, setNodes, onNodesChange] = useNodesState<NutBuoc>(qt.buoc.map(thanhNut));
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(thanhCanh(qt.buoc));
  const [ten, setTen] = useState(qt.ten);
  const [moTa, setMoTa] = useState(qt.moTa);
  const [lich, setLich] = useState<Lich>(qt.lich ?? { bat: false, thu: [1], gio: 8, deBai: "" });
  const [chayNen, setChayNen] = useState(qt.chayNen === true);
  const [doi, setDoi] = useState(false);
  const [dang, setDang] = useState(false);
  const [baoLoi, setBaoLoi] = useState<string | null>(null);
  const cacLan = useMemo(() => gomLanChay(nk), [nk]);
  const [lan, setLan] = useState<string | null>(lanDau ?? cacLan[0]?.ma ?? null);

  const tenAgent = useMemo(() => new Map(agent.map((a) => [a.id, a.ten])), [agent]);
  const buocHien = useMemo(() => thanhBuoc(nodes, edges), [nodes, edges]);
  const thuTu = useMemo(() => new Map(sapThuTu(buocHien).map((b, i) => [b.id, i + 1])), [buocHien]);
  const lanChon = cacLan.find((l) => l.ma === lan) ?? null;

  // Trạng thái từng bước trong lần chạy đang chọn: tính cả vòng sửa và người duyệt (lib/quy-trinh-chung)
  const tinh = useMemo(() => (lanChon ? tinhLanChay(buocHien, lanChon.ds) : new Map<string, TinhBuoc>()), [lanChon, buocHien]);
  const trangThai = useMemo(() => new Map([...tinh].map(([id, x]) => [id, x.trangThai])), [tinh]);
  const vong = useMemo(() => canhVong(nodes), [nodes]);
  // Token từng bước trong lần chạy đang chọn (cộng cả các lần chạy lại của bước đó)
  const tokenBuoc = useMemo(() => {
    const m = new Map<string, Token>();
    for (const l of lanChon?.ds ?? []) {
      if (!l.buoc || !l.token) continue;
      m.set(l.buoc, congToken([m.get(l.buoc), l.token])!);
    }
    return m;
  }, [lanChon]);

  // Lần chạy còn mới thì tự tải lại mỗi 20 giây để thấy agent làm tới đâu
  const moiNhat = cacLan[0]?.ds.at(-1)?.t ?? 0;
  useEffect(() => {
    if (doi) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible" && Date.now() / 1000 - moiNhat < 3600) router.refresh();
    }, 20000);
    return () => clearInterval(id);
  }, [doi, moiNhat, router]);

  const chon = nodes.find((n) => n.selected) ?? null;
  const suaBuoc = (id: string, sua: Partial<Buoc>) => {
    setNodes((ns) => ns.map((n) => (n.id === id ? { ...n, data: { b: { ...n.data.b, ...sua } } } : n)));
    setDoi(true);
  };
  const noi = (c: Connection) => {
    if (!c.source || !c.target || c.source === c.target) return;
    const thu = addEdge({ ...c, markerEnd: { type: "arrowclosed" }, style: { strokeWidth: 2 } }, edges);
    if (sapThuTu(thanhBuoc(nodes, thu)).length !== nodes.length) {
      setBaoLoi("Không nối được: mũi tên này tạo vòng lặp. Muốn quay lại sửa thì chọn bước kiểm tra rồi thêm Vòng sửa ở khung bên phải.");
      return;
    }
    setBaoLoi(null);
    setEdges(thu);
    setDoi(true);
  };
  const themBuoc = () => {
    const maxX = nodes.reduce((m, n) => Math.max(m, n.position.x), -280);
    const b: Buoc = { id: maMoi(), ten: "Bước mới", agent: "", sau: [], duyet: false, huongDan: "", x: maxX + 280, y: 0, dauVao: "", dauRa: "", vongSua: [] };
    setNodes((ns) => [...ns.map((n) => ({ ...n, selected: false })), { ...thanhNut(b), selected: true }]);
    setDoi(true);
  };
  const xoaBuoc = (id: string) => {
    // Xoá bước thì gỡ luôn các vòng sửa quay về bước đó
    setNodes((ns) => ns.filter((n) => n.id !== id).map((n) => ({ ...n, data: { b: { ...n.data.b, vongSua: (n.data.b.vongSua ?? []).filter((v) => v.den !== id) } } })));
    setEdges((es) => es.filter((e) => e.source !== id && e.target !== id));
    setDoi(true);
  };
  const xep = () => {
    const moi = new Map(xepTuDong(buocHien).map((b) => [b.id, b]));
    setNodes((ns) => ns.map((n) => ({ ...n, position: { x: moi.get(n.id)!.x, y: moi.get(n.id)!.y } })));
    setDoi(true);
  };
  const luu = async () => {
    setDang(true);
    setBaoLoi(null);
    const r = await fetch("/quy-trinh/luu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: qt.id, ten, moTa, buoc: buocHien, lich, chayNen }) });
    const kq = (await r.json().catch(() => ({}))) as { loi?: string };
    setDang(false);
    if (!r.ok) return setBaoLoi(kq.loi ?? "Chưa lưu được, thử lại sau.");
    setDoi(false);
    router.refresh();
  };
  const xoaQuyTrinh = async () => {
    if (!(await hoiXacNhan({ tieuDe: `Xoá quy trình "${qt.ten}"?`, chiTiet: "Nhật ký chạy vẫn giữ nguyên.", nut: "Xoá quy trình", nguyHiem: true }))) return;
    const r = await fetch("/quy-trinh/luu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: qt.id, xoa: true }) });
    if (r.ok) router.push("/quy-trinh");
  };
  const chonLan = (ma: string) => {
    setLan(ma);
    history.replaceState(null, "", `?lan=${encodeURIComponent(ma)}`);
  };

  const o = "w-full rounded-md border border-vien bg-nen px-3 py-2 text-[14px] outline-none focus:border-nhan";
  const nhan = "mb-1 block text-[12px] font-semibold text-chu-phu";

  return (
    <BoiCanh.Provider value={{ thuTu, trangThai, tenAgent, tokenBuoc, tinh }}>
      {duocSua && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <button onClick={themBuoc} className="rounded-md bg-nen-noi px-4 py-2 text-[14px] font-semibold hover:text-nhan">
            + Thêm bước
          </button>
          <button onClick={xep} className="rounded-md bg-nen-noi px-4 py-2 text-[14px] font-semibold hover:text-nhan">
            Xếp tự động
          </button>
          <button disabled={!doi || dang} onClick={luu} className="rounded-md bg-nhan px-5 py-2 text-[14px] font-semibold text-white hover:bg-nhan-dam disabled:opacity-40">
            {dang ? "Đang lưu…" : doi ? "Lưu thay đổi" : "Đã lưu"}
          </button>
          {doi && (
            <button onClick={() => location.reload()} className="px-2 text-[14px] text-chu-phu hover:text-chu">
              Bỏ thay đổi
            </button>
          )}
          <span className="text-[13px] text-chu-phu">Kéo chấm cam sang chấm xanh để nối bước · chọn mũi tên rồi bấm Delete để gỡ · nét đứt cam là vòng sửa</span>
        </div>
      )}
      {baoLoi && <p className="mb-3 rounded-md bg-[#fbeaea] px-3 py-2 text-[14px] text-[#d93a3a]">{baoLoi}</p>}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="h-[560px] overflow-hidden rounded-xl border border-vien bg-nen-phu">
          <ReactFlow
            nodes={nodes}
            edges={[...edges, ...vong]}
            nodeTypes={LOAI_NUT}
            onNodesChange={(c) => {
              onNodesChange(c);
              if (c.some((x) => x.type === "position" || x.type === "remove")) setDoi(true);
            }}
            onEdgesChange={(c) => {
              onEdgesChange(c);
              if (c.some((x) => x.type === "remove")) setDoi(true);
            }}
            onConnect={noi}
            nodesDraggable={duocSua}
            nodesConnectable={duocSua}
            deleteKeyCode={duocSua ? ["Backspace", "Delete"] : null}
            fitView
            fitViewOptions={{ padding: 0.15, minZoom: 0.7 }}
            minZoom={0.3}
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={20} />
            <Controls showInteractive={false} />
            <MiniMap pannable zoomable className="max-sm:hidden" />
          </ReactFlow>
        </div>

        <aside className="rounded-xl border border-vien p-4">
          {chon ? (
            duocSua ? (
              <div className="space-y-3">
                <p className="text-[12px] font-semibold text-cam-dam">Bước {thuTu.get(chon.id)}</p>
                <label className="block">
                  <span className={nhan}>Tên bước</span>
                  <input value={chon.data.b.ten} onChange={(e) => suaBuoc(chon.id, { ten: e.target.value })} className={o} />
                </label>
                <label className="block">
                  <span className={nhan}>Agent làm bước này</span>
                  <select value={chon.data.b.agent} onChange={(e) => suaBuoc(chon.id, { agent: e.target.value })} className={o}>
                    <option value="">Chưa giao</option>
                    {agent.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.ten} · {a.trangThai}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex items-center gap-2 text-[14px]">
                  <input type="checkbox" checked={chon.data.b.duyet} onChange={(e) => suaBuoc(chon.id, { duyet: e.target.checked })} />
                  Người duyệt xong mới làm bước kế
                </label>
                <label className="block">
                  <span className={nhan}>Dặn agent (agent đọc khi tới bước này)</span>
                  <textarea rows={4} value={chon.data.b.huongDan} onChange={(e) => suaBuoc(chon.id, { huongDan: e.target.value })} className={o} />
                </label>
                <label className="block">
                  <span className={nhan}>Đầu vào (cần gì từ bước trước)</span>
                  <textarea rows={2} value={chon.data.b.dauVao ?? ""} onChange={(e) => suaBuoc(chon.id, { dauVao: e.target.value })} className={o} placeholder="Ví dụ: kịch bản đã duyệt, bảng số liệu" />
                </label>
                <label className="block">
                  <span className={nhan}>Đầu ra (bước này giao gì)</span>
                  <textarea rows={2} value={chon.data.b.dauRa ?? ""} onChange={(e) => suaBuoc(chon.id, { dauRa: e.target.value })} className={o} placeholder="Ví dụ: tệp MP4 1080p, link báo cáo" />
                </label>
                <label className="block">
                  <span className={nhan}>Duyệt xong thì lưu kết quả vào Tài liệu, thư mục</span>
                  <input value={chon.data.b.luuTaiLieu ?? ""} onChange={(e) => suaBuoc(chon.id, { luuTaiLieu: e.target.value })} className={o} placeholder="Bỏ trống là không lưu. Ví dụ: Khảo sát đối thủ" />
                </label>
                <SuaVongSua b={chon.data.b} truoc={sapThuTu(buocHien).filter((x) => cacBuocTruoc(buocHien, chon.id).has(x.id))} sua={(vongSua) => suaBuoc(chon.id, { vongSua })} o={o} nhan={nhan} />
                <p className="text-[12px] text-chu-phu">Mã bước (agent ghi khi báo cáo): <code className="rounded bg-nen-noi px-1">{chon.id}</code></p>
                <button onClick={() => xoaBuoc(chon.id)} className="text-[13px] font-semibold text-[#d93a3a] hover:underline">
                  Xoá bước này
                </button>
              </div>
            ) : (
              <div>
                <p className="text-[12px] font-semibold text-cam-dam">Bước {thuTu.get(chon.id)}</p>
                <p className="mt-1 font-semibold">{chon.data.b.ten}</p>
                <p className="mt-1 text-[14px] text-chu-phu">{chon.data.b.agent ? tenAgent.get(chon.data.b.agent) : "Chưa giao agent"}</p>
                {chon.data.b.huongDan && <p className="mt-3 text-[14px] whitespace-pre-wrap">{chon.data.b.huongDan}</p>}
                {chon.data.b.dauVao && <p className="mt-2 text-[13px]"><b>Đầu vào:</b> {chon.data.b.dauVao}</p>}
                {chon.data.b.dauRa && <p className="mt-1 text-[13px]"><b>Đầu ra:</b> {chon.data.b.dauRa}</p>}
                {(chon.data.b.vongSua ?? []).map((v) => (
                  <p key={v.den} className="mt-1 text-[13px] text-cam-dam">
                    Vòng sửa: {v.khi || "phải sửa"} thì quay về &ldquo;{buocHien.find((x) => x.id === v.den)?.ten}&rdquo;, tối đa {v.toiDa} vòng
                  </p>
                ))}
                {chon.data.b.agent && (
                  <Link href={`/so-agent/${chon.data.b.agent}`} className="mt-3 inline-block text-[14px] font-semibold text-nhan hover:underline">
                    Xem agent trong Sổ →
                  </Link>
                )}
              </div>
            )
          ) : duocSua ? (
            <div className="space-y-3">
              <label className="block">
                <span className={nhan}>Tên quy trình</span>
                <input
                  value={ten}
                  onChange={(e) => {
                    setTen(e.target.value);
                    setDoi(true);
                  }}
                  className={o}
                />
              </label>
              <label className="block">
                <span className={nhan}>Mô tả</span>
                <textarea
                  rows={3}
                  value={moTa}
                  onChange={(e) => {
                    setMoTa(e.target.value);
                    setDoi(true);
                  }}
                  className={o}
                />
              </label>
              <SuaLich
                lich={lich}
                sua={(x) => {
                  setLich({ ...lich, ...x });
                  setDoi(true);
                }}
                o={o}
                nhan={nhan}
              />
              <label className="flex items-start gap-2 rounded-md border border-vien p-3 text-[14px]">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={chayNen}
                  onChange={(e) => {
                    setChayNen(e.target.checked);
                    setDoi(true);
                  }}
                />
                <span>
                  <span className="font-semibold">Cho bộ chạy nền tự làm</span>
                  <span className="block text-[12px] text-chu-phu">Chỉ bật khi mọi bước làm được trên máy mà không cần đăng nhập trang nào và không đăng gì ra ngoài. Tắt thì việc trong hộp chờ bạn làm trong chat.</span>
                </span>
              </label>
              <p className="text-[13px] text-chu-phu">Bấm vào một bước trên sơ đồ để sửa tên, agent, điểm duyệt, lời dặn, đầu vào, đầu ra và vòng sửa.</p>
              <p className="text-[12px] text-chu-phu">
                Mã quy trình (agent dùng để đọc): <code className="rounded bg-nen-noi px-1">{qt.id}</code>
              </p>
              <button onClick={xoaQuyTrinh} className="text-[13px] font-semibold text-[#d93a3a] hover:underline">
                Xoá quy trình
              </button>
            </div>
          ) : (
            <p className="text-[14px] text-chu-phu">Bấm vào một bước để xem agent và lời dặn của bước đó.</p>
          )}
        </aside>
      </div>

      <HopViec qtId={qt.id} viec={viec} duocSua={duocSua} chonLan={chonLan} chayNen={qt.chayNen === true} />
      <SoBaiHoc qtId={qt.id} baiHoc={baiHoc} buoc={sapThuTu(buocHien)} duocSua={duocSua} />
      <HoiThoai
        qtId={qt.id}
        buoc={buocHien}
        duocSua={duocSua}
        cacLan={cacLan}
        lan={lanChon}
        chonLan={chonLan}
        tenAgent={tenAgent}
        tenBuoc={new Map(buocHien.map((b) => [b.id, b.ten]))}
        tong={buocHien.length}
        tinh={tinh}
        trangThai={trangThai}
        tokenBuoc={tokenBuoc}
      />
    </BoiCanh.Provider>
  );
}

const TEN_THU = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
// Lịch tự giao việc định kỳ cho quy trình (bộ chạy nền nhận ở lần thức dậy sau giờ hẹn)
function SuaLich({ lich, sua, o, nhan }: { lich: Lich; sua: (x: Partial<Lich>) => void; o: string; nhan: string }) {
  return (
    <div className="rounded-md border border-vien p-3">
      <label className="flex items-center gap-2 text-[14px] font-semibold">
        <input type="checkbox" checked={lich.bat} onChange={(e) => sua({ bat: e.target.checked })} />
        Tự giao việc theo lịch
      </label>
      {lich.bat && (
        <div className="mt-2 space-y-2">
          <div className="flex gap-1 text-[12px] font-semibold">
            {(["tuan", "thang"] as const).map((k) => (
              <button key={k} onClick={() => sua({ kieu: k })} className={`rounded px-2 py-1 ${(lich.kieu ?? "tuan") === k ? "bg-nhan text-white" : "bg-nen-noi text-chu-phu"}`}>
                {k === "tuan" ? "Hằng tuần" : "Hằng tháng"}
              </button>
            ))}
          </div>
          {lich.kieu === "thang" ? (
            <label className="flex items-center gap-2 text-[13px]">
              Ngày
              <input type="number" min={1} max={28} value={lich.ngay ?? 1} onChange={(e) => sua({ ngay: Math.max(1, Math.min(28, Number(e.target.value) || 1)) })} className={`${o} w-16`} />
              mỗi tháng (1–28)
            </label>
          ) : (
            <div className="flex flex-wrap gap-1">
              {TEN_THU.map((t, i) => (
                <button
                  key={t}
                  onClick={() => sua({ thu: lich.thu.includes(i) ? lich.thu.filter((x) => x !== i) : [...lich.thu, i].sort() })}
                  className={`rounded px-2 py-1 text-[12px] font-semibold ${lich.thu.includes(i) ? "bg-nhan text-white" : "bg-nen-noi text-chu-phu"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
          <label className="flex items-center gap-2 text-[13px]">
            Lúc
            <input type="number" min={0} max={23} value={lich.gio} onChange={(e) => sua({ gio: Math.max(0, Math.min(23, Number(e.target.value) || 0)) })} className={`${o} w-16`} />
            giờ (giờ Việt Nam)
          </label>
          <label className="block">
            <span className={nhan}>Đề bài mỗi lần</span>
            <textarea rows={2} value={lich.deBai} onChange={(e) => sua({ deBai: e.target.value })} className={o} placeholder="Ví dụ: soát lại phí và lãi margin của TCBS" />
          </label>
        </div>
      )}
    </div>
  );
}

const CHU_VIEC: Record<string, { chu: string; mau: string }> = {
  cho: { chu: "Chờ bộ chạy", mau: "bg-cam-nen text-cam-dam" },
  dang: { chu: "Đang làm", mau: "bg-[#e8f0fb] text-nhan" },
  xong: { chu: "Đã làm", mau: "bg-[#e8f5ee] text-[#1b9e57]" },
  loi: { chu: "Lỗi", mau: "bg-[#fbeaea] text-[#d93a3a]" },
};
const NGUON_VIEC: Record<string, string> = { giao: "Giao trên Hub", duyet: "Sau khi duyệt", lich: "Theo lịch" };

const NGUON_BAI_HOC: Record<string, string> = { "tra-ve": "Người duyệt trả về", fix: "Bước kiểm tra trả về", agent: "Agent rút ra", tay: "Người quản lý ghi" };

// Sổ bài học: lỗi đã gặp theo từng bước; agent đọc trước khi làm bước đó
function SoBaiHoc({ qtId, baiHoc, buoc, duocSua }: { qtId: string; baiHoc: BaiHoc[]; buoc: Buoc[]; duocSua: boolean }) {
  const router = useRouter();
  const [mo, setMo] = useState(false);
  const [dangSua, setDangSua] = useState<string | null>(null);
  const [noiDung, setNoiDung] = useState("");
  const [buocMoi, setBuocMoi] = useState(buoc[0]?.id ?? "");
  const [moi, setMoi] = useState("");
  const [loi, setLoi] = useState<string | null>(null);
  const gui = async (body: object) => {
    setLoi(null);
    const r = await fetch("/quy-trinh/bai-hoc", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ duAn: qtId, ...body }) });
    const kq = (await r.json().catch(() => ({}))) as { loi?: string };
    if (!r.ok) {
      setLoi(kq.loi ?? "Chưa lưu được.");
      return false;
    }
    router.refresh();
    return true;
  };
  const coBai = buoc.filter((b) => baiHoc.some((h) => h.buoc === b.id));
  return (
    <section className="mt-8 rounded-xl border border-vien p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">Sổ bài học ({baiHoc.length})</h2>
        <p className="text-[13px] text-chu-phu">Hub tự ghi mỗi lần bị trả về hoặc phải sửa; agent đọc bài học của bước trước khi làm. Ghim cái quan trọng, xoá cái đã lỗi thời.</p>
      </div>
      {coBai.map((b) => (
        <div key={b.id} className="mt-3">
          <p className="text-[13px] font-semibold text-cam-dam">{b.ten}</p>
          <ul className="mt-1 space-y-1.5">
            {baiHoc
              .filter((h) => h.buoc === b.id)
              .map((h) => (
                <li key={h.id} className="rounded-md border border-vien px-3 py-2 text-[14px]">
                  {dangSua === h.id ? (
                    <div className="space-y-2">
                      <textarea rows={2} value={noiDung} onChange={(e) => setNoiDung(e.target.value)} className="w-full rounded-md border border-vien bg-nen px-3 py-2 text-[14px] outline-none focus:border-nhan" />
                      <div className="flex gap-3 text-[13px]">
                        <button onClick={async () => (await gui({ id: h.id, noiDung })) && setDangSua(null)} className="font-semibold text-nhan">
                          Lưu
                        </button>
                        <button onClick={() => setDangSua(null)} className="text-chu-phu">
                          Thôi
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="break-words">
                        {h.ghim && <b className="text-cam-dam">[Ghim] </b>}
                        {h.noiDung}
                      </p>
                      <p className="mt-1 flex flex-wrap gap-x-3 text-[12px] text-chu-phu">
                        <span>
                          {NGUON_BAI_HOC[h.nguon] ?? h.nguon} · gặp {h.dem} lần · {gio(h.t)}
                          {h.lanChay && ` · ${h.lanChay}`}
                        </span>
                        {duocSua && (
                          <>
                            <button onClick={() => gui({ id: h.id, ghim: !h.ghim })} className="font-semibold text-nhan hover:underline">
                              {h.ghim ? "Bỏ ghim" : "Ghim"}
                            </button>
                            <button
                              onClick={() => {
                                setDangSua(h.id);
                                setNoiDung(h.noiDung);
                              }}
                              className="font-semibold text-nhan hover:underline"
                            >
                              Sửa
                            </button>
                            <button onClick={async () => (await hoiXacNhan({ tieuDe: "Xoá bài học này?", nut: "Xoá", nguyHiem: true })) && void gui({ id: h.id, xoa: true })} className="font-semibold text-[#d93a3a] hover:underline">
                              Xoá
                            </button>
                          </>
                        )}
                      </p>
                    </>
                  )}
                </li>
              ))}
          </ul>
        </div>
      ))}
      {!baiHoc.length && <p className="mt-2 text-[14px] text-chu-phu">Chưa có bài học nào. Khi một bước bị trả về hoặc phải sửa, góp ý sẽ tự vào đây.</p>}
      {duocSua &&
        (mo ? (
          <div className="mt-3 grid gap-2 md:grid-cols-[200px_1fr_auto]">
            <select value={buocMoi} onChange={(e) => setBuocMoi(e.target.value)} className="h-fit rounded-md border border-vien bg-nen px-3 py-2 text-[14px]">
              {buoc.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.ten}
                </option>
              ))}
            </select>
            <textarea rows={2} value={moi} onChange={(e) => setMoi(e.target.value)} placeholder="Ví dụ: số liệu phí phải ghi rõ đã gồm phí Sở hay chưa" className="rounded-md border border-vien bg-nen px-3 py-2 text-[14px] outline-none focus:border-nhan" />
            <button
              disabled={!moi.trim()}
              onClick={async () => {
                if (await gui({ buoc: buocMoi, noiDung: moi })) {
                  setMoi("");
                  setMo(false);
                }
              }}
              className="h-fit rounded-md bg-nhan px-5 py-2 text-[14px] font-semibold text-white disabled:opacity-40"
            >
              Thêm
            </button>
          </div>
        ) : (
          <button onClick={() => setMo(true)} className="mt-3 text-[13px] font-semibold text-nhan hover:underline">
            + Thêm bài học
          </button>
        ))}
      {loi && <p className="mt-2 text-[13px] text-[#d93a3a]">{loi}</p>}
    </section>
  );
}

// Hộp việc: giao việc mới và xem bộ chạy nền đã nhận / làm tới đâu
function HopViec({ qtId, viec, duocSua, chonLan, chayNen }: { qtId: string; viec: ViecGon[]; duocSua: boolean; chonLan: (ma: string) => void; chayNen: boolean }) {
  const router = useRouter();
  const [deBai, setDeBai] = useState("");
  const [ma, setMa] = useState("");
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState<string | null>(null);
  const giao = async () => {
    const d = new Date();
    const hai = (n: number) => String(n).padStart(2, "0");
    const lanChay = ma.trim() || `${qtId.slice(0, 20)}-${hai(d.getDate())}${hai(d.getMonth() + 1)}-${hai(d.getHours())}${hai(d.getMinutes())}`;
    setDang(true);
    setBao(null);
    const r = await fetch("/quy-trinh/giao-viec", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ duAn: qtId, deBai, lanChay }) });
    const kq = (await r.json().catch(() => ({}))) as { loi?: string; lanChay?: string };
    setDang(false);
    if (!r.ok) return setBao(kq.loi ?? "Chưa giao được, thử lại.");
    setDeBai("");
    setMa("");
    setBao(chayNen ? `Đã giao việc ${kq.lanChay}. Bộ chạy trên máy sẽ nhận ở lần thức dậy kế tiếp.` : `Đã giao việc ${kq.lanChay}. Mở Claude Code ở F:\\MAPS để làm.`);
    router.refresh();
  };
  return (
    <section className="mt-8 rounded-xl border border-vien p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">Hộp việc</h2>
        <p className="text-[13px] text-chu-phu">
          {chayNen
            ? "Bộ chạy nền trên máy thức dậy đầu mỗi giờ (8h–18h, mọi ngày), nhận việc ở đây và làm tới bước cần duyệt."
            : "Quy trình này làm trong chat: mở Claude Code ở thư mục F:\\MAPS và gõ “Làm việc trong hộp của quy trình " + qtId + "”."}
        </p>
      </div>
      {duocSua && (
        <div className="mt-3 grid gap-2 md:grid-cols-[1fr_220px_auto]">
          <textarea rows={2} value={deBai} onChange={(e) => setDeBai(e.target.value)} placeholder="Đề bài, ví dụ: Khảo sát SSI, phí giao dịch trực tuyến so với MAS" className="rounded-md border border-vien bg-nen px-3 py-2 text-[14px] outline-none focus:border-nhan" />
          <input value={ma} onChange={(e) => setMa(e.target.value)} placeholder="Mã lần chạy (bỏ trống tự đặt)" className="h-fit rounded-md border border-vien bg-nen px-3 py-2 text-[14px] outline-none focus:border-nhan" />
          <button disabled={dang || !deBai.trim()} onClick={giao} className="h-fit rounded-md bg-nhan px-5 py-2 text-[14px] font-semibold text-white hover:bg-nhan-dam disabled:opacity-40">
            {dang ? "Đang giao…" : "Giao việc"}
          </button>
        </div>
      )}
      {bao && <p className="mt-2 text-[13px] text-chu-phu">{bao}</p>}
      <ul className="mt-3 space-y-1.5">
        {viec.map((v) => (
          <li key={v.id} className="flex flex-wrap items-start gap-x-3 gap-y-1 border-t border-vien pt-2 text-[13px]">
            <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${CHU_VIEC[v.trangThai]?.mau ?? ""}`}>{CHU_VIEC[v.trangThai]?.chu ?? v.trangThai}</span>
            <button onClick={() => chonLan(v.lanChay)} className="font-semibold text-nhan hover:underline">
              {v.lanChay}
            </button>
            <span className="text-chu-phu">
              {NGUON_VIEC[v.nguon] ?? v.nguon} · {gio(v.t)}
            </span>
            <span className="basis-full whitespace-pre-wrap">{v.deBai}</span>
            {v.ketQua && <span className="basis-full text-chu-phu">Kết quả: {v.ketQua}</span>}
          </li>
        ))}
        {!viec.length && <li className="text-[14px] text-chu-phu">Chưa có việc nào.</li>}
      </ul>
    </section>
  );
}

// Sửa các vòng sửa của một bước: kết luận phải sửa thì quay về bước nào, tối đa mấy vòng
function SuaVongSua({ b, truoc, sua, o, nhan }: { b: Buoc; truoc: Buoc[]; sua: (v: Buoc["vongSua"]) => void; o: string; nhan: string }) {
  const ds = b.vongSua ?? [];
  const doi = (i: number, x: Partial<NonNullable<Buoc["vongSua"]>[number]>) => sua(ds.map((v, j) => (j === i ? { ...v, ...x } : v)));
  const conLai = truoc.filter((t) => !ds.some((v) => v.den === t.id));
  return (
    <div>
      <span className={nhan}>Vòng sửa (bước này kết luận phải sửa thì quay về đâu)</span>
      {ds.map((v, i) => (
        <div key={i} className="mb-2 space-y-1.5 rounded-md border border-cam-nhat bg-cam-nen p-2">
          <select value={v.den} onChange={(e) => doi(i, { den: e.target.value })} className={o}>
            {truoc.map((t) => (
              <option key={t.id} value={t.id} disabled={t.id !== v.den && ds.some((x) => x.den === t.id)}>
                Quay về: {t.ten}
              </option>
            ))}
          </select>
          <input value={v.khi} onChange={(e) => doi(i, { khi: e.target.value })} placeholder="Khi nào (ví dụ: QC ra FIX)" className={o} />
          <div className="flex items-center gap-2 text-[13px]">
            Tối đa
            <input type="number" min={1} max={5} value={v.toiDa} onChange={(e) => doi(i, { toiDa: Math.max(1, Math.min(5, Number(e.target.value) || 1)) })} className={`${o} w-16`} />
            vòng, quá thì chờ người quyết
            <button onClick={() => sua(ds.filter((_, j) => j !== i))} className="ml-auto font-semibold text-[#d93a3a] hover:underline">
              Gỡ
            </button>
          </div>
        </div>
      ))}
      {conLai.length ? (
        <button onClick={() => sua([...ds, { den: conLai.at(-1)!.id, khi: "", toiDa: 2 }])} className="text-[13px] font-semibold text-nhan hover:underline">
          + Thêm vòng sửa
        </button>
      ) : (
        !ds.length && <p className="text-[12px] text-chu-phu">Bước đầu tiên không có bước nào phía trước để quay về.</p>
      )}
    </div>
  );
}

// Nút Duyệt / Trả về cho một bước đang chờ duyệt
function KhungDuyet({ qtId, lan, b, x }: { qtId: string; lan: string; b: Buoc; x: TinhBuoc }) {
  const router = useRouter();
  const [traVe, setTraVe] = useState(false);
  const [gopY, setGopY] = useState("");
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const gui = async (duyet: boolean) => {
    setDang(true);
    setLoi(null);
    const r = await fetch("/quy-trinh/duyet", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ duAn: qtId, lanChay: lan, buoc: b.id, duyet, gopY }) });
    const kq = (await r.json().catch(() => ({}))) as { loi?: string };
    setDang(false);
    if (!r.ok) return setLoi(kq.loi ?? "Chưa gửi được, thử lại.");
    setTraVe(false);
    setGopY("");
    router.refresh();
  };
  return (
    <div className="rounded-xl border-2 border-[#6b4fd8] bg-[#f7f4ff] p-4">
      <p className="text-[12px] font-semibold tracking-wider text-[#6b4fd8] uppercase">Chờ bạn duyệt</p>
      <p className="mt-1 font-semibold">{b.ten}</p>
      {x.lyDo && x.lyDo !== "Chờ người duyệt" && <p className="mt-1 text-[13px] text-cam-dam">{x.lyDo}</p>}
      {x.ketQua?.ghiChu && <p className="mt-1 text-[14px] break-words">{x.ketQua.ghiChu}</p>}
      {b.luuTaiLieu && <p className="mt-1 text-[13px] text-chu-phu">Bấm Duyệt là bản này tự lưu vào Tài liệu, thư mục “{b.luuTaiLieu}”.</p>}
      {x.ketQua?.tepHub && (
        <a href={`/ket-qua/${x.ketQua.tepHub}`} target="_blank" className="mt-1 mr-3 inline-block text-[13px] font-semibold text-nhan hover:underline">
          Xem kết quả trên Hub →
        </a>
      )}
      {x.ketQua?.link &&
        (/^https?:\/\//i.test(x.ketQua.link) ? (
          <a href={x.ketQua.link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[13px] font-semibold text-nhan hover:underline">
            Mở kết quả →
          </a>
        ) : (
          <p className="mt-1 font-mono text-[12px] break-all text-chu-phu">Tệp: {x.ketQua.link}</p>
        ))}
      {traVe && (
        <textarea
          rows={3}
          value={gopY}
          onChange={(e) => setGopY(e.target.value)}
          placeholder="Góp ý để agent sửa (bắt buộc khi trả về)"
          className="mt-3 w-full rounded-md border border-vien bg-nen px-3 py-2 text-[14px] outline-none focus:border-nhan"
        />
      )}
      {loi && <p className="mt-2 text-[13px] text-[#d93a3a]">{loi}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {!traVe ? (
          <>
            <button disabled={dang} onClick={() => gui(true)} className="rounded-md bg-[#1b9e57] px-4 py-2 text-[14px] font-semibold text-white disabled:opacity-40">
              Duyệt
            </button>
            <button disabled={dang} onClick={() => setTraVe(true)} className="rounded-md bg-nen-noi px-4 py-2 text-[14px] font-semibold hover:text-[#d93a3a]">
              Trả về
            </button>
          </>
        ) : (
          <>
            <button disabled={dang || !gopY.trim()} onClick={() => gui(false)} className="rounded-md bg-[#d93a3a] px-4 py-2 text-[14px] font-semibold text-white disabled:opacity-40">
              Gửi trả về
            </button>
            <button onClick={() => setTraVe(false)} className="px-2 text-[14px] text-chu-phu">
              Thôi
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// Các lần chạy và hội thoại giữa agent trong lần chạy đang chọn
function HoiThoai({
  qtId,
  buoc,
  duocSua,
  tinh,
  cacLan,
  lan,
  chonLan,
  tenAgent,
  tenBuoc,
  tong,
  trangThai,
  tokenBuoc,
}: {
  qtId: string;
  buoc: Buoc[];
  duocSua: boolean;
  tinh: Map<string, TinhBuoc>;
  cacLan: { ma: string; ds: DongNk[] }[];
  lan: { ma: string; ds: DongNk[] } | null;
  chonLan: (ma: string) => void;
  tenAgent: Map<string, string>;
  tenBuoc: Map<string, string>;
  tong: number;
  trangThai: Map<string, TrangThaiBuoc>;
  tokenBuoc: Map<string, Token>;
}) {
  const xong = [...trangThai.values()].filter((t) => t === "xong").length;
  const tongTk = lan ? congToken(lan.ds.map((d) => d.token)) : null;
  const xepTk = [...tokenBuoc].sort((a, b) => tokenMoi(b[1]) - tokenMoi(a[1]));
  const tkMax = xepTk.length ? tokenMoi(xepTk[0][1]) : 0;
  return (
    <section className="mt-8 grid gap-4 lg:grid-cols-[300px_1fr]">
      <div>
        <h2 className="text-lg font-bold">Các lần chạy</h2>
        <p className="text-[13px] text-chu-phu">30 ngày gần đây, mới nhất lên đầu.</p>
        <ul className="mt-3 space-y-1.5">
          {cacLan.map((l) => {
            const coLoi = l.ds.some((d) => !d.ok);
            const tinhL = tinhLanChay(buoc, l.ds);
            const xongL = [...tinhL.values()].filter((x) => x.trangThai === "xong").length;
            const choL = [...tinhL.values()].some((x) => x.trangThai === "choDuyet");
            const tkL = congToken(l.ds.map((d) => d.token));
            return (
              <li key={l.ma}>
                <button
                  onClick={() => chonLan(l.ma)}
                  className={`w-full rounded-lg border px-3 py-2 text-left ${lan?.ma === l.ma ? "border-nhan bg-nen-noi" : "border-vien hover:border-vien-ro"}`}
                >
                  <p className="truncate text-[14px] font-semibold">{l.ma}</p>
                  <p className="text-[12px] text-chu-phu">
                    {gio(l.ds[0].t)} · {xongL}/{tong} bước xong{tkL && <> · {docSoToken(tokenMoi(tkL))} token</>}
                    {choL && <span className="font-semibold text-[#6b4fd8]"> · chờ duyệt</span>}
                    {coLoi && <span className="text-[#d93a3a]"> · có lỗi</span>}
                  </p>
                </button>
              </li>
            );
          })}
          {!cacLan.length && <li className="rounded-lg border border-dashed border-vien-ro p-4 text-[14px] text-chu-phu">Chưa có lần chạy nào. Khi agent chạy quy trình này và báo cáo kèm mã lần chạy, các lần chạy hiện ở đây.</li>}
        </ul>
      </div>
      <div>
        {lan && (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold">Hội thoại của lần chạy {lan.ma}</h2>
              <p className="text-[13px] text-chu-phu">
                {xong}/{tong} bước xong
              </p>
            </div>
            {[...tinh].filter(([, x]) => x.trangThai === "choDuyet").length > 0 && (
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {[...tinh]
                  .filter(([, x]) => x.trangThai === "choDuyet")
                  .map(([id, x]) => {
                    const b = buoc.find((y) => y.id === id)!;
                    return duocSua ? (
                      <KhungDuyet key={id} qtId={qtId} lan={lan.ma} b={b} x={x} />
                    ) : (
                      <p key={id} className="rounded-xl border border-[#6b4fd8] p-3 text-[14px]">
                        <b>{b.ten}</b> đang chờ người duyệt.
                      </p>
                    );
                  })}
              </div>
            )}
            {(() => {
              const lamDuoc = buocLamDuoc(buoc, tinh);
              return lamDuoc.length ? (
                <div className="mt-3 rounded-xl border border-cam-nhat bg-cam-nen p-3 text-[14px]">
                  <b>Agent làm tiếp được:</b> {lamDuoc.map((b) => b.ten).join(", ")}
                  {lamDuoc
                    .map((b) => tinh.get(b.id)?.lyDo)
                    .filter(Boolean)
                    .map((ly, i) => (
                      <span key={i} className="block text-[13px] text-cam-dam">
                        {ly}
                      </span>
                    ))}
                </div>
              ) : null;
            })()}
            {tongTk && (
              <div className="mt-3 rounded-xl border border-vien bg-nen p-4">
                <p className="text-[13px] text-chu-phu">
                  Token lần chạy này: <b className="so text-[15px] text-chu">{docSoToken(tokenMoi(tongTk))}</b> token mới (vào {docSoToken(tongTk.vao)} · ghi cache {docSoToken(tongTk.cacheGhi)} · ra{" "}
                  {docSoToken(tongTk.ra)}) · đọc lại cache {docSoToken(tongTk.cacheDoc)}
                </p>
                <ul className="mt-3 space-y-1.5">
                  {xepTk.map(([id, t]) => (
                    <li key={id} className="grid grid-cols-[minmax(0,180px)_1fr_auto] items-center gap-3 text-[13px]">
                      <span className="truncate">{tenBuoc.get(id) ?? "bước đã xoá"}</span>
                      <span className="h-2 rounded-full bg-nen-noi">
                        <span className="block h-2 rounded-full bg-cam" style={{ width: `${Math.max(3, (tokenMoi(t) / (tkMax || 1)) * 100)}%` }} />
                      </span>
                      <span className="so text-chu-phu">{docSoToken(tokenMoi(t))}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[12px] text-chu-phu">
                  Token mới = vào + ghi cache + ra, là phần tốn chính. Đọc lại cache rẻ khoảng 1/10 nên tách riêng. Bước có thanh dài nhất là chỗ nên tối ưu trước.
                </p>
              </div>
            )}
            <ol className="mt-3 space-y-3">
              {lan.ds.map((l, i) => {
                const ten = tenAgent.get(l.agent) ?? "Agent đã xoá";
                return (
                  <li key={i} className="flex gap-3">
                    <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white ${l.ok ? "bg-nhan" : "bg-[#d93a3a]"}`}>
                      {ten.replace(/^Agent\s+/i, "").slice(0, 1).toUpperCase()}
                    </span>
                    <div
                      className={`min-w-0 flex-1 rounded-xl border px-4 py-2.5 ${l.loai === "duyet" ? (l.ok ? "border-[#b9e3cb] bg-[#e8f5ee]" : "border-[#d8cdf7] bg-[#f7f4ff]") : l.loai === "tin" ? "border-cam-nhat bg-cam-nen" : l.ok ? "border-vien bg-nen" : "border-[#f3c4c4] bg-[#fbeaea]"}`}
                    >
                      <p className="text-[13px]">
                        <b>{l.loai === "duyet" ? (l.ok ? "Người duyệt đã duyệt" : "Người duyệt trả về") : ten}</b>
                        {l.traVe && <b className="text-cam-dam"> ↩ trả về &ldquo;{tenBuoc.get(l.traVe) ?? l.traVe}&rdquo;</b>}
                        {l.gui && (
                          <>
                            {" → "}
                            <b>{tenAgent.get(l.gui) ?? "agent đã xoá"}</b>
                          </>
                        )}
                        <span className="text-chu-phu">
                          {" · "}
                          {l.buoc ? (tenBuoc.get(l.buoc) ?? "bước đã xoá") : l.loai === "tin" ? "tin trao đổi" : "không ghi bước"} · {gio(l.t)}
                          {l.giay != null && ` · ${Math.round(l.giay)} giây`}
                          {l.token && ` · ${docSoToken(tokenMoi(l.token))} token`} · {l.nguon}
                        </span>
                      </p>
                      {(l.loi || l.ghiChu) && <p className={`mt-1 text-[14px] break-words ${l.ok ? "" : "text-[#d93a3a]"}`}>{l.loi ?? l.ghiChu}</p>}
                      {l.tepHub && (
                        <a href={`/ket-qua/${l.tepHub}`} target="_blank" className="mt-1 mr-3 inline-block text-[13px] font-semibold text-nhan hover:underline">
                          Xem kết quả trên Hub →
                        </a>
                      )}
                      {l.link &&
                        (/^https?:\/\//i.test(l.link) ? (
                          <a href={l.link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[13px] font-semibold text-nhan hover:underline">
                            Mở kết quả →
                          </a>
                        ) : (
                          <p className="mt-1 font-mono text-[12px] break-all text-chu-phu">Tệp: {l.link}</p>
                        ))}
                    </div>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
    </section>
  );
}

// Tạo quy trình mới (chỉ tài khoản sửa)
export function TaoQuyTrinh() {
  const duocSua = useDuocSua();
  const router = useRouter();
  const [ten, setTen] = useState("");
  const [loi, setLoi] = useState<string | null>(null);
  if (!duocSua) return null;
  return (
    <form
      className="flex flex-wrap gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const r = await fetch("/quy-trinh/luu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ten, moTa: "", buoc: [] }) });
        const kq = (await r.json().catch(() => ({}))) as { id?: string; loi?: string };
        if (!r.ok || !kq.id) return setLoi(kq.loi ?? "Chưa tạo được.");
        router.push(`/quy-trinh/${kq.id}`);
      }}
    >
      <input value={ten} onChange={(e) => setTen(e.target.value)} required placeholder="Tên quy trình, ví dụ: Khảo sát đối thủ" className="h-10 min-w-0 flex-1 basis-64 rounded-md border border-vien bg-nen px-4 outline-none focus:border-nhan" />
      <button className="rounded-md bg-nhan px-5 text-[14px] font-semibold text-white hover:bg-nhan-dam">Tạo quy trình</button>
      {loi && <p className="w-full text-[13px] text-[#d93a3a]">{loi}</p>}
    </form>
  );
}
