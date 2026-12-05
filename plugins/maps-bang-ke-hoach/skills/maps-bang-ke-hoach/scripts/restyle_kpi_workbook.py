"""Đổi giao diện file KPI nhiều sheet (mẫu "KẾ HOẠCH CÔNG VIỆC VÀ KPI" của Digital Business) sang bộ Social của MAPS.

Chỉ đổi giao diện: màu, font, đường kẻ, chiều cao dòng, logo. Không đổi chữ trong bảng, ô gộp, độ rộng cột, công thức.
Ngoại lệ duy nhất: ảnh banner xanh của mẫu cũ (có chữ tiêu đề nằm trong ảnh) được thay bằng tiêu đề chữ ở ô B1 và logo thật.

Dùng:
  python -I -X utf8 restyle_kpi_workbook.py <vao.xlsx> <ra_tam.xlsx> <logo.png> "<chân trang>"
  python -I -X utf8 ignore_errors.py <ra_tam.xlsx> <ra.xlsx>

Sheet được nhận theo tên: "Kế hoạch", "Mô tả công việc", "Chỉ số đo lường", "Lộ trình…", "Nhân sự & ngân sách", "Nguồn tham khảo".
Dòng nào là tiêu đề cột / thân / tổng được tự dò (xem các hàm find_*), nên dùng được cho file KPI của nhân sự khác cùng mẫu.
"""
import re, sys
import openpyxl
from openpyxl.styles import Font, PatternFill, Border, Side, Alignment
from openpyxl.cell.rich_text import CellRichText, TextBlock
from openpyxl.cell.text import InlineFont
from openpyxl.drawing.image import Image
from openpyxl.drawing.spreadsheet_drawing import OneCellAnchor, AnchorMarker
from openpyxl.drawing.xdr import XDRPositiveSize2D
from openpyxl.utils import get_column_letter as gl
from openpyxl.utils.units import pixels_to_EMU

F = "Noto Sans"
CAM, CAMDAM, CAMNHAT, NAVY, DEN, PHU, MO = "F58220", "CB6015", "F0B26B", "043B72", "000000", "48535B", "A0A6A8"
NEN, NEN2, VIEN, KE, TRANG, NHAP = "ECEFF4", "F7F8FA", "CDCECB", "E5E4E1", "FFFFFF", "FFF4EA"
SYMBOLS = "→←↑↓"

src, dst, logo_png = sys.argv[1], sys.argv[2], sys.argv[3]
footer = sys.argv[4] if len(sys.argv) > 4 else "KPI 2027 · DIGITAL BUSINESS"
wb = openpyxl.load_workbook(src, rich_text=True)


# ---------- tiện ích ----------
def fnt(c, color=PHU, b=False, sz=10, u=None): c.font = Font(name=F, sz=sz, b=b, color="FF" + color, u=u)
def fill(c, h): c.fill = PatternFill("solid", fgColor="FF" + h) if h else PatternFill(fill_type=None)
def al(c, h=None, v="center", wrap=True, indent=0, shrink=False):
    c.alignment = Alignment(horizontal=h, vertical=v, wrap_text=wrap and not shrink, indent=indent, shrink_to_fit=shrink)
def sd(style, color): return Side(style=style, color="FF" + color)
def bd(c, top=None, bottom=None, left=None, right=None):
    c.border = Border(top=top or Side(), bottom=bottom or Side(), left=left or Side(), right=right or Side())


def plain(v):
    if isinstance(v, CellRichText):
        return "".join(b.text if isinstance(b, TextBlock) else b for b in v)
    return "" if v is None else str(v)


def runs(text, sz, color, b):
    out = []
    for part in re.split("([" + SYMBOLS + "])", text):
        if part:
            out.append(TextBlock(InlineFont(rFont="Arial" if part in SYMBOLS else F, sz=sz, b=b, color="FF" + color), part))
    return out


def arrows(c, sz, color, b=False):
    t = plain(c.value)
    if t and any(s in t for s in SYMBOLS):
        c.value = CellRichText(runs(t, sz, color, b))


