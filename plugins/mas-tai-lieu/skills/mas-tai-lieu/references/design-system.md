# Design system MAS — token chung

Đây là bộ token duy nhất cho mọi tài liệu MAS: deck CI, canvas Open API, kế hoạch .pptx, deck HTML, bảng Excel, Word. Bảng gốc nằm ở skill `mas-ke-hoach`, file `references/design-mas.md`. Hai nơi phải giữ giống nhau.

Bộ màu CI cũ (cam `#F2762A`, navy `#1B3A6B`, Open Sans) **đã bỏ hẳn ngày 04.12.2026**. Không dùng lại các mã đó. Trang hay tài liệu nào còn mã cũ thì chạy `scripts/doi_token.py <file|thư mục>` của skill `mas-ci-dung-deck`. Chạy kèm `--kiem` nếu chỉ muốn soát.

## Màu

| Token | Hex | Dùng cho |
|---|---|---|
| cam | `#F58220` | Thanh trên cùng, badge số mục, bìa, thẻ nhấn, cột/đường của MAS trong biểu đồ |
| cam-dam | `#CB6015` | Số liệu nhấn, chữ cam trên nền sáng (cam `#F58220` không đủ tương phản cho chữ nhỏ) |
| cam-nen | `#FFF4EA` | Cột/ô "MAS đề xuất", ô kết quả, nền vùng nhấn |
| cam-nhat | `#F0B26B` | Viền hộp trên nền cam nền; nhãn "GHI NHẬN" và chữ nhấn trong hộp tối |
| navy | `#043B72` | h1, tiêu đề thẻ, header bảng (viền dưới 3px), chấm/thanh đối thủ chính |
| den | `#000000` | Chữ đậm, lead in đậm; hộp "GHI NHẬN"/pháp lý/rủi ro; mọi chữ trên khối cam |
| chu-phu | `#48535B` | h2, thân bài, mô tả; bên thứ ba trong thanh chặng |
| xam-chu | `#80878D` | Chân trang, trục, chú thích |
| xam-bar | `#B9C3D1` | Nhãn mục chưa tới, chữ phụ trong hộp tối, đối thủ trong biểu đồ |
| nen-the | `#ECEFF4` | Thẻ, header bảng, thẻ số liệu |
| nen-the-2 | `#F4F5F7` | Kẻ sọc bảng |
| ke | `#E5E4E1` | Viền bảng, đường chân trang, lưới biểu đồ |
| vien | `#CDCECB` | Trục, viền khung ảnh |
| xanh / đỏ | `#1B9E57` / `#D93A3A` | Chỉ dùng cho số tăng/giảm |

Logo dùng file gốc của Marketing, giữ nguyên màu gốc của logo.

Quy tắc: cam là màu của MAS và của điều MAS đề xuất; navy là đối thủ/khung; xám là bối cảnh. Trong một trang chỉ một vùng cam lớn. Màu phân biệt bên tham gia: đối tác (cam) · CTCK (navy) · bên thứ ba (xám `#48535B`).

## Chữ

Font duy nhất: **Noto Sans** 400/600/700/800 qua Google Fonts:
`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700;800&amp;display=swap">`

| Vai trò | Cỡ / đậm / màu |
|---|---|
| Tiêu đề bìa | 104px / 800 / `#000000`, line-height 1.08, letter-spacing -0.02em |
| Số lớn trên bìa | 92px / 800, letter-spacing -0.03em, `font-variant-numeric: tabular-nums` |
| Số mục bìa chương | 150px / 800 / cam |
| h1 tên mục | 40px / 800 / navy, letter-spacing 0.04em, VIẾT HOA |
| Badge số mục | 24px / 800 / trắng trên cam, radius 6px, padding 6px 16px |
| h2 khẳng định trang | 30px / 700 / `#48535B` |
| Lead | 21px, line-height 1.35, `#48535B`; câu đầu `<b>` 800 `#000000` |
| Nhãn khối (section label) | 18px / 700 / navy, letter-spacing 0.1em, VIẾT HOA |
| Header bảng | 15–18px / 700 / navy, letter-spacing 0.08–0.1em, VIẾT HOA |
| Thân bảng/thẻ | 16–19px, line-height 1.4–1.45 |
| Số trong thẻ | 40–64px / 800 / `#CB6015` |
| Chân trang trái | 16px / 600 / `#80878D`, letter-spacing 0.1em, VIẾT HOA |
| Chân trang phải "MỤC 0X" | 18px / 800 / navy |

