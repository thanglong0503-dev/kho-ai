"""Bộ hàm sửa deck .pptx theo design system MAS.

Cách dùng trong script sửa:
    import sys; sys.path.insert(0, r'<skill>\\scripts')
    from pptx_kit import Kit, CAM, NAVY, PHU, XAM, KE, NEN, CAMNEN, CAMNHAT, CAMDAM, XAMBAR, DEN
    k = Kit(r'in.pptx')
    k.rep(2, 'cũ', 'mới')            # assert đúng 1 lần thay
    k.setx(14, 22, 'T12.2026')       # thay toàn bộ chữ shape id 22 trang 14
    s = k.S(4); k.kill_body(4, 1.35, 6.55); k.tb(s, x, y, w, h, 'chữ', 8.4)
    new = k.dup_slide(k.S(13), label_id=16, title_id=17, label='BỘ CHỈ TIÊU', title='...')
    k.remap_refs(k.orig, lambda n: n if n <= 13 else n + 1)   # trước khi thêm chữ trỏ tới trang mới
    k.replace_all(k.orig, {'@SP@': '37'})
    k.set_order(list_of_sldId_elements); k.renumber(); k.save(r'out.pptx')
Mọi tọa độ tính bằng inch.
"""
import re, copy
from pptx import Presentation
from pptx.util import Emu, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.oxml.ns import qn
from pptx.opc.constants import RELATIONSHIP_TYPE as RT

E = 914400
A = '{http://schemas.openxmlformats.org/drawingml/2006/main}'
FONT = 'Noto Sans'
# Tên token trùng bộ Social (mas-action-plan-deck/assets/deck.css): cam-nhat = F0B26B, cam-nen = FFF4EA.
CAM, NAVY, DEN, PHU, XAM, KE, NEN, CAMNEN, CAMNHAT, CAMDAM, XAMBAR, VIEN, KE2 = (
    'F58220', '043B72', '000000', '48535B', '80878D', 'ECEFF4', 'F4F5F7', 'FFF4EA', 'F0B26B', 'CB6015', 'B9C3D1', 'CDCECB', 'E5E4E1')
LEFT, CENTER, RIGHT = PP_ALIGN.LEFT, PP_ALIGN.CENTER, PP_ALIGN.RIGHT


def shapes(coll):
    for sh in coll:
        if sh.shape_type == 6:
            yield from shapes(sh.shapes)
        else:
            yield sh


def fill_of(sh):
    try:
        if sh.fill.type == 1:
            return str(sh.fill.fore_color.rgb)
    except Exception:
        pass
    return None


def kill(sh):
    sh._element.getparent().remove(sh._element)