def lead_rich(c, sz, lead_color=DEN, rest_color=PHU, sep=":"):
    """'Nhãn: phần sau' → nhãn đậm, phần sau thường."""
    t = plain(c.value)
    if sep in t:
        a, b = t.split(sep, 1)
        c.value = CellRichText(runs(a + sep, sz, lead_color, True) + runs(b, sz, rest_color, False))


def col_px(ws, c):
    w = ws.column_dimensions[gl(c)].width if gl(c) in ws.column_dimensions else None
    return int((w or 8.43) * 7 + 5)


def place_logo(ws, row, last_col, width=150, top_px=6):
    """Neo logo sao cho mép phải trùng mép phải cột cuối của bảng."""
    H = round(width * 27.5 / 85.6)
    right = sum(col_px(ws, c) for c in range(1, last_col + 1))
    x, c = right - width, 1
    while x >= col_px(ws, c):
        x -= col_px(ws, c); c += 1
    img = Image(logo_png); img.width, img.height = width, H
    img.anchor = OneCellAnchor(_from=AnchorMarker(col=c - 1, colOff=pixels_to_EMU(max(x, 0)), row=row - 1, rowOff=pixels_to_EMU(top_px)),
                               ext=XDRPositiveSize2D(pixels_to_EMU(width), pixels_to_EMU(H)))
    ws.add_image(img)


def reset(ws, c1, c2, r2):
    for r in range(1, r2 + 1):
        for c in range(c1, c2 + 1):
            x = ws.cell(r, c); fill(x, None); bd(x); fnt(x)


def header_row(ws, r, c1, c2, h=26, align=None, indent=None):
    ws.row_dimensions[r].height = h
    for c in range(c1, c2 + 1):
        x = ws.cell(r, c); fnt(x, DEN, True, 9)
        al(x, (align or {}).get(c, "center" if c > c1 else "left"), indent=1 if c in (c1, *(indent or ())) else 0)
        bd(x, bottom=sd("medium", DEN))


def top_block(ws, c1, c2, title_row=2):
    """Dải cam 4px ở dòng 1, tiêu đề đen, phụ đề xám, logo bên phải; bỏ gạch cam cũ ở dòng 4."""
    for c in range(c1, c2 + 1):
        fill(ws.cell(1, c), CAM)
    ws.row_dimensions[1].height = 4
    t = ws.cell(title_row, c1); fnt(t, DEN, True, 18); al(t, wrap=False, v="bottom")
    s = ws.cell(title_row + 1, c1); fnt(s, PHU, False, 9.5); al(s, wrap=False, v="top")
    ws.row_dimensions[title_row].height = 40; ws.row_dimensions[title_row + 1].height = 22
    ws.row_dimensions[4].height = 8; ws.row_dimensions[5].height = 10
    place_logo(ws, title_row, c2)


def finish(ws):
    ws.sheet_view.showGridLines = False
    ws.oddFooter.left.text = footer; ws.oddFooter.left.font = F; ws.oddFooter.left.size = 8; ws.oddFooter.left.color = PHU
    ws.oddFooter.right.text = "&P / &N"; ws.oddFooter.right.font = F + ",Bold"; ws.oddFooter.right.size = 8


def merged_top_left(ws):
    return {(m.min_row, m.min_col): m for m in ws.merged_cells.ranges}


