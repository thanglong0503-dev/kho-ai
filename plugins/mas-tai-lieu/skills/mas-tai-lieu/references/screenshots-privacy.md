# Ảnh chụp màn hình: đọc được và an toàn

Ảnh chụp luồng của đối thủ/đối tác là bằng chứng mạnh nhất trong tài liệu MAS, nhưng thường chứa thông tin thật của người chụp (họ tên, CCCD, số điện thoại, email, địa chỉ, số tài khoản suy ra từ số điện thoại). Tài liệu trình Ban điều hành và chia sẻ link không được lộ những thông tin này.

## Quy trình

1. **Lập bảng bước**: xem từng ảnh theo thứ tự trong file nguồn, ghi tên bước, bên thực hiện (đối tác/CTCK/bên thứ ba), nội dung chính, và ảnh có thông tin cá nhân không. Đừng gộp bước: người đọc cần thấy đủ hành trình (lần trước gộp 25 ảnh còn 6 bước bị anh nhắc thiếu).
2. **Chọn ảnh** cho mỗi bước: ưu tiên ảnh không có dữ liệu cá nhân (form trống, popup thông báo). Ảnh bắt buộc có dữ liệu (màn hình kiểm tra thông tin, gợi ý số tài khoản, hợp đồng) thì làm mờ.
3. **Làm mờ** bằng `scripts/blur_pii.js` (sharp): truyền ảnh, ảnh đích và danh sách vùng `[left, top, width, height]` theo pixel ảnh gốc. Làm mờ cả số điện thoại đã che một phần (`******5559`) và tiêu đề có số tài khoản.
4. **Cắt sát nội dung** (bỏ phần nền trang, viền trình duyệt, thanh bookmark) để ảnh to và chữ đọc được. Popup ở giữa màn hình thì cắt lấy popup.
5. **Bố cục**: tối đa 2 ảnh mỗi trang ở canvas (khung ~800×460px), `object-fit: scale-down`. Thêm trang nếu cần — anh ưu tiên ảnh dễ đọc hơn số trang ít.
6. **Ghi nguồn** ở chân trang: "NGUỒN: ẢNH CHỤP THỰC TẾ TẠI <site> · <tháng> · THÔNG TIN CÁ NHÂN ĐÃ ĐƯỢC CHE".
7. **Báo người dùng** nếu file nguồn có dữ liệu cá nhân thật, để họ không gửi file gốc ra ngoài.

## Bản chất ảnh

Hỏi một câu nếu chưa rõ: ảnh là luồng đang chạy thật của đối thủ hay bản mô phỏng/nguyên mẫu. Chạy thật → trình bày là "bằng chứng thị trường"; mô phỏng → "nguyên mẫu hành trình MAS sẽ áp dụng". Trình bày nhầm sẽ sai sự thật trước Ban điều hành.
