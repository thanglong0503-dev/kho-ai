# Khung deck theo loại kế hoạch

Chung cho mọi loại kế hoạch:
- Thứ tự trang: Bìa (nền cam, chữ đen, vòng tròn đồng tâm, logo navy) → Mục lục → **2 trang tóm tắt theo quý** → nội dung → nguồn lực → Đề xuất phê duyệt → Cảm ơn.
- Không làm trang "ba nội dung trình phê duyệt" riêng ở đầu deck. Quyết định nằm ở trang Đề xuất cuối deck; bìa ghi "Đề xuất phê duyệt ở trang NN".
- Đọc liền các tiêu đề phải thành một câu chuyện: vấn đề → mục tiêu → cách làm theo quý → nguồn lực → quyết định.

## Hai trang tóm tắt theo quý (mọi loại kế hoạch)
1. **Trang Bốn quý.** Bốn cột Q1–Q4, Q4 là cột duy nhất màu cam. Mỗi cột có:
   - chủ đề quý;
   - "Ra mắt cho khách" (hoặc "Đầu ra");
   - "Nền tảng và vận hành"; riêng Q4 thay bằng "Chỉ tiêu cuối năm";
   - ô "Mốc cuối quý" ghi bằng số.
2. **Ma trận hạng mục × quý.** Các cột: Nhóm · Hạng mục · Q1 · Q2 · Q3 · Q4 · Trang.
   - Chữ đậm navy: ra mắt cho khách. Chữ thường: mốc nội bộ. Ô trống: quý đó không có mốc mới.
   - Xếp nhóm theo thứ tự: sản phẩm → nền tảng → kênh → nghiên cứu.

Dựng hai trang này bằng các hàm trong `scripts/pptx_kit.py`.

## A. Kế hoạch kinh doanh năm (mẫu 41 trang, Kinh doanh số 2027)
| Mục | Trang | Nội dung |
|---|---|---|
| — | 01 | Bìa: "Trình Tổng Giám đốc · Tháng MM.YYYY", "Kế hoạch YYYY" |
| — | 02 | Mục lục: phần, nội dung, thanh vị trí trong N trang, khoảng trang. Thanh vị trí đặt tại (trang đầu − 1) × 3,44/N |
| 01 | 03–04 | Bốn quý · Ma trận 13 hạng mục × quý |
| 02 | 05–10 | Thị trường: chỉ số kênh, chi tiết tháng, thông điệp đối thủ, ma trận sản phẩm, kênh đối tác |
| 03 | 11–16 | Kết luận → Mục tiêu và biên an toàn → Bộ chỉ tiêu → Lộ trình (mốc kiểm soát cuối mỗi quý) → Timeline tháng → Roadmap 12 tháng |
| 04 | 17–30 | Sản phẩm và nền tảng: phí → định vị → cơ chế → business case → hòa vốn → dự phòng → ePortfolio → MASA → bối cảnh AI → MCP → CRM → Automation → nghiên cứu |
| 05 | 31–37 | Kênh đối tác và mở rộng: Open API → chia sẻ đối tác → Partnership → Web → MASA 2.0 → sản phẩm tài sản mới → kênh nội dung |
| 06 | 38–40 | Vận hành và năng suất → Nhân sự và chi phí → Đề xuất phê duyệt |
| — | 41 | Cảm ơn; ngày trình khớp với bìa |

Lưu ý riêng cho kế hoạch kinh doanh:
- Business case phải có ngưỡng hòa vốn và phương án dự phòng.
- Mục tiêu phải có phần "căn cứ đặt mục tiêu" (thị phần, tiền lệ).

## B. Kế hoạch Social Media / nội dung
| Mục | Nội dung |
|---|---|
| 01 | Bốn quý · Ma trận kênh/series × quý (sản lượng, mốc ra mắt) |
| 02 | Hiện trạng: số liệu từng kênh, đối thủ, khoảng trống nội dung |
| 03 | Mục tiêu và KPI: lượt xem, người theo dõi, lead, tài khoản mở từ kênh; mốc từng quý |
| 04 | Content pillars; line name `MAPS – <Tên>`; mỗi kênh một động từ vai trò |
| 05 | Quy trình sản xuất: các bước, vai trò, **điểm người duyệt trước khi đăng**, Compliance |
| 06 | Lịch theo tháng / Gantt; nguồn lực, công cụ, chi phí → Đề xuất |

Lưu ý riêng cho kế hoạch Social:
- Sản lượng ghi "giả định để lập kế hoạch".
- Tên kênh mới chỉ là đề xuất, chờ Marketing/Brand duyệt.
- Nội dung về thị trường không cam kết lợi nhuận, không hô mua/bán.
- Video có nhãn AI và disclaimer.
- Mẫu nội dung và layout gốc nằm ở skill `mas-action-plan-deck`.

## C. Kế hoạch nhân sự theo JD
| Mục | Nội dung |
|---|---|
| 01 | Bốn quý (tuyển, nhận việc, mốc KPI) · Ma trận vị trí × quý |
| 02 | Tải việc: man-day từng nhóm so với giờ chuẩn (176 giờ/tháng/người); tải % hiện tại → sau cải tiến |
| 03 | Cơ cấu nhóm: hiện tại → mục tiêu, báo cáo cho ai |
| 04 | Từng vị trí: mục tiêu, đầu việc, KPI, mốc theo quý, **trích JD nguyên văn** |
| 05 | Lộ trình tuyển theo quý; chi phí lương ước tính (khoảng, có thời điểm) → Đề xuất |

Lưu ý riêng cho kế hoạch nhân sự:
- Không sửa JD.
- Tổng man-day phải cộng đúng.
- Tải trên 100% là căn cứ để đề xuất tuyển.
- Vị trí chưa chốt thời điểm tuyển ghi `[cần chốt]`.
- Bảng Excel JD/KPI chuyển cho agent `maps-bang-ke-hoach` dựng.

## Quy tắc mạch
- Tiêu đề là câu kết luận có số, ≤ 80 ký tự.
- Mỗi hạng mục ghi theo dạng "mốc — kết quả đo được — trang chi tiết".
- Đề xuất có rủi ro thì kèm phương án dự phòng.
- Trang chi phí: mỗi khoản có ước tính và thời điểm; thời điểm phải sau ngày trình.
