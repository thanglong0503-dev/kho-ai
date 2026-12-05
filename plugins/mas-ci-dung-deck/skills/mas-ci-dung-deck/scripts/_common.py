# -*- coding: utf-8 -*-
"""Hàm dùng chung cho topdf.py và audit.py: tìm Chrome/Edge, dựng bản HTML chạy offline."""
import os, re, sys, shutil, glob
from pathlib import Path
SKILL = Path(__file__).resolve().parent.parent
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')

def project():
    p = os.environ.get('CI_PROJECT') or sys.exit('Thiếu CI_PROJECT: thư mục chứa các trang .dc.html và canvas.json')
    return Path(p)

def chrome():
    c = [os.environ.get('CI_CHROME', ''),
         r'C:\Program Files\Google\Chrome\Application\chrome.exe',
         r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
         r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
         r'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
         '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
    for x in c:
        if x and os.path.exists(x): return x
    sys.exit('Không tìm thấy Chrome/Edge. Đặt CI_CHROME=<đường dẫn chrome.exe>')

def workdir(name):
    w = Path(os.environ.get('CI_WORK') or (Path(os.environ.get('TEMP', '/tmp')) / f'mas-ci-{name}'))
    w.mkdir(parents=True, exist_ok=True)
    for f in glob.glob(str(SKILL / 'assets' / 'fonts' / '*')): shutil.copy(f, w)
    logo = project() / 'mas-logo.svg'
    shutil.copy(logo if logo.exists() else SKILL / 'assets' / 'mas-logo.svg', w / 'mas-logo.svg')
    return w

def offline(s, extra_style=''):
    """Bỏ support.js của canvas, dùng font local, thay logo /_blob/ bằng file svg."""
    s = s.replace('<script src="./support.js"></script>', '<style>x-dc,helmet{display:block}%s</style>' % extra_style)
    s = re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>', '<link rel="stylesheet" href="fonts.css">', s)
    return re.sub(r'/_blob/[0-9a-f]{32}', 'mas-logo.svg', s)

def order(P):
    import json
    c = json.load(open(P / 'canvas.json', encoding='utf-8'))
    return c.get('order') or list(c['boards'])
