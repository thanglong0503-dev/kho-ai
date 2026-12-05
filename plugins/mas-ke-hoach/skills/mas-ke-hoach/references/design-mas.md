# Design system MAS cho deck .pptx

Gốc là bộ **Social** (`mas-action-plan-deck/assets/deck.css`). Bộ này đo từ file mẫu MAPS và đối chiếu với masvn.com. Bảng dưới đây giữ **đúng tên và mã** của bộ Social. Các mã chỉ dùng cho .pptx được ghi là "mở rộng".

## Token
| Tên (deck.css) | Mã | Dùng cho |
|---|---|---|
| cam | F58220 | thanh trên đầu trang, chip số mục, khối nhấn (mỗi trang tối đa một khối cam lớn), ô đặc của mốc ra mắt, cột Q4 |
| cam-dam | CB6015 | chữ nhấn trên nền cam nền, số nhấn trong bảng, dòng rủi ro |
| cam-nhat | F0B26B | kênh/đối tượng thứ 3, ô nhấn trong ma trận, đường kẻ trong thẻ cam nền, nhãn cam trên nền navy |
| cam-nen | FFF4EA | nền dòng hoặc thẻ nổi bật |
| navy | 043B72 | tên thẻ, thanh Gantt, kẻ đầu bảng, khối nhấn tối, chữ đậm "ra mắt cho khách" |
| den | 000000 | tiêu đề trang, **mọi chữ trên khối cam** |
| chu-phu | 48535B | thân bài |
| nen-the | ECEFF4 | thẻ xám, nền ô |
| vien | CDCECB | viền thẻ trắng, ô "[cần chốt]" |
| ke | E5E4E1 | đường kẻ footer, phân mục |
| trang | FFFFFF | nền; chữ trên navy hoặc đen |
| *mở rộng* xam-chu | 80878D | dòng kết quả, nguồn, chú thích |
| *mở rộng* nen-the-2 | F4F5F7 | nền thẻ nhạt (ô mốc cuối quý) |
| *mở rộng* xam-bar | B9C3D1 | thanh xám Gantt (việc nối sang); chữ phụ và đường kẻ trên nền navy |
| *dữ liệu* xanh / đỏ | 1B9E57 / D93A3A | chỉ dùng cho số tăng/giảm |

Khi `audit_tokens.py` báo một mã ngoài token, đổi bằng `Kit.recolor()` theo bảng sau:

| Gặp mã | Đổi sang |
|---|---|
| Cam nhạt tự pha cho nền ô (FBE0C8, FFFBEB…) | cam-nen; riêng ô cần nổi trong ma trận thì dùng cam-nhat |
| Cam pha cho đường kẻ hoặc nhãn (F3D3B5, F9B57A…) | cam-nhat |
| Xanh pha (4F6E99, 36598F…) | navy; nếu là kẻ trên nền navy thì xam-bar |
| Xanh nhạt hoặc cam nhạt làm chữ trên nền navy | xam-bar |
| Chữ trên khối cam | den (dùng `text_on_cam()`) |
| Nâu, đỏ tự chọn cho chữ | cam-dam |

Font Noto Sans cho mọi chữ, kể cả font chủ đề của slide master. Không dùng gradient, tím, hồng, xanh lá (trừ dữ liệu tăng/giảm).

## Đối chiếu với các skill kế hoạch khác
| Skill / agent | Sản phẩm | Bộ màu | Khớp với deck này? |
|---|---|---|---|
| `mas-action-plan-deck` | deck HTML → PDF (Social, action plan) | Social, tiêu đề đen, navy dùng tiết chế | Khớp. Deck .pptx dùng navy nhiều hơn cho bảng số và Gantt |
| `maps-bang-ke-hoach` (agent) | bảng Excel JD, KPI | Social, chữ đen | Khớp |
| `mas-de-xuat` | Word, PDF đề xuất | Token chung, navy làm tiêu đề, Noto Sans (gửi Word thì kèm PDF) | Khớp (đồng bộ ngày 04.12.2026) |

## Khung trang nội dung
- Thanh cam cao 0,055 in trên đầu trang.
- Chip mục 0,30 × 0,24 in tại (0,67; 0,40), chữ 8,5 pt đậm. Nhãn mục viết hoa, 9 pt đậm, giãn chữ `spc=180`.
- Tiêu đề đen, đậm, đặt tại y 0,74:
  - mặc định một dòng, 17–20 pt;
  - nếu không vừa một dòng và thân trang bắt đầu từ y ≥ 1,40 thì để hai dòng 16 pt;
  - ngược lại thì co lại cho vừa một dòng, nhỏ nhất 12 pt.
- Logo ở góc phải, y 0,30.
- Footer: `KẾ HOẠCH … · PHÒNG …`, 7,5 pt, giãn chữ 120. Số trang `NN / N`, 8 pt đậm, căn phải.
- Bìa và trang cuối:
  - nền cam, chữ đen;
  - 4 vòng tròn trắng mờ (alpha 45%) ở góc trên phải, được phép tràn mép;
  - logo navy PNG nền trong suốt.

## Cỡ chữ thân trang (sau khi đổi sang Noto Sans, nhân 0,93)
- Tên thẻ 11,2 pt đậm navy. Mô tả 8–8,4 pt. Dòng kết quả 7,3–7,6 pt màu xám chữ.
- Đầu cột hoặc đầu nhóm: 7,4–8,4 pt đậm, viết hoa, giãn chữ 100–150, gạch chân cùng màu.
- Chú thích nguồn 7,0–7,3 pt, đặt từ y khoảng 6,5. Không để đè lên footer ở y 6,93.
- Không dùng chữ dưới 6,5 pt (`audit_tokens.py` sẽ báo).

## restyle.py
```bash
python -I -X utf8 scripts/restyle.py --src in.pptx --out out.pptx \
  --footer "KẾ HOẠCH KINH DOANH SỐ 2027 · PHÒNG KINH DOANH SỐ" \
  --sections "3-4:01,5-10:02,11-16:03,17-30:04,31-37:05,38-40:06" \
  [--logo assets/logo_navy.png] [--font-bold <NotoSans-Bold.ttf>]
```
Script làm các việc sau:
- đổi màu cũ sang token, đặt Noto Sans;
- dựng chip mục và nhãn, ép tiêu đề vào khung;
- co chữ thân trang theo hệ số 0,93;
- đổi footer và số trang;
- làm lại bìa và trang cuối.

Chỉ chạy **một lần** trên bản chưa có design. Bản đã có design thì sửa trực tiếp bằng `pptx_kit.py`, rồi chạy `audit_tokens.py`.
