"use client";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { TextStyle, Color, FontSize } from "@tiptap/extension-text-style";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { TaskList, TaskItem } from "@tiptap/extension-list";
import { Placeholder } from "@tiptap/extensions";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { VanBan } from "@/lib/xuat-soan";
import { baoLoi, hoiChu } from "@/lib/bao";

// Trang văn bản kiểu Google Docs: trang giấy ở giữa, thanh công cụ một hàng (kiểu đoạn, cỡ chữ, màu chữ, tô sáng,
// căn lề, danh sách, danh sách việc, bảng, ảnh, liên kết). Dán ảnh (Ctrl+V) hiện ngay trong trang, phần tải lên chạy ngầm.
type Props = { id: string; ban: VanBan; sua: boolean; doi: (nd: VanBan) => void };

const KIEU_ANH = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const RONG_TOI_DA = 1800; // ảnh rộng hơn thì thu lại, trang chỉ rộng khoảng 800px

// Lấy ảnh trong dữ liệu dán/thả. Chép từ Word/Excel cũng kèm một ảnh chụp vùng chọn: khi có chữ thì ưu tiên dán chữ.
function anhTrong(dl: DataTransfer | null) {
  if (!dl) return [];
  const anh = Array.from(dl.files).filter((f) => KIEU_ANH.includes(f.type));
  if (!anh.length) return [];
  const html = dl.getData("text/html");
  const coChu = html ? !!new DOMParser().parseFromString(html, "text/html").body.textContent?.trim() : !!dl.getData("text/plain").trim();
  return coChu ? [] : anh;
}

// Ảnh chụp màn hình PNG thường vài MB: thu nhỏ và đổi sang WEBP ngay trên máy để tải lên nhanh
async function gonAnh(tep: File): Promise<File> {
  if (tep.type === "image/gif" || typeof createImageBitmap !== "function" || typeof OffscreenCanvas === "undefined") return tep;
  try {
    const bm = await createImageBitmap(tep);
    const tl = Math.min(1, RONG_TOI_DA / bm.width);
    if (tl === 1 && tep.size < 300_000) {
      bm.close();
      return tep;
    }
    const cv = new OffscreenCanvas(Math.round(bm.width * tl), Math.round(bm.height * tl));
    cv.getContext("2d")!.drawImage(bm, 0, 0, cv.width, cv.height);
    bm.close();
    const b = await cv.convertToBlob({ type: "image/webp", quality: 0.88 });
    return b.size < tep.size ? new File([b], "anh-dan.webp", { type: "image/webp" }) : tep;
  } catch {
    return tep;
  }
}

// Đổi (hoặc bỏ) mọi ảnh đang mang đường dẫn tạm, không ghi vào lịch sử hoàn tác
function thayAnh(ed: Editor, tam: string, src: string | null) {
  const tr = ed.state.tr;
  const viTri: { pos: number; size: number; attrs: Record<string, unknown> }[] = [];
  ed.state.doc.descendants((n, pos) => {
    if (n.type.name === "image" && n.attrs.src === tam) viTri.push({ pos, size: n.nodeSize, attrs: n.attrs });
  });
  for (const x of viTri.reverse()) {
    if (src) tr.setNodeMarkup(x.pos, undefined, { ...x.attrs, src });
    else tr.delete(x.pos, x.pos + x.size);
  }
  if (viTri.length) ed.view.dispatch(tr.setMeta("addToHistory", false));
}

