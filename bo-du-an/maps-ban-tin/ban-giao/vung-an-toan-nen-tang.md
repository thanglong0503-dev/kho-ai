# Vùng an toàn và vùng cắt theo nền tảng (nghiên cứu 30.11.2026)

Khổ 1080×1920. Số liệu lấy từ safe zone quảng cáo chính thức, thận trọng hơn bài đăng thường.

| Nền tảng | Trên | Dưới | Trái | Phải | Ghi chú |
|---|---|---|---|---|---|
| TikTok | 240 | 660 | 120 | 120; cột nút: 300 từ y 840 trở xuống | Template In-Feed chính thức |
| Instagram, Facebook Reels | 269 (14%) | 672 (35%) | 65 (6%) | 65; góc phải dưới: 230 từ y 1152 | Meta Ads Guide |
| YouTube Shorts | 288 | 672 | 48 | 192 | Google Ads Help 9128498 |

**Vùng cắt khi xem trước:**
- feed Instagram/Facebook 4:5: chỉ thấy y 285–1635;
- lưới trang cá nhân Instagram 3:4 (từ 2025): chỉ thấy y 240–1680.

**Tablet, PC, laptop:** video hiện đủ khung 9:16, có viền hai bên, không bị cắt. Cột nút thường nằm ngoài khung; tên kênh và caption vẫn đè ở đáy. Điện thoại là trường hợp khó nhất.

**Vùng an toàn chung (chữ, hình quan trọng):** x 120–888, y 288–1248. Riêng góc phải dưới: từ y 840 trở xuống, chữ không vượt x 780 (cột nút TikTok).

**So với quy chuẩn cũ** (chừa 250 trên, 480 dưới, 120 phải, chữ tới y 1440): lề dưới thiếu khoảng 190 px. Phụ đề ở y 1194–1340 và dòng nguồn ở y 1386 bị caption hoặc tên kênh che trên Reels và Shorts.

**Công cụ kiểm:** `.claude/skills/ve-storyboard/scripts/kiem-nen-tang.ps1 -Day <ngày>`, cấu hình `vung-nen-tang.json`. Kết quả: ảnh chồng vùng và `bao-cao.csv` trong `data/<ngày>/storyboard/kiem-nen-tang/`.

**Nguồn:**
- ads.tiktok.com/help/article/video-ads-specifications
- support.google.com/google-ads/answer/9128498
- jonloomer.com, hopperhq.com, oktopost.com, socialync.io/tools/safe-zones
