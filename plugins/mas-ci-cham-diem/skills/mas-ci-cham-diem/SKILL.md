---
name: mas-ci-cham-diem
description: "Chấm scorecard 7 nhóm năng lực CTCK, tách năng lực khỏi kết quả kinh doanh; SWOT có bằng chứng, gap với MAS, khuyến nghị."
---

# Chấm điểm và đánh giá cạnh tranh

Đầu vào là các hồ sơ và bảng đã thu thập bằng `mas-ci-thu-thap`. Không chấm khi chưa có bằng chứng.

Phương pháp chi tiết và thang điểm nằm ở `references/scorecard.md`. Đọc file đó trước khi chấm.

## Các bước

1. **Chốt trọng số với người dùng trước.** Bộ mặc định:
   - Digital/UX 20
   - Product 15
   - Tech/AI 15
   - CX 15
   - Business Model 15
   - Marketing 10
   - Partnership 10

   Đổi trọng số sau khi đã chấm thì phải chấm lại toàn bộ. Trọng số khác mặc định thì truyền qua `--trong-so` dạng JSON `{"digital":["Digital Features & UX",20],...}`.
2. **Chấm từng ô** vào `scorecard.csv` (mẫu: `assets/mau-diem.csv`). Mỗi ô có điểm 1–5, một câu bằng chứng quan sát được, nguồn và trạng thái. Không có bằng chứng thì ghi "—", không ghi 0.
3. **Tính điểm:**
   `python scripts/cham_diem.py scorecard.csv --ra scorecard.json`
   Script chia lại trọng số khi có ô "—", báo tỷ lệ phủ dữ liệu, tính khoảng cách của MAS với công ty dẫn đầu từng nhóm, và cảnh báo ô có điểm mà thiếu bằng chứng.
4. **Đặt cạnh trục Business Performance** (thị phần, doanh thu, biên lợi nhuận, tăng trưởng tài khoản). Không gộp hai trục.
   Khoảng trống MAS khai thác được thường nằm ở chỗ hai trục lệch nhau. Ví dụ: công ty dẫn đầu thị phần lại có điểm app thuộc nhóm thấp nhất.
5. **SWOT cho MAS và từng đối thủ chính.** Mỗi ô có ít nhất một bằng chứng có nguồn. Cơ hội và thách thức phải gắn với dữ kiện thị trường: thông tư mới, KRX, nâng hạng, hành vi đối thủ.
6. **Gap và cơ hội.** Với mỗi gap, ghi:
   - đối thủ nào đang làm tốt;
   - MAS thiếu gì;
   - tác động (thị phần, doanh thu, giữ khách);
   - độ khó;
   - thời gian.

   Xếp vào hai nhóm: **làm ngay** (≤ 1 quý, ít phụ thuộc IT lõi) và **đầu tư dài hạn**.
7. **Khuyến nghị.** Mỗi khuyến nghị gồm một câu kết luận, bằng chứng, việc cụ thể, người hoặc bộ phận làm, và chỉ số đo.
   Khuyến nghị do Claude đề xuất phải ghi chữ "đề xuất" và để người dùng duyệt.
8. **Đưa sang deck.** Các trang tương ứng là `KhuyenNghi` (01.4), `KhoangTrong` (11.4 SWOT và Gap) và `KeHoach` (11.5). Scorecard nên dựng thành trang bảng bằng `table.py` hoặc thanh ngang bằng `viz.py` của `mas-ci-dung-deck`, với hàng Mirae Asset làm hàng nhấn, và một dòng riêng cho tỷ lệ phủ dữ liệu.

## Giới hạn cần nói rõ với người dùng

- Điểm là đánh giá có bằng chứng, không phải đo lường khách quan. Ghi phương pháp ở phụ lục.
- Nếu tỷ lệ phủ dữ liệu của một công ty dưới 70% thì không xếp hạng công ty đó cạnh các công ty còn lại. Hiển thị riêng kèm ghi chú.
- Điểm CX và Digital phụ thuộc vào việc đã mở và thử app thật hay chưa. Ghi rõ là đã thử hay chỉ tra cứu.
