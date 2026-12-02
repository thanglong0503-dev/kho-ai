import { DongLenh } from "@/components/NutChep";
import { REPO_KHO, TEN_MARKETPLACE } from "@/lib/du-lieu";

// Hai cách cài một skill của kho: ứng dụng Claude (tải zip) và Claude Code (lệnh plugin)
export function CachCai({ ten, dungLuong }: { ten: string; dungLuong: string }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="min-w-0 rounded-3xl bg-nen-phu p-6">
        <p className="text-[13px] font-semibold text-chu-phu uppercase">Ứng dụng Claude · claude.ai</p>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-[14px]">
          <li>Tải file zip bên dưới, giữ nguyên, không cần giải nén.</li>
          <li>
            Trong Claude, mở <b>Settings → Capabilities</b> và bật <b>Code execution</b> (skill cần tính năng này).
          </li>
          <li>
            Mở <b>Customize → Skills</b>, chọn thêm skill (<b>Upload skill</b>) rồi chọn file zip vừa tải.
          </li>
          <li>Bật công tắc của skill. Từ giờ Claude tự dùng skill khi gặp đúng việc.</li>
        </ol>
        <a href={`/tai/${ten}.zip`} download className="mt-5 inline-flex max-w-full rounded-full bg-nhan px-5 py-2.5 font-semibold break-all text-white">
          Tải {ten}.zip · {dungLuong}
        </a>
      </div>
      <div className="min-w-0 rounded-3xl bg-nen-phu p-6">
        <p className="text-[13px] font-semibold text-chu-phu uppercase">Claude Code</p>
        <p className="mt-3 text-[14px]">Thêm kho một lần (gõ trong khung chat của Claude Code):</p>
        <div className="mt-2">
          <DongLenh lenh={`/plugin marketplace add ${REPO_KHO}`} />
        </div>
        <p className="mt-3 text-[14px]">Rồi cài skill này:</p>
        <div className="mt-2">
          <DongLenh lenh={`/plugin install ${ten}@${TEN_MARKETPLACE}`} />
        </div>
        <p className="mt-3 text-[14px]">Khi kho có bản mới, lấy bản mới bằng:</p>
        <div className="mt-2">
          <DongLenh lenh={`/plugin marketplace update ${TEN_MARKETPLACE}`} />
        </div>
      </div>
    </div>
  );
}
