---
name: ve-storyboard
description: Vẽ storyboard video MAPS – Bản tin thị trường trên Design canvas (claude.ai) sau khi anh duyệt kịch bản. Mỗi khung được phân tích từ nội dung rồi suy ra dạng hình phù hợp, dựng bằng design system của moodboard đã duyệt, khổ 1080×1920, bám lưới tỷ lệ vàng. Dùng khi anh duyệt kịch bản xong, khi anh nói "vẽ storyboard", "vẽ khung", "/design", "vẽ lại ngày dd.MM", hoặc trước mọi lần dựng phim.
---

# Vẽ storyboard trên Design canvas

> Đọc `.claude/skills/quy-chuan-maps/SKILL.md` trước (mục 3). Quy chuẩn thắng skill này khi mâu thuẫn.

Vị trí trong quy trình: tìm tin → chọn chủ đề → kịch bản → **anh duyệt kịch bản** → **skill này** → audit → anh duyệt storyboard → `dung-video`.

## Nguyên tắc gốc (anh làm rõ 30.11.2026)
**Moodboard là design system, không phải bộ khung.** Storyboard moodboard (10 khung) chỉ để hình dung cảm nhận. KHÔNG ép nội dung vào các khung có sẵn của moodboard. Mỗi khung phải đi từ nội dung:

1. **Câu đang đọc** ở khung này là gì?
2. **Người xem cần thấy và hiểu điều gì** sau khung này? (một ý)
3. **Dạng hình nào chứng minh ý đó tốt nhất?** Chọn từ bản chất thông tin:
   | Thông tin là… | Dạng hình gợi ý |
   |---|---|
   | một con số gây chú ý | số ngôi sao trên giấy tư liệu, đếm số, highlighter |
   | thay đổi giữa hai mức | so sánh hai cột/hai giấy, mũi tên chuyển, số đếm xuống/lên |
   | diễn biến theo thời gian | biểu đồ đường vẽ dần (dữ liệu thật), dòng thời gian |
   | trình tự sự kiện, nhân quả | chuỗi giấy nối mũi tên cam |
   | địa lý, dòng chảy giữa nước | bản đồ Natural Earth + mũi tên minh họa |
   | nhóm đối tượng bị ảnh hưởng | lưới thẻ, danh sách, footage có giấy phép |
   | phát ngôn, tiêu đề báo | giấy trích dẫn dựng lại bằng chữ |
   | khái niệm trừu tượng (thuế, lãi suất, đàm phán) | vật minh họa khối phẳng |
   | mốc sắp tới | tờ lịch sự kiện |
   | điều cần theo dõi | thẻ chỉ báo |
   Đây là gợi ý, không phải danh sách đóng. Được kết hợp nhiều dạng trong một khung nếu nội dung cần.
4. **Dựng hình đó bằng design system** (dưới). Bố cục vùng giữa tự do, bám lưới vàng.
5. **Ghi lý do** ngắn dưới khung: vì sao dạng hình này hợp câu này.

### Giữ chân người xem (anh duyệt 30.11.2026, theo biên tập viên tin tài chính)
- **Hook có vòng mở:** 3–8 giây đầu nêu con số và mở một câu hỏi chưa trả lời (ví dụ "…nhưng mức 35% vẫn chỉ là đề xuất"). Một khung phía sau phải trả lời đúng câu hỏi đó.
- **"Vì sao tôi quan tâm" lên sớm:** khung chạm tới nhà đầu tư Việt (mã quen thuộc, giá, tỷ giá) đặt ngay sau hook.
- **Mỗi khung một chuyển động gắn đúng lời đọc** (đếm số, vẽ đường, gạch số, lật lịch, bật thẻ). **Điểm cắt hoặc đổi trạng thái khoảng 3–4 giây một lần.** Dưới mỗi khung trong `Main.dc.html` ghi rõ chuyển động theo giây.
- Thuật ngữ khó (USTR, đối ứng) giải thích ngay trong lời, một lần.
- Sau khi vẽ: mời đánh giá vai người xem (agent tổng quát đóng vai biên tập viên tin tài chính), chấm 0–10 và vẽ đường cong chú ý.

Mỗi khung **một phương án tốt nhất**. Minh họa, biểu đồ, footage: tùy nội dung, không giới hạn số lượng, không khung nào bắt buộc có.

## Design system (giữ cố định, lấy từ moodboard đã duyệt)
Tham chiếu chất liệu: `ban-giao/canvas-moodboard/project/Materials.dc.html`, `FrameLT.dc.html`, `Spec.dc.html`, `Subtitles.dc.html` (khổ 360, nhân ×3 ra khổ 1080).
- **Màu và nền:** navy #03294E + lớp hạt mịn (không lưới ô caro); cam #F58220 nhấn; #ECEFF4, #FFFFFF; xám xanh #9FB3C8 cho chữ phụ; đỏ #E5484D / xanh #1FAA59 chỉ cho biến động giá cổ phiếu, chỉ số.
- **Chất liệu:**
  - giấy tư liệu #ECEFF4 nghiêng 1–2°, bóng `0 30px 72px rgba(0,0,0,.35)`;
  - giấy trích dẫn #F5F1E8, chữ Noto Serif;
  - vệt highlighter cam 85% dưới số navy (không đặt dưới số đỏ);
  - nhãn cam đặc chữ navy in hoa (không chứa số);
  - minh họa khối phẳng tô màu, không viền (thư viện `data/2026-11-27/de-xuat-hinh/project/thu-vien-svg.dc.html`), nhãn "minh họa";
  - footage nhuộm navy, giấy phép rõ.
