---
name: mas-action-plan-deck
description: "Biến một chủ đề được giao (kể cả còn mơ hồ) thành đề án Plan & Action trình lãnh đạo Mirae Asset, xuất PDF trình chiếu ngang 16:9 đúng mẫu MAPS, từ câu hỏi khai thác đến bản FINAL."
---

# MAS Action Plan Deck: từ chủ đề đến PDF trình lãnh đạo

Skill này đưa người dùng đi từ **một chủ đề còn trống** đến **file PDF FINAL** gửi Ban lãnh đạo. Bản PDF có giao diện giống hệt mẫu `MAPS - Social Media Content Action Plan.pdf`:
- khổ ngang, thanh cam trên đầu trang, chip số mục, tiêu đề đen đậm;
- thẻ xám, khối cam và đen;
- footer `TÊN CHƯƠNG TRÌNH · ĐƠN VỊ` và số trang `NN / N`.

Viết bằng tiếng Việt có dấu. Giọng văn trình lãnh đạo: ngắn, rõ, có căn cứ.

## Bộ file
| File | Dùng để |
|---|---|
| `references/discovery.md` | Giai đoạn 1: tự tìm hiểu, đề xuất các hướng tiếp cận, **bộ 18 câu hỏi theo 5 nhóm** kèm đáp án mặc định |
| `references/plan-action-template.md` | Giai đoạn 2: khuôn nội dung Plan & Action, ánh xạ 1–1 với 10 trang của mẫu |
| `references/layouts.md` | Danh mục 10 mẫu trang (L01–L10): khi nào dùng, giới hạn số chữ |
| `references/brand-guide.md` | Màu, font, line name `MAPS – …`, footer, giọng văn, những điều không được làm |
| `assets/deck.css` và `assets/logo-mirae-asset*.svg` | Hệ thống giao diện và logo vector gốc (không vẽ lại logo) |
| `examples/maps-social-media.html` / `.pdf` | Bản dựng lại đủ 10 trang của mẫu. Đây là nguồn để chép bố cục |
| `scripts/render.py` | Xuất HTML ra PDF và ảnh PNG từng trang, có kiểm tra tràn khung |

## Thư mục dự án
Mỗi đề án dùng một thư mục `dau-ra/<YYYY-MM-DD>_<chu-de-khong-dau>/` trong thư mục đang làm việc (hoặc nơi người dùng chỉ định):
```
01-kham-pha.md        # đề bài, các nguồn đã tra, các hướng tiếp cận, câu hỏi và câu trả lời
02-plan-action.md     # toàn bộ nội dung chữ: bản đã khóa trước khi dàn trang
03-storyboard.md      # bảng trang ↔ mẫu trang (layout)
deck.html             # bản dàn trang
MAS_<Chu_de>_v1.pdf   # các bản nháp v1, v2…
MAS_<Chu_de>_FINAL.pdf
deck_preview/         # ảnh từng trang để soát lỗi
```
Nếu người dùng quay lại giữa chừng, đọc các file này để làm tiếp, không bắt đầu lại từ đầu.

## Quy trình 5 giai đoạn và 4 điểm dừng

Xác định điểm bắt đầu theo đầu vào người dùng đưa:

| Đầu vào | Bắt đầu từ |
|---|---|
| Chỉ có chủ đề, hoặc "chưa biết làm gì" | Giai đoạn 1 |
| Đã có ý tưởng hoặc ghi chú khá đủ | Giai đoạn 2, chỉ hỏi những câu còn thiếu |
| Đã có nội dung chốt hoặc file Word đã sửa | Giai đoạn 3 |
| Chỉ cần sửa deck | Giai đoạn 4 |

Luôn nói cho người dùng biết đang ở giai đoạn nào và bước tiếp theo là gì.

### Giai đoạn 1: Khám phá ý tưởng và đặt câu hỏi
Làm theo `references/discovery.md`:
1. Tự tìm hiểu trước: tài liệu đầu vào, xu hướng ngành, đối thủ, tài sản sẵn có của MAS. Ghi lại nguồn.
2. Đề xuất 2–3 hướng tiếp cận kèm hướng nên chọn.
3. Hỏi **một vòng** 8–12 câu, mỗi câu có phương án gợi ý và đáp án mặc định.
4. Ghi kết quả vào `01-kham-pha.md`.

**⏸ Điểm dừng 1:** người dùng chọn hướng và trả lời câu hỏi, hoặc nói "dùng mặc định".

### Giai đoạn 2: Viết bản Plan & Action
1. Viết `02-plan-action.md` theo `references/plan-action-template.md`. Mỗi trang là một mục, mỗi ô là một trường, giữ đúng giới hạn số chữ.
2. Phần **Plan** (trang 01–04) trả lời: tại sao làm, cho ai, làm gì. Phần **Action** (trang 05–10) trả lời: làm thế nào, ai làm, khi nào, đo bằng gì, cần duyệt gì.
3. Đánh dấu `(giả định)`, `[Cần chốt: …]` và `(nguồn: …)` ở đúng chỗ.
4. Gửi người dùng: **10 tiêu đề trang đọc liền thành một câu chuyện**, đường dẫn file, danh sách những việc cần chốt.

**⏸ Điểm dừng 2: khóa nội dung.** Sửa theo góp ý cho tới khi người dùng nói "chốt nội dung". Không dàn trang khi nội dung chưa khóa, vì sửa chữ sau khi đã dàn trang tốn công gấp nhiều lần.

