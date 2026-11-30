# Bàn giao dự án MAPS – Bản tin thị trường

Cập nhật: 27.11.2026. Thư mục này chứa toàn bộ những gì cần để một tài khoản khác làm tiếp dự án.

## 1. Mục tiêu

Mỗi ngày sản xuất tự động một video short dọc (1080×1920, 75–90 giây), đăng lúc 9h30. Pipeline gồm các bước sau:

1. **tìm tin**
2. **chọn chủ đề**, có Hội đồng thẩm định gồm 3 agent
3. **viết kịch bản** (chưa làm)
4. **dựng video**

Giai đoạn đầu anh duyệt kịch bản trước khi dựng. Mong muốn chi tiết của anh (50 câu trả lời) nằm trong `../BRIEF-KENH.md`.

## 2. Bản đồ thư mục

| Đường dẫn | Nội dung |
|---|---|
| `../CLAUDE.md` | Quy tắc cố định. Claude Code đọc file này mỗi phiên. |
| `../BRIEF-KENH.md` | Định hướng kênh, 50 câu trả lời của anh |
| `../brand/masvn-tokens.json` | Token màu, font, khung hình lấy từ masvn.com |
| `../.claude/skills/tim-tin/` | Lấy tin RSS theo phiên và ảnh chụp thị trường (PowerShell) |
| `../.claude/skills/chon-chu-de/` | Chấm điểm, lập shortlist, triệu tập Hội đồng |
| `../.claude/agents/hd-*.md` | 3 agent Hội đồng: Biên tập, Kiểm chứng, Tuân thủ |
| `../.claude/agents/audit-thiet-ke.md`, `bien-tap-loi-thoai.md`, `bien-tap-tin-tai-chinh.md` | 3 agent audit storyboard và phim: thiết kế, lời thoại, vai người xem |
| `../.claude/skills/san-xuat-ban-tin/` | **Quy trình tổng 13 bước** từ tìm tin tới gửi phim, điểm dừng chờ anh duyệt |
| `../.claude/skills/tim-anh/` | Tìm, tự tải ảnh/footage có giấy phép kèm bằng chứng; kho dùng lại `kho-anh.tsv` |
| `../.claude/skills/ve-storyboard/` | Vẽ storyboard trên Design canvas sau khi duyệt kịch bản, khung mẫu lưới tỷ lệ vàng |
| `../.claude/skills/dung-video/` | Quy trình dựng, template 11 cảnh, bản đồ Natural Earth |
| `../engine-v2/` | Engine dựng chuyển động từ `beats.json`, tự kiểm tra, tờ duyệt |
| `../data/<ngày>/` | Dữ liệu từng ngày: tin, shortlist, chủ đề |
| `canvas-outro/project/` | Bản mới nhất của canvas Outro (hướng A đã chốt), tải từ claude.ai |
| `canvas-moodboard/project/` | Moodboard: bài báo, bàn tròn, storyboard, bộ màu, phụ đề, 10 phương án outro cũ |
| `canvas-brand/project/` | Brand guideline và 11 option frame ban đầu |
| `assets/` | Logo MASVN (gốc, trắng, navy) và toàn bộ ảnh bản đồ |
| `assets/blob-map.csv` | Bảng đổi mã ảnh `/_blob/<id>` sang tên file trong `assets/` |
| `ghi-nho/` | Bản sao bộ nhớ dự án của Claude ở tài khoản cũ (bài học, quy tắc) |

## 3. Các artifact trên claude.ai

Các artifact dưới đây đang ở chế độ riêng tư của tài khoản cũ. Muốn tài khoản mới mở được thì chủ tài khoản cũ phải bấm **Share** trên từng trang. Nếu không share được, dùng các file đã tải trong thư mục này (xem mục 5).

| Artifact | Link | Trạng thái |
|---|---|---|
| Canvas Outro (đang dùng) | https://claude.ai/artifact/Tzho4b6jhgRiGTX2Nkn4eV | Hướng A "Đêm Trái Đất" đã chốt: A1–A4. B là dự phòng. K01–K10 là 10 kiểu karaoke đang chờ duyệt. |
| Phim Motion bản dựng thử | https://claude.ai/artifact/Xyi8QG9V4eUbie1oWnywYU | 11 cảnh, 90 giây, bộ màu MAPS Navy. **Outro trong phim vẫn là bản cũ**, chưa thay bằng hướng A. |
| Moodboard v2 | https://claude.ai/artifact/WYRTYBqkmiyXTUL8U5varK | Tham khảo |
| Brand guideline | https://claude.ai/artifact/PyEc66ngAq1YRuXkWDKdsx | Tham khảo |
| Design system tổ chức | https://claude.ai/artifact/6TXxg7sWpWHJU9uNJTaEqP | Mirae Asset Securities Design System, mặc định của tổ chức |

