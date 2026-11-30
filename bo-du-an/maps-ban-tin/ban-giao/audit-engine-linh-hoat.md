# Audit engine dựng video và đề xuất khung hình linh hoạt

Ngày 27.11.2026 · Người viết: em (kiến trúc sư hệ thống dựng kiêm đạo diễn hình ảnh) · Trạng thái: **đề xuất, chờ anh duyệt**. Chưa sửa file nào trong `.claude/`.

Nguồn đã đọc: `quy-chuan-maps/SKILL.md`, `dung-video/SKILL.md`, toàn bộ `dung-video/template/`, moodboard `ban-giao/canvas-moodboard/project/` (Main, Spec, Materials, Charts, Motion, Storyboard, FrameLT, Subtitles), phim `data/2026-11-27/film/` và `kich-ban.md`.

---

## a. Chẩn đoán

### a1. Vì sao engine cứng

| # | Chỗ cứng | File / hàm | Hậu quả |
|---|---|---|---|
| 1 | Quy trình cấm đổi bố cục: "chỉ thay chữ và số, không đổi bố cục và chuyển động" | `dung-video/SKILL.md` bước 3 | Chủ đề nào cũng bị ép vào 10 cảnh của ngày tỷ giá – Fed. |
| 2 | Mỗi cảnh là một kịch bản đóng: nội dung, dữ liệu và tọa độ viết chung một chuỗi HTML | mọi `scene-*.js` | Muốn đổi số mục (3 → 6 thẻ) phải viết lại cả cảnh. |
| 3 | Vị trí tuyệt đối theo px, không đo chữ: tiêu đề `top:480`, nội dung `top:640/660/690`, thẻ chain `[60,640] [200,820] [300,1000]` | `scene-chain.js`, `scene-calendar.js`, `scene-watch.js`, `scene-impact.js` | Tiêu đề 76 px xuống 2 dòng (cao ~167 px) là đè nội dung ở y 640. Đây là lỗi chain hôm nay. |
| 4 | Mũi tên chain là path vẽ cứng `M170 742 …`, `M300 922 …`, không tính từ vị trí thẻ | `scene-chain.js` | Hôm nay đã dời thẻ 2 từ x 200 về 160 nhưng mũi tên vẫn trỏ vị trí cũ. |
| 5 | Cột ngày lịch `min-width:190px`, không đo chữ | `scene-calendar.js` | "25.01.2027" tràn sang chữ sự kiện (lỗi hôm nay, đã nới tay lên 250). |
| 6 | Giá trị thẻ chỉ báo 76 px, không tự co | `scene-watch.js` | Hôm nay phải hạ tay xuống 64 px + `nowrap`. |
| 7 | Không có khái niệm "vật thể tùy chọn": diều hâu nằm cứng trong cảnh `cause` | `scene-cause.js` (`W.hawk`, `.cause-fly`, `.cause-lab`) | Hôm nay phải xóa ruột nhưng vẫn để lại `<g>` rỗng, nhãn rỗng và code bay vô ích. |
| 8 | Cảnh `impact` là hình cảng container vẽ cứng | `scene-impact.js` | Chủ đề cổ phiếu phải viết lại cảnh thành 6 thẻ mã. |
| 9 | `kit.count` chỉ đếm số dương kiểu 25.500 → 25.687 | `scene-hook.js` | Số âm có phần thập phân (−57,77) không đếm được, hôm nay phải bỏ hẳn hiệu ứng đếm, mất chuyển động "A · số đếm" của moodboard. |
| 10 | Nhãn đầu trang ghi cứng "27.11.2026 · bản dựng thử" | `shared.js` → `W.chrome` | Mọi ngày sau sẽ hiện sai ngày và chữ "bản dựng thử" lên sóng nếu quên sửa. |
| 11 | Mốc trục biểu đồ ghi cứng "24.05", tiêu đề biểu đồ không có (chỉ có kick) | `scene-yield.js` → `W.chartCard` | Đổi kỳ dữ liệu là sai mốc. |
| 12 | `scene-dxy.js` dùng `W.chartCard` định nghĩa trong `scene-yield.js` | phụ thuộc chéo | Bỏ cảnh `yield` là `dxy` hỏng. |
| 13 | Độ lệch lưới nền ghi cứng theo thứ tự mẫu (−42, −90, −140, −190, −240, −294, −342, −390) | `render()` từng cảnh | Lưới chạy liền mạch chỉ khi đủ 10 cảnh đúng thứ tự. Hôm nay bỏ yield/dxy nên chain bắt đầu ở giây ~25 (đáng lẽ −150) nhưng lưới nhảy tới −240: giật lưới ở mỗi cú cắt sau flow. |
| 14 | Nhạc và hiệu ứng tiếng gọi cứng `T.yield`, `T.dxy`, nhịp `T.chain + 1.4/2.9/4.4` | `score.js` | Bỏ cảnh là ra `NaN`; hôm nay phải xóa tay dòng `ding`. Thêm thẻ ở chain thì tiếng "thud" lệch. |
| 15 | `scenes.json` sửa tay; bản lưu trong `data/2026-11-27/film/` giống hệt template (vẫn mô tả tỷ giá – Fed, vẫn có yield/dxy, hook 7 giây thay vì 8) | `scenes.json` | Mã nguồn lưu trong dự án không khớp phim đã dựng. Cần sinh tự động từ kịch bản. |
| 16 | Không có tự kiểm tra: tràn dòng, chồng chữ, vùng an toàn, nhãn quần đảo chỉ được soát bằng mắt | `test.html` chỉ chụp một khung | Lỗi chỉ lộ khi anh xem. |

