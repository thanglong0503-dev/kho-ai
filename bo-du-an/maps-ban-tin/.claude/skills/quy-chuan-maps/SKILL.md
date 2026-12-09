---
name: quy-chuan-maps
description: Bộ quy chuẩn ĐÃ CHỐT của kênh MAPS – Bản tin thị trường (Chứng khoán Mirae Asset Việt Nam), áp dụng cho mọi video từ 27.11.2026 trở đi. Gồm thương hiệu, màu, font, bố cục khung 1080×1920, vùng an toàn, phụ đề karaoke kiểu moodboard, outro, bản đồ Hoàng Sa/Trường Sa, định dạng ngày, tuân thủ, và quy chuẩn trang duyệt. Đọc skill này TRƯỚC khi chọn chủ đề, viết kịch bản, dựng video, vẽ bản đồ, làm trang duyệt hoặc sửa bất kỳ skill nào của dự án. Dùng cả khi người dùng chỉ hỏi "quy chuẩn là gì", "đã chốt những gì", "soát lại video", "kiểm tra trước khi đăng".
---

# Quy chuẩn MAPS – Bản tin thị trường

Đây là nguồn chuẩn duy nhất cho mọi quyết định anh đã chốt. Khi một skill khác hoặc file cũ ghi khác với file này, **làm theo file này**. Nếu anh chốt thêm hoặc đổi điều gì, cập nhật file này trước, rồi mới cập nhật các skill liên quan.

Thứ tự ưu tiên khi có mâu thuẫn:
1. Lời anh trong hội thoại.
2. File này.
3. `BRIEF-KENH.md`.
4. Các skill còn lại.

## 0. Cách làm việc
- Trả lời tiếng Việt có dấu, xưng "em", gọi "anh". Ưu tiên nhanh, chính xác, ít token.
- Script làm phần nặng, AI chỉ đọc file đã nén.
- Máy chỉ có PowerShell 5.1, chưa có Python, Node.js, FFmpeg. Mọi script viết bằng PowerShell.
- Cần anh quyết thì hỏi dạng trắc nghiệm, không đoán ý.
- Giai đoạn đầu: anh duyệt kịch bản trong hội thoại trước khi dựng.
- Mọi thứ làm cho anh phải lưu bản gốc trong thư mục dự án, không chỉ để trên claude.ai. Bộ karaoke cũ đã mất vì chỉ nằm trên tài khoản cũ.

## 1. Kênh và lịch
- Video short dọc **1080×1920**, dài **không cố định, ưu tiên nhanh gọn** (thường 60–75 giây kể cả outro; anh chốt 1.12.2026), đăng **9h30** mỗi ngày, kể cả cuối tuần và lễ.
- Lấy tin từ **22h tối hôm trước đến 8h sáng**. Không làm lại tin đã cũ từ chiều hôm trước.
- Mục tiêu là lượt xem. Người xem có kiến thức cơ bản. Định vị kênh: nhanh nhất, dễ hiểu nhất, đẹp nhất.
- Chi tiết chọn chủ đề, nguồn và các câu chưa trả lời: xem `BRIEF-KENH.md`.

## 2. Thương hiệu
- **Bộ màu MAPS Navy, cố định hằng ngày:**
  - navy `#03294E` (nền);
  - `#ECEFF4` (chính);
  - `#FFFFFF` (phụ);
  - cam `#F58220` (nhấn).
  - Trong code chỉ dùng 4 biến này và `color-mix`.
  - 8 bộ màu khác chỉ dùng khi anh yêu cầu.
- **Logo** đặt thẳng trên nền, không có ô nền, tại (60, 300), rộng 254 px. File: `ban-giao/assets/masvn-logo-*.svg`, template dùng `logo-text.txt` và `logo-mark.txt`.
- **Watermark** "Trung Tâm Kinh Doanh Số" xuyên suốt clip: góc trên phải, cách mép phải 140 px, độ mờ 50%.
- **Font (anh chốt 1.12.2026): font thương hiệu Mirae Asset cho mọi video, storyboard, thumbnail:** `'Helvetica Neue', Helvetica, 'Arimo', Arial, sans-serif` (masvn.com dùng Helvetica Neue; Arimo là bản thay thế cùng số đo, đủ dấu tiếng Việt, nạp từ Google Fonts; phim Motion đặt `fonts` = Arimo). Số, tiêu đề: đậm 700; nhãn nhỏ, ngày, nguồn: in hoa giãn chữ; không font chân, không mono. Thay cho Inter / Helvetica Neue/Arimo / Noto Serif của moodboard.
  - **Bắt buộc đủ dấu tiếng Việt.** Arimo đã kiểm đủ dấu (phim 30.11.2026). Đậm tối đa 700 (Arimo không có 800); không dùng Arial Black hay Consolas.
  - Phim Motion nạp Arimo cho cả ba khe `--sans/--serif/--mono` (`dung-phim-storyboard.ps1`); trang thử local `test.html` có thể hiện font khác, khi kiểm font phải xem khung lấy từ MP4.
