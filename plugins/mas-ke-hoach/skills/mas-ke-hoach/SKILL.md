---
name: mas-ke-hoach
description: "Làm, sửa, rà soát deck kế hoạch .pptx trình lãnh đạo MAS: kinh doanh năm, Social Media, nhân sự theo JD; chia quý, soát số, xuất PDF."
---

# MAS Kế hoạch: làm, sửa, rà soát và bàn giao deck kế hoạch trình lãnh đạo

Xưng "em", gọi người dùng là "anh", trả lời bằng tiếng Việt.

## Chọn đúng công cụ
| Đầu vào → đầu ra | Dùng |
|---|---|
| Chỉ có chủ đề, chưa có nội dung; cần deck mới 10 trang dạng HTML → PDF | skill `mas-action-plan-deck`, sau đó quay lại skill này nếu cần bản .pptx |
| Bảng Excel JD, KPI, man-day cần trình bày đúng nhận diện | agent `maps-bang-ke-hoach` |
| Deck .pptx đã có (kinh doanh, social, nhân sự…) cần sửa, soát, xếp theo quý, đồng bộ JD | **skill này** |
| Đề xuất hoặc báo cáo dạng Word | skill `mas-de-xuat` |

Deck, bảng và PDF phải dùng chung bộ token màu ở `references/design-mas.md` để ghép với nhau không bị lệch.

## Nguyên tắc bắt buộc
1. **Không sửa file gốc.** Làm trên bản sao trong scratchpad. Bản bàn giao cũ chuyển vào `ban-giao/_ban-cu/`, tên có số phiên bản và lý do, ví dụ `KeHoach_v7_2-giai-doan.pptx`.
2. **JD là chuẩn.** Kế hoạch lệch JD thì sửa kế hoạch. Không sửa JD trừ khi người dùng yêu cầu rõ.
3. **Không bịa số.** Số tự suy ra phải ghi cách tính. Giả định ghi "giả định … chờ PD/Tài chính chốt". Chỗ chưa có ghi `[cần chốt]`. Mốc gần đúng trong JD giữ nguyên chữ của JD.
4. **Mọi con số phải tính lại được từ chính deck** (`references/kiem-tra-so-lieu.md`).
5. **Không còn mốc đã qua.** So mọi mốc với ngày hôm nay. Mốc không kịp thì dời, dời đồng bộ ở mọi trang.
6. **Chỉ theo quý.** Năm kế hoạch chỉ ghi Q1–Q4. Không ghi tháng (T3, T7.2027) hay ngày (28.02, 31.03, "chi trả ngày 15"). Viết "cuối Q1", "đầu Q1.2027", "Q4.2026".
   - Không chia "Giai đoạn 1 / Giai đoạn 2" theo thời gian trừ khi người dùng yêu cầu. GĐ của một sản phẩm thì được.
   - Mỗi quý có một mốc kiểm soát đo được.
   - Số liệu lịch sử (ví dụ 9 tháng 2026) cũng gộp theo quý:
     - dòng chảy thì cộng (TK mở mới, giá trị giao dịch, phí, lãi);
     - số tài khoản lấy bình quân tháng;
     - tài sản lấy số cuối quý (AUM, CCQ);
     - tỷ lệ thì tính lại từ số quý.
     
     Sau khi gộp, kiểm tổng 3 quý khớp tổng kỳ.
7. **Màu và font chỉ lấy từ token.** Chạy `audit_tokens.py` trước khi bàn giao, kết quả phải là "đạt".
8. Hỏi trước khi tải hay cài gì. Việc gửi, đăng hay trình thay người dùng thì không làm.

