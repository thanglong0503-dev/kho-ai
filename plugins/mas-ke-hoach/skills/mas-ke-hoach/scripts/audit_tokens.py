"""Soát mọi khung hình trong deck .pptx theo design token MAS: màu nền, màu viền, màu chữ, font, cỡ chữ, vị trí tràn lề.
Dùng: python -I -X utf8 audit_tokens.py deck.pptx [--extra "FBE0C8,E5E4E1"]
In ra: màu/font ngoài token (kèm trang, shape id, chữ), chữ < 6,5 pt, hình tràn khỏi khổ 13,33 × 7,5 in.
Thoát mã 1 nếu có lỗi để chạy được trong bước soát cuối."""
import sys, argparse
from collections import defaultdict
from pptx import Presentation

E = 914400
TOKENS = {
    'F58220': 'cam', 'CB6015': 'cam đậm', 'FFF4EA': 'cam nền', '043B72': 'navy', '000000': 'đen',
    '48535B': 'chữ phụ', '80878D': 'xám chữ', 'ECEFF4': 'nền thẻ/kẻ', 'F4F5F7': 'nền thẻ', 'B9C3D1': 'xám Gantt',
    'F0B26B': 'cam nhạt (kênh 3, kẻ trong thẻ cam)', 'CDCECB': 'viền', 'E5E4E1': 'kẻ', 'FFFFFF': 'trắng',
    '1B9E57': 'xanh dữ liệu tăng', 'D93A3A': 'đỏ dữ liệu giảm',
}
FONTS = {'Noto Sans'}
A = '{http://schemas.openxmlformats.org/drawingml/2006/main}'


def walk(coll):
    for sh in coll:
        if sh.shape_type == 6:
            yield from walk(sh.shapes)
        else:
            yield sh


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('pptx'); ap.add_argument('--extra', default='')
    a = ap.parse_args()
    ok = dict(TOKENS); ok.update({c.strip().upper(): 'bổ sung' for c in a.extra.split(',') if c.strip()})
    p = Presentation(a.pptx)
    SW, SH = p.slide_width / E, p.slide_height / E
    bad = defaultdict(list); used = defaultdict(int); small = []; out = []
    for i, s in enumerate(p.slides, 1):
        for sh in walk(s.shapes):
            el = sh._element
            label = (sh.text_frame.text[:40].replace('\n', ' ') if sh.has_text_frame else sh.name)
            # màu: mọi srgbClr trong shape (nền, viền, chữ)
            for c in el.iter(A + 'srgbClr'):
                v = c.get('val').upper(); used[v] += 1
                if v not in ok:
                    par = c.getparent().getparent().tag.split('}')[1]
                    bad[v].append(f'trang {i} · id {sh.shape_id} · {par} · {label}')
            for c in el.iter(A + 'schemeClr'):
                if c.getparent().tag.endswith('solidFill'):
                    bad['scheme:' + c.get('val')].append(f'trang {i} · id {sh.shape_id} · {label}')
            for tag in ('latin', 'ea', 'cs'):
                for f in el.iter(A + tag):
                    t = f.get('typeface')
                    if t and not t.startswith('+') and t not in FONTS:
                        bad['font:' + t].append(f'trang {i} · id {sh.shape_id} · {label}')
            for r in el.iter(A + 'rPr'):
                sz = r.get('sz')
                if sz and int(sz) < 650:
                    small.append(f'trang {i} · id {sh.shape_id} · {int(sz) / 100} pt · {label}')
            if sh.shape_type == 1 and sh.auto_shape_type == 9:   # vòng tròn trang trí trên bìa được phép tràn mép
                continue
            x, y = (sh.left or 0) / E, (sh.top or 0) / E
            w, h = (sh.width or 0) / E, (sh.height or 0) / E
            if x < -0.01 or y < -0.01 or x + w > SW + 0.01 or y + h > SH + 0.01:
                out.append(f'trang {i} · id {sh.shape_id} · ({x:.2f},{y:.2f},{w:.2f}×{h:.2f}) · {label}')
    print(f'{len(p.slides)} trang · màu đã dùng:', ', '.join(f'{k}({ok.get(k, "NGOÀI TOKEN")}) ×{v}' for k, v in sorted(used.items(), key=lambda z: -z[1])))
    for k, v in bad.items():
        print(f'\n[NGOÀI TOKEN] {k} — {len(v)} chỗ'); [print('   ', x) for x in v[:8]]
        if len(v) > 8:
            print(f'    … và {len(v) - 8} chỗ nữa')
    if small:
        print(f'\n[CHỮ < 6,5 PT] {len(small)} chỗ'); [print('   ', x) for x in small[:10]]
    if out:
        print(f'\n[TRÀN KHỔ] {len(out)} hình'); [print('   ', x) for x in out[:10]]
    n = len(bad) + len(small) + len(out)
    print('\nKẾT QUẢ:', 'đạt' if not n else f'{n} nhóm lỗi cần xử lý')
    sys.exit(1 if n else 0)


if __name__ == '__main__':
    main()
