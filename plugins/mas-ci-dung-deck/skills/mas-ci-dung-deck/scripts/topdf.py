# -*- coding: utf-8 -*-
"""Xuất toàn bộ deck CI ra một file PDF 1920x1080, đúng thứ tự trong canvas.json.

    set CI_PROJECT=F:\\MAPS\\docs\\mirae-asset\\ci-deck\\project
    python topdf.py <file_ra.pdf> [Trang1.dc.html Trang2.dc.html ...]

Cần: Chrome hoặc Edge, pypdf. Không truyền danh sách trang thì xuất hết.
"""
import subprocess, sys
from _common import project, chrome, workdir, offline, order
from pypdf import PdfWriter, PdfReader

def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    dst = sys.argv[1]; P = project(); CH = chrome(); W = workdir('pdf')
    pages = sys.argv[2:] or order(P)
    css = ' @page{size:1920px 1080px;margin:0} html,body{margin:0;width:1920px;height:1080px;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
    w = PdfWriter(); bad = []
    for i, f in enumerate(pages):
        t = W / ('p_' + f); t.write_text(offline((P / f).read_text(encoding='utf-8'), css), encoding='utf-8')
        o = W / ('%03d.pdf' % i)
        subprocess.run([CH, '--headless=new', '--user-data-dir=' + str(W / 'ud'), '--disable-gpu', '--no-sandbox',
                        '--allow-file-access-from-files', '--no-pdf-header-footer', '--virtual-time-budget=4000',
                        '--print-to-pdf=' + str(o), t.as_uri()], capture_output=True, timeout=120)
        r = PdfReader(str(o))
        if len(r.pages) != 1: bad.append((f, len(r.pages)))
        w.add_page(r.pages[0])
        print('%3d/%d %s' % (i + 1, len(pages), f), flush=True)
    w.compress_identical_objects(); w.write(dst)
    print('Xong:', len(pages), 'trang ->', dst)
    for f, n in bad: print('  CẢNH BÁO: %s in ra %d trang (nội dung tràn khổ)' % (f, n))

if __name__ == '__main__': main()
