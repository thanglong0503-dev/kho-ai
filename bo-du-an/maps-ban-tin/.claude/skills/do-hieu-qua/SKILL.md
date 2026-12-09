---
name: do-hieu-qua
description: Đo hiệu quả sau khi đăng video MAPS – Nhịp Thị Trường (TikTok, Reels, YouTube Shorts, Facebook) và đưa số liệu ngược vào chọn chủ đề, viết hook, thumbnail. Ghi chỉ số mốc 24 giờ và 72 giờ vào sổ chỉ số, cập nhật thư viện hook, tổng kết tuần, đề xuất thử A/B. Dùng khi anh nói "đo hiệu quả", "nhập số liệu", "video hôm qua thế nào", "tổng kết tuần", "hook nào giữ chân tốt", hoặc 24 giờ / 72 giờ sau mỗi lần đăng.
---

# Đo hiệu quả sau đăng

> Audit độc lập 01.12.2026 chấm "đo lường và thử A/B" 2/10: kênh chưa biết video nào giữ chân tốt, nên mọi quyết định (outro, giờ đăng, hook) đang dựa vào cảm tính. Skill này lấp chỗ đó.

## Nguồn số liệu
- Số liệu lấy từ trang thống kê của từng nền tảng (TikTok Studio, Instagram Insights, YouTube Studio, Meta Business Suite).
- Anh dán số hoặc ảnh chụp màn hình vào chat, hoặc mở trang thống kê trên Chrome để em đọc. Em **không đăng nhập thay anh**, không nhập mật khẩu.
- Không bịa số: ô nào nền tảng không cung cấp thì để trống.

## Sổ chỉ số: `ban-giao/so-chi-so.tsv`
Mỗi dòng là một video trên một nền tảng ở một mốc. Các cột:

| Cột | Ý nghĩa |
|---|---|
| `ngay` | ngày bản tin (dd.MM.yyyy) |
| `nen_tang` | tiktok / reels / shorts / facebook |
| `moc` | 24h / 72h / 7d |
| `gio_dang` | giờ đăng thực tế (HH:mm) |
| `luot_xem` | lượt xem |
| `con_3s` | % người còn xem ở giây 3 |
| `xem_tb_giay` | thời gian xem trung bình (giây) |
| `xem_tb_pct` | % thời lượng xem trung bình |
| `toi_outro_pct` | % người xem tới đầu outro (giây bắt đầu outro lấy từ `film-v3/scenes.json`) |
| `xem_het_pct` | % xem hết |
| `chia_se`, `luu`, `binh_luan`, `theo_doi` | số tuyệt đối |
| `hook` | câu hook (giây 0–5) |
| `mau_hook` | số mẫu hook (1–6, skill `viet-kich-ban`) |
| `thumbnail` | artboard và câu hook ảnh bìa |
| `bien_thu` | biến đang thử A/B, ví dụ `gio=07:00`, `outro=teaser` |
| `ghi_chu` | ghi chú khác |

## Các bước
1. **Mốc 24 giờ và 72 giờ sau đăng:** nhận số liệu, ghi vào sổ (UTF-8, tách bằng tab). Tính thêm hai chỉ số trên 1.000 lượt xem: `(chia_se + luu)` và `theo_doi`.
2. **Thư viện hook `ban-giao/thu-vien-hook.tsv`:** sau mốc 72 giờ, ghi hook của video với các cột `ngay`, `hook`, `mau_hook`, `con_3s`, `xem_tb_pct`, `nen_tang`. Hook nằm trong **top 30% về `con_3s`** của 4 tuần gần nhất thì đánh dấu `thang`. Skill `viet-kich-ban` đọc các hook `thang` trước khi viết.
3. **Tổng kết tuần** (thứ Hai), lưu vào `ban-giao/tong-ket-tuan/<dd.MM>.md`. Nội dung:
   - trung vị từng chỉ số theo nền tảng;
   - 3 video tốt nhất và 3 video yếu nhất theo `xem_tb_pct`, kèm giả thuyết vì sao (hook, chủ đề, thumbnail, độ dài);
   - điểm rơi chung, so `toi_outro_pct` với `xem_het_pct` để đo outro mất bao nhiêu người;
   - đề xuất thử nghiệm cho tuần sau.
4. **Thử A/B (mỗi tuần một biến):**
   - các biến có thể thử: giờ đăng, kiểu hook, có teaser trước outro hay không, thumbnail một hay hai câu hỏi;
   - thử xen kẽ ngày, so trung vị sau 7 ngày;
   - Reels có tính năng đăng thử cho người chưa theo dõi (trial reels) thì dùng cho thumbnail và hook;
   - **thay đổi nào đụng quy chuẩn đã chốt** (outro, giờ đăng, bố cục) **phải anh duyệt trước khi thử.**
5. **Đưa ngược vào quy trình:**
   - `chon-chu-de`: cộng điểm cho dạng tin có `xem_tb_pct` cao;
   - `viet-kich-ban`: ưu tiên mẫu hook `thang`;
   - quy chuẩn: chỉ đổi khi anh chốt dựa trên tổng kết tuần.

## Ngưỡng tham khảo ban đầu
Đây là ngưỡng tự đặt cho kênh này, không phải chuẩn của nền tảng. Chỉnh lại sau 4 tuần có số liệu.
- `con_3s` ≥ 65%
- `xem_tb_pct` ≥ 45%
- `toi_outro_pct` ≥ 35%
- (chia sẻ + lưu) ≥ 8 trên 1.000 lượt xem