# ---------- Sheet 1: Kế hoạch ----------
def sheet_ke_hoach(ws):
    c1, c2 = 2, 10                                       # B..J
    hdr = next(r for r in range(1, 40) if plain(ws.cell(r, 2).value).strip().upper() == "STT")
    total = next(r for r in range(hdr, ws.max_row + 1) if "TỔNG" in plain(ws.cell(r, 3).value).upper())
    ev = total - 1
    reset(ws, c1, c2, ws.max_row)
    ws._images = []                                      # bỏ banner ảnh cũ (chữ tiêu đề nằm trong ảnh)

    # Tiêu đề trên cùng: gạch cam dày + tiêu đề chữ + logo
    ws.row_dimensions[1].height = 58
    for c in range(c1, c2 + 1):
        bd(ws.cell(1, c), top=sd("thick", CAM))
    t = ws.cell(1, c1)
    if not plain(t.value):
        t.value = "Kế hoạch công việc và KPI năm 2027"
    fnt(t, DEN, True, 20); al(t, wrap=False, v="center")
    place_logo(ws, 1, c2, top_px=18)

    # Nhân viên / Giai đoạn
    for r in (2, 3):
        ws.row_dimensions[r].height = 30
        fnt(ws.cell(r, 2), PHU, True, 8.5); al(ws.cell(r, 2), "left", v="center")
        fnt(ws.cell(r, 3), DEN, r == 2, 11 if r == 2 else 10); al(ws.cell(r, 3), "left", wrap=False)
        for c in range(3, 9):
            bd(ws.cell(r, c), bottom=sd("hair", VIEN))

    # Nhãn mục I và dòng hướng dẫn
    fnt(ws.cell(hdr - 2, 2), DEN, True, 12); al(ws.cell(hdr - 2, 2), "left", v="bottom", wrap=False)
    fnt(ws.cell(hdr - 1, 2), PHU, False, 9); al(ws.cell(hdr - 1, 2), "left", v="top", wrap=False)
    ws.row_dimensions[hdr - 2].height = 24; ws.row_dimensions[hdr - 1].height = 18
    header_row(ws, hdr, c1, c2, h=32, align={2: "center", 3: "left", 4: "left", 5: "left", 8: "left", 9: "center", 10: "left"})
    al(ws.cell(hdr, 2), "center", wrap=False)            # "STT" trong cột hẹp: không xuống dòng

    # Thân bảng
    groups = [r for r in range(hdr + 1, ev) if plain(ws.cell(r, 2).value)]
    merged = merged_top_left(ws)
    for r in range(hdr + 1, ev):
        new_group = r in groups
        top = sd("thin", DEN) if new_group else sd("hair", KE)
        for c in range(c1, c2 + 1):
            x = ws.cell(r, c)
            if c in (2, 3, 9):                           # cột gộp theo nhóm: chỉ kẻ ở đầu nhóm
                if new_group: bd(x, top=sd("thin", DEN))
                if c in (2, 3): fill(x, NEN2)
            else:
                bd(x, top=top)
        b, g, d, e, h, w, j = (ws.cell(r, c) for c in (2, 3, 4, 5, 8, 9, 10))
        fnt(b, CAM, True, 14); al(b, "center", v="center")
        if plain(g.value):
            fnt(g, DEN, True, 10.5); al(g, "left", v="center", indent=1)
            name, _, rest = plain(g.value).partition("\n")
            g.value = CellRichText(runs(name, 10.5, DEN, True) + ([TextBlock(InlineFont(rFont=F, sz=9, color="FF" + PHU), "\n" + rest)] if rest else []))
        dt = plain(d.value)
        m = re.match(r"^(\d+\.\d+)\s+(.*)$", dt, re.S)
        fnt(d, DEN, True, 10); al(d, "left", indent=1)
        if m:
            d.value = CellRichText([TextBlock(InlineFont(rFont=F, sz=9, b=True, color="FF" + CAMDAM), m.group(1) + "  "),
                                    TextBlock(InlineFont(rFont=F, sz=10, b=True, color="FF" + DEN), m.group(2))])
        fnt(e, PHU, False, 9.5); al(e, "left"); arrows(e, 9.5, PHU)
        for c in (6, 7):
            x = ws.cell(r, c); fnt(x, PHU, False, 9.5); al(x, "center")
        fnt(h, DEN, True, 9.5); al(h, "left"); arrows(h, 9.5, DEN, True)
        fnt(w, DEN, True, 15); al(w, "center"); w.number_format = "0%"
        fnt(j, PHU, False, 9); al(j, "left")

    # Đánh giá quản lý (nền xám) và Tổng cộng (khối đen, số cam)
    ws.row_dimensions[ev].height = 28
    for c in range(c1, c2 + 1):
        x = ws.cell(ev, c); fill(x, NEN); bd(x, top=sd("thin", DEN)); fnt(x, DEN, True, 10); al(x, "left", wrap=False)
    fnt(ws.cell(ev, 2), CAM, True, 12); al(ws.cell(ev, 2), "center")
    al(ws.cell(ev, 3), "left", indent=1, wrap=False)
    fnt(ws.cell(ev, 9), DEN, True, 15); al(ws.cell(ev, 9), "center")
    ws.row_dimensions[total].height = 32
    for c in range(c1, c2 + 1):
        x = ws.cell(total, c); fill(x, DEN); fnt(x, TRANG, True, 10); al(x, "left", wrap=False)
    al(ws.cell(total, 3), "left", indent=1, wrap=False)
    fnt(ws.cell(total, 9), CAM, True, 15); al(ws.cell(total, 9), "center", wrap=False)
    fnt(ws.cell(total, 10), TRANG, True, 9.5); al(ws.cell(total, 10), "left", wrap=False)

    # Mục II: yêu cầu khác
    sec = next(r for r in range(total + 1, ws.max_row + 1) if plain(ws.cell(r, 2).value))
    fnt(ws.cell(sec, 2), DEN, True, 12); al(ws.cell(sec, 2), "left", v="bottom", wrap=False)
    ws.row_dimensions[sec].height = 30; ws.row_dimensions[total + 1].height = 14
    for c in range(c1, c2 + 1):
        bd(ws.cell(sec, c), bottom=sd("thin", DEN))
    for r in range(sec + 1, ws.max_row + 1):
        if not plain(ws.cell(r, 2).value): continue
        for c in range(c1, c2 + 1):
            bd(ws.cell(r, c), bottom=sd("hair", KE))
        x = ws.cell(r, 2); fnt(x, PHU, False, 9.5); al(x, "left", indent=1); lead_rich(x, 9.5)
        ws.row_dimensions[r].height = 26
    finish(ws)


