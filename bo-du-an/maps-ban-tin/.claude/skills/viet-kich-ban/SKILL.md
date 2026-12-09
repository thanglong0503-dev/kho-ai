---
name: viet-kich-ban
description: Viết kịch bản lời đọc cho video short MAPS – Bản tin thị trường (thời lượng theo nội dung, nhịp nhanh) từ chủ đề đã chốt: hook ≤ 5 giây có vòng mở, cấu trúc 6 nhịp, câu ngắn, tốc độ 4,5 tiếng/giây, chia khung và trang phụ đề, kèm 3 phương án tiêu đề đăng. Có script đếm tiếng theo cách đọc số tiếng Việt. Dùng sau bước chọn chủ đề, khi anh nói "viết kịch bản", "lên lời", "kịch bản hôm nay", "viết lại lời", "đặt tiêu đề", hoặc khi cần sửa nhịp lời đọc.
---

# Viết kịch bản

> Đọc `.claude/skills/quy-chuan-maps/SKILL.md` trước (mục 3, 4, 5, 9). Quy chuẩn thắng skill này khi mâu thuẫn.

Vị trí: `chon-chu-de` (ra `topic.md`) → **skill này** (ra `kich-ban.md`) → anh duyệt kịch bản, chọn tiêu đề → `ve-storyboard`.