class Kit:
    def __init__(self, path):
        self.p = Presentation(path)
        self.orig = list(self.p.slides)        # danh sách trang gốc, dùng cho remap_refs

    def S(self, n):
        return self.p.slides[n - 1]

    # ---------------- chữ
    def rep(self, n, old, new, count=1):
        hits = 0
        for sh in shapes(self.S(n).shapes):
            if not sh.has_text_frame:
                continue
            for para in sh.text_frame.paragraphs:
                done = False
                for r in para.runs:
                    if old in r.text:
                        r.text = r.text.replace(old, new); hits += 1; done = True
                if not done:
                    full = ''.join(r.text for r in para.runs)
                    if old in full:
                        para.runs[0].text = full.replace(old, new)
                        for r in para.runs[1:]:
                            r.text = ''
                        hits += 1
        assert hits == count, (n, old, hits)

    def rep_all(self, old, new):
        """Thay ở mọi trang có chuỗi (footer, tên kế hoạch…). Trả về số trang đã thay."""
        c = 0
        for i, s in enumerate(self.p.slides, 1):
            if any(sh.has_text_frame and old in sh.text_frame.text for sh in shapes(s.shapes)):
                n = sum(sh.text_frame.text.count(old) for sh in shapes(s.shapes) if sh.has_text_frame)
                self.rep(i, old, new, count=n); c += 1
        return c

    def byid(self, n, sid):
        for sh in shapes(self.S(n).shapes):
            if sh.shape_id == sid:
                return sh
        raise KeyError((n, sid))

    def setx(self, n, sid, text):
        sh = self.byid(n, sid)
        paras = sh.text_frame.paragraphs
        paras[0].runs[0].text = text
        for r in paras[0].runs[1:]:
            r.text = ''
        for para in paras[1:]:
            para._p.getparent().remove(para._p)

    # ---------------- vẽ
    @staticmethod
    def rect(slide, x, y, w, h, color):
        s = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Emu(int(x * E)), Emu(int(y * E)), Emu(int(w * E)), Emu(int(h * E)))
        s.fill.solid(); s.fill.fore_color.rgb = RGBColor.from_string(color)
        s.line.fill.background(); s.shadow.inherit = False
        return s

    @staticmethod
    def tb(slide, x, y, w, h, text, size, bold=False, color=PHU, align=None, spc=None, wrap=True, ls=None):
        """Hộp chữ không lề. '\\n' trong text tạo đoạn mới."""
        t = slide.shapes.add_textbox(Emu(int(x * E)), Emu(int(y * E)), Emu(int(w * E)), Emu(int(h * E)))
        tf = t.text_frame; tf.word_wrap = wrap
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
        tf.vertical_anchor = MSO_ANCHOR.TOP
        for i, line in enumerate(text.split('\n')):
            para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            if align:
                para.alignment = align
            if ls:
                para.line_spacing = ls
            if i and ls:
                para.space_before = Pt(3)
            r = para.add_run(); r.text = line
            f = r.font; f.size = Pt(size); f.bold = bold; f.name = FONT; f.color.rgb = RGBColor.from_string(color)
            if spc:
                r.font._rPr.set('spc', str(spc))
        return t

    def head(self, slide, x, y, w, text, col=NAVY):
        """Đầu nhóm: chữ hoa giãn + gạch chân cùng màu."""
        self.tb(slide, x, y, w, 0.22, text, 8.4, True, col, spc=120)
        self.rect(slide, x + 0.02, y + 0.25, w, 0.02, col)

    def foot(self, slide, text):
        self.tb(slide, 0.65, 6.52, 12.06, 0.36, text, 7.3, False, XAM)

    def marker(self, slide, cx, cy, filled, color=NAVY, s=0.16):
        """Mốc Gantt: đặc = ra mắt cho khách, rỗng = mốc nội bộ."""
        x, y = cx - s / 2, cy - s / 2
        if filled:
            self.rect(slide, x, y, s, s, color)
        else:
            self.rect(slide, x, y, s, s, 'FFFFFF')
            for (a, b, w, h) in ((x, y, s, 0.02), (x, y + s - 0.02, s, 0.02), (x, y, 0.02, s), (x + s - 0.02, y, 0.02, s)):
                self.rect(slide, a, b, w, h, color)

    def kill_body(self, n, y0, y1):
        for sh in list(shapes(self.S(n).shapes)):
            if y0 < sh.top / E < y1:
                kill(sh)

    def kill_bars(self, n, y0, y1, colors=('043B72', 'F58220', 'B9C3D1', 'FFFFFF'), max_h=0.2):
        """Xóa thanh và mốc Gantt (hình chữ nhật nhỏ) để vẽ lại."""
        for sh in list(self.S(n).shapes):
            if sh.shape_type == 1 and fill_of(sh) in colors and y0 < sh.top / E < y1 and sh.height / E <= max_h:
                kill(sh)

    # ---------------- trang
    def dup_slide(self, src, label_id, title_id, label, title, body=(0.95, 6.9)):
        """Nhân bản khung trang (nền, thanh cam, chip, logo, footer), xóa thân, đặt nhãn và tiêu đề mới.
        Trang mới nằm cuối deck; dùng set_order để xếp."""
        new = self.p.slides.add_slide(src.slide_layout)
        for sh in list(new.shapes):
            kill(sh)
        for el in src.shapes._spTree.iterchildren():
            if el.tag.endswith('}nvGrpSpPr') or el.tag.endswith('}grpSpPr'):
                continue
            new.shapes._spTree.append(copy.deepcopy(el))
        for blip in new.shapes._spTree.iter(A + 'blip'):
            part = src.part.related_part(blip.get(qn('r:embed')))
            blip.set(qn('r:embed'), new.part.relate_to(part, RT.IMAGE))
        for sh in list(new.shapes):
            if sh.shape_id in (label_id, title_id):
                continue
            if body[0] < sh.top / E < body[1]:
                kill(sh)
        for sh in new.shapes:
            if sh.shape_id in (label_id, title_id):
                sh.text_frame.paragraphs[0].runs[0].text = label if sh.shape_id == label_id else title
                for r in sh.text_frame.paragraphs[0].runs[1:]:
                    r.text = ''
        return new

    def sld_ids(self):
        return list(self.p.slides._sldIdLst)

    def set_order(self, order):
        lst = self.p.slides._sldIdLst
        for x in list(lst):
            lst.remove(x)
        for x in order:
            lst.append(x)

    @staticmethod
    def _each_run(slides):
        for s in slides:
            for sh in shapes(s.shapes):
                if sh.has_text_frame:
                    for para in sh.text_frame.paragraphs:
                        for r in para.runs:
                            yield r

    def remap_refs(self, slides, newno):
        """Dịch mọi 'trang 16 – 21', 'trang 23, 26', 'trang 04 và trang 14' theo hàm newno(cũ) → mới."""
        def fix(m):
            return re.sub(r'\d{1,2}', lambda d: (f'{newno(int(d.group())):02d}' if d.group()[0] == '0' and len(d.group()) == 2
                                                else str(newno(int(d.group())))), m.group(0))
        pat = r'trang (\d{1,2}(?:(?: – |, | và trang | và )\d{1,2})*)'
        for r in self._each_run(slides):
            if 'trang ' in r.text:
                r.text = re.sub(pat, fix, r.text)

    def replace_all(self, slides, mapping):
        for r in self._each_run(slides):
            for a, b in mapping.items():
                if a in r.text:
                    r.text = r.text.replace(a, b)

    def renumber(self):
        N = len(self.p.slides)
        for i, s in enumerate(self.p.slides, 1):
            for sh in shapes(s.shapes):
                if sh.has_text_frame and re.fullmatch(r'\d{2} / \d{2}', sh.text_frame.text.strip()):
                    sh.text_frame.paragraphs[0].runs[0].text = f'{i:02d} / {N:02d}'
                    for r in sh.text_frame.paragraphs[0].runs[1:]:
                        r.text = ''

    # ---------------- chuẩn hóa màu theo token (chạy sau audit_tokens.py)
    def recolor(self, mapping, pages=None):
        """Đổi mã màu ngoài token sang token ở mọi nền, viền, chữ. mapping {'4F6E99': NAVY}; pages: list số trang hoặc None = cả deck.
        Trả về số chỗ đã đổi."""
        c = 0
        for i, s in enumerate(self.p.slides, 1):
            if pages and i not in pages:
                continue
            for el in s.shapes._spTree.iter(A + 'srgbClr'):
                v = el.get('val').upper()
                if v in mapping:
                    el.set('val', mapping[v]); c += 1
        return c

    def text_on_cam(self, color=DEN, min_w=0.5, min_h=0.3):
        """Quy tắc MAS: chữ đặt trên khối cam F58220 phải là chữ đen. Đổi mọi run khác màu đen nằm trong khối cam."""
        c = 0
        for s in self.p.slides:
            boxes = [(sh.left, sh.top, sh.left + sh.width, sh.top + sh.height) for sh in shapes(s.shapes)
                     if fill_of(sh) == CAM and sh.width / E > min_w and sh.height / E > min_h]
            for sh in shapes(s.shapes):
                if not sh.has_text_frame or fill_of(sh) not in (None, CAM):
                    continue
                cx, cy = sh.left + sh.width / 2, sh.top + sh.height / 2
                if fill_of(sh) == CAM or any(a <= cx <= b2 and b <= cy <= d for a, b, b2, d in boxes):
                    for para in sh.text_frame.paragraphs:
                        for r in para.runs:
                            if r.text.strip() and (r.font.color.type is None or str(r.font.color.rgb) != color):
                                r.font.color.rgb = RGBColor.from_string(color); c += 1
        return c

    def save(self, path):
        self.p.save(path)