- **Giọng kể:** trang trọng như bản tin TV, không xưng hô. Thuật ngữ tiếng Anh giữ nguyên và giải thích.
- **Hình người thật (anh chốt 30.11.2026, thay quy tắc cấm cũ):** chỉ dùng ảnh hoặc footage **miễn phí hợp lệ**, theo nhóm. Chi tiết nghiên cứu: `ban-giao/nghien-cuu-hinh-nguoi-that.md`.
  - **Nguồn được dùng:**
    - ảnh do nhân viên chính phủ Mỹ chụp (Nhà Trắng, Board of Governors của Fed), phạm vi công cộng;
    - Wikimedia Commons loại PD, CC0, CC BY (tránh CC BY-SA).
    - Phải mở trang gốc từng ảnh, kiểm người chụp và giấy phép, lưu bằng chứng vào `data/<ngày>/anh/`.
  - **Ảnh, footage báo chí và Google (anh cho phép 30.11.2026):** được dùng theo sử dụng hợp lý / trích dẫn hợp lý, khi nguồn giấy phép mở không có hình phù hợp:
    - tối đa 1–2 ảnh báo chí mỗi video, footage báo chí mỗi đoạn khoảng 3–5 giây;
    - đặt trong khung tư liệu có phân tích của MAPS, không đăng lại ảnh trơn;
    - ghi nguồn đầy đủ, lưu link bài gốc;
    - không dùng ảnh độc quyền, ảnh có watermark hãng, ảnh trả phí;
    - **kiểm chứng ảnh đúng người, đúng sự kiện, đúng thời gian, không chỉnh sửa hay AI** trước khi dùng;
    - có yêu cầu gỡ thì gỡ ngay.
    - Chi tiết ở skill `tim-anh`. Nên xin pháp chế xác nhận.
  - **Logo doanh nghiệp:** mã cổ phiếu trên khung phải kèm logo, tải từ website chính thức của doanh nghiệp.
  - **Không dùng:** ảnh mạng xã hội không rõ gốc, ảnh có watermark hãng, ảnh trả phí chưa mua.
  - **Nhóm A, cho phép:** Chủ tịch Fed, thống đốc ngân hàng trung ương, bộ trưởng tài chính/kinh tế nước ngoài, khi tin là phát biểu chính sách chính thức.
  - **Nhóm B, cho phép hẹp:** nguyên thủ nước ngoài (ví dụ Trump, Tập Cận Bình), chỉ khi tin là quyết định kinh tế hoặc thương mại chính thức. Cấm trong bối cảnh xung đột, bầu cử, tranh chấp, đánh giá cá nhân. Người chưa có ảnh hợp lệ thì dùng chữ và chức danh.
  - **Nhóm C, theo từng trường hợp anh duyệt:** nhân vật tài chính nước ngoài nổi tiếng không thuộc nhóm A/B (ví dụ nhà đầu tư Warren Buffett khi ông qua đời, anh duyệt 02.12.2026). Chỉ ảnh giấy phép mở (Wikimedia PD/CC) có bằng chứng, không cắt ghép, không đặt cạnh logo cổ phiếu hay biểu đồ giá; giọng trang trọng, không biến thành lời khuyên đầu tư. Mỗi người mới phải hỏi anh.
  - **Nhóm C, giữ cấm:** lãnh đạo, quan chức Việt Nam. Dùng chữ và chức danh thay hình.
  - **Cách đặt:**
    - ghi nguồn ảnh ở dòng nguồn duy nhất, ví dụ "Ảnh: Nhà Trắng (phạm vi công cộng)";
    - chú thích trung tính, nêu sự kiện, ngày, nơi;
    - ảnh không làm "gương mặt" bản tin sát logo;
    - không đặt cạnh mã cổ phiếu, biểu đồ hay mũi tên theo kiểu ngụ ý quan điểm.
  - **Tuyệt đối cấm:** chế ảnh, cắt ghép, ảnh do AI tạo, biếm họa, đổi màu mặt, vẽ lên mặt người, biểu cảm gây cười hoặc lệch ngữ cảnh, ảnh đời tư, tang lễ, khủng hoảng.
  - **Tải tự động (anh cho phép 30.11.2026):** ảnh/footage đúng các nguồn trên được tải luôn, không hỏi từng file, bằng skill `tim-anh` (script tự kiểm giấy phép, lưu bằng chứng). Kho ảnh dùng lại: `ban-giao/kho-anh.tsv`.
  - Mỗi ảnh phải qua agent `hd-tuan-thu` trước khi đăng. Nên hỏi pháp chế Mirae Asset trước khi áp dụng chính thức.
- Tỷ lệ hình khoảng 70% đồ họa, 30% footage hoặc ảnh có giấy phép.

## 3. Bố cục khung 1080×1920
- **Nền mọi cảnh: navy trơn, KHÔNG lưới ô caro** (anh chốt 27.11.2026, đồng nhất với outro). Chỉ giữ lớp hạt rất mịn. Trong engine, `.bg-grid` ở `base.css` đang tắt bằng `display:none`.
| Thành phần | Vị trí |
|---|---|
| Vùng an toàn cho chữ | chừa **250 px trên, 480 px dưới (chữ không xuống quá y 1440), 120 px phải (từ x 960)** |
| Logo | (60, 300), rộng 254 px |
| Watermark | trên phải, cách phải 140 px |
| Phụ đề karaoke | bắt đầu y **1196** (đường tỷ lệ vàng), lề trái 60, lề phải 140 |
| Dòng nguồn | y 1392 |

