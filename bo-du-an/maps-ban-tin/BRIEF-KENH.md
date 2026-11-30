# Brief kênh MAPS – Bản tin thị trường

Tổng hợp từ 50 câu trả lời của anh (27/11/2026) và các lần duyệt thiết kế. Mọi skill và agent lấy file này làm chuẩn.

## Mục tiêu và khán giả
- Mục tiêu số 1: **views, độ phủ**. KPI chính sau khi đăng: lượt xem.
- Người xem: người quan tâm kinh tế, kiến thức **cơ bản**, xem **trước giờ mở cửa**.
- Xem xong, người xem phải:
  - biết tin quan trọng nhất;
  - hiểu vì sao;
  - biết cần theo dõi gì;
  - muốn chia sẻ.
- Định vị kênh: **nhanh nhất, dễ hiểu nhất, đẹp nhất**.

## Lịch và phiên
- **Phiên sáng:** đăng 9h30. Lấy tin từ **22h tối hôm trước đến 8h sáng**. Tin đặc biệt hoặc đột biến cũ hơn chỉ được làm khi có diễn biến mới.
- **Không làm lại tin đã cũ** từ chiều hôm trước (anh đã phản đối việc này ngày 27/11).
- **Ngày nào cũng có video**, kể cả cuối tuần và ngày lễ.
- **Phiên khác:** sau này sẽ thêm phiên trưa, chiều, tối, khuya.

## Chọn chủ đề
- **Cân bằng** giữa tin nóng và tin quan trọng. Chủ đề giải thích chuỗi tác động (ví dụ Fed → USD → tỷ giá) được đánh giá cao.
- **Tin doanh nghiệp:** làm thoải mái nếu có nguồn chính thức.
- **Tin tiêu cực:** đưa bình thường, giọng trung tính.
- **Trend mạng xã hội:** làm nếu liên quan đầu tư.
- **Nêu tên CTCK hoặc quỹ khác khi dẫn nhận định:** được phép.
- **Ai chốt:**
  - AI chốt chủ đề nhưng báo cáo **cả shortlist kèm điểm** để anh có thể đổi.
  - Anh **duyệt kịch bản** trong hội thoại.
- **Chi phí:** cân bằng chất lượng và token (3/5).

## Nguồn và kiểm chứng
- **Tối thiểu:** 1 nguồn chính thống, gồm cơ quan nhà nước, sở giao dịch, công bố doanh nghiệp, hoặc báo chí được cấp phép như CafeF, VnExpress, Vietstock, VnEconomy. Nguồn chỉ dùng để phát hiện tin thì chưa đủ.
- **Dữ liệu thị trường:** mofi.vn, Vietstock, FireAnt, CafeF và nguồn chính thống.
  - Hiện đang dùng tạm Yahoo Finance, có ghi "tham khảo".
  - FireAnt và mofi.vn cần API, chờ anh cung cấp.

## Tuân thủ: mức vừa phải
- **Chặn:**
  - khuyến nghị mua/bán/nắm giữ;
  - giá mục tiêu;
  - cam kết lợi nhuận;
  - tin đồn;
  - bình luận chính trị.
- **Không chặn:**
  - nhận định có ghi nguồn;
  - nêu tên CTCK khác;
  - tin tiêu cực trung tính.

## Phong cách video (đã duyệt bản dựng thử)
- **Ngôn ngữ hình ảnh:** "Tờ báo sống trên nền Phòng điều hành". Chi tiết trong `.claude/skills/dung-video/SKILL.md`.
- **Giọng kể:** trang trọng như bản tin TV, không xưng hô.
- **Giọng đọc:** ElevenLabs, chờ anh gửi voice ID.
- **Độ dài:** 75–90 giây.
- **Thuật ngữ tiếng Anh:** giữ nguyên và giải thích.
- **Kết video:** giới thiệu MAS.
- **Tỷ lệ hình:** khoảng 70% đồ họa, 30% footage. Không dùng người thật.
- **Logo:** đặt thẳng trên nền khung, không có ô nền.
- **Watermark:** "Trung Tâm Kinh Doanh Số" xuyên suốt clip.
- **Bộ màu chủ đạo: MAPS Navy** (anh chốt ngày 27/11/2026, dùng cố định hằng ngày). 8 bộ còn lại trong template chỉ để tham khảo; chỉ dùng khi anh yêu cầu.

## Chưa trả lời (đang dùng mặc định)
| Câu | Nội dung | Mặc định |
|---|---|---|
| Q09 | Nhóm tin ưu tiên | Không có nhóm ưu tiên |
| Q13 | Tin quốc tế | Phải nối về Việt Nam |
| Q14 | Nhận định | Được, nếu có nguồn |
| Q15 | Lặp chủ đề | Chỉ khi có diễn biến mới |
| Q16 | Series | Chưa làm |
| Q28 | Hội đồng | Giữ 3 thành viên |
| Q30 | Shortlist | 5 chủ đề |
| Q35 | Diễn biến mở cửa 9h | Không cập nhật |
| Q42 | Kiểu hook | Mở bằng con số gần người Việt |
| Q43 | Số lượng con số | 1 số ngôi sao mỗi khung |
| Q50 | Kênh mẫu | Chưa có |
