---
name: tim-tin
description: Thu thập tin tức tài chính – chứng khoán trong nước và quốc tế (CafeF, VnExpress, VnEconomy, Vietstock, CNBC, FT, Reuters, Fed, ECB…) cùng ảnh chụp chỉ số thị trường toàn cầu, ra file gọn cho kênh MAPS – Bản tin thị trường. Dùng skill này mỗi khi cần lấy tin hôm nay, quét tin nổi bật, cập nhật dữ liệu thị trường, hoặc trước khi chọn chủ đề video — kể cả khi người dùng chỉ nói "lấy tin", "có gì mới", "quét thị trường sáng nay".
---

# Tìm tin – MAPS Bản tin thị trường

> **Đọc `.claude/skills/quy-chuan-maps/SKILL.md` trước.** Đó là bộ quy chuẩn đã chốt (cửa sổ 22h–8h, nguồn chính thống, định dạng ngày dd.MM.yyyy). Nếu skill này ghi khác thì làm theo quy chuẩn.

Mục tiêu: có nguyên liệu tin tức **đầy đủ, mới, có nguồn** với **ít token nhất**. Mọi việc nặng (tải, lọc giờ, khử trùng) do script làm; AI chỉ đọc kết quả đã nén.

## Chạy

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File ".claude/skills/tim-tin/scripts/fetch-news.ps1"
powershell -NoProfile -ExecutionPolicy Bypass -File ".claude/skills/tim-tin/scripts/market-snapshot.ps1"
```

Chạy cả hai trong **một lệnh** để tiết kiệm lượt gọi. Tham số của `fetch-news.ps1`:

- `-Session sang` là mặc định. Phiên sáng lấy cửa sổ từ 22h hôm trước đến 8h, giờ VN.
- Các phiên còn lại: `trua` (8h–11h30), `chieu` (11h30–15h30), `toi` (15h30–19h30), `khuya` (19h30–22h).
- `-Hours N`: bỏ qua phiên, lấy cửa sổ cuộn N giờ gần nhất (dùng khi tra cứu).
- `-Max 160`: số tin tối đa.
- `-Detail`: in tình trạng từng nguồn.

## Đầu ra – `data/YYYY-MM-DD/`

| File | Nội dung | Khi nào đọc |
|---|---|---|
| `news.tsv` | `id, w, tier, src, time_vn, title, desc`. Cột `w`: `M` = trong cửa sổ phiên; `P` = tin nóng (≥ 2 nguồn) của 7 giờ trước cửa sổ, chỉ để xét đột biến | Luôn đọc — đây là đầu vào chọn chủ đề |
| `market.tsv` | Chỉ số VN & thế giới: giá, %1 ngày, %5 ngày, %1 tháng | Luôn đọc — cho biết thị trường nào biến động mạnh |
| `links.tsv` | `id → url, tên nguồn` | Chỉ tra khi cần mở bài gốc để kiểm chứng (dùng Grep theo id, đừng đọc cả file) |
| `health.tsv` | Tình trạng từng nguồn | Chỉ khi script báo lỗi |

Cột `src` có hậu tố `+N` (vd `cafef-ck+2`) nghĩa là còn N nguồn khác đưa cùng tin — **tín hiệu độ nóng** miễn phí.

## Cấp nguồn (tier)

- **1 – Chính thống:** cơ quan nhà nước, ngân hàng trung ương, sở giao dịch, công bố doanh nghiệp (Fed, ECB, SBV, HOSE, UBCKNN…).
- **2 – Báo lớn uy tín:** CafeF, VnExpress, VnEconomy, Vietstock, VietnamPlus, Tuổi Trẻ, Thanh Niên, CNBC, FT, BBC, Nikkei, Reuters.
- **3 – Phát hiện tin:** Người Đưa Tin, Google News. Chỉ dùng để *phát hiện*, không bao giờ là nguồn duy nhất cho một dữ kiện.
- **D – Dữ liệu tham khảo:** `market.tsv` (Yahoo Finance). Dùng để đối chiếu và phát hiện biến động; số đưa lên video phải khớp nguồn chính thống.

## Giới hạn đã biết

- VN-Index trên Yahoo thiếu lịch sử ngày (cột %1d trống). Khi cần số liệu phiên VN (điểm, thanh khoản, khối ngoại), lấy từ tin tier 2 đã tổng kết phiên và đối chiếu ≥2 nguồn.
- Các báo có tường phí (FT, WSJ, Bloomberg) chỉ dùng tiêu đề/mô tả RSS; không chép nội dung.

## Thêm / bớt nguồn

Sửa `sources.json` (`id, name, tier, region, url`). `region: "VN"` → giờ không ghi múi giờ được hiểu là giờ Việt Nam. Chạy lại với `-Detail` để kiểm tra nguồn mới.