- Vùng an toàn chỉ áp cho chữ. Bản đồ và nền được tràn.
- **Quyết định engine linh hoạt (anh chốt 27.11.2026, theo `ban-giao/audit-engine-linh-hoat.md`):**
  - **Vùng an toàn dưới: 480 px**, theo bảng thông số Spec của moodboard. Mọi chữ phải nằm trên y 1440.
  - **Màu tăng/giảm** chỉ dùng cho cổ phiếu và chỉ số: giảm đỏ #E5484D, tăng xanh #1FAA59. Tỷ giá, DXY, lợi suất vẫn dùng màu trung tính.
  - ~~Engine tự suy kiểu khung~~ và ~~chỉ dùng thư viện thành phần~~: **đã thay** bằng quy trình Design bên dưới (anh chốt 27.11.2026).
- **Hình khớp lời (anh chốt 30.11.2026):** khối hình mỗi khung phải minh họa đúng câu đang đọc ở khung đó.
- **Nguồn chỉ ghi một chỗ (anh chốt 30.11.2026):** dòng nguồn ở cuối khung. Không lặp nguồn, giấy phép hay "vị trí footage…" trong khối hình.
- **Số ngôi sao (anh duyệt đề xuất audit 30.11.2026):** một khung một con số; nhãn cam không chứa số. Số của chỉ số/cổ phiếu giảm thì màu đỏ và **không** đặt vệt highlighter; highlighter cam chỉ dưới số navy (tỷ giá, lãi suất, mức thuế…).
- **Dòng nguồn ≤ 48 ký tự**, một dòng. Câu "Thông tin tham khảo, không phải khuyến nghị đầu tư" đặt trong khối nội dung cảnh theo dõi, không thay dòng nguồn.
- **Tiêu đề khung không trùng phụ đề.**
- **Biểu đồ đường theo chuẩn chung** (anh chốt 30.11.2026 sau khi chê biểu đồ k01 27.11): không bóp méo tỷ lệ, có nhãn đỉnh/đáy, mốc ngày đầu/cuối, đoạn nhấn cam, chấm cuối đúng điểm. Đặc tả ở skill `ve-storyboard` mục "Biểu đồ đường".
- **Tốc độ (thống nhất 01.12.2026):** kịch bản viết và ước thời lượng ở **4,5 tiếng/giây** (dải 4,2–4,6; anh chốt 1.12, thay mốc cũ 3,7). **Phim dựng theo giọng thật**, không theo nhịp ước: giọng Vbee Mạnh Dũng **1.33x** cho 8 đoạn nội dung (anh chốt 02.12.2026: nhanh hơn khoảng 5% so với 1.25x; 1.31x chỉ rút được 2,6%), outro giữ bản 1.25x nhanh hơn ước tính khoảng 25–30%, nên khung thật ngắn hơn tương ứng. Lời đọc lấp khoảng 80% thời lượng khung. Đếm tiếng theo cách đọc (57,77 = 7 tiếng). Phụ đề có thể nhiều trang 2 dòng.
- **Giọng không khựng, phụ đề bám giọng (anh phản hồi 02.12.2026: "sub và tiếng lệch, giọng khựng khựng"):** Đã thử rút quãng nghỉ (phẩy 0,2 s, chấm 0,3 s) thì anh thấy "giọng nhanh quá" → **anh chốt: GIỮ NGUYÊN giọng Vbee 1.33x như Vbee đọc**, chỉ sửa phụ đề. Sau `tach-giong.ps1` luôn chạy `engine-v2/sua-giong.ps1 -Day <ngày> -ChiDo` (giữ giọng gốc, đo quãng lặng thật từ PCM ghi `NN.mp3.lang.tsv`; gốc lưu ở `giong/goc-vbee/`). Không chạy thiếu `-ChiDo` trừ khi anh yêu cầu rút nghỉ. Chữ cam karaoke đi theo **mốc từng từ** đo từ giọng thật (số tiếng mỗi từ lấy từ `loi-vbee.txt`, không đoán: Brent 1, Musandam 3, S&P 3, USD đọc "đô la" 2), hết tiếng thì cả trang trắng. Trước export chạy `engine-v2/soat-tung-doan.ps1` (tờ chụp mỗi 0,5 s từng cảnh, nhãn từ đang đọc) và soát bằng mắt chữ cam, hình với lời.
- **Audit trước khi gửi anh:** ba agent `audit-thiet-ke`, `bien-tap-loi-thoai`, `bien-tap-tin-tai-chinh` (vai người xem, anh thêm 30.11.2026), thư mục `.claude/agents/`. Áp dụng cả sau khi vẽ storyboard và trước khi gửi phim.
- **Moodboard là design system, KHÔNG phải bộ khung (anh làm rõ 30.11.2026):** storyboard moodboard chỉ để hình dung cảm nhận. Mỗi khung phải **phân tích từ nội dung** (câu đang đọc cần người xem thấy và hiểu điều gì) rồi suy ra dạng hình phù hợp, sau đó dựng bằng design system của moodboard. Không ép nội dung vào 10 khung có sẵn của moodboard.
  - **Giữ cố định (design system):**
    - màu và nền: navy có hạt mịn, cam nhấn, đỏ/xanh chỉ cho biến động giá;
    - chất liệu: giấy tư liệu nghiêng 1–2° có bóng đổ, vệt highlighter cam, nhãn cam đặc, minh họa khối phẳng;
    - chữ: font Mirae Asset Helvetica Neue / Arimo (đậm 700 cho số, tiêu đề; in hoa giãn chữ cho nhãn nhỏ) — đổi từ Inter/Noto Serif/Helvetica Neue/Arimo ngày 1.12.2026;
    - vị trí cố định: logo, watermark, dòng đầu, phụ đề ở đường vàng, dòng nguồn.
  - **Tự do theo nội dung:** bố cục và dạng hình ở vùng giữa khung (y 420–1180): con số, so sánh, biểu đồ, bản đồ, dòng thời gian, danh sách, vật minh họa, footage, trích dẫn… Vẫn bám lưới vàng.
  - **Mỗi khung một phương án tốt nhất**, kèm lý do ngắn (vì sao dạng hình này hợp câu này).
  - **Minh họa, biểu đồ, footage: tùy nội dung, không giới hạn số lượng mỗi phim.** Không khung nào bắt buộc có minh họa.
  - Storyboard vẽ ở **khổ thật 1080×1920**.
  - Cách làm: skill `ve-storyboard`.
