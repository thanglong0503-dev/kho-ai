---
name: chon-chu-de
description: Chọn và thẩm định chủ đề video hằng ngày cho kênh MAPS – Bản tin thị trường (short ngắn, nhịp nhanh, đăng 9h30). Gom tin trong cửa sổ phiên thành câu chuyện, chấm điểm, lập shortlist rồi triệu tập Hội đồng thẩm định (Biên tập, Kiểm chứng, Tuân thủ) để chốt 1 chủ đề + 1 dự phòng và báo cáo cả shortlist. Dùng skill này bất cứ khi nào người dùng muốn chọn chủ đề, hỏi "hôm nay làm video gì", "tin nào đáng làm", "chốt chủ đề", "đánh giá chủ đề", hoặc khi bắt đầu quy trình sản xuất bản tin hằng ngày.
---

# Chọn và thẩm định chủ đề – MAPS Bản tin thị trường

> **Đọc `.claude/skills/quy-chuan-maps/SKILL.md` trước.** Đó là bộ quy chuẩn đã chốt (cửa sổ tin, nguồn, tuân thủ, định dạng). Nếu skill này ghi khác thì làm theo quy chuẩn.

Chuẩn chung nằm trong `BRIEF-KENH.md`. Skill này áp dụng các điểm sau của brief:

- **Mục tiêu:** lượt xem. Người xem có kiến thức cơ bản.
- **Độ mới là điều kiện bắt buộc.** Phiên sáng chỉ lấy sự kiện xảy ra từ 22h tối hôm trước đến 8h sáng.
- **Cân bằng** giữa tin nóng và tin quan trọng. Chủ đề **giải thích chuỗi tác động** được ưu tiên.
- **Nguồn:** tối thiểu 1 nguồn chính thống.
- **Tuân thủ mức vừa phải.**
- **Ngày nào cũng phải có chủ đề.**
- **Cách chốt:** AI chốt, nhưng báo cáo **cả shortlist kèm điểm** để anh có thể đổi.

**Tiết kiệm token:**
- Mỗi file chỉ đọc một lần.
- Hội đồng chỉ nhận brief, không nhận dữ liệu thô.
- Chỉ mở bài gốc cho 2 chủ đề dẫn đầu.

## Bước 0 – Nguyên liệu

Nếu `data/<hôm nay>/news.tsv` chưa có hoặc cũ hơn 2 giờ, chạy skill `tim-tin` với phiên đúng giờ. Mặc định là `-Session sang`.

Sau đó đọc:
- `news.tsv`;
- `market.tsv`;
- 7 dòng cuối của `data/history.tsv`.

Cột `w` trong `news.tsv`:
- `M`: tin trong cửa sổ phiên.
- `P`: tin nóng của 7 giờ trước cửa sổ (≥ 2 nguồn cùng đưa). Chỉ để xét trường hợp đột biến.

## Bước 1 – Gom thành câu chuyện, lọc độ mới

1. Gom các tin cùng sự kiện thành một câu chuyện. Hậu tố `+N` ở tên nguồn và số nguồn cùng đưa là tín hiệu độ nóng.
2. **Lọc độ mới theo thời điểm sự kiện, không theo giờ đăng bài.** Một bài đăng lúc 23h tổng kết phiên Việt Nam đóng cửa 15h vẫn là **tin cũ**. Câu chuyện chỉ còn tin cũ (hoặc chỉ có tin `P`) thì loại, trừ hai trường hợp:
   - có **diễn biến mới** trong cửa sổ (số liệu mới, phản ứng mới, quyết định mới), và chủ đề được kể theo diễn biến mới đó;
   - là sự kiện **đột biến**: kỷ lục, biến động cực lớn, chính sách lớn bất ngờ.
3. Bỏ những tin không phải chất liệu bản tin:
   - PR, giải thưởng, kỷ niệm của doanh nghiệp;
   - tin hành chính địa phương, tin đời sống;
   - tiêu đề giật tít không có dữ kiện;
   - lời khuyên tài chính cá nhân kiểu hỏi–đáp.
4. Đối chiếu `market.tsv`. Thị trường nào biến động mạnh trong đêm (Mỹ, châu Âu, hàng hóa, USD) hoặc sáng nay (châu Á) thì câu chuyện liên quan được cộng điểm độ nóng.
5. Tìm chủ đề **chuỗi tác động**: tin quốc tế hoặc vĩ mô nối được tới túi tiền và thị trường Việt Nam. Ví dụ: Fed → USD → tỷ giá. Mỗi shortlist nên có ít nhất một chủ đề loại này.
6. Chủ đề trùng 7 ngày gần đây mà không có diễn biến mới thì loại.

