---
name: mas-ci-thu-thap
description: "Thu thập số liệu đối thủ CTCK: thị phần, phí, margin, tính năng app, marketing, đối tác; hồ sơ 8 mục, gắn nguồn và trạng thái xác minh."
---

# Thu thập dữ liệu đối thủ CI

Trước khi bắt đầu, đọc phạm vi, bốn trạng thái dữ liệu và thứ hạng nguồn ở `mas-ci-doi-thu/references/khung-nghien-cuu.md`.

Các file tham chiếu:
- `references/checklist-A-J.md`: mười nhóm trường dữ liệu phải điền cho từng công ty, kèm nơi tìm.
- `references/mau-ho-so-8-muc.md`: mẫu hồ sơ một công ty và mẫu file ghi chú.
- `references/nguon-thuong-dung.md`: địa chỉ nguồn hay dùng, mẹo lấy số và những bẫy đã gặp.

## Cách làm

1. **Xác định khối việc.**
   - Một công ty: điền hồ sơ 8 mục.
   - Một chủ đề cho cả tập (ví dụ phí phái sinh): điền một hàng cho mỗi công ty, theo thứ tự cố định, Mirae Asset ở cuối.
   - Toàn đợt: chia theo nhóm checklist, giao song song cho subagent hoặc skill `deep-research`.
     Mỗi subagent nhận phạm vi, danh sách công ty, quy tắc trạng thái dữ liệu, thứ hạng nguồn và đường dẫn file ghi chú.
2. **Ưu tiên nguồn hạng A**: PDF HOSE/HNX, BCTC kiểm toán, VSDC, UBCKNN. Sau đó đến website, app và thông cáo của công ty, rồi mới tới báo chí.
   Trang tổng hợp, bảng xếp hạng và blog so sánh không dùng cho số liệu.
3. **Ghi đủ bốn thông tin cho mỗi số**:
   - giá trị và đơn vị;
   - kỳ (quý, năm hay lũy kế);
   - nguồn (tên tài liệu hoặc URL, ngày đọc);
   - trạng thái.
   Ước tính thì ghi rõ phép tính.
4. **Khi bị chặn**: trang phí chặn bot, mạng xã hội chặn thu thập, app phải đăng nhập.
   - Mở bằng trình duyệt tích hợp (`mcp__Claude_Browser__*`) để đọc như người thật.
   - Nếu vẫn không được, ghi "Chưa xác minh" và đưa vào danh sách nhờ người dùng: chụp màn hình app, lấy biểu phí qua nghiệp vụ.
   - Không đăng nhập vào tài khoản của ai. Không vượt captcha.
5. **Đối chiếu chéo**:
   - Số quan trọng (thị phần, LNTT, dư nợ margin, số tài khoản) cần hai nguồn. Mâu thuẫn thì ghi cả hai, chọn nguồn hạng cao hơn.
   - Kiểm tra quý với lũy kế, HOSE với toàn thị trường, và đúng pháp nhân Mirae Asset.
6. **Lưu kết quả**:
   - Ghi chú nằm ở `docs/research_notes/<tên đợt>/<chủ đề>.md`.
   - Bảng sẵn sàng dựng trang lưu dạng JSON theo định dạng ở `mas-ci-dung-deck/references/dinh-dang-json.md`. Hàng thiếu thì vẫn giữ, với ô ghi "Chưa xác minh".
7. **Báo lại**: số ô đã xác minh trên tổng số ô, danh sách ô cần người dùng hỗ trợ, các mâu thuẫn chưa giải.

## Tài liệu đã có, đọc trước để không làm lại

- `docs/reports/Cạnh tranh CTCK Việt Nam 2026.md` và thư mục `docs/research_notes/Cạnh tranh CTCK Việt Nam 2026/`:
  - `chi-so-tai-chinh.md`
  - `mang-luoi-va-marketing.md`
  - `mirae-asset-chuyen-sau.md`
  - `phi-giao-dich-va-margin.md`
- Các JSON trong `docs/mirae-asset/ci-deck/tools/` (`ch04.json`, `ch05.json`, `ch06.json`, `ch07.json`, `vz*.json`…). Đây là số đã dựng vào deck Q3/2026. Dùng làm nền và chỉ cập nhật phần thay đổi.
- Skill `mas-tai-lieu`, `references/data-canon.md`: số chuẩn của MAS.
