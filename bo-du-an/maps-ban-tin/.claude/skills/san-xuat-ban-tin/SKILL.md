---
name: san-xuat-ban-tin
description: Quy trình TỔNG sản xuất một video MAPS – Bản tin thị trường từ đầu đến cuối (tìm tin → chọn chủ đề → kịch bản → storyboard → ảnh thật → kiểm nền tảng → audit → dựng phim Motion → audit phim → gửi anh). Gọi đúng skill và agent con theo thứ tự, có điểm dừng chờ anh duyệt. Dùng khi anh nói "làm bản tin hôm nay", "sản xuất video ngày dd.MM", "chạy quy trình", "làm từ đầu", hoặc khi không rõ bước tiếp theo.
---

# Sản xuất bản tin: quy trình tổng

> **Luôn đọc `.claude/skills/quy-chuan-maps/SKILL.md` trước.** Quy chuẩn thắng mọi skill khi mâu thuẫn. Ngày mẫu đã làm đủ quy trình: **27.11.2026** (`data/2026-11-27/`).

## Bản đồ quy trình

| # | Bước | Skill / agent / script | Đầu ra trong `data/<ngày>/` | Dừng chờ anh? |
|---|---|---|---|---|
| 1 | Lấy tin, số liệu thị trường | skill `tim-tin` | `news.tsv`, `market.tsv`, `links.tsv` | Không |
| 2 | Chọn **2 tin hot** khác chủ đề, Hội đồng thẩm định | skill `chon-chu-de` (agent `hd-bien-tap`, `hd-kiem-chung`, `hd-tuan-thu`); đọc `ban-giao/so-chi-so.tsv` để ưu tiên dạng tin từng giữ chân tốt | `shortlist.md`, `topic.md` | Báo kết quả |
| 3 | Kịch bản + 3 tiêu đề đăng + caption từng nền tảng | skill `viet-kich-ban` (đọc `ban-giao/thu-vien-hook.tsv`); agent `bien-tap-loi-thoai`, `bien-tap-tin-tai-chinh`, `hd-tuan-thu` soát | `kich-ban.md`, `loi-vbee.txt` | **Có: anh duyệt kịch bản, chọn tiêu đề** |
| 4 | **Thu giọng** (ngay sau khi duyệt kịch bản, chạy song song bước 5–9) | Vbee Anh Tú Pro (Beta) 1.33x (anh chốt 03.12.2026, thay Mạnh Dũng; outro cũng giọng này), sau có thể chuyển ElevenLabs; với Vbee trên Chrome: 8 đoạn tạo một lần ở 1.33x (anh chốt 02.12.2026), cách nhau `<break time=3s/>` gõ thẳng vào văn bản → `engine-v2/tach-giong.ps1` → **`engine-v2/sua-giong.ps1 -Day <ngày> -ChiDo`** (giữ nguyên giọng, đo mốc lặng thật để chữ cam karaoke khớp nhịp đọc; anh chốt 02.12.2026); outro riêng 1.25x, không khoảng nghỉ. Gõ xong đợi khoảng 8 giây hết "Đang lưu" mới bấm. Đo bằng `do-mp3.ps1 -Dir giong -Lang`; ghi `"giong"` vào `phim.json`, `"subs"`/`"hien_ten"` cho outro | `giong/01…08.mp3, outro.mp3` | Không |
| 5 | Số liệu cho biểu đồ | agent `web-fetch` (ví dụ chuỗi VN-Index từ Investing.com) | `*.tsv` kèm dòng nguồn | Không |
| 6 | Ảnh, footage, logo thật | skill `tim-anh` (tự tải, không hỏi; kiểm chứng 5 bước) | `anh/<slug>/` + `giay-phep.json`, `so-nguon-anh.tsv`; kho `ban-giao/kho-anh.tsv` | Không |
| 7 | Vẽ storyboard | skill `ve-storyboard`: viết phần giữa `storyboard/mid/<id>.html`, ghép bằng `ve-storyboard/scripts/ghep-khung.ps1`. **Khung 0 có ngay số lớn + chữ hook** (cùng ngôn ngữ hình với thumbnail); thẻ không rỗng quá 0,8 giây; mốc `data-t` khớp lúc lời nhắc tới | `storyboard/project/*.dc.html`, `asset-map.tsv` | — |
| 8 | Kiểm hiển thị mọi nền tảng | `ve-storyboard/scripts/kiem-nen-tang.ps1 -Day <ngày>` | `storyboard/kiem-nen-tang/` (0 lỗi) | Không |
| 9 | Audit storyboard | agent `audit-thiet-ke`, `bien-tap-loi-thoai`, `bien-tap-tin-tai-chinh` (song song) | sửa lỗi Cao | **Có: anh duyệt storyboard** |
| 10 | Dựng phim theo giọng | `engine-v2/dung-phim-storyboard.ps1 -Day` (cảnh = giọng + 0,1 giây; phụ đề neo vào quãng lặng thật; chuyển động nội suy theo mốc trang) → `engine-v2/ghep-giong.ps1 -Day`. Chưa có giọng thì dựng theo nhịp ước và kiểm bằng `kiem-nhip.ps1` | `film-v3/`, `giong/giong-lien.mp3`, `moc.tsv` | Không |
| 11 | **Soát trước export** | `engine-v2/kiem-truoc-xuat.ps1 -Day`: chụp mọi mốc trang + mốc outro, **kiểm khung 0** (không chỉ có nền, số chính rõ trước 0,3 giây) + `engine-v2/kiem-chuyen-dong.ps1 -Day` (không quãng đứng yên > 1,2 giây). Xem tờ kiểm; đạt mới đi tiếp | `film-v3/kiem-truoc-xuat.jpg` | Không |
| 12 | Audit phim (trên tờ kiểm) | 3 agent song song: `audit-thiet-ke`, `bien-tap-tin-tai-chinh` (đường cong giữ chân), `bien-tap-loi-thoai` (chữ, số, tuân thủ). Sửa rồi lặp bước 10–11 | — | Không |
| 13 | Đưa lên phim Motion | `ArtifactData batch` với `file_path` = `film-v3/upload/*.json`; ảnh qua `Artifact publish asset:true` + doc `assets/<tên>` | link phim | Không |
| 14 | Xuất video hoàn chỉnh (**một lần**) | Motion Export MP4 1080p, 30 fps, High (khoảng 11 phút; báo trước để anh canh) → **anh bấm "Lưu tệp"** → `engine-v2/ghep-video.ps1 -Day` (ghép giọng, không nhạc nền — `-NhacVol 0` mặc định, 8 Mbps, tự kiểm; chặn MP4 cũ) | `xuat/nhip-thi-truong-<ngày>.mp4`, `xuat/kiem.txt` | Chỉ bấm Lưu tệp |
| 15 | Audit video hoàn chỉnh | `engine-v2/audit-video.ps1 -Day`: âm thanh (đỉnh, rè, giọng hơn nhạc ≥ 12 dB, mất tiếng, giọng vào đúng mốc), **từng khung** (giật, lặp, chớp, đen, khung 0), phụ đề lật so với mốc, tờ khung 4 khung/giây | `xuat/audit/` | Không |
| 16 | Thumbnail | Design canvas 1080×1920 từ mẫu B4 `data/2026-11-30/thumbnail/project/B4.dc.html` (hook một dòng ≤ 18 ký tự là chữ lớn nhất, số chính cam nhỏ hơn hook, lề phải 120 px); chụp kiểm có vạch vùng an toàn; soát `hd-tuan-thu` | `thumbnail/project/*.dc.html` | **Có: anh duyệt** |
| 17 | Xuất thumbnail | `engine-v2/xuat-thumbnail.ps1 -Day <ngày> -Board <artboard>` | `xuat/nhip-thi-truong-<ngày>-thumbnail.png` | Không |
| 18 | Gửi anh bộ đăng | **`data/<ngày>/xuat/`**: video + thumbnail cùng tên gốc, `kiem.txt`, `audit/`; tiêu đề, caption từng nền tảng, hashtag trong `kich-ban.md`; ghi `ban-giao/BAN-GIAO.md` | — | **Có: anh duyệt phim** |
| 19 | **Đo hiệu quả sau đăng** | skill `do-hieu-qua`: ghi chỉ số 24 giờ và 72 giờ vào `ban-giao/so-chi-so.tsv`; hook giữ chân tốt vào `ban-giao/thu-vien-hook.tsv`; tổng kết tuần | `ket-qua.md` | Không |