### Giai đoạn 3: Lên bố cục (storyboard)
1. Lập `03-storyboard.md` theo dạng `Trang | Chip mục | Tiêu đề | Mẫu trang L01–L10 | Ghi chú trực quan`. Chọn mẫu trang theo **hình dạng dữ liệu** (xem `layouts.md`):
   - 4 ý ngang hàng → L02
   - n đối tượng → L03 hoặc L04
   - các bước tuần tự kèm vai trò → L05
   - được làm / phải duyệt → L06
   - 1 → nhiều, kèm số liệu → L07
   - các tầng riêng / chung / công cụ → L08
   - các giai đoạn kèm KPI → L09
   - danh sách quyết định → L10
2. Kiểm tra số chữ của từng trường so với giới hạn. Trường nào vượt thì rút gọn câu, hoặc tách thành hai trang.
3. Chốt footer và line name. Tên mới đặt phải ghi "đề xuất – cần Marketing/Brand duyệt".

**⏸ Điểm dừng 3 (nhẹ):** cho người dùng xem bảng storyboard. Với deck 10 trang theo mạch chuẩn, nếu người dùng đã bảo "làm luôn" thì được bỏ qua bước chờ.

### Giai đoạn 4: Ráp deck và xuất bản nháp
1. Chép `examples/maps-social-media.html` thành `deck.html`. Giữ các trang và phần CSS của những mẫu trang được dùng, xóa trang thừa, giữ khối `<svg>` chứa icon.
2. Chép **nguyên văn** chữ từ `02-plan-action.md` vào từng ô. Không tự viết lại nội dung đã khóa. Nếu buộc phải rút gọn thì báo cho người dùng.
3. Cập nhật chip `<b>NN</b>`, footer, số trang `NN / N`, line name.
   - Thêm hoặc bớt cột bằng cách đổi `grid-template-columns`.
   - Không thêm màu, font hay gradient mới.
   - Icon dùng `<use href="#i-…">`.
4. Xuất bản nháp:
   ```bash
   python ~/.claude/skills/mas-action-plan-deck/scripts/render.py "<thư mục>/deck.html" --out "<thư mục>/MAS_<Chu_de>_v1.pdf"
   ```
   **Xem ảnh từng trang** trong `deck_preview/` để soát:
   - tiêu đề phải nằm trên 1 dòng;
   - không tràn chữ, không chồng lấn, không cắt dấu tiếng Việt;
   - không có khoảng trống thừa quá 1/4 trang;
   - chip và số trang đúng.

   Sửa rồi xuất lại cho tới khi sạch.
5. Gửi bản nháp cho người dùng (dùng SendUserFile nếu có).

**⏸ Điểm dừng 4:** người dùng duyệt bản nháp. Mỗi vòng sửa xuất thành v2, v3… Nếu có sửa chữ thì cập nhật cả `02-plan-action.md` để hai bản luôn khớp nhau.

### Giai đoạn 5: Hoàn thiện bản FINAL trình lãnh đạo
1. Chạy **checklist trình lãnh đạo** ở cuối file này.
2. Mọi mục `[Cần chốt]` còn lại phải được người dùng xác nhận là **giữ nguyên để lãnh đạo quyết** hoặc đã được điền.
3. Xuất `MAS_<Chu_de>_FINAL.pdf`.
4. Soạn kèm **đoạn tóm tắt trình duyệt** (3–5 câu: bối cảnh, đề xuất, điều cần lãnh đạo chốt), để người dùng dán vào email hoặc tờ trình. Chỉ soạn bản nháp: **không tự gửi email, không tự trình thay người dùng.**
5. Trả lời người dùng gồm: đường dẫn file FINAL, số trang, các giả định còn lại, nguồn tham khảo.

## Quy tắc trung thực và tuân thủ (bắt buộc)
- Không bịa số liệu, case study hay tên công cụ. Chỗ nào chưa có thì ghi `[Cần chốt …]`.
- Sản lượng, KPI hay chi phí tự tính phải ghi là giả định. Ví dụ ở mẫu: "90 video/tháng là giả định để lập kế hoạch, chưa phải cam kết sản lượng".
- Tên kênh, chương trình hay series mới chỉ là đề xuất cho tới khi Marketing/Brand duyệt.
- Nội dung về thị trường không được cam kết lợi nhuận, không được hô mua/bán, và phải nhắc Compliance duyệt.
- Mọi quy trình có AI hoặc tự động hóa phải có **điểm dừng để con người duyệt** trước khi xuất bản.
- Nếu skill `mas-de-xuat` đang có quyết định riêng (ví dụ không dùng tên nhân vật AI chưa chốt, cách diễn đạt mục tiêu kinh doanh), tuân theo các quyết định đó.

## Checklist trình lãnh đạo (trước khi xuất FINAL)
- [ ] 10 tiêu đề đọc liền thành câu chuyện: vấn đề → giải pháp → cách làm → lộ trình → điều cần duyệt
- [ ] Trang bìa đủ: logo, eyebrow, tiêu đề có hộp nhấn, 3 con số, pill phạm vi
- [ ] Mỗi trang nội dung đủ: thanh cam trên đầu, chip số mục, logo, tiêu đề, phụ đề, footer, `NN / N` đúng tổng số trang
- [ ] Màu chỉ lấy từ token; mỗi trang tối đa một khối cam lớn; line name `MAPS – Tên` nhất quán
- [ ] Mọi số liệu có nguồn hoặc được đánh dấu giả định; không còn `[Cần chốt]` nào ngoài ý muốn
- [ ] Có điểm dừng con người duyệt (nếu có AI hoặc tự động hóa); có nhắc Compliance (nếu nội dung liên quan thị trường)
- [ ] Trang cuối là Đề xuất phê duyệt, nêu rõ quyết định cần chốt và đầu mối phối hợp
- [ ] Không lỗi chính tả hay dấu; đã xem ảnh từng trang; tên file `MAS_<Chu_de>_FINAL.pdf`
