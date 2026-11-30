# Engine v2: khung hình linh hoạt theo nội dung (bản thử 27.11.2026)

> **Từ 27.11.2026 (anh chốt):** khung hình do Design canvas vẽ 100% sau khi anh duyệt kịch bản (storyboard, số khung theo kịch bản). Engine chỉ còn dùng để dựng chuyển động bám đúng storyboard đã duyệt và để xem nháp. Các thay đổi đã áp trong engine:
> - bỏ nền trắng tràn mép (`band`), bỏ thanh cam trang trí (`rule`, `ruled`);
> - mọi khung neo vào đường vàng (`anchor: golden`), không còn neo trên/dưới ngẫu nhiên;
> - bản đồ thế giới ghi `"islandLabels": false`.
> - **30.11.2026:** moodboard là design system, không phải bộ khung. Engine không tự chọn kiểu khung theo danh sách cố định (`star/quote/map/...`) nữa. Bố cục và dạng hình của từng khung lấy từ storyboard đã duyệt (`data/<ngày>/storyboard/project/`, khổ 1080×1920); engine chỉ giữ phần cố định của design system (nền, đầu khung, phụ đề, nguồn) và làm chuyển động cho các khối đã vẽ. Các thành phần trong `lib/beats.js` coi là thư viện chất liệu dùng lại, không phải khuôn bắt buộc.
> - Ảnh/footage thật: lấy từ `data/<ngày>/anh/` (skill `tim-anh`, tự tải có giấy phép), upload vào `assets/` của phim; ghi nguồn ảnh ở dòng nguồn.
> - **Dựng từ storyboard (chuẩn mới):** `dung-phim-storyboard.ps1` + `lib/sb.js` (xem skill `dung-video`, mục "Cách dựng từ storyboard").
> Xem quy chuẩn mục 3 và mục 7. Storyboard: skill `ve-storyboard`; khi dựng, vị trí khối trong `beats.json` lấy theo artboard đã duyệt trong `data/<ngày>/storyboard/project/`.

Bản đề xuất gốc: `ban-giao/audit-engine-linh-hoat.md`. Engine này chưa thay template trong `.claude/skills/dung-video/`, chỉ thay khi anh duyệt.

## Quy trình
1. Viết `data/<ngày>/beats.json`, mỗi ý là một beat. AI chỉ ghi dữ liệu, engine tự suy loại khung theo trường có trong beat:

   | Trường | Khung |
   |---|---|
   | `star` | số ngôi sao |
   | `quote` | trích báo |
   | `map` | bản đồ |
   | `items` | chuỗi / dòng thời gian |
   | `tickers` | danh sách mã |
   | `rows` | lịch sự kiện |
   | `tiles` | bảng cần theo dõi |

   Bản đồ thế giới: thêm `"islandLabels": false` vào `map` để bỏ nhãn Hoàng Sa, Trường Sa (quy chuẩn mục 7). Bản đồ cận cảnh thì không thêm.

   Beat cuối luôn là `{"id":"outro","dur":16}`.
2. Dựng phim:
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\dung-phim.ps1 -Day 2026-11-27
   ```
   - Trước khi dựng, script kiểm tra: tổng 75–90 giây, phụ đề ≤ 24 ký tự, không có ngày dạng dd/MM, outro đứng cuối.
   - Kết quả nằm ở `data/<ngày>/film-v2/`, gói tải lên Motion ở `film-v2/upload/`.
3. Tự kiểm tra và xuất tờ duyệt:
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\kiem-tra.ps1 -Day 2026-11-27
   ```
   - Bắt các lỗi: tràn chữ, chồng chữ, vùng an toàn (y 250–1440), nhãn Hoàng Sa/Trường Sa, một số ngôi sao, từ cấm, chữ rác, dòng tuân thủ.
   - Ảnh tờ duyệt: `film-v2/to-duyet.png`.
4. Tải lên Motion bằng `ArtifactData batch`, dùng `file_path` trỏ vào từng file trong `film-v2/upload/`. Upload thêm ảnh bản đồ cần dùng vào `assets/`.

## File
- `lib/beats.js`: lõi (tự co chữ, đếm số kiểu Việt, ngày lấy từ dữ liệu), 7 thành phần và hàm tự kiểm tra. Khi dựng, file này được ghép vào sau `shared.js` của template.
- `score.js`: nhạc nền chung, đọc danh sách cảnh từ dữ liệu, không gọi tên cảnh cố định.
- `test.html`: trang thử.
  - Thêm `#<id>-t<giây×10>` vào đường dẫn để xem một cảnh ở một thời điểm.
  - Thêm `#audit` để chạy tự kiểm tra.

## Chưa làm (theo đề xuất)
- Thành phần: biểu đồ đường, biểu đồ cột, so sánh trước/sau, vật minh họa.
- Script bản đồ chưa tự xuất toạ độ ra file `.points.json`.
- Chưa sửa bước 3 của skill `dung-video`. Việc này cần anh duyệt.
