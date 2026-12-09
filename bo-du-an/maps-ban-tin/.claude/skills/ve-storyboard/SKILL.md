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
   | sự vật, nơi chốn, việc cụ thể (trụ sở, cảng, ký hợp đồng, sản phẩm) | **ảnh thật** có giấy phép (skill `tim-anh`) |
   | khái niệm trừu tượng (thuế, lãi suất, đàm phán) | ảnh thật gợi ý niệm (quầy giao dịch, tài liệu, công trình) nếu có; không có thì graphic khối phẳng chi tiết |
   | mốc sắp tới | tờ lịch sự kiện |
   | điều cần theo dõi | thẻ chỉ báo |
   Đây là gợi ý, không phải danh sách đóng. Được kết hợp nhiều dạng trong một khung nếu nội dung cần.
4. **Dựng hình đó bằng design system** (dưới). Bố cục vùng giữa tự do, bám lưới vàng.
5. **Ghi lý do** ngắn dưới khung: vì sao dạng hình này hợp câu này.

### Giữ chân người xem (anh duyệt 30.11.2026, theo biên tập viên tin tài chính)
- **Hook có vòng mở:** 5 giây đầu (tối đa) nêu con số và mở một câu hỏi chưa trả lời (ví dụ "…nhưng mức 35% vẫn chỉ là đề xuất"). Một khung phía sau phải trả lời đúng câu hỏi đó.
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
  - giấy trích dẫn #F5F1E8, chữ Helvetica Neue/Arimo;
  - vệt highlighter cam 85% dưới số navy (không đặt dưới số đỏ);
  - nhãn cam đặc chữ navy in hoa (không chứa số);
  - minh họa khối phẳng tô màu, không viền (thư viện `data/2026-11-27/de-xuat-hinh/project/thu-vien-svg.dc.html`), nhãn "minh họa";
  - footage nhuộm navy, giấy phép rõ.
- **Chữ (anh chốt 1.12.2026):** font Mirae Asset `'Helvetica Neue', Helvetica, 'Arimo', Arial, sans-serif` cho mọi chữ: đậm 700 cho số và tiêu đề, thường cho câu, in hoa giãn chữ cho nhãn nhỏ, ngày, nguồn. Khi viết khung có thể gõ tên font cũ, `ghep-khung.ps1` tự đổi sang font Mirae Asset.
- **Vị trí cố định (khổ 1080):** logo (60, 300) rộng 254, watermark cùng hàng bên phải cách mép 140; dòng đầu "BẢN TIN THỊ TRƯỜNG · dd.MM.yyyy" riêng một dòng dưới logo tại (60, 400), Helvetica Neue/Arimo 27 px (không đặt cạnh logo, anh nhắc 30.11.2026); vùng nội dung y 452–1180, khối chính tâm trên đường vàng y 733; phụ đề y 1194, Helvetica Neue/Arimo 700 51 px, 2 dòng ≤ 24 ký tự; dòng nguồn y 1386, ≤ 48 ký tự; chữ không quá x 960 và y 1440.
- Khung mẫu đã có sẵn phần cố định: `template/khung-mau.dc.html`. Chỉ vẽ phần giữa.

### Đồng bộ giữa các khung (audit toàn phim 30.11.2026, anh yêu cầu không lệch, không lỗi)
- **Mép trên vùng giữa:** giấy chính top 480; khung có nhãn cam đặt nhãn ở (60, 480) cỡ 28, giấy xuống top 570. Không để 470/490/500 lẫn lộn.
- **Giấy:** rộng 900 (hoặc 660 khi có minh họa bên phải), xoay −1° (giấy thứ hai có thể +1°), bóng `0 30px 72px rgba(0,0,0,0.35)`; thẻ nhỏ (thẻ mã, thẻ logo) cũng xoay −1° và cùng bóng.
- **Nhãn mono đầu giấy:** Helvetica Neue/Arimo 30 px, #48535B. Nhãn trên nền navy: 30 px, #9FB3C8.
- **Con dấu** (stamp): luôn `right: 150px`, Helvetica Neue/Arimo 700 cỡ 46, viền 6, đệm 10/24, xoay −3°; không đè giấy hay chữ; mép dưới cách phụ đề ≥ 15 px.
- **Logo doanh nghiệp:** cùng khung 134×70 (`object-fit: contain`) trong một khung; logo lớn đứng một mình 160×110.
- **Một số ngôi sao một khung.** Cặp so sánh cùng đại lượng (187 mã tăng / 136 mã giảm) tính là một. Số phụ ≤ 84 px.
- **Không chép lời đọc lên hình** (nhãn, tiêu đề thẻ); không ghi nguồn trong nhãn ("theo VnEconomy" chỉ ở dòng nguồn).
- **Mốc hình khớp lời:** thời điểm một từ ≈ t trang + (số tiếng đứng trước trong trang)/4; phần tử hiện lệch ≤ 0,5 giây. Mỗi thẻ (VIC, VHM…) hiện riêng đúng lúc đọc tên. Số đếm không hiện "0" trước mốc (engine đã ẩn), cả dòng số + đơn vị cùng hiện.
- **Không quãng trống:** giấy không để trống quá ~1,5 giây đầu; cảnh không lặng sau lời quá 0,7 giây (cắt bớt thời lượng).
- Kiểm bằng `engine-v2/kiem-nhip.ps1` và tờ chụp 3 mốc mỗi cảnh trước khi gửi.

