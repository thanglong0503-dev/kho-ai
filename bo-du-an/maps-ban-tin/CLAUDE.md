# MAPS – Bản tin thị trường

Dự án sản xuất tự động video short dọc hằng ngày cho Chứng khoán Mirae Asset Việt Nam. Đọc `ban-giao/BAN-GIAO.md` trước để nắm trạng thái và việc còn dở. Mong muốn của anh nằm trong `BRIEF-KENH.md`.

**Quy trình tổng từ tin tới phim: skill `.claude/skills/san-xuat-ban-tin/SKILL.md`** (gọi các skill và agent con theo thứ tự, có điểm dừng chờ anh duyệt).

**Mọi quyết định đã chốt nằm trong `.claude/skills/quy-chuan-maps/SKILL.md`.** Đọc file này trước mọi việc (chọn chủ đề, kịch bản, dựng video, bản đồ, trang duyệt). Chốt thêm điều gì thì cập nhật file đó trước.

## Quy tắc cố định
- Trả lời bằng tiếng Việt, xưng "em", gọi người dùng là "anh". Ưu tiên nhanh, chính xác, ít tốn token.
- Máy chỉ có PowerShell 5.1, chưa có Python, Node.js, FFmpeg. Mọi script viết bằng PowerShell.
- Ngày tháng dùng dấu chấm: 18.12.2007, 27.11. Không viết 18/12/2007. Quý vẫn ghi Q2/2026.
- Mọi bản đồ có Việt Nam phải có quần đảo Hoàng Sa và Trường Sa, cùng màu với đất liền, kèm nhãn "QĐ. HOÀNG SA (VIỆT NAM)" / "QĐ. TRƯỜNG SA (VIỆT NAM)". Không vẽ vòng tròn quanh quần đảo. Riêng bản đồ thế giới để sạch: vẫn vẽ hình đảo, không ghi nhãn.
- Bộ màu MAPS Navy (#03294E, #ECEFF4, #FFFFFF, cam #F58220). Logo đặt thẳng trên nền. Watermark "Trung Tâm Kinh Doanh Số".
- Ảnh, footage thật: tự tìm và tải bằng skill `tim-anh` (giấy phép mở trước, rồi báo chí/Google theo sử dụng hợp lý, có ghi nguồn và kiểm chứng). Mã cổ phiếu kèm logo doanh nghiệp. Người: chỉ lãnh đạo tài chính và nguyên thủ nước ngoài khi tin kinh tế chính thức; cấm hình lãnh đạo Việt Nam (quy chuẩn mục 2). Không đưa số liệu bịa. Không khuyến nghị đầu tư. Không viết "hàng đầu" hay "số 1" khi không có nguồn.
- Giai đoạn đầu anh duyệt kịch bản trước khi dựng. Sau khi duyệt kịch bản, 100% khung hình do Design canvas vẽ (storyboard, số khung theo kịch bản), bám lưới tỷ lệ vàng; anh duyệt storyboard rồi mới dựng. Moodboard đã duyệt là design system, không phải bộ khung: dạng hình mỗi khung suy từ nội dung. Cách vẽ: `.claude/skills/ve-storyboard/SKILL.md`.
- Với bố cục video: luôn soát vùng an toàn (chừa 250 px trên, 480 px dưới, 120 px phải). Render kiểm tra bằng `msedge --headless --screenshot`.
- Phụ đề karaoke theo kiểu moodboard đã duyệt: trọn 2 dòng, 51 px, từ đang đọc màu cam (đã bỏ K06).
- Trang duyệt gửi anh phải xem tốt trên mobile, tablet, desktop. Font đủ dấu tiếng Việt.
- Outro đã chốt (27.11.2026): cảnh `outro` bản đồ phẳng Seoul → TP. Hồ Chí Minh, tổng tài sản theo báo cáo tài chính quý gần nhất. Chép nguyên văn `template/scene-outro.js`.
- Chi tiết dựng video: `.claude/skills/dung-video/SKILL.md`.