## Trình bày gọn: anh đã chốt ngày 04.12.2026, áp cho mọi deck kế hoạch
Làm đúng ngay từ bản đầu, không đợi anh nhắc:
1. **Số tổng, số lớn.** Không lắt nhắt chi tiết. Mỗi ô một ý ngắn.
2. **Không có bìa chương.** Đi thẳng từ mục lục vào nội dung. Chip "MỤC 0N" và mục lục vẫn giữ.
3. **Mỗi trang chỉ có tiêu đề mục (h1) và một câu kết luận (h2).** Không có dòng dẫn nhỏ (lead) bên dưới.
4. **Không có dòng diễn giải dưới số lớn.** Ví dụ bỏ "Gấp 4,9 lần thực hiện 2026…" hay "951 hiện có + …". Áp cho ô KPI và cả 3 số trên bìa.
5. **Không có dòng nguồn hay chú thích chữ nhỏ ở cuối trang.** Cách tính và giả định ghi ra file riêng hoặc báo trong chat, không đưa lên slide. Khối kết luận chính của trang (như khối "Biên an toàn") thì giữ.
6. **Thuật ngữ cố định:**
   - dùng "tài khoản active", không viết "tài khoản hoạt động";
   - dùng "Money Market Fund", không viết "Chợ quỹ".
7. **Hạng mục còn chờ điều kiện:**
   - ghi "Chờ …" cho mọi quý, ví dụ Partnership fintech "Chờ Open API";
   - quý nào không có việc thì để trống;
   - không đặt mốc, không tính vào chỉ tiêu;
   - sửa đồng bộ ở mọi trang có nhắc tới (bìa, tóm tắt, ma trận, lộ trình, chỉ tiêu, trang chi tiết, đề xuất).
8. **Anh bảo "chỉ chỉnh nội dung" thì không đổi design:**
   - giữ nguyên thành phần trang (timeline, bậc thang, thẻ), chỉ thay chữ và số;
   - riêng lỗi lệch hay tràn thì vẫn sửa.
9. **Số đếm liên thông phải tính từ một nguồn**, ví dụ số lần ra mắt mỗi quý đếm từ ma trận hạng mục × quý. Bìa, tóm tắt quý và bậc thang lộ trình phải ra cùng một số.
10. **Bớt trang thì đánh lại số ở mọi chỗ:**
    - chân trang "NN / tổng";
    - mục lục, cột "Trang" trong ma trận;
    - mọi chỗ "trang NN" trong chữ.
11. **"Tạm ẩn" trang:**
    - bản PPTX giữ slide và đặt ẩn (`slide._element.set('show','0')`);
    - bản PDF bỏ trang đó;
    - số trang giữ nguyên để hiện lại dễ.
12. **"Bỏ vĩnh viễn" trang:** xóa khỏi bản build (không chỉ ẩn), đánh lại số theo mục 10.
13. **Mọi biểu đồ thời gian (Gantt, roadmap, timeline) đều dùng cột quý.** Soát hết từng trang, kể cả các Gantt ở trang chi tiết (Web, MASA…). Không để sót cột T1–T12.
14. **Ngoại lệ mốc tháng:** chỉ ghi tháng khi anh nói rõ cho đúng mục đó, ví dụ "Bổ nhiệm từ tháng 1/2027". Các trang khác vẫn theo quý.
15. **Con số nào cũng phải trả lời được "lấy từ đâu".** Số không có nguồn thì hỏi anh hoặc ghi `[cần chốt]`. Ví dụ "300 trang web" không có nguồn, anh đã đổi thành "1.000 bài viết web/năm" (250 bài/quý).
16. **Sản phẩm chưa cam kết thì ghi NGHIÊN CỨU**, không tính vào cam kết. Ví dụ Money Market Fund.
17. **Hành trình khách hàng chia theo tuần** (TUẦN 1 – 4, NGỦ ĐÔNG, VIP), không chia theo ngày.
18. **Trang nhân sự:**
    - Vẽ sơ đồ tổ chức theo thứ tự: Head of Digital Business → 3 nhánh → trưởng nhóm hiện có → chuyên viên tuyển mới.
    - Không đặt bảng "Chi phí cần duyệt" trên trang này.
    - Trang đề xuất bổ nhiệm lấy nguyên chức danh, tỷ trọng, phạm vi và KPI từ JD. Không tự cộng ra số mới.
