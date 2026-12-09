---
name: maps-ban-tin-project
description: "Mục tiêu, quyết định đã chốt, các file và artifact quan trọng của dự án tự động hóa kênh video MAPS – Bản tin thị trường"
metadata:
  node_type: memory
  type: project
  originSessionId: ac8c9fdc-b703-461f-b06d-036cb7f666fb
  modified: 2026-11-27T03:58:43.852Z
---

Người dùng (xưng "anh", nói tiếng Việt, làm ở Mirae Asset Securities VN) đang xây dựng pipeline tự động từ A đến Z cho kênh video short **MAPS – Bản tin thị trường**: đăng 9h30, video 75–90 giây, khổ 1080×1920.

Mọi mong muốn của anh đã được chốt trong `BRIEF-KENH.md` ở thư mục gốc dự án. Đọc file này trước khi sửa skill hoặc dựng video.

Các skill nằm trong `.claude/skills/`:
- `tim-tin`: script PowerShell lấy tin.
- `chon-chu-de`: chọn chủ đề cùng Hội đồng gồm 3 agent `.claude/agents/hd-*.md`.
- `dung-video`: bản tạm, có template phim Motion trong `template/`.

Các artifact:
- Bản dựng thử đã duyệt: https://claude.ai/artifact/Xyi8QG9V4eUbie1oWnywYU
- Moodboard: https://claude.ai/artifact/WYRTYBqkmiyXTUL8U5varK
- Brand guideline masvn.com: https://claude.ai/artifact/PyEc66ngAq1YRuXkWDKdsx

Bài học (27/11/2026):
- Anh phản đối việc chọn tin đã cũ từ chiều hôm trước. Cửa sổ lấy tin là 22h tối hôm trước đến 8h sáng.
- Anh thích chủ đề giải thích chuỗi tác động.
- Anh muốn được hỏi trắc nghiệm thay vì AI đoán ý.
- Anh chê moodboard "chỉ đổi bảng màu". Muốn chất liệu thật, chuyển động thật, có chuyên gia phản biện.
- Skill `chon-chu-de` **chưa** được sửa theo 50 câu trả lời (độ mới, nới tuân thủ, báo cáo cả shortlist).

**Why:** anh yêu cầu hiệu quả, chính xác, nhanh, tốn ít token.

**How to apply:**
- Script làm phần nặng; AI chỉ đọc file đã nén.
- Hội đồng chỉ nhận brief.
- Viết tiếng Việt có dấu.
- Máy chưa có Python, Node.js, FFmpeg dùng được, nên script viết bằng PowerShell 5.1.
- Thư mục `.claude/` bị chặn ghi bằng ArtifactData `out_dir`: xuất ra scratchpad rồi copy bằng PowerShell.
