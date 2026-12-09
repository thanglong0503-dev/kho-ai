"use client";
import { Workbook } from "@fortune-sheet/react";
import type { Sheet } from "@fortune-sheet/core";
import "@fortune-sheet/react/dist/index.css";
import { useState } from "react";
import type { BangTinh, O, Trang } from "@/lib/xuat-soan";

// Bảng tính kiểu Excel (Fortune-sheet, MIT): ô, hàng, cột, nhiều trang, công thức (SUM, AVERAGE, IF, VLOOKUP…),
// định dạng ô, gộp ô, cố định hàng. Lưu gọn: chỉ giữ các ô có dữ liệu.
type Props = { ban: BangTinh; sua: boolean; doi: (nd: BangTinh) => void };

// Bỏ ma trận ô đầy đủ và vùng đang chọn, chỉ giữ danh sách ô có dữ liệu
function gon(ds: Sheet[]): Trang[] {
  return ds.map((t) => {
    const con: Partial<Sheet> = { ...t };
    delete con.data;
    delete con.luckysheet_select_save;
    delete con.luckysheet_selection_range;
    const data = t.data;
    const celldata: Trang["celldata"] = [];
    data?.forEach((hang, r) =>
      hang?.forEach((o, c) => {
        if (o && (o.v != null || o.f || o.mc || o.bg || o.bl)) celldata.push({ r, c, v: o as O });
      }),
    );
    return { ...(con as Omit<Trang, "celldata">), name: t.name, celldata };
  });
}

export default function SoanBangTinh({ ban, sua, doi }: Props) {
  // Chỉ đưa dữ liệu lúc mở; sau đó Fortune-sheet tự giữ trạng thái
  const [dauVao] = useState(() => ban.sheets.map((t, i) => ({ ...t, order: t.order ?? i, status: i === 0 ? 1 : 0 })) as Sheet[]);
  return (
    <div className="bang-tinh-hub h-[72vh] min-h-[480px] overflow-hidden rounded-xl border border-vien">
      <Workbook
        data={dauVao}
        lang="en"
        currency="₫"
        allowEdit={sua}
        showToolbar={sua}
        showFormulaBar
        row={100}
        column={26}
        onChange={(ds) => doi({ kieu: "hsheet", sheets: gon(ds) })}
      />
    </div>
  );
}
