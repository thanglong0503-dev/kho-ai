# -*- coding: utf-8 -*-
"""Đổi trang/tài liệu từ bộ màu CI cũ (cam F2762A, navy 1B3A6B, Open Sans) sang token chung MAS.
Token chung: skill mas-ke-hoach, references/design-mas.md

    python doi_token.py <file hoặc thư mục> [...]      # sửa tại chỗ .html .css .md .py .json .js
    python doi_token.py --kiem <file hoặc thư mục>      # chỉ báo mã màu còn ngoài token, không sửa

Logo SVG gốc (003F7E, F08200) không đổi."""
import re, sys
from pathlib import Path
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')

MAP = {  # mã CI → token chung
    'F2762A': 'F58220', 'F08A3C': 'F58220',
    'C85F0E': 'CB6015',
    'FDEEE2': 'FFF4EA', 'FEF6EF': 'FFF4EA',
    'F0D9C6': 'F0B26B', 'FFB37A': 'F0B26B', 'FBD0A6': 'F0B26B',
    '1B3A6B': '043B72',
    '0F1B2E': '000000', '111111': '000000', '4A3520': '000000',
    '5A6472': '48535B', '6B7A8F': '80878D', '8C96A3': '80878D',
    'B6BECB': 'B9C3D1', '9AA4B2': 'B9C3D1', '9AA6B8': 'B9C3D1', 'C3CBD6': 'B9C3D1', 'D7DEE9': 'B9C3D1',
    'F4F6F9': 'ECEFF4', 'EFF1F5': 'ECEFF4', 'F1F3F6': 'ECEFF4', 'F0F2F5': 'ECEFF4',
    'F7F8FA': 'F4F5F7',
    'E4E7EC': 'E5E4E1', 'DDE1E7': 'E5E4E1', 'ECEEF2': 'E5E4E1', 'C9CFD8': 'CDCECB',
    '2E7D5B': '1B9E57', 'C0392B': 'D93A3A',
    'D7DBE2': 'E5E4E1', '1A2A42': '000000', '2B3C57': '043B72', '7C8AA6': '80878D', 'FBD7BC': 'F0B26B',
    'E8EBEF': 'E5E4E1', 'FAFBFC': 'F4F5F7', '5A7099': '043B72', 'C2C9D4': 'B9C3D1', '8A5A00': 'CB6015',
    'D0D5DD': 'CDCECB', 'FFF3C4': 'FFF4EA',
}
TOKENS = {'F58220', 'CB6015', 'F0B26B', 'FFF4EA', '043B72', '000000', '48535B', '80878D', 'ECEFF4', 'F4F5F7',
          'B9C3D1', 'CDCECB', 'E5E4E1', 'FFFFFF', '1B9E57', 'D93A3A', '003F7E', 'F08200'}
EXT = {'.html', '.css', '.md', '.py', '.json', '.js'}
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
RGB = {rgb(k): rgb(v) for k, v in MAP.items()}
GF_OLD = re.compile(r'https://fonts\.googleapis\.com/css2\?family=Open\+Sans[^"\')\s>]*')
GF_NEW = 'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700;800&amp;display=swap'


def doi(t):
    if '\n' in t:  # giữ nguyên dòng ghi chú "đã bỏ" (nêu tên mã cũ có chủ đích)
        return '\n'.join(l if 'đã bỏ' in l else doi(l) for l in t.split('\n'))
    t = re.sub(r'#([0-9A-Fa-f]{6})\b', lambda m: '#' + MAP.get(m.group(1).upper(), m.group(1)), t)
    t = re.sub(r'(?<![#\w])\b(' + '|'.join(MAP) + r')\b', lambda m: MAP[m.group(1)], t)      # mã trần trong .py/.json/.md
    def f(m):
        c = tuple(int(x) for x in m.group(2, 3, 4)); n = RGB.get(c)
        return m.group(0) if not n else f'{m.group(1)}({n[0]}, {n[1]}, {n[2]}{m.group(5)}'
    t = re.sub(r'(rgba?)\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*([,)])', f, t)
    t = GF_OLD.sub(GF_NEW, t)
    return t.replace("'Open Sans'", "'Noto Sans'").replace('"Open Sans"', '"Noto Sans"').replace('Open Sans', 'Noto Sans')


CAM_BG = re.compile(r'background(?:-color)?\s*:\s*#F58220', re.I)
TRANG = re.compile(r'(?<![-\w])(color\s*:\s*)(#FFFFFF|#FFF\b|white|rgba?\(\s*255\s*,\s*255\s*,\s*255\s*(?:,\s*[\d.]+)?\))', re.I)


def chu_tren_cam(t):
    """Quy tắc token: chữ trên khối cam phải đen. Đổi color trắng của chính khối cam và mọi phần tử con của nó."""
    from bs4 import BeautifulSoup
    soup = BeautifulSoup(t, 'html.parser')
    lines = t.split('\n'); off = [0]
    for ln in lines: off.append(off[-1] + len(ln) + 1)
    sua = []                                       # (vị trí bắt đầu thẻ trong chuỗi gốc)
    for el in soup.find_all(style=CAM_BG):
        for x in [el] + el.find_all(True):
            if x.get('style') and TRANG.search(x['style']) and x.sourceline:
                sua.append(off[x.sourceline - 1] + x.sourcepos)
    for p in sorted(set(sua), reverse=True):       # sửa từ cuối lên để vị trí không lệch
        end = t.index('>', p)
        t = t[:p] + TRANG.sub(lambda m: m.group(1) + '#000000', t[p:end]) + t[end:]
    return t, len(set(sua))


def con_lai(t):
    hx = {m.upper() for m in re.findall(r'#([0-9A-Fa-f]{6})\b', t)} - TOKENS
    rg = {'%02X%02X%02X' % tuple(int(x) for x in m) for m in re.findall(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)', t)} - TOKENS
    return hx | rg


def files(args):
    for a in args:
        p = Path(a)
        yield from ([x for x in p.rglob('*') if x.suffix in EXT and x.name != 'doi_token.py'] if p.is_dir() else [p])


def main():
    kiem = '--kiem' in sys.argv; args = [a for a in sys.argv[1:] if a != '--kiem']
    if not args: sys.exit(__doc__)
    sua = 0; cam = 0; con = {}
    for p in files(args):
        t = p.read_text(encoding='utf-8')
        if not kiem:
            n = doi(t)
            if p.suffix == '.html':
                n, k = chu_tren_cam(n); cam += k
            if n != t: p.write_text(n, encoding='utf-8'); sua += 1
            t = n
        r = con_lai(t) if p.suffix in ('.html', '.css') else set()
        if r: con[str(p)] = sorted(r)
    if not kiem: print('Đã sửa', sua, 'file ·', cam, 'phần tử chữ trắng trên nền cam → đen')
    allc = {}
    for f, cs in con.items():
        for c in cs: allc.setdefault(c, []).append(Path(f).name)
    print('Mã màu còn ngoài token:', 'không có' if not allc else '')
    for c, fs in sorted(allc.items(), key=lambda z: -len(z[1])):
        print(f'  #{c}: {len(fs)} file, ví dụ {fs[:3]}')


if __name__ == '__main__':
    main()
