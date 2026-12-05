# Làm file PowerPoint cho MAS

Dùng khi người dùng cần .pptx (trình chiếu, gửi file, sửa deck có sẵn). Nếu có skill `pptx` thì nạp nó trước để lấy công cụ (`add_slide.py`, `validate.py`, `clean.py`). Phần dưới là những gì đã học được trên máy của anh.

## Token cho PowerPoint (13,333 × 7,5 in, LAYOUT_WIDE)

Quy đổi từ canvas 1920px: 1 in ≈ 144px. Lề 0,66 in; vùng nội dung 0,66 → 12,67 in.
- Font: Noto Sans (nếu máy trình chiếu thiếu font, PowerPoint thay thế; với deck cũ đang dùng Manrope thì giữ Manrope cho đồng bộ trong deck đó).
- Màu: như `design-system.md` (cam `F58220`, cam đậm `CB6015`, navy `043B72`, nền `ECEFF4`/`ECEFF4`, cam nhạt `FFF4EA`, tối `000000`).
- Tiêu đề trang 23–28pt đậm; nhãn khối 9,5–10pt viết hoa giãn chữ; thân 9–11pt (deck dày chữ cho Ban điều hành đọc trước), tối thiểu 8pt cho chú thích.
- Chân trang: đường kẻ `CFD7E1` ở y 7,09 in, chữ phải "Mirae Asset Securities (Vietnam) | Phòng Kinh doanh số" 8pt đậm navy.
- pptxgenjs: hex không có `#`; `charSpacing` thay `letterSpacing`; `bullet: { indent: 11 }` để bullet không thụt quá xa; mỗi `addText` có `isTextBox: true`, `margin: 0`.

## Thêm slide vào deck có sẵn (không phá slide cũ)

1. Giải nén deck: `python3 -c "import zipfile; zipfile.ZipFile('deck.pptx').extractall('m')"`.
2. Dựng slide mới bằng pptxgenjs ra file riêng (cùng layout 13,333 × 7,5), giải nén ra `n/`.
3. `add_slide.py m/ slide2.xml --after slideK.xml` để tạo chỗ (giữ đăng ký trong presentation.xml), rồi chép `n/ppt/slides/slideX.xml` đè lên, viết lại `_rels` (ảnh đổi tên `image-<số slide>-new-k.png`, bỏ rel notesSlide nếu không có).
4. Sửa chữ slide cũ bằng thay chuỗi trong XML (kiểm tra chuỗi xuất hiện đúng 1 lần). Muốn xuống dòng trong ô: tách run và chèn `<a:br>`; đổi vị trí shape: sửa `<a:off>/<a:ext>` (EMU = in × 914400).
5. Đóng gói: `cd m && zip -XrDyq ../out.pptx .`; chạy `validate.py out.pptx --original deck.pptx`.
6. Lưu kết quả cạnh file gốc với hậu tố `(v2)`; không ghi đè file gốc của anh.

## Xem hình để soát (máy không có LibreOffice)

- Mở deck trong PowerPoint bằng computer-use (app_* tools, nền). File mới chưa từng mở: lần đầu phải qua hộp Open của macOS (cần full-screen control, gõ Cmd+Shift+G + đường dẫn). Những lần sau dùng menu `File > Open Recent`.
- Xuất PDF: `File > Export…` → nút Export (tìm bằng `app_ax_find`); nếu hỏi Replace, file vẫn thường được ghi dù click báo lỗi — kiểm tra giờ sửa file bằng `ls -la`.
- Trước khi chép đè file .pptx, đóng cửa sổ đó trong PowerPoint (`File > Close`) và kiểm tra md5 file trên đĩa trùng bản build gần nhất (để không đè thay đổi tay của anh).
- Render PDF ra ảnh: biên dịch `scripts/pdf2png.swift` (`swiftc -O pdf2png.swift -o pdf2png`), chạy `./pdf2png file.pdf out/s 1.5` → `out/s-01.jpg …`. Công cụ Read đọc PDF cần poppler, máy không có.
- Soát: chữ tràn/gãy dòng (đặc biệt chữ đơn lẻ "đồng", "phút" rơi xuống dòng), nhãn đè chấm biểu đồ, ô bảng nở làm đè khối dưới.

## Lưu ý môi trường

- npm cache của máy có file root: cài gói bằng `npm install --cache <scratchpad>/npmcache pptxgenjs sharp` trong thư mục scratchpad.
- `sips` không ghi được trong sandbox; cắt/làm mờ ảnh bằng `sharp` (Node).
- `open`/`osascript` bị chặn; dùng computer-use cho PowerPoint.
- Scratchpad có thể đổi giữa các lượt: chép nguồn quan trọng vào `docs/mirae-asset/…` sau mỗi mốc.
