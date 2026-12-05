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
import json,sys,re
tpl=open(tpl_path('EKYC.dc.html')).read()
pre=tpl[:tpl.index('<helmet>')]
foot=tpl[tpl.index('  <div style="position: absolute; left: 95px; top: 986px'):]
OR='#F58220'; NAVY='#043B72'; DEEP='#CB6015'; GREY='#D3D8E0'; INK='#000000'; MUTE='#48535B'
def num(s):
    m=re.search(r'[-−+]?\d+(?:\.\d{3})*(?:,\d+)?',str(s).replace('−','-'))
    if not m: return None
    t=m.group(0).replace('.','').replace(',','.')
    try: return float(t)
    except: return None
def b(t,c): return re.sub(r'\*\*(.+?)\*\*', r'<b style="color:%s">\1</b>'%c, t)
def bar_cell(v,vmax,label,me,lead,width):
    if v is None: return '<div class="bc"><span class="na">%s</span></div>'%label
    w=max(2,round(width*abs(v)/vmax))
    col=OR if me else (NAVY if lead else '#B9C3D1')
    return '<div class="bc"><span class="bar" style="width:%dpx; background:%s"></span><span class="bv"%s>%s</span></div>'%(w,col,' style="color:%s"'%DEEP if me else '',label)
def div_cell(v,vmax,label,me,width):
    half=width//2
    if v is None: return '<div class="bc"><span class="na">%s</span></div>'%label
    w=max(2,round((half-58)*abs(v)/vmax)); col=OR if me else ('#1B9E57' if v>=0 else '#D93A3A')
    L='<span class="bv">%s</span><span class="bar" style="width:%dpx; background:%s"></span>'%(label,w,col) if v<0 else ''
    R='<span class="bar" style="width:%dpx; background:%s"></span><span class="bv">%s</span>'%(w,col,label) if v>=0 else ''
    return '<div class="bc" style="gap:0"><span style="width:%dpx; display:flex; justify-content:flex-end; align-items:center; gap:6px">%s</span><span class="ax"></span><span style="display:flex; align-items:center; gap:6px">%s</span></div>'%(half,L,R)
def spark_cell(vals,me,vmax):
    W,H=230,28; pts=[(i,v) for i,v in enumerate(vals) if v is not None]
    if len(pts)<2: return '<div class="bc"><span class="na">Ngoài top 10</span></div>'
    xs=lambda i: 6+i*(W-12)/(len(vals)-1); ys=lambda v: H-4-(H-8)*v/vmax
    p=' '.join('%.1f,%.1f'%(xs(i),ys(v)) for i,v in pts); col=OR if me else NAVY
    dots=''.join('<circle cx="%.1f" cy="%.1f" r="%s" fill="%s"></circle>'%(xs(i),ys(v),'4' if i==len(vals)-1 else '2.5',col) for i,v in pts)
    return '<div class="bc"><svg width="%d" height="%d" viewBox="0 0 %d %d" role="img" aria-label="Xu hướng"><polyline points="%s" fill="none" stroke="%s" stroke-width="2.5"></polyline>%s</svg></div>'%(W,H,W,H,p,col,dots)
