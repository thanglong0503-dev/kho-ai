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
import json,sys,re,glob
VIZ={}  # file -> (jsonfile)
# Các file JSON của trang biểu đồ (viz.py) để sửa ở nguồn JSON thay vì HTML: CI_VIZ_JSON=a.json,b.json
for jf in [x for x in os.environ.get('CI_VIZ_JSON','').split(',') if x]:
    for d in json.load(open(jf)): VIZ[d['file']]=jf
strip=lambda s: re.sub(r'<[^>]+>','',s)
def rep_obj(o,a,b):
    if isinstance(o,str): return o.replace(a,b), o.count(a)
    if isinstance(o,list):
        n=0; out=[]
        for x in o: y,k=rep_obj(x,a,b); out.append(y); n+=k
        return out,n
    if isinstance(o,dict):
        n=0; out={}
        for k,x in o.items(): y,c=rep_obj(x,a,b); out[k]=y; n+=c
        return out,n
    return o,0
miss=[]
for fx in json.load(open(sys.argv[1])):
    f=fx['file']
    if f in VIZ:
        jf=VIZ[f]; data=json.load(open(jf)); a=strip(fx['find']); bb=strip(fx['replace'])
        # keep bold markers if find had <b>
        if '<b' in fx['find']:
            a=re.sub(r'<b[^>]*>(.*?)</b>',r'**\1**',fx['find']); bb=re.sub(r'<b[^>]*>(.*?)</b>',r'**\1**',fx['replace'])
        n=0
        for i,d in enumerate(data):
            if d['file']==f: data[i],n=rep_obj(d,a,bb)
        if n==0: miss.append((f,fx['find']))
        json.dump(data,open(jf,'w'),ensure_ascii=False)
    else:
        s=open(P+f).read()
        if s.count(fx['find'])>=1: s=s.replace(fx['find'],fx['replace'],1); open(P+f,'w').write(s)
        else: miss.append((f,fx['find']))
print('missed:',len(miss))
for m in miss: print(' ',m)
