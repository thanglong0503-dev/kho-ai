# Trang mẫu (.dc.html, 1920×1080)

Sao chép trang cần dùng vào `project/` của canvas mới, đổi tên file theo nội dung, rồi:
- Thay `LOGO_URL` bằng url `/_blob/<id>` sau khi tải `../mas-logo.svg` lên artifact.
- Thay mọi `/_blob/<id>` khác (ảnh chụp) bằng ảnh của tài liệu mới — id cũ không tồn tại ở artifact mới.
- Thay nội dung, giữ nguyên khung (thanh cam, logo, badge mục, chân trang).

| File | Dùng cho |
|---|---|
| BiaTaiLieu | Bìa nền cam với 3 số lớn |
| BiaChuong | Bìa chương (số mục 150px + nội dung chương) |
| TrangTongQuan | Bản đồ 5 chặng + 4 thẻ số + hộp cam hàm ý |
| TrangMaTran | Ma trận vị thế SVG + hộp tối ghi nhận (từ CI 09.2) |
| TrangAnhChup | 2 bước có ảnh chụp + thanh chặng |
| TrangBangDoiChieu | Bảng 4 cột kiểu CI + hộp cam chuẩn + hộp tối rủi ro |
| TrangLoTrinh | 2 giai đoạn + check-list điều kiện |
| TrangQuyetDinh | Timeline quyết định theo hạn |
| TrangKet | Trang kết nền cam |
