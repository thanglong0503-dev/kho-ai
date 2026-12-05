---
name: mas-tai-lieu
description: "Bộ nhận diện, design system và quy trình làm tài liệu MAS: kế hoạch, báo cáo, nghiên cứu, khảo sát, đề xuất, deck theo mẫu CI."
---

# Tài liệu Mirae Asset (MAS) — Phòng Kinh doanh số

Skill này gói lại cách anh và Claude đã làm báo cáo "Competitive Intelligence — Mirae Asset Việt Nam" và "Kế hoạch tăng trưởng người dùng qua MAS Open API" (29.11.2026). Mục tiêu: mọi tài liệu mới cho MAS ra cùng một giọng, cùng một hệ thiết kế, số liệu khớp nhau giữa các tài liệu, và người đọc cấp điều hành nắm được ý chính trong vài giây.

Đọc theo nhu cầu:
- `references/design-system.md` — màu, chữ, lưới, khoảng cách, motif (đọc trước khi dựng bất kỳ trang nào).
- `references/components.md` — mã HTML từng thành phần (bìa, bìa chương, trang nội dung, bảng, thẻ số, hộp cam, hộp "GHI NHẬN", thanh chặng, thẻ ảnh chụp, timeline quyết định, biểu đồ).
- `references/document-types.md` — khung nội dung cho kế hoạch, báo cáo, nghiên cứu, khảo sát, đề xuất, email.
- `references/data-canon.md` — số liệu chuẩn đã dùng và nguồn; đối chiếu trước khi đưa số vào tài liệu.
- `references/pptx-workflow.md` — khi người dùng cần file .pptx, sửa deck có sẵn, hoặc cần xuất PDF/xem hình.
- `references/screenshots-privacy.md` — khi tài liệu dùng ảnh chụp màn hình app/website.
- `assets/boards/` — trang mẫu `.dc.html` sẵn sàng sao chép; `assets/mas-logo.svg` — logo.
- `scripts/pdf2png.swift`, `scripts/blur_pii.js` — render PDF ra ảnh để soát, làm mờ thông tin cá nhân.

## Người dùng và bối cảnh

- Người dùng xưng "anh", Claude xưng "em". Trả lời bằng tiếng Việt, ngắn, đi thẳng vào việc.
- Đơn vị là **Phòng Kinh doanh số** (không viết "Khối Kinh doanh số"). "Khối Công nghệ", "Khối CN" là đơn vị khác, giữ nguyên.
- Người đọc thường là Ban điều hành, TGĐ, EXCO, Giám đốc Khối Chiến lược, hoặc cấp trên trực tiếp (ví dụ chị Thư). Họ đọc nhanh, cần kết luận trước, số liệu sau.
- Tài liệu nguồn hay gặp: deck PPTX cũ (Desktop, Documents/MAPS), file Word toàn ảnh chụp màn hình, PDF chiến lược KDS. Đọc hết trước khi làm; file Word không có chữ thì xem từng ảnh.

## Quy trình

### 1. Nắm yêu cầu và nguồn
Đọc toàn bộ tài liệu được đưa. Xác định: loại tài liệu, người đọc, quyết định cần ra, hạn. Nếu một chi tiết làm thay đổi cách viết (ví dụ ảnh chụp là luồng thật của đối thủ hay bản mô phỏng), hỏi một câu rồi làm — đừng đoán, vì trình bày sai bản chất trước Ban điều hành là lỗi nặng.

### 2. Đồng nhất số liệu
Tài liệu MAS hay trích lại nhau, nên một con số lệch là mất uy tín cả bộ. Trước khi đưa số vào:
- Tra `references/data-canon.md`.
- Nếu có báo cáo CI trong `docs/mirae-asset/ci-deck/project/` (34–41 trang `.dc.html`), grep con số / tên công ty ở đó. Thư mục này có thể đang được phiên khác sửa: **chỉ đọc**.
- Khi hai nguồn lệch: theo nguồn mới hơn và công khai hơn, ghi rõ nguồn ở chân trang, và báo người dùng chỗ lệch (đừng tự sửa lặng lẽ). Ví dụ đã gặp: plan ghi "350.000 TK sau ~5 tháng", CI ghi "~350.000 trong 3 tháng đầu" → theo CI.
- Không bịa số. Thiếu số thì để `[CẦN SỐ LIỆU]` và nói ra.
- Ước tính, đề xuất của Claude phải gắn chữ "đề xuất"/"ước tính" và báo người dùng duyệt.