### Thước/thang giá trị (anh chê thước 10–12% "chưa đẹp, cần dày, rõ", 1.12.2026)
- Rãnh khối phẳng dày 28 px màu #CDCECB (không dùng nét mảnh 3 px); phần đã đạt tô navy chạy từ trái (`data-a="draw"` trên `<line stroke-width="28">`), phần vượt mốc tô cam chạy tiếp.
- Vạch mốc là khối navy 4×64 liền (không nét đứt), nhãn mốc đậm navy; nhãn đầu/cuối xám, Helvetica Neue/Arimo 28.
- Giá trị nổi bật: nhãn cam có mũi nhọn chỉ xuống + chấm cam r 20 viền giấy 5 px, hiện cùng lúc.
- Mẫu: `data/2026-11-30/storyboard/mid/k01.html`.

### Mọi hình minh họa: ảnh thật trước, không có mới thiết kế graphic đẹp (anh chốt 1.12.2026)
- Thứ tự: (1) ảnh thật đúng sự vật/nơi chốn (skill `tim-anh`) → (2) ảnh thật gợi ý niệm → (3) graphic thiết kế đẹp. Ghi lựa chọn và lý do vào bảng phân tích khung.
- Graphic (khi buộc phải vẽ): mức chi tiết như cẩu cảng moodboard — nhiều lớp khối, chiều sâu (bóng, mặt sáng/tối), bối cảnh; **cấm** icon khối đơn giản (ô vuông lịch, ba thanh cột, tờ giấy vài vạch, mũi tên trơn). Audit thiết kế coi icon đơn giản là lỗi mức Cao.
- Biểu đồ, bản đồ, thước, lịch dựng từ số liệu thật không thay bằng ảnh.

### Minh họa cho việc cụ thể ngoài đời (anh hỏi "dùng hình minh họa thật, hay đẹp hơn", 1.12.2026)
- Câu nói về một việc cụ thể (khoản vay, ký hợp đồng, cảng, nhà máy) → **ảnh thật có giấy phép** (skill `tim-anh`, Pexels/Unsplash): chỉ thấy tay, đồ vật; không mặt người, không logo, không tiền giấy. Khối phẳng chỉ cho khái niệm trừu tượng.
- Trình bày như ảnh trụ sở NHNN: khung giấy #ECEFF4 rộng 260, xoay 2°, đệm 12, bóng `0 24px 56px`, ảnh `saturate(0.7)`, chú thích "ảnh minh họa" Helvetica Neue/Arimo 20 (bắt buộc với ảnh kho); dòng nguồn ghi "ảnh Pexels".
- Phép tính: hiện sẵn ô đáp số chờ điền ("≈ [?] triệu đồng" màu xám, viền nét đứt) rồi đáp số thật phủ lên đúng lúc đọc — giấy không trống, tạo tò mò. Mẫu: `mid/k02.html`.

