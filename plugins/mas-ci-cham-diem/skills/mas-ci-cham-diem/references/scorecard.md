# Competitive Capability Scorecard

## Thang điểm

| Điểm | Nghĩa |
|---|---|
| 5 | Dẫn đầu thị trường, có bằng chứng định lượng |
| 4 | Tốt, có lợi thế rõ so với mặt bằng |
| 3 | Trung bình thị trường |
| 2 | Có nhưng ở mức cơ bản |
| 1 | Chưa có hoặc rất hạn chế |
| — | Chưa xác minh. Không chấm 0, không tính vào trung bình, hiển thị riêng kèm tỷ lệ phủ dữ liệu |

## Bảy nhóm năng lực và gợi ý bằng chứng

| Mã | Nhóm | Trọng số | Bằng chứng nên dùng |
|---|---|---|---|
| digital | Digital Features & UX | 20% | Số nhóm tính năng có trong 15 nhóm, điểm app hai cửa hàng, số bước mở tài khoản, tính năng mới trong 12 tháng |
| product | Product Portfolio | 15% | Số dòng trong 10 dòng sản phẩm, độ sâu (phái sinh, trái phiếu, quỹ, robo) |
| tech | Technology & AI | 15% | Sản phẩm AI có tên và ngày ra mắt, Open API công khai, hạ tầng đã công bố |
| cx | Customer Experience | 15% | Chủ đề phàn nàn trên store, kênh hỗ trợ, thời gian mở tài khoản, độ ổn định khi thị trường cao điểm |
| model | Business Model & Monetization | 15% | Cơ cấu doanh thu, biên lãi môi giới, đa dạng nguồn thu, mô hình thuê bao |
| marketing | Marketing & Growth | 10% | Quy mô và độ tương tác kênh, chương trình giới thiệu, khuyến mại, tăng trưởng tài khoản |
| partner | Partnership & Ecosystem | 10% | Số đối tác và mức tích hợp (giới thiệu, mở tài khoản, đặt lệnh), embedded finance |

## Cách tính

- Điểm tổng = Σ(điểm × trọng số) / Σ(trọng số các nhóm đã có điểm).
- Tỷ lệ phủ = Σ(trọng số các nhóm đã có điểm). Ví dụ 85% nghĩa là thiếu một nhóm nặng 15%.
- `scripts/cham_diem.py` tính đúng theo công thức này.

## Hai trục tách biệt

- **Capability Score:** đo năng lực cung cấp sản phẩm và dịch vụ.
- **Business Performance:** đo kết quả thực tế: thị phần, doanh thu, biên lợi nhuận, tăng trưởng tài khoản.

Dữ liệu đã cho thấy hai trục này không đi cùng nhau. Gộp lại sẽ che mất đúng khoảng trống MAS khai thác được.

Hai trục nên trình bày thành **positioning matrix**: trục X là Capability, trục Y là thị phần hoặc tăng trưởng, kích thước điểm là doanh thu. MAS tô cam, các công ty khác màu nhạt.

## Mẫu ô SWOT có bằng chứng

| Ô | Nhận định | Bằng chứng (nguồn, kỳ) |
|---|---|---|
| S | … | … |
| W | Thị phần HOSE giảm từ đỉnh 6,31% (Q4/2022) còn 3,03% (Q3/2026) | PDF HOSE |
| O | … | Thông tư …, KRX … |
| T | … | … |

## Mẫu bảng gap

| Năng lực | Đối thủ làm tốt | MAS hiện có | Thiếu | Tác động | Độ khó | Nhóm |
|---|---|---|---|---|---|---|
| … | … | … | … | Cao/TB/Thấp | Cao/TB/Thấp | Làm ngay / Dài hạn |
