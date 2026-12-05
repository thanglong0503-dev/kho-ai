"""Dump toàn bộ chữ của deck: '######## SLIDE n' rồi '[shape_id yY xX] chữ' theo thứ tự từ trên xuống.
Dùng: python -I -X utf8 dump_pptx.py deck.pptx [--geo] > dump.txt
--geo: in thêm mọi hình (kể cả không chữ) kèm kích thước, màu nền, cỡ chữ — để dựng lại trang."""
import sys
from pptx import Presentation

E = 914400


def shapes(coll):
    for sh in coll:
        if sh.shape_type == 6:
            yield from shapes(sh.shapes)
        else:
            yield sh


def main():
    path = sys.argv[1]; geo = '--geo' in sys.argv
    p = Presentation(path)
    for i, s in enumerate(p.slides, 1):
        print(f'######## SLIDE {i}')
        rows = []
        for sh in shapes(s.shapes):
            t = sh.text_frame.text.replace('\n', ' / ').strip() if sh.has_text_frame else ''
            if not t and not geo:
                continue
            extra = ''
            if geo:
                fill = ''
                try:
                    if sh.fill.type == 1:
                        fill = str(sh.fill.fore_color.rgb)
                except Exception:
                    pass
                sz = ''
                if t:
                    runs = [r for pa in sh.text_frame.paragraphs for r in pa.runs]
                    if runs and runs[0].font.size:
                        sz = f' {runs[0].font.size.pt}pt{" B" if runs[0].font.bold else ""}'
                extra = f' w{sh.width / E:.2f} h{sh.height / E:.2f} {fill}{sz}'
            rows.append((round(sh.top / E, 2), round(sh.left / E, 2), f'[{sh.shape_id} y{sh.top / E:.2f} x{sh.left / E:.2f}{extra}] {t}'))
        for r in sorted(rows):
            print(r[2])


if __name__ == '__main__':
    main()