# ---------- Sheet 2: Mô tả công việc ----------
def sheet_mo_ta(ws):
    c1, c2 = 2, 6
    reset(ws, c1, c2, ws.max_row)
    top_block(ws, c1, c2)
    hdrs = [r for r in range(1, ws.max_row + 1) if plain(ws.cell(r, 2).value).startswith("(1)")]
    for i, h in enumerate(hdrs):
        header_row(ws, h, c1, c2, h=24, align={2: "left", 3: "left", 4: "left", 5: "left", 6: "left"})
        end = (hdrs[i + 1] - 1) if i + 1 < len(hdrs) else ws.max_row
        while end > h and not any(plain(ws.cell(end, c).value) for c in range(c1, c2 + 1)): end -= 1
        bg, fg = (CAM, DEN) if i == 0 else (NAVY, TRANG)  # vị trí 1 cam, vị trí 2 navy (thứ tự màu bộ Social)
        for r in range(h + 1, end + 1):
            new_group = bool(plain(ws.cell(r, 3).value))
            for c in range(c1, c2 + 1):
                x = ws.cell(r, c)
                if c == 2:
                    fill(x, bg); continue
                if c == 3:
                    fill(x, NEN2)
                    if new_group and r > h + 1: bd(x, top=sd("thin", DEN))
                    continue
                bd(x, top=(sd("thin", DEN) if new_group else sd("hair", KE)) if r > h + 1 else None)
            p = ws.cell(r, 2)
            if plain(p.value):
                lines = plain(p.value).split("\n")
                p.value = CellRichText([TextBlock(InlineFont(rFont=F, sz=12, b=True, color="FF" + fg), lines[0])] +
                                       [TextBlock(InlineFont(rFont=F, sz=9.5, b=(k == 1), color="FF" + fg), "\n" + ln) for k, ln in enumerate(lines[1:], 1)])
                al(p, "left", v="center", indent=1)
            g = ws.cell(r, 3); fnt(g, DEN, True, 10.5); al(g, "left", v="center", indent=1)
            d = ws.cell(r, 4); fnt(d, DEN, True, 10); al(d, "left", indent=1)
            e = ws.cell(r, 5); fnt(e, PHU, False, 9.5); al(e, "left"); arrows(e, 9.5, PHU)
            f = ws.cell(r, 6); fnt(f, PHU, False, 9); al(f, "left")
            longest = max(len(plain(ws.cell(r, 3).value)) / 18, len(plain(ws.cell(r, 4).value)) / 22, len(plain(ws.cell(r, 5).value)) / 75)
            ws.row_dimensions[r].height = 50 if longest > 2 else 34
        if i + 1 < len(hdrs): ws.row_dimensions[hdrs[i + 1] - 1].height = 22
    finish(ws)


