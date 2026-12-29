"use client";
import { renderAsync } from "docx-preview";
import { useEffect, useRef, useState } from "react";
import type { PropsXem } from "./XemTep";

// Văn bản .docx (thư viện docx-preview, Apache 2.0): hiện thành từng trang giấy như trong Word, chỉ đọc
export default function XemWord({ duLieu, hong }: PropsXem) {
  const san = useRef<HTMLDivElement>(null);
  const hongRef = useRef(hong);
  const [xong, setXong] = useState(false);
  useEffect(() => {
    hongRef.current = hong;
  });

  useEffect(() => {
    if (!san.current) return;
    // Khung riêng trong shadow DOM để kiểu của văn bản và của Hub không lẫn vào nhau
    const vo = document.createElement("div");
    const goc = vo.attachShadow({ mode: "open" });
    const kieu = document.createElement("div");
    const noi = document.createElement("div");
    const them = document.createElement("style");
    them.textContent = ".docx-wrapper{background:transparent!important;padding:0!important;align-items:safe center!important}.docx-wrapper>section.docx{box-shadow:0 1px 3px rgba(60,64,67,.3)!important;margin-bottom:20px!important}";
    goc.append(kieu, them, noi);
    san.current.appendChild(vo);
    let bo = false;
    let vua: ResizeObserver | null = null;
    renderAsync(duLieu, noi, kieu, { inWrapper: true, renderAltChunks: false })
      .then(() => {
        if (bo) return;
        // Chỉ giữ liên kết web và email, mở ở tab khác; liên kết trong văn bản thì cuộn tới chỗ đó
        noi.querySelectorAll("a[href]").forEach((a) => {
          const h = a.getAttribute("href") ?? "";
          if (h.startsWith("#"))
            a.addEventListener("click", (e) => {
              e.preventDefault();
              goc.getElementById(h.slice(1))?.scrollIntoView({ behavior: "smooth" });
            });
          else if (/^(https?:|mailto:)/i.test(h)) {
            a.setAttribute("target", "_blank");
            a.setAttribute("rel", "noopener noreferrer");
          } else a.removeAttribute("href");
        });
        // Trang giấy rộng hơn khung (điện thoại, cửa sổ hẹp) thì thu nhỏ cho vừa bề ngang
        vua = new ResizeObserver(() => {
          noi.style.zoom = "1";
          const rong = Math.max(0, ...Array.from(noi.querySelectorAll<HTMLElement>("section.docx"), (x) => x.offsetWidth));
          noi.style.zoom = String(rong ? Math.min(1, vo.clientWidth / rong) : 1);
        });
        vua.observe(vo);
        setXong(true);
      })
      .catch((e) => {
        if (bo) return;
        console.error(e);
        hongRef.current();
      });
    return () => {
      bo = true;
      vua?.disconnect();
      vo.remove();
    };
  }, [duLieu]);

  return (
    <div className="h-[calc(100dvh-10rem)] min-h-[420px] overflow-auto rounded-xl border border-vien bg-[#e9ebee] p-3 sm:p-6">
      {!xong && <p className="py-10 text-center text-chu-phu">Đang dựng trang…</p>}
      <div ref={san} />
    </div>
  );
}
