"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { TepRieng } from "@/lib/kho-rieng";
import type { BangTinh, VanBan } from "@/lib/xuat-soan";
import { tenGon } from "@/lib/hien-tep";
import { useDuocSua } from "@/components/ChiNguoiSua";
import { NutChiaSe } from "@/components/NutChiaSe";
import { NutTaoMoi } from "@/components/NutTaoMoi";
import { baoLoi } from "@/lib/bao";

// Khung chung của trang soạn: tên tài liệu, trạng thái lưu, nút Lưu / xuất tệp / in PDF.
// Trình soạn chỉ chạy trên trình duyệt nên nạp riêng, không dựng sẵn ở máy chủ.
const Cho = () => <div className="h-[70vh] animate-pulse rounded-xl bg-nen-phu" />;
const SoanVanBan = dynamic(() => import("./SoanVanBan"), { ssr: false, loading: Cho });
const SoanBangTinh = dynamic(() => import("./SoanBangTinh"), { ssr: false, loading: Cho });

type NoiDung = VanBan | BangTinh;
type TrangThai = "da-luu" | "chua-luu" | "dang-luu" | "loi";
const TU_LUU_SAU = 1500;

export function TrinhSoan({ tep, noiDung }: { tep: TepRieng; noiDung: NoiDung }) {
  const sua = useDuocSua();
  const vanBan = noiDung.kieu === "hdoc";
  const [ten, setTen] = useState(tenGon(tep.ten));
  const [trangThai, setTrangThai] = useState<TrangThai>("da-luu");
  const [luc, setLuc] = useState(tep.ngay);
  const [loi, setLoi] = useState<string | null>(null);

  // Bản mới nhất trong trình soạn và bản đã lưu (so chuỗi để khỏi lưu khi không có gì đổi)
  const moiNhat = useRef<NoiDung>(noiDung);
  const tenMoiNhat = useRef(ten);
  const daLuu = useRef({ nd: JSON.stringify(noiDung), ten });
  const dangGui = useRef<Promise<boolean> | null>(null);
  const hen = useRef<ReturnType<typeof setTimeout> | null>(null);

  const conThayDoi = () => JSON.stringify(moiNhat.current) !== daLuu.current.nd || tenMoiNhat.current !== daLuu.current.ten;
  const suaRef = useRef(sua);
  const luuRef = useRef<() => Promise<boolean>>(async () => true);

  function henLuu() {
    if (hen.current) clearTimeout(hen.current);
    hen.current = setTimeout(() => void luuRef.current(), TU_LUU_SAU);
  }

  async function guiMotLan(): Promise<boolean> {
    const nd = JSON.stringify(moiNhat.current);
    const tenGui = tenMoiNhat.current.trim();
    try {
      const r = await fetch("/quan-ly/soan/luu", { method: "POST", headers: { "Content-Type": "application/json" }, body: `{"id":${JSON.stringify(tep.id)},"ten":${JSON.stringify(tenGui)},"noiDung":${nd}}` });
      const kq = (await r.json().catch(() => ({}))) as { loi?: string; ngay?: number; ten?: string };
      if (!r.ok) throw new Error(kq.loi ?? "Chưa lưu được, thử lại sau.");
      daLuu.current = { nd, ten: tenMoiNhat.current.trim() === tenGui ? tenMoiNhat.current : tenGui };
      // Máy chủ đổi tên để không trùng tài liệu khác (thêm "(2)")
      if (kq.ten && tenGon(kq.ten) !== tenGui && tenMoiNhat.current.trim() === tenGui) {
        tenMoiNhat.current = tenGon(kq.ten);
        daLuu.current.ten = tenMoiNhat.current;
        setTen(tenMoiNhat.current);
      }
      if (kq.ngay) setLuc(kq.ngay);
      setLoi(null);
      return true;
    } catch (e) {
      setLoi(e instanceof Error ? e.message : "Chưa lưu được.");
      return false;
    }
  }

  async function luu(): Promise<boolean> {
    if (hen.current) clearTimeout(hen.current);
    // Đang gửi bản trước thì chờ xong rồi gửi tiếp bản mới nhất
    while (dangGui.current) await dangGui.current;
    if (!conThayDoi()) {
      setTrangThai("da-luu");
      return true;
    }
    setTrangThai("dang-luu");
    const viec = guiMotLan();
    dangGui.current = viec;
    const ok = await viec;
    dangGui.current = null;
    setTrangThai(ok ? (conThayDoi() ? "chua-luu" : "da-luu") : "loi");
    if (ok && conThayDoi()) henLuu();
    return ok;
  }

  useEffect(() => {
    luuRef.current = luu;
    suaRef.current = sua;
  });

  // Trình soạn báo nội dung mới; chỉ đọc refs nên gọi từ bản cũ của hàm vẫn đúng
  const doi = useCallback((nd: NoiDung) => {
    moiNhat.current = nd;
    if (!suaRef.current || !conThayDoi()) return;
    setTrangThai("chua-luu");
    henLuu();
  }, []);

  // Ctrl+S để lưu ngay; rời trang khi còn thay đổi chưa lưu thì hỏi lại
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (suaRef.current) void luuRef.current();
      }
    };
    const roi = (e: BeforeUnloadEvent) => {
      if (suaRef.current && conThayDoi()) e.preventDefault();
    };
    window.addEventListener("keydown", phim, true);
    window.addEventListener("beforeunload", roi);
    return () => {
      window.removeEventListener("keydown", phim, true);
      window.removeEventListener("beforeunload", roi);
      // Chuyển trang trong Hub (sang tài liệu khác, về danh sách) thì lưu nốt phần chưa lưu.
      // Đợi một nhịp để trình soạn kịp gửi thay đổi cuối cùng.
      setTimeout(() => {
        if (suaRef.current && conThayDoi()) void luuRef.current();
      }, 0);
    };
  }, []);

  // Lưu xong rồi mới xuất, để tệp tải về đúng bản đang thấy
  async function moXuat(dang: "docx" | "xlsx" | "in") {
    const url = `/tai-lieu/soan/${tep.id}/xuat?dang=${dang === "in" ? "html&in" : dang}`;
    const cua = dang === "in" ? window.open("about:blank", "_blank") : null;
    if (sua && conThayDoi() && !(await luu())) {
      cua?.close();
      return baoLoi("Chưa lưu được nên chưa xuất. Thử lại sau.");
    }
    if (cua) cua.location.href = url;
    else {
      // Tải tệp về (route trả tệp đính kèm, trang hiện tại giữ nguyên)
      const a = document.createElement("a");
      a.href = url;
      a.click();
    }
  }

  const chu: Record<TrangThai, string> = {
    "da-luu": `Đã lưu ${new Date(luc * 1000).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" })}`,
    "chua-luu": "Có thay đổi chưa lưu",
    "dang-luu": "Đang lưu…",
    loi: loi ?? "Chưa lưu được",
  };
  const nutPhu = "rounded-md bg-nen-noi px-3.5 py-2 text-[14px] font-semibold hover:bg-nhan-nhat hover:text-nhan";

  return (
    <div className="pt-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1 basis-80">
          <p className="text-[13px] text-chu-phu">
            <Link href="/tai-lieu" className="hover:text-nhan">
              Tài liệu
            </Link>
            {tep.thuMuc && (
              <>
                {" / "}
                <Link href={`/tai-lieu?thu-muc=${encodeURIComponent(tep.thuMuc)}`} className="font-semibold text-nhan hover:underline">
                  {tep.thuMuc}
                </Link>
              </>
            )}
            <span className="ml-2 rounded bg-cam-nen px-1.5 py-0.5 text-[11px] font-semibold text-cam-dam">{vanBan ? "Văn bản" : "Bảng tính"}</span>
          </p>
          {sua ? (
            <input
              value={ten}
              onChange={(e) => {
                setTen(e.target.value);
                tenMoiNhat.current = e.target.value;
                if (e.target.value.trim()) {
                  setTrangThai("chua-luu");
                  henLuu();
                }
              }}
              aria-label="Tên tài liệu"
              placeholder="Tên tài liệu"
              className="mt-1 w-full max-w-2xl rounded-md border border-transparent bg-transparent px-1 -ml-1 text-2xl font-bold outline-none hover:border-vien focus:border-nhan"
            />
          ) : (
            <h1 className="mt-1 text-2xl font-bold">{ten}</h1>
          )}
          {sua && (
            <p className={`text-[13px] ${trangThai === "loi" ? "font-semibold text-cam-dam" : "text-chu-phu"}`} aria-live="polite">
              {chu[trangThai]} · tự lưu khi bạn ngừng gõ, hoặc bấm Ctrl+S
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {sua && (
            <button type="button" onClick={() => void luu()} disabled={trangThai === "dang-luu"} className="rounded-md bg-nhan px-4 py-2 text-[14px] font-semibold text-white hover:bg-nhan-dam disabled:opacity-60">
              Lưu
            </button>
          )}
          <button type="button" onClick={() => void moXuat(vanBan ? "docx" : "xlsx")} className={nutPhu}>
            Tải {vanBan ? ".docx" : ".xlsx"}
          </button>
          <button type="button" onClick={() => void moXuat("in")} className={nutPhu}>
            In / PDF
          </button>
          <NutChiaSe id={tep.id} ma={tep.chiaSe} />
          {sua && <NutTaoMoi thuMuc={tep.thuMuc ?? null} nho />}
        </div>
      </div>

      <div className="mt-4">
        {vanBan ? (
          <SoanVanBan key={String(sua)} id={tep.id} ban={noiDung as VanBan} sua={sua} doi={doi} />
        ) : (
          <SoanBangTinh key={String(sua)} id={tep.id} ban={noiDung as BangTinh} sua={sua} doi={doi} />
        )}
      </div>
    </div>
  );
}
