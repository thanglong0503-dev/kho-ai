"use client";
import { createUniver, LocaleType, mergeLocales, type FUniver } from "@univerjs/presets";
import { UniverSheetsCorePreset } from "@univerjs/preset-sheets-core";
import { UniverSheetsSortPreset } from "@univerjs/preset-sheets-sort";
import { UniverSheetsFilterPreset } from "@univerjs/preset-sheets-filter";
import { UniverSheetsConditionalFormattingPreset } from "@univerjs/preset-sheets-conditional-formatting";
import { UniverSheetsDataValidationPreset } from "@univerjs/preset-sheets-data-validation";
import { UniverSheetsFindReplacePreset } from "@univerjs/preset-sheets-find-replace";
import { UniverSheetsHyperLinkPreset } from "@univerjs/preset-sheets-hyper-link";
import { UniverSheetsDrawingPreset } from "@univerjs/preset-sheets-drawing";
import { UniverSheetsNotePreset } from "@univerjs/preset-sheets-note";
import viCore from "@univerjs/preset-sheets-core/locales/vi-VN";
import viSort from "@univerjs/preset-sheets-sort/locales/vi-VN";
import viFilter from "@univerjs/preset-sheets-filter/locales/vi-VN";
import viCf from "@univerjs/preset-sheets-conditional-formatting/locales/vi-VN";
import viDv from "@univerjs/preset-sheets-data-validation/locales/vi-VN";
import viFind from "@univerjs/preset-sheets-find-replace/locales/vi-VN";
import viLink from "@univerjs/preset-sheets-hyper-link/locales/vi-VN";
import viDrawing from "@univerjs/preset-sheets-drawing/locales/vi-VN";
import viNote from "@univerjs/preset-sheets-note/locales/vi-VN";
import "@univerjs/preset-sheets-core/lib/index.css";
import "@univerjs/preset-sheets-sort/lib/index.css";
import "@univerjs/preset-sheets-filter/lib/index.css";
import "@univerjs/preset-sheets-conditional-formatting/lib/index.css";
import "@univerjs/preset-sheets-data-validation/lib/index.css";
import "@univerjs/preset-sheets-find-replace/lib/index.css";
import "@univerjs/preset-sheets-hyper-link/lib/index.css";
import "@univerjs/preset-sheets-drawing/lib/index.css";
import "@univerjs/preset-sheets-note/lib/index.css";
import { useEffect, useRef } from "react";
import type { BangTinh } from "@/lib/xuat-soan";
import { sangUniver, tuUniver, type SoUniver } from "@/lib/bang-univer";

// Bảng tính kiểu Google Sheets (Univer, Apache 2.0): vẽ bằng canvas nên cuộn và gõ mượt; có công thức (hơn 400 hàm),
// định dạng số/tiền/ngày, màu chữ và nền, viền, căn lề, gộp ô, cố định hàng/cột, sắp xếp, lọc, định dạng có điều kiện,
// danh sách thả xuống, tìm và thay thế, liên kết, ghi chú, chèn và dán ảnh, nhiều trang tính.
type Props = { id: string; ban: BangTinh; sua: boolean; doi: (nd: BangTinh) => void };

// Gõ liên tục thì gom lại, ngừng một chút mới chụp dữ liệu (chụp mỗi phím gõ sẽ làm chậm)
const GOM_SAU = 500;
const LOAI_DOI_DU_LIEU = 2; // CommandType.MUTATION: các lệnh thật sự đổi dữ liệu (không tính chọn ô, cuộn)

export default function SoanBangTinh({ id, ban, sua, doi }: Props) {
  const khung = useRef<HTMLDivElement>(null);
  const doiRef = useRef(doi);
  useEffect(() => {
    doiRef.current = doi;
  });

  useEffect(() => {
    if (!khung.current) return;
    // Mỗi lần dựng có khung riêng, để bản cũ gỡ đi không xoá mất bản mới
    const noi = document.createElement("div");
    noi.style.height = "100%";
    khung.current.appendChild(noi);
    const { univer, univerAPI } = createUniver({
      locale: LocaleType.VI_VN,
      locales: { [LocaleType.VI_VN]: mergeLocales(viCore, viSort, viFilter, viCf, viDv, viFind, viLink, viDrawing, viNote) },
      presets: [
        UniverSheetsCorePreset({ container: noi, header: sua, toolbar: sua, ribbonType: "simple", contextMenu: sua }),
        UniverSheetsSortPreset(),
        UniverSheetsFilterPreset(),
        UniverSheetsConditionalFormattingPreset(),
        UniverSheetsDataValidationPreset(),
        UniverSheetsFindReplacePreset(),
        UniverSheetsHyperLinkPreset(),
        UniverSheetsDrawingPreset(),
        UniverSheetsNotePreset(),
      ],
    });
    const api = univerAPI as FUniver;
    const wb = api.createWorkbook(sangUniver(ban, id) as never);
    if (!sua) {
      // Chỉ xem: không cho mở ô để gõ, và khoá quyền sau khi Univer dựng xong (khoá sớm hơn sẽ bị nó đặt lại)
      api.addEvent(api.Event.BeforeSheetEditStart, (e) => {
        e.cancel = true;
      });
      api.addEvent(api.Event.LifeCycleChanged, ({ stage }) => {
        if (stage === api.Enum.LifecycleStages.Steady) void wb.getWorkbookPermission().setReadOnly();
      });
    }

    let hen: ReturnType<typeof setTimeout> | null = null;
    const chup = () => {
      hen = null;
      const moi = wb.save() as unknown as SoUniver;
      doiRef.current({ kieu: "hsheet", sheets: tuUniver(moi), univer: moi });
    };
    const nghe = api.addEvent(api.Event.CommandExecuted, (e) => {
      if (!sua || e.type !== LOAI_DOI_DU_LIEU) return;
      if (hen) clearTimeout(hen);
      hen = setTimeout(chup, GOM_SAU);
    });
    return () => {
      // Rời trang khi còn thay đổi đang gom thì chụp nốt
      if (hen) {
        clearTimeout(hen);
        chup();
      }
      nghe.dispose();
      // Univer tự gỡ phần giao diện React riêng của nó: để sau khi React dựng xong mới gỡ
      setTimeout(() => {
        univer.dispose();
        noi.remove();
      }, 0);
    };
    // Chỉ dựng một lần khi mở; sau đó Univer tự giữ dữ liệu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={khung} className="bang-tinh-hub h-[78vh] min-h-[520px] overflow-hidden rounded-xl border border-vien" />;
}
