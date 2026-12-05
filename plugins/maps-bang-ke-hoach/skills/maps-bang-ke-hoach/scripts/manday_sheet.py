import openpyxl, sys, json
from openpyxl.styles import Font, PatternFill, Border, Side, Alignment
from openpyxl.worksheet.datavalidation import DataValidation

F = "Noto Sans"
CAM, CAMDAM, DEN, PHU, MO, KE, TRANG, INPUT = "F58220", "CB6015", "000000", "48535B", "A0A6A8", "E5E4E1", "FFFFFF", "FFF4EA"
N = {'Hằng ngày': 250, 'Hằng tuần': 52, 'Hằng tháng': 12, 'Hằng quý': 4, 'Một lần': 1, '2 lần/năm': 2}
G1, G2, G3 = '01 Tăng trưởng khách hàng', '02 Vận hành & phối hợp', '03 Tự động hóa chăm sóc KH'
# [nhóm, việc, đầu việc, tần suất, số lần/năm (None = quy đổi), giờ/lần, người làm, cơ sở giả định]
T = [
 [G1, '1.1 Kích hoạt tài khoản mới', 'Lọc danh sách tài khoản mới', 'Hằng ngày', None, 0.33, 'Chuyên viên', '20 phút xuất và lọc từ MAPIS'],
 [G1, '1.1 Kích hoạt tài khoản mới', 'Hướng dẫn giao dịch lần đầu', 'Hằng ngày', None, 3.33, 'Chuyên viên', '20 KH/ngày × 10 phút'],
 [G1, '1.1 Kích hoạt tài khoản mới', 'Tăng tỷ lệ giao dịch trong 30 ngày', 'Hằng tháng', None, 4, 'Trưởng nhóm', 'Đo tỷ lệ, phối hợp CS gửi ZNS'],
 [G1, '1.2 Tiểu khoản phát sinh phí', 'Chuyển phí Zero fee về 0,1%', 'Theo đợt', 12, 4, 'Chuyên viên', '12 đợt/năm × 4 giờ lọc, trình, kiểm tra'],
 [G1, '1.2 Tiểu khoản phát sinh phí', 'Bán chéo sản phẩm', 'Hằng tháng', None, 16, 'Trưởng nhóm', 'Lên tệp, nội dung, gửi, đo kết quả'],
 [G1, '1.2 Tiểu khoản phát sinh phí', 'Tăng tiểu khoản có phí', 'Hằng tuần', None, 1, 'Chuyên viên', 'Cập nhật số tiểu khoản hằng tuần'],
 [G1, '1.3 Tăng AUM Non-broker', 'Chuyển KH từ môi giới sang Non-broker', 'Khi phát sinh', 48, 1.5, 'Chuyên viên', 'Khoảng 4 ca/tháng × 1,5 giờ'],
 [G1, '1.3 Tăng AUM Non-broker', 'Chăm sóc KH VIP', '2 lần/năm', None, 24, 'Chuyên viên', 'Chọn quà, gửi, xác nhận mỗi dịp'],
 [G1, '1.3 Tăng AUM Non-broker', 'Tăng AUM cuối kỳ', 'Hằng tháng', None, 4, 'Trưởng nhóm', 'Theo dõi AUM, đề xuất lãi margin VIP'],
 [G1, '1.4 Tài khoản ngủ đông', 'Chốt tệp và mức nền', 'Một lần', None, 24, 'Trưởng nhóm', '3 ngày phân tích dữ liệu'],
 [G1, '1.4 Tài khoản ngủ đông', 'Gửi nội dung theo nhóm KH', 'Hằng tháng', 9, 8, 'Chuyên viên', 'Từ Q2: 9 đợt × 8 giờ'],
 [G1, '1.4 Tài khoản ngủ đông', 'Kéo KH quay lại giao dịch', 'Hằng quý', None, 4, 'Trưởng nhóm', 'Đo so với mức nền'],
 [G2, '2.1 Ký quỹ & yêu cầu KH qua Base', 'Cảnh báo tỷ lệ ký quỹ', 'Hằng ngày', None, 0.5, 'Chuyên viên', '30 phút rà và báo KH'],
 [G2, '2.1 Ký quỹ & yêu cầu KH qua Base', 'Trình Base đúng phòng', 'Hằng ngày', None, 0.75, 'Chuyên viên', 'Khoảng 5 yêu cầu/ngày × 9 phút'],
 [G2, '2.1 Ký quỹ & yêu cầu KH qua Base', 'Giữ thời gian phản hồi', 'Hằng tuần', None, 1, 'Trưởng nhóm', 'Rà SLA P1–P3'],
 [G2, '2.2 Bản tin & nội dung', 'Phát hành bản tin thị trường', 'Hằng ngày', None, 1.5, 'Chuyên viên', '3 bản/ngày × 30 phút'],
 [G2, '2.2 Bản tin & nội dung', 'Dẫn khuyến nghị và số liệu quỹ', 'Hằng tuần', None, 1, 'Chuyên viên', 'Lấy từ Research, Fund'],
 [G2, '2.2 Bản tin & nội dung', 'Bài đọc thứ Sáu', 'Hằng tuần', None, 3, 'Chuyên viên', 'Soạn bài, gắn video'],
 [G2, '2.3 Phí, ứng dụng & nghiệm thu', 'Đối soát phí', 'Theo đợt', 12, 3, 'Chuyên viên', '12 lần điều chỉnh/năm'],
 [G2, '2.3 Phí, ứng dụng & nghiệm thu', 'Theo dõi lỗi app/web', 'Khi phát sinh', 100, 0.5, 'Chuyên viên', 'Khoảng 2 lỗi/tuần'],
 [G2, '2.3 Phí, ứng dụng & nghiệm thu', 'Nghiệm thu (UAT)', 'Theo đợt', 12, 6, 'Trưởng nhóm', '12 bản phát hành/năm'],
 [G3, '3.1 Hành trình tự động Zalo OA + email', 'Xin quyền công cụ', 'Một lần', None, 8, 'Trưởng nhóm', 'Làm việc với IT, pháp chế'],
 [G3, '3.1 Hành trình tự động Zalo OA + email', 'Kịch bản KH mới', 'Một lần', None, 40, 'Trưởng nhóm', 'Thiết kế, dựng, kiểm thử'],
 [G3, '3.1 Hành trình tự động Zalo OA + email', 'Kịch bản ngủ đông, hết ưu đãi', 'Một lần', 2, 32, 'Trưởng nhóm', '2 kịch bản × 32 giờ'],
 [G3, '3.2 Mẫu trả lời chat CRM', 'Soạn bộ mẫu trả lời', 'Một lần', None, 40, 'Trưởng nhóm', 'Tổng hợp câu hỏi, viết mẫu'],
 [G3, '3.2 Mẫu trả lời chat CRM', 'Áp dụng mẫu chuẩn', 'Hằng tháng', 9, 2, 'Trưởng nhóm', 'Từ Q2: rà ca chat'],
 [G3, '3.2 Mẫu trả lời chat CRM', 'Báo cáo phản hồi', 'Hằng tuần', None, 1, 'Chuyên viên', 'Tổng hợp theo ca, P1–P3'],
 [G3, '3.3 Báo cáo tự động', 'Báo cáo tuần tự động', 'Hằng tuần', None, 4, 'Chuyên viên', 'Hiện làm tay 4 giờ/tuần'],
 [G3, '3.3 Báo cáo tự động', 'Soát số liệu', 'Hằng tuần', None, 1, 'Trưởng nhóm', 'Kiểm tra trước khi gửi'],
 [G3, '3.3 Báo cáo tự động', 'Rút ngắn thời gian làm báo cáo', 'Hằng quý', None, 4, 'Trưởng nhóm', 'Đo và cải tiến'],
]
for t in T:
    if t[4] is None:
        t[4] = N[t[3]]