# ---------- Sheet 3: Chỉ số đo lường ----------
def sheet_chi_so(ws):
    c1, c2 = 2, 8
    reset(ws, c1, c2, ws.max_row)
    top_block(ws, c1, c2)
    h = 6
    header_row(ws, h, c1, c2, align={2: "left", 3: "left", 4: "left", 5: "right", 6: "right", 7: "right", 8: "right"})
    prev = None
    for r in range(h + 1, ws.max_row + 1):
        grp = plain(ws.cell(r, 2).value)
        if not grp: continue
        first = grp != prev; prev = grp
        ws.row_dimensions[r].height = 22
        for c in range(c1, c2 + 1):
            x = ws.cell(r, c)
            bd(x, top=(sd("thin", DEN) if first and r > h + 1 else sd("hair", KE)) if r > h + 1 else None)
            if c >= 5:
                fill(x, NHAP)                            # ô chốt lại sau số nền Q1 (mẫu cũ tô vàng)
                fnt(x, DEN, c == 8, 10.5 if c == 8 else 10); al(x, "right", wrap=False, indent=1)
        fnt(ws.cell(r, 2), DEN if first else MO, True, 9.5); al(ws.cell(r, 2), "left", indent=1, wrap=False)
        fnt(ws.cell(r, 3), DEN, False, 10); al(ws.cell(r, 3), "left", wrap=False)
        fnt(ws.cell(r, 4), PHU, False, 9); al(ws.cell(r, 4), "left", wrap=False)
    finish(ws)


# ---------- Sheet 4: Lộ trình ----------
STREAM = {"content": CAM, "geo": NAVY, "research": CAMNHAT, "growth": DEN, "ops": MO}


def sheet_lo_trinh(ws):
    c2 = max(c for c in range(2, 30) if plain(ws.cell(6, c).value))   # cột Mốc
    c1, h = 2, 6
    old = {}  # ô tháng nào đang được tô trong file gốc (đọc TRƯỚC khi xóa style)
    for r in range(h + 1, ws.max_row + 1):
        if plain(ws.cell(r, 2).value):
            for c in range(4, c2):
                x = ws.cell(r, c)
                old[(r, c)] = x.fill.fill_type == "solid" and x.fill.fgColor.rgb not in (None, "00000000", "FFFFFFFF")
    reset(ws, c1, c2, ws.max_row)
    top_block(ws, c1, c2)
    header_row(ws, h, c1, c2, align={2: "left", 3: "left", c2: "left"}, indent=(c2,))
    prev = None
    for r in range(h + 1, ws.max_row + 1):
        grp = plain(ws.cell(r, 2).value)
        if not grp: continue
        first = grp != prev; prev = grp
        color = next((v for k, v in STREAM.items() if k in grp.lower()), DEN)
        ws.row_dimensions[r].height = 22
        top = (sd("thin", DEN) if first and r > h + 1 else sd("hair", KE)) if r > h + 1 else None
        for c in range(c1, c2 + 1):
            bd(ws.cell(r, c), top=top)
        fnt(ws.cell(r, 2), DEN if first else MO, True, 9.5); al(ws.cell(r, 2), "left", indent=1, wrap=False)
        fnt(ws.cell(r, 3), DEN, False, 10); al(ws.cell(r, 3), "left", wrap=False)
        fnt(ws.cell(r, c2), PHU, False, 9); al(ws.cell(r, c2), "left", indent=1, wrap=False)
    return old


def paint_gantt(ws, before):
    """Tô lại ô tháng theo màu luồng mới. `before` = ô nào được tô trong file gốc (đọc trước khi reset)."""
    c2 = max(c for c in range(2, 30) if plain(ws.cell(6, c).value))
    white = sd("thin", TRANG)
    for (r, c), on in before.items():
        grp = plain(ws.cell(r, 2).value).lower()
        color = next((v for k, v in STREAM.items() if k in grp), DEN)
        x = ws.cell(r, c)
        fill(x, color if on else NEN2)
        x.border = Border(left=white, right=white, top=white, bottom=white)