### a2. Bốn chỗ phải chế tay hôm nay, nguyên nhân gốc

| Chỗ chế tay | Nguyên nhân gốc | Engine mới xử lý bằng |
|---|---|---|
| Bỏ diều hâu ở `cause` | Vật thể gắn cứng vào cảnh | Trường `prop` tùy chọn trong beat, mặc định không có |
| Viết lại `impact` thành 6 thẻ mã | Không có component "danh sách mã" | Component `tickers`, tự chọn lưới theo số mục |
| Tiêu đề chain 2 dòng đè thẻ | Vị trí tuyệt đối, không đo chữ | Bố cục dòng chảy (flex) trong vùng nội dung + tự co tiêu đề |
| Nới cột ngày calendar | Cột ngày cố định 190 px | Đo chữ ngày dài nhất rồi đặt độ rộng cột |

### a3. Lỗi phụ phát hiện thêm trong phim 27.11

- **Nhãn Hoàng Sa, Trường Sa ở cảnh `flow`:** gộp thành một khối hai dòng, chữ 18 px, đặt ở `left:440` theo tọa độ điểm Việt Nam, **không neo vào từng cụm đảo**. Outro đã chốt dùng 24 px neo đúng cụm. Cần đưa về cùng quy tắc.
- **Hook lặp số:** "−3,42%" xuất hiện cả ở dòng đơn vị và thẻ cam. Vi phạm tinh thần "một khung một số ngôi sao".
- **Mũi tên flow:** vẫn là 1 đường từ Việt Nam sang Mỹ của mẫu "dòng vốn", nay mang nghĩa "chiều hàng xuất khẩu". Mẫu không có tham số chiều mũi tên.
- **Watermark:** code ghi "Trung Tâm Kinh Doanh Số" (đúng quy chuẩn), nhưng `CLAUDE.md` ghi "MAPS - Kinh Doanh Số". Cần anh chốt một (xem mục f).

### a4. Moodboard có, engine chưa có

