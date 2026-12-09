---
name: tim-anh
description: Tìm, kiểm chứng và TỰ ĐỘNG tải ảnh, footage thật cho video MAPS – Bản tin thị trường: nguồn giấy phép mở (chính phủ Mỹ, Wikimedia, Pixabay, Pexels), logo chính thức doanh nghiệp, và ảnh/footage báo chí từ Google theo nguyên tắc sử dụng hợp lý (fair use / trích dẫn hợp lý). Lưu bằng chứng nguồn, kiểm chứng ảnh đúng người, đúng sự kiện. Dùng khi vẽ storyboard hoặc dựng video cần ảnh lãnh đạo, logo mã cổ phiếu, tòa nhà, cảng, footage; khi anh nói "tìm ảnh", "lấy ảnh thật", "footage", "logo", "hình Trump/Fed…".
---

# Tìm, kiểm chứng và tải ảnh thật

> Quy tắc gốc: quy chuẩn mục 2 "Hình người thật" và mục 5. Nghiên cứu: `ban-giao/nghien-cuu-hinh-nguoi-that.md`.

**Anh cho phép (30.11.2026): tự tìm và tải, không hỏi từng file.** Sau khi làm xong chỉ báo lại đã lấy gì, từ đâu.

> **Từ 1.12.2026 (anh chốt): skill này là nguồn của MỌI hình minh họa**, không chỉ ảnh người/logo. Mỗi chỗ cần minh họa (sự vật, nơi chốn, việc cụ thể như ký hợp đồng, cảng, nhà máy, quầy giao dịch) đều tìm ảnh thật trước; chỉ khi không có ảnh phù hợp mới chuyển sang graphic thiết kế đẹp (xem `ve-storyboard`). Ảnh kho: chỉ thấy tay/đồ vật, không mặt người, không logo bên thứ ba, không tiền giấy; tìm Pexels bằng Chrome (`pexels.com/search/<từ khóa>/?orientation=portrait`), tải `images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?auto=compress&w=900` qua `tai-anh.ps1 -DefaultUA -License "Pexels License"`.

## Thứ tự ưu tiên nguồn
1. **Kho đã có:** `ban-giao/kho-anh.tsv`.
2. **Giấy phép mở:**
   | Nguồn | Giấy phép | Ghi nguồn |
   |---|---|---|
   | ảnh chính phủ Mỹ (Nhà Trắng, USTR, Fed Board, Bộ Tài chính Mỹ) | PD-USGov | "Ảnh: Nhà Trắng" |
   | Wikimedia Commons | PD, CC0, CC BY | "Ảnh: <tác giả>, CC BY x.x" |
   | Pixabay, Pexels | giấy phép kho | "Ảnh: Pixabay" |
3. **Logo doanh nghiệp:** từ website chính thức của chính doanh nghiệp (mục Logo).
4. **Ảnh, footage báo chí tìm qua Google (anh cho phép 30.11.2026), theo sử dụng hợp lý / trích dẫn hợp lý.** Chỉ dùng khi bước 1–3 không có hình phù hợp.

## Sử dụng hợp lý (bước 4): điều kiện bắt buộc
Căn cứ: fair use (luật Mỹ) và ngoại lệ trích dẫn hợp lý trong Luật Sở hữu trí tuệ Việt Nam. Pháp chế Mirae Asset nên xác nhận; trong lúc chờ, áp dụng đủ các điều kiện sau:
- **Mục đích:** đưa tin hoặc bình luận về chính sự kiện trong ảnh. Không dùng làm hình nền trang trí, quảng bá hay thumbnail câu view.
- **Lượng dùng ít:** mỗi video tối đa 1–2 ảnh báo chí. Footage tối đa khoảng 3–5 giây mỗi đoạn, không dùng nguyên clip.
- **Có biến đổi:** đặt trong khung giấy tư liệu của design system, kèm chữ, số liệu và phân tích của MAPS. Không đăng lại ảnh trơn chiếm cả khung.
- **Không thay thế bản gốc:** không dùng ảnh hoặc clip độc quyền, ảnh "exclusive", ảnh có watermark của hãng (không xóa watermark), ảnh trả phí trên Getty, Reuters, AP.
- **Ghi nguồn đầy đủ** ở dòng nguồn duy nhất: "Ảnh: <tên báo/hãng>, <tác giả nếu có>". Ví dụ "Ảnh: VnExpress".
- **Lưu bằng chứng:** link bài gốc, ngày đăng, ảnh chụp trang có ảnh. Ghi giấy phép là `Fair use (trich dan, <bao>, <link>)`.
- Có yêu cầu gỡ thì gỡ ngay.
- **Nhóm C (lãnh đạo, quan chức Việt Nam) vẫn cấm**, kể cả theo fair use.

