---
name: mas-ci-dung-deck
description: "Dựng, soát và xuất PDF deck báo cáo cạnh tranh CI của MAS (1920×1080): sinh trang bảng, biểu đồ từ JSON, soát chữ tràn."
---

# Dựng deck CI

Deck là một thư mục `project/` gồm:
- các trang `*.dc.html`, mỗi trang 1920×1080;
- `canvas.json`, chứa thứ tự, tiêu đề và vị trí trên lưới canvas.

Bản chuẩn (nếu máy có) là `docs/mirae-asset/ci-deck/project/` (73 trang, Q3/2026). **Coi bản đó là chỉ đọc** trừ khi người dùng bảo sửa chính nó. Đợt mới thì sao sang thư mục khác rồi làm ở đó.

Các file tham chiếu:
- `references/cau-truc-deck.md`: danh mục 73 trang, chương, trang mẫu nên sao cho từng kiểu nội dung, và ánh xạ sang khung 10 phần.
- `references/dinh-dang-json.md`: định dạng JSON đầu vào cho `table.py`, `viz.py`, `applyfix.py`, `relayout.py`.
- Design token: deck CI dùng **token chung MAS** (cam `#F58220`, navy `#043B72`, chữ phụ `#48535B`, Noto Sans), giống với mọi kế hoạch và đề xuất. Bảng đầy đủ ở skill `mas-tai-lieu` (`references/design-system.md`, `components.md`); bảng gốc ở skill `mas-ke-hoach` (`references/design-mas.md`).
  - Bộ màu CI cũ (`#F2762A`, `#1B3A6B`, Open Sans) đã bỏ hẳn ngày 04.12.2026. Không dùng lại.
  - Chữ trên khối cam luôn màu đen.
  - Trước khi xuất, chạy `scripts/doi_token.py --kiem "$CI_PROJECT"`. Kết quả phải là "không có" mã ngoài token.

## Script

Mọi script đọc thư mục deck từ biến môi trường `CI_PROJECT`.

| Script | Việc |
|---|---|
| `scripts/table.py <pages.json>` | Sinh trang bảng: header, hàng công ty, hàng `top` nhấn navy, hàng Mirae Asset nhấn cam, 3 thẻ nhận định, dòng nguồn |
| `scripts/viz.py <pages.json>` | Sinh trang bảng có biểu đồ: cột `text`, `bar`, `div` (âm dương), `spark` (xu hướng nhiều kỳ), `heat` (● ◐ –), `tier` (0–3) |
| `scripts/merge_rows.py <trang.json> <hang_moi.json> <ra.json>` | Gộp hàng mới theo thứ tự 14 công ty cố định, báo công ty còn thiếu |
| `scripts/applyfix.py <fix.json>` | Áp danh sách `{"file","find","replace"}`. Trang sinh từ `viz.py` thì sửa ở JSON nguồn (đặt `CI_VIZ_JSON=a.json,b.json`) |
| `scripts/relayout.py <order.json>` | Ghi lại `canvas.json` theo thứ tự mới: 3 trang mỗi hàng, x = 0/2000/4000, y bước 1200 |
| `scripts/audit.py [trang…]` | Soát chữ bị cắt, tràn lề, chữ đè chữ, dấu ba chấm |
| `scripts/topdf.py <ra.pdf> [trang…]` | Xuất PDF 1920×1080 theo thứ tự `canvas.json`: font Noto Sans nội bộ (`assets/fonts`), logo SVG, Chrome hoặc Edge |
| `scripts/doi_token.py [--kiem] <file/thư mục>` | Đổi mã màu ngoài token sang token chung, Open Sans sang Noto Sans, chữ trắng trên khối cam sang đen. Chạy với `--kiem` thì chỉ báo, không sửa |

Ví dụ chạy trên Windows (Bash):

