# -*- coding: utf-8 -*-
"""PDF → PPTX ảnh: mỗi trang một ảnh PNG rộng 2880 px, notes chứa chữ của trang.
Dùng: python -X utf8 xuat_pptx_anh.py <vao.pdf> <ra.pptx>"""
import io, sys
import pymupdf
from pptx import Presentation
from pptx.util import Emu

src, dst = sys.argv[1], sys.argv[2]
d = pymupdf.open(src)
p = Presentation(); p.slide_width, p.slide_height = Emu(12192000), Emu(6858000)
for pg in d:
    z = 2880 / pg.rect.width
    s = p.slides.add_slide(p.slide_layouts[6])
    s.shapes.add_picture(io.BytesIO(pg.get_pixmap(matrix=pymupdf.Matrix(z, z)).tobytes('png')), 0, 0, p.slide_width, p.slide_height)
    s.notes_slide.notes_text_frame.text = pg.get_text()
p.save(dst); print(len(d), 'slide ->', dst)