wb = openpyxl.load_workbook(sys.argv[1], rich_text=True)
if "Man-day" in wb.sheetnames:
    del wb["Man-day"]
ws = wb.create_sheet("Man-day")


def fnt(c, color=PHU, b=False, sz=10): c.font = Font(name=F, sz=sz, b=b, color="FF" + color)
def fill(c, h): c.fill = PatternFill("solid", fgColor="FF" + h)
def al(c, h="left", v="center", wrap=False, indent=0): c.alignment = Alignment(horizontal=h, vertical=v, wrap_text=wrap, indent=indent)
def sd(s, col): return Side(style=s, color="FF" + col)


for k, w in zip("ABCDEFGHIJ", [27, 30, 40, 13, 11, 10, 11, 12, 13, 40]):
    ws.column_dimensions[k].width = w
for c in range(1, 11):
    fill(ws.cell(1, c), CAM)
ws.row_dimensions[1].height = 4
ws["A2"] = "Ước tính man-day · Vận hành Nền tảng Số 2027"; fnt(ws["A2"], DEN, True, 18); al(ws["A2"], v="bottom")
ws.row_dimensions[2].height = 34
ws["A3"] = "Ô nền cam nhạt là thông số và giả định, sửa trực tiếp. Thời gian mỗi lần cần đo thực tế 2 tuần để chốt."
fnt(ws["A3"], PHU, False, 10); al(ws["A3"], v="top")


