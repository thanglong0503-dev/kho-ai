"use client";
import { useRef, useState } from "react";
import { taiLen } from "@/lib/tai-len";
import { TOI_DA_MB } from "@/lib/hien-tep";
import { DUOI_ANH, DUOI_TIENG, DUOI_VIDEO, type LoaiMau } from "@/lib/dang-bai-chung";
import { NUT_PHU } from "./chung";

// Đọc khổ hình và thời lượng ngay trên máy trước khi gửi; trình duyệt không đọc được thì để trống
function docThongSo(t: File): Promise<{ rong: number | null; cao: number | null; giay: number | null }> {
  const url = URL.createObjectURL(t);
  const trong = { rong: null, cao: null, giay: null };
  return new Promise<{ rong: number | null; cao: number | null; giay: number | null }>((xong) => {
    const han = setTimeout(() => xong(trong), 8000);
    const tra = (x: { rong: number | null; cao: number | null; giay: number | null }) => {
      clearTimeout(han);
      xong(x);
    };
    if (t.type.startsWith("image/")) {
      const a = new Image();
      a.onload = () => tra({ rong: a.naturalWidth, cao: a.naturalHeight, giay: null });
      a.onerror = () => tra(trong);
      a.src = url;
    } else {
      const v = document.createElement("video");
      v.preload = "metadata";
      v.onloadedmetadata = () => tra({ rong: v.videoWidth || null, cao: v.videoHeight || null, giay: Number.isFinite(v.duration) ? v.duration : null });
      v.onerror = () => tra(trong);
      v.src = url;
    }
  }).finally(() => URL.revokeObjectURL(url));
}

export function TaiTep({ kenh, loai, nhan, nhieu, mau, xong }: { kenh: string; mau?: LoaiMau; loai: "video" | "anh" | "ca-hai" | "tat-ca"; nhan: string; nhieu?: boolean; xong: () => void }) {
  const o = useRef<HTMLInputElement>(null);
  const [tienDo, setTienDo] = useState<string | null>(null);
  const [loi, setLoi] = useState("");
  const duoi = [...(loai !== "anh" ? DUOI_VIDEO : []), ...(loai !== "video" ? DUOI_ANH : []), ...(loai === "tat-ca" ? DUOI_TIENG : [])].map((d) => `.${d}`).join(",");
  async function chon(ds: File[]) {
    setLoi("");
    try {
      for (const [i, t] of ds.entries()) {
        const ts = await docThongSo(t);
        await taiLen([t], { kenh, ...ts, mau: mau ?? null }, (p) => setTienDo(`${ds.length > 1 ? `${i + 1}/${ds.length} · ` : ""}${p}%`), "/dang-bai/tai-len");
      }
    } catch (e) {
      setLoi(e instanceof Error ? e.message : "Tải lên chưa được.");
    } finally {
      setTienDo(null);
      if (o.current) o.current.value = "";
      xong();
    }
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <input ref={o} type="file" accept={duoi} multiple={nhieu} className="hidden" onChange={(e) => e.target.files?.length && void chon([...e.target.files])} />
      <button type="button" disabled={tienDo != null} onClick={() => o.current?.click()} className={NUT_PHU} title={`Tối đa ${TOI_DA_MB} MB mỗi tệp`}>
        {tienDo != null ? `Đang tải ${tienDo}` : nhan}
      </button>
      {loi && (
        <span role="alert" className="text-[13px] text-[#a52727]">
          {loi}
        </span>
      )}
    </span>
  );
}