HEAT={'●':(OR,'#FFFFFF'),'◐':('#F0B26B','#000000'),'–':('#ECEFF4','#B9C3D1')}
def build(d):
    rows=d['rows']; n=len(rows); cols=d['cols']  # cols: list of {"h":..,"t":"text|bar|div|spark|heat|tier","i":idx or [idx..],"w":px}
    tmpl=' '.join(['220px']+[('%dpx'%c['w']) if c.get('w') else 'minmax(0, 1fr)' for c in cols])
    fs=15 if n>11 else 17; pad='6px 14px' if n>11 else '9px 16px'; rh=35 if n>11 else 48; hf=14 if n>11 else 15
    s=pre.replace('<title>eKYC và mở tài khoản</title>','<title>%s</title>'%d['title'])
    s+='''<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700;800&amp;display=swap">
<style>
body { margin: 0; }
.r { display: grid; grid-template-columns: %s; border-bottom: 1px solid #E5E4E1; align-items: center; min-height: %dpx; }
.r > div { padding: %s; font-size: %dpx; line-height: 1.25; color: #48535B; }
.r .nm { font-weight: 700; color: #000000; }
.alt { background: #F4F5F7; }
.me { background: #FFF4EA; border-bottom: none; }
.me > div { color: #000000; }
.bc { display: flex; align-items: center; gap: 8px; padding-top: 2px !important; padding-bottom: 2px !important; }
.bar { display: inline-block; height: 16px; border-radius: 3px; flex: 0 0 auto; }
.ax { display: inline-block; width: 2px; height: 26px; background: #80878D; flex: 0 0 auto; }
.bv { font-size: 15px; font-weight: 800; color: #000000; white-space: nowrap; font-variant-numeric: tabular-nums; }
.na { font-size: 14px; color: #B9C3D1; }
.hc { text-align: center; font-weight: 800; border-radius: 4px; margin: 3px 4px; padding: 4px 0 !important; }
.tier { display: flex; gap: 6px; align-items: center; }
.tier i { display: inline-block; width: 26px; height: 12px; border-radius: 3px; background: #E5E4E1; }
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
    <div class="r" style="background: #ECEFF4; border-bottom: 3px solid #043B72; min-height: 0">
      <div style="font-size: 15px; font-weight: 700; letter-spacing: 0.1em; color: #043B72">CÔNG TY</div>
'''%(tmpl,rh,pad,fs,d['ch'],d['chname'],d['title'],d['headline'],d['lede'])
    for c in cols: s+='      <div style="font-size: %dpx; font-weight: 700; letter-spacing: 0.08em; color: #043B72">%s</div>\n'%(hf,c['h'].upper())
    s+='    </div>\n'
    # scales
    for c in cols:
        if c['t'] in ('bar','div'):
            c['_lab']=max(len(r[c['i']]) for r in rows)*8.6+14
            c['_max']=c.get('max') or max(abs(v) for v in [num(r[c['i']]) for r in rows] if v is not None)
        if c['t']=='spark':
            c['_max']=c.get('max') or max(v for r in rows for i in c['i'] for v in [num(r[i]) if 'Ngoài' not in r[i] else None] if v is not None)
    lead=d.get('lead')
    for k,r in enumerate(rows):
        me=r[0]=='Mirae Asset'; ld=(r[0]==lead)
        cls='r me' if me else ('r alt' if k%2 else 'r')
        cells='<div class="nm"%s>%s</div>'%(' style="color:#CB6015; font-weight:800"' if me else '',r[0])
        for c in cols:
            t=c['t']; w=c.get('w',300)-40
            if t=='text': cells+='<div%s>%s</div>'%(' style="font-weight:700"' if me else '',r[c['i']])
            elif t=='bar':
                v=num(r[c['i']]) if 'Ngoài' not in r[c['i']] and 'Chưa' not in r[c['i']] and (not c.get('pct') or '%' in r[c['i']]) else None
                cells+=bar_cell(v,c['_max'],r[c['i']],me,ld,max(40,w-c['_lab']))
            elif t=='div':
                v=num(r[c['i']]) if 'Ngoài' not in r[c['i']] and 'Chưa' not in r[c['i']] and (not c.get('pct') or '%' in r[c['i']]) else None
                cells+=div_cell(v,c['_max'],r[c['i']],me,max(120,w-int(c['_lab'])+58))
            elif t=='spark':
                vals=[num(r[i]) if 'Ngoài' not in r[i] else None for i in c['i']]
                cells+=spark_cell(vals,me,c['_max'])
            elif t=='heat':
                for i in c['i']:
                    bg,fg=HEAT.get(r[i],('#ECEFF4',INK)); cells+='<div class="hc" style="background:%s; color:%s">%s</div>'%(bg,fg,r[i])
            elif t=='tier':
                lv=int(num(r[c['i']]) or 0)
                segs=''.join('<i style="background:%s"></i>'%((OR if me else NAVY) if j<lv else '#E5E4E1') for j in range(3))
                cells+='<div class="tier">%s<span class="bv" style="margin-left:6px">%s</span></div>'%(segs,r[c['i']])
        s+='    <div class="%s">%s</div>\n'%(cls,cells)
    s+='  </div>\n\n  <div style="position: absolute; left: 95px; top: 812px; width: 1730px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px">\n'
    st=[('#ECEFF4','#043B72','#48535B','#000000'),('#F58220','#000000','#000000','#000000'),('#000000','#F0B26B','#B9C3D1','#FFFFFF')]
    for (l,t),(bg,lc,tc,bc) in zip(d['cards'],st):
        s+='    <div class="cd" style="background: %s"><p class="l" style="color:%s">%s</p><p class="t" style="color:%s">%s</p></div>\n'%(bg,lc,l,tc,b(t,bc))
    s+='  </div>\n\n'
    f=re.sub(r'(min-width: 0">)[^<]*(</span>)', lambda m: m.group(1)+d['src']+m.group(2), foot,count=1)
    f=re.sub(r'>MỤC \d\d</span>','>MỤC '+d['ch']+'</span>',f)
    s+=f
    open(P+d['file'],'w').write(s); print(d['file'],n)
for d in json.load(open(sys.argv[1])): build(d)
