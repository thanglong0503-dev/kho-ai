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
import json,sys,re,html
tpl=open(tpl_path('PhiTuGiaoDich.dc.html')).read()
pre=tpl[:tpl.index('<helmet>')]
foot=tpl[tpl.index('  <div style="position: absolute; left: 95px; top: 986px'):]
def b(t,c='#000000'): return re.sub(r'\*\*(.+?)\*\*', r'<b style="color:%s">\1</b>'%c, t)
for d in json.load(open(sys.argv[1])):
    n=len(d['header']); cols='220px repeat(%d, minmax(0, 1fr))'%(n-1)
    fs=18 if len(d['rows'])<=9 else (17 if len(d['rows'])<=11 else 15)
    pad='10px 20px' if len(d['rows'])<=11 else '6px 16px'
    s=pre.replace('<title>Môi giới chứng khoán cơ sở</title>','<title>%s</title>'%d['title'])
    s+='''<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700;800&amp;display=swap">
<style>
body { margin: 0; }
.r { display: grid; grid-template-columns: %s; border-bottom: 1px solid #E5E4E1; }
.r > div { padding: %s; font-size: %dpx; line-height: 1.25; color: #48535B; }
.r .nm { font-weight: 700; color: #000000; }
.alt { background: #F4F5F7; }
.top > div { color: #000000; }
.me { background: #FFF4EA; border-bottom: none; }
.me > div { color: #000000; }
.cd { border-radius: 14px; padding: 22px 26px; height: 152px; box-sizing: border-box; overflow: hidden; }
.cd .l { margin: 0; font-size: 18px; font-weight: 700; letter-spacing: 0.12em; }
.cd .t { margin: 11px 0 0; font-size: 19px; line-height: 1.4; }
</style>
</helmet>
<div style="width: 1920px; height: 1080px; box-sizing: border-box; background: #FFFFFF; font-family: 'Noto Sans', system-ui, sans-serif; position: relative; overflow: hidden">

  <div style="position: absolute; left: 0; top: 0; width: 1920px; height: 11px; background: #F58220"></div>

  <img src="/_blob/7d875c5ad4f439e6437ae02f1f8f0f68" alt="Mirae Asset Securities" style="position: absolute; right: 95px; top: 48px; width: 250px; height: 54px; object-fit: contain; object-position: right center">

  <div style="position: absolute; left: 95px; top: 56px; display: flex; align-items: center; gap: 18px">
    <span style="font-size: 24px; font-weight: 800; color: #000000; background: #F58220; border-radius: 6px; padding: 6px 16px">%s</span>
    <h1 style="margin: 0; font-size: 40px; font-weight: 800; letter-spacing: 0.04em; color: #043B72">%s</h1>
  </div>

  <h2 style="position: absolute; left: 95px; top: 124px; margin: 0; width: 1600px; font-size: 30px; line-height: 1.2; font-weight: 700; color: #48535B; letter-spacing: 0">%s</h2>

  <p style="position: absolute; left: 95px; top: 170px; margin: 0; width: 1700px; font-size: 21px; line-height: 1.35; color: #48535B"><b style="color:#000000; font-weight:800">%s</b> %s</p>

  <div style="position: absolute; left: 95px; top: 236px; width: 1730px; border-radius: 14px; overflow: hidden">
    <div class="r" style="background: #ECEFF4; border-bottom: 3px solid #043B72">
'''%(cols,pad,fs,d['ch'],d['chname'],d['title'],d['headline'],d['lede'])
    for h in d['header']: s+='      <div style="font-size: 16px; font-weight: 700; letter-spacing: 0.1em; color: #043B72">%s</div>\n'%h.upper()
    s+='    </div>\n'
    for i,row in enumerate(d['rows']):
        me=row[0]=='Mirae Asset'; cls='r me' if me else ('r top' if i==d.get('top',-1) else ('r alt' if i%2 else 'r'))
        cells=''.join('<div class="nm"%s>%s</div>'%(' style="color:#CB6015; font-weight:800"' if me else '',c) if j==0 else '<div%s>%s</div>'%(' style="font-weight:700"' if (me or i==d.get('top',-1)) else '',c) for j,c in enumerate(row))
        s+='    <div class="%s">%s</div>\n'%(cls,cells)
    s+='  </div>\n\n  <div style="position: absolute; left: 95px; top: 812px; width: 1730px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px">\n'
    st=[('#ECEFF4','#043B72','#48535B','#000000'),('#F58220','#000000','#000000','#000000'),('#000000','#F0B26B','#B9C3D1','#FFFFFF')]
    for (l,t),(bg,lc,tc,bc) in zip(d['cards'],st):
        s+='    <div class="cd" style="background: %s"><p class="l" style="color:%s">%s</p><p class="t" style="color:%s">%s</p></div>\n'%(bg,lc,l,tc,b(t,bc))
    s+='  </div>\n\n'
    f=re.sub(r'(min-width: 0">)[^<]*(</span>)', lambda m: m.group(1)+d['src']+m.group(2), foot,count=1)
    f=f.replace('MỤC 03','MỤC '+d['ch']).replace('MỤC 04','MỤC '+d['ch'])
    s+=f
    open(P+d['file'],'w').write(s); print(d['file'],len(d['rows']),'rows')