```bash
export CI_PROJECT="<thư mục đợt mới>/project" PYTHONIOENCODING=utf-8
S="F:/MAPS/.claude/skills/mas-ci-dung-deck/scripts"
python "$S/table.py" ch04.json && python "$S/audit.py" PhaiSinh.dc.html
python "$S/topdf.py" "<thư mục đợt mới>/Competitive-Intelligence-MAS-Q4-2026.pdf"
```

Cần cài `pypdf`. Các script đã thử trên máy này với Chrome tại `C:\Program Files\Google\Chrome\Application\chrome.exe`.

## Quy trình

1. **Dựng khung.**
   - Đợt mới: sao `ci-deck/project` sang thư mục đợt mới.
   - Viết `order.json` (mẫu `assets/order-Q3-2026.json`) và chạy `relayout.py`.
2. **Trang bảng và biểu đồ**: viết JSON theo `references/dinh-dang-json.md`, rồi chạy `table.py` hoặc `viz.py`.
   - Mẫu trang lấy từ project nếu có `PhiTuGiaoDich.dc.html` hoặc `EKYC.dc.html`; nếu không thì lấy `assets/templates/`.
3. **Trang tự do** (bìa, bìa chương, hồ sơ công ty, tóm tắt, khuyến nghị):
   - sao trang mẫu gần nhất (xem `references/cau-truc-deck.md`) rồi sửa nội dung;
   - giữ nguyên thanh cam 11px trên cùng, logo góc phải, nhãn số chương, dòng NGUỒN và số MỤC cuối trang;
   - mọi phần tử định vị tuyệt đối trong khung 1920×1080, lề 95px.
4. **Sửa nhỏ**: ghi `fix/fNN.json` rồi chạy `applyfix.py`. Không sửa tay rải rác, để mọi thay đổi đều có vết.
5. **Soát**:
   - chạy `audit.py` cho các trang mới hoặc đã sửa và sửa đến khi sạch;
   - xuất PDF, render vài trang ra ảnh (PyMuPDF: `fitz`) và xem bằng mắt: gãy dòng xấu, số tách khỏi đơn vị, bảng quá dày.
6. **Xuất PDF**: `topdf.py`. Script cảnh báo trang nào in ra quá một trang, nghĩa là nội dung tràn khổ.
7. **Chia sẻ dạng canvas** (nếu người dùng muốn link):
   - dùng Artifact tool, kiểu Design, như hướng dẫn trong `skill-mas-tai-lieu/SKILL.md`;
   - logo phải tải lên làm asset của artifact mới, vì id `/_blob/…` khác nhau giữa các artifact;
   - artifact mặc định ở chế độ riêng tư.

## Quy tắc trình bày (rút từ bản Q3/2026)

- **Tiêu đề phụ (h2)** là tên chủ đề.
- **Câu đậm đầu lede** là kết luận có số. Ví dụ: "VPS và DNSE chiếm 60,40% phái sinh Q3/2026, MAS 1,39% ở hạng 9".
- **Hàng Mirae Asset:**
  - luôn ở cuối bảng;
  - nền `#FFF4EA`, tên màu `#CB6015`;
  - là chỗ duy nhất có màu cam đậm.
- **Hàng `top`** (công ty dẫn đầu) in đậm chữ đen; trong `viz.py`, thanh của công ty `lead` có màu navy.
- **Ba thẻ nhận định** cuối trang, theo thứ tự:
  1. xám: mẫu hình thị trường;
  2. cam: "VỊ TRÍ CỦA MAS";
  3. navy đậm: đối chiếu hoặc việc cần theo dõi.
  
  Dùng `**…**` để in đậm số trong thẻ.
- **Số kiểu Việt Nam:** dấu phẩy thập phân, dấu chấm hàng nghìn. Đơn vị đi liền số: "1.000đ", "3,03%", "200 N".
- **Dòng NGUỒN:** viết hoa, có ngày đọc. Ví dụ: "NGUỒN: HNX QUA VNECONOMY 10.2026 · BIỂU PHÍ CÁC CÔNG TY THU THẬP 11.2026".
- **Bảng:**
  - từ 11 hàng trở lên thì script tự giảm cỡ chữ;
  - quá 14 hàng thì tách thành hai trang.
