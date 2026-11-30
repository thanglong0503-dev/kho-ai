# Danh mục mẫu trang (layout)

Mã HTML của từng mẫu nằm trong `examples/maps-social-media.html`. Mỗi mẫu là một khối `<section class="slide sNN">` kèm các quy tắc `.sNN …` trong thẻ `<style>`. Muốn dùng mẫu nào thì chép nguyên khối đó và phần CSS của nó.

Giới hạn số chữ trong bảng dưới là để giữ bố cục không vỡ. Nếu vượt quá, hãy rút gọn nội dung hoặc tách thành hai trang.

| Mã | Mẫu trang (trang trong file mẫu) | Dùng khi dữ liệu là… | Cấu trúc | Giới hạn |
|---|---|---|---|---|
| **L01** | Bìa (01) | Mở đầu đề án | Nền cam, vòng tròn, logo, eyebrow "ĐỀ ÁN ĐỀ XUẤT", tiêu đề 2 dòng (đoạn cuối đặt trong `.hop` trắng), lead, 3 con số lớn kèm nhãn, pill phạm vi | Tiêu đề ≤ 2 dòng × 22 ký tự; lead ≤ 120 ký tự; đúng 3 con số |
| **L02** | Giá trị → nguyên tắc (02) | 1 con số tổng và 4 ý ngang hàng | Khối cam bên trái (số lớn + diễn giải), lưới 2×2 thẻ xám (icon tròn cam, nhãn HOA, tiêu đề, mô tả) | Đúng 4 thẻ; tiêu đề thẻ ≤ 40 ký tự; mô tả ≤ 90 ký tự |
| **L03** | So sánh 3 đối tượng (03) | 3 kênh, sản phẩm hoặc phân khúc × (đối tượng, nội dung, ví dụ) | 3 thẻ cột; đầu thẻ màu theo thứ tự cam / navy / cam nhạt, có nhãn line name và động từ vai trò viết HOA lớn; thân thẻ: DÀNH CHO, NỘI DUNG CHÍNH (bullet cam), pill ví dụ; dải pill đen ở dưới | 2–4 cột (4 cột thì thêm màu đen); 3 bullet; tối đa 2 pill |
| **L04** | Ma trận (04) | n hàng × m cột: kênh × trụ cột, kèm ví dụ | Cột nhãn màu, ô xám, cột ví dụ viền trắng; tiêu đề có `.hl`; dải "cấu trúc" dạng thanh timeline ở dưới | 3 hàng × 3 trụ cột; mỗi ô ≤ 45 ký tự mô tả |
| **L05** | Quy trình nhiều bước (05) | Các bước tuần tự × vai trò (AI / người) | Hàng chevron cam BƯỚC 01..05 kèm gợi ý; hàng "AI THỰC HIỆN" (dải xám, ô trắng); hàng "CON NGƯỜI DUYỆT" (viền cam nét đứt, ô viền cam, dấu ◆); ghi chú đen ở dưới | 4–6 bước; mỗi ô ≤ 50 ký tự |
| **L06** | Hai phía + điểm dừng (06) | Được phép / phải duyệt, trước / sau, rủi ro / biện pháp | Bảng xám đánh số 01–05, cột giữa có đường cam và nút đen "ĐIỂM DỪNG", bảng cam có dấu ✓; hộp "NGUYÊN TẮC VẬN HÀNH" ở dưới | 4–6 dòng mỗi bên, ≤ 55 ký tự |
| **L07** | Một → nhiều + số liệu (07) | 1 nguồn phân phối ra nhiều kênh, kèm phép tính sản lượng | Khối cam "1 video gốc" nối bằng đường cong tới 3 thẻ nền tảng; khối đen "GIẢ ĐỊNH PILOT" chứa phép nhân; hàng nhịp vận hành Ngày / Tuần / Tháng; ghi chú giả định ⓘ | 2–4 nhánh; khối đen 3–4 dòng phép tính |
| **L08** | Kiến trúc theo tầng (08) | Phần riêng / phần chung / công cụ | Nhãn tầng ở cột trái; tầng trên: thẻ trắng có vạch màu bên trái; tầng giữa: dải cam chứa 5 ô trắng; tầng dưới: 5 ô xám theo công đoạn, ô chưa chốt viền nét đứt; ghi chú 🔒 | Mỗi tầng 3–5 ô |
| **L09** | Lộ trình và KPI (09) | Các giai đoạn và chỉ số đánh giá | 3 thanh giai đoạn (cam nhạt → cam → đen, kết thúc bằng hình thoi), bullet, hộp MỐC NGÀY; hàng KPI là các ô cam kèm tag đen; hộp chỉ số vận hành; ghi chú ⓘ | 3 giai đoạn × 4 bullet; 4 KPI |
| **L10** | Đề xuất phê duyệt (10) | Danh sách quyết định cần lãnh đạo chốt | Danh sách đánh số tròn cam 01–05 (nhãn HOA và mô tả); khối cam bên phải có tag đen "ĐỀ XUẤT", câu đề xuất lớn, phần "Sau khi thống nhất" kèm pill viền | 3–6 mục; câu đề xuất ≤ 110 ký tự |

## Thành phần lẻ dùng được ở mọi trang
- `.ghi-chu-den`: dải đen kèm icon cam, dùng cho thông điệp tổng kết của trang.
- `.ghi-chu-xam` hoặc dòng có icon `#i-alert`: ghi chú giả định hoặc lưu ý.
- `.pill-den`: nhãn phạm vi, ví dụ "VIDEO NGẮN 60–90 GIÂY". `.pill`: ví dụ câu hỏi. `.pill-vien`: hạng mục cần hoàn thiện.
- `.the`: thẻ xám. `.the-trang`: thẻ viền trắng. `.icon-tron`: icon đặt trong vòng tròn cam.
- `.so-lon`: số lớn để nhấn mạnh.
- `.dau-cam`: danh sách bullet chấm cam.
- `.vong-tron`: họa tiết vòng tròn. Đặt trong khối màu có `position:relative; overflow:hidden`.
- Icon có sẵn: `i-user`, `i-users`, `i-check-file`, `i-shield`, `i-chip`, `i-person-check`, `i-hand`, `i-check`, `i-layers`, `i-phone`, `i-alert`, `i-lock`.

## Khi nội dung không khớp mẫu nào
Ghép thành phần từ các mẫu có sẵn và giữ khung chuẩn: header, tiêu đề, phụ đề, thân trang, footer. Vẫn chỉ dùng token màu có sẵn và họa tiết vòng tròn.
- **Bảng giá hoặc chi phí:** dùng ô xám như L04; gói được đề xuất đặt trên nền cam, giá viết đậm.
- **Biểu đồ so sánh:** thanh cách cũ màu xám `--vien`, thanh cách mới màu `--cam`.
- **Timeline nhiều mốc:** dùng thanh giai đoạn như L09.