export default function SoanVanBan({ id, ban, sua, doi }: Props) {
  const [dangTai, setDangTai] = useState(0);
  const chonAnh = useRef<HTMLInputElement>(null);
  const editorRef = useRef<Editor | null>(null);

  // Chèn ảnh ngay bằng bản trên máy, tải lên máy chủ ở nền rồi thay đường dẫn
  async function taiAnh(tep: File, viTri?: number) {
    const ed = editorRef.current;
    if (!ed) return;
    const tam = URL.createObjectURL(tep);
    const anh = { type: "image", attrs: { src: tam, alt: tep.name || "Ảnh" } };
    const ch = ed.chain().focus();
    (viTri != null ? ch.insertContentAt(viTri, anh) : ch.insertContent(anh)).run();
    setDangTai((n) => n + 1);
    try {
      const f = new FormData();
      const gon = await gonAnh(tep);
      f.set("cua", id);
      f.set("anh", gon, gon.name || "anh-dan.png");
      const r = await fetch("/quan-ly/soan/anh", { method: "POST", body: f });
      const kq = (await r.json().catch(() => ({}))) as { src?: string; loi?: string };
      if (!r.ok || !kq.src) {
        thayAnh(ed, tam, null);
        return baoLoi(kq.loi ?? "Chưa tải được ảnh lên, thử lại sau.");
      }
      // Nạp trước ảnh từ máy chủ rồi mới đổi, để ảnh không nháy
      await new Promise<void>((xong) => {
        const i = new window.Image();
        i.onload = i.onerror = () => xong();
        i.src = kq.src!;
      });
      thayAnh(ed, tam, kq.src);
    } catch {
      thayAnh(ed, tam, null);
      baoLoi("Chưa tải được ảnh lên, kiểm tra mạng rồi thử lại.");
    } finally {
      setDangTai((n) => n - 1);
      setTimeout(() => URL.revokeObjectURL(tam), 60_000);
    }
  }

  const editor = useEditor({
    immediatelyRender: false,
    editable: sua,
    content: ban.json as object,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false, autolink: true } }),
      // Không nhận ảnh base64 (làm tệp phình to); ảnh luôn nằm trên máy chủ của team. Kéo góc ảnh để đổi cỡ.
      Image.configure({ allowBase64: false, inline: false, resize: { enabled: sua, minWidth: 60, minHeight: 40, alwaysPreserveAspectRatio: true } }),
      TableKit.configure({ table: { resizable: true } }),
      TextStyle,
      Color,
      FontSize,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: "Bắt đầu soạn… Dán ảnh chụp màn hình bằng Ctrl+V" }),
    ],
    editorProps: {
      attributes: { class: "bai-viet soan-van-ban", "aria-label": "Nội dung văn bản" },
      // Ảnh dán từ trang web khác chỉ là đường dẫn ra ngoài: bỏ, chỉ giữ ảnh đã nằm trong Hub
      transformPastedHTML: (html) => html.replace(/<img\b[^>]*>/gi, (t) => (/\ssrc="\/tep\/[a-f0-9]{16}"/.test(t) ? t : "")),
      handlePaste: (_view, e) => {
        const anh = anhTrong(e.clipboardData);
        if (!anh.length) return false;
        e.preventDefault();
        anh.forEach((t) => void taiAnh(t));
        return true;
      },
      handleDrop: (view, e, _slice, keo) => {
        if (keo) return false;
        const anh = anhTrong(e.dataTransfer);
        if (!anh.length) return false;
        e.preventDefault();
        const viTri = view.posAtCoords({ left: e.clientX, top: e.clientY })?.pos;
        anh.forEach((t) => void taiAnh(t, viTri));
        return true;
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      // Ảnh còn đang tải lên (đường dẫn tạm) thì chưa lưu; đổi xong đường dẫn thật sẽ lưu
      if (html.includes('src="blob:')) return;
      doi({ kieu: "hdoc", json: ed.getJSON(), html });
    },
  });

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  if (!editor) return <div className="h-[70vh] animate-pulse rounded-xl bg-nen-phu" />;
  return (
    <div className="rounded-xl border border-vien bg-[#f1f3f4]">
      {sua && <ThanhCongCu editor={editor} chonAnh={() => chonAnh.current?.click()} dangTai={dangTai} />}
      <input
        ref={chonAnh}
        type="file"
        accept={KIEU_ANH.join(",")}
        multiple
        className="hidden"
        onChange={(e) => {
          Array.from(e.target.files ?? []).forEach((t) => void taiAnh(t));
          e.target.value = "";
        }}
      />
      {/* Trang giấy trắng ở giữa như Google Docs */}
      <div className="px-2 py-6 sm:px-6">
        <div className="mx-auto min-h-[70vh] max-w-[816px] bg-white px-6 py-10 shadow-[0_1px_3px_rgba(60,64,67,.3)] sm:px-[72px] sm:py-[64px]">
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
}

