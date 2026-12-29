"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { BangTinh } from "@/lib/xuat-soan";
import { docXlsx } from "@/lib/doc-xlsx";
import type { PropsXem } from "./XemTep";

// Bảng tính .xlsx: đọc trên trình duyệt rồi hiện bằng đúng bộ bảng tính của Hub, ở chế độ chỉ xem
const SoanBangTinh = dynamic(() => import("../../soan/[id]/SoanBangTinh"), { ssr: false });

function mo(duLieu: ArrayBuffer, id: string) {
  try {
    return docXlsx(duLieu, id);
  } catch (e) {
    console.error(e);
    return null;
  }
}

export default function XemExcel({ id, duLieu, hong }: PropsXem) {
  const [kq] = useState(() => mo(duLieu, id));
  useEffect(() => {
    if (!kq) hong();
    // Chỉ báo một lần khi mở
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kq]);
  if (!kq) return null;
  return (
    <>
      {kq.coHinh && <p className="mb-2 rounded-lg bg-cam-nen px-3 py-2 text-[13px] text-cam-dam">Tệp có biểu đồ hoặc hình ảnh chưa hiện được ở đây. Cần xem phần đó thì tải tệp về.</p>}
      <SoanBangTinh id={id} ban={{ kieu: "hsheet", sheets: [], univer: kq.so } satisfies BangTinh} sua={false} doi={() => {}} />
    </>
  );
}
