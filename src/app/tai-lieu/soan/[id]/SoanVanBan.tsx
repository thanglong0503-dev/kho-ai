"use client";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import { useEffect, useRef, useState } from "react";
import type { VanBan } from "@/lib/xuat-soan";

// Trang văn bản kiểu Word: tiêu đề, in đậm/nghiêng/gạch chân, danh sách, trích dẫn, bảng, ảnh.
// Dán ảnh (Ctrl+V, ảnh chụp màn hình) hoặc kéo thả ảnh vào trang: ảnh được tải lên máy chủ của team rồi chèn vào.
type Props = { id: string; ban: VanBan; sua: boolean; doi: (nd: VanBan) => void };

const KIEU_ANH = ["image/png", "image/jpeg", "image/webp", "image/gif"];

// Lấy ảnh trong dữ liệu dán/thả. Chép từ Word/Excel cũng kèm một ảnh chụp vùng chọn: khi có chữ thì ưu tiên dán chữ.
function anhTrong(dl: DataTransfer | null) {
  if (!dl) return [];
  const anh = Array.from(dl.files).filter((f) => KIEU_ANH.includes(f.type));
  if (!anh.length) return [];
  const html = dl.getData("text/html");
  const coChu = html ? !!new DOMParser().parseFromString(html, "text/html").body.textContent?.trim() : !!dl.getData("text/plain").trim();
  return coChu ? [] : anh;
}

export default function SoanVanBan({ id, ban, sua, doi }: Props) {
  const [dangTai, setDangTai] = useState(0);
  const chonAnh = useRef<HTMLInputElement>(null);
  const editorRef = useRef<Editor | null>(null);

  async function taiAnh(tep: File, viTri?: number) {
    const ed = editorRef.current;
    if (!ed) return;
    setDangTai((n) => n + 1);
    try {
      const f = new FormData();
      f.set("cua", id);
      f.set("anh", tep, tep.name || "anh-dan.png");
      const r = await fetch("/quan-ly/soan/anh", { method: "POST", body: f });
      const kq = (await r.json().catch(() => ({}))) as { src?: string; loi?: string };
      if (!r.ok || !kq.src) return alert(kq.loi ?? "Chưa tải được ảnh lên, thử lại sau.");
      const ch = ed.chain().focus();
      (viTri != null ? ch.insertContentAt(viTri, { type: "image", attrs: { src: kq.src, alt: tep.name || "Ảnh" } }) : ch.setImage({ src: kq.src, alt: tep.name || "Ảnh" })).run();
    } finally {
      setDangTai((n) => n - 1);
    }
  }

  const editor = useEditor({
    immediatelyRender: false,
    editable: sua,
    content: ban.json as object,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false, autolink: true } }),
      // Không nhận ảnh base64 (làm tệp phình to); ảnh luôn nằm trên máy chủ của team
      Image.configure({ allowBase64: false, inline: false }),
      TableKit.configure({ table: { resizable: true } }),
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
    onUpdate: ({ editor: ed }) => doi({ kieu: "hdoc", json: ed.getJSON(), html: ed.getHTML() }),
  });

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  if (!editor) return <div className="h-[70vh] animate-pulse rounded-xl bg-nen-phu" />;
  return (
    <div className="rounded-xl border border-vien bg-nen">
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
      <div className="mx-auto max-w-[820px] px-6 py-8 sm:px-10">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

function ThanhCongCu({ editor, chonAnh, dangTai }: { editor: Editor; chonAnh: () => void; dangTai: number }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      kieu: e.isActive("heading", { level: 1 }) ? "1" : e.isActive("heading", { level: 2 }) ? "2" : e.isActive("heading", { level: 3 }) ? "3" : "p",
      dam: e.isActive("bold"),
      nghieng: e.isActive("italic"),
      gach: e.isActive("underline"),
      ngang: e.isActive("strike"),
      cham: e.isActive("bulletList"),
      so: e.isActive("orderedList"),
      trich: e.isActive("blockquote"),
      bang: e.isActive("table"),
      hoanTac: e.can().undo(),
      lamLai: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();
  const nut = (bat: boolean) => `grid h-8 min-w-8 place-items-center rounded-md px-2 text-[14px] ${bat ? "bg-nhan-nhat font-bold text-nhan" : "text-chu-phu hover:bg-nen-noi hover:text-chu"} disabled:opacity-40`;
  const vach = <span className="mx-1 h-5 w-px bg-vien" />;

  return (
    <div className="sticky top-[60px] z-10 flex flex-wrap items-center gap-0.5 rounded-t-xl border-b border-vien bg-nen-phu px-2 py-1.5">
      <select
        value={s.kieu}
        onChange={(e) => (e.target.value === "p" ? c().setParagraph().run() : c().setHeading({ level: Number(e.target.value) as 1 | 2 | 3 }).run())}
        aria-label="Kiểu đoạn"
        className="h-8 rounded-md border border-vien bg-nen px-2 text-[14px]"
      >
        <option value="p">Đoạn văn</option>
        <option value="1">Tiêu đề 1</option>
        <option value="2">Tiêu đề 2</option>
        <option value="3">Tiêu đề 3</option>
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
      {vach}
      <button type="button" title="Danh sách chấm" className={nut(s.cham)} onClick={() => c().toggleBulletList().run()}>
        • Danh sách
      </button>
      <button type="button" title="Danh sách số" className={nut(s.so)} onClick={() => c().toggleOrderedList().run()}>
        1. Đánh số
      </button>
      <button type="button" title="Trích dẫn" className={nut(s.trich)} onClick={() => c().toggleBlockquote().run()}>
        ❝ Trích
      </button>
      {vach}
      <button type="button" title="Chèn bảng 3×3" className={nut(false)} onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
        ⊞ Bảng
      </button>
      <button type="button" title="Chèn ảnh từ máy (hoặc dán ảnh bằng Ctrl+V)" className={nut(false)} onClick={chonAnh}>
        🖼 Ảnh
      </button>
      {vach}
      <button type="button" title="Hoàn tác (Ctrl+Z)" className={nut(false)} disabled={!s.hoanTac} onClick={() => c().undo().run()}>
        ↶
      </button>
      <button type="button" title="Làm lại (Ctrl+Y)" className={nut(false)} disabled={!s.lamLai} onClick={() => c().redo().run()}>
        ↷
      </button>
      {dangTai > 0 && <span className="ml-2 text-[13px] font-semibold text-cam-dam">Đang tải {dangTai} ảnh lên…</span>}
      {s.bang && (
        <div className="flex w-full flex-wrap items-center gap-0.5 border-t border-vien pt-1.5 text-[13px]">
          <span className="px-2 font-semibold text-chu-phu">Bảng:</span>
          <button type="button" className={nut(false)} onClick={() => c().addRowAfter().run()}>
            + Hàng
          </button>
          <button type="button" className={nut(false)} onClick={() => c().addColumnAfter().run()}>
            + Cột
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
