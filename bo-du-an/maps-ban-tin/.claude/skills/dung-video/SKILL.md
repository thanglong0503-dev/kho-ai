---
name: dung-video
description: Dựng video short dọc 1080×1920, nhịp nhanh (thời lượng không cố định) cho kênh MAPS – Bản tin thị trường theo bộ khung đã duyệt "Tờ báo sống trên nền Phòng điều hành": logo, watermark "Trung Tâm Kinh Doanh Số", phụ đề karaoke, biểu đồ dữ liệu thật, 4 bộ màu chủ đạo. Dùng skill này bất cứ khi nào người dùng muốn dựng video, làm video thử, "lên hình" chủ đề đã chốt, đổi mẫu cảnh, đổi màu hoặc nhịp video bản tin, kể cả khi chỉ nói "dựng đi", "làm video hôm nay".
---

# Dựng video – MAPS Bản tin thị trường

> **Đọc `.claude/skills/quy-chuan-maps/SKILL.md` trước.** Đó là bộ quy chuẩn đã chốt (màu, font, bố cục, phụ đề kiểu moodboard, outro, bản đồ, tuân thủ, danh sách soát). Nếu skill này ghi khác thì làm theo quy chuẩn.

**Trạng thái:** bản tạm, ngày 27.11.2026. Hiện video được dựng dưới dạng phim Motion trên claude.ai, xuất ra MP4 bằng nút Export. Khi máy có Node.js và FFmpeg, sẽ chuyển sang Remotion để render tự động; ngôn ngữ hình ảnh giữ nguyên.

- Bản mẫu đã duyệt: https://claude.ai/artifact/Xyi8QG9V4eUbie1oWnywYU
- Moodboard và lý do thiết kế: https://claude.ai/artifact/WYRTYBqkmiyXTUL8U5varK
- Brand token: `brand/masvn-tokens.json`. Mong muốn của anh: `BRIEF-KENH.md`.

## Đầu vào

1. `data/<ngày>/topic.md` của skill `chon-chu-de`. Chỉ dùng dữ kiện đã có trong mục **Dữ kiện đã xác minh**, mỗi dữ kiện kèm nguồn và thời điểm.
2. Kịch bản anh đã duyệt (giai đoạn đầu anh duyệt kịch bản trong hội thoại). Chưa có kịch bản thì viết lời phụ đề ngắn theo 10 nhịp bên dưới và đưa anh duyệt trước khi dựng.
3. Số liệu biểu đồ: chạy `tim-tin/scripts/market-snapshot.ps1`. Cần chuỗi 6 tháng theo tuần thì lấy từ Yahoo chart API (`range=6mo&interval=1wk`), ghi rõ "tham khảo".

## Bước 0: storyboard trên Design canvas (bắt buộc, anh chốt 27.11.2026)

