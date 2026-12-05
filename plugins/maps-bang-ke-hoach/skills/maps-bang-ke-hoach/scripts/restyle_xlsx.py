"""Đổi giao diện một bảng Excel (JD, KPI, kế hoạch triển khai) sang design system Social của MAPS.

Chỉ đổi màu, font, đường kẻ, chiều cao dòng, định dạng số và logo. KHÔNG đổi chữ, ô gộp, độ rộng cột.

Cách dùng:
  python -I -X utf8 restyle_xlsx.py <spec.json> <vao.xlsx> <ra_tam.xlsx> <logo.png>
  python -I -X utf8 ignore_errors.py <ra_tam.xlsx> <ra.xlsx>      # tắt tam giác xanh "số lưu dạng chữ"

Mẫu spec: ../examples/jd-2027.spec.json (mỗi khóa có giải thích trong SKILL.md).
"""
import json, re, sys
import openpyxl
from openpyxl.styles import Font, PatternFill, Border, Side, Alignment
from openpyxl.cell.rich_text import CellRichText, TextBlock
from openpyxl.cell.text import InlineFont
from openpyxl.drawing.image import Image
from openpyxl.drawing.spreadsheet_drawing import OneCellAnchor, AnchorMarker
from openpyxl.drawing.xdr import XDRPositiveSize2D
from openpyxl.utils import column_index_from_string as ci
from openpyxl.utils.units import pixels_to_EMU

# ---- Token của design system Social (mas-action-plan-deck/references/brand-guide.md) ----
F = "Noto Sans"
CAM, CAMDAM, NAVY, DEN, PHU, MO = "F58220", "CB6015", "043B72", "000000", "48535B", "A0A6A8"
NEN, NEN2, VIEN, KE, TRANG = "ECEFF4", "F7F8FA", "CDCECB", "E5E4E1", "FFFFFF"
SYMBOLS = "→←↑↓"  # mũi tên: Noto Sans (bản cloud của Office) không có glyph → dùng Arial

spec = json.load(open(sys.argv[1], encoding="utf-8"))
wb = openpyxl.load_workbook(sys.argv[2], rich_text=True)
ws = wb[spec["sheet"]] if spec.get("sheet") else wb.active
logo_png = sys.argv[4] if len(sys.argv) > 4 else None
first_col, last_col = ci(spec["first_col"]), ci(spec["last_col"])
cols = range(first_col, last_col + 1)
B = spec["body"]


def fnt(c, color=PHU, b=False, sz=10): c.font = Font(name=F, sz=sz, b=b, color="FF" + color)
def fill(c, h): c.fill = PatternFill("solid", fgColor="FF" + h) if h else PatternFill(fill_type=None)
def al(c, h=None, v="center", wrap=True, rot=0, indent=0, shrink=False):
    c.alignment = Alignment(horizontal=h, vertical=v, wrap_text=wrap and not shrink, text_rotation=rot,
                            indent=indent, shrink_to_fit=shrink)
def sd(style, color): return Side(style=style, color="FF" + color)
def bd(c, top=None, bottom=None): c.border = Border(top=top or Side(), bottom=bottom or Side())


def runs(text, sz, color, b):
    out = []
    for part in re.split("([" + SYMBOLS + "])", text):
        if part:
            out.append(TextBlock(InlineFont(rFont="Arial" if part in SYMBOLS else F, sz=sz, b=b, color="FF" + color), part))
    return out


def plain(v):
    if isinstance(v, CellRichText):
        return "".join(b.text if isinstance(b, TextBlock) else b for b in v)
    return "" if v is None else str(v)


def rich(c, sz):
    """'Nhãn: phần còn lại' → nhãn đậm đen, phần sau xám. Không có ':' thì chỉ tách mũi tên."""
    txt = plain(c.value)
    if not txt:
        return
    if ":" in txt:
        lead, rest = txt.split(":", 1)
        parts = runs(lead + ":", sz, DEN, True) + runs(rest, sz, PHU, False)
    elif any(s in txt for s in SYMBOLS):
        parts = runs(txt, sz, PHU, False)
    else:
        return
    c.value = CellRichText(parts)


HAL = {ci(k): v for k, v in spec["align"].items()}
INDENT = {ci(k) for k in spec.get("indent_cols", [])}

# 0. Xóa style cũ trong vùng bảng
for r in range(1, ws.max_row + 1):
    for c in cols:
        x = ws.cell(r, c); fill(x, None); bd(x); fnt(x)

# 1. Dải cam trên cùng
br = spec["band_row"]
for c in cols: fill(ws.cell(br, c), CAM)
ws.row_dimensions[br].height = 4

# 2. Tiêu đề, phụ đề, logo
t, st = ws[spec["title_cell"]], ws[spec["subtitle_cell"]]
ws.row_dimensions[t.row].height = 34; ws.row_dimensions[st.row].height = 22
fnt(t, DEN, True, 18); al(t, wrap=False, v="bottom")
fnt(st, PHU, False, 10); al(st, wrap=False, v="top")
for addr in spec.get("logo_text_cells", []):
    ws[addr].value = None  # logo phải là ảnh thật, không gõ chữ
if logo_png and spec.get("logo"):
    L = spec["logo"]; W = L.get("width_px", 150); H = round(W * 27.5 / 85.6)
    img = Image(logo_png); img.width, img.height = W, H
    img.anchor = OneCellAnchor(_from=AnchorMarker(col=ci(L["col"]) - 1, colOff=pixels_to_EMU(L.get("col_off_px", 0)),
                                                  row=L["row"] - 1, rowOff=pixels_to_EMU(L.get("row_off_px", 8))),
                               ext=XDRPositiveSize2D(pixels_to_EMU(W), pixels_to_EMU(H)))
    ws.add_image(img)

