# -*- coding: utf-8 -*-
# Chuyển từ ci-deck/tools (bản Mac). Thư mục project lấy từ biến môi trường CI_PROJECT.
import os, sys, builtins
_open = builtins.open
def open(f, mode='r', *a, **k):  # ép UTF-8 trên Windows
    if 'b' not in mode and 'encoding' not in k: k['encoding'] = 'utf-8'
    return _open(f, mode, *a, **k)
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
P = os.environ.get('CI_PROJECT') or sys.exit('Thiếu CI_PROJECT: thư mục chứa các trang .dc.html và canvas.json')
P = os.path.join(P, '')
TPL = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'templates')
def tpl_path(name):
    return P + name if os.path.exists(P + name) else os.path.join(TPL, name)
# Rebuild canvas.json order/titles/positions from ORDER list. Usage: python relayout.py order.json
import json,sys
spec=json.load(open(sys.argv[1]))  # {"order":[[file,title or null],...]}
c=json.load(open(P+'canvas.json'))
order=[]
for i,(f,t) in enumerate(spec['order']):
    b=c['boards'].get(f,{"w":1920,"h":1080})
    if t: b['title']=t
    b['x']=(i%3)*2000; b['y']=(i//3)*1200
    c['boards'][f]=b; order.append(f)
for f in list(c['boards']):
    if f not in order: del c['boards'][f]
c['order']=order
if c.get('notes',{}).get('n1'): c['notes']['n1']['y']=((len(order)-1)//3+1)*1200
json.dump(c,open(P+'canvas.json','w'),ensure_ascii=False,indent=2)
print(len(order))