### 3. Dựng khung nội dung (pyramid)
Kết luận trước, chứng minh sau, quyết định cuối. Chia mục đánh số `01 … 05`, mỗi mục một nhóm trang. Mỗi trang một thông điệp:
- **h1** = tên mục viết hoa (VỊ THẾ VÀ BẰNG CHỨNG THỊ TRƯỜNG).
- **h2** = câu khẳng định của trang ("MAS phải chiếm lĩnh mảng Open API trước khi quá muộn"), không phải nhãn chủ đề.
- **Lead** = một câu in đậm đen nêu ý chính + một câu xám giải thích.
- Có **dẫn chiếu chéo** ("trang 12", "bước 13") để tài liệu có tính kế thừa; đổi thứ tự trang thì sửa lại dẫn chiếu.
- Bằng chứng thị trường đặt ngay sau luận điểm, rồi tới "bài học cho MAS: kế thừa gì, làm khác gì", rồi mới tới kế hoạch.
Khung chi tiết theo loại tài liệu: `references/document-types.md`.

### 4. Chọn định dạng
- **Mặc định: artifact Design canvas 1920×1080** giống báo cáo CI — đúng token 100%, chia sẻ được, xuất PDF được. Dùng Artifact tool (quickstart intent "design", rồi tạo từ type Design). Tải logo lên làm asset của artifact mới (id `/_blob/…` khác nhau giữa các artifact). Viết `canvas.json` trước với đủ mọi trang, rồi viết–publish từng trang một. Lưới canvas: 3 trang mỗi hàng, x = 0/2000/4000, y bước 1200; `title` dạng `01.2 · Tên trang`.
- **PPTX** khi người dùng cần trình chiếu/sửa trong PowerPoint, hoặc sửa deck có sẵn: theo `references/pptx-workflow.md`.
- Hỏi định dạng chỉ khi chưa rõ; đã chọn thì giữ cho cả bộ.
- Sau khi xong, chép nguồn canvas vào `docs/mirae-asset/<ten-tai-lieu>/` để không mất khi scratchpad bị dọn.

### 5. Dựng theo design system
Đọc `references/design-system.md` và `references/components.md`, sao chép trang mẫu trong `assets/boards/`. Giữ nguyên khung chung (thanh cam 11px, logo phải, badge số mục, chân trang "NGUỒN … · MỤC 0X") — chính khung lặp lại này làm cả bộ trông như một hệ thống. Ảnh chụp màn hình phải đọc được: tối đa 2 ảnh mỗi trang, cắt sát nội dung (xem `references/screenshots-privacy.md`). Người dùng sẵn sàng thêm trang để ảnh dễ đọc.

### 6. Soát và bàn giao
- Artifact: đừng tự render kiểm tra trừ khi người dùng yêu cầu; nói rõ là chưa xem hình.
- PPTX: xuất PDF bằng PowerPoint, render bằng `scripts/pdf2png.swift`, xem từng trang mới/sửa: chữ tràn, gãy dòng, số tách khỏi đơn vị, nhãn đè nhau.
- Báo lại ngắn: đã làm gì, chỗ nào là đề xuất của Claude cần duyệt, chỗ lệch số liệu chưa xử lý, artifact đang riêng tư (người dùng phải Share mới gửi được link).
- Email gửi cấp trên: ngắn, "Kính gửi chị/anh …", 4–5 gạch đầu dòng ý chính, link, "Trân trọng". Xem mẫu trong `references/document-types.md`.

## Giọng văn

- Câu ngắn, chủ động, có số. Mỗi gạch đầu dòng một ý.
- Số kiểu Việt Nam: `1.250 tỷ đồng`, `2,94%`, `0,8 – 1,5%/năm`, `12,5 tỷ đồng`; ngày `01/12/2026`, tháng `T12/2026` hoặc `12/2026`, quý `Q3/2027`.
- Tên riêng giữ nguyên: ePortfolio, Robo Rebalancing, Open API, sandbox, eKYC, OTP, margin, Margin Base.
- Thuật ngữ ngành viết tắt chuẩn: CTCK, TK, HĐ, PM, HOSE, VN30.
- Không dùng emoji, không "AI tropes" (gradient, viền trái thẻ, chữ hoa thừa).
- Không nêu khuyến nghị mua/bán cổ phiếu cụ thể.
