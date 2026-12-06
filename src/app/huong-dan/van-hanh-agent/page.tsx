import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { DongLenh } from "@/components/NutChep";
import { docQuyTrinh } from "@/lib/quy-trinh";

export const metadata: Metadata = {
  title: "Vận hành agent từ A đến Z",
  description: "Cài máy một lần, giao việc cho agent, duyệt, sửa quy trình và theo dõi chất lượng trên Digital Business Hub.",
};

function Buoc({ so, tieuDe, children }: { so: number | string; tieuDe: string; children: React.ReactNode }) {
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

const Phan = ({ chu, tieuDe, moTa }: { chu: string; tieuDe: string; moTa?: string }) => (
  <div className="mt-10 mb-5">
    <p className="text-[12px] font-semibold tracking-wider text-cam-dam uppercase">{chu}</p>
    <h2 className="mt-1 text-2xl font-bold">{tieuDe}</h2>
    {moTa && <p className="mt-2 text-[14px] text-chu-phu">{moTa}</p>}
  </div>
);

const THU = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

// Danh sách quy trình đang có, đọc thẳng từ Hub để hướng dẫn luôn khớp
async function QuyTrinhDangCo() {
  await connection();
  const ds = await docQuyTrinh();
  if (!ds.length) return <p className="text-[14px] text-chu-phu">Chưa có quy trình nào.</p>;
  return (
    <div className="overflow-x-auto rounded-xl border border-vien">
      <table className="w-full text-[13px]">
        <thead className="bg-nen-phu text-left text-[12px] text-chu-phu">
          <tr>
            <th className="px-3 py-2 font-semibold">Quy trình</th>
            <th className="px-3 py-2 font-semibold">Ai làm</th>
            <th className="px-3 py-2 font-semibold">Lịch</th>
            <th className="px-3 py-2 font-semibold">Câu gõ trong chat (thư mục F:\MAPS)</th>
          </tr>
        </thead>
        <tbody>
          {ds.map((q) => (
            <tr key={q.id} className="border-t border-vien align-top">
              <td className="px-3 py-2">
                <Link href={`/quy-trinh/${q.id}`} className="font-semibold text-nhan hover:underline">
                  {q.ten}
                </Link>
                <span className="block text-[12px] text-chu-phu">
                  {q.id} · {q.buoc.length} bước, {q.buoc.filter((b) => b.duyet).length} điểm duyệt
                </span>
              </td>
              <td className="px-3 py-2">{q.chayNen ? "Bộ chạy nền tự làm" : "Bạn mở chat"}</td>
              <td className="px-3 py-2">{q.lich?.bat ? `${q.lich.thu.map((t) => THU[t]).join(", ")} lúc ${q.lich.gio}h` : "Không"}</td>
              <td className="px-3 py-2">Chạy quy trình {q.id}: &lt;đề bài&gt;</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function VanHanhAgent() {
  return (
    <div className="max-w-3xl">
      <section className="py-10">
        <p className="text-[13px] font-semibold tracking-wider text-cam-dam uppercase">
          <Link href="/huong-dan" className="hover:underline">
            Hướng dẫn
          </Link>{" "}
          / Vận hành agent
        </p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">Vận hành agent từ A đến Z</h1>
        <p className="mt-3 text-chu-phu">
          Hub giữ ba thứ: <b>Sổ agent</b> (ai làm), <b>Quy trình</b> (làm theo thứ tự nào, bước nào chờ người duyệt) và <b>Hộp việc</b> (việc đang chờ làm).
          Agent chạy trên máy bằng Claude Code, đọc quy trình trên Hub rồi báo cáo từng bước về Hub.
        </p>
        <div className="mt-5 rounded-xl border border-vien bg-nen-phu p-4 text-[14px]">
          <p className="font-semibold">Một việc đi qua Hub như sau</p>
          <p className="mt-2 text-chu-phu">
            Giao việc → agent làm lần lượt từng bước → tới bước có <b>Người duyệt</b> thì dừng → bạn bấm <b>Duyệt</b> hoặc <b>Trả về</b> → agent làm tiếp (hoặc sửa theo
            góp ý) → hoàn tất.
          </p>
        </div>
      </section>

      <Phan chu="Phần 1" tieuDe="Chuẩn bị máy (làm một lần)" moTa="Mỗi người, mỗi máy làm một lần. Đổi máy hoặc đổi tài khoản Claude thì làm lại bước 4 và 6." />
      <ol>
        <Buoc so={1} tieuDe="Cài ứng dụng Claude trên máy tính">
          <p>Đăng nhập bằng tài khoản Claude có Claude Code. Agent chạy trong tab Code của ứng dụng.</p>
        </Buoc>
        <Buoc so={2} tieuDe="Có thư mục dự án MAPS">
          <p>
            Thư mục <code>F:\MAPS</code> (hoặc nơi bạn chép bộ dự án) phải có <code>CLAUDE.md</code> và <code>scripts\hub-bao-cao.mjs</code>. CLAUDE.md dặn agent đọc
            quy trình trên Hub và báo cáo sau mỗi bước.
          </p>
        </Buoc>
        <Buoc so={3} tieuDe="Tạo mã báo cáo">
          <p>
            Vào <Link href="/quan-ly/ma-bao-cao" className="text-nhan underline">Quản lý → Mã báo cáo</Link>, tạo một mã cho máy của bạn và chép mã đó. Mã chỉ hiện một
            lần.
          </p>
        </Buoc>
        <Buoc so={4} tieuDe="Đặt mã vào máy">
          <p>Mở PowerShell, gõ lệnh dưới (thay chữ trong ngoặc bằng mã vừa chép), rồi tắt hẳn và mở lại ứng dụng Claude:</p>
          <DongLenh lenh={`[Environment]::SetEnvironmentVariable("HUB_MA_BAO_CAO", "<dán mã vào đây>", "User")`} />
          <p>Không dán mã vào khung chat, tệp hay tin nhắn nào. Lộ mã thì vào trang Mã báo cáo thu hồi và tạo mã mới.</p>
        </Buoc>
        <Buoc so={5} tieuDe="Kiểm tra máy đã nối với Hub">
          <p>Trong tab Code, chọn thư mục F:\MAPS rồi gõ:</p>
          <DongLenh lenh="Chạy node scripts/hub-bao-cao.mjs quy-trinh" />
          <p>Thấy danh sách quy trình là xong. Thấy dòng bắt đầu bằng [hub] là mã chưa đúng: làm lại bước 4.</p>
        </Buoc>
        <Buoc so={6} tieuDe="Bật bộ chạy nền (nếu muốn máy tự làm)">
          <p>
            Trong ứng dụng Claude, mở mục <b>Scheduled</b> (tác vụ hẹn giờ), chọn <b>Bộ chạy nền MAPS</b>. Tác vụ thức dậy mỗi 15 phút từ 7h đến 22h, mọi ngày trong tuần.
            Bấm <b>Run now</b> một lần để thử; lần đầu ứng dụng hỏi quyền chạy lệnh thì cho phép.
          </p>
          <p>Bộ chạy chỉ làm khi máy bật và ứng dụng Claude đang mở. Đổi tài khoản Claude thì phải tạo lại tác vụ này.</p>
        </Buoc>
      </ol>

      <Phan chu="Phần 2" tieuDe="Giao việc" moTa="Có ba cách. Cách nào thì việc cũng nằm trong Hộp việc của quy trình, xem được trên Hub." />
      <ol>
        <Buoc so="A" tieuDe="Giao trên Hub, máy tự làm">
          <p>
            Vào <Link href="/quy-trinh" className="text-nhan underline">Quy trình</Link>, mở quy trình có nhãn <b>Bộ chạy nền tự làm</b>. Ở khung <b>Hộp việc</b>, ghi đề
            bài (ví dụ &quot;Khảo sát VPS, phí giao dịch trực tuyến và lãi margin so với MAS&quot;) rồi bấm <b>Giao việc</b>.
          </p>
          <p>Trong vòng khoảng 15 phút (7h–22h), bộ chạy nhận việc, làm tới bước cần duyệt và hiện thông báo trên máy.</p>
        </Buoc>
        <Buoc so="B" tieuDe="Làm trong chat">
          <p>Dùng cho quy trình có nhãn Làm trong chat, hoặc khi bạn muốn xem agent làm. Mở tab Code ở thư mục F:\MAPS và gõ một trong các câu:</p>
          <DongLenh lenh="Chạy quy trình khao-sat-doi-thu: khảo sát VPS, phí giao dịch và margin so với MAS" />
          <DongLenh lenh="Làm việc trong hộp của quy trình maps-video" />
          <DongLenh lenh="Làm tiếp lần chạy <mã lần chạy>" />
          <p>Agent tự đọc quy trình trên Hub, làm đúng thứ tự và báo cáo từng bước.</p>
        </Buoc>
        <Buoc so="C" tieuDe="Theo lịch">
          <p>
            Mở quy trình, tích <b>Tự giao việc theo lịch</b>, chọn thứ, giờ và đề bài, rồi bấm <b>Lưu thay đổi</b>. Tới giờ, Hub tự thả việc vào hộp. Lịch vừa bật
            không chạy bù các giờ đã qua.
          </p>
        </Buoc>
      </ol>

      <Phan chu="Phần 3" tieuDe="Duyệt và trả về" moTa="Agent không bao giờ tự duyệt. Bước có đánh dấu Người duyệt luôn dừng chờ bạn." />
      <ol>
        <Buoc so={1} tieuDe="Biết có việc chờ duyệt">
          <p>
            Trang Quy trình hiện dòng tím <b>Chờ bạn duyệt</b> kèm mã lần chạy. Bộ chạy nền cũng nhắc trong thông báo trên máy.
          </p>
        </Buoc>
        <Buoc so={2} tieuDe="Xem kết quả">
          <p>Mở quy trình, ở mục Các lần chạy chọn lần chạy đó. Bước chờ duyệt có màu tím, kèm link kết quả (tệp, deck, bảng số liệu).</p>
        </Buoc>
        <Buoc so={3} tieuDe="Bấm Duyệt hoặc Trả về">
          <p>
            <b>Duyệt</b>: agent làm bước kế. <b>Trả về</b>: ghi góp ý cụ thể (sai ở đâu, sửa thế nào) rồi bấm Gửi trả về. Agent sửa đúng theo góp ý. Góp ý cũng vào Sổ
            bài học để lần sau agent tránh lặp lại.
          </p>
          <p>Sau khi bấm, việc làm tiếp tự vào Hộp việc. Quy trình làm trong chat thì mở chat và gõ &quot;Làm tiếp lần chạy &lt;mã&gt;&quot;.</p>
          <p>Đang ở trong chat thì có thể duyệt luôn bằng lời: &quot;Duyệt bước Chốt phạm vi&quot; hoặc &quot;Trả về bước Kịch bản: &lt;góp ý&gt;&quot;.</p>
        </Buoc>
      </ol>

      <Phan chu="Phần 4" tieuDe="Sửa quy trình" moTa="Sửa trên Hub là đủ. Agent đọc bản mới ngay ở bước kế tiếp, không cần sửa skill." />
      <ul className="list-disc space-y-2 pl-5 text-[14px] text-chu-phu">
        <li>
          <b>Thêm bước</b>: bấm + Thêm bước, rồi kéo chấm cam của bước trước sang chấm xanh của bước mới để nối.
        </li>
        <li>
          <b>Sửa một bước</b>: bấm vào bước trên sơ đồ để đổi agent, bật Người duyệt, ghi lời Dặn, đầu vào, đầu ra.
        </li>
        <li>
          <b>Vòng sửa</b>: ở bước kiểm tra (QC, kiểm chứng), thêm vòng sửa quay về bước cần sửa và số vòng tối đa. Hết vòng mà vẫn lỗi thì Hub chuyển sang chờ bạn quyết.
        </li>
        <li>
          <b>Cho bộ chạy nền tự làm</b>: chỉ bật khi mọi bước làm được trên máy mà không cần đăng nhập trang nào và không đăng gì ra ngoài.
        </li>
        <li>
          Sửa xong bấm <b>Lưu thay đổi</b>. Chưa lưu thì agent vẫn đọc bản cũ.
        </li>
      </ul>

      <Phan chu="Phần 5" tieuDe="Theo dõi để agent tốt dần lên" />
      <ul className="list-disc space-y-2 pl-5 text-[14px] text-chu-phu">
        <li>
          <b>Sổ bài học</b> (cuối trang mỗi quy trình): lỗi từng bị trả về theo từng bước. Agent đọc 5 bài của bước trước khi làm. Ghim bài quan trọng, xoá bài đã lỗi
          thời.
        </li>
        <li>
          <b>Chất lượng</b> (trang từng agent trong <Link href="/so-agent" className="text-nhan underline">Sổ agent</Link>): tỷ lệ đạt ngay lần đầu, số vòng sửa trung
          bình, token mỗi lần chạy, so với 30 ngày trước. Tỷ lệ đạt lần đầu giảm là lúc nên xem lại skill hoặc lời Dặn của bước.
        </li>
        <li>
          <b>Token</b>: mỗi bước có số token đã dùng. Bước tốn bất thường thường do đầu vào quá dài hoặc lời Dặn chưa rõ.
        </li>
      </ul>

      <Phan chu="Phần 6" tieuDe="Các quy trình đang có" />
      <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-nen-phu" />}>
        <QuyTrinhDangCo />
      </Suspense>

      <Phan chu="Phần 7" tieuDe="Khi có trục trặc" />
      <div className="overflow-x-auto rounded-xl border border-vien">
        <table className="w-full text-[13px]">
          <thead className="bg-nen-phu text-left text-[12px] text-chu-phu">
            <tr>
              <th className="px-3 py-2 font-semibold">Hiện tượng</th>
              <th className="px-3 py-2 font-semibold">Cách xử lý</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Việc nằm ở Chờ bộ chạy mãi", "Máy tắt, ứng dụng Claude đóng, ngoài giờ chạy, hoặc quy trình chưa bật Cho bộ chạy nền tự làm. Mở ứng dụng rồi bấm Run now."],
              ["Lệnh in ra dòng [hub] Mã báo cáo không đúng", "Mã chưa đặt hoặc đã bị thu hồi. Tạo mã mới, đặt lại (Phần 1, bước 4), mở lại ứng dụng."],
              ["Việc kẹt ở Đang làm", "Bộ chạy bị ngắt giữa chừng. Sau 3 giờ việc tự mở lại cho lần chạy sau nhận."],
              ["Agent làm sai thứ tự hoặc thiếu bước", "Kiểm tra quy trình trên Hub đã bấm Lưu thay đổi chưa, rồi bảo agent làm tiếp lần chạy đó."],
              ["Bước bị trả về nhiều lần", "Xem Sổ bài học của bước, ghim bài quan trọng, ghi lời Dặn rõ hơn."],
              ["Hub đòi đăng nhập lại", "Phiên đăng nhập hết hạn. Đăng nhập bằng tài khoản chung của team."],
            ].map(([a, b]) => (
              <tr key={a} className="border-t border-vien align-top">
                <td className="px-3 py-2 font-semibold">{a}</td>
                <td className="px-3 py-2 text-chu-phu">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="h-10" />
    </div>
  );
}