19. **Trang cuối chỉ ghi "Xin cảm ơn."**, không thêm "Hỏi và thảo luận".
20. **Anh bảo "làm đẹp, wow hơn" nghĩa là chỉ đổi design.** Giữ nguyên chữ và số. Không thêm số "hero" tự tính, không đổi nhãn, không viết lại câu. Muốn thêm nội dung thì hỏi trước.

Nếu phòng có file ghi các quyết định nội dung đã chốt cho deck đang sửa (tên gọi, mốc, nhân sự, sản phẩm), đọc file đó trước. File này không kèm trong bản chia sẻ.

## Văn phong kế hoạch
- Tiêu đề trang là một câu kết luận có số, ≤ 80 ký tự để vừa một dòng. Ví dụ: "Mục tiêu năm: 5.000 tài khoản mở mới, 1.000 tài khoản active".
- Một câu một ý. Bỏ từ đệm ("nhằm mục đích", "việc", "thực hiện", "có thể nói"). Ưu tiên danh từ + số + mốc quý: "CDXP vận hành Q2".
- Gạch đầu dòng ≤ 50 ký tự, bắt đầu bằng danh từ hoặc động từ.
- Viết tắt thống nhất: Q1–Q4 (quý); TK (tài khoản), HĐ (hợp đồng) chỉ dùng trong bảng.
- Cách tính để không bị soi thì ghi ra file đi kèm hoặc báo trong chat, không để chữ nhỏ trên slide.
- Không dùng giọng AI, không cảm thán, không "chúng tôi tin rằng".

## Quy trình 7 bước
Giữ task list. Mỗi bước có đầu ra kiểm được.

### Bước 1. Dump toàn bộ chữ
```bash
python -I -X utf8 "<skill>/scripts/dump_pptx.py" "<file.pptx>" > dump.txt        # thêm --geo để lấy kích thước, màu
```
Đọc **hết** dump. Lập 3 danh sách: mốc thời gian; con số và phép tính; tham chiếu chéo (`trang NN`, phụ lục, file khác).

### Bước 2. Soát số liệu
Theo `references/kiem-tra-so-lieu.md`. Ghi mỗi lỗi: trang, số đang ghi, số đúng, cách tính.

### Bước 3. Soát timeline, xếp theo quý
- Lấy mốc trong JD làm neo, rồi quy về quý. Mốc tháng trong JD (ví dụ "T6") đổi thành quý chứa nó ("Q2").
- Q1 có cổng nghiệm thu cuối quý, với điều kiện đo được. Cuối mỗi quý có một mốc kiểm soát bằng số, ví dụ số lần ra mắt 3 · 5 · 2, rồi 10.000 TK ở Q4.
- Timeline hay roadmap dùng cột quý. Không có hàng nhãn tháng.
- Phần chuẩn bị chạy song song từ Q1 thì ghi rõ.
- Nếu dời ngày ra mắt tạo khoảng trống (khuyến mãi cũ hết trước khi chương trình mới ra mắt), nêu cách lấp dưới dạng đề xuất.
- Cập nhật đồng bộ ở mọi chỗ có mốc:
  - bìa, ngày trình, footer, mục lục;
  - tóm tắt theo quý, ma trận hạng mục × quý;
  - lộ trình, timeline, roadmap;
  - trang chi tiết, bảng chi phí, đề xuất, trang cuối.

### Bước 4. Đối chiếu JD và KPI
Theo `references/doi-chieu-jd.md`. Lập ma trận `đầu việc JD × trang`. Việc JD đã cam kết mà deck chưa có thì xử lý theo một trong hai cách:
- lồng vào trang cùng bản chất;
- thêm trang mới, nếu là cả một mảng.

### Bước 5. Sắp mạch trang
Theo khung của từng loại kế hoạch trong `references/cau-truc-deck.md` (kinh doanh, social media, nhân sự/JD):
- tóm tắt theo quý ở đầu;
- bối cảnh đặt ngay trước giải pháp;
- nguồn lực và đề xuất ở cuối.

