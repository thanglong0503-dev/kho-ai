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
| 2 | Chọn chủ đề, Hội đồng thẩm định | skill `chon-chu-de` (agent `hd-bien-tap`, `hd-kiem-chung`, `hd-tuan-thu`) | `shortlist.md`, `topic.md` | Báo kết quả |
| 3 | Kịch bản | viết theo quy chuẩn mục 5, 9; agent `bien-tap-loi-thoai`, `bien-tap-tin-tai-chinh` soát | `kich-ban.md` | **Có: anh duyệt kịch bản** |
| 4 | Số liệu cho biểu đồ | agent `web-fetch` (ví dụ chuỗi VN-Index từ Investing.com) | `*.tsv` kèm dòng nguồn | Không |
| 5 | Ảnh, footage, logo thật | skill `tim-anh` (tự tải, không hỏi; kiểm chứng 5 bước) | `anh/<slug>/` + `giay-phep.json`, `so-nguon-anh.tsv`; kho `ban-giao/kho-anh.tsv` | Không |
| 6 | Vẽ storyboard | skill `ve-storyboard` (Design canvas, khổ 1080×1920) | `storyboard/project/*.dc.html`, `asset-map.tsv` | — |
| 7 | Kiểm hiển thị mọi nền tảng | `ve-storyboard/scripts/kiem-nen-tang.ps1 -Day <ngày>` | `storyboard/kiem-nen-tang/` (0 lỗi) | Không |
| 8 | Audit storyboard | agent `audit-thiet-ke`, `bien-tap-loi-thoai`, `bien-tap-tin-tai-chinh` (song song) | sửa lỗi Cao | **Có: anh duyệt storyboard** |
| 9 | Dựng phim | skill `dung-video` mục "Cách dựng từ storyboard": gắn `data-a/data-t`, viết `storyboard/phim.json`, chạy `engine-v2/dung-phim-storyboard.ps1` | `film-v3/` | Không |
| 10 | Chụp kiểm phim | `film-v3/test.html#<id>-t<giây×10>` qua msedge headless | `film-v3/to-duyet.png` | Không |
| 11 | Đưa lên phim Motion | `ArtifactData batch` với `file_path` = `film-v3/upload/*.json`; ảnh qua `Artifact publish asset:true` + doc `assets/<tên>` | link phim | Không |
| 12 | Audit phim | agent `bien-tap-tin-tai-chinh` + `audit-thiet-ke` (kèm `to-duyet.png`) | sửa rồi dựng lại bước 9–11 | Không |
| 13 | Gửi anh | link phim, tờ duyệt; ghi `kich-ban.md`, `ban-giao/BAN-GIAO.md` | — | **Có: anh duyệt phim** |

## Nguyên tắc xuyên suốt (tóm tắt, chi tiết ở quy chuẩn)
- **Moodboard là design system, không phải bộ khung.** Dạng hình mỗi khung suy từ nội dung: câu đọc → ý cần hiểu → dạng hình → dựng bằng design system. Mỗi khung có ít nhất một hình thật: biểu đồ từ số liệu, bản đồ, ảnh, logo hoặc minh họa khối phẳng.
- **Giữ chân người xem:** hook có vòng mở và khung sau trả lời; khung "vì sao tôi quan tâm" đặt ngay sau hook; mỗi khung một chuyển động gắn lời; điểm cắt 3–4 giây; lời đọc khoảng 3,25 tiếng/giây phải vừa thời lượng.
- **Ảnh thật:** nguồn giấy phép mở trước, sau đó báo chí/Google theo sử dụng hợp lý (ít, ngắn, có biến đổi, ghi nguồn, kiểm chứng). Mã cổ phiếu kèm logo doanh nghiệp. Người: nhóm A/B nước ngoài; **lãnh đạo Việt Nam luôn cấm.**
- **Bố cục đã chốt:** chữ trong y 250–1440, x 60–960; phụ đề y 1194, 2 dòng ≤ 24 ký tự; dòng nguồn duy nhất ở y 1386, ≤ 48 ký tự. Số liệu vùng an toàn từng nền tảng chỉ để tham khảo (`ban-giao/vung-an-toan-nen-tang.md`).
- **Outro** chép nguyên văn `dung-video/template/scene-outro.js`, luôn là cảnh cuối, 16 giây.
- **Tổng thời lượng 75–90 giây.**
- **Kiểm bằng mắt:** dùng Claude in Chrome (anh đã kết nối) để mở canvas và phim, so cạnh moodboard trước khi gửi.

## Điều không làm
- Không tự đổi câu chữ, thứ tự hay bố cục đã được anh duyệt khi agent audit đề xuất. Đề xuất nào làm đổi thứ tự, cắt khung, bỏ ảnh hoặc đổi lời đã duyệt: **hỏi anh trước**. Agent audit có thể dựa vào quy tắc cũ (ví dụ "cấm hình người thật"), nên phải đối chiếu quy chuẩn hiện hành.
- Không bịa số liệu, không khuyến nghị đầu tư, không khẳng định nhân quả khi nguồn không nói.
- Không lách hệ thống bảo vệ (ví dụ đổi định danh trình tải để vượt chặn).

## Còn thiếu (xem `ban-giao/BAN-GIAO.md`)
- Giọng đọc ElevenLabs: khi có, thay nhịp phụ đề ước tính bằng mốc thời gian thật.
- Skill viết kịch bản riêng.
- Node.js, FFmpeg để render tự động.