### Biểu đồ đường: chuẩn chung (anh chê biểu đồ k01 27.11 "xấu", audit thiết kế sửa theo moodboard `Charts.dc.html`, 30.11.2026)
- Nằm trên giấy tư liệu rộng 900, đặt cố định top 452 (không căn giữa bằng flex), xoay −1°.
- `svg width="804" height="236" viewBox="0 0 804 236"`. **Không dùng `preserveAspectRatio="none"`** (làm méo nét, chấm thành bầu dục).
- Vùng vẽ x 150–780 (trái chừa nhãn, phải chừa chấm), y 44–170. Với n điểm: x_i = 150 + i·630/(n−1); y = 44 + 126·(max − v)/(max − min).
- Nét chính navy #03294E dày 7,5, đầu và góc tròn.
- Vạch đứt đỉnh/đáy x 150→804, #CDCECB dày 2, `dasharray 6 8`; nhãn giá trị ở x 0, Helvetica Neue/Arimo 600 cỡ 28, #48535B.
- Chấm đỉnh navy r 8, ghi ngày phía trên (Helvetica Neue/Arimo 700 cỡ 28). Mốc ngày đầu/cuối dưới cùng (y 230), Helvetica Neue/Arimo cỡ 28.
- Đoạn nhấn cuối: **luôn cam** `rgba(245,130,32,0.5)` dày 36, số điểm theo đoạn cần nói (mặc định 5; cú giảm một phiên thì 2).
- Chấm điểm cuối đặt đúng tọa độ điểm cuối, r 15: đỏ/xanh cho chỉ số, cổ phiếu; cam cho tỷ giá, DXY, lợi suất.
- Không chú giải, không lưới, không ghi nguồn trong biểu đồ. Hiệu ứng: draw nét chính → in đoạn nhấn → pop chấm cuối.
- Con dấu, nhãn đè lên khung: không đè giấy, mép dưới cách phụ đề (y 1194) ≥ 15 px, xoay cùng chiều nhẹ (−3°).
- Mẫu đúng: `data/2026-11-27/storyboard/project/k01.dc.html`.

## Các bước
1. `Artifact quickstart intent=design design_systems=false`, tạo canvas type Design, tiêu đề `Storyboard dd.MM`.
2. Lập **bảng phân tích** cho từng khung trong kịch bản (câu đọc → ý cần hiểu → dạng hình → lý do). Số khung = số khung trong kịch bản.
3. Lấy tài sản: logo trắng `ban-giao/assets/masvn-logo-white.svg`; bản đồ Natural Earth; **ảnh và footage thật: dùng skill `tim-anh`** (tự tải, không hỏi; xem `ban-giao/kho-anh.tsv` trước để dùng lại); **biểu đồ: lấy chuỗi số liệu thật** (ví dụ VN-Index từ Investing.com qua agent `web-fetch`), lưu vào `data/<ngày>/*.tsv` kèm nguồn. Upload lên canvas.
   - **Mỗi khung phải có ít nhất một hình thật** (biểu đồ từ số liệu, bản đồ, ảnh, footage hoặc minh họa khối phẳng) như moodboard; khung chỉ có thẻ chữ là lỗi (anh nhắc 30.11.2026).
   - Kiểm hình bằng Claude in Chrome (anh đã kết nối): mở canvas, chụp từng khung, so cạnh moodboard trước khi gửi.
4. **Cách nhanh (30.11.2026):** viết phần giữa mỗi khung vào `data/<ngày>/storyboard/mid/<id>.html` (dòng 1 `<!-- ten: ... -->`, dòng 2 `<!-- nguon: ... -->`), rồi chạy `scripts/ghep-khung.ps1 -Day <ngày> -Logo <blob logo>`: script ghép logo, dòng đầu, phụ đề trang đầu (từ `phim.json`), dòng nguồn, lưới soát thành `project/<id>.dc.html`. Ghi `phim.json` bằng Write hoặc `[IO.File]::WriteAllText` UTF-8, **không** dùng `Get-Content` không `-Encoding UTF8` rồi `Set-Content` (làm hỏng dấu, lỗi ngày 30.11).
   Thư mục gốc `data/<ngày>/storyboard/`. Mỗi khung là một artboard 1080×1920 chép từ `template/khung-mau.dc.html`, vẽ phần giữa theo bảng phân tích. Thêm một artboard tổng (`Main.dc.html`) xếp các khung thu nhỏ kèm lời đọc, chuyển động, lý do. Outro: ô dẫn tới bản đã chốt.
5. **Kiểm hiển thị mọi nền tảng (bắt buộc):** chạy `powershell -NoProfile -ExecutionPolicy Bypass -File .claude\skills\ve-storyboard\scripts\kiem-nen-tang.ps1 -Day <ngày>`. Trước đó cập nhật `data/<ngày>/storyboard/asset-map.tsv` (mã `/_blob/` → file trên máy). Script dựng bản xem trước từng khung, chụp kèm lớp vùng an toàn và vùng cắt feed 4:5, lưới 3:4, rồi đo mọi chữ. Lỗi phải về 0. Xem thêm ảnh `*-vung.png` để soát chồng chữ. Vùng an toàn dùng bố cục đã chốt; số liệu TikTok, Reels, Shorts chỉ để tham khảo (`ban-giao/vung-an-toan-nen-tang.md`).
6. **Audit trước khi gửi:** gọi song song ba agent: `audit-thiet-ke` (thiết kế), `bien-tap-loi-thoai` (lời, phụ đề) và `bien-tap-tin-tai-chinh` (vai người xem: hook, vòng mở, nhịp, chỗ gây chán). Đưa cho agent đường dẫn ảnh chụp khung trên Chrome. Sửa hết lỗi mức Cao; các đề xuất làm đổi thứ tự, cắt khung hoặc bỏ ảnh thì hỏi anh trước.
6. Ghi link vào `kich-ban.md` và `ban-giao/BAN-GIAO.md`. Gửi anh duyệt.