### Bước 6. Sửa file
- Deck chưa đúng design MAS thì chạy `scripts/restyle.py` một lần (xem `references/design-mas.md`).
- Viết **một script sửa duy nhất** dùng `scripts/pptx_kit.py`, chạy lại được từ đầu trên bản nguồn. Script nên làm đủ các việc: bỏ trang, xếp theo quý, dựng trang tóm tắt 4 quý và ma trận hạng mục × quý, viết gọn tiêu đề, chuẩn hóa màu.
- Hàm chính của `pptx_kit.py`:
  - chữ: `rep` (có assert số lần thay), `rep_all`, `setx`, `byid`;
  - vẽ: `tb`, `rect`, `marker`, `head`, `foot`;
  - dựng lại: `kill_body`, `kill_bars`, `dup_slide`;
  - trang: `sld_ids`, `set_order`, `remap_refs`, `replace_all`, `renumber`;
  - màu: `recolor({mã cũ: token})`, `text_on_cam()` (chữ trên khối cam phải là chữ đen).
- Khi thêm hoặc bớt trang, làm theo thứ tự này cho an toàn:
  1. `remap_refs` trên chữ cũ;
  2. `set_order`; nếu bỏ trang thì gọi thêm `p.part.drop_rel`;
  3. sửa chữ theo số trang mới;
  4. `renumber`.

### Bước 7. Xuất, soát, bàn giao
```bash
python -I -X utf8 "<skill>/scripts/audit_tokens.py" "<file.pptx>"           # màu, font, chữ < 6,5 pt, tràn khổ
powershell -NoProfile -ExecutionPolicy Bypass -File "<skill>\scripts\topdf.ps1" -In "<win .pptx>" -Out "<win .pdf>"
python -I -X utf8 "<skill>/scripts/preview.py" "<file.pdf>" --scan "Giai đoạn,Q4.2026,[ ],hoạt động,Chợ quỹ,Chợ chiến lược,MCP Trading,Conversion & Performance,Chung Chánh,300 trang,Hỏi và thảo luận,NGUỒN"
# Soát thêm mốc tháng/ngày còn sót trong năm kế hoạch:
grep -nE "\bT1?[0-9]\.20(27)|\b[0-3][0-9]\.(0[1-9]|1[0-2])\b|ngày [0-9]{1,2}\b" <script hoặc dump>
```
Xem lưới ảnh bằng mắt. Lỗi hay gặp:
- tiêu đề tràn;
- mô tả đè dòng kết quả;
- khung đề xuất đè chú thích;
- Gantt lệch cột;
- khoảng trống lớn hơn 1/4 trang.

Sửa rồi xuất lại tới khi sạch. Bàn giao gồm:
- chuyển bản cũ vào `_ban-cu`, tên có số phiên bản tăng dần và lý do, ví dụ `..._v23_bo-nhiem-42-trang.pdf` (xem số lớn nhất trong `_ban-cu` trước khi đặt);
- luôn giao cả PDF và PPTX. Deck dựng bằng HTML (kiểu CI) thì PPTX là ảnh từng trang rộng 2880 px, notes chứa chữ của trang: dùng `mas-ci-dung-deck/scripts/xuat_pptx_anh.py`;
- đặt tên mới, ví dụ `MAS_KinhDoanhSo_KeHoach_2027.pptx` và `.pdf`;
- gửi file;
- báo cáo: những gì đã đổi, lỗi số đã sửa (cũ → mới), giả định và `[cần chốt]` còn lại, điểm có thể bị hỏi vặn.

## Môi trường máy này
- Tool PowerShell có thể bị tắt: chạy qua Bash bằng `powershell -NoProfile -ExecutionPolicy Bypass -File …`, đổi đường dẫn bằng `cygpath -w`.
- Python: `python -I -X utf8`, cần `python-pptx`, `pymupdf`, `Pillow`.
- Font Noto Sans cài ở cấp người dùng. Logo navy nền trong suốt: `assets/logo_navy.png`.