- **Ô thiếu số** ghi "Chưa xác minh" hoặc "Ngoài top 10". `viz.py` tự bỏ thanh cho các ô này.

## Deck kế hoạch dựng theo kiểu CI (ví dụ Kế hoạch Kinh doanh số 2027)
Deck kế hoạch trình lãnh đạo **không** theo quy tắc của deck CI ở trên: không dòng NGUỒN, không lede, không bìa chương. Làm theo mục "Trình bày gọn" trong skill `mas-ke-hoach`, gồm:
- chỉ theo quý;
- số tổng;
- mỗi trang chỉ h1 và h2;
- không chú thích nhỏ;
- dùng "tài khoản active".

Bản mẫu nằm ở `dau-ra/2026-12-03_ke-hoach-nhan-su-2027/kd-ci/tools` (`ci_kit.py` + `build_*.py` + `assemble.py`):
- **Bỏ lede và dòng nguồn:** `page()` đã tắt sẵn. Tham số `lead_b`, `lead`, `source` vẫn nhận nhưng không in ra.
- **Bỏ bìa chương:** `save()` bỏ qua các trang có số trong `CH`. Hàm `nn()` đổi số trang, `remap()` đánh lại mọi chỗ "trang NN", chân trang "NN / TOTAL" và mục lục.
- **Dựng lại sạch:** xóa `project/*.dc.html` và `tools/_titles.txt`, chạy 4 file `build_*.py`, `assemble.py`, rồi `audit.py` và `topdf.py`.
- **Sửa nội dung:** viết script `rep()` có assert đúng 1 lần thay, sao lưu `tools/*.py` trước khi sửa. Anh bảo chỉ sửa nội dung thì giữ nguyên thành phần trang.
- **Thêm trang mới:**
  - Bản mẫu đánh số trang theo hệ 51 trang. Muốn chèn trang thì chọn số chưa dùng, rồi dời số các trang phía sau. Ví dụ trang Bổ nhiệm là 50, Đề xuất phê duyệt dời sang 51, Cảm ơn dời sang 52.
  - Sửa cùng lúc tên file `save('NN_...')`, tham số `page(muc, NN, ...)` hoặc `cover(NN, ...)`, khoảng trang của mục trong `SECTIONS`, `TOTAL`, mục lục chương (`desc` trong `build_01.py`) và mọi chỗ "trang NN" gõ tay (ví dụ trên bìa).
  - `assemble.py` phải báo "thiếu: [] ; trùng: []".
- **Bỏ trang vĩnh viễn:** thêm số trang vào `CH` và giảm `TOTAL`. `remap()` sẽ in `!! tham chiếu tới trang đã bỏ` nếu còn chỗ trỏ tới trang đó, phải sửa hết.
- **Soát hình sau mỗi lần dựng:** dùng pymupdf render các trang vừa sửa ở 60 dpi rồi xem bằng mắt. Audit phải báo 0 trang lỗi (trang bậc thang lộ trình có OVERLAP cố ý đã bỏ khỏi deck).
- **Bàn giao:**
  - chuyển bản cũ vào `ban-giao/_ban-cu/` với tên `<tên>_vNN_<lý-do>.pdf/.pptx`;
  - chép `KeHoach2027_CI.pdf` sang `ban-giao`;
  - xuất PPTX ảnh bằng `python -X utf8 scripts/xuat_pptx_anh.py <pdf> <pptx>`.
- **"Làm đẹp hơn" thì chỉ đổi design, giữ nguyên chữ và số.** Bộ thành phần đã dùng được:
  - (avatar tròn chữ tắt: anh đã bỏ, không dùng lại cho trang bổ nhiệm);
  - khối navy có `rings()`;
  - dải cam ở chân trang, chữ đen (tối đa một khối cam lớn mỗi trang);
  - thanh tỷ trọng navy/cam.