## 4. Quyết định đã chốt

> Từ 27.11.2026, nguồn chuẩn cho mọi quyết định là skill **`.claude/skills/quy-chuan-maps/SKILL.md`**. Mục dưới đây chỉ là bản tóm tắt lúc bàn giao.

- **Bộ màu MAPS Navy:** #03294E, #ECEFF4, #FFFFFF, cam #F58220.
- **Font:** Pretendard cho số và tiêu đề, Roboto Mono cho nhãn nhỏ (theo design system).
- **Logo:** đặt thẳng trên nền, không có ô nền, tại (60, 300), rộng 254 px.
- **Watermark:** "Trung Tâm Kinh Doanh Số" góc trên phải, độ mờ 50%.
- **Phụ đề karaoke:** kiểu **moodboard đã duyệt** (trọn 2 dòng, 51 px, từ đang đọc cam). K06 đã bỏ ngày 27.11.2026.
  - Kịch bản vẫn viết 2 dòng, mỗi dòng ≤ 24 ký tự. Trên hình hiện từng cụm tối đa 3 từ, chữ 84 px, bắt đầu ở y 1196.
  - Ngắt cụm bằng `|`.
  - Đã áp vào `W.subs` (`shared.js`) và `base.css`.
- **Vùng an toàn cho chữ:** chừa 250 px trên, 420 px dưới, 120 px phải.
- **Ngày tháng dùng dấu chấm:** 18.12.2007, không viết 18/12/2007. Quý vẫn ghi Q2/2026.
- **Hoàng Sa, Trường Sa:**
  - mọi bản đồ có Việt Nam đều phải có hai quần đảo, cùng màu cam với đất liền;
  - ghi nhãn "QĐ. HOÀNG SA (VIỆT NAM)" và "QĐ. TRƯỜNG SA (VIỆT NAM)";
  - không vẽ vòng tròn quanh quần đảo;
  - các script bản đồ tự vẽ đảo từ `vn-islands.txt`.
- **Outro (16 giây, hướng A):**

  | Khung | Giây | Nội dung |
  |---|---|---|
  | A1 | 0–6 | Địa cầu, 976,4 tỷ USD toàn tập đoàn |
  | A2 | 6–10 | Seoul 1997 → Việt Nam 2007 |
  | A3 | 10–12,5 | Việt Nam, năm 2007, vốn ban đầu 300 tỷ đồng |
  | A4 | 12,5–16 | 6.590,5 tỷ đồng vốn điều lệ, gấp gần 22 lần |

- **Tuân thủ:** không khuyến nghị mua/bán; không viết "hàng đầu", "số 1"; 976,4 tỷ USD luôn kèm chữ "toàn tập đoàn". Cảnh cuối có dòng "Thông tin tham khảo, không phải khuyến nghị đầu tư".

## 5. Mở lại canvas từ file khi không share được

1. Tạo canvas mới bằng Artifact type **Design** trên claude.ai.
2. Tải các ảnh trong `assets/` lên canvas.
3. Thay các đường dẫn `/_blob/<id>` trong file `.dc.html` bằng url mới theo `assets/blob-map.csv`.
4. Publish lại các file trong thư mục `project/`.

## 6. Việc còn dở

- ~~Duyệt karaoke~~: **xong**, chốt K06 ngày 27.11.2026. Bảng duyệt ở https://claude.ai/artifact/GXQUA1etfXxBtsFQ2FAH3L (file `ban-giao/karaoke/karaoke-k01-k10.html`).
  - Còn lại: thêm `|` vào phụ đề các cảnh mẫu.
  - Còn lại: kiểm tra Pretendard có đủ dấu tiếng Việt trước khi nhúng font. Template hiện dùng system-ui.