## Nguyên tắc xuyên suốt (tóm tắt, chi tiết ở quy chuẩn)
- **Moodboard là design system, không phải bộ khung.** Dạng hình mỗi khung suy từ nội dung: câu đọc → ý cần hiểu → dạng hình → dựng bằng design system. Mỗi khung có ít nhất một hình thật: biểu đồ từ số liệu, bản đồ, ảnh, logo. **Minh họa: ảnh thật trước; không có ảnh phù hợp mới thiết kế graphic đẹp, chi tiết, không dùng icon đơn giản** (anh chốt 1.12.2026).
- **Bản tin 2 tin hot** (anh chốt 30.11.2026), nhịp nhanh 4,5 tiếng/giây (dải 4,2–4,6).
- **Giữ chân người xem:** hook ≤ 5 giây có vòng mở và khung sau trả lời; khung "vì sao tôi quan tâm" đặt ngay sau hook; mỗi khung một chuyển động gắn lời; điểm cắt 3–4 giây.
- **Đồng bộ hình – lời:** con số, thẻ, logo hiện đúng lúc lời đọc nhắc tới (lệch ≤ 0,5 giây); số đếm không hiện "0" trước mốc; không có quãng lặng > 4 giây.
- **Mẫu đầy đủ mới nhất:** 30.11.2026 (`data/2026-11-30/`, 2 tin, phim https://claude.ai/artifact/FrX9npghXG7eB73CQ2YQ22).
- **Ảnh thật:** nguồn giấy phép mở trước, sau đó báo chí/Google theo sử dụng hợp lý (ít, ngắn, có biến đổi, ghi nguồn, kiểm chứng). Mã cổ phiếu kèm logo doanh nghiệp. Người: nhóm A/B nước ngoài; **lãnh đạo Việt Nam luôn cấm.**
- **Bố cục đã chốt:** chữ trong y 250–1440, x 60–960; phụ đề y 1194, 2 dòng ≤ 24 ký tự; dòng nguồn duy nhất ở y 1386, ≤ 48 ký tự. Số liệu vùng an toàn từng nền tảng chỉ để tham khảo (`ban-giao/vung-an-toan-nen-tang.md`).
- **Outro** chép nguyên văn `dung-video/template/scene-outro.js`, luôn là cảnh cuối, 16 giây.
- **Thời lượng không cố định, ưu tiên nhanh gọn** (anh chốt 1.12.2026).
- **Kiểm bằng mắt:** dùng Claude in Chrome (anh đã kết nối) để mở canvas và phim, so cạnh moodboard trước khi gửi.

## Điều không làm
- Không tự đổi câu chữ, thứ tự hay bố cục đã được anh duyệt khi agent audit đề xuất. Đề xuất nào làm đổi thứ tự, cắt khung, bỏ ảnh hoặc đổi lời đã duyệt: **hỏi anh trước**. Agent audit có thể dựa vào quy tắc cũ (ví dụ "cấm hình người thật"), nên phải đối chiếu quy chuẩn hiện hành.
- Không bịa số liệu, không khuyến nghị đầu tư, không khẳng định nhân quả khi nguồn không nói.
- Không lách hệ thống bảo vệ (ví dụ đổi định danh trình tải để vượt chặn).

## Còn thiếu (xem `ban-giao/BAN-GIAO.md`)
- Giọng ElevenLabs (anh sẽ chuyển sau) hoặc API Vbee để thu giọng không qua trình duyệt (cần anh tạo khóa, lưu biến môi trường). Bước bấm "Lưu tệp" khi export Motion vẫn do anh làm.
- Node.js, FFmpeg để render tự động.
