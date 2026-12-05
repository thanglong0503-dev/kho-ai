# Mẫu hồ sơ 8 mục cho một công ty

Mọi công ty dùng cùng tám mục, cùng thứ tự và cùng trường dữ liệu. Nhờ vậy các bảng benchmark ghép được với nhau.

| # | Mục | Trường bắt buộc | Đầu ra trên deck |
|---|---|---|---|
| 1 | Company Profile | Năm thành lập, cổ đông chi phối, vốn điều lệ, định vị công bố | Nửa trang |
| 2 | Financial Performance | Doanh thu, LNTT, ROE, dư nợ margin, cơ cấu doanh thu (3 năm) | Một bảng, một biểu đồ |
| 3 | Product Portfolio | Mười dòng sản phẩm: có/không, điều kiện | Ma trận |
| 4 | Business Model | Nguồn thu chính, chính sách phí, hoa hồng kênh | Sơ đồ dòng tiền |
| 5 | Digital Capabilities | 15 nhóm tính năng, điểm app, quy trình mở tài khoản | Ma trận tính năng |
| 6 | Technology & AI | Sản phẩm AI, Open API, hạ tầng đã công bố | Danh mục kèm ngày |
| 7 | Competitive Advantages | Ba lợi thế và hai điểm yếu, mỗi ý có bằng chứng | Nửa trang |
| 8 | Đối chiếu với MAS | 4–6 chỉ tiêu, cột MAS đứng ngay sau tên chỉ tiêu | Bảng cố định |

**Quy ước trình bày:**
- Cột Mirae Asset đứng ngay sau tên chỉ tiêu, trước cột của công ty dẫn đầu.
- Trong biểu đồ, chỉ Mirae Asset được tô cam đậm.
- Mỗi bảng chỉ có một hàng nhấn.

## Mẫu file ghi chú `docs/research_notes/<đợt>/<cong-ty>.md`

```markdown
# <Công ty> — hồ sơ CI <kỳ>

Ngày thu thập: dd.mm.yyyy · Người/agent: …

## 1. Company Profile
| Trường | Giá trị | Kỳ | Nguồn (hạng) | Trạng thái |
|---|---|---|---|---|
| Vốn điều lệ | <số> tỷ | 30.9.2026 | BCTC Q3/2026 (A) | Xác minh |
| Cổ đông chi phối | … | … | … | … |

## 2. Financial Performance
(bảng 3 năm; biên lãi ước tính ghi phép tính ngay dưới bảng)

## 3–6. …

## 7. Competitive Advantages
- Lợi thế 1: … — bằng chứng: … (nguồn)
- Điểm yếu 1: … — bằng chứng: …

## 8. Đối chiếu với MAS
| Chỉ tiêu | Mirae Asset | <Công ty> | Ghi chú |
|---|---|---|---|

## Mâu thuẫn nguồn
- <số>: nguồn X ghi a, nguồn Y ghi b → chọn a vì …

## Cần người dùng hỗ trợ
- Ảnh chụp luồng … trong app …
```

## Trang hồ sơ trên deck (mẫu: `ChanDungSSI.dc.html`)

Dàn trang theo các phần sau:
1. **Tiêu đề:** "HỒ SƠ ĐỐI THỦ", rồi tên công ty.
2. **Câu kết luận đậm và lede:** kết luận in đậm, kèm số thị phần và thứ hạng.
3. **Khối trái:**
   - một chỉ số then chốt dạng thanh so sánh hai kỳ (ví dụ biên lãi môi giới);
   - ba hộp nhận định: nền xám, nền trắng viền, nền navy đậm.
4. **Khối phải:** bảng đối chiếu với MAS.
5. **Chân trang:** dòng NGUỒN và số MỤC.
