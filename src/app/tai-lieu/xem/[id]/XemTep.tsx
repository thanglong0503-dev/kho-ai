"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Lấy tệp từ kho rồi hiển thị ngay trên trình duyệt; nội dung không gửi ra dịch vụ ngoài nào.
// Bộ hiển thị khá nặng nên mỗi loại chỉ nạp khi mở đúng loại tệp đó.
const XemPpt = dynamic(() => import("./XemPpt"), { ssr: false });
const XemWord = dynamic(() => import("./XemWord"), { ssr: false });
const XemExcel = dynamic(() => import("./XemExcel"), { ssr: false });
const BO_XEM = { ppt: XemPpt, word: XemWord, excel: XemExcel };

export type PropsXem = { id: string; duLieu: ArrayBuffer; hong: () => void };

async function layTep(id: string, tin: AbortSignal, tienDo: (p: number) => void) {
  const r = await fetch(`/tep/${id}?tai`, { signal: tin });
  if (!r.ok || !r.body) throw new Error();
  const tong = Number(r.headers.get("content-length")) || 0;
  const phan: Uint8Array<ArrayBuffer>[] = [];
  let da = 0;
  for (const doc = r.body.getReader(); ; ) {
    const { done, value } = await doc.read();
    if (done) break;
    phan.push(value);
    da += value.length;
    if (tong) tienDo(Math.round((da / tong) * 100));
  }
  return new Blob(phan).arrayBuffer();
}

export function XemTep({ id, kieu }: { id: string; kieu: keyof typeof BO_XEM }) {
  const [duLieu, setDuLieu] = useState<ArrayBuffer | null>(null);
  const [tienDo, setTienDo] = useState(0);
  const [loi, setLoi] = useState<string | null>(null);

  useEffect(() => {
    const huy = new AbortController();
    layTep(id, huy.signal, setTienDo)
      .then(setDuLieu)
      .catch(() => !huy.signal.aborted && setLoi("Chưa lấy được tệp từ máy chủ. Tải lại trang để thử lại."));
    return () => huy.abort();
  }, [id]);

  if (loi)
    return (
      <div className="rounded-xl border border-dashed border-vien p-8 text-center">
        <p>{loi}</p>
        <a href={`/tep/${id}?tai`} className="mt-4 inline-block rounded-md bg-nhan px-4 py-2 text-[14px] font-semibold text-white hover:bg-nhan-dam">
          Tải tệp về
        </a>
      </div>
    );
  if (!duLieu) return <div className="grid h-[70dvh] place-items-center rounded-xl bg-nen-phu text-chu-phu">Đang mở tệp… {tienDo > 0 && `${tienDo}%`}</div>;
  const Bo = BO_XEM[kieu];
  return <Bo id={id} duLieu={duLieu} hong={() => setLoi("Tệp này chưa xem trực tiếp được (có thể tệp bị hỏng hoặc đặt mật khẩu). Bạn tải về để mở nhé.")} />;
}