- **Chữ:** Inter 800 cho số và tiêu đề; Noto Serif 700 cho trích dẫn; Roboto Mono cho nhãn nhỏ, ngày, nguồn.
- **Vị trí cố định (khổ 1080):** logo (60, 300) rộng 254, watermark cùng hàng bên phải cách mép 140; dòng đầu "BẢN TIN THỊ TRƯỜNG · dd.MM.yyyy" riêng một dòng dưới logo tại (60, 400), Roboto Mono 27 px (không đặt cạnh logo, anh nhắc 30.11.2026); vùng nội dung y 452–1180, khối chính tâm trên đường vàng y 733; phụ đề y 1194, Inter 800 51 px, 2 dòng ≤ 24 ký tự; dòng nguồn y 1386, ≤ 48 ký tự; chữ không quá x 960 và y 1440.
- Khung mẫu đã có sẵn phần cố định: `template/khung-mau.dc.html`. Chỉ vẽ phần giữa.

## Các bước
1. `Artifact quickstart intent=design design_systems=false`, tạo canvas type Design, tiêu đề `Storyboard dd.MM`.
2. Lập **bảng phân tích** cho từng khung trong kịch bản (câu đọc → ý cần hiểu → dạng hình → lý do). Số khung = số khung trong kịch bản.
3. Lấy tài sản: logo trắng `ban-giao/assets/masvn-logo-white.svg`; bản đồ Natural Earth; **ảnh và footage thật: dùng skill `tim-anh`** (tự tải, không hỏi; xem `ban-giao/kho-anh.tsv` trước để dùng lại); **biểu đồ: lấy chuỗi số liệu thật** (ví dụ VN-Index từ Investing.com qua agent `web-fetch`), lưu vào `data/<ngày>/*.tsv` kèm nguồn. Upload lên canvas.
   - **Mỗi khung phải có ít nhất một hình thật** (biểu đồ từ số liệu, bản đồ, ảnh, footage hoặc minh họa khối phẳng) như moodboard; khung chỉ có thẻ chữ là lỗi (anh nhắc 30.11.2026).
   - Kiểm hình bằng Claude in Chrome (anh đã kết nối): mở canvas, chụp từng khung, so cạnh moodboard trước khi gửi.
4. Thư mục gốc `data/<ngày>/storyboard/`. Mỗi khung là một artboard 1080×1920 chép từ `template/khung-mau.dc.html`, vẽ phần giữa theo bảng phân tích. Thêm một artboard tổng (`Main.dc.html`) xếp các khung thu nhỏ kèm lời đọc, chuyển động, lý do. Outro: ô dẫn tới bản đã chốt.
5. **Kiểm hiển thị mọi nền tảng (bắt buộc):** chạy `powershell -NoProfile -ExecutionPolicy Bypass -File .claude\skills\ve-storyboard\scripts\kiem-nen-tang.ps1 -Day <ngày>`. Trước đó cập nhật `data/<ngày>/storyboard/asset-map.tsv` (mã `/_blob/` → file trên máy). Script dựng bản xem trước từng khung, chụp kèm lớp vùng an toàn và vùng cắt feed 4:5, lưới 3:4, rồi đo mọi chữ. Lỗi phải về 0. Xem thêm ảnh `*-vung.png` để soát chồng chữ. Vùng an toàn dùng bố cục đã chốt; số liệu TikTok, Reels, Shorts chỉ để tham khảo (`ban-giao/vung-an-toan-nen-tang.md`).
6. **Audit trước khi gửi:** gọi song song ba agent: `audit-thiet-ke` (thiết kế), `bien-tap-loi-thoai` (lời, phụ đề) và `bien-tap-tin-tai-chinh` (vai người xem: hook, vòng mở, nhịp, chỗ gây chán). Đưa cho agent đường dẫn ảnh chụp khung trên Chrome. Sửa hết lỗi mức Cao; các đề xuất làm đổi thứ tự, cắt khung hoặc bỏ ảnh thì hỏi anh trước.
6. Ghi link vào `kich-ban.md` và `ban-giao/BAN-GIAO.md`. Gửi anh duyệt.

## Cấm
- Ép nội dung vào khung có sẵn của moodboard khi nội dung cần dạng hình khác.
- Nền trắng tràn mép, thanh cam trang trí, gradient wash, glow che số, lưới ô caro.
- Ghi nguồn hai chỗ; chú thích kỹ thuật bên trong khung; lưới soát bật sẵn.
- Hình người thật ngoài quy tắc nhóm A/B (quy chuẩn mục 2; lãnh đạo Việt Nam luôn cấm), ảnh chụp bài báo, tờ tiền thật, Bò/Gấu, đồng xu bay, mũi tên lao dốc, biểu đồ dự báo.
- Hai con số ngôi sao trong một khung; tiêu đề khung trùng phụ đề.
- Font không đủ dấu.

## Mẫu đã làm đúng
Storyboard 27.11.2026: `data/2026-11-27/storyboard/project/` (canvas https://claude.ai/artifact/9Du1cCxLwLZHKHhiJQGu3P). Có biểu đồ VN-Index từ số liệu thật, ảnh Greer, bản đồ kèm ảnh cảng, logo 6 mã, dòng thời gian kèm ảnh tòa nhà USTR, thuộc tính chuyển động `data-a`/`data-t`, cấu hình phim `phim.json`.

## Bài học
- 27.11: tự chế khung 1080 px lệch chất liệu moodboard → xấu.
- 30.11 (sáng): chép nguyên khung FrameLT, chỉ thay dữ liệu → hình không khớp nội dung (khung bản đồ cho câu "thuế có thể giảm về 20%").
- Đúng: giữ design system, suy dạng hình từ nội dung.
