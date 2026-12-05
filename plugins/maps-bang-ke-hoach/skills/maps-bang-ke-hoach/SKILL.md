---
name: maps-bang-ke-hoach
description: "Trình bày bảng Excel JD, KPI, kế hoạch triển khai, man-day theo design system MAS, kèm bản canvas để trình và bước audit."
user-invocable: true
---

# Bảng kế hoạch theo design system MAPS

Quy trình này đúc kết từ lần làm bảng `JD_Digital_Platform_Operations_2027` (03/12/2026). Mỗi luật bên dưới đến từ một
lần người dùng sửa, nên làm đúng thứ tự và đừng bỏ bước.

## 0. Hỏi trước khi làm: người dùng muốn đổi lớp nào?

Có ba lớp, và người dùng thường chỉ muốn đổi một hoặc hai lớp:

| Lớp | Gồm | Mặc định |
|---|---|---|
| **Cấu trúc** | dòng, cột, ô gộp, độ rộng cột, thứ tự khối | **GIỮ NGUYÊN**, trừ khi người dùng nói rõ được đổi |
| **Giao diện** | màu, font, đường kẻ, chiều cao dòng, định dạng số, logo | đổi theo token bên dưới |
| **Nội dung** | câu chữ | chỉ đổi khi được yêu cầu; **mọi con số giữ nguyên** |

Câu như "chỉ thay nội dung thôi, cấu trúc design cũ giữ nguyên" nghĩa là: thay chữ vào đúng khung cũ, không thêm khối
mới (câu sứ mệnh, câu tóm tắt nhóm…), không đổi khổ.

## 1. Design system dùng ở đây là bộ Social, không phải bộ khác

