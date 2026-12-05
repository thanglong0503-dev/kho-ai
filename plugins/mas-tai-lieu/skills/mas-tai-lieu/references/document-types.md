# Khung nội dung theo loại tài liệu

Mọi loại đều theo nguyên tắc: kết luận trước → bằng chứng → MAS làm gì khác → kế hoạch → con số → quyết định. Mỗi trang một thông điệp, h2 là câu khẳng định.

## Kế hoạch kinh doanh / đề xuất trình Ban điều hành

Mẫu đã duyệt: "Kế hoạch tăng trưởng người dùng qua MAS Open API" (24 trang, `docs/mirae-asset/kds-openapi-canvas/`).

1. **Bìa** — tên kế hoạch, 1 câu giai đoạn, 3 số đích (số đối tác/khách, tài sản, doanh thu).
2. **Mục 01 · Vị thế và bằng chứng thị trường**
   - Vị thế hiện tại của MAS so với đối thủ (ma trận hoặc bảng) + đề xuất một câu + 3 thẻ số thị trường.
   - Bằng chứng: đối thủ đã làm gì thật (bản đồ hành trình + ảnh chụp từng bước, 2 bước/trang).
   - Bài học cho MAS: bảng "Đối thủ đang làm · MAS kế thừa (trang N) · MAS làm khác", hộp "Chuẩn MAS phải đạt", hộp tối "Rủi ro cần xử lý trước ngày …".
3. **Mục 02 · Lộ trình** — các giai đoạn, mốc, điều kiện chuyển giai đoạn (check-list), câu "thiếu điều kiện nào thì lùi".
4. **Mục 03 · Giai đoạn chuẩn bị** — bảng việc theo tháng × hạng mục + cột "KẾT QUẢ ngày …"; mỗi hạng mục/sản phẩm một trang (hành trình khách, phí, so với đối thủ, pháp lý).
5. **Mục 04 · Giai đoạn triển khai** — bảng quý × (API, đối tác, sản phẩm, lũy kế) + tiêu chí chọn đối tác.
6. **Mục 05 · Kết quả, ngân sách, đề xuất** — bảng mức sàn/mục tiêu + biểu đồ + giả định (hộp tối); ngân sách + 3 thẻ số; timeline quyết định theo hạn.
7. **Trang kết** — 3 mốc/quyết định chính.

Khi người dùng dời mốc thời gian: dời toàn bộ chuỗi phụ thuộc (tháng trong bảng, ngày kiểm tra, ngày chi trả, hạn rủi ro, hạn quyết định, lộ trình con), giữ thời lượng giai đoạn, và liệt kê những mốc Claude tự suy ra để người dùng duyệt.

## Báo cáo cạnh tranh / nghiên cứu thị trường

Mẫu: báo cáo CI (`docs/mirae-asset/ci-deck/project/`, artifact trong memory `ci-report-mas`).

1. Bìa (3 số gây chú ý về vị thế MAS).
2. Bìa chương 01 "Báo cáo điều hành" → Executive summary.
3. Toàn cảnh thị trường (thị phần theo quý, xu hướng ngành).
4. Hồ sơ đối thủ: mỗi CTCK một trang cùng một bộ tiêu chuẩn (chỉ tiêu đặt cạnh Mirae Asset, cơ chế cạnh tranh, đối chiếu với MAS, nguồn).
5. Các chủ đề ngang: phí, sản phẩm, công nghệ/AI, Open API, đối tác và hệ sinh thái, pháp lý.
6. Khoảng trống và khuyến nghị cho MAS; kế hoạch theo dõi.
Mỗi trang có nguồn và ngày rà soát ở chân trang. Hồ sơ đối thủ dùng cùng một khung để so được với nhau.

## Báo cáo định kỳ (tuần/tháng/quý, báo cáo điều hành)

1. Bìa hoặc tiêu đề kỳ báo cáo.
2. Tóm tắt: 3–5 con số chính so với kỳ trước/mục tiêu (thẻ số, mũi tên tăng giảm bằng chữ "tăng/giảm x%", không dùng màu xanh đỏ).
3. Từng mảng: số liệu → nguyên nhân → việc kỳ tới.
4. Rủi ro/vấn đề cần hỗ trợ (hộp tối).
5. Việc kỳ tới và người phụ trách (bảng).

## Khảo sát khách hàng

1. Mục tiêu khảo sát và câu hỏi cần trả lời cho quyết định nào.
2. Phương pháp: đối tượng, kênh, cỡ mẫu, thời gian, sai số; nêu giới hạn.
3. Phát hiện chính (3–5), mỗi phát hiện một trang: câu khẳng định + biểu đồ + trích dẫn khách (in nghiêng, ẩn danh).
4. Phân nhóm khách (nếu có): bảng so sánh.
5. Hàm ý cho MAS (thẻ cam) và đề xuất hành động.
6. Phụ lục: bảng câu hỏi, cơ cấu mẫu.
Bảng câu hỏi khảo sát (nếu cần soạn): ngắn, một ý một câu, thang 1–5 thống nhất, có câu sàng lọc, không hỏi thông tin nhạy cảm không cần thiết; dữ liệu cá nhân xử lý theo Nghị định 13/2023.

## Email gửi cấp trên kèm tài liệu

Ngắn để người nhận tự xem tài liệu. Mẫu đã dùng:

```
Tiêu đề: <Tên tài liệu> (<kỳ/giai đoạn>)

Kính gửi chị <Tên>,

Em xin gửi chị <tài liệu> của Phòng Kinh doanh số để chị xem:
<link>

Ý chính:
- Vì sao: …
- Bằng chứng: … (trang …)
- Lộ trình: …
- Mục tiêu: …
- Cần quyết định: … (trang …)

Nếu chị cần em trình bày thêm phần nào, chị cho em biết ạ.

Trân trọng,

[Tên]
Phòng Kinh doanh số
```
Nhắc người dùng: link artifact đang riêng tư, phải Share trước khi gửi; kiểm tra hạn quyết định trong email còn kịp không.