- **Ai vẽ khung (anh chốt 27.11.2026): sau khi anh duyệt kịch bản, 100% khung hình do Design canvas vẽ** (Artifact type Design, design system tổ chức "Mirae Asset Securities Design System" kết hợp bộ màu MAPS Navy và mọi quy chuẩn trong file này).
  - **Số khung theo kịch bản anh duyệt**, không cố định 8. Mỗi khung trong kịch bản là một artboard 1080×1920 trên canvas "Storyboard dd.MM".
  - Anh duyệt storyboard trên canvas. Bước dựng phim chỉ làm chuyển động cho đúng các artboard đã duyệt: không tự vẽ, không đổi bố cục, không thêm khung.
  - Engine v2 không còn tự chọn hay xoay vòng kiểu khung.
- **Tỷ lệ vàng (bắt buộc, bám sát):** mọi khung dùng chung lưới vàng trên khổ 1080×1920:
  - đường ngang y 733 và y 1187 (1920 ÷ φ);
  - đường dọc x 413 và x 667 (1080 ÷ φ);
  - điểm nhấn chính (số ngôi sao, hình chính) đặt trên đường hoặc giao điểm vàng; phụ đề bắt đầu ở y 1196;
  - vẫn giữ vùng an toàn cho chữ (y 250–1440, x ≤ 960).
  - Mỗi artboard trên canvas có lớp lưới vàng bật/tắt được để anh soát.
  - **Không dùng nền trắng tràn mép trái sang phải** (kiểu "band"). Thẻ số luôn nằm trong lề (anh chốt 27.11.2026).
  - **Không dùng thanh cam trang trí** (họa tiết "rule" dọc bên trái, kiểu "ruled" có thanh ngang) ở mọi khung (anh chốt 27.11.2026).
- **Mỗi lần đổi bố cục:** render kiểm tra bằng `msedge --headless --screenshot` và soát vùng an toàn.
- **Kiểm mọi nền tảng (30.11.2026):** script `ve-storyboard/scripts/kiem-nen-tang.ps1` đo mọi chữ theo vùng an toàn đã chốt và vùng cắt feed 4:5 (y 285–1635), lưới Instagram 3:4 (y 240–1680). Phải 0 lỗi trước khi gửi.
  - Anh chọn **giữ bố cục đã chốt**, dù số liệu quảng cáo chính thức của TikTok, Reels, Shorts chừa đáy khoảng 660–672 px. Số liệu đó lưu ở `ban-giao/vung-an-toan-nen-tang.md` để tham khảo.
  - Tablet, PC, laptop: video hiện đủ khung 9:16, có viền hai bên, không bị cắt.

