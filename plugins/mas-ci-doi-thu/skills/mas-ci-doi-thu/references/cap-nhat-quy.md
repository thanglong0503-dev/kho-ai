# Cập nhật CI theo quý và kiểm tra trước khi giao

## Lịch kích hoạt

- HOSE công bố thị phần quý khoảng **ngày 5–10 tháng đầu quý sau**. Đây là mốc bắt đầu cập nhật.
- BCTC quý của CTCK niêm yết ra **trước ngày 20 tháng đầu quý sau**. Công ty chưa niêm yết công bố muộn hơn.
- Trang `TheoDoi.dc.html` (Change Log, chương 12) ghi các sự kiện cần theo dõi giữa các quý.

## Các bước cập nhật

1. **Sao project cũ sang thư mục đợt mới**, ví dụ `ci-deck-Q4-2026/project/`. Không sửa thẳng bản cũ.
2. **Thị phần**:
   - tải PDF HOSE và HNX của quý mới;
   - cập nhật bảng Top 10 và chuỗi quý;
   - đổi thứ hạng ở mọi trang có nhắc thứ hạng (Tóm tắt, Thị phần, hồ sơ từng công ty, phái sinh).
3. **Tài chính**: thay số quý mới cho doanh thu, LNTT, dư nợ margin, cơ cấu doanh thu. Ghi kỳ của từng số.
4. **Sản phẩm, phí, tính năng**:
   - đọc lại biểu phí và chương trình khuyến mại;
   - ghi changelog app (App Store, Google Play);
   - ghi thông cáo ra mắt sản phẩm.
   - Chỉ đổi ô có thay đổi. Mỗi ô đổi ghi ngày thu thập.
5. **Tiêu đề kết luận**: viết lại tiêu đề nào không còn đúng, nhất là các trang có xếp hạng hoặc xu hướng.
6. **Tạo file sửa**: mỗi thay đổi nhỏ là một dòng `{"file","find","replace"}` trong `fix/fNN.json`, rồi chạy `applyfix.py`. Trang bảng hoặc biểu đồ thì sửa JSON nguồn rồi chạy lại `table.py` hoặc `viz.py`.
7. **Change log**: thêm các sự kiện của quý vào `TheoDoi.dc.html`.
8. **Đổi tên file PDF theo quý**, ví dụ `Competitive-Intelligence-MAS-Q4-2026.pdf`.

## Danh sách kiểm tra trước khi giao

**Số liệu:**
- [ ] Mỗi con số có kỳ (Q3/2026, 9T/2026, năm 2025…) và nguồn ở dòng NGUỒN cuối trang.
- [ ] Không lẫn quý với lũy kế; không lẫn thị phần HOSE với toàn thị trường.
- [ ] Số MAS khớp `data-canon.md` (skill `skill-mas-tai-lieu`) và đúng pháp nhân.
- [ ] Cùng một số xuất hiện ở nhiều trang thì phải giống nhau. Grep số đó trên toàn bộ `project/`.
- [ ] Ô thiếu nguồn ghi "Chưa xác minh", không để trống và không ghi "không có".
- [ ] Ước tính có chữ "ước tính" và phép tính nằm trong ghi chú hoặc phụ lục.

**Trình bày:**
- [ ] Tiêu đề mỗi trang là một kết luận.
- [ ] Hàng hoặc cột Mirae Asset là chỗ duy nhất màu cam đậm; mỗi bảng chỉ có một hàng nhấn.
- [ ] `audit.py` không còn lỗi CLIP, OUTSIDE hay chữ đè chữ.
- [ ] `topdf.py` không cảnh báo trang nào in ra quá một trang.
- [ ] Đã xem ảnh từng trang mới hoặc đã sửa: chữ tràn, gãy dòng, số tách khỏi đơn vị.

**Giao:**
- [ ] Báo người dùng: số trang, đường dẫn PDF, danh sách ô còn chưa xác minh, các điểm là đề xuất hoặc ước tính của Claude.
- [ ] Không tự gửi ra ngoài.
