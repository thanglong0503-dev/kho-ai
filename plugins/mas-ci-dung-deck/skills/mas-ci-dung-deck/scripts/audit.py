# -*- coding: utf-8 -*-
"""Soát lỗi dàn trang từng trang CI: chữ bị cắt, tràn lề, chữ đè chữ, dấu ba chấm.

    set CI_PROJECT=...\\project
    python audit.py [Trang.dc.html ...]     (bỏ trống = soát mọi trang trong canvas.json)

In lỗi từng trang và ghi audit.json vào thư mục làm việc. Trang sạch thì không in gì.
"""
import json, re, html, subprocess, sys
from _common import project, chrome, workdir, offline, order, SKILL

def main():
    P = project(); CH = chrome(); W = workdir('audit')
    det = (SKILL / 'scripts' / 'detect.js').read_text(encoding='utf-8')
    res = {}
    for f in sys.argv[1:] or order(P):
        s = offline((P / f).read_text(encoding='utf-8'))
        s = s.replace('</body>', '<script>document.fonts.ready.then(()=>setTimeout(()=>{' + det + '},200));</script></body>')
        t = W / ('a_' + f); t.write_text(s, encoding='utf-8')
        o = subprocess.run([CH, '--headless=new', '--user-data-dir=' + str(W / 'ud'), '--disable-gpu', '--no-sandbox',
                            '--allow-file-access-from-files', '--window-size=1920,1080', '--virtual-time-budget=4000',
                            '--dump-dom', t.as_uri()], capture_output=True, text=True, encoding='utf-8', timeout=90).stdout
        m = re.search(r'<pre id="AUDIT">(.*?)</pre>', o or '', re.S)
        r = json.loads(html.unescape(m.group(1))) if m else ['KHÔNG ĐỌC ĐƯỢC KẾT QUẢ']
        res[f] = r
        if r:
            print('==', f)
            for x in r[:25]: print('   ', x)
    (W / 'audit.json').write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding='utf-8')
    n = sum(1 for v in res.values() if v)
    print('Soát %d trang, %d trang có lỗi. Chi tiết: %s' % (len(res), n, W / 'audit.json'))

if __name__ == '__main__': main()