const MAU_CHU = ["#000000", "#434343", "#666666", "#999999", "#c00000", "#e06666", "#f58220", "#f1c232", "#38761d", "#6aa84f", "#043b72", "#3d85c6", "#674ea7", "#a64d79"];
const MAU_TO = ["#fff2cc", "#ffe599", "#fce5cd", "#f4cccc", "#d9ead3", "#d0e0e3", "#cfe2f3", "#d9d2e9", "#ead1dc", "#eeeeee"];
const CO_CHU = ["10", "11", "12", "13", "14", "15", "16", "18", "20", "24", "28", "32", "36", "48"];

function Bieu({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}
const HINH = {
  hoanTac: "M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11",
  lamLai: "m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13",
  trai: "M4 6h16M4 10h10M4 14h16M4 18h10",
  giua: "M4 6h16M7 10h10M4 14h16M7 18h10",
  phai: "M4 6h16M10 10h10M4 14h16M10 18h10",
  deu: "M4 6h16M4 10h16M4 14h16M4 18h16",
  cham: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  so: "M10 6h10M10 12h10M10 18h10M4 4h1v4M4 8h2M4 14.5a1 1 0 0 1 2 0c0 .8-2 1.5-2 3h2",
  viec: "M3 5h4v4H3zM3 15h4v4H3zM4 6.8l1 1 1.5-2M10 7h10M10 17h10",
  thutVao: "M3 8l4 4-4 4M11 6h10M11 12h10M11 18h10",
  thutRa: "M7 8l-4 4 4 4M11 6h10M11 12h10M11 18h10",
  bang: "M3 4h18v16H3zM3 10h18M3 15h18M9 4v16M15 4v16",
  anh: "M3 5h18v14H3zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M21 15l-5-5L5 19",
  lienKet: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  ke: "M3 12h18",
  xoaDinhDang: "M6 4h12M12 4l-4 16M15 13l5 5M20 13l-5 5",
  trich: "M7 7h4v4c0 3-2 5-4 5M14 7h4v4c0 3-2 5-4 5",
};

function ThanhCongCu({ editor, chonAnh, dangTai }: { editor: Editor; chonAnh: () => void; dangTai: number }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      kieu: e.isActive("heading", { level: 1 }) ? "1" : e.isActive("heading", { level: 2 }) ? "2" : e.isActive("heading", { level: 3 }) ? "3" : "p",
      co: String(e.getAttributes("textStyle").fontSize ?? "").replace("px", ""),
      mau: (e.getAttributes("textStyle").color as string | undefined) ?? "",
      dam: e.isActive("bold"),
      nghieng: e.isActive("italic"),
      gach: e.isActive("underline"),
      ngang: e.isActive("strike"),
      to: e.isActive("highlight"),
      lienKet: e.isActive("link"),
      canh: e.isActive({ textAlign: "center" }) ? "giua" : e.isActive({ textAlign: "right" }) ? "phai" : e.isActive({ textAlign: "justify" }) ? "deu" : "trai",
      cham: e.isActive("bulletList"),
      so: e.isActive("orderedList"),
      viec: e.isActive("taskList"),
      trich: e.isActive("blockquote"),
      bang: e.isActive("table"),
      hoanTac: e.can().undo(),
      lamLai: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();
  const nut = (bat: boolean) => `grid h-8 min-w-8 place-items-center rounded px-1.5 text-[14px] ${bat ? "bg-[#d3e3fd] text-[#041e49]" : "text-[#444746] hover:bg-[#e1e5ea]"} disabled:opacity-35`;
  const vach = <span className="mx-1 h-5 w-px bg-[#c7c7c7]" />;
  const chon = "h-8 rounded border-0 bg-transparent px-1.5 text-[14px] text-[#444746] hover:bg-[#e1e5ea] focus:outline-none";

  async function lienKet() {
    const cu = (editor.getAttributes("link").href as string | undefined) ?? "";
    const url = await hoiChu({ tieuDe: "Chèn liên kết", nut: "Xong", o: { nhan: "Dán đường dẫn (để trống để bỏ liên kết)", giaTri: cu, goiY: "https://" } });
    if (url === null) return;
    if (!url.trim()) return void c().extendMarkRange("link").unsetLink().run();
    const href = /^(https?:|mailto:|\/)/i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
    c().extendMarkRange("link").setLink({ href }).run();
  }
  const trongDs = s.cham || s.so || s.viec;
  const loaiMuc = s.viec ? "taskItem" : "listItem";

  return (
    <div className="sticky top-14 z-10 rounded-t-xl border-b border-vien bg-[#f9fbfd] px-2 py-1">
      <div className="flex flex-wrap items-center gap-0.5">
        <button type="button" title="Hoàn tác (Ctrl+Z)" className={nut(false)} disabled={!s.hoanTac} onClick={() => c().undo().run()}>
          <Bieu d={HINH.hoanTac} />
        </button>
        <button type="button" title="Làm lại (Ctrl+Y)" className={nut(false)} disabled={!s.lamLai} onClick={() => c().redo().run()}>
          <Bieu d={HINH.lamLai} />
        </button>
        {vach}
        <select
          value={s.kieu}
          onChange={(e) => (e.target.value === "p" ? c().setParagraph().run() : c().setHeading({ level: Number(e.target.value) as 1 | 2 | 3 }).run())}
          aria-label="Kiểu đoạn"
          title="Kiểu đoạn"
          className={`${chon} w-[132px]`}
        >
          <option value="p">Văn bản thường</option>
          <option value="1">Tiêu đề 1</option>
          <option value="2">Tiêu đề 2</option>
          <option value="3">Tiêu đề 3</option>
        </select>
        {vach}
        <select
          value={s.co}
          onChange={(e) => (e.target.value ? c().setFontSize(`${e.target.value}px`).run() : c().unsetFontSize().run())}
          aria-label="Cỡ chữ"
          title="Cỡ chữ"
          className={`${chon} w-[62px]`}
        >
          <option value="">Cỡ</option>
          {CO_CHU.map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
        {vach}
        <button type="button" title="In đậm (Ctrl+B)" className={nut(s.dam)} onClick={() => c().toggleBold().run()}>
          <b>B</b>
        </button>
        <button type="button" title="In nghiêng (Ctrl+I)" className={nut(s.nghieng)} onClick={() => c().toggleItalic().run()}>
          <i className="font-serif">I</i>
        </button>
        <button type="button" title="Gạch chân (Ctrl+U)" className={nut(s.gach)} onClick={() => c().toggleUnderline().run()}>
          <u>U</u>
        </button>
        <button type="button" title="Gạch ngang" className={nut(s.ngang)} onClick={() => c().toggleStrike().run()}>
          <s>S</s>
        </button>
        <BangMau
          tieuDe="Màu chữ"
          mau={MAU_CHU}
          nhan={
            <span className="flex flex-col items-center leading-none">
              <span className="text-[15px] font-semibold">A</span>
              <span className="mt-0.5 h-[3px] w-4" style={{ background: s.mau || "#000" }} />
            </span>
          }
          chon={(m) => (m ? c().setColor(m).run() : c().unsetColor().run())}
          nut={nut(false)}
        />
        <BangMau
          tieuDe="Tô sáng"
          mau={MAU_TO}
          nhan={<span className="rounded-sm bg-[#ffe599] px-1 text-[14px] font-semibold">ab</span>}
          chon={(m) => (m ? c().setHighlight({ color: m }).run() : c().unsetHighlight().run())}
          nut={nut(s.to)}
        />
        {vach}
        <button type="button" title="Chèn liên kết (Ctrl+K)" className={nut(s.lienKet)} onClick={lienKet}>
          <Bieu d={HINH.lienKet} />
        </button>
        <button type="button" title="Chèn ảnh từ máy (hoặc dán ảnh bằng Ctrl+V)" className={nut(false)} onClick={chonAnh}>
          <Bieu d={HINH.anh} />
        </button>
        <button type="button" title="Chèn bảng 3×3" className={nut(false)} onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
          <Bieu d={HINH.bang} />
        </button>
        {vach}
        {(["trai", "giua", "phai", "deu"] as const).map((k) => (
          <button
            key={k}
            type="button"
            title={{ trai: "Căn trái", giua: "Căn giữa", phai: "Căn phải", deu: "Căn đều hai bên" }[k]}
            className={nut(s.canh === k)}
            onClick={() => c().setTextAlign({ trai: "left", giua: "center", phai: "right", deu: "justify" }[k]).run()}
          >
            <Bieu d={HINH[k]} />
          </button>
        ))}
        {vach}
        <button type="button" title="Danh sách việc cần làm (có ô đánh dấu)" className={nut(s.viec)} onClick={() => c().toggleTaskList().run()}>
          <Bieu d={HINH.viec} />
        </button>
        <button type="button" title="Danh sách chấm" className={nut(s.cham)} onClick={() => c().toggleBulletList().run()}>
          <Bieu d={HINH.cham} />
        </button>
        <button type="button" title="Danh sách số" className={nut(s.so)} onClick={() => c().toggleOrderedList().run()}>
          <Bieu d={HINH.so} />
        </button>
        <button type="button" title="Lùi ra (Shift+Tab)" className={nut(false)} disabled={!trongDs} onClick={() => c().liftListItem(loaiMuc).run()}>
          <Bieu d={HINH.thutRa} />
        </button>
        <button type="button" title="Thụt vào (Tab)" className={nut(false)} disabled={!trongDs} onClick={() => c().sinkListItem(loaiMuc).run()}>
          <Bieu d={HINH.thutVao} />
        </button>
        <button type="button" title="Trích dẫn" className={nut(s.trich)} onClick={() => c().toggleBlockquote().run()}>
          <Bieu d={HINH.trich} />
        </button>
        <button type="button" title="Đường kẻ ngang" className={nut(false)} onClick={() => c().setHorizontalRule().run()}>
          <Bieu d={HINH.ke} />
        </button>
        <button type="button" title="Xoá định dạng" className={nut(false)} onClick={() => c().unsetAllMarks().clearNodes().run()}>
          <Bieu d={HINH.xoaDinhDang} />
        </button>
        {dangTai > 0 && <span className="ml-2 text-[13px] text-chu-phu">Đang lưu {dangTai} ảnh…</span>}
      </div>
      {s.bang && (
        <div className="mt-1 flex flex-wrap items-center gap-0.5 border-t border-vien pt-1 text-[13px]">
          <span className="px-2 font-semibold text-chu-phu">Bảng:</span>
          <button type="button" className={nut(false)} onClick={() => c().addRowBefore().run()}>
            + Hàng trên
          </button>
          <button type="button" className={nut(false)} onClick={() => c().addRowAfter().run()}>
            + Hàng dưới
          </button>
          <button type="button" className={nut(false)} onClick={() => c().addColumnBefore().run()}>
            + Cột trái
          </button>
          <button type="button" className={nut(false)} onClick={() => c().addColumnAfter().run()}>
            + Cột phải
          </button>
          <button type="button" className={nut(false)} onClick={() => c().deleteRow().run()}>
            − Hàng
          </button>
          <button type="button" className={nut(false)} onClick={() => c().deleteColumn().run()}>
            − Cột
          </button>
          <button type="button" className={nut(false)} onClick={() => c().toggleHeaderRow().run()}>
            Hàng tiêu đề
          </button>
          <button type="button" className={nut(false)} onClick={() => c().mergeOrSplit().run()}>
            Gộp / tách ô
          </button>
          <button type="button" className={nut(false)} onClick={() => c().deleteTable().run()}>
            Xoá bảng
          </button>
        </div>
      )}
    </div>
  );
}

// Bảng chọn màu nhỏ (màu chữ, tô sáng)
function BangMau({ tieuDe, mau, nhan, chon, nut }: { tieuDe: string; mau: string[]; nhan: ReactNode; chon: (m: string | null) => void; nut: string }) {
  const [mo, setMo] = useState(false);
  return (
    <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMo(false)}>
      <button type="button" title={tieuDe} aria-expanded={mo} className={nut} onMouseDown={(e) => e.preventDefault()} onClick={() => setMo(!mo)}>
        {nhan}
      </button>
      {mo && (
        <div className="absolute left-0 z-30 mt-1 w-[180px] rounded-lg border border-vien bg-white p-2 shadow-lg">
          <div className="grid grid-cols-7 gap-1">
            {mau.map((m) => (
              <button
                key={m}
                type="button"
                title={m}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  chon(m);
                  setMo(false);
                }}
                className="h-5 w-5 rounded-full border border-black/10 hover:scale-110"
                style={{ background: m }}
              />
            ))}
          </div>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              chon(null);
              setMo(false);
            }}
            className="mt-2 w-full rounded px-2 py-1 text-left text-[13px] hover:bg-nen-noi"
          >
            Bỏ màu
          </button>
        </div>
      )}
    </div>
  );
}
