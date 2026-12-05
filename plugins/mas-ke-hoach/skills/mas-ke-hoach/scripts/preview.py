"""Ảnh từng trang + lưới 6 trang/ảnh để soát bằng mắt + quét chuỗi còn sót.
Dùng: python -I -X utf8 preview.py deck.pdf [--out thư_mục] [--dpi 100] [--scan "Q4.2026,30.10,[ ]"]
Kết quả: <out>/p_NN.png, <out>/grid_K.png; in ra trang nào còn chuỗi cần quét."""
import argparse, os
import pymupdf
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('pdf'); ap.add_argument('--out'); ap.add_argument('--dpi', type=int, default=100)
ap.add_argument('--scan', default='')
a = ap.parse_args()
out = a.out or os.path.join(os.path.dirname(os.path.abspath(a.pdf)), 'preview')
os.makedirs(out, exist_ok=True)
d = pymupdf.open(a.pdf)
paths = []
for i, pg in enumerate(d, 1):
    f = os.path.join(out, f'p_{i:02d}.png'); pg.get_pixmap(dpi=a.dpi).save(f); paths.append(f)
ims = [Image.open(f) for f in paths]
w, h = ims[0].size
for g in range(0, len(ims), 6):
    c = Image.new('RGB', (w * 2, h * 3), 'white')
    for k, im in enumerate(ims[g:g + 6]):
        c.paste(im, ((k % 2) * w, (k // 2) * h))
    c.resize((w, int(h * 1.5))).save(os.path.join(out, f'grid_{g // 6 + 1}.png'))
print(f'{len(d)} trang · ảnh ở {out}')
keys = [k.strip() for k in a.scan.split(',') if k.strip()]
for i, pg in enumerate(d, 1):
    t = pg.get_text()
    hit = [k for k in keys if k in t]
    if hit:
        print(f'  trang {i}: {", ".join(hit)}')