## 4. Phụ đề karaoke: kiểu moodboard đã duyệt (anh chốt 27.11.2026, bỏ K06)
- Kịch bản viết **2 dòng, mỗi dòng ≤ 24 ký tự**. Không cắt giữa một con số.
- Trên hình hiện **trọn 2 dòng**, chữ **Helvetica Neue/Arimo 700, 51 px**, căn giữa, bắt đầu ở **y 1200**, có bóng đổ navy.
- Màu chữ:
  - từ đang đọc: **cam**;
  - từ đã đọc: trắng;
  - từ chưa đọc: xanh xám (khoảng #7F97B2).
- Đúng như khung FrameLT và bản thông số Spec trong moodboard. Dấu `|` của K06 cũ không còn tác dụng.
- Code: `W.subs(kit, [dòng1, dòng2], a, b)` trong `.claude/skills/dung-video/template/shared.js`, CSS `.subs` trong `base.css`.
- Có giọng thật (Vbee hiện tại, ElevenLabs về sau): mốc trang phụ đề neo vào quãng lặng đo trong mp3 (`dung-phim-storyboard.ps1`, xem skill `dung-video`), không dùng mảng `at` ước tính.
- Bảng duyệt 10 kiểu: https://claude.ai/artifact/GXQUA1etfXxBtsFQ2FAH3L (file `ban-giao/karaoke/karaoke-k01-k10.html`).

## 5. Nội dung và hình ảnh
- **Mở video** bằng con số gần người Việt nhất (tỷ giá, VN-Index, giá xăng…), **kèm một vòng mở** (câu hỏi chưa trả lời) được giải đáp ở khung sau (anh duyệt 30.11.2026). **Hook tối đa 5 giây** (anh chốt 30.11.2026). Không chào hỏi mở đầu.
- **Chuyển động liên tục (anh chốt 01.12.2026):** tin ngắn, nhanh thì hình không được đứng im lâu. Không quãng nào đứng yên quá 1,2 giây; mỗi cảnh có máy quay trôi + nhịp đẩy theo lời + ảnh Ken Burns (engine tự làm), cảnh > 6 giây đổi tâm điểm ít nhất một lần, chuyển cảnh đẩy 0,35 giây. Chi tiết: skill `ve-storyboard` mục "Chuyển động liên tục".
- **Câu nhận diện series (anh chốt 01.12.2026):** "Nhịp Thị Trường · mỗi sáng · Theo dõi để không lỡ". Đặt trên hình ở **cảnh cuối nội dung** (khung "Cần theo dõi", ngay trước outro): một dòng 32 px đậm, "Nhịp Thị Trường" màu cam, phần còn lại trắng, vạch cam 6 px bên trái, x ≤ 960, nằm trên dòng miễn trừ. Chỉ là chữ trên hình, giọng không đọc. Đây là lời mời theo dõi kênh, không phải lời mời bình luận hay mua bán.
- **Đang chờ quyết (01.12.2026):** outro 16 giây giữ nguyên, **chốt sau khi có số liệu** (skill `do-hieu-qua`, so % tới đầu outro với % xem hết); **giờ đăng duyệt sau** khi xong video mẫu (đề xuất thử 7h00–7h30).
- **Tên hiển thị kênh (anh chốt 1.12.2026): "NHỊP THỊ TRƯỜNG"** thay "Bản tin thị trường" trên mọi khung hình, phim, thumbnail (dòng đầu dưới logo, nhãn cam thumbnail). Mẫu khung và `dung-phim-storyboard.ps1` đã tự đổi. Tên thư mục, tài liệu nội bộ giữ nguyên.
- **Nội dung thumbnail – công thức "Sự thật có số → Nghịch lý → Câu lật suy nghĩ" (anh chốt 1.12.2026, sau soát tuân thủ):** tiêu đề = sự thật có số + nghịch lý ("Đã có yêu cầu giảm, lãi vay vẫn vượt 11%", kèm dòng nhỏ làm rõ phạm vi "ở một số ngân hàng · cận trên dải…"); hook = câu **hỏi thẳng vào túi tiền người xem** hoặc **lật ngược điều người xem đang nghĩ**, nhấn nền cam ("Khoản vay của bạn: **sắp nhẹ hơn, hay chưa?**"); tin 2 = nghịch lý + câu hỏi "thủ phạm" mà video trả lời ("VN-Index giảm, nhưng 187 mã tăng. **Ai kéo chỉ số?**"). Cấm: câu khẳng định hoặc ngầm cáo buộc tổ chức (ví dụ "ngân hàng chưa nghe"), kết luận quá tay ("thị trường xanh"), câu hỏi video không trả lời. Có dòng nguồn nhỏ trên ảnh bìa. Soát tuân thủ (`hd-tuan-thu`) trước khi đăng. **Bố cục (anh duyệt B4, 01.12.2026): hook NGẮN, MỘT DÒNG, là chữ lớn nhất** (≤ 18 ký tự, ~100 px đậm, `white-space: nowrap`, vế hỏi màu cam: "Lãi vay **giảm chưa?**"); dưới vạch mảnh: con số chính cam (~92 px, nhỏ hơn hook) + câu sự thật/nghịch lý 44 px; dòng làm rõ phạm vi 30 px; thẻ "+ TIN 2" một dòng. Mọi chữ chừa lề phải 120 px (x ≤ 960), trong vùng cắt 4:5 (y 285–1635). Mẫu: artboard **B4** (`data/2026-11-30/thumbnail/project/B4.dc.html`). Kiểm bằng ảnh chụp 1080×1920 có kẻ vạch vùng an toàn trước khi gửi. **Ít chữ (anh nhắc 01.12.2026):** dưới hook chỉ một con số + một câu rất ngắn (≤ 4 từ mỗi dòng); bỏ dòng phụ xám; thẻ "+ TIN 2" chỉ có nhãn + một con số, không câu hỏi, không thanh. Mẫu: artboard `T0112`.
- **Thumbnail (ảnh bìa) mỗi clip (anh chốt 1.12.2026, chọn style B):** 1080×1920, ảnh thật nền (nơi chốn/sự vật của tin 1) chuyển xám rồi phủ navy #03294E 62% + chuyển dần xuống navy; nhãn cam "NHỊP THỊ TRƯỜNG", ngày; **hook một dòng là chữ lớn nhất** (bố cục B4, xem mục ngay trên), vế hỏi màu cam; con số chính cam nhỏ hơn hook + câu sự thật; thẻ giấy "+ TIN 2" với số đỏ/xanh tô đậm. Chữ chính trong y 240–1680. Mẫu đã duyệt: https://claude.ai/artifact/RavfANjmjjCz29eQwT9DeQ (artboard **B4**), file `data/2026-11-30/thumbnail/project/B4.dc.html`; nhãn cam là "NHỊP THỊ TRƯỜNG".
- **Font thương hiệu Mirae Asset (kiểm masvn.com 1.12.2026):** tiêu đề "Helvetica Neue", Helvetica, Arial (h1 62 px nét thường 400); thân bài font hệ thống. Trên canvas/máy không có Helvetica Neue dùng **Arimo** (Google Fonts, cùng số đo, đủ dấu tiếng Việt): `'Helvetica Neue', Helvetica, 'Arimo', Arial, sans-serif`. Thumbnail và tài liệu thương hiệu dùng font này, không dùng font chân, không mono. (Ghi chú cũ "Pretendard" trong BAN-GIAO là sai.) Video cũng đã đổi sang font này (anh chốt 1.12.2026; phim Motion nạp Arimo cho cả ba khe sans/serif/mono, nên nhãn "mono" trong template hiện ra Arimo).
- **Mỗi bản tin gồm 2 tin hot, đặc sắc nhất** (anh chốt 30.11.2026: một tin thì yếu và chậm). Tin 1 là tin nóng nhất (hook mở bằng tin này), tin 2 khác chủ đề (ví dụ vĩ mô + thị trường phiên). Tối đa 3 tin. Cả hai tin phải qua Hội đồng (kiểm chứng, tuân thủ).
- **Nhịp nhanh** (anh chốt 1.12.2026: "cho tốc độ clip nhanh hơn, rút thời gian ngắn xuống cũng được, không nhất thiết vào độ dài cố định"): lời 4,5 tiếng/giây (dải 4,2–4,6); cả phim tăng tốc được bằng `dung-phim-storyboard.ps1 -TocDo`. Khi có giọng đọc thật, nhịp lấy theo giọng.
- **Giọng đọc (anh chốt 03.12.2026): Vbee Anh Tú Pro (Beta)** (giọng cao cấp, miền Nam, x3 điểm, khoảng 4.000 điểm mỗi bản tin), **1.33x**, thay HN - Mạnh Dũng; anh nghe thử so với Tuấn Anh News, Pro Trainer, Mạnh Dũng rồi chọn. Outro cũng thu bằng Anh Tú Pro cho đồng giọng. Ghi chú cũ (01.12.2026): **tạm thời dùng Vbee** HN - Mạnh Dũng (Tin tức), **1.25x cho mọi cảnh, kể cả outro** (anh chốt 01.12.2026: 1.1x vẫn chậm; video ngắn hơn vẫn được), không chèn khoảng nghỉ trong câu. Phụ đề tự neo theo giọng. **Về sau chuyển sang ElevenLabs** (anh sẽ chọn giọng; script thử `engine-v2/tts-thu.ps1`, ghi chép `ban-giao/giong-doc-elevenlabs.md`). Khi đổi nguồn giọng, quy trình phía sau giữ nguyên: mỗi cảnh một file `giong/<id>.mp3`, đo quãng lặng, neo phụ đề. Lưu ý khi chuyển: đo lại khoảng lặng cuối file (Vbee khoảng 0,45 giây, `$LANG_CUOI` trong `dung-phim-storyboard.ps1`) và tốc độ thật để outro vẫn vừa 16 giây.
- **Âm thanh nền (anh chốt 01.12.2026): từ clip sau 30.11, video KHÔNG có nhạc nền và hiệu ứng, chỉ có giọng đọc.** Nếu cần âm thanh thì thêm sau, ở bước hậu kỳ riêng. `ghep-video.ps1` mặc định `-NhacVol 0` (tắt tiếng của MP4 Motion). Bản 30.11 giữ nhạc ở mức 0,15 như đã duyệt.
- **Kịch bản viết bằng skill `viet-kich-ban`** (anh chốt 30.11.2026): cấu trúc 6 nhịp, 6 mẫu hook, kèm **3 phương án tiêu đề đăng** (≤ 60 ký tự) để anh chọn. **Hashtag: luôn có #MAPS #chungkhoan #taichinh, thêm 1–2 hashtag từ khóa của tin.** **Không thêm câu mời bình luận trước outro.** Nghiên cứu nền: `ban-giao/nghien-cuu-kich-ban-doi-thu.html`.
- **Giữ chân người xem:** khung "vì sao tôi quan tâm" đặt ngay sau hook; mỗi khung một chuyển động gắn lời; điểm cắt khoảng 3–4 giây một lần.
- **Một khung một số ngôi sao,** luôn kèm đơn vị, nguồn và giờ chốt. Số chưa đối chiếu ghi "tham khảo".
- **Mỗi ý 6–8 giây.** Chuyển động chỉ để chỉ ra điều đang nói: đường vẽ dần, số đếm, highlighter, mũi tên nối.
- **Màu số liệu:**
  - tỷ giá, DXY, lợi suất dùng màu trung tính;
  - xanh/đỏ chỉ cho biến động cổ phiếu.
- **Không dùng:**
  - tượng Bò/Gấu, đồng xu bay, mũi tên lao dốc;
  - tờ tiền thật làm nền, chân dung người thật ngoài quy tắc nhóm A/B ở mục 2, ảnh chụp bài báo;
  - biểu đồ "kịch bản" dự báo;
  - glow hoặc bokeh che số.
- **Hình minh họa: ẢNH THẬT TRƯỚC (anh chốt 1.12.2026).** Mọi chỗ cần minh họa đều dùng ảnh thật trước (skill `tim-anh`: ảnh có giấy phép mở Pexels/Unsplash/Wikimedia, ảnh chính thức, báo chí theo sử dụng hợp lý; ưu tiên ảnh đúng sự vật, đúng nơi: trụ sở, cảng, nhà máy, sản phẩm, logo). Chỉ khi **không có ảnh thật phù hợp** mới thiết kế graphic, và graphic phải **đẹp, chi tiết, đạt chuẩn biên tập** (nhiều lớp, có chiều sâu, ánh sáng, chất liệu như cẩu cảng moodboard), **không** dùng icon khối đơn giản kiểu biểu tượng (ô vuông, vài thanh, tờ giấy có vạch). Mỗi lần dùng graphic ghi lý do không có ảnh thật trong bảng phân tích khung.
  - Ảnh thật: không mặt người nhận diện được (trừ nhóm A/B mục 2), không logo bên thứ ba ngoài logo mã đang nói, không tiền giấy; khung giấy ảnh xoay 2°, `saturate(0.7)`, chú thích "ảnh minh họa" khi là ảnh kho; nguồn ghi ở dòng nguồn.
  - Biểu đồ, bản đồ, thước, lịch dựng từ số liệu thật không tính là "minh họa" — vẫn vẽ bằng design system.
- **Vật thể minh họa:** dùng khi nội dung cần, không giới hạn số lượng (anh chốt 30.11.2026), luôn có nhãn "minh họa".
- **Kiểu graphic khi không có ảnh thật (anh chốt 27.11.2026, siết 1.12.2026): khối phẳng tô màu theo các khung moodboard đã duyệt, mức chi tiết như cẩu cảng** (`ban-giao/canvas-moodboard/project/Materials.dc.html`, `FrameLT.dc.html`):
  - SVG chỉ tô khối, KHÔNG nét viền; ghép từ chữ nhật và đa giác;
  - thang navy #021B33, #0B2F57, #1E4D7E, #2C5A88, #9FB3C8; giấy #ECEFF4; xám #CDCECB, #A0A6A8; đúng **một** mảng cam #F58220;
  - mẫu gốc: cẩu cảng và container nhuộm navy, cán cân, tòa nhà cột, diều hâu giấy, thước đo kỷ lục, tờ lịch sự kiện;
  - thư viện mở rộng: canvas https://claude.ai/artifact/UfAkxB9GpwkGUu5Nof5Rpr (artboard "Thư viện"), bản gốc `data/2026-11-27/de-xuat-hinh/project/thu-vien-svg.dc.html`;
  - không dùng icon nét mảnh (line icon).
- **Footage:** chỗ đặt footage trong khung vẽ phác bằng cảnh khối phẳng nhuộm navy, ghi rõ nguồn và giấy phép. Chỉ dùng clip có giấy phép rõ ràng, không người nhận diện được, không logo.
- **Không đưa số liệu bịa.** Chỉ dùng dữ kiện trong mục "Dữ kiện đã xác minh" của `topic.md`.

## 6. Định dạng chữ
- **Ngày tháng dùng dấu chấm:** 18.12.2007, 27.11. Không viết 18/12/2007. Áp cho chữ trên hình, phụ đề, nguồn, tên file, tiêu đề phim.
- Quý vẫn viết Q2/2026.
- Số kiểu Việt: 6.590,5 tỷ đồng; 4,85%.

## 7. Bản đồ
- **Mọi bản đồ có Việt Nam** phải có **quần đảo Hoàng Sa và Trường Sa**:
  - cùng màu với đất liền;
  - ghi nhãn **"QĐ. HOÀNG SA (VIỆT NAM)"** và **"QĐ. TRƯỜNG SA (VIỆT NAM)"**;
  - **không vẽ vòng tròn hay nét đứt quanh quần đảo**.
- **Bản đồ thế giới (khổ toàn cầu, liên lục địa, ví dụ Mỹ → Việt Nam): để sạch, KHÔNG ghi nhãn hai quần đảo** (anh chốt 27.11.2026, áp cho mọi video). Hình hai quần đảo vẫn vẽ trên ảnh nền, cùng màu đất liền. Trong engine v2 ghi `"islandLabels": false` trong `map`.
- Bản đồ cận cảnh Việt Nam, Đông Nam Á hoặc châu Á (như outro) vẫn phải ghi nhãn như trên.
- Script `natural-earth-*.ps1` tự vẽ đảo từ `vn-islands.txt`. Luôn soát lại trước khi giao.
- Dòng nguồn ghi "Bản đồ: Natural Earth".

## 8. Outro (bắt buộc, cảnh `outro`, 16 giây). ĐÃ CHỐT 27.11.2026: bản đồ phẳng
| Nhịp | Giây | Ô số (nhãn · số · đơn vị) | Phụ đề |
|---|---|---|---|
| 1 | 0–3,8 | TẬP ĐOÀN MIRAE ASSET · Q2/2026 · **976,4** · tỷ USD tài sản quản lý | Tập đoàn Mirae Asset / quản lý 976,4 tỷ USD |
| 2 | 3,8–6,6 | THÀNH LẬP TẠI VIỆT NAM · **2007** · Mirae Asset Việt Nam (máy bay Seoul → TP. Hồ Chí Minh) | Ra đời ở Seoul năm 1997, / đến Việt Nam năm 2007 |
| 3 | 6,6–10 | TỔNG TÀI SẢN MIRAE ASSET VIỆT NAM · **21.060** (chốt ở giây 9,9) · tỷ đồng · cập nhật 30.09.2026 | Sau gần 19 năm, / tổng tài sản đã đạt |
| 4 | 10–12,9 | giữ nguyên | 21.060 tỷ đồng, / tại ngày 30.09.2026 |
| 5 | 12,9–16 | giữ nguyên, máy đẩy rất chậm | Chứng khoán Mirae Asset Việt Nam |

- **Bản mẫu:** https://claude.ai/artifact/DANyvPxb8MSd23mUf43fXi
- **File:**
  - `.claude/skills/dung-video/template/scene-outro.js`;
  - bản đồ `.claude/skills/dung-video/natural-earth/maps/flat-asia.png`;
  - bản làm việc ở `ban-giao/outro-v3/`.
- **Hình:**
  - nền navy trơn, không lưới ô caro;
  - Việt Nam cam, có nhãn hai quần đảo cỡ 24 px neo đúng cụm đảo;
  - đường bay trắng tắt sau khi đáp.
- **Thay mỗi quý:** chỉ đổi số tổng tài sản, ngày cập nhật (ở ô số và phụ đề) và câu "Sau gần N năm".
- Các bản outro trước, chỉ để lưu trữ:
  - hướng A "Đêm Trái Đất" (`ban-giao/outro-a.html`);
  - 3 phương án;
  - "Xoắn ốc vàng" và bảng audit của nó.
- **Outro bản đồ phẳng v3 (anh duyệt 27.11.2026) dùng TỔNG TÀI SẢN, không dùng vốn điều lệ:**
  - **Số liệu:** 21.060 tỷ đồng (21.059.984.332.881 đồng) tại ngày 30.09.2026.
  - **Nguồn:** Báo cáo tình hình tài chính trong "Báo cáo tài chính Quý III năm 2026", công bố trên masvn.com ngày 20.10.2026.
  - **Ghi mốc ngày trên hình:** "tỷ đồng · cập nhật 30.09.2026".
  - **Không so với vốn ban đầu 300 tỷ**, vì tài sản và vốn là hai đại lượng khác nhau.
  - **Mỗi quý:** khi có báo cáo tài chính mới thì thay số và ngày. Lấy dòng "TỔNG CỘNG TÀI SẢN" trong mục danh sách báo cáo tài chính của masvn.com.
  - **Mạch câu:** tập đoàn quản lý 976,4 tỷ USD → ra đời ở Seoul năm 1997, đến Việt Nam năm 2007 → sau gần 19 năm, tổng tài sản đã đạt 21.060 tỷ đồng, tại ngày 30.09.2026.
- Chi tiết số liệu tập đoàn và MASVN: xem `dung-video/SKILL.md`.
- 976,4 tỷ USD luôn kèm chữ "toàn tập đoàn".
- **Outro không ghi chữ "MASVN"** (anh chốt 27.11.2026): dùng "Mirae Asset Việt Nam" hoặc bỏ hẳn tên viết tắt.
- **Đường bay outro: Seoul → TP. Hồ Chí Minh** (trụ sở MASVN), không trỏ về Đà Nẵng hay Hà Nội. Đường bay vòng ra biển, không cắt qua Hoàng Sa, Trường Sa.
- **Outro dùng bản đồ phẳng, không dùng địa cầu** (anh định hướng 27.11.2026, sau audit bản "Xoắn ốc vàng"). Cả cú máy chỉ dùng một phép chiếu để không lộ đường nối khi chuyển ảnh.
- **Outro không ghi dòng nguồn và không ghi dòng "Thông tin tham khảo, không phải khuyến nghị đầu tư"** (anh chốt 27.11.2026).

## 9. Tuân thủ
- **Chặn:**
  - khuyến nghị mua/bán/nắm giữ;
  - giá mục tiêu;
  - cam kết lợi nhuận;
  - tin đồn;
  - bình luận chính trị;
  - "hàng đầu", "số 1" khi không có nguồn.
- **Được phép:**
  - nhận định có ghi nguồn;
  - nêu tên CTCK hoặc quỹ khác;
  - tin tiêu cực với giọng trung tính.
- Cảnh `watch` luôn có dòng **"Thông tin tham khảo, không phải khuyến nghị đầu tư"**. Outro không ghi dòng này (anh chốt 27.11.2026).
- Nguồn tối thiểu: 1 nguồn chính thống. Nguồn chỉ dùng để phát hiện tin thì chưa đủ.

## 10. Trang duyệt và giao diện gửi anh
- Mọi trang duyệt hoặc artifact phải **xem tốt trên điện thoại (375 px), tablet (768 px) và máy tính**, không cuộn ngang.
- Phải có thẻ `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.
- Font đủ dấu tiếng Việt theo mục 2.
- Kiểm tra cả 3 khổ trước khi gửi link.
- Lưu file gốc trong thư mục dự án, rồi ghi link vào `ban-giao/BAN-GIAO.md`.

## 11. Soát trước khi giao video
- [ ] Đã đọc file này và `topic.md`. Mọi con số khớp nguồn, có thời điểm.
- [ ] Bộ màu MAPS Navy, logo, watermark đúng vị trí.
- [ ] Chữ nằm trong vùng an toàn (render bằng msedge headless).
- [ ] Phụ đề: mỗi dòng ≤ 24 ký tự, đủ dấu.
- [ ] Ngày tháng dùng dấu chấm.
- [ ] Bản đồ có Việt Nam: đủ Hoàng Sa, Trường Sa, nhãn đúng, không vòng tròn.
- [ ] Không có từ cấm, có dòng tuân thủ ở `watch`.
- [ ] Không còn chỗ giữ chỗ (`[Ngày]`, "minh họa" ở chỗ cần dữ liệu thật).
- [ ] Thời lượng theo nội dung (không cố định), kết bằng cảnh `outro` với số tổng tài sản của quý gần nhất.
- [ ] Gửi link cho anh duyệt. Chưa có giọng đọc thì nói rõ.

## 12. Còn chờ anh
- Giọng ElevenLabs (chuyển sau, anh chọn giọng) hoặc API Vbee: cần anh tạo khóa và lưu biến môi trường.
- API FireAnt/mofi.
- Footage có bản quyền.
- Danh sách 21 quốc gia của tập đoàn.
- Lịch CPI/FOMC thật.
- Đề xuất lùi giờ chốt tin lên 8h45.
- Cài Node.js/FFmpeg để render tự động.
