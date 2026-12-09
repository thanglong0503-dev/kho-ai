# Rút kinh nghiệm: từ kịch bản tới video có giọng (bản tin 30.11, làm ngày 01.12.2026)

## Đối soát: lần này mất thời gian ở đâu

| # | Chỗ chậm / lỗi | Mất khoảng | Nguyên nhân gốc | Đã sửa / quy tắc mới |
|---|---|---|---|---|
| 1 | Thu giọng Vbee từng đoạn | 30 phút | 9 lần tạo, mỗi lần ~2–3 phút, phải xong lần trước mới tạo được lần sau; thanh tiến độ hay đứng ở 0%, phải tải lại trang | **Gộp một lần:** 8 đoạn nội dung trong một lần tạo, cách nhau `<break time=3s/>` (nút "Thêm khoảng nghỉ" → 3s), rồi `engine-v2/tach-giong.ps1` cắt thành 01…08. Outro tạo riêng vì khác tốc độ. Còn 2 lần tạo, khoảng 5 phút. |
| 2 | Outro thu 3 lần | 10 phút | Không tính trước: 82 tiếng ở 1.0x ra 19,9 giây; 1.25x có 3 khoảng nghỉ 0,5 giây vẫn 16,7 giây (Vbee không tăng tốc khoảng nghỉ) | Cấu hình chốt: outro **1.25x, không chèn khoảng nghỉ** (gõ 1.25 vào ô tốc độ; menu chỉ tới 1.15x), ra 15,4 giây. Đổi lời outro thì tính trước: số tiếng ÷ 5,9 tiếng/giây ≤ 15,5 giây. |
| 3 | Bấm "Tạo audio" bị "Đã có lỗi xảy ra" | 2 phút | Bấm khi trang còn "Đang lưu…" | Gõ xong đợi khoảng 8 giây rồi mới bấm. |
| 4 | Canh lại toàn bộ phim | 20 phút | Phim dựng theo nhịp ước 4,5 tiếng/giây; giọng Mạnh Dũng 1.1x thật nhanh hơn, khoảng 5,2–6 tiếng/giây | **Đổi thứ tự:** thu giọng ngay sau khi anh duyệt kịch bản, trước khi dựng phim; phim dựng một lần theo giọng thật (`dung-phim-storyboard.ps1` đọc `"giong"` trong `phim.json`). |
| 5 | Phụ đề lệch giọng (k07 trễ 0,93 giây; vài trang 0,2–0,35 giây) | phát hiện sau export | Chia trang theo tỷ lệ số tiếng; chữ viết tắt (VnEconomy, VIC…) bị đếm 1 tiếng | **Neo vào quãng lặng thật** trong mp3 (mỗi dấu , . ? ứng với một quãng lặng), giữa hai neo mới chia theo tiếng, có bảng tiếng đọc chữ viết tắt. Chuyển động `data-t` nội suy theo mốc trang. |
| 6 | Outro: phụ đề lệch khoảng 1 giây, câu cuối chồng tên công ty | phát hiện sau export | Mốc phụ đề trong template viết theo nhịp tưởng tượng | Khai `"subs"` và `"ten"` của outro trong `phim.json` theo quãng lặng đo bằng `do-mp3.ps1 -Lang`; hình và chữ outro vẫn giữ nguyên văn. |
| 7 | Export Motion 2 lần | 2 × 11 phút + chờ anh bấm "Lưu tệp" | Lỗi 5 và 6 chỉ thấy khi soát bản đã ghép | **Soát trước khi export:** `engine-v2/kiem-truoc-xuat.ps1` chụp khung tại mọi mốc trang và mốc outro thành một tờ; tờ đạt mới export. Mỗi phim chỉ export **một lần**. |
| 8 | Chờ anh bấm "Lưu tệp" khoảng 20 phút | 20 phút | Hộp xin quyền của claude.ai: Claude không được tự bấm | Báo trước để anh canh: Export mất khoảng 11 phút; em nhắn ngay khi hộp hiện. |
| 9 | Lỗi script khi làm lần đầu | 5 phút | Ghép mp3 bỏ nhầm khung im lặng có chữ "LAME"; PowerShell 5.1 không gọi `.Add` trên danh sách WinRT; msedge ghi cảnh báo ra stderr | Đã sửa trong `ghep-giong.ps1`, `ghep-video.ps1`, `kiem-truoc-xuat.ps1`. |

Tổng: lần này mất khoảng 2 giờ. Theo quy trình mới, phần giọng → video hoàn chỉnh còn khoảng **35 phút**: 5 phút thu giọng, 5 phút dựng và soát, 11 phút export (anh bấm "Lưu tệp"), 1 phút ghép và tự kiểm, cộng thời gian soát bằng mắt.

## Quy trình mới, từ kịch bản tới video (để làm tự động)

1. **Anh duyệt kịch bản** → em xuất lời Vbee (số viết thành chữ) theo từng cảnh.
2. **Thu giọng** (Chrome, Vbee, HN - Mạnh Dũng Tin tức):
   - lần 1: đoạn 01…08 ở 1.1x, cách nhau khoảng nghỉ 3s → tải về → `tach-giong.ps1 -In <file> -Out data\<ngày>\giong -Ten 01,02,...`;
   - lần 2: outro 1.25x, không khoảng nghỉ → `giong\outro.mp3`.
3. **Đo:** `do-mp3.ps1 -Dir data\<ngày>\giong -Lang`. Kiểm số quãng lặng bằng số dấu câu; điền `"giong"` từng cảnh và `"subs"`/`"ten"` cho outro trong `phim.json`.
4. **Dựng:** `dung-phim-storyboard.ps1 -Day` → `ghep-giong.ps1 -Day` (ra `giong-lien.mp3`, `moc.tsv`).
5. **Soát trước export:** `kiem-truoc-xuat.ps1 -Day`; xem tờ kiểm, sửa tới khi đạt.
6. **Đưa lên Motion** (ArtifactData batch), rồi **Export** MP4 1080p 30 fps High → anh bấm "Lưu tệp".
7. **Ghép và tự kiểm:** `ghep-video.ps1 -Day`. Kết quả `xuat\nhip-thi-truong-<ngày>.mp4`, `xuat\kiem.txt` phải ghi "KET QUA: DAT", và `xuat\to-kiem.jpg`.

## Còn có thể cải thiện tiếp

- **Vbee API** (mục "Tích hợp API" của Vbee): thu giọng chạy bằng script, không cần thao tác trên trình duyệt. Cần anh tạo khóa API và lưu vào biến môi trường; Claude không nhập khóa.
- **Âm lượng nhạc nền:** 0,35 anh nghe thấy to quá; đã hạ mặc định xuống 0,15 (`-NhacVol`).