| Moodboard | Engine hiện tại |
|---|---|
| **FrameLT:** nội dung xếp **dòng chảy** trong vùng y 420–1180, `flex-direction:column; justify-content:center` | Vị trí tuyệt đối từng phần tử |
| **Spec:** con số ngôi sao đặt gần giao điểm vàng (667, 733); đường vàng ngang y 1187 | Số đặt cứng `top:560`, không neo điểm vàng |
| **Charts:** tiêu đề biểu đồ là **kết luận**, nhãn đỉnh và đáy trên trục, mốc đầu/cuối, dòng nguồn trong thẻ, tối đa 2 đường | Chỉ có kick + số + note; thiếu nhãn đáy, tiêu đề kết luận, mốc tự động |
| **Motion A:** số đếm 3 giây out-expo, vệt cam 1 giây, nhãn bật sau 0,2 giây | Có, nhưng không đếm được số âm, số thập phân, phần trăm |
| **Motion C:** lật giấy 0,4 giây ease-in-out **chỉ ở ranh giới ý** | Không có chuyển cảnh giữa hai ý trong một cảnh |
| **Subtitles D:** con số chính bật thành thẻ cam phía trên phụ đề khi giọng đọc tới số | Chưa có |
| **Materials:** 3 loại giấy (tư liệu #ECEFF4, trích dẫn #F5F1E8, thẻ dữ liệu), 6 vật thể (diều hâu, thước đo kỷ lục, cán cân, tòa nhà cột, tờ lịch, footage nhuộm navy) | Chỉ có diều hâu và cảng; giấy trích dẫn dùng chung màu #ECEFF4 |
| **Materials:** xanh #1FAA59 / đỏ #E5484D chỉ cho cổ phiếu | Không có biến màu tăng/giảm, nên −57,77 điểm và 6 mã lập đáy đều trắng/navy |
| **Materials:** chữ mono chỉ cho nhãn không dấu | Không phân biệt |
| **Motion:** tiếng tick khi số dừng, tiếng giấy khi lật | Tiếng gán theo giây cứng trong `score.js` |

Ghi chú: chính moodboard (Main) viết "mỗi ngày chỉ thay dữ liệu". Đề xuất này **không bỏ** bộ khung cố định đó; nó chỉ đổi đơn vị lắp ghép từ "10 cảnh mẫu" sang "khoảng 12 component trong một ngữ pháp", để dữ liệu nào cũng có hình đúng.

---

## b. Ngữ pháp hình ảnh rút từ moodboard

### b1. Lưới và vùng (áp cho mọi component)

| Vùng | Tọa độ (khung 1080×1920) | Ghi chú |
|---|---|---|
| Đầu khung cố định | logo (60, 300) rộng 254; watermark phải 140, y 318; nhãn đầu trang y 404 | Không component nào được vào |
| **Vùng nội dung** | x 60–960, y **450–1170** (rộng 900, cao 720) | Mọi component đặt trong hộp này bằng flex |
| Tiêu đề khung | đỉnh vùng nội dung | Inter 800, 76 px, **tối đa 2 dòng**, tự co tới 60 px; vẫn tràn thì báo lỗi |
| Thân component | phần còn lại, `justify-content:center` | Nếu có số ngôi sao: kéo tâm số về gần y 733 (giao điểm vàng) |
| Phụ đề | y 1200, 2 dòng | Cố định |
| Nguồn | y 1392 | Cố định |
| Vùng cấm chữ | y < 250, y > 1500, x > 960 | Bản đồ và nền được tràn |

Quy tắc chung:
- Giấy nghiêng 1–2°, bóng `0 28px 60px rgba(0,0,0,.35)` (bản 1080). Góc nghiêng xen kẽ dấu, sinh từ `rng(id)` để ổn định giữa các lần render.
- Chỉ 4 biến màu + `color-mix`; thêm 2 biến `--up` (#1FAA59) và `--down` (#E5484D), **chỉ** dùng khi beat có `market:"stock"`.
- Một khung **một** phần tử `data-star` (số ngôi sao có vệt cam). Số phụ (thẻ chỉ báo, mã) không có vệt cam.
- Chữ trên giấy: tối thiểu 26 px; nhãn kick 26–30 px, in hoa, giãn chữ 3–4 px.
- Tự co chữ: hàm chung `W.fit(el, {max, min, lines})`: giảm cỡ theo bước 4 px cho tới khi số dòng ≤ `lines` và không tràn ngang; chạm `min` vẫn tràn thì gắn `data-err="overflow"`.

### b2. Thư viện component

| Component | Khi nào dùng | Bố cục | Chữ (cỡ · dòng tối đa · tự co) | Chuyển động chuẩn (Motion.dc) |
|---|---|---|---|---|
| **star** · thẻ số ngôi sao | Mở video; một con số chính của ý | Giấy rộng 860, số căn trái, tâm số gần (667, 733); thẻ cam bên dưới | kick 30 · 1 dòng; số 200 px nếu ≤ 7 ký tự, 160 nếu ≤ 9, 120 nếu dài hơn; đơn vị 46 · 1 dòng; thẻ cam 32 · 1 dòng | Giấy trượt vào 0,9 giây out-back nhẹ; **số đếm 3 giây out-expo** (hỗ trợ dấu −, phần thập phân, %, dấu chấm nghìn); vệt cam 1 giây; thẻ bật sau 0,2 giây |
| **quote** · trích báo dựng bằng chữ | Nguồn tin, phát biểu có nguồn | Giấy trích dẫn **#F5F1E8**, rộng 880 | kick tên báo · ngày; câu trích serif 60 px · tối đa 4 dòng, co tới 48; bản dịch/chú thích 32 · 2 dòng | Giấy trượt lên; câu lộ dần 2 giây (clip); highlighter cụm `hl` 0,8 giây |
| **map** · bản đồ Natural Earth | Có quốc gia, khu vực, chiều dòng tiền/hàng | Ảnh rộng 900, có thể tràn mép; tiêu đề trên; ghi chú "minh họa" dưới | Nhãn quốc gia 30–40 px; **nhãn "QĐ. HOÀNG SA (VIỆT NAM)" và "QĐ. TRƯỜNG SA (VIỆT NAM)" 24 px, neo tọa độ cụm đảo do script in ra** | Bản đồ hiện 1 giây, đẩy máy 1,04; mũi tên vẽ dần 2,2 giây theo `from`/`to`; vòng sóng tại điểm đích |
| **line** · biểu đồ đường | Chuỗi dữ liệu thật ≥ 8 điểm | Thẻ giấy rộng 900; tiêu đề kết luận; số cuối; plot 812×300 | kick 1 dòng; tiêu đề kết luận 44 · 2 dòng; số 120; nhãn đỉnh/đáy 28; mốc đầu/cuối lấy từ `dates` | Đường vẽ 1,2–4 giây; nhãn đỉnh hiện ở giữa; highlighter phủ `tail` điểm cuối; điểm cuối nhấp cam. Tối đa 2 đường |
| **bars** · biểu đồ cột | So sánh 3–8 giá trị (khối ngoại theo phiên, thanh khoản) | Như `line` | Nhãn cột 26 · 1 dòng, co tới 22; số trên đỉnh cột | Cột mọc lần lượt 0,15 giây/cột; cột được nhắc tô cam (hoặc xanh/đỏ nếu cổ phiếu) |
| **chain** · chuỗi nhân quả / dòng thời gian | 2–4 bước nối nhau | Thẻ bậc thang: lề trái lần lượt 0 → giữa → phải (như FrameLT k6); mũi tên **tính từ cạnh thẻ đã đo** | nhãn nhỏ (ngày hoặc 01, 02) 26; câu 54 · 1 dòng, co tới 44; vẫn dài thì 2 dòng | Thẻ rơi 0,7 giây/thẻ, cách 1,5 giây; mũi tên vẽ 0,6 giây sau mỗi thẻ; tiếng "thud" theo từng thẻ |
| **tickers** · danh sách mã | 2–9 mã cổ phiếu, có thể kèm % | Lưới tự chọn: 2–3 mã → 1 hàng; 4 → 2×2; 5–6 → 3×2; 7–9 → 3×3 | Mã 72 px, co tới 56; dòng phụ (% , giá) 32 với màu tăng/giảm | Thẻ thả lần lượt 0,25 giây; ghi chú hiện cuối |
| **calendar** · lịch sự kiện | Mốc đã công bố (thay cho "kịch bản dự báo") | Giấy 900, băng cam "LỊCH SỰ KIỆN", 1–4 hàng | Cột ngày = độ rộng chữ ngày dài nhất + 30 px; sự kiện 40 · 2 dòng; "Chưa có ngày" hợp lệ, `[Ngày]` bị chặn | Tờ lịch ngày hôm nay lật 0,7 giây; các hàng trượt vào cách 0,4 giây |
| **watch** · bảng chỉ báo | Cảnh "cần theo dõi" (bắt buộc dòng tuân thủ) | 2–4 thẻ, chia đều chiều cao | nhãn 40 · 1 dòng; giá trị 76 → co tới 52, không xuống dòng | Thẻ trượt từ trái 0,4 giây/thẻ; lần lượt nổi lên theo phụ đề |
| **compare** · trước / sau | Hai giá trị cùng đơn vị (35% → 20%, đỉnh → hiện tại) | Hai giấy cạnh nhau hoặc chồng dọc nếu chữ dài; mũi tên cam giữa | số 120 · 1 dòng, co tới 88; nhãn 30 · 2 dòng | Giấy A vào, mũi tên vẽ, giấy B vào; **giá trị đang nói** mang vệt cam (là số ngôi sao) |
| **gauge** · thước đo kỷ lục (vật thể) | Có kỷ lục với mốc cũ có nguồn | Cột cam vượt vạch mốc | nhãn 26 | Cột dâng, vượt vạch thì tick |
| **prop** · vật thể minh họa | Tùy chọn, tối đa 1/ngày (diều hâu, cán cân, tòa nhà cột) | Góc phải trên vùng nội dung, không đè chữ | Nhãn "minh họa" bắt buộc | Lướt chậm, không che số |
| **footage** · ô footage | Khi có footage bản quyền | Khung 900×506, nhuộm navy | Ghi chú 26 | Pan chậm |

Chuyển cảnh: giữa hai beat dùng cắt + whoosh như hiện tại; **lật giấy 0,4 giây ease-in-out** chỉ khi một cảnh chứa 2 ý (beat có `pages`). Không bounce mạnh, không glow.

### b3. Bảng chọn biến thể theo nội dung (engine tự quyết)

| Điều kiện dữ liệu | Engine chọn |
|---|---|
| `items` 2–3 câu ngắn có `date` | `chain` kiểu dòng thời gian (nhãn là ngày) |
| `items` 4 câu | `chain` 2 cột zigzag, thẻ hẹp |
| `tickers` > 9 | chặn, báo "quá nhiều mã, gộp nhóm" |
| `series` có ≥ 8 điểm | `line`; < 8 điểm hoặc rời rạc theo phiên | `bars` |
| tiêu đề > 2 dòng ở 60 px | báo lỗi, đề nghị rút gọn (không tự cắt chữ) |
| `map.countries` có 704 (Việt Nam) | bật bắt buộc 2 nhãn quần đảo |
| không có `star` ở beat có số | lấy số đầu tiên trong `subs` làm ứng viên và cảnh báo |

---

## c. Kiến trúc mới

### c1. Luồng

```
kich-ban.md (anh duyệt)
   └─► beats.json   (AI viết cùng lúc với kịch bản; mỗi dòng bảng kịch bản = 1 beat có kiểu)
         └─► dung-phim.ps1 (PowerShell 5.1)
               ├─ kiểm tra schema, tổng 75–90 giây, outro cuối, ngày dạng dd.MM, từ cấm
               ├─ sinh scenes.json (id, name, dur, desc lấy từ beat)
               ├─ sinh scene-<id>.js: mỗi file 1 dòng  kit.scene('<id>', W.beat('<id>'))
               ├─ ghép lib/*.js → shared.js (một file, Motion đã nạp sẵn)
               ├─ chép beats.json, logo, scene-outro.js nguyên văn
               └─ sinh cue âm thanh vào score.js từ mốc của component
         └─► kiem-tra.ps1
               ├─ msedge --headless --screenshot từng beat ở 2–3 mốc → ghép 1 ảnh tờ duyệt
               └─ msedge --headless --dump-dom → đọc <pre id="audit"> → in lỗi
```

### c2. Một scene tổng quát hay sinh nhiều file?

Chọn **lai**: một hàm tổng quát `W.beat(id)` trong `shared.js` đọc `beats.json` (qua `kit.module('beats.json')`, giống cách đang đọc `logo-text.txt`), còn mỗi `scene-<id>.js` chỉ là stub 1 dòng để Motion nhận cảnh.
- Lợi: không còn chép-sửa 10 file; sửa component một chỗ là cả phim theo; beat lạ vẫn chạy.
- Thoát hiểm: beat có `"kind":"custom"` thì generator không ghi đè `scene-<id>.js` viết tay.
- Outro giữ nguyên `scene-outro.js` đã chốt, không qua `W.beat`.

### c3. Schema beat (gọn)

```json
{
  "date": "27.11.2026",
  "beats": [
    {
      "id": "b1", "kind": "star", "dur": 8, "market": "stock",
      "head": null,
      "star": { "kick": "VN-Index · phiên 26.11.2026", "value": "−57,77", "unit": "điểm · đóng cửa 1.629", "tag": "Giảm trong một phiên", "count": true, "dir": "down" },
      "subs": ["VN-Index mất 57,77 điểm", "trong phiên 26.11.2026"],
      "source": "Nguồn: CafeF · phiên 26.11.2026",
      "prop": null, "verified": true
    },
    { "id": "b4", "kind": "chain", "dur": 10, "head": "Hai ngày, ba diễn biến",
      "items": [ { "label": "25.11", "text": "USTR kết luận sơ bộ" },
                 { "label": "26.11", "text": "Bộ Công Thương họp báo" },
                 { "label": "26.11", "text": "VN-Index −3,42%", "star": true } ],
      "subs": ["Ba diễn biến", "trong hai ngày 25–26.11"], "source": "Nguồn: Thanh Niên, CafeF · 25–26.11.2026" },
    { "id": "b5", "kind": "tickers", "dur": 7, "market": "stock", "head": "6 mã VN30 lập đáy mới của năm 2026",
      "items": ["VCB", "BID", "FPT", "HPG", "LPB", "MBB"], "note": "giá đóng cửa thấp nhất từ đầu năm 2026, phiên 26.11",
      "subs": ["6 mã VN30 lập đáy mới", "của năm 2026"], "source": "Nguồn: CafeF · phiên 26.11.2026" },
    { "id": "b3", "kind": "map", "dur": 8, "head": "Thuế đề xuất tối đa 35%, có thể còn 20%",
      "map": { "img": "ne-flow.png", "countries": [704, 840], "arrows": [{ "from": "VN", "to": "My" }], "note": "mũi tên minh họa chiều hàng xuất khẩu" },
      "subs": ["Mức thuế có thể giảm", "về 20% khi có thỏa thuận"], "source": "Nguồn: Thanh Niên · 26.11.2026 · Bản đồ: Natural Earth" },
    { "id": "outro", "kind": "outro", "dur": 16 }
  ]
}
```

Trường chung: `id, kind, dur, head, subs[2], source, prop, market, verified`. Trường riêng theo `kind`: `star{}`, `quote{outlet,date,text,hl,note}`, `series{data[],dates[],peak,tail,title}`, `items[]`, `rows[{date,text}]`, `tiles[{label,value}]`, `compare{a,b}`, `map{}`. Tọa độ điểm bản đồ lấy từ file `.points.json` do `natural-earth-map.ps1` in ra (đề xuất thêm), không gõ tay.

### c4. Engine trong trình duyệt

- `W.beat(id)` → trả `{init, render}`: dựng `backdrop`, `chrome(date từ beats.json, source)`, hộp vùng nội dung flex, gọi component theo `kind`, `W.subs`.
- Mỗi component trả `{el, cues:[{t,fx}], timeline(t)}`; `cues` để generator sinh tiếng (tick khi số dừng, thud khi thẻ rơi).
- `W.fit`, `W.countFmt(el, t, a, b, "−57,77")` (tự đếm, giữ dấu, phần thập phân, định dạng vi-VN), `W.gridAt(tStart)` = −6 × giây bắt đầu tuyệt đối (sửa lỗi giật lưới).
- Đo chữ trong `init` sau `document.fonts.ready` nếu có; không thì đo đồng bộ (font fallback đã đủ dấu).

### c5. Tự kiểm tra (`W.audit`, chạy trong `test.html`, ghi JSON vào `<pre id="audit">`)

| Kiểm tra | Cách làm | Mức |
|---|---|---|
| Tràn dòng | phần tử chữ có `scrollWidth > clientWidth` hoặc số dòng (cao ÷ line-height) > `lines` | Lỗi |
| Chồng chữ | giao nhau của `getBoundingClientRect` giữa các phần tử `[data-box]` ở trạng thái cuối cảnh (trừ nền, bản đồ) | Lỗi |
| Vùng an toàn | mọi phần tử chữ phải trong x 60–960, y 250–1500 (dung sai 6 px cho giấy nghiêng) | Lỗi |
| Hoàng Sa, Trường Sa | beat `map` có 704 → phải có đúng 2 nhãn với chữ chuẩn, mỗi nhãn cách tâm cụm ≤ 80 px, không có `circle`/nét đứt quanh cụm | Lỗi chặn |
| Một số ngôi sao | đếm `[data-star]` = 1 (beat `watch`, `tickers` cho phép 0) | Lỗi |
| Phụ đề | 2 dòng, mỗi dòng ≤ 24 ký tự, không cắt giữa số | Lỗi |
| Ngày | regex `\d{1,2}/\d{1,2}` trong chữ hiện trên hình | Lỗi |
| Từ cấm / tuân thủ | "hàng đầu", "số 1", "nên mua", "giá mục tiêu"…; beat `watch` phải có dòng "Thông tin tham khảo, không phải khuyến nghị đầu tư" | Lỗi chặn |
| Lặp số | cùng một số xuất hiện 2 lần trong một khung (như −3,42% ở hook hôm nay) | Cảnh báo |
| Chỗ giữ chỗ | `[Ngày]`, `[NN]`, chuỗi rỗng | Lỗi chặn |
| Tổng thời lượng | 75–90 giây, outro cuối | Lỗi (kiểm ở PowerShell) |
| Màu | xanh/đỏ chỉ khi `market:"stock"` | Cảnh báo |

---

## d. Cố định và linh hoạt

| GIỮ CỐ ĐỊNH (không component nào được đổi) | ĐƯỢC LINH HOẠT theo nội dung |
|---|---|
| Khổ 1080×1920, 30 fps, tổng 75–90 giây | Số beat (6–10), thứ tự beat, thời lượng mỗi beat trong 6–10 giây |
| Bộ màu MAPS Navy 4 biến (+ xanh/đỏ chỉ cho cổ phiếu) | Loại component cho từng ý |
| Nền navy lưới 72 px + hạt nhiễu, lưới trôi liên tục | Số mục trong component (2–9), lưới chọn theo số mục |
| Logo (60, 300) rộng 254, watermark, nhãn đầu trang (ngày lấy từ beats.json) | Cỡ chữ trong khoảng min–max của từng component |
| Phụ đề karaoke moodboard: 2 dòng, 51 px, y 1200, cam/trắng/xanh xám | Vị trí dọc của thân component trong vùng y 450–1170 |
| Dòng nguồn y 1392 | Góc nghiêng giấy (±1–2°, xen kẽ) |
| Vùng an toàn 250 trên / 420 dưới / 120 phải | Có hay không vật thể minh họa (tối đa 1/ngày) |
| Outro bản đồ phẳng đã chốt, chép nguyên văn | Chiều mũi tên, quốc gia tô trên bản đồ |
| Chất liệu: giấy tư liệu, giấy trích dẫn, highlighter cam | Có lật giấy giữa 2 ý trong cùng cảnh hay không |
| Một khung một số ngôi sao; mỗi ý 6–8 giây | Biểu đồ đường hay cột |
| Easing: out-expo vào cảnh, ease-in-out lật giấy, không glow | Hiệu ứng tiếng (sinh theo cue component) |
| Hoàng Sa, Trường Sa trên mọi bản đồ có Việt Nam | |
| Danh sách cấm (Bò/Gấu, đồng xu, tờ tiền, người thật…) | |

---

## e. Kế hoạch triển khai (bước nhỏ, chỉ PowerShell 5.1 + Edge)

Làm trong thư mục mới `engine-v2/` ở gốc dự án; chỉ chép sang `.claude/skills/dung-video/template/` khi anh duyệt.

Lệnh kiểm tra chung (thêm cờ để đọc file cục bộ):
```powershell
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
& $edge --headless --disable-gpu --allow-file-access-from-files --hide-scrollbars --window-size=540,960 --virtual-time-budget=4000 --screenshot="out\b4-t80.png" "file:///D:/MAPS%20-%20ban%20tin/engine-v2/film/test.html#b4-t80"
& $edge --headless --disable-gpu --allow-file-access-from-files --virtual-time-budget=4000 --dump-dom "file:///.../test.html#audit" > out\audit.html
```

| Bước | File | Việc | Kiểm tra |
|---|---|---|---|
| 1 | `engine-v2/test.html`, `engine-v2/kiem-tra.ps1` | Nâng `test.html`: đọc `beats.json`, hỗ trợ `#<id>-t<giây×10>` và `#audit` (chạy mọi beat ở mốc cuối). `kiem-tra.ps1` chụp mỗi beat 2 mốc, ghép tờ duyệt bằng `System.Drawing`, đọc `<pre id="audit">` từ `--dump-dom` | Render lại 8 cảnh 27.11 hiện tại → tờ duyệt giống `preview-8-canh.png` |
| 2 | `engine-v2/lib/core.js` | `W.chrome` nhận ngày; `W.zone` (vùng nội dung flex); `W.fit`; `W.gridAt`; `W.countFmt` | Ảnh hook với "−57,77" có số đếm; ảnh tiêu đề 2 dòng tự co không đè |
| 3 | `lib/c-star.js`, `lib/c-quote.js` | Chuyển hook, cause sang component; `prop` tùy chọn | `beats-test.json` gồm số ngắn/dài/âm, câu trích 2 và 4 dòng → 0 lỗi audit |
| 4 | `lib/c-chain.js`, `lib/c-tickers.js`, `lib/c-calendar.js`, `lib/c-watch.js` | Mũi tên tính từ rect; lưới mã theo số mục; cột ngày đo chữ; giá trị tự co | Ca biên: chain 2 và 4 thẻ; 2, 6, 9 mã; ngày "Chưa có ngày"; giá trị "16.000+ tỷ" |
| 5 | `lib/c-line.js`, `lib/c-bars.js`, `lib/c-compare.js` | `line` theo Charts (tiêu đề kết luận, đỉnh/đáy, mốc từ `dates`); thêm `bars`, `compare` | Ảnh DXY 6 tháng khớp moodboard Charts; ảnh 35% → 20% |
| 6 | `lib/c-map.js` + đề xuất cờ `-PointsOut` cho `natural-earth-map.ps1` | Nhãn quần đảo 24 px neo theo tọa độ script in ra; mũi tên theo `from`/`to` | Audit Hoàng Sa/Trường Sa đạt; soát mắt ảnh flow |
| 7 | `lib/audit.js` | Toàn bộ bảng c5 | Cố ý cài lỗi (tiêu đề 3 dòng, ngày `27/11`, thiếu nhãn đảo) → audit bắt đủ |
| 8 | `engine-v2/dung-phim.ps1` | beats.json → scenes.json, stub `scene-*.js`, ghép `shared.js`, cue `score.js` (bỏ tham chiếu cảnh vắng mặt) | Chạy cho 27.11: phim 76 giây, lưới không giật, không `NaN` trong score |
| 9 | `data/2026-11-27/beats.json` | Dựng lại ngày 27.11 bằng engine mới, không sửa tay | So tờ duyệt cũ/mới, audit 0 lỗi |
| 10 | `data/<ngày thử>/beats.json` | Thử chủ đề khác hẳn (ví dụ bản tỷ giá – Fed 10 nhịp và một chủ đề lãi suất trong nước) | Không chế tay; ghi số phút dựng |
| 11 | `.claude/skills/dung-video/SKILL.md`, `template/` | **Sau khi anh duyệt:** thay bước 3 bằng "viết beats.json → dung-phim.ps1 → kiem-tra.ps1"; cập nhật quy chuẩn nếu anh chốt thêm | Đọc lại skill, chạy một ngày thật |

Ước lượng: bước 1–2 một phiên; 3–7 hai đến ba phiên; 8–10 một phiên.

---

## f. Rủi ro và điểm cần anh quyết

### Rủi ro
- **Trình phát Motion chưa kiểm chứng 2 điều:** `kit.module('beats.json')` đọc được file JSON hay chỉ `.txt`; và có nạp được nhiều file thư viện không. Giảm rủi ro: ghép tất cả vào `shared.js`, và nếu cần đổi `beats.json` thành `beats.txt`. Kiểm ở bước 1 trên một phim thử.
- **Đo chữ phụ thuộc font:** headless Edge và trình phát Motion phải cùng font (Inter qua Google Fonts). Font về muộn thì đo sai. Giảm rủi ro: chờ `document.fonts.ready`, chừa biên 5%.
- **Linh hoạt quá thành lạc phong cách:** khóa bằng danh sách component đóng, khoảng cỡ chữ min–max, và audit. Không cho AI viết CSS tự do trong beat.
- **`ConvertFrom-Json` của PowerShell 5.1** đọc tiếng Việt cần `Get-Content -Encoding UTF8 -Raw`; ghi ra phải `Out-File -Encoding utf8`. Đã biết, đưa vào script.
- **Phụ thuộc phim trên claude.ai:** mã lưu trong `data/<ngày>/film/` hiện có thể lệch phim thật (ví dụ `scenes.json` 27.11). Generator sẽ là nguồn duy nhất.

### Cần anh quyết (trắc nghiệm)
1. **Watermark:** A. "Trung Tâm Kinh Doanh Số" (quy chuẩn, code hiện tại) · B. "MAPS - Kinh Doanh Số" (CLAUDE.md).
2. **Vùng an toàn dưới:** A. 420 px (quy chuẩn) · B. 480 px (bảng Spec của moodboard).
3. **Màu tăng/giảm cho chỉ số cổ phiếu** (VN-Index, mã VN30): A. dùng đỏ #E5484D / xanh #1FAA59 như Materials · B. giữ trắng/navy.
4. **Ai chọn component:** A. AI ghi `kind` trong beats.json, anh duyệt cùng kịch bản · B. engine tự suy từ dữ liệu, AI chỉ ghi dữ liệu.
5. **Mức linh hoạt:** A. chỉ component trong thư viện · B. cho phép beat `custom` viết tay khi cần (đánh dấu rõ trên tờ duyệt).
6. **Font nhãn nhỏ:** A. Roboto Mono (quy chuẩn) · B. IBM Plex Mono (moodboard, chỉ chữ không dấu). Cả hai đều cần thử chữ có dấu trước.
7. **Phạm vi bước 11:** cho em sửa `dung-video/SKILL.md` bước 3 và template sau khi bước 9–10 đạt? A. Có · B. Để anh xem tờ duyệt trước.
