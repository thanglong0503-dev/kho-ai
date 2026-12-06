import type { Metadata } from "next";
import Link from "next/link";
import { DongLenh } from "@/components/NutChep";
import { REPO_KHO, SKILL, TEN_MARKETPLACE } from "@/lib/du-lieu";

export const metadata: Metadata = {
  title: "Hướng dẫn cài skill",
  description: "Cách cài skill cho ứng dụng Claude (claude.ai, Claude Desktop) và Claude Code, cách cập nhật và gỡ.",
};

function Buoc({ so, tieuDe, children }: { so: number; tieuDe: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-cam text-[14px] font-bold text-black">{so}</span>
      <div className="min-w-0 flex-1 pb-6">
        <p className="font-semibold">{tieuDe}</p>
        <div className="mt-1.5 space-y-2 text-[14px] text-chu-phu">{children}</div>
      </div>
    </li>
  );
}

export default function HuongDan() {
  const vd = SKILL[0]?.ten ?? "ten-skill";
  return (
    <div className="max-w-3xl">
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-cam-dam uppercase">Hướng dẫn</p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">Cài skill cho Claude</h1>
        <p className="mt-3 text-chu-phu">
          Skill là một thư mục có tệp SKILL.md hướng dẫn Claude cách làm một việc. Claude chỉ đọc skill khi việc đang làm khớp với mô tả của skill,
          nên cài nhiều skill không làm Claude chậm đi.
        </p>
        <Link href="/huong-dan/van-hanh-agent" className="mt-5 block rounded-xl border border-vien p-4 hover:border-nhan">
          <span className="text-[12px] font-semibold tracking-wider text-cam-dam uppercase">Hướng dẫn khác</span>
          <span className="mt-1 block font-bold text-nhan">Vận hành agent từ A đến Z</span>
          <span className="mt-1 block text-[14px] text-chu-phu">Cài máy một lần, giao việc, duyệt, sửa quy trình và theo dõi chất lượng agent.</span>
        </Link>
      </section>

      <h2 className="text-2xl font-bold">Ứng dụng Claude (claude.ai, Claude Desktop)</h2>
      <ol className="mt-5">
        <Buoc so={1} tieuDe="Tải file zip của skill">
          <p>
            Vào <Link href="/kho-skill" className="text-nhan underline">Kho skill</Link>, mở skill cần dùng, bấm nút Tải. Giữ nguyên file zip, không
            giải nén.
          </p>
        </Buoc>
        <Buoc so={2} tieuDe="Bật Code execution">
          <p>
            Trong Claude, mở <b>Settings → Capabilities</b>, bật <b>Code execution and file creation</b>. Skill cần tính năng này để chạy.
          </p>
        </Buoc>
        <Buoc so={3} tieuDe="Tải skill lên">
          <p>
            Mở <b>Customize → Skills</b> (hoặc vào thẳng claude.ai/customize/skills), chọn thêm skill (<b>Upload skill</b>) và chọn file zip.
          </p>
        </Buoc>
        <Buoc so={4} tieuDe="Bật skill và dùng thử">
          <p>Bật công tắc cạnh tên skill. Mở cuộc trò chuyện mới và nhờ Claude làm đúng việc của skill, Claude sẽ báo đang dùng skill.</p>
          <p>Kho có bản mới thì tải zip mới, xóa skill cũ rồi tải lên lại.</p>
        </Buoc>
      </ol>

      <h2 className="mt-8 text-2xl font-bold">Claude Code</h2>
      <p className="mt-2 text-[14px] text-chu-phu">Cả kho là một kho plugin (marketplace) của Claude Code, nên cài và cập nhật bằng lệnh.</p>
      <ol className="mt-5">
        <Buoc so={1} tieuDe="Thêm kho (làm một lần)">
          <DongLenh lenh={`/plugin marketplace add ${REPO_KHO}`} />
          <p>Gõ trong khung chat của Claude Code. Dùng dòng lệnh Windows thì thay bằng:</p>
          <DongLenh lenh={`claude plugin marketplace add ${REPO_KHO}`} />
        </Buoc>
        <Buoc so={2} tieuDe="Cài skill">
          <DongLenh lenh={`/plugin install ${vd}@${TEN_MARKETPLACE}`} />
          <p>
            Thay <code>{vd}</code> bằng tên skill muốn cài, hoặc gõ <code>/plugin</code> để chọn trong danh sách.
          </p>
        </Buoc>
        <Buoc so={3} tieuDe="Lấy bản mới khi kho cập nhật">
          <DongLenh lenh={`/plugin marketplace update ${TEN_MARKETPLACE}`} />
          <p>
            Muốn tự cập nhật: gõ <code>/plugin</code>, vào mục Marketplaces, bật tự động cập nhật cho kho <b>{TEN_MARKETPLACE}</b>.
          </p>
        </Buoc>
        <Buoc so={4} tieuDe="Cách khác: chép tay">
          <p>
            Giải nén file zip vào thư mục <code>~/.claude/skills/</code> (Windows: <code>C:\Users\&lt;tên&gt;\.claude\skills\</code>) sao cho có
            đường dẫn <code>skills/{vd}/SKILL.md</code>. Cách này không tự cập nhật.
          </p>
        </Buoc>
      </ol>

      <h2 className="mt-8 text-2xl font-bold">Skill miễn phí của cộng đồng</h2>
      <ol className="mt-5">
        <Buoc so={1} tieuDe="Claude Code: chép prompt cài">
          <p>
            Mở một skill trong mục <Link href="/kho-skill?nguon=mien-phi" className="text-nhan underline">Skill miễn phí</Link>, bấm <b>Chép prompt</b>, dán
            vào khung chat của Claude Code. Claude tự tải skill từ kho gốc trên GitHub và đặt vào <code>~/.claude/skills/</code>.
          </p>
        </Buoc>
        <Buoc so={2} tieuDe="Ứng dụng Claude: tải zip">
          <p>Skill dùng được trên ứng dụng có thêm nút tải zip. Tải lên theo đúng các bước ở phần Ứng dụng Claude phía trên.</p>
        </Buoc>
      </ol>

      <h2 className="mt-8 text-2xl font-bold">Bộ dự án (ví dụ bộ MAPS bản tin)</h2>
      <p className="mt-2 text-[14px] text-chu-phu">
        Bộ dự án là cả một thư mục làm việc: CLAUDE.md, skill, agent và các tệp mẫu đi kèm, nên không cài như skill lẻ.
      </p>
      <ol className="mt-5">
        <Buoc so={1} tieuDe="Tải và giải nén">
          <p>Tải file zip ở trang bộ dự án, giải nén ra một thư mục riêng.</p>
        </Buoc>
        <Buoc so={2} tieuDe="Mở thư mục bằng Claude Code">
          <p>Trong ứng dụng Claude trên máy tính, vào tab Code và chọn thư mục vừa giải nén (hoặc mở cửa sổ dòng lệnh ở thư mục đó rồi gõ claude).</p>
        </Buoc>
        <Buoc so={3} tieuDe="Gõ câu bắt đầu">
          <p>Mỗi bộ dự án có một câu bắt đầu ghi ở trang chi tiết. Claude đọc CLAUDE.md và làm theo quy trình của bộ.</p>
        </Buoc>
      </ol>

      <h2 className="mt-8 text-2xl font-bold">Lưu ý an toàn</h2>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] text-chu-phu">
        <li>Skill có thể kèm mã chạy trên máy. Chỉ cài skill từ nguồn tin cậy và đọc qua SKILL.md trước khi cài.</li>
        <li>Không đưa mật khẩu, khóa API hay số liệu khách hàng vào skill. Kho này công khai.</li>
        <li>Muốn đưa skill mới lên kho, gửi cho người quản lý kho để kiểm tra trước khi đăng.</li>
      </ul>
    </div>
  );
}
