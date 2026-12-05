# Định dạng JSON đầu vào

Mẫu thật nằm ở `assets/mau-table.json`, `assets/mau-viz.json`, `assets/mau-fix.json` và `assets/order-Q3-2026.json`.

## table.py: trang bảng thường

Mỗi file là một danh sách trang:

```json
[{
  "file": "PhaiSinh.dc.html",
  "ch": "04",
  "chname": "SẢN PHẨM VÀ DỊCH VỤ",
  "title": "Chứng khoán phái sinh",
  "headline": "Câu kết luận có số (in đậm)",
  "lede": "Một đến hai câu bối cảnh.",
  "header": ["Công ty", "Thị phần PS Q3/2026", "Phí / HĐ", "Chính sách, ưu đãi"],
  "top": 0,
  "rows": [["VPS", "33,78% · hạng 1", "2.000đ", "…"], ["Mirae Asset", "1,39% · hạng 9", "…", "…"]],
  "cards": [["MẪU HÌNH THỊ TRƯỜNG", "… **26,62%** …"], ["VỊ TRÍ CỦA MAS", "…"], ["ĐỐI CHIẾU", "…"]],
  "src": "NGUỒN: … · …"
}]
```

- **`header`:** cột đầu rộng 220px, các cột sau chia đều.
- **`top`:** chỉ số hàng được nhấn (công ty dẫn đầu). Ghi `-1` nếu không nhấn hàng nào.
- **Hàng `"Mirae Asset"`** tự nhận màu cam.
- **`cards`:** đúng ba thẻ, mỗi thẻ là `[nhãn, nội dung]`. Dùng `**…**` để in đậm.

## viz.py: trang bảng có biểu đồ

```json
[{
  "file": "NoiDung.dc.html", "ch": "07", "chname": "TIẾP THỊ VÀ PHÂN PHỐI",
  "title": "…", "headline": "…", "lede": "…",
  "lead": "KIS",
  "rows": [["SSI", "214 N", "10.790", "2 phiên/tuần", "Clip VTV1"], …],
  "cols": [
    {"h": "Người đăng ký", "t": "bar", "i": 1, "max": 360, "w": 330},
    {"h": "Lượt xem TB", "t": "bar", "i": 2, "w": 330},
    {"h": "Livestream", "t": "text", "i": 3, "w": 300},
    {"h": "Ghi chú", "t": "text", "i": 4}
  ],
  "cards": [[…], […], […]],
  "src": "NGUỒN: …"
}]
```

**Các khóa của một cột:**
- `h`: tiêu đề cột.
- `t`: kiểu cột.
- `i`: chỉ số phần tử trong mỗi hàng (với `spark` và `heat` là danh sách chỉ số).
- `w`: độ rộng (px); bỏ trống thì cột tự giãn.
- `max`: giá trị trục tối đa; bỏ trống thì lấy giá trị lớn nhất.
- `pct`: `true` thì chỉ vẽ thanh khi ô có ký hiệu %.

**Các kiểu cột (`t`):**

| `t` | Nội dung ô | Vẽ |
|---|---|---|
| `text` | chữ | chữ |
| `bar` | số dạng VN ("10.790", "3,03%") | thanh ngang. Mirae Asset màu cam, `lead` màu navy, còn lại xám |
| `div` | số âm hoặc dương | thanh hai phía trục 0. Dương xanh, âm đỏ, Mirae Asset cam |
| `spark` | `i` là danh sách các kỳ | đường xu hướng; ô "Ngoài top 10" bị bỏ |
| `heat` | ký hiệu `●` có, `◐` một phần, `–` chưa | ô màu |
| `tier` | 0–3 | ba vạch mức |

Ô chứa "Ngoài" hoặc "Chưa" không vẽ thanh mà chỉ hiện chữ.

## merge_rows.py: hàng mới

```json
{"PhaiSinh.dc.html": [["SSI", "…"], ["Mirae Asset", "…"]]}
```

## applyfix.py: danh sách sửa

```json
[{"file": "ChanDungSSI.dc.html", "find": "đoạn cũ (khớp chính xác)", "replace": "đoạn mới"}]
```

- Script chỉ thay lần xuất hiện đầu tiên trong mỗi file.
- Các dòng không khớp được in ra ở mục `missed`. Dòng đã áp từ trước cũng hiện ở đây, đó là bình thường.
- Với trang sinh từ `viz.py`, đặt `CI_VIZ_JSON` để sửa ở JSON nguồn, rồi chạy lại `viz.py`.

## relayout.py: thứ tự trang

```json
{"order": [["Main.dc.html", null], ["Chuong00.dc.html", "01 · BÌA CHƯƠNG — Báo cáo điều hành"], ["TomTat.dc.html", "01.1 · Executive Summary"]]}
```

- `null` giữ nguyên tiêu đề cũ trong `canvas.json`.
- Trang không có trong danh sách sẽ bị gỡ khỏi `canvas.json`, nhưng file `.dc.html` không bị xóa.
