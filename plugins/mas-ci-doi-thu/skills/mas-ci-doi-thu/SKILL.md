---
name: mas-ci-doi-thu
description: "Điều phối khảo sát đối thủ (CI) cho MAS: chốt phạm vi, bảng 50 câu hỏi, thu thập, chấm điểm, dựng deck CI và cập nhật theo quý."
---

# Khảo sát đối thủ CI cho MAS: điều phối

Bộ skill này tái hiện quy trình đã làm ra báo cáo **Competitive Intelligence MAS Q3/2026** (73 trang; file gốc `docs/mirae-asset/ci-deck/Competitive-Intelligence-MAS-Q3-2026.pdf` nếu máy có). Skill này giữ phạm vi, nguyên tắc dữ liệu và thứ tự các bước. Phần việc chi tiết nằm ở ba skill con:

| Bước | Skill | Đầu ra |
|---|---|---|
| Thu thập, hồ sơ từng công ty | `mas-ci-thu-thap` | `docs/research_notes/<tên đợt>/*.md` và các bảng JSON |
| Chấm điểm, SWOT, gap, cơ hội | `mas-ci-cham-diem` | `scorecard.csv`, kết quả chấm, trang SWOT/Gap |
| Dựng deck, soát, xuất PDF | `mas-ci-dung-deck` | thư mục `project/` gồm `.dc.html`, file PDF |

Đọc thêm khi cần:
- `references/khung-nghien-cuu.md`: phạm vi, tập đối thủ, 4 trạng thái dữ liệu, thứ hạng nguồn, cấu trúc 10 phần, lộ trình Phase 0–4, sổ rủi ro dữ liệu. **Đọc file này trước khi bắt đầu bất kỳ đợt nào.**
- `references/bang-cau-hoi.md`: 50 câu hỏi khai thác (nhóm A–G). Gửi cho người dùng điền khi bắt đầu một đợt mới.
- `references/cap-nhat-quy.md`: quy trình cập nhật theo quý và danh sách kiểm tra trước khi giao.

## Quy trình

**1. Xác định loại việc.**
- *Đợt mới hoặc làm lại toàn bộ*: chạy đủ Phase 0–4.
- *Cập nhật quý*: theo `references/cap-nhat-quy.md`, chỉ thay số và các trang có thay đổi.
- *Câu hỏi lẻ* (ví dụ "TCBS đang làm gì với margin?"): dùng thẳng `mas-ci-thu-thap` cho một công ty hoặc một chủ đề, trả lời có nguồn, không dựng deck.

**2. Phase 0: chốt phạm vi.**
- Gửi `references/bang-cau-hoi.md` cho người dùng điền. Câu nào họ ghi `KHÔNG BIẾT` thì đưa vào danh sách cần nghiên cứu.
- Trước khi thu thập, chốt các điểm sau:
  - tập đối thủ (Top 10 + DNSE, có mở rộng Top 20 không);
  - kỳ số liệu gần nhất HOSE đã công bố;
  - có số liệu nội bộ MAS không;
  - trọng số scorecard.
- Đổi trọng số sau khi đã chấm thì phải chấm lại toàn bộ.

**3. Phase 1–2: thu thập.**
- Chuyển sang `mas-ci-thu-thap`. Điền từng công ty theo mẫu 8 mục và checklist A–J.
- Với khối lượng lớn (11–20 công ty × 10 nhóm), dùng skill `deep-research` hoặc chia subagent theo nhóm nội dung (thị phần, phí/margin, tài chính, app/tính năng, marketing, đối tác, pháp lý).
- Mọi ghi chú lưu trong `docs/research_notes/`.

**4. Phase 3: đánh giá.** Chuyển sang `mas-ci-cham-diem`: chấm scorecard, SWOT có bằng chứng, gap với MAS, bản đồ cơ hội, khuyến nghị tách "làm ngay" và "đầu tư dài hạn".

**5. Phase 4: dựng deck.**
- Chuyển sang `mas-ci-dung-deck`: dựng trang theo cấu trúc chương, chạy `audit.py`, xuất PDF bằng `topdf.py`, rồi xem lại từng trang mới hoặc đã sửa.
- Nhận diện và token màu lấy từ skill `mas-tai-lieu` (`references/design-system.md`).
- Số liệu chuẩn của MAS lấy từ `data-canon.md` trong cùng skill đó.

**6. Báo lại ngắn.** Nêu:
- đã làm gì và file nằm ở đâu;
- ô nào còn "Chưa xác minh";
- mâu thuẫn số liệu nào chưa xử lý;
- những chỗ là ước tính hoặc đề xuất của Claude, cần người dùng duyệt.

## Nguyên tắc không được phá

- **Chỉ thị trường Việt Nam.** Ngân hàng và fintech chỉ xuất hiện với vai trò đối tác.
- **MAS có mặt trong mọi bảng**, kể cả khi ngoài Top 10. Cột hoặc hàng Mirae Asset là chỗ duy nhất tô cam đậm.
- **Bốn trạng thái dữ liệu:** Xác minh, Tham khảo, Ước tính, Chưa xác minh.
  - Không có nguồn thì ghi "Chưa xác minh", không được hiểu là "không có".
  - Ước tính phải ghi rõ phép tính.
- **Nguồn hạng A thắng nguồn hạng thấp hơn.** Hai nguồn mâu thuẫn thì ghi lại mâu thuẫn. Nguồn hạng D (trang tổng hợp, bảng xếp hạng app, blog so sánh) không bao giờ dùng cho số liệu.
- **Tách quý, năm, lũy kế.** HOSE công bố bảng quý và bảng lũy kế trong cùng một văn bản, và báo chí hay nhầm hai bảng này.
- **Bốn pháp nhân mang tên "Mirae Asset"** (CTCK, Công ty Tài chính, Mirae Asset Securities Hàn Quốc, CTCP Mirae mã KMR). Mọi số liệu MAS phải truy về tài liệu ghi đúng tên pháp nhân.
- **Tiêu đề trang là kết luận**, không phải tên chủ đề. Ví dụ: "VPS và DNSE chiếm 60,40% phái sinh, MAS hạng 9", không viết "Thị phần phái sinh".
- **Không động vào `docs/mirae-asset/ci-deck/project/`** khi người dùng chưa yêu cầu sửa bản đó, vì phiên khác có thể đang sửa. Đợt mới thì dựng ở thư mục mới, ví dụ `ci-deck-Q4-2026/project/`.
- **Không tự gửi, đăng hay chia sẻ báo cáo ra ngoài.** Giao file cho người dùng tự gửi.
