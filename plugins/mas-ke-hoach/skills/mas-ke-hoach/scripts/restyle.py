"""Áp design system MAS (Noto Sans, cam #F58220, navy #043B72, thanh cam, chip mục, footer NN / N)
cho deck chiến lược. Giữ nguyên nội dung và bố cục thân trang."""
import copy, re, sys
from pptx import Presentation
from pptx.util import Emu, Pt, Inches
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.opc.constants import RELATIONSHIP_TYPE as RT
from lxml import etree
from PIL import ImageFont

import argparse, os
ap = argparse.ArgumentParser(description='Áp design system MAS cho deck .pptx (chạy một lần trên bản chưa design)')
ap.add_argument('--src', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--footer', required=True, help='VD: KẾ HOẠCH KINH DOANH SỐ 2027 · PHÒNG KINH DOANH SỐ')
ap.add_argument('--sections', required=True, help='VD: 3-4:01,5-10:02 (trang đầu-trang cuối:số mục)')
ap.add_argument('--logo', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'logo_navy.png'))
ap.add_argument('--font-bold', default=os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Microsoft', 'Windows', 'Fonts', 'NotoSans-Bold.ttf'))
args = ap.parse_args()
SRC, OUT = args.src, args.out
FONT = 'Noto Sans'
FB = ImageFont.truetype(args.font_bold, 100)
A = '{http://schemas.openxmlformats.org/drawingml/2006/main}'
E = 914400

CAM, NAVY, DEN, PHU, VIEN, KE, NEN = 'F58220', '043B72', '000000', '48535B', 'CDCECB', 'E5E4E1', 'ECEFF4'
REMAP = {
    '0B2E5C': NAVY, '1A2433': DEN, '4A5668': PHU, '6B7685': PHU, '8A94A3': '80878D',
    'C3CCD8': VIEN, 'C4CCD6': VIEN, 'D9DFE7': VIEN, 'E3E7ED': KE, 'EEF1F5': NEN, 'F0F4F9': NEN,
    'F5F7FA': 'F4F5F7', 'FEF3E9': 'FFF4EA', 'CB6A1A': 'CB6015', '8A6B2E': 'CB6015', 'FFE89A': 'FBE0C8',
}
SECTION = {}
for part in args.sections.split(','):
    rng, n = part.split(':'); a, b = (int(x) for x in rng.split('-'))
    for i in range(a, b + 1):
        SECTION[i] = n
BODY_SCALE = 0.93
FOOTER = args.footer

p = Presentation(SRC)
N = len(p.slides)

# 1. Font chủ đề
for m in p.slide_masters:
    th = m.part.part_related_by(RT.THEME)
    x = th.blob.decode('utf-8')
    x = re.sub(r'(<a:(?:latin|ea|cs) typeface=")[^"]*(")', r'\1' + FONT + r'\2', x)
    th._blob = x.encode('utf-8')

def set_font_all(el):
    for tag in ('rPr', 'defRPr', 'endParaRPr'):
        for r in el.iter(A + tag):
            for t in ('latin', 'ea', 'cs'):
                f = r.find(A + t)
                if f is not None:
                    f.set('typeface', FONT)
            if r.find(A + 'latin') is None:
                lt = etree.Element(A + 'latin'); lt.set('typeface', FONT)
                after = [c for c in r if c.tag in tuple(A + t for t in ('ea', 'cs', 'sym', 'hlinkClick', 'hlinkMouseOver', 'rtl', 'extLst'))]
                if after:
                    after[0].addprevious(lt)
                else:
                    r.append(lt)

def remap_colors(el):
    for c in el.iter(A + 'srgbClr'):
        v = c.get('val', '').upper()
        if v in REMAP:
            c.set('val', REMAP[v])

def shapes(l):
    for s in l:
        if s.shape_type == 6:
            yield from shapes(s.shapes)
        else:
            yield s

def style_runs(shape, size=None, bold=None, color=None, spc=None):
    for para in shape.text_frame.paragraphs:
        for r in para.runs:
            if size: r.font.size = Pt(size)
            if bold is not None: r.font.bold = bold
            if color: r.font.color.rgb = RGBColor.from_string(color)
            r.font.name = FONT
            if spc is not None: r.font._rPr.set('spc', str(spc))

def rect(slide, x, y, w, h, color, alpha=None, line=None, shape=MSO_SHAPE.RECTANGLE):
    s = slide.shapes.add_shape(shape, Emu(x), Emu(y), Emu(w), Emu(h))
    if color:
        s.fill.solid(); s.fill.fore_color.rgb = RGBColor.from_string(color)
    else:
        s.fill.background()
    if line:
        s.line.color.rgb = RGBColor.from_string(line[0]); s.line.width = Pt(line[1])
        if len(line) > 2:
            srgb = s.line._get_or_add_ln().find('.//' + A + 'srgbClr')
            a = etree.SubElement(srgb, A + 'alpha'); a.set('val', str(line[2]))
    else:
        s.line.fill.background()
    s.shadow.inherit = False
    return s

def send_to(slide, shape, idx):
    tree = slide.shapes._spTree
    tree.remove(shape._element); tree.insert(idx, shape._element)

def fit_size(text, width_in, mx, mn):
    for sz in [x / 2 for x in range(int(mx * 2), int(mn * 2) - 1, -1)]:
        w = FB.getlength(text) / 100 * sz / 72   # inch
        if w <= width_in:
            return sz
    return mn

report = []
for i, s in enumerate(p.slides, 1):
    remap_colors(s._element); set_font_all(s._element)
    allsh = list(shapes(s.shapes))
    if i in (1, N):
        # Bìa và trang cuối: nền cam, chữ đen, vòng tròn đồng tâm
        bg = allsh[0]; bg.fill.solid(); bg.fill.fore_color.rgb = RGBColor.from_string(CAM)
        for sh in allsh[1:]:
            if sh.shape_type == 1:
                sh.fill.solid(); sh.fill.fore_color.rgb = RGBColor.from_string(DEN)
            if sh.has_text_frame:
                style_runs(sh, color=DEN)
        for pic in [sh for sh in allsh if sh.shape_type == 13]:
            x, y, w = pic.left, pic.top, pic.width
            pic._element.getparent().remove(pic._element)
            s.shapes.add_picture(args.logo, x, y, width=Emu(int(1.55 * E)))
        W, H = p.slide_width, p.slide_height
        cx, cy = W - Inches(0.9), Inches(0.1)
        for k, r in enumerate((1.3, 2.0, 2.7, 3.4)):
            c = rect(s, cx - Inches(r), cy - Inches(r), Inches(2 * r), Inches(2 * r), None,
                     line=('FFFFFF', 0.75, 45000), shape=MSO_SHAPE.OVAL)
            send_to(s, c, 3 + k)
        continue

    # Thanh cam trên đầu trang
    rect(s, 0, 0, p.slide_width, Emu(int(0.055 * E)), CAM)

    hdr = sorted([sh for sh in allsh if sh.has_text_frame and sh.text_frame.text.strip()
                  and sh.left / E < 1 and sh.top / E < 0.6], key=lambda x: x.top)
    lab = hdr[0]
    ttl = [sh for sh in allsh if sh.has_text_frame and sh.text_frame.text.strip() and sh.left / E < 1
           and 0.7 <= sh.top / E < 1.05]
    # Nhãn mục: chip cam + chữ HOA nhỏ giãn chữ
    chip_no = SECTION.get(i)
    x0 = 0.67
    if chip_no:
        chip = rect(s, int(0.67 * E), int(0.40 * E), int(0.30 * E), int(0.24 * E), CAM)
        tf = chip.text_frame; tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE
        para = tf.paragraphs[0]; para.alignment = PP_ALIGN.CENTER
        r = para.add_run(); r.text = chip_no
        r.font.size = Pt(8.5); r.font.bold = True; r.font.name = FONT; r.font.color.rgb = RGBColor.from_string(DEN)
        x0 = 1.09
    else:
        dash = rect(s, int(0.67 * E), int(0.515 * E), int(0.34 * E), int(0.012 * E), DEN)
        x0 = 1.13
    lab.left, lab.top, lab.width, lab.height = Emu(int(x0 * E)), Emu(int(0.385 * E)), Emu(int(8.5 * E)), Emu(int(0.27 * E))
    tf = lab.text_frame; tf.word_wrap = False; tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf.margin_top = tf.margin_bottom = 0
    style_runs(lab, size=9, bold=True, color=DEN, spc=180)

    # Tiêu đề thông điệp: đen đậm, một dòng
    if ttl:
        t = ttl[0]
        text = t.text_frame.text.replace('\n', ' ')
        body = min([sh.top / E for sh in allsh if 1.05 < sh.top / E < 6.8 and sh.width / E < 13] or [9])
        sz = fit_size(text, 11.95, 20, 17)
        two = False
        if FB.getlength(text) / 100 * sz / 72 > 11.95:
            if body >= 1.40:
                sz, two = 16, True
            else:
                sz = fit_size(text, 11.95, 17, 12)
        t.left, t.top, t.width = Emu(int(0.65 * E)), Emu(int(0.74 * E)), Emu(int(12.06 * E))
        t.height = Emu(int((0.62 if two else 0.42) * E))
        t.text_frame.word_wrap = two
        t.text_frame.margin_top = t.text_frame.margin_bottom = 0
        for para in t.text_frame.paragraphs:
            para.line_spacing = 1.0
        style_runs(t, size=sz, bold=True, color=DEN)
        report.append((i, sz, two, round(body, 2), text[:50]))

    # Thân trang: co chữ theo độ rộng Noto Sans
    skip = {id(lab)} | ({id(ttl[0])} if ttl else set())
    for sh in allsh:
        if not sh.has_text_frame or id(sh) in skip or sh.top / E > 6.85:
            continue
        for para in sh.text_frame.paragraphs:
            for r in para.runs:
                if r.font.size:
                    r.font.size = Pt(round(r.font.size.pt * BODY_SCALE, 1))

    # Logo lên cao hơn để không chạm tiêu đề dài
    for pic in allsh:
        if pic.shape_type == 13 and pic.left / E > 11 and pic.top / E < 0.7:
            pic.top = Emu(int(0.30 * E))

    # Footer
    has_no = any(sh.has_text_frame and sh.top / E > 6.85 and re.fullmatch(r'\d{2}', sh.text_frame.text.strip()) for sh in allsh)
    if not has_no:
        tb = s.shapes.add_textbox(Emu(int(11.21 * E)), Emu(int(7.04 * E)), Emu(int(1.5 * E)), Emu(int(0.21 * E)))
        tb.text_frame.margin_left = tb.text_frame.margin_right = tb.text_frame.margin_top = tb.text_frame.margin_bottom = 0
        tb.text_frame.paragraphs[0].add_run().text = f'{i:02d}'
        allsh.append(tb)
    for sh in allsh:
        if not sh.has_text_frame or sh.top / E < 6.85:
            continue
        txt = sh.text_frame.text.strip()
        if 'Mirae Asset Securities' in txt:
            sh.text_frame.paragraphs[0].runs[0].text = FOOTER
            for r in sh.text_frame.paragraphs[0].runs[1:]:
                r.text = ''
            sh.width = Emu(int(7.5 * E)); sh.text_frame.word_wrap = False
            style_runs(sh, size=7.5, bold=False, color=PHU, spc=120)
        elif re.fullmatch(r'\d{2}', txt):
            sh.text_frame.paragraphs[0].runs[0].text = f'{txt} / {N:02d}'
            sh.left, sh.width = Emu(int(11.21 * E)), Emu(int(1.5 * E))
            sh.text_frame.word_wrap = False
            sh.text_frame.paragraphs[0].alignment = PP_ALIGN.RIGHT
            style_runs(sh, size=8, bold=True, color=DEN, spc=60)
    for sh in allsh:
        if sh.shape_type == 1 and 6.85 < sh.top / E < 7.0 and sh.width / E > 11 and sh.height / E < 0.03:
            sh.fill.solid(); sh.fill.fore_color.rgb = RGBColor.from_string(KE)

p.save(OUT)
for r in report:
    print(r)
print('saved', OUT)
