// ---- Storyboard -> canh Motion (30.11.2026) ----
// Moi canh = markup cua artboard storyboard da duyet (khong doi bo cuc) + chuyen dong theo thuoc tinh data-a.
// data-a: in | slide | rise | count | draw | stamp | flip | hl | pop ; data-t: giay bat dau ; data-d: thoi luong.
// Phu de karaoke: trang 2 dong, tu dang doc mau cam (quy chuan muc 4).
Object.assign(window.W || (window.W = {}), {
  sb(cfg) {
    return {
      init(kit) {
        const el = kit.h('<div class="sb-root" style="position:absolute;inset:0">' + cfg.html + '</div>');
        el.querySelectorAll('img[data-asset]').forEach((im) => { im.src = kit.assets.url(im.getAttribute('data-asset')); });
        // Logo: hai lop mat na nhu W.chrome (chu trang, dau cam)
        el.querySelectorAll('[data-logo]').forEach((lg) => {
          [['logo-text.txt', '#FFFFFF'], ['logo-mark.txt', '#F58220']].forEach(([name, color]) => {
            const d = document.createElement('div'), u = W.uri(kit, name);
            Object.assign(d.style, { position: 'absolute', inset: '0', background: color, webkitMaskImage: u, maskImage: u, webkitMaskSize: '100% 100%', maskSize: '100% 100%', webkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' });
            lg.append(d);
          });
        });
        kit.stage.append(el);
        this.items = [...el.querySelectorAll('[data-a]')].map((n) => {
          const it = { n, a: n.getAttribute('data-a'), t: +(n.getAttribute('data-t') || 0.2), d: +(n.getAttribute('data-d') || 0.6), base: n.style.transform || '' };
          if (it.a === 'count') { it.txt = n.textContent; it.num = parseFloat(it.txt.replace(/[^\d,]/g, '').replace(',', '.')) || 0; it.neg = /[−-]/.test(it.txt); it.dec = (it.txt.split(',')[1] || '').replace(/\D/g, '').length; }
          if (it.a === 'draw') { it.len = n.getTotalLength ? n.getTotalLength() : 1000; n.style.strokeDasharray = it.len; }
          if (it.a === 'hl') { n.style.background = 'linear-gradient(rgba(245,130,32,0.7),rgba(245,130,32,0.7)) no-repeat 0 0 / 0% 100%'; }
          return it;
        });
        // Phu de
        const s = kit.h('<div style="position:absolute;left:60px;right:120px;top:1194px;display:flex;flex-direction:column;align-items:center"></div>');
        el.append(s); this.subsEl = s; this.pages = cfg.pages || [];
        this.lines = this.pages.map((p) => p.l.map((ln) => ln.split(' ')));
      },
      render(t, kit) {
        const { seg, eo, eob } = kit;
        for (const it of this.items) {
          const p = seg(t, it.t, it.t + it.d), n = it.n;
          if (it.a === 'in') { n.style.opacity = eo(p); }
          else if (it.a === 'slide') { n.style.opacity = eo(p); n.style.transform = it.base + ' translateX(' + (80 * (1 - eo(p))) + 'px)'; }
          else if (it.a === 'rise') { n.style.opacity = eo(p); n.style.transform = it.base + ' translateY(' + (60 * (1 - eo(p))) + 'px)'; }
          else if (it.a === 'pop') { n.style.opacity = eo(p); n.style.transform = it.base + ' scale(' + (0.6 + 0.4 * eob(p)) + ')'; }
          else if (it.a === 'stamp') { n.style.opacity = p > 0 ? 1 : 0; n.style.transform = it.base + ' scale(' + (1.8 - 0.8 * eo(p)) + ')'; }
          else if (it.a === 'flip') { n.style.opacity = p > 0 ? 1 : 0; n.style.transform = it.base + ' perspective(900px) rotateX(' + (90 * (1 - eo(p))) + 'deg)'; }
          else if (it.a === 'draw') { n.style.strokeDashoffset = it.len * (1 - eo(p)); }
          else if (it.a === 'hl') { n.style.backgroundSize = (100 * eo(p)) + '% 100%'; }
          else if (it.a === 'count') {
            const v = it.num * eo(p), txt = v.toFixed(it.dec).replace('.', ',');
            n.textContent = p >= 1 ? it.txt : (it.neg ? '−' : '') + txt;
          }
        }
        // Phu de: trang hien tai, tu dang doc
        let pi = -1; for (let i = 0; i < this.pages.length; i++) if (t >= this.pages[i].t) pi = i;
        if (pi < 0) { this.subsEl.innerHTML = ''; return; }
        const pg = this.pages[pi], t1 = pi + 1 < this.pages.length ? this.pages[pi + 1].t : (kit.dur || 8) - 0.3;
        const words = this.lines[pi].flat(), k = Math.floor(words.length * seg(t, pg.t, t1 - 0.2));
        let i = 0;
        this.subsEl.innerHTML = this.lines[pi].map((ws) => '<p style="margin:0;font-size:51px;line-height:1.45;font-weight:800;text-align:center;text-shadow:0 6px 0 #021B33">' +
          ws.map((w) => { const c = i < k ? '#FFFFFF' : (i === k ? '#F58220' : '#7F97B2'); i++; return '<span style="color:' + c + '">' + kit.esc(w) + ' </span>'; }).join('') + '</p>').join('');
      },
    };
  },
});
