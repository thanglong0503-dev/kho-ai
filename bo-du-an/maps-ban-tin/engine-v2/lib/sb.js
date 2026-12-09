// ---- Storyboard -> canh Motion (30.11.2026; them chuyen dong lien tuc 01.12.2026) ----
// Moi canh = markup cua artboard storyboard da duyet (khong doi bo cuc) + chuyen dong theo thuoc tinh data-a.
// data-a: in | slide | rise | count | draw | stamp | flip | hl | pop | shift ; data-t: giay bat dau ; data-d: thoi luong.
// Hieu ung thu hai tren cung phan tu: data-a2 / data-t2 / data-d2 (vd rise roi shift).
// shift: data-to="dy,scale[,opacity]" - day the cu len/thu nho khi the moi vao (doi trang thai giua canh).
// Chuyen dong nen (anh chot 01.12.2026 "boi canh dung im lau gay nham chan"):
//   - may quay: vung giua (.sb-mid) zoom cham 1 -> 1.035 va troi doc suot canh;
//   - nhip day: moi lan lat trang phu de, vung giua zoom nhe them 1,4% roi lang (nhip 2-3 giay theo loi);
//   - Ken Burns: moi anh <img> object-fit cover trong vung giua phong cham 1 -> 1.14.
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
        const mk = (n, a, t, d) => {
          const it = { n, a, t: +(t || 0.2), d: +(d || 0.6) };
          if (a === 'count') { it.txt = n.textContent; it.num = parseFloat(it.txt.replace(/[^\d,]/g, '').replace(',', '.')) || 0; it.neg = /[−-]/.test(it.txt); it.dec = (it.txt.split(',')[1] || '').replace(/\D/g, '').length; it.pre = (it.txt.match(/^[^\d]*/) || [''])[0]; it.suf = (it.txt.match(/[^\d]*$/) || [''])[0]; it.grp = /\d\.\d{3}/.test(it.txt); }
          if (a === 'draw') { it.len = n.getTotalLength ? n.getTotalLength() : 1000; n.style.strokeDasharray = it.len; }
          if (a === 'hl') { n.style.background = 'linear-gradient(rgba(245,130,32,0.7),rgba(245,130,32,0.7)) no-repeat 0 0 / 0% 100%'; }
          if (a === 'shift') { const v = (n.getAttribute('data-to') || '-60,0.92').split(',').map(Number); it.dy = v[0] || 0; it.sc = v[1] || 1; it.op = v.length > 2 ? v[2] : 1; }
          return it;
        };
        this.items = [];
        el.querySelectorAll('[data-a]').forEach((n) => { this.items.push(mk(n, n.getAttribute('data-a'), n.getAttribute('data-t'), n.getAttribute('data-d'))); });
        el.querySelectorAll('[data-a2]').forEach((n) => { this.items.push(mk(n, n.getAttribute('data-a2'), n.getAttribute('data-t2'), n.getAttribute('data-d2'))); });
        this.nodes = [...new Set(this.items.map((it) => it.n))].map((n) => ({ n, base: n.style.transform || '' }));
        this.baseOf = new Map(this.nodes.map((x) => [x.n, x.base]));
        // Chuyen dong nen
        this.mid = el.querySelector('.sb-mid');
        this.kb = this.mid ? [...this.mid.querySelectorAll('img')].filter((im) => (im.style.objectFit || '') === 'cover') : [];
        // boc anh trong khung cat cung kich thuoc de phong anh khong tran ra ngoai giay
        this.kb.forEach((im, i) => {
          const w = document.createElement('div');
          Object.assign(w.style, { width: im.style.width, height: im.style.height, overflow: 'hidden', display: 'block', flex: '0 0 auto' });
          if (im.style.position === 'absolute') { ['position', 'left', 'top', 'right', 'bottom'].forEach((k) => { w.style[k] = im.style[k]; im.style[k] = ''; }); }
          im.parentNode.insertBefore(w, im); w.append(im);
          im.style.transformOrigin = (i % 2 ? '30% 40%' : '65% 55%');
        });
        this.dir = cfg.cam || 1; this.dur = cfg.dur;
        // Phu de
        const s = kit.h('<div style="position:absolute;left:60px;right:120px;top:1194px;display:flex;flex-direction:column;align-items:center"></div>');
        el.append(s); this.subsEl = s; this.pages = cfg.pages || [];
        this.lines = this.pages.map((p) => p.l.map((ln) => ln.split(' ')));
      },
      render(t, kit) {
        const { seg, eo, eob, eio } = kit;
        const st = new Map(this.nodes.map((x) => [x.n, { op: 1, tf: '' }]));
        for (const it of this.items) {
          const p = seg(t, it.t, it.t + it.d), n = it.n, s = st.get(n);
          if (it.a === 'in') { s.op *= eo(p); }
          else if (it.a === 'slide') { s.op *= eo(p); s.tf += ' translateX(' + (80 * (1 - eo(p))) + 'px)'; }
          else if (it.a === 'rise') { s.op *= eo(p); s.tf += ' translateY(' + (60 * (1 - eo(p))) + 'px)'; }
          else if (it.a === 'pop') { s.op *= eo(p); s.tf += ' scale(' + (0.6 + 0.4 * eob(p)) + ')'; }
          else if (it.a === 'stamp') { s.op *= p > 0 ? 1 : 0; s.tf += ' scale(' + (1.8 - 0.8 * eo(p)) + ')'; }
          else if (it.a === 'flip') { s.op *= p > 0 ? 1 : 0; s.tf += ' perspective(900px) rotateX(' + (90 * (1 - eo(p))) + 'deg)'; }
          else if (it.a === 'shift') { const e = eio(p); s.tf += ' translateY(' + (it.dy * e) + 'px) scale(' + (1 + (it.sc - 1) * e) + ')'; s.op *= 1 + (it.op - 1) * e; }
          else if (it.a === 'draw') { n.style.strokeDashoffset = it.len * (1 - eo(p)); }
          else if (it.a === 'hl') { n.style.backgroundSize = (100 * eo(p)) + '% 100%'; }
          else if (it.a === 'count') {
            // 30.11.2026: an so truoc moc (khong hien "−0,00"), giu dau +/− va don vi (%), giu dau cham hang nghin
            s.op *= p > 0 ? 1 : 0;
            const parts = (it.num * eo(p)).toFixed(it.dec).split('.');
            if (it.grp) parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
            n.textContent = p >= 1 ? it.txt : it.pre + parts.join(',') + it.suf;
          }
        }
        for (const [n, s] of st) { n.style.opacity = s.op; n.style.transform = this.baseOf.get(n) + s.tf; }
        // May quay + nhip day theo trang phu de + Ken Burns
        const dur = this.dur || kit.dur || 8, pr = Math.max(0, Math.min(1, t / dur));
        if (this.mid) {
          let punch = 0;
          for (const pg of this.pages) { if (pg.t > 0.3) { const x = t - pg.t; if (x >= 0 && x < 0.9) punch = Math.max(punch, (x < 0.18 ? eo(x / 0.18) : 1 - eio((x - 0.18) / 0.72))); } }
          const sc = 1 + 0.035 * eio(pr) + 0.014 * punch, dx = this.dir * 10 * (pr - 0.5), dy = -14 * pr;
          this.mid.style.transform = 'translate(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px) scale(' + sc.toFixed(4) + ')';
        }
        this.kb.forEach((im) => { im.style.transform = 'scale(' + (1 + 0.14 * pr).toFixed(4) + ')'; });
        // Phu de: trang hien tai, tu dang doc
        let pi = -1; for (let i = 0; i < this.pages.length; i++) if (t >= this.pages[i].t) pi = i;
        if (pi < 0) { this.subsEl.innerHTML = ''; return; }
        const pg = this.pages[pi], t1 = pi + 1 < this.pages.length ? this.pages[pi + 1].t : (kit.dur || 8) - 0.3;
        // 02.12.2026: co moc tung tu do tu giong that (pg.w = giay bat dau moi tu, pg.e = het tieng cua trang) thi to theo moc do;
        // het tieng thi ca trang trang (khong de tu cam treo trong quang nghi). Khong co pg.w: chia deu nhu cu.
        const words = this.lines[pi].flat();
        let k;
        if (pg.w && pg.w.length === words.length) { k = -1; for (let j = 0; j < pg.w.length; j++) if (t >= pg.w[j]) k = j; if (pg.e != null && t >= pg.e) k = words.length; }
        else k = Math.floor(words.length * seg(t, pg.t, t1 - 0.2));
        let i = 0;
        this.subsEl.innerHTML = this.lines[pi].map((ws) => '<p style="margin:0;font-size:51px;line-height:1.45;font-weight:800;text-align:center;text-shadow:0 6px 0 #021B33">' +
          ws.map((w) => { const c = i < k ? '#FFFFFF' : (i === k ? '#F58220' : '#7F97B2'); i++; return '<span style="color:' + c + '">' + kit.esc(w) + ' </span>'; }).join('') + '</p>').join('');
      },
    };
  },
});