def label(r, text, c1=1, c2=10):
    ws.cell(r, c1, text); ws.row_dimensions[r].height = 24
    for c in range(c1, c2 + 1):
        x = ws.cell(r, c); fnt(x, DEN, True, 9.5); al(x, v="bottom"); x.border = Border(bottom=sd("thin", DEN))


def hair(r, c1, c2):
    for c in range(c1, c2 + 1):
        ws.cell(r, c).border = Border(bottom=sd("hair", KE))


# Thông số: C6 giờ/tháng · C7 hiệu dụng · C8 giờ/man-day · C9 nhân sự hiện có · C10 hệ số thấp · C11 hệ số cao
label(5, "THÔNG SỐ", 1, 3)
params = [("Giờ làm việc/tháng", 176, "0"), ("Tỷ lệ thời gian hiệu dụng (trừ họp, đào tạo, nghỉ phép)", 0.8, "0%"),
          ("Số giờ một man-day", 8, "0"), ("Nhân sự hiện có", 1, "0"), ("Hệ số kịch bản thấp", 0.8, "0.0"),
          ("Hệ số kịch bản cao", 1.2, "0.0")]
for i, (n, v, f) in enumerate(params):
    r = 6 + i; ws.row_dimensions[r].height = 22
    ws.cell(r, 1, n); fnt(ws.cell(r, 1), PHU)
    x = ws.cell(r, 3, v); fill(x, INPUT); fnt(x, DEN, True, 11); al(x, "right", indent=1); x.number_format = f
    hair(r, 1, 3)

D0 = 25; D1 = D0 + len(T) - 1
RG, RH, RA, RI = (f"${k}${D0}:${k}${D1}" for k in "GHAI")

label(13, "KẾT QUẢ", 1, 3)
res = [(14, "Tổng giờ công/năm", f"=SUM({RG})", "#,##0", False),
       (15, "Tổng man-day/năm", f"=SUM({RH})", "#,##0", True),
       (16, "Năng lực 1 người (man-day hiệu dụng/năm)", "=C6*12*C7/C8", "#,##0", False),
       (17, "Số người cần · kịch bản cơ sở", "=C15/C16", "0.00", True),
       (18, "Số người cần · kịch bản thấp", "=C17*C10", "0.00", False),
       (19, "Số người cần · kịch bản cao", "=C17*C11", "0.00", False),
       (20, "Thiếu hụt so với nhân sự hiện có", "=C17-C9", "0.00", True),
       (21, "Đề xuất tuyển thêm (làm tròn lên)", "=MAX(0,ROUNDUP(C20,0))", '0" người"', True)]
for r, n, fml, fmt, big in res:
    ws.row_dimensions[r].height = 30 if big else 24
    ws.cell(r, 1, n); fnt(ws.cell(r, 1), DEN if big else PHU, big, 10.5 if big else 10)
    x = ws.cell(r, 3, fml); fnt(x, CAMDAM if r in (20, 21) else DEN, True, 14 if big else 11)
    al(x, "right", indent=1); x.number_format = fmt
    hair(r, 1, 3)

# Bảng phụ: theo nhóm (E14:H17) và theo người làm (E19:H21)
def mini(r0, title, names, col):
    label(r0, title, 5, 8)
    ws.cell(r0, 7, "Man-day"); ws.cell(r0, 8, "Số người")
    for c in (7, 8):
        al(ws.cell(r0, c), "right", v="bottom")
    for i, n in enumerate(names):
        r = r0 + 1 + i; ws.row_dimensions[r].height = 24
        ws.cell(r, 5, n); fnt(ws.cell(r, 5), DEN); ws.merge_cells(start_row=r, start_column=5, end_row=r, end_column=6)
        crit = f'LEFT(E{r},2)&"*"' if n[:2].isdigit() else f"E{r}"   # nhóm: khớp theo mã 01/02/03
        g = ws.cell(r, 7, f"=SUMIF({col},{crit},{RH})"); h = ws.cell(r, 8, f"=G{r}/$C$16")
        g.number_format = "#,##0"; h.number_format = "0.00"
        for x in (g, h):
            fnt(x, DEN, True, 11); al(x, "right")
        hair(r, 5, 8)