Nền tảng: nghiên cứu đối thủ 30.11.2026, `ban-giao/nghien-cuu-kich-ban-doi-thu.html` (https://claude.ai/artifact/69xuwpFmtGqsYAqMZmvEk8). Đối thủ đọc 3,9 đến trên 4,3 tiếng/giây, hook thường là câu hỏi "Vì sao…?" hoặc con số đi với động từ mạnh, hình yếu. MAPS thắng bằng số liệu thật, hình thật và giọng trung tính.

## Đầu vào
- `data/<ngày>/topic.md`: góc kể, hook gợi ý, **dữ kiện đã xác minh** (giá trị, thời điểm, nguồn), lưu ý tuân thủ.
- `data/<ngày>/market.tsv`, `news.tsv` nếu cần thêm bối cảnh. Chỉ dùng số trong "Dữ kiện đã xác minh". Thiếu số thì ghi "cần kiểm chứng", không tự điền.

## Bản tin 2 tin (chuẩn từ 30.11.2026, anh chốt)
Bản tin gồm **2 tin hot, đặc sắc nhất** (tối đa 3). Tốc độ 4,5 tiếng/giây (dải 4,2–4,6; script mặc định 4,5), anh chốt 1.12.2026: nhanh, ngắn được, không cố định độ dài.
| Phần | Giây | Việc |
|---|---|---|
| Hook | 0–5 | Con số + vòng mở của tin 1 (tin nóng nhất). |
| Tin 1 | 5–35 | Chạm người xem → chuyện gì → trả lời vòng mở (3–4 khung). |
| Chuyển | 1 câu | **Câu nối mở vòng mới** ngay sau khi tin 1 trả lời xong (audit 01.12: khán giả rơi mạnh nhất ở đây): "…Còn phiên 30.11 có một điều lạ." rồi mở tin 2 bằng con số + nghịch lý của nó. Hình: chỉ báo "TIN 2/2", thẻ mới vào trước khi thẻ cũ rời. |
| Tin 2 | 35–58 | 2–3 khung: chuyện gì, chi tiết đáng chú ý (mã, độ rộng, dòng tiền). |
| Cần theo dõi | 58–66 | Một khung gộp mốc của cả hai tin, có dòng "Thông tin tham khảo…". |
| Outro | 16 | Giữ nguyên. |
Cấu trúc 6 nhịp bên dưới vẫn dùng cho từng tin, rút gọn.

## Cấu trúc 6 nhịp (mỗi tin rút gọn; thời lượng không cố định)
| Nhịp | Giây | Việc của nhịp | Ví dụ 27.11 |
|---|---|---|---|
| 1. Hook | 0–5 | **Một con số gần người Việt + một vòng mở** (chữ "nhưng", câu hỏi). Tối đa 5 giây, khoảng 18 tiếng. | "VN-Index mất gần 58 điểm. Nhưng mức thuế gây ra nó vẫn chỉ là đề xuất." |
| 2. Chạm nhà đầu tư | 5–15 | Mã quen, chỉ số, tỷ giá, giá: vì sao người xem cần quan tâm. | Sáu mã VN30 về thấp nhất từ đầu năm. |
| 3. Chuyện gì xảy ra | 15–35 | Sự kiện, ai, khi nào, con số chính. Thuật ngữ khó giải thích ngay một lần. | USTR đề xuất thuế bổ sung tối đa 35%. |
| 4. Vì sao | 35–50 | Chuỗi tác động, điều kiện, bối cảnh. Không khẳng định nhân quả khi nguồn không nói. | Có thể giảm còn 20% nếu đạt thỏa thuận đối ứng. |
| 5. Trả lời vòng mở | 50–60 | Trả lời đúng câu hỏi của hook. | Điều trần công khai dự kiến từ 25.01.2027. |
| 6. Cần theo dõi | 60–70 | 2–3 điều cần theo dõi, mốc cụ thể. Có dòng "Thông tin tham khảo, không phải khuyến nghị đầu tư" trên hình. | Đàm phán, điều trần, các phiên tới. |

Nhịp 2 và 3 có thể đổi chỗ nếu tin không chạm trực tiếp thị trường Việt Nam; khi đó nhịp 2 đặt ngay sau nhịp 3. **Không thêm câu mời bình luận trước outro** (anh chốt 30.11.2026). Kết thúc nhịp 6 là vào thẳng outro.

## Sáu mẫu hook
Chọn mẫu hợp nhất với dữ kiện, viết 2 phương án hook để anh chọn.
1. **Số + "nhưng":** con số chính, rồi điều chưa chắc chắn.
2. **Vì sao:** "Vì sao [sự kiện] làm [con số]?"
3. **Chỉ sau một phiên/một đêm:** khi biến động diễn ra trong thời gian ngắn.
4. **Hai con số đối lập:** "35% hay 20%?"
5. **Mốc sắp tới:** "Ngày dd.MM.yyyy sẽ trả lời…"
6. **Hệ quả gần:** ảnh hưởng cụ thể tới hàng hóa, doanh nghiệp, giá cả người Việt biết.

**Cấm trong hook và cả bài:** chào hỏi mở đầu; "sập", "địa chấn", "mất máu", "bùng nổ" khi số không đủ lớn; câu hỏi gợi đáy, gợi mua bán ("đáy ở đâu?", "có nên mua?"); "hàng đầu", "số 1" khi không có nguồn.

## Câu chữ và nhịp
- **Tốc độ viết 4,5 tiếng/giây (dải 4,2–4,6)**; phim dựng theo giọng thật (Vbee 1.33x, anh chốt 02.12; video ngắn hơn ước tính khoảng 25–30%). Lời lấp khoảng 80% thời lượng mỗi khung.
- **Không viết "hôm nay", "hôm qua", "sáng nay", "phiên này"** (audit 01.12: video đăng sáng hôm sau nên sai thời điểm). Dùng ngày cụ thể: "phiên 30.11", "ngày 28.11". Phụ đề viết số ("phiên 30.11"), lời Vbee đọc bằng chữ ("phiên ba mươi tháng mười một"). Đếm tiếng theo cách đọc: "57,77" là 7 tiếng, "26.11" là 6 tiếng, "35%" là 5 tiếng.
- Mỗi câu một ý, tối đa khoảng 18 tiếng. Câu có số chính: đặt số ở cuối câu hoặc ngay sau chủ ngữ, ngắt nhẹ trước số.
- Mỗi 3–4 giây một ý mới, khớp điểm đổi hình của storyboard. Mỗi ý 6–8 giây.
- Một khung một con số ngôi sao. Mọi con số kèm đơn vị, mốc thời gian và có nguồn trong `topic.md`.
- Số kiểu Việt (6.590,5 tỷ đồng; 4,85%), ngày dấu chấm (26.11, 25.01.2027), quý Q2/2026.
- Giọng trung tính, nói như người hiểu chuyện kể cho người bạn đầu tư. Không cảm thán, không đoán giá.

## Chia khung và phụ đề
- Mỗi khung = một ý của một nhịp. Số khung theo nội dung (thường 6–9), ghi rõ thời lượng từng khung.
- Phụ đề: mỗi trang 2 dòng, mỗi dòng ≤ 24 ký tự, không cắt giữa con số. Ghi mốc `t` (giây bắt đầu trang trong khung).
- Ghi kèm mỗi khung: **ý người xem cần hiểu** và **gợi ý dạng hình** (để `ve-storyboard` phân tích tiếp, không ép).

## Hook ảnh bìa (thumbnail) – nghĩ ở vai người xem (anh chốt 1.12.2026)
Người xem lướt chỉ có khoảng 1 giây và tự hỏi "liên quan gì tới mình, có gì lạ?". Công thức **Sự thật có số → Nghịch lý → Câu lật suy nghĩ**:
1. Sự thật có số, gắn túi tiền (tiêu đề lớn), kèm dòng nhỏ làm rõ phạm vi nếu số là cận trên/một nhóm.
2. Nghịch lý (nửa sau tiêu đề): điều trái kỳ vọng.
3. Hook **ngắn, một dòng, ≤ 18 ký tự** (anh duyệt B4 01.12.2026), là chữ lớn nhất ảnh bìa, vế hỏi màu cam: **hỏi thẳng vào túi tiền** ("Lãi vay **giảm chưa?**") hoặc **đoán trước suy nghĩ người xem rồi lật ngược** ("Đừng vội trách ngân hàng."). Hook dài hơn 18 ký tự thì rút gọn, không xuống dòng. Không khẳng định suy nghĩ tiêu cực về một tổ chức.
4. Con số chính (màu cam, nhỏ hơn hook) + câu sự thật/nghịch lý đi kèm ("11% · Đã có yêu cầu giảm, lãi vay vẫn vượt mốc này").
Tin 2: nghịch lý + câu hỏi "ai/cái gì" mà video trả lời ("VN-Index giảm, nhưng 187 mã tăng. Ai kéo chỉ số?"). Viết 3 phương án, xếp theo độ hút, ghi rủi ro từng phương án; soát `hd-tuan-thu`.

## Tiêu đề đăng (3 phương án)
- Công thức: **[con số cụ thể] + [hệ quả] + [câu hỏi hoặc mốc]**, tối đa 60 ký tự, có dấu đầy đủ, ngày dấu chấm.
- Ba phương án theo ba mẫu khác nhau (ví dụ: số + câu hỏi; vì sao; mốc). Hashtag (anh chốt 30.11.2026): luôn có `#MAPS #chungkhoan #taichinh`, thêm 1–2 hashtag từ khóa của tin (ví dụ `#vnindex #thuequan`). Tổng 4–5 hashtag.
- Ví dụ 27.11: "VN-Index mất 57 điểm vì đề xuất thuế 35%: khi nào có câu trả lời?"
- Không giật tít, không hứa hẹn lợi nhuận, tiêu đề phải được trả lời trong video.
- **Tiêu đề bám một câu hỏi** (câu hook của tin 1), không gói hai tin vào một tiêu đề (audit 01.12). Tin 2 đưa xuống phần mô tả.

## Caption theo nền tảng (ghi vào `kich-ban.md`, mục "Bộ đăng")
Giới hạn ký tự từng nền tảng thay đổi theo thời gian: kiểm lại trang hướng dẫn chính thức khi lập bộ đăng, không chép số từ trí nhớ.
| Nền tảng | Viết gì |
|---|---|
| TikTok | Câu đầu caption = câu hook (phần hiện trước "xem thêm"); 1 câu tóm 2 tin; dòng nguồn; hashtag. |
| Reels / Facebook | Câu hook; 2–3 dòng tóm tắt có số; nguồn; hashtag. Bình luận ghim ghi nguồn đầy đủ và dòng "Thông tin tham khảo, không phải khuyến nghị đầu tư". |
| YouTube Shorts | Tiêu đề = câu hook + ngày ("Lãi vay vượt 11%: vì sao chưa giảm? · 30.11"); mô tả có nguồn và miễn trừ. |
Hashtag: `#MAPS #chungkhoan #taichinh` + 1–2 từ khóa của tin (anh chốt 30.11). Đề xuất thêm `#NhipThiTruong #MiraeAsset` đang chờ anh duyệt (audit 01.12), chưa dùng.

## Các bước
1. Đọc `topic.md`, liệt kê dữ kiện được dùng.
2. Đọc `ban-giao/thu-vien-hook.tsv` (hook đánh dấu `thang` là hook đã giữ chân tốt, do skill `do-hieu-qua` ghi), chọn mẫu hook, viết 2 phương án hook. Ghi mẫu hook đã dùng (1–6) vào `kich-ban.md` để đo sau đăng.
3. Viết lời theo 6 nhịp, chia khung, viết trang phụ đề. Lưu dạng bảng vào `data/<ngày>/kich-ban.md` và bản máy đọc vào `data/<ngày>/storyboard/phim.json` (cấu trúc như `data/2026-11-27/storyboard/phim.json`; cảnh cuối `outro` 16 giây, không có `pages`).
4. **Đếm nhịp bằng script:**
   `powershell -NoProfile -ExecutionPolicy Bypass -File .claude\skills\viet-kich-ban\scripts\dem-tieng.ps1 -File data\<ngày>\storyboard\phim.json`
   Script đọc số theo cách nói tiếng Việt, báo từng khung: số tiếng, giây đọc ở 4,5 tiếng/giây, % lấp. Sửa tới khi không còn "QUA DAY" (> 95%), "THUA" (< 65%) và hook ≤ 5 giây. Đếm nhanh một câu: `-Text "câu cần đếm"`.
5. Viết 3 phương án tiêu đề đăng.
6. Soát song song: `bien-tap-loi-thoai` (lời, phụ đề), `bien-tap-tin-tai-chinh` (vai người xem: hook, vòng mở, chỗ gây chán), `hd-tuan-thu` (tuân thủ). Sửa lỗi mức Cao. Đề xuất đổi ý chính, thứ tự hoặc bỏ dữ kiện: hỏi anh.
7. Gửi anh: hook (2 phương án), bảng kịch bản, 3 tiêu đề, kết quả đếm nhịp. **Dừng chờ anh duyệt.**

## Mẫu `kich-ban.md`
```
# Kịch bản dd.MM.yyyy – <chủ đề>
Hook A: … | Hook B: …
| Khung | Nhịp | Giây | Lời đọc | Ý người xem cần hiểu | Gợi ý dạng hình | Nguồn |
Tiêu đề: 1) … 2) … 3) …   Hashtag: …
Đếm nhịp: <dán kết quả dem-tieng.ps1>
```

## Quy tắc rút ra từ audit (30.11.2026)
- **Dải số không thành mức chung.** Nguồn cho dải 8,4–11,1% thì không viết "lãi vay vượt 11%"; viết "lãi vay một số ngân hàng đã vượt 11%", trên hình ghi "cận trên".
- **Phép tính của MAPS** (ví dụ khoản vay 1 tỷ × 0,2% = 2 triệu): lời đọc có "khoảng", hình có "≈" và nhãn "phép tính minh họa", dòng nguồn ghi "phép tính MAPS". Nêu mức tăng **trước** rồi mới đưa ví dụ.
- **Câu trả lời vòng mở đến sớm:** khoảng giây 25–35 (không quá giữa phim). Mở khung trả lời bằng một câu nói thẳng ("Câu trả lời nằm ở thời điểm.").
- **Không gán nhân quả khi nguồn không nói:** tránh chữ "vì", "do", "kéo"; khung chỉ là bối cảnh thì gọi "Bối cảnh", không gọi "Vì sao".
- **Số chưa đối chiếu được ở cơ quan gốc:** dòng nguồn ghi "<báo> dẫn <cơ quan>" (ví dụ "VnExpress dẫn NHNN").
- **Không nêu tên ngân hàng, doanh nghiệp** chỉ để so mức cao thấp.
- **Ý chỉ có trên hình mà lời không đọc thì bỏ**; muốn giữ thì đưa vào lời ở bản kịch bản.
- **Gợi ý dạng hình theo số liệu có thật:** chỉ có một hai mức (không có chuỗi theo tháng) thì dùng thang/dải, thẻ tháng không ghi số; không dựng biểu đồ đường.
- Câu miễn trừ đặt ở khung "Cần theo dõi", không đặt ở outro (audit có thể đề xuất ngược, quy chuẩn mục 8 thắng).
- Tiêu đề khung trên hình không lặp câu đang đọc: dùng nhãn ("MỐC TIẾP THEO") hoặc bỏ tiêu đề.
- Ghi `phim.json` bằng Write hoặc `[IO.File]::WriteAllText` UTF-8; không `Get-Content` thiếu `-Encoding UTF8` rồi `Set-Content` (làm hỏng dấu).

## Bài học
- 27.11.2026: hook dài 11 giây (40 tiếng), khung cuối thưa (60%). Theo chuẩn mới, hook phải tách thành câu ≤ 5 giây, phần "Nhưng thuế 35%…" là câu thứ hai của hook hoặc mở đầu khung sau.
- 30.11.2026 (mẫu đúng, `data/2026-11-30/`): hook 3,8 giây, câu trả lời ở giây 28, 75,5 giây. Bản nháp 1 bị audit chấm 6/10 vì trả lời vòng mở ở giây 47 và dùng "lãi vay lên tới 11,1%" gây hiểu nhầm là mức chung; bản 2 sửa theo các quy tắc trên.