# 3. Hàng số cột (1)…(n) và hàng tiêu đề cột
if spec.get("colnum_row"):
    r = spec["colnum_row"]; ws.row_dimensions[r].height = 16
    for c in cols:
        x = ws.cell(r, c); fnt(x, MO, True, 8); al(x, HAL.get(c), v="bottom", wrap=False, indent=1 if c in INDENT else 0)
r = spec["header_row"]; ws.row_dimensions[r].height = 26
for c in cols:
    x = ws.cell(r, c); fnt(x, DEN, True, 9); al(x, HAL.get(c), wrap=False, indent=1 if c in INDENT else 0)
    bd(x, bottom=sd("medium", DEN))

# 4. Thân bảng: tự nhận đầu nhóm / đầu việc từ ô có chữ ở cột nhóm / cột việc
bc, gc, sc, dc = (ci(B[k]) if B.get(k) else None for k in ("branch_col", "group_col", "sub_col", "detail_col"))
tc, wc, kc = (ci(B[k]) if B.get(k) else None for k in ("type_col", "weight_col", "target_col"))
groups = {r for r in range(B["first"], B["last"] + 1) if gc and ws.cell(r, gc).value}
subs = {r for r in range(B["first"], B["last"] + 1) if sc and ws.cell(r, sc).value}
ext_label = B.get("ext_label", "Mở rộng")
for r in range(B["first"], B["last"] + 1):
    long_text = len(plain(ws.cell(r, dc).value)) > B.get("wrap_chars", 60) if dc else False
    ws.row_dimensions[r].height = 36 if long_text else 24
    g_top = sd("thin", DEN) if r in groups else None
    for c in cols:
        x = ws.cell(r, c)
        if c == bc:
            fill(x, CAM); fnt(x, DEN, True, 11); al(x, "center", rot=90); continue
        if c == gc:
            fill(x, NEN2); fnt(x, DEN, True, 11); al(x, "left", v="top", indent=1)
            if r in groups: bd(x, top=sd("thin", DEN))
            continue
        if c == sc:
            fnt(x, DEN, True, 10); al(x, "left", v="top", indent=1)
            if r in subs: bd(x, top=g_top or sd("thin", VIEN))
            continue
        bd(x, top=g_top or (sd("thin", VIEN) if r in subs else sd("hair", KE)))
        if c == dc:
            fnt(x, PHU, False, 10); al(x, "left", indent=1); rich(x, 10); continue
        if c == tc:
            ext = plain(x.value) == ext_label
            fnt(x, CAMDAM if ext else PHU, ext, 9); al(x, "center"); continue
        if c == kc:
            fnt(x, DEN, True, 11); al(x, "right", indent=1, shrink=True); continue  # số dài tự thu nhỏ
        if c == wc:
            fnt(x, DEN, True, 10.5); al(x, "right", wrap=False); x.number_format = "0%"; continue
        fnt(x, PHU, False, 9.5); al(x, HAL.get(c, "center"))

# 5. Dòng đánh giá (nền xám) và dòng tổng (khối đen, số cam)
if spec.get("eval_row"):
    r = spec["eval_row"]; ws.row_dimensions[r].height = 30
    for c in cols:
        x = ws.cell(r, c); fill(x, NEN); bd(x, top=sd("thin", DEN))
        fnt(x, DEN, True, 9.5); al(x, "right" if c == wc else "left", indent=1 if c == first_col else 0, wrap=False)
    if wc: ws.cell(r, wc).number_format = "0%"; fnt(ws.cell(r, wc), DEN, True, 10.5)
if spec.get("total_row"):
    r = spec["total_row"]; ws.row_dimensions[r].height = 32
    for c in cols:
        x = ws.cell(r, c); fill(x, DEN); fnt(x, TRANG, True, 10); al(x, "left", indent=1, wrap=False)
    if wc:
        x = ws.cell(r, wc); fnt(x, CAM, True, 13); al(x, "right", wrap=False); x.number_format = "0%"

# 6. Nhãn mục, bảng tỷ trọng, ghi chú
for r in spec.get("section_label_rows", []):
    ws.row_dimensions[r].height = 24
    for c in cols:
        x = ws.cell(r, c); fnt(x, DEN, True, 9.5); al(x, "left", v="bottom", wrap=False); bd(x, bottom=sd("thin", DEN))
for i, r in enumerate(spec.get("split_rows", [])):
    ws.row_dimensions[r].height = 24
    for c in cols:
        x = ws.cell(r, c); fnt(x, DEN, False, 10); al(x, "left", wrap=False); bd(x, bottom=sd("hair", KE))
    if wc:
        x = ws.cell(r, wc); fnt(x, CAMDAM if i == 0 else DEN, True, 12); al(x, "right", wrap=False); x.number_format = "0%"
for r in spec.get("note_rows", []):
    ws.row_dimensions[r].height = 20
    x = ws.cell(r, first_col); fnt(x, PHU, False, 9.5); al(x, "left", wrap=False); rich(x, 9.5)

for r, h in spec.get("row_heights", {}).items():  # dòng trống giữa các khối, cho thoáng
    ws.row_dimensions[int(r)].height = h

# 7. In ấn
ws.sheet_view.showGridLines = False
if spec.get("footer"):
    ws.oddFooter.left.text = spec["footer"]; ws.oddFooter.left.font = F; ws.oddFooter.left.size = 8; ws.oddFooter.left.color = PHU
    ws.oddFooter.right.text = "&P / &N"; ws.oddFooter.right.font = F + ",Bold"; ws.oddFooter.right.size = 8
wb.save(sys.argv[3])
print("ok:", sys.argv[3], "| nhóm", sorted(groups), "| việc", sorted(subs))