## Chuyển động liên tục (anh chốt 01.12.2026: "bối cảnh đứng im một thời gian dài rất dễ gây nhàm chán")
- **Không quãng nào đứng yên quá 1,2 giây.** Engine `engine-v2/lib/sb.js` tự thêm chuyển động nền cho vùng giữa (mọi thứ giữa `<!-- VUNG GIUA -->` và `<!-- CỐ ĐỊNH: phụ đề`):
  - máy quay zoom chậm 1 → 1,035 và trôi dọc suốt cảnh, hướng trôi đổi luân phiên giữa các cảnh;
  - nhịp đẩy: mỗi lần lật trang phụ đề, vùng giữa zoom nhẹ thêm 1,4% rồi lặng (nhịp 2–3 giây theo lời);
  - mọi ảnh `object-fit: cover` phóng chậm (Ken Burns) trong khung cắt;
  - cảnh sau cảnh đầu vào bằng chuyển cảnh đẩy 0,35 giây (`scenes.json` `enter`), outro mờ dần.
- **Cảnh dài hơn 6 giây phải có ít nhất một lần đổi tâm điểm giữa cảnh:** thẻ cũ lùi lên/thu nhỏ/mờ khi thẻ mới vào, dùng hiệu ứng thứ hai `data-a2="shift" data-t2="<giây>" data-d2="0.5" data-to="dy,scale[,opacity]"` (ví dụ `-30,0.9,0.8`). Mẫu: `data/2026-12-01/storyboard/mid/k02.html`, `k04.html`, `k07.html`.
- Thẻ mới quan trọng vào bằng `pop` (nảy) thay vì `rise` để tạo nhịp.
- Kiểm bằng `engine-v2/kiem-chuyen-dong.ps1 -Day <ngày>` (chụp 4 khung/giây, báo quãng đứng yên > 1,2 giây); phải 0 lỗi trước khi export.

## Giữ chân người xem (audit độc lập 01.12.2026)
- **Khung 0 của cảnh đầu có ngay nội dung:** thẻ + số chính ở trạng thái cuối, **không gắn `data-a`/`data-t`** (mọi hiệu ứng ở t = 0 đều bắt đầu từ ẩn). Chuyển động khung đầu dùng phần phụ (highlight, thanh, nhãn đóng dấu). Khung đầu cùng ngôn ngữ hình với thumbnail (cùng số, cùng màu nhấn). `kiem-truoc-xuat.ps1` kiểm tự động.
- **Thẻ không rỗng quá 0,8 giây:** số hoặc ý chính phải hiện cùng lúc với từ khóa trong lời. Không để thẻ chỉ có "?" hay trục trống trong khi giọng đã đọc tới.
- **Cỡ chữ tối thiểu trên điện thoại:** nhãn thẻ 28 px, số trục và chú thích 26 px, dòng nguồn 24 px, dòng miễn trừ 24 px.
- **Câu nhận diện series** ở khung cuối nội dung (mẫu `data/2026-11-30/storyboard/project/k09.dc.html`): "Nhịp Thị Trường · mỗi sáng · Theo dõi để không lỡ", `data-a="slide"` sau thẻ cuối, trên dòng miễn trừ (26 px).
- **Chuyển tin:** cảnh mở tin 2 có nhãn cam "TIN 2/2" (cảnh mở tin 1 có "TIN 1/2" nếu bản tin có 2 tin); nhãn cam chỉ dùng ở điểm đổi tin hoặc khung đặc biệt, không rải ngẫu nhiên.
- **Không có khung trống ở điểm cắt:** thẻ cảnh mới vào ngay đầu cảnh (`data-t` ≤ 0,15), không để nền trống quá 0,15 giây.
- **Nhãn đóng dấu (`stamp`) và thẻ phóng vào:** vị trí cuối giữ x ≤ 960; nhãn dài đặt trong khung thẻ, không sát mép phải.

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
