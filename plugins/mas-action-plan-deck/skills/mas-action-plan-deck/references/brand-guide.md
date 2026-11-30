# Guide nhận diện: MAS Action Plan Deck

Nguồn đối chiếu:
- file mẫu `MAPS - Social Media Content Action Plan.pdf` (màu đo trực tiếp từ file PDF);
- website https://www.masvn.com, đối chiếu ngày 18/11/2026: cam `rgb(245,130,32)`, navy `rgb(4,59,114)`, nền xám `rgb(236,239,244)`, chữ phụ `rgb(72,83,91)`.

Nếu có Brand Kit chính thức (`mirae-asset-brand-kit-ai.pdf`) thì Brand Kit được ưu tiên. Thứ tự ưu tiên chung: Pháp lý/Compliance > quyết định riêng của người dùng > Brand Kit > guide này.

## 1. Màu
| Token | Mã | Dùng cho |
|---|---|---|
| `--cam` | `#F58220` | Nền trang bìa, thanh trên đầu trang, chip số mục, khối nhấn chính, kênh 1, mũi tên và bullet |
| `--den` | `#000000` | Tiêu đề, chữ chính, khối nhấn tối (ghi chú, pilot, giai đoạn cuối), pill đen |
| `--navy` | `#043B72` | Logo; nhận diện **kênh/đối tượng thứ 2** (dùng tiết chế) |
| `--cam-nhat` | `#F0B26B` | Kênh/đối tượng thứ 3, giai đoạn đầu |
| `--cam-dam` | `#CB6015` | Đoạn đầu của thanh timeline, nhấn phụ |
| `--nen-the` | `#ECEFF4` | Thẻ xám, pill ví dụ, hộp mốc |
| `--chu-phu` | `#48535B` | Phụ đề, mô tả, chữ footer |
| `--vien` | `#CDCECB` | Viền thẻ trắng, ô "[Cần chốt]" nét đứt |
| `--ke` | `#E5E4E1` | Đường kẻ footer và đường phân mục |

**Thứ tự màu khi có nhiều đối tượng:** 1 = cam, 2 = navy (chữ trắng), 3 = cam nhạt, 4 = đen (chữ trắng). Giữ thứ tự này nhất quán trên mọi trang.

**Không được:** dùng gradient, tím, hồng hay xanh lá (trừ khi biểu diễn dữ liệu tăng/giảm: xanh `#1B9E57`, đỏ `#D93A3A`); đặt chữ cam trên nền trắng cho đoạn văn dài; đặt hơn một khối cam lớn trong một trang nội dung.

## 2. Chữ
- Font **Noto Sans** (Google Fonts). Dự phòng: Segoe UI, Arial.
- Cỡ chữ (khung 1280×720):

| Vai trò | Cỡ, độ đậm |
|---|---|
| Tiêu đề trang bìa | 60px · 800 |
| Tiêu đề trang | 34px · 800 · một dòng |
| Phụ đề | 15px · 400 · `--chu-phu` |
| Nhãn | 11–12px · 800 · CHỮ HOA · letter-spacing .12–.18em |
| Tiêu đề thẻ | 15–19px · 800 |
| Mô tả | 13–14.5px · 400 |
| Số lớn | 76–132px · 800 |

- Chỉ viết HOA cho nhãn, chip mục và footer; không viết HOA cả đoạn văn.
- Muốn nhấn một cụm trong tiêu đề, dùng `<span class="hl">`: nền cam, chữ đen (mẫu trang 04). Mỗi deck dùng tối đa 1–2 lần.

## 3. Khung trang
- Khổ **1280×720 px (16:9)**, xuất PDF 13.333×7.5 in, lề trái/phải 64px.
- Trang nội dung gồm:
  - thanh cam cao 5px trên đầu;
  - chip số mục và nhãn đề mục (trên, trái);
  - logo rộng 118px (trên, phải);
  - tiêu đề, phụ đề;
  - vùng thân từ 172px đến 646px;
  - footer: đường kẻ, `TÊN CHƯƠNG TRÌNH · ĐƠN VỊ` bên trái, `NN / N` in đậm bên phải.
- Trang bìa không có thanh cam trên đầu và không có footer. Trang bìa gồm: nền cam, các vòng tròn đồng tâm trắng mảnh ở góc trên phải, logo rộng 190px ở góc trên trái.
- Họa tiết: chỉ dùng **vòng tròn đồng tâm** viền trắng mờ (`.vong-tron`), đặt ở góc của khối cam hoặc navy, bị cắt bởi mép khối. Không dùng ảnh stock hay hình 3D.
- Bo góc 12px cho thẻ, 8px cho ô nhỏ, 999px cho pill.

## 4. Tên gọi và line name
- Pháp lý: **Công ty Cổ phần Chứng khoán Mirae Asset (Việt Nam)**. Viết gọn: Mirae Asset, Chứng khoán Mirae Asset, MAS. Tên chương trình hoặc thương hiệu nội dung: **MAPS**.
- Line name của kênh hoặc chương trình: `MAPS – <Tên>`, dùng gạch ngang dài `–` có dấu cách hai bên. Ví dụ: `MAPS – Academy`, `MAPS – Bản tin thị trường`, `MAPS – Kinh tế Túi Tiền`. Trên nhãn viết HOA và có thể kèm số thứ tự: `01 · MAPS – ACADEMY`.
- Mỗi kênh nên có **một động từ vai trò**, viết HOA lớn trên đầu thẻ: "Giúp người xem **HIỂU / CẬP NHẬT / LIÊN HỆ**".
- Sản phẩm và nền tảng của MAS phải viết đúng: M-Stock, MAStrade, MASboard, MASter, masvn.com, MAStalk, MASelect, HotSector, MAPS Trade, HTS.
- Giá trị cốt lõi (mẫu trang 02): CLIENT FIRST · OBJECTIVITY · TEAM PLAY · CITIZENSHIP, viết bằng tiếng Anh in hoa, kèm câu diễn giải tiếng Việt.
- Footer: `MAPS SOCIAL MEDIA · DIGITAL BUSINESS`. Với đề án khác thì đổi thành `<TÊN CHƯƠNG TRÌNH> · <ĐƠN VỊ>`.

## 5. Giọng văn
- Viết câu kết luận ngắn, mỗi câu một ý: "Tự động hóa thao tác, không giao trách nhiệm biên tập cho AI".
- Ưu tiên cặp đối lập hoặc công thức dễ nhớ: "Một video gốc, điều chỉnh cách thể hiện cho từng nền tảng"; "4 giá trị cốt lõi → 4 nguyên tắc nội dung".
- Gạch đầu dòng: 3–5 ý, mỗi ý không quá 60 ký tự, bắt đầu bằng danh từ hoặc động từ.
- Số liệu đi kèm đơn vị và chú thích giả định: "≈ 90 video gốc", "giả định".
- Thuật ngữ tiếng Anh giữ nguyên khi ngành đã quen dùng (Hook, CTA, KPI, baseline, QC, pilot, Content Pillars).