- **Thay outro trong phim thử bằng hướng A.** Đã dựng bản xem 16 giây ngày 27.11.2026: https://claude.ai/artifact/1qEcxsDqfBG9cfgpeBk3LQ (`ban-giao/outro-a.html`). Còn lại: chuyển thành cảnh `global` và `end` trong template.
- **Outro "Xoắn ốc vàng" (27.11.2026, không chọn, chỉ lưu trữ):** https://claude.ai/artifact/4cCtVLz6ge1aMLjynjTcmA
  - Mã nguồn ở `ban-giao/outro-v2/scene-outro.js`. Trang thử `test.html` có thể thêm `#t99g` vào đường dẫn để xem giây 9,9 kèm lưới vàng.
  - Được duyệt thì phải sửa mục 8 của quy chuẩn.
  - Bản 3 phương án trước: https://claude.ai/artifact/T2TNVD97i9B655Gw88d7Cs
- **Audit outro Xoắn ốc vàng (17 lỗi) và moodboard đã duyệt:** https://claude.ai/artifact/GmXeYe4mSTfS9WyEpe7tKH (trang "Audit outro" và trang "Moodboard đã duyệt").
- **OUTRO ĐÃ CHỐT, bản đồ phẳng v3 (anh chốt 27.11.2026, đã đưa vào template, cảnh `outro`):** https://claude.ai/artifact/DANyvPxb8MSd23mUf43fXi
  - Mã nguồn: `ban-giao/outro-v3/scene-outro.js`. Bản đồ: `ban-giao/outro-v3/flat-asia.png`.
  - Trang thử: `test.html`, thêm `#t99g` để xem giây 9,9 kèm lưới.
- **Dòng nguồn ở A1–A4:** trên canvas hiện không còn dòng "Nguồn" (đã bị xóa trên trang). A4 cần dòng tuân thủ, nên phải xác nhận và thêm lại.
- **Phim Bản tin 27.11 bản v2 (engine linh hoạt):** https://claude.ai/artifact/54icyHF1QKLqzMguQEsYQH, mã nguồn `data/2026-11-27/film-v2/`. Đã đưa lên ngày 27.11.2026, chờ anh xem và duyệt.
- **Quy trình mới (anh chốt 27.11.2026):** kịch bản → anh duyệt → Design canvas vẽ storyboard (100% khung, số khung theo kịch bản, lưới tỷ lệ vàng) → anh duyệt → dựng phim. Phim 27.11 bản v2 vẫn do engine tự vẽ. Storyboard 27.11 bản đầu (tự vẽ, KHÔNG dùng nữa vì lệch moodboard): https://claude.ai/artifact/Cjhz6giKsp4bnrPia98aoL. **Bản đúng, chép khung FrameLT của moodboard (30.11.2026):** https://claude.ai/artifact/UfAkxB9GpwkGUu5Nof5Rpr (artboard Storyboard), bản gốc `data/2026-11-27/de-xuat-hinh/project/`, chờ anh duyệt.
- **Audit storyboard 27.11 (30.11.2026):** https://claude.ai/artifact/K7UD5Pdcc7j2dyke4CcBAm (bản gốc `data/2026-11-27/audit/project/`). 16 vấn đề thiết kế, 9 vấn đề lời thoại, Anh duyệt sửa theo đề xuất; storyboard đã sửa (canvas UfAkxB9GpwkGUu5Nof5Rpr), lời mới ghi cuối `kich-ban.md`. Còn: dựng lại phim theo storyboard. Hai agent mới: `audit-thiet-ke`, `bien-tap-loi-thoai`.
- **Phim 27.11 dựng từ storyboard (30.11.2026):** https://claude.ai/artifact/54icyHF1QKLqzMguQEsYQH, 82 giây, 7 cảnh + outro. Mã nguồn `data/2026-11-27/film-v3/`, tờ duyệt `film-v3/to-duyet.png`. Đã qua agent biên tập tin tài chính và audit thiết kế; chưa có giọng đọc.
- **Viết skill kịch bản.**
- **Chưa có:** voice ID ElevenLabs, API FireAnt/mofi, footage có bản quyền, danh sách 21 quốc gia của tập đoàn, lịch CPI/FOMC thật.
- **Cài Node.js và FFmpeg** để chuyển sang Remotion render tự động. Hiện máy chỉ có PowerShell 5.1.
- **Đề xuất lùi giờ chốt tin lên 8h45** để bắt được tỷ giá trung tâm (NHNN công bố khoảng 8h30). Anh chưa trả lời.