Nhỏ nhất 14px (chú thích trong biểu đồ). Thân bài không dưới 15px.

## Lưới và vị trí (canvas 1920×1080)

- Lề trái/phải 95px → vùng nội dung rộng **1730px** (x 95 → 1825).
- Thanh cam: top 0, cao 11px, rộng đủ trang.
- Logo: `right: 95px; top: 48px; width: 250px; height: 54px; object-fit: contain`.
- Badge + h1: top 56. h2: top 124. Lead: top 170 (rộng 1700).
- Nội dung: từ top ~232–250 đến **960**.
- Chân trang: top 986, viền trên 1px `#E5E4E1`, padding-top 14px, flex space-between.
- Khoảng cách giữa khối: 16–24px; trong lưới thẻ dùng `display: grid; grid-template-columns: repeat(N, minmax(0, 1fr)); gap: 16–24px`.
- Bo góc: thẻ/bảng 14px; thẻ nhỏ, pill 8–10px; nhãn 5–6px.

## Motif

- **Vòng tròn đồng tâm** trắng, opacity 0.3–0.38, stroke 3px, đặt lệch ra ngoài góc của mọi khối nền cam (bìa: 3 vòng ở góc phải trên; thẻ cam: 2 vòng ở góc phải dưới). Đây là dấu hiệu nhận diện, dùng nhất quán.
- **Hộp tối "GHI NHẬN"**: nền `#000000`, nhãn pill `#F0B26B` chữ `#000000`, thân `#B9C3D1`, chữ nhấn `#F0B26B`. Dùng cho kết luận, pháp lý, rủi ro, tiêu chí.
- **Bảng kiểu CI**: dựng bằng grid các `div`, header nền `#ECEFF4` + viền dưới 3px navy, hàng kẻ sọc `#F4F5F7`, cột MAS/đề xuất nền `#FFF4EA` chữ đậm.
- **Ba lớp chữ** trong mọi thẻ: nhãn nhỏ viết hoa → số/ý chính → mô tả xám.

## Bìa và bìa chương

- Bìa: nền cam toàn trang, chữ đen, logo trái trên (360×76), dòng nhãn "— LOẠI TÀI LIỆU · ĐƠN VỊ", tiêu đề 104px, đoạn mô tả 27px, 3 số lớn chia bởi đường dọc `rgba(0, 0, 0,.3)`, nhãn khung viền đen dưới cùng "PHÒNG KINH DOANH SỐ · NGÀY/KỲ".
- Bìa chương (tuỳ chọn cho tài liệu dài): nền trắng, số mục 150px cam, tên chương 56px navy, cột phải là "NỘI DUNG CHƯƠNG" với chấm tròn cam cho mục hiện tại.
- Trang kết: giống bìa, tiêu đề "Xin cảm ơn. Hỏi và thảo luận", 3 số là 3 mốc/quyết định chính.

## Không làm

- Không gradient, emoji, bóng đổ nặng, viền màu một cạnh, gạch dưới tiêu đề.
- Không thêm font khác (Manrope/Calibri chỉ khi sửa deck cũ không thuộc design system này).
- Không để chữ cam `#F58220` cỡ nhỏ trên nền trắng — dùng `#CB6015`.
- Không quá 2 ảnh chụp màn hình mỗi trang nếu cần đọc được chữ trong ảnh.