Nguồn: `~/.claude/skills/mas-action-plan-deck/references/brand-guide.md` và `assets/deck.css` (mẫu "MAPS – Social Media
Content Action Plan"). **Không** dùng `channel/design-system-mas/tokens.json` (bộ của kênh video, chữ navy). **Không**
dùng design system mặc định của tổ chức trên claude.ai (bộ giao diện web trading). Lần đầu mình lấy nhầm bộ video và
người dùng phải sửa lại.

| Token | Mã | Dùng cho |
|---|---|---|
| Cam | `#F58220` | dải trên cùng 4–5px, khối Nhánh (khối cam lớn DUY NHẤT), số nhóm, số Tổng cộng |
| Cam đậm | `#CB6015` | chữ cam cỡ nhỏ trên nền trắng (nhãn "Mở rộng", tỷ trọng nhóm 1) |
| Đen | `#000000` | tiêu đề, chữ chính, tên cột, khối Tổng cộng |
| Navy | `#043B72` | chỉ trong logo; không dùng cho chữ |
| Chữ phụ | `#48535B` | mô tả, đơn vị, tần suất, mốc, ghi chú |
| Chữ mờ | `#A0A6A8` | hàng số cột (1)…(n) |
| Nền thẻ | `#ECEFF4` | dòng Đánh giá, thẻ tổng quan |
| Nền nhóm | `#F7F8FA` | cột Nhóm trách nhiệm |
| Viền | `#CDCECB` | kẻ giữa các việc cụ thể |
| Kẻ mảnh | `#E5E4E1` | kẻ giữa các dòng, chân trang |

Font **Noto Sans**. Riêng mũi tên → ← ↑ ↓ dùng **Arial** (bản Noto Sans tải từ đám mây của Office không có các ký tự này,
Excel sẽ lấy font khác và chữ bị lệch). Không gradient, không đổ bóng, không viền màu một cạnh, không kẻ dọc.

## 2. Excel: đổi giao diện bằng script

1. Copy file gốc vào thư mục nháp (scratchpad); không sửa file gốc.
2. Xem cấu trúc: chạy openpyxl in ra ô gộp, độ rộng cột, dòng nào là tiêu đề / hàng số cột / thân / đánh giá / tổng / ghi chú.
3. Viết `spec.json` theo mẫu `examples/jd-2027.spec.json`:
   - `first_col`/`last_col`, `band_row`, `title_cell`, `subtitle_cell`
   - `logo_text_cells`: các ô đang gõ chữ "MIRAE ASSET / Securities" (sẽ bị xóa); `logo`: ô neo ảnh logo
   - `colnum_row`, `header_row`, `align` (căn từng cột), `indent_cols`
   - `body`: `first`/`last`, cột `branch_col` (khối cam, chữ xoay dọc), `group_col`, `sub_col` (đầu nhóm và đầu việc tự
     nhận từ ô có chữ), `detail_col` (dạng "Nhãn: mô tả" → nhãn đậm đen, mô tả xám), `type_col`, `target_col`,
     `weight_col`, `ext_label`, `wrap_chars` (số ký tự để coi là xuống 2 dòng)
   - `eval_row`, `total_row`, `section_label_rows`, `split_rows`, `note_rows`, `row_heights`, `footer`
4. Chạy:
   ```
   python -I -X utf8 scripts/restyle_xlsx.py <spec.json> <goc.xlsx> <tam.xlsx> assets/logo-mirae-asset.png
   python -I -X utf8 scripts/ignore_errors.py <tam.xlsx> <ra.xlsx>
   ```
5. Kiểm tra cấu trúc không đổi: so giá trị từng ô (chỉ các ô logo được phép khác), ô gộp, độ rộng cột.
6. Xem bằng Excel thật: `powershell -File scripts/render_check.ps1 -Xlsx <ra.xlsx> -OutDir <nháp>`, rồi mở
   `preview-0.png` ra xem. Gửi ảnh và file cho người dùng.

### File KPI nhiều sheet (mẫu "Kế hoạch công việc và KPI" của Digital Business)

Mẫu này có 6 sheet: Kế hoạch · Mô tả công việc · Chỉ số đo lường · Lộ trình · Nhân sự & ngân sách · Nguồn tham khảo.
Dùng `scripts/restyle_kpi_workbook.py <vao.xlsx> <tam.xlsx> assets/logo-mirae-asset.png "<chân trang>"` rồi `ignore_errors.py`.
Script tự dò dòng tiêu đề / thân / tổng theo chữ, nên chạy được cho KPI của nhân sự khác cùng mẫu. Quy ước:
- Banner ảnh xanh cũ (chữ tiêu đề nằm trong ảnh) được bỏ, thay bằng gạch cam + tiêu đề chữ ở B1 + logo thật.
- Mô tả công việc: vị trí 1 khối cam, vị trí 2 khối navy. Lộ trình: Content cam · GEO navy · Research & QA cam nhạt ·
  Growth đen · Ops xám `#A0A6A8`; ô tháng trống nền `#F7F8FA`, ngăn nhau bằng kẻ trắng.
- Ô nhập/chốt sau (mẫu cũ tô vàng) → nền `#FFF4EA`; số sửa được (mẫu cũ chữ xanh dương) → chữ navy.
- Đường dẫn gõ dạng chữ được gắn hyperlink.
- `ignore_errors.py` và `render_check.ps1` xử lý mọi sheet (openpyxl làm mất thẻ ignoredErrors khi lưu).

## 3. Danh sách audit, làm trước khi gửi

- [ ] **Logo là ảnh thật** (`assets/logo-mirae-asset.png`, vẽ từ SVG của bộ deck). Không bao giờ gõ chữ thay logo.
- [ ] Mũi tên hiển thị đúng font (Arial), không bị lệch dòng.
- [ ] Không còn tam giác xanh ("số lưu dạng chữ"): `render_check.ps1` phải báo `con hien canh bao: 0`.
- [ ] Dòng có chữ xuống 2 dòng phải đủ cao (36pt). Ảnh xem trước không được có chữ bị cắt.
- [ ] Số dài trong cột Chỉ tiêu (ví dụ "664,6–693,5") không tràn ô: script đã bật tự thu nhỏ chữ.
- [ ] Chỉ có một khối cam lớn. Chữ cam cỡ nhỏ dùng cam đậm `#CB6015`.
- [ ] Tỷ trọng hiển thị dạng % nhưng ô vẫn là số hoặc công thức (`=SUM(...)` không bị đổi).
- [ ] File đang mở trong Excel thì không ghi đè được: lưu bản mới `_v2`, `_v3` và nói rõ với người dùng.
- [ ] Báo cho người dùng biết: máy dùng Office cũ có thể không có Noto Sans. Nếu gửi cho nhiều người, nên kèm bản PDF.

## 4. Viết lại nội dung theo cấp bậc thông tin

Đọc `references/quy-tac-cau-chu.md`. Tóm tắt:
- Bốn cấp: **Vị trí / kế hoạch → Nhóm trách nhiệm → Việc cụ thể → Đầu việc**.
- Đầu việc mở đầu bằng động từ ("Lọc danh sách tài khoản mới", "Kéo KH quay lại giao dịch"); mô tả viết thành câu trọn
  vẹn, có dấu chấm.
- Chỉ tiêu tách thành con số + đơn vị chữ thường ("≥ 20" · "KH/ngày"). Mốc lặp lại kỳ của cả bảng thì viết gọn ("Cả năm").
- Không đổi con số, đầu mối, mốc thời gian, tỷ trọng. Không bịa số liệu; chỗ thiếu thì để `[Cần chốt]`.

## 5. Canvas Design (bản xem đẹp để trình)

- Tạo bằng `/design` (Artifact type Design). Dùng mẫu `references/canvas-bang-mau.dc.html`: khổ 1800 × 2240, bảng 10 cột,
  khối Nhánh màu cam chữ dọc có vòng tròn đồng tâm, cột nhóm nền `#F7F8FA`, dòng Tổng cộng màu đen. Dữ liệu nằm trong
  `renderVals()`, mỗi đầu việc có dạng `[nhãn:, mô tả, 'B'|'M', đơn vị, chỉ tiêu, tần suất, mốc, tỷ trọng]`.
- **Cột Tỷ trọng chỉ ghi cho nhóm lớn** (01/02/03: 50% · 20% · 20%), một con số căn giữa theo chiều cao nhóm. Không
  chia nhỏ tỷ trọng theo từng đầu việc (người dùng yêu cầu 03/12/2026). Phần tỷ trọng của đầu việc vẫn có thể giữ trong
  dữ liệu để tính, nhưng không hiển thị.
- Logo: tải `assets/logo-mirae-asset.svg` lên làm asset (`asset: true`) rồi dùng đúng url `/_blob/...` trả về.
- Khi người dùng chỉ đổi nội dung: thay mảng dữ liệu, giữ nguyên markup và khổ.
- Canvas là riêng tư cho tới khi người dùng chia sẻ qua menu Share; luôn nhắc điều này.

## 6. Man-day: cơ sở đề xuất nhân sự

Khi cần lý do tuyển thêm người, thêm sheet "Man-day" bằng `scripts/manday_sheet.py` (sửa mảng `T` cho đúng các đầu việc):
- Mỗi đầu việc: Số lần/năm (hằng ngày 250, tuần 52, tháng 12, quý 4; "theo đợt", "khi phát sinh" lấy theo số liệu năm
  trước) × Giờ/lần → Giờ/năm → Man-day = Giờ ÷ 8. Có thêm cột Người làm và Cơ sở giả định.
- Thông số (ô nền cam nhạt `#FFF4EA`, sửa được): 176 giờ/tháng, 80% hiệu dụng, 8 giờ/man-day, nhân sự hiện có, hệ số
  kịch bản 0,8 và 1,2. Năng lực 1 người = 176 × 12 × 80% ÷ 8 ≈ 211 man-day.
- Kết quả: tổng man-day, số người cần (thấp / cơ sở / cao), thiếu hụt, số người đề xuất tuyển; bảng phụ theo nhóm
  (SUMIF theo mã 01/02/03) và theo người làm.
- Canvas: mẫu `references/canvas-manday-mau.dc.html`, gồm 4 thẻ số, thanh nhu cầu chồng theo nhóm có vạch 1 người và 2
  người, tách theo vai trò, ba kịch bản, 5 đầu việc tốn công nhất, và phần tự động hóa giảm tải.
- Luôn ghi rõ thời gian mỗi lần là giả định và đề xuất đo thực tế 2 tuần. Không trình như số đã đo.

## 7. Sau khi làm kế hoạch triển khai chi tiết

Một kế hoạch triển khai thường có các cột: Hạng mục → Đầu việc → Người phụ trách → Đầu ra → Chỉ tiêu → Bắt đầu / Kết thúc
→ Trạng thái. Ánh xạ vào spec như sau: `group_col` là hạng mục (giai đoạn), `sub_col` là nhóm việc, `detail_col` là đầu
việc dạng "Nhãn: mô tả", `target_col` là chỉ tiêu hoặc đầu ra đo được, `weight_col` là tỷ trọng nếu có (không có thì bỏ
khóa này). Với bảng kế hoạch, giai đoạn 1 = cam, 2 = navy, 3 = cam nhạt `#F0B26B`, 4 = đen (thứ tự màu của bộ Social).
