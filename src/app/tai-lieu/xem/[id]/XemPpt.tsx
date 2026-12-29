"use client";
import { PptxViewer, RECOMMENDED_ZIP_LIMITS } from "@aiden0z/pptx-renderer";
import { useEffect, useRef, useState } from "react";
import type { PropsXem } from "./XemTep";

// Bài trình chiếu .pptx (thư viện pptx-renderer, Apache 2.0): cuộn xem mọi trang, hoặc bấm Trình chiếu để xem từng trang toàn màn hình.
const MB = 1024 * 1024;

export default function XemPpt({ duLieu, hong }: PropsXem) {
  const cuon = useRef<HTMLDivElement>(null);
  const san = useRef<HTMLDivElement>(null);
  const chieu = useRef<HTMLDivElement>(null);
  const may = useRef<PptxViewer | null>(null);
  const hongRef = useRef(hong);
  const trangRef = useRef(0);
  const [so, setSo] = useState(0);
  const [trang, setTrang] = useState(0);
  const [dangChieu, setDangChieu] = useState(false);

  useEffect(() => {
    hongRef.current = hong;
    trangRef.current = trang;
  });

  useEffect(() => {
    if (!san.current || !cuon.current) return;
    // Khung riêng trong shadow DOM để kiểu chữ và ảnh của Hub không làm lệch trang chiếu
    const vo = document.createElement("div");
    const noi = document.createElement("div");
    vo.attachShadow({ mode: "open" }).appendChild(noi);
    san.current.appendChild(vo);
    const huy = new AbortController();
    let v: PptxViewer | null = null;
    PptxViewer.open(duLieu, noi, {
      zipLimits: { ...RECOMMENDED_ZIP_LIMITS, maxEntryUncompressedBytes: 100 * MB, maxTotalUncompressedBytes: 500 * MB, maxMediaBytes: 400 * MB },
      lazySlides: true,
      lazyMedia: true,
      externalMedia: "block",
      pdfjs: false,
      scrollContainer: cuon.current,
      listOptions: { windowed: true, initialSlides: 3, batchSize: 4 },
      signal: huy.signal,
      onSlideChange: setTrang,
    })
      .then((x) => {
        v = x;
        if (huy.signal.aborted) return x.destroy();
        may.current = x;
        if (x.slideCount) setSo(x.slideCount);
        else hongRef.current();
      })
      .catch((e) => {
        if (huy.signal.aborted) return;
        console.error(e);
        hongRef.current();
      });
    return () => {
      huy.abort();
      may.current = null;
      v?.destroy();
      vo.remove();
    };
  }, [duLieu]);

  // Vẽ trang đang chiếu cho vừa màn hình, vẽ lại khi đổi cỡ
  useEffect(() => {
    const khung = chieu.current;
    const v = may.current;
    if (!dangChieu || !khung || !v) return;
    let tay: { dispose: () => void } | null = null;
    const ve = () => {
      tay?.dispose();
      const vo = document.createElement("div");
      const noi = document.createElement("div");
      vo.attachShadow({ mode: "open" }).appendChild(noi);
      const tyLe = Math.min(khung.clientWidth / v.slideWidth, khung.clientHeight / v.slideHeight);
      vo.style.width = `${v.slideWidth * tyLe}px`;
      vo.style.height = `${v.slideHeight * tyLe}px`;
      khung.replaceChildren(vo);
      tay = v.renderSlideToContainer(trang, noi, tyLe);
    };
    ve();
    window.addEventListener("resize", ve);
    return () => {
      window.removeEventListener("resize", ve);
      tay?.dispose();
    };
  }, [dangChieu, trang]);

  useEffect(() => {
    if (!dangChieu) return;
    const phim = (e: KeyboardEvent) => {
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) setTrang((n) => Math.min(so - 1, n + 1));
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) setTrang((n) => Math.max(0, n - 1));
      else if (e.key === "Escape") setDangChieu(false);
      else return;
      e.preventDefault();
    };
    const thoat = () => !document.fullscreenElement && setDangChieu(false);
    window.addEventListener("keydown", phim);
    document.addEventListener("fullscreenchange", thoat);
    return () => {
      window.removeEventListener("keydown", phim);
      document.removeEventListener("fullscreenchange", thoat);
      // Thoát trình chiếu (nút Thoát, phím Esc) thì danh sách cuộn tới đúng trang vừa xem
      void may.current?.goToSlide(trangRef.current, { behavior: "instant" });
    };
  }, [dangChieu, so]);

  function batDau() {
    setDangChieu(true);
    // Trình duyệt không cho toàn màn hình thì vẫn chiếu phủ kín cửa sổ
    void document.documentElement.requestFullscreen?.().catch(() => {});
  }
  function dung() {
    setDangChieu(false);
    if (document.fullscreenElement) void document.exitFullscreen();
  }
  const nutChieu = "rounded-md px-3 py-1.5 hover:bg-white/20 disabled:opacity-40";

  return (
    <div className="overflow-hidden rounded-xl border border-vien">
      <div className="flex items-center justify-between gap-3 border-b border-vien bg-nen px-4 py-2 text-[14px]">
        <span className="text-chu-phu" aria-live="polite">
          {so ? `Trang ${trang + 1} / ${so}` : "Đang dựng trang…"}
        </span>
        <button type="button" disabled={!so} onClick={batDau} className="rounded-md bg-nhan px-4 py-1.5 font-semibold text-white hover:bg-nhan-dam disabled:opacity-50">
          ▶ Trình chiếu
        </button>
      </div>
      <div ref={cuon} className="h-[calc(100dvh-13rem)] min-h-[420px] overflow-y-auto bg-[#e9ebee] p-3 sm:p-6">
        <div ref={san} className="mx-auto max-w-[1100px]" />
      </div>
      {dangChieu && (
        <div className="fixed inset-0 z-[100] bg-black">
          <div ref={chieu} className="flex h-full w-full items-center justify-center overflow-hidden" onClick={() => setTrang((n) => Math.min(so - 1, n + 1))} />
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-lg bg-black/70 px-2 py-1 text-[14px] text-white opacity-40 hover:opacity-100">
            <button type="button" aria-label="Trang trước" disabled={!trang} onClick={() => setTrang(trang - 1)} className={nutChieu}>
              ◀
            </button>
            <span className="px-2 tabular-nums">
              {trang + 1} / {so}
            </span>
            <button type="button" aria-label="Trang sau" disabled={trang >= so - 1} onClick={() => setTrang(trang + 1)} className={nutChieu}>
              ▶
            </button>
            <button type="button" onClick={dung} className={nutChieu}>
              Thoát
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