mini(14, "THEO NHÓM", ["01 Tăng trưởng KH", "02 Vận hành", "03 Tự động hóa"], RA)
mini(19, "THEO NGƯỜI LÀM", ["Trưởng nhóm", "Chuyên viên"], RI)

# Chi tiết
label(23, "CHI TIẾT THEO ĐẦU VIỆC")
hdr = ["Nhóm", "Việc cụ thể", "Đầu việc", "Tần suất", "Số lần/năm", "Giờ/lần", "Giờ/năm", "Man-day/năm", "Người làm", "Cơ sở giả định"]
ws.row_dimensions[24].height = 26
for c, h in enumerate(hdr, 1):
    x = ws.cell(24, c, h); fnt(x, DEN, True, 9)
    al(x, "right" if 5 <= c <= 8 else "left", indent=1 if c in (1, 2, 3) else 0)
    x.border = Border(bottom=sd("medium", DEN))
for i, t in enumerate(T):
    r = D0 + i; ws.row_dimensions[r].height = 22
    newg = i == 0 or t[0] != T[i - 1][0]
    vals = [t[0], t[1], t[2], t[3], t[4], t[5], f"=E{r}*F{r}", f"=G{r}/$C$8", t[6], t[7]]
    for c, v in enumerate(vals, 1):
        x = ws.cell(r, c, v)
        x.border = Border(top=sd("thin", DEN) if newg else sd("hair", KE))
        if c == 1:
            fnt(x, DEN if newg else MO, newg, 9.5); al(x, indent=1)
        elif c == 2:
            fnt(x, DEN, False, 9.5); al(x, indent=1)
        elif c == 3:
            fnt(x, DEN, True, 10); al(x, indent=1)
        elif c in (5, 6):
            fill(x, INPUT); fnt(x, DEN, False, 10); al(x, "right", indent=1); x.number_format = "0" if c == 5 else "0.0#"
        elif c == 7:
            fnt(x, PHU, False, 10); al(x, "right", indent=1); x.number_format = "#,##0"
        elif c == 8:
            fnt(x, DEN, True, 10.5); al(x, "right", indent=1); x.number_format = "#,##0.0"
        elif c == 9:
            fnt(x, CAMDAM if v == "Trưởng nhóm" else PHU, v == "Trưởng nhóm", 9.5); al(x)
        else:
            fnt(x, PHU, False, 9.5); al(x)
dv = DataValidation(type="list", formula1='"Trưởng nhóm,Chuyên viên"', allow_blank=False)
ws.add_data_validation(dv); dv.add(f"I{D0}:I{D1}")
r = D1 + 1; ws.row_dimensions[r].height = 30
for c in range(1, 11):
    x = ws.cell(r, c); fill(x, DEN); fnt(x, TRANG, True, 10); al(x, indent=1)
ws.cell(r, 1, "TỔNG CỘNG")
for c, k in ((7, RG), (8, RH)):
    x = ws.cell(r, c, f"=SUM({k})"); x.number_format = "#,##0"; al(x, "right", indent=1)
fnt(ws.cell(r, 7), TRANG, True, 10); fnt(ws.cell(r, 8), CAM, True, 12)

ws.sheet_view.showGridLines = False
ws.page_setup.orientation = "landscape"; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0
ws.sheet_properties.pageSetUpPr.fitToPage = True
ws.oddFooter.left.text = "MAN-DAY · DIGITAL PLATFORM OPERATIONS · DIGITAL BUSINESS"; ws.oddFooter.left.font = F; ws.oddFooter.left.size = 8
ws.oddFooter.right.text = "&P / &N"; ws.oddFooter.right.size = 8
wb.save(sys.argv[2])

tot = sum(t[4] * t[5] for t in T); cap = 176 * 12 * 0.8 / 8
print(json.dumps({
    "hours": round(tot, 1), "md": round(tot / 8, 1), "cap": round(cap, 1), "fte": round(tot / 8 / cap, 2),
    "groups": {g: round(sum(t[4] * t[5] for t in T if t[0] == g) / 8, 1) for g in (G1, G2, G3)},
    "roles": {k: round(sum(t[4] * t[5] for t in T if t[6] == k) / 8, 1) for k in ("Trưởng nhóm", "Chuyên viên")},
    "top": sorted([(t[2], round(t[4] * t[5] / 8, 1)) for t in T], key=lambda x: -x[1])[:6]}, ensure_ascii=False, indent=1))