# ---------- Sheet 5: Nhân sự & ngân sách ----------
def sheet_nhan_su(ws):
    c1, c2 = 2, 9
    inputs = {(r, c) for r in range(1, ws.max_row + 1) for c in range(c1, c2 + 1)
              if ws.cell(r, c).font.color is not None and ws.cell(r, c).font.color.rgb == "FF0000FF"}
    reset(ws, c1, c2, ws.max_row)
    top_block(ws, c1, c2)
    hdrs = [r for r in range(5, ws.max_row + 1) if plain(ws.cell(r, 2).value) in ("Vị trí", "Công cụ đề xuất")]
    for h in hdrs:
        header_row(ws, h, c1, c2, align={2: "left", 3: "left", 4: "center", 8: "right", 9: "right"})
        if h != hdrs[0]: ws.row_dimensions[h - 1].height = 22
    for r in range(hdrs[0] + 1, ws.max_row + 1):
        if r in hdrs or not plain(ws.cell(r, 2).value): continue
        total = "TỔNG" in plain(ws.cell(r, 2).value).upper()
        ws.row_dimensions[r].height = 30 if total else (36 if len(plain(ws.cell(r, 2).value)) > 52 else 24)
        for c in range(c1, c2 + 1):
            x = ws.cell(r, c)
            if total:
                fill(x, DEN); fnt(x, TRANG, True, 10); al(x, "left", indent=1 if c == c1 else 0, wrap=False)
                if c >= 8: fnt(x, CAM, True, 12); al(x, "right", wrap=False, indent=1); x.number_format = "#,##0"
                continue
            if r - 1 not in hdrs: bd(x, top=sd("hair", KE))
            if (r, c) in inputs:
                fill(x, NHAP); fnt(x, NAVY, False, 10); al(x, "right", wrap=False, indent=1); continue
            if c == 2: fnt(x, DEN, True, 10); al(x, "left", indent=1)
            elif c in (8, 9) and isinstance(x.value, (int, float, str)) and str(x.value).startswith("="):
                fnt(x, DEN, True, 10.5); al(x, "right", wrap=False, indent=1); x.number_format = "#,##0"
            elif c == 8: fnt(x, CAMDAM, False, 9); al(x, "right", wrap=False, indent=1)
            else: fnt(x, PHU, False, 9.5); al(x, "left" if c == 3 else "center", wrap=False)
    finish(ws)


# ---------- Sheet 6: Nguồn tham khảo ----------
def sheet_nguon(ws):
    c1, c2 = 2, 3
    reset(ws, c1, c2, ws.max_row)
    top_block(ws, c1, c2)
    header_row(ws, 6, c1, c2, align={2: "left", 3: "left"})
    for r in range(7, ws.max_row + 1):
        if not plain(ws.cell(r, 2).value): continue
        ws.row_dimensions[r].height = 36 if len(plain(ws.cell(r, 2).value)) > 60 else 22
        for c in (2, 3):
            bd(ws.cell(r, c), top=sd("hair", KE) if r > 7 else None)
        fnt(ws.cell(r, 2), DEN, False, 9.5); al(ws.cell(r, 2), "left", indent=1)
        x = ws.cell(r, 3)
        if not x.hyperlink and plain(x.value).startswith("http"):
            x.hyperlink = plain(x.value)                 # đường dẫn gõ dạng chữ → gắn link cho bấm được
        if x.hyperlink: fnt(x, NAVY, False, 9, u="single")
        else: fnt(x, PHU, False, 9)
        al(x, "left", wrap=False)
    finish(ws)


gantt_before = {}
for ws in wb.worksheets:
    n = ws.title.lower()
    if n.startswith("kế hoạch"): sheet_ke_hoach(ws)
    elif n.startswith("mô tả"): sheet_mo_ta(ws)
    elif n.startswith("chỉ số"): sheet_chi_so(ws)
    elif n.startswith("lộ trình"):
        before = sheet_lo_trinh(ws); paint_gantt(ws, before); finish(ws)
    elif n.startswith("nhân sự"): sheet_nhan_su(ws)
    elif n.startswith("nguồn"): sheet_nguon(ws)
    else: print("bỏ qua sheet:", ws.title)
wb.save(dst)
print("ok:", dst)