## Kiểm chứng ảnh (bắt buộc cho mọi ảnh người, sự kiện)
Ghi kết quả vào `giay-phep.json`, trường `kiem_chung`:
1. **Đúng người:** đối chiếu với ảnh chính thức (trang cơ quan, Wikimedia); tên và chức danh hiện tại đúng.
2. **Đúng sự kiện, đúng thời gian:** ảnh chụp ở sự kiện liên quan tin, hoặc ghi rõ "ảnh tư liệu, <năm>". Ảnh cũ phải ghi năm.
3. **Nguồn gốc:** tìm ảnh ngược (Google Lens/Images) để thấy nơi đăng đầu tiên. Ảnh lan truyền không rõ gốc thì không dùng.
4. **Không chỉnh sửa, không AI:** loại ảnh có dấu ghép, chữ lạ, tay/mặt méo, hoặc bị gắn nhãn AI.
5. **Ngữ cảnh trung tính:** không biểu cảm gây cười, không bối cảnh nhạy cảm (quy chuẩn mục 2).
Không qua đủ 5 bước thì không dùng.

## Quy trình tải
1. Tìm bằng agent `web-fetch` hoặc Claude in Chrome (Google Images, Google News, trang báo, trang cơ quan). Ghi: link trang gốc, link file, tác giả, giấy phép hoặc căn cứ fair use, ngày.
2. Tải bằng script (tự kiểm loại giấy phép, lưu bằng chứng, tự thử lại khi bị 429):
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File .claude\skills\tim-anh\scripts\tai-anh.ps1 -Day <yyyy-MM-dd> -Slug <ten-ngan> -Url <link file> -Page <trang goc> -License "<giay phep>" -Author "<tac gia>" -Credit "Ảnh: …" -Note "<mo ta, ngay chup>"
   ```
   - Không truyền tham số rỗng. Wikimedia: ảnh thu nhỏ cỡ chuẩn 960/1280/1920 px, tải cách nhau ≥ 15 giây.
3. **Website chặn tải tự động:** mở trang bằng Chrome, lấy tọa độ ảnh bằng `getBoundingClientRect()`, chụp vùng đó bằng `computer zoom` với `save_to_disk: true`, chép vào `data/<ngày>/anh/<slug>/` và tự ghi `giay-phep.json` + một dòng trong `so-nguon-anh.tsv`.
4. **SVG có `<style>`:** render ra PNG nền trong suốt bằng msedge headless (`--default-background-color=00000000`) qua trang HTML bọc SVG.
5. Thêm vào `ban-giao/kho-anh.tsv` để dùng lại.
6. **Không đổi định danh trình tải để lách chặn** (hệ thống bảo vệ đã chặn ngày 30.11.2026). Bị 429 thì đợi, chạy lại sau.
7. **Flickr, Pexels** chặn định danh bot của script: thêm `-DefaultUA` (dùng định danh mặc định của PowerShell, không giả trình duyệt).
   - Flickr: mở trang ảnh bằng Chrome, lấy `src` từ `live.staticflickr.com` (đuôi `_c` = 800 px; `_b` có thể không có) và kiểm giấy phép CC.
   - Pexels: trang tìm `pexels.com/search/<từ khóa>/`, lấy số ảnh trong link, tải `https://images.pexels.com/photos/<số>/pexels-photo-<số>.jpeg?auto=compress&cs=tinysrgb&w=1280`.
8. **Wikimedia bị 429 kéo dài:** tìm cùng ảnh trên Flickr gốc (nhiều ảnh Commons lấy từ Flickr) hoặc trang cơ quan.
9. **Mở ảnh ra xem trước khi dùng** (đọc file ảnh). Kết quả tìm kiếm có thể sai địa điểm: tìm "vietnam port" trên Pexels vẫn ra cảng nước khác. Ảnh không xác định được địa điểm thì không ghi tên địa điểm.

## Logo doanh nghiệp, mã cổ phiếu (anh chốt 30.11.2026)
**Mã cổ phiếu xuất hiện trên khung thì phải có logo doanh nghiệp.**
- Nguồn: website chính thức của doanh nghiệp. Giấy phép ghi `Logo chinh thuc (nhan hieu, chi de nhan dien)`.
- Tìm: mở trang chủ bằng Chrome, chạy:
  ```js
  [...document.querySelectorAll('img')].map(e=>({src:e.currentSrc||e.src,alt:e.alt,w:e.naturalWidth})).filter(x=>/logo/i.test(x.src+x.alt))
  ```
  Chọn logo màu ở header; bỏ logo chứng nhận, mạng xã hội, đối tác.
- Đặt: thẻ giấy trắng, logo cao khoảng 84 px, mã cổ phiếu Helvetica Neue/Arimo bên dưới. Giữ nguyên màu và tỷ lệ, không chồng chữ. Logo không cần ghi ở dòng nguồn.

## Đặt ảnh người trên khung
Khung giấy tư liệu nghiêng 1–2° có bóng (như ảnh dán trên tờ báo), chú thích tên và chức danh trung tính. Không đặt sát logo MAPS, không cạnh biểu đồ hay mũi tên theo kiểu ngụ ý quan điểm, không cắt ghép, không đổi màu mặt. Trước khi gửi anh: agent `hd-tuan-thu` duyệt.

## Footage video
- Nguồn theo cùng thứ tự ưu tiên.
- Pixabay, Pexels: mp4 ≤ 20 MB, không người nhận diện được, không logo hãng.
- Footage báo chí: chỉ đoạn ngắn theo điều kiện sử dụng hợp lý ở trên, ghi nguồn, lưu link bài gốc.