## Bước 2 – Shortlist 5 brief

Viết `data/<hôm nay>/shortlist.md`. Mỗi brief không quá 90 từ:

```
## S1 – <tiêu đề làm việc, dạng câu hỏi/hook, mở bằng con số gần người Việt nếu có>
- Sự kiện: <1–2 câu, kèm [id]> · Xảy ra lúc: <thời điểm sự kiện, không phải giờ đăng>
- Số liệu chính: <con số + [id] hoặc market.tsv>
- Vì sao người xem quan tâm: <1 câu, nối về túi tiền/thị trường VN>
- Nguồn: <số nguồn, tier cao nhất> | Loại: Điểm tin / Chuỗi tác động / Doanh nghiệp & sự kiện
- Minh họa: <biểu đồ/bản đồ/vật thể; ảnh người thật chỉ theo quy chuẩn mục 2 (nhóm A/B, nguồn miễn phí hợp lệ)>
- Rủi ro: <khuyến nghị? tin đồn? chính trị? — hoặc "không">
```

Shortlist phải đa dạng: không quá 2 brief về cùng một sự kiện.

## Bước 3 – Hội đồng thẩm định

**Vòng 1 (song song, trong cùng một tin nhắn):** gọi agent `hd-bien-tap` và `hd-tuan-thu`. Prompt chỉ gồm:
- `Chế độ: CHỦ ĐỀ`;
- ngày giờ và phiên;
- cửa sổ thời gian;
- nguyên văn `shortlist.md` (dán thẳng vào prompt để agent không phải đọc file).

**Vòng 2:**
1. Tạm tính điểm bằng điểm Biên tập (tối đa 80). Loại các brief bị Tuân thủ REJECT.
2. Gửi **2 brief dẫn đầu** kèm id liên quan cho `hd-kiem-chung` (tối đa 20 điểm).
3. Nếu một trong hai bị FAIL, gửi tiếp brief kế tiếp, **tối đa thêm 1 lần**.

## Bước 4 – Tổng hợp

```
Tổng = Biên tập (0–80) + Kiểm chứng (0–20) − phạt Tuân thủ (MED: −3)
```

- Tuân thủ REJECT hoặc Kiểm chứng FAIL thì loại brief đó.
- **Ngày nào cũng phải có video.** Nếu không brief nào qua:
  - chọn brief cao điểm nhất có thể sửa được, ghi rõ cách sửa; hoặc
  - đề xuất một chủ đề giải thích kiến thức nền gắn với tin trong ngày.

  Không trả về "không có chủ đề".
- **Bản tin gồm 2 tin (anh chốt 30.11.2026):** tin 1 và tin 2 là 2 brief hợp lệ điểm cao nhất **khác chủ đề** (không cùng một sự kiện); tin 1 là tin nóng nhất, mở hook. Gửi cả hai cho `hd-kiem-chung`. Dự phòng là brief hợp lệ kế tiếp. Có thể thêm tin 3 khi cả ba đều hot và vừa thời lượng.

## Bước 5 – Ghi lại và báo cáo

Ghi `data/<hôm nay>/topic.md`:

```
# Chủ đề <dd.MM.yyyy> · phiên <sáng> · cửa sổ <22:00 dd.MM → 08:00 dd.MM>
## Chính: <tiêu đề> — <tổng>/100
Góc kể · Hook gợi ý · Dữ kiện đã xác minh (mỗi dòng: giá trị, thời điểm, nguồn) · Lưu ý tuân thủ
## Dự phòng: <tiêu đề> — <tổng>/100
## Bảng điểm toàn shortlist
| Brief | Độ mới | Nóng | Tác động & giải thích | Minh họa | Kiểm chứng | Tuân thủ | Tổng | Ghi chú |
```

Thêm 1 dòng vào `data/history.tsv`, header `date	topic	pillar	keywords`.

**Trả lời anh** gồm:
1. Chủ đề chính và lý do (2–3 dòng).
2. **Bảng điểm cả shortlist.**
3. Chủ đề dự phòng.
4. Một dòng: "Muốn đổi, anh chỉ cần nói chọn S…".

Không dán lại toàn bộ brief.

## Ghi chú vận hành

- **Khi anh chọn brief khác:** chỉ chạy Kiểm chứng cho brief đó nếu chưa kiểm chứng. Không làm lại từ đầu.
- **Phiên khác:** sau này sẽ thêm phiên trưa, chiều, tối, khuya. Truyền `-Session` tương ứng cho `tim-tin`; quy tắc độ mới áp dụng y như phiên sáng.
- **Sửa tiêu chí:** rubric chi tiết nằm trong `.claude/agents/hd-*.md`, sửa ở đó.