Sau khi anh duyệt kịch bản, **100% khung hình do Design canvas vẽ** (quy chuẩn mục 3). Cách vẽ chi tiết và khung mẫu: skill **`ve-storyboard`**. Tóm tắt:
1. Tạo canvas từ Artifact type Design (`type_url` https://claude.ai/artifact/QKN21svewxgyPb6SYRqWnd), tiêu đề `Storyboard dd.MM`, dùng design system tổ chức https://claude.ai/artifact/6TXxg7sWpWHJU9uNJTaEqP kết hợp bộ màu MAPS Navy.
2. Mỗi khung trong kịch bản là một artboard 1080×1920. Số artboard bằng số khung của kịch bản, không cố định.
3. Mọi artboard bám lưới vàng: ngang y 733/1187, dọc x 413/667; điểm nhấn trên đường hoặc giao điểm vàng; có lớp lưới bật/tắt.
4. Lưu bản gốc canvas trong `data/<ngày>/storyboard/`, ghi link vào `kich-ban.md`. Gửi anh duyệt.
5. Chỉ khi anh duyệt storyboard mới sang bước dựng. **Dựng xong, trước khi gửi phim:** gọi lại agent `bien-tap-tin-tai-chinh` (và `audit-thiet-ke`) trên bản phim, kèm ảnh chụp các mốc giây, để soát nhịp và chỗ gây chán. Bước dựng chỉ làm chuyển động cho đúng artboard, không tự vẽ hay đổi bố cục. Các mục dưới đây về template và 10 cảnh mẫu chỉ còn là tham khảo chuyển động.

## Cách dựng từ storyboard (chuẩn từ 30.11.2026)

1. Gắn chuyển động vào từng khung storyboard bằng thuộc tính trên phần tử: `data-a` (in, slide, rise, pop, stamp, flip, count, draw, hl) và `data-t` (giây bắt đầu, khớp lúc lời đọc tới ý đó), `data-d` (thời lượng). Không đổi bố cục.
   Kiểm nhịp sau khi dựng (bắt buộc): `powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\kiem-nhip.ps1 -Day <ngày>` → 0 lỗi; dòng thời gian ở `film-v3/kiem-nhip.txt`. Engine `lib/sb.js` (30.11.2026): số `data-a="count"` ẩn tới mốc, giữ dấu +/−, %, dấu chấm hàng nghìn khi đang đếm. Trang thử `test.html` chép từ ngày trước, sửa bảng ảnh `const A`.
   Tăng/giảm nhịp cả phim (anh chê "hơi chậm" 30.11.2026): `dung-phim-storyboard.ps1 -Day <ngày> -TocDo 1.08` chia mọi mốc thời gian (thời lượng cảnh, trang phụ đề, `data-t`, `data-d`) cho hệ số; outro giữ nguyên.
2. Viết `data/<ngày>/storyboard/phim.json`: thứ tự cảnh, thời lượng (ước ở 4,5 tiếng/giây; có giọng thật thì thời lượng lấy theo giọng, xem mục giọng đọc), các trang phụ đề (2 dòng ≤ 24 ký tự, `t` = giây bắt đầu trang). Cảnh cuối luôn là `outro` 16 giây.
3. Chạy `powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\dung-phim-storyboard.ps1 -Day <ngày>`. Kết quả ở `data/<ngày>/film-v3/`:
   - mỗi cảnh = markup khung storyboard + runtime `engine-v2/lib/sb.js`;
   - font chuyển sang `var(--sans/--serif/--mono)`, logo vẽ bằng mặt nạ `logo-text.txt` và `logo-mark.txt` (Motion không nhận SVG tải lên);
   - phụ đề karaoke do runtime vẽ.
4. Chụp kiểm trên máy: `film-v3/test.html#<id>-t<giây×10>` bằng msedge headless, ghép tờ `to-duyet.png`.
5. Đưa lên phim Motion bằng `ArtifactData batch` với `file_path` trỏ vào `film-v3/upload/*.json`. Tải ảnh lên bằng `Artifact publish asset:true`, ghi doc `assets/<tên>` kèm `ref`, `mime`, `w`, `h`.
6. Gọi agent `bien-tap-tin-tai-chinh` và `audit-thiet-ke` trên bản phim (kèm `to-duyet.png`), sửa rồi mới gửi anh.

## Cách dựng (Motion, cách cũ bằng template cảnh mẫu — chỉ tham khảo)

1. Tạo phim mới từ Artifact type Motion (`type_url` https://claude.ai/artifact/S4skLPbN9WeoFmuiTfaEFy), tiêu đề `Bản tin <dd.MM>`. Làm theo hướng dẫn của type, nhưng **không hỏi lại** style, màu hay độ dài, vì đã chốt ở đây.
2. Chép **nguyên văn** từ `template/` các file sau, không sửa: `shared.js`, `base.css`, `logo-text.txt`, `logo-mark.txt`, `score.js`. Mẫu `scenes.json` có sẵn 4 bộ màu và font.
3. Với mỗi cảnh, lấy file `template/scene-<id>.js` và **chỉ thay chữ và số**: tiêu đề, giá trị, ghi chú, mảng `data` của biểu đồ, dòng nguồn trong `W.chrome(...)` và 2 dòng phụ đề trong `W.subs(...)`. Không đổi bố cục và chuyển động.
   - **Phụ đề kiểu moodboard đã duyệt** (anh chốt 27.11.2026, bỏ K06): trọn 2 dòng, 51 px, từ đang đọc màu cam. Xem mục 4 của quy chuẩn.
   - Tránh để một từ đứng lẻ cuối dòng. Mỗi cụm nên ≤ 16 ký tự.
4. Ghi `scenes.json`: cập nhật `desc` từng cảnh theo nội dung mới, giữ nguyên `palettes`, `fonts` và kích thước.
5. Chủ đề không cần đủ các nhịp thì bỏ cảnh, và **luôn kết bằng cảnh `outro`**.
6. **Outro (đã chốt 27.11.2026):**
   - Chép **nguyên văn** `template/scene-outro.js`, không sửa bố cục, chuyển động hay câu chữ.
   - Upload `natural-earth/maps/flat-asia.png` làm asset tên `flat-asia.png`.
   - Mỗi quý, khi masvn.com có báo cáo tài chính mới, chỉ thay số tổng tài sản, ngày cập nhật và câu "Sau gần N năm" (xem mục 8 của quy chuẩn).
   - Bản mẫu đã duyệt: https://claude.ai/artifact/DANyvPxb8MSd23mUf43fXi
   - Hai cảnh outro cũ `global` và `end` đã cất vào `template/_outro-cu/`, không dùng nữa.

## 10 cảnh mẫu (khoảng 90 giây)

| id | Giây | Dùng cho | Cần thay |
|---|---|---|---|
| hook | 7 | Con số ngôi sao mở đầu | nhãn, số, đơn vị, thẻ "cao nhất…", nguồn |
| cause | 8 | Trích dẫn báo (dựng lại bằng chữ) | tên báo, ngày, tiêu đề gốc, cụm được tô, bản dịch |
| flow | 8 | Bản đồ Natural Earth + mũi tên cơ chế | tiêu đề, ảnh bản đồ, tọa độ điểm đầu/cuối; giữ nhãn "minh họa" |
| yield | 9 | Biểu đồ số 1 (`W.chartCard`) | kick, value, note, peak, end, `data` |
| dxy | 9 | Biểu đồ số 2 | như trên |
| chain | 9 | Chuỗi nhân quả 3 thẻ | 3 câu ngắn |
| impact | 7 | Ai chịu tác động; cảnh minh họa hoặc footage | tiêu đề; thay hình khi có footage bản quyền |
| calendar | 8 | Lịch sự kiện đã công bố | ngày thật và tên sự kiện; **không để `[Ngày]` khi đăng** |
| watch | 9 | 3 chỉ báo cần theo dõi | 3 nhãn, 3 giá trị |
| outro | 16 | Outro bản đồ phẳng: Seoul → TP. Hồ Chí Minh, tổng tài sản (bắt buộc, chép nguyên văn) | mỗi quý: số tổng tài sản, ngày cập nhật, "Sau gần N năm" |

**Số liệu outro (kiểm tra lại mỗi quý):**
- **Tập đoàn:** 976,4 tỷ USD tài sản quản lý, toàn tập đoàn (Q2/2026), thành lập 1997 tại Seoul.
- **Mirae Asset Việt Nam:**
  - thành lập 18.12.2007;
  - tổng tài sản 21.060 tỷ đồng tại ngày 30.09.2026, theo báo cáo tài chính Quý III/2026 trên masvn.com, công bố ngày 20.10.2026.
- **Trên outro không ghi:** chữ "MASVN", dòng nguồn, dòng "Thông tin tham khảo…", vốn điều lệ và phép so "gấp gần 22 lần".
- **Số liệu tham khảo, không đưa lên outro:**
  - vốn điều lệ 6.590,5 tỷ đồng (24.11.2021);
  - vốn ban đầu 300 tỷ đồng;
  - 100% vốn nước ngoài từ năm 2015;
  - 10 chi nhánh.
- **Chưa có danh sách 21 quốc gia**, nên bản đồ không tô từng nước. Có danh sách rồi thì truyền vào `-Highlight`.

## Bản đồ Natural Earth

Thư mục `natural-earth/` gồm:
- dữ liệu `countries-110m.json` và `countries-50m.json` (Natural Earth qua world-atlas, thuộc phạm vi công cộng);
- script `natural-earth-map.ps1` (phép chiếu Natural Earth I, xuất PNG nền trong suốt);
- script `natural-earth-globe.ps1` (quả địa cầu Orthographic, xuất sprite nhiều khung để xoay; khung k nằm ở x = k × Size);
- `maps/`: ne-flow, ne-world, ne-vn (đang dùng trong phim), ne-asia (châu Á 50m, lớp giữa khi phóng), ne-globe (24 khung xoay từ -60° về 106°), ne-vn-solo (riêng hình Việt Nam, nền trong suốt).
- 10 phương án chuyển cảnh outro thế giới → Việt Nam nằm ở board `Outro` trên moodboard. Ba lớp bản đồ cùng phép chiếu, neo tại Việt Nam với hệ số phóng tương đối: thế giới 1, châu Á 3,368, Việt Nam 11,8.

```powershell
# The gioi tam Thai Binh Duong, VN cam, My sang; in toa do pixel de dat mui ten
.\natural-earth-map.ps1 -Out flow.png -Highlight '840:#ECEFF4,704:#F58220' -Points 'My:-98:39;VN:106:16'
# Viet Nam chi tiet (50m), gom vung bien co Hoang Sa, Truong Sa
.\natural-earth-map.ps1 -Out vn.png -Res 50m -Center 108.5 -LonMin -8 -LonMax 9 -LatMin 7 -LatMax 23.8 -W 1000 -Points 'Ha Noi:105.85:21.03'
```

Quy tắc khi dùng bản đồ:
- **Mọi bản đồ có Việt Nam** phải thể hiện **quần đảo Hoàng Sa và Trường Sa**:
  - Dữ liệu Natural Earth không gán hai quần đảo cho Việt Nam. Vì vậy `natural-earth-map.ps1` và `natural-earth-globe.ps1` tự vẽ thêm các đảo từ `vn-islands.txt` (toạ độ gần đúng của 29 đảo chính), cùng màu với Việt Nam, mỗi khi Việt Nam (704) được tô.
  - Trong khung hình ghi nhãn "QĐ. HOÀNG SA (VIỆT NAM)", "QĐ. TRƯỜNG SA (VIỆT NAM)" cạnh mỗi cụm. **Riêng bản đồ thế giới: không ghi nhãn**, chỉ giữ hình đảo (quy chuẩn mục 7). **Không vẽ vòng tròn/nét đứt quanh quần đảo** (anh bỏ ngày 27.11.2026).
  - Outro đã chốt: bản đồ phẳng `flat-asia.png` (cảnh `outro`), xem bước 6.
  - Đặt bản đồ sao cho cụm Trường Sa nằm trên y 1500 và trái x 960; vùng an toàn chỉ áp dụng cho chữ.
  - Anh đã nhắc lỗi thiếu hai quần đảo ngày 27.11.2026: luôn soát lại trước khi giao.
- Ảnh PNG đã tô sẵn màu MAPS Navy. Đổi bộ màu thì phải vẽ lại ảnh.
- Ghi "Bản đồ: Natural Earth" trong dòng nguồn.

## Quy tắc đã chốt (từ bàn tròn Đạo diễn hình ảnh × Tổng biên tập)

- **Định dạng ngày tháng: luôn dùng dấu chấm**, ví dụ 18.12.2007, 27.11 (ngày.tháng.năm, ngày và tháng 2 chữ số). Không dùng 18/12/2007. Áp dụng cho chữ trên hình, phụ đề, dòng nguồn, tên file, tiêu đề phim. Anh chốt ngày 27.11.2026. Quý vẫn viết Q2/2026.
- **Một khung một số ngôi sao.** Luôn kèm đơn vị, nguồn và giờ chốt. Số chưa đối chiếu phải ghi "tham khảo".
- **Mỗi ý 6–8 giây.** Chuyển động chỉ để chỉ ra điều đang nói: đường vẽ dần, số đếm, vệt highlighter, mũi tên nối.
- **Mở video bằng con số gần người Việt nhất** (tỷ giá, VN-Index, giá xăng…), không mở bằng số liệu nước ngoài.
- **Không dùng:** tượng Bò/Gấu, đồng xu bay, mũi tên lao dốc, tờ tiền thật làm nền, chân dung người thật ngoài quy tắc nhóm A/B (quy chuẩn mục 2), ảnh chụp bài báo, biểu đồ "kịch bản" dự báo, glow hoặc bokeh che số.
- **Vật thể minh họa:** dùng khi nội dung cần, không giới hạn số lượng (ví dụ diều hâu giấy, thước đo, cán cân), luôn có nhãn "minh họa".
- **Màu số liệu:** tỷ giá, DXY, lợi suất dùng màu trung tính. Xanh/đỏ chỉ cho biến động cổ phiếu.
- **Vị trí cố định trong khung:**
  - logo tại (60, 300), rộng 254 px;
  - watermark "Trung Tâm Kinh Doanh Số" góc trên phải, cách mép phải 140 px, độ mờ 50%;
  - phụ đề karaoke kiểu moodboard, 2 dòng 51 px, bắt đầu ở y 1200 (đường tỷ lệ vàng);
  - nguồn ở y 1392;
  - chừa trống 250 px trên, 420 px dưới và 120 px bên phải cho giao diện nền tảng.
- **Tuân thủ:** cảnh `watch` luôn có dòng "Thông tin tham khảo, không phải khuyến nghị đầu tư". Outro không ghi dòng này.
- **Bộ màu: luôn dùng MAPS Navy** (#03294E, #ECEFF4, #FFFFFF, #F58220), anh đã chốt ngày 27.11.2026. 8 bộ màu khác vẫn có trong `scenes.json` để tham khảo, chỉ đổi khi anh yêu cầu. Đổi trong tab Theme (bản cũ ghi là Style). Mọi màu trong code chỉ dùng 4 biến và `color-mix` để đổi bộ màu không vỡ.

## Thiết kế âm thanh (TẠM GÁC: anh chốt 01.12.2026 bỏ nhạc nền và hiệu ứng từ clip sau 30.11; nếu cần sẽ đưa vào ở hậu kỳ. Ghi lại để dùng khi bật lại)
- **Hiện trạng:** `score.js` lấy danh sách cảnh tự động. Nó đặt whoosh ở mọi điểm cắt; outro có pop, tick, chime. Video được ghép với nhạc ở mức 0,15 (anh chốt) nên whoosh gần như không nghe thấy. Audit chấm "âm thanh còn phẳng".
- **Hướng sửa:**
  - Tách hai lớp: lớp nền (pad, bass) giữ thấp; lớp hiệu ứng (whoosh ở điểm cắt, pop/tick khi số dừng, tiếng đóng dấu khi nhãn `stamp` hiện) to hơn khoảng 8–10 dB so với lớp nền.
  - Hạ nhạc khi có giọng, nâng nhạc ở quãng nghỉ và ở outro.
  - Cách làm không cần FFmpeg: trong `score.js` giảm `gain` của pad, bass, ep và tăng `vel` của `S.fx`. Mốc pop đọc từ `data-a="count"`/`stamp` của các cảnh.
- **Trước khi áp dụng:** làm một bản thử, anh nghe so với bản hiện tại, anh duyệt rồi mới đổi mặc định. Hiệu ứng ngoài (file âm thanh) chỉ dùng khi có giấy phép rõ, lưu `ban-giao/am-thanh/` + `giay-phep.tsv`.

## Kiểm tra trước khi giao

- [ ] Mọi con số khớp `topic.md`, có nguồn và thời điểm.
- [ ] Không còn chỗ giữ chỗ (`[Ngày]`, "minh họa" ở nơi đáng lẽ là dữ liệu thật).
- [ ] Phụ đề mỗi dòng ≤ 24 ký tự, không cắt giữa một con số.
- [ ] Đã đi hết danh sách soát ở mục 11 của `quy-chuan-maps`.
- [ ] Thời lượng theo nội dung, cảnh cuối là `outro`, số tổng tài sản và ngày cập nhật là của quý gần nhất.
- [ ] Gửi link phim cho anh duyệt. Chưa có giọng đọc thì nói rõ là chưa có.

## Giới hạn hiện tại

- **Quy trình và bài học đầy đủ:** `ban-giao/rut-kinh-nghiem-giong-01-12.md`. Thu giọng **ngay sau khi anh duyệt kịch bản**, dựng phim theo giọng thật, soát bằng `kiem-truoc-xuat.ps1`, mỗi phim export Motion **một lần**.
- **Giọng đọc (chốt 1.12.2026): tạm thời Vbee, giọng HN - Mạnh Dũng (Tin tức); về sau chuyển ElevenLabs (quy trình phía sau giữ nguyên, xem quy chuẩn)**, **1.25x cho mọi cảnh** (anh chốt 01.12.2026; gõ 1.25 vào ô tốc độ, menu chỉ tới 1.15x); outro cũng 1.25x, không chèn khoảng nghỉ (Vbee không tăng tốc khoảng nghỉ). Thu **một lần** cho cả 8 đoạn nội dung, cách nhau `<break time=3s/>` (gõ thẳng thẻ này vào văn bản, Vbee nhận và tô đậm; đoạn dài gõ xong trang có thể đứng khoảng 1 phút), rồi `engine-v2/tach-giong.ps1` cắt ra; gõ xong đợi khoảng 8 giây hết "Đang lưu" mới bấm Tạo audio. Mỗi cảnh một file, lưu `data/<ngày>/giong/01.mp3…08.mp3, outro.mp3`; trong `phim.json` mỗi cảnh ghi `"giong": "01"` (và `"lead"` nếu cần nghỉ đầu cảnh, mặc định 0,1 giây).
  - `dung-phim-storyboard.ps1` tự canh:
    - cảnh = lead + giọng + 0,1 giây (Vbee để sẵn khoảng 0,45 giây lặng cuối file);
    - **trang phụ đề neo vào quãng lặng thật**: mỗi dấu , . ? giữa lời ứng với một quãng lặng đo trong mp3; trang bắt đầu sau dấu câu = lúc hết quãng lặng đó; giữa hai neo chia theo số tiếng đọc (chữ viết tắt tính theo tiếng đọc: HOSE 2, VN-Index 4, VnEconomy 6, mã 3 chữ cái 3; thêm vào `$DOC_TAT` khi gặp chữ mới). Số dấu câu khác số quãng lặng thì script cảnh báo và chia đều;
    - **chuyển động `data-t` nội suy theo mốc trang** (cũ → mới), nên số/thanh/logo hiện cùng câu nó minh họa; `data-d` co giãn đều.
    - Với giọng thật, **không dùng `kiem-nhip.ps1` để kết luận** (nó giả định nhịp cố định nên báo nhầm); soát bằng khung chụp tại mốc trang.
  - **Outro** (hình và chữ chép nguyên văn template): chỉ đổi mốc phụ đề và lúc hiện tên công ty theo giọng, khai trong `phim.json` của cảnh outro: `"subs": [[bắt đầu, kết thúc] × 4]`, `"hien_ten": <giây>`. Lấy số từ `do-mp3.ps1 -Dir data\<ngày>\giong -Lang` (quãng lặng của outro.mp3, cộng lead 0,3): câu 1 hết ở quãng lặng 1, câu 2 ở quãng lặng 3, câu 3 "Sau gần N năm, tổng tài sản đã đạt" kết thúc ngay trước lúc đọc số, câu 4 hết ở quãng lặng áp chót, tên công ty hiện ở quãng lặng áp chót + 0,1. Phụ đề cuối phải tắt trước khi tên hiện (cùng vị trí y).
  - `engine-v2/ghep-giong.ps1 -Day <ngày>` ghép thành một file `giong/giong-lien.mp3` dài đúng bằng phim (kèm `moc.tsv`). Motion không nhận file giọng: Export phim ra MP4, rồi đặt `giong-lien.mp3` vào phần mềm dựng (CapCut, Premiere) tại 0:00.
  - Đo thời lượng mp3: `engine-v2/do-mp3.ps1 -Dir <thư mục>`.
- **Xuất video hoàn chỉnh (tự động, không cần FFmpeg):**
  1. Phim Motion → nút tải (Export): MP4, **1080p**, 30 fps, High, Sharper text bật. Render trong trình duyệt khoảng 3 khung/giây (70 giây phim ≈ 11 phút), giữ tab mở.
  2. claude.ai hỏi "Cho phép artifact này tải xuống một tệp?": **anh tự bấm "Lưu tệp"** (Claude không được bấm hộp xin quyền thay anh). File về `Downloads\<tên phim>.mp4`.
  3. `engine-v2/ghep-video.ps1 -Day <ngày>` (bộ dựng có sẵn của Windows, Windows.Media.Editing): lấy MP4 mới nhất trong Downloads, mặc định **tắt tiếng MP4 Motion (`-NhacVol 0`, anh chốt 01.12.2026: clip sau 30.11 không nhạc nền, chỉ giọng)**; bản 30.11 dùng 0,15, đặt `giong-lien.mp3` ở 0:00, render ra `data/<ngày>/xuat/nhip-thi-truong-<ngày>.mp4`.
  4. Script tự kiểm: thời lượng bản xuất so với gốc, giọng so với phim (lệch ≤ 0,3 giây), có rãnh tiếng, kích thước/fps; chụp khung giữa từng cảnh vào `xuat/kiem/`, ghi `xuat/kiem.txt`. Xem các khung kiểm trước khi gửi anh.
- **Cảnh `impact` đang là hình vẽ**, chưa có footage có bản quyền.
- **Font (1.12.2026):** Helvetica Neue / Arimo cho mọi chữ (quy chuẩn mục 2). `dung-phim-storyboard.ps1` tự đặt `fonts` của phim = Arimo và đổi chữ SVG theo `var(--sans)`.
- **Dữ liệu chưa thống nhất:** theo Yahoo, USD/VND thị trường giảm trong 6 tháng, trong khi tỷ giá trung tâm lập kỷ lục. Không nói "VND mất giá" khi chưa đối chiếu.
