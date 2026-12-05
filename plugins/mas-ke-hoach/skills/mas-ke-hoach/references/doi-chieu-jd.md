# Đối chiếu JD / KPI với kế hoạch

## Cách đọc JD
- **PDF:** `pymupdf` → `page.get_text()`, ghi ra `jd.txt` rồi đọc hết.
- **Canvas HTML:** lấy mảng `const raw = [...]`.
- **Excel:** `openpyxl`.
- Mỗi dòng JD có các trường: Nhánh, Hạng mục, Việc cụ thể, Loại (Bắt buộc / Mở rộng), Đơn vị đo, Chỉ tiêu, Mốc, Tỷ trọng.

## Ma trận đối chiếu
Lập bảng `Đầu việc JD | Chỉ tiêu | Mốc | Trang deck đang nói tới | Trạng thái (khớp / lệch / thiếu)`.
- **Lệch:** sửa deck theo JD (mốc, chỉ tiêu, tỷ lệ chia sẻ như 40% phí quản lý · 60% phí giao dịch ròng).
- **Thiếu:** xếp vào một trong ba loại:
  1. **Cùng bản chất với một hạng mục đã có**: lồng vào trang đó (đổi tên thẻ, thêm một vế vào dòng kết quả, sửa Gantt).
  2. **Chỉ tiêu đơn lẻ**: điền vào ô `[ ]` đang trống, hoặc đưa vào trang Bộ chỉ tiêu.
  3. **Cả một mảng việc**: thêm trang mới.

## Bốn trang thường phải thêm (mẫu đã dùng cho Kinh doanh số 2027)
| Trang | Mục | Nội dung | Vì sao thuyết phục |
|---|---|---|---|
| Bộ chỉ tiêu năm | 03, sau Mục tiêu | 4 cột × 5 chỉ tiêu: Tăng trưởng khách hàng · Tài sản và doanh thu · Sản phẩm và kênh · Vận hành và AI; mỗi chỉ tiêu có mức, mốc, nhóm chịu trách nhiệm | Lãnh đạo thấy toàn bộ cam kết trên một trang, có người chịu trách nhiệm |
| Sản phẩm thu trên tài sản | 05 | Bảng: sản phẩm, khách nhận gì, mốc, chỉ tiêu, CAM KẾT hay NGHIÊN CỨU | Nối thẳng về business case: bù phần phí đã miễn mà không phải nâng lãi |
| Kênh nội dung / Harness | 05 | 5 ô số lớn, quy trình agent có ô "Người duyệt", mốc, kiểm soát tuân thủ | Nguồn khách tự nhiên có đo được, có điểm duyệt của người |
| Vận hành và năng suất | 06, ngay trước Nhân sự | Tải lượng hiện tại → mục tiêu, 3 đòn bẩy giảm tải, KPI tệp khách, kiểm soát rủi ro | Là căn cứ cho đề xuất tuyển người ở trang sau |

## Lưu ý khi đưa số JD vào deck
- Chỉ tiêu JD tính trên phạm vi khác số liệu kênh (ví dụ AUM sản phẩm 2.232 tỷ so với AUM tệp tự mở tài khoản 617,7 tỷ): ghi rõ phạm vi ở chú thích, để không bị hỏi "sao gấp 3 lần".
- Mốc JD nằm trước ngày trình (ví dụ 31.12.2026): giữ nguyên, ghi đúng như JD.
- Đầu việc JD có loại "Mở rộng" hoặc không có mốc: ghi "mốc chi tiết [cần chốt]".
- Cập nhật cả những câu phủ định cũ, ví dụ "tích lũy định kỳ chưa có trong kế hoạch".
