// ===== ENGINE V2 · BO SINH BO CUC (27.11.2026) =====
// Chi design token (W.T, tu tokens.json) la giong nhau giua cac video. Moi khung duoc SINH tu noi dung:
// engine tu suy loai khung tu du lieu, roi chon to hop tren cac truc (bo cuc, be mat, can le, diem neo, huong vao, hau canh)
// bang hat giong = ngay + id + noi dung; tranh lap voi canh lien truoc va voi cac ngay truoc (B.avoid).
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MONO = 'var(--mono, ui-monospace, monospace)', SERIF = 'var(--serif, Georgia, serif)';
  const TK = () => W.T || {}, C = (k, d) => ((TK().color || {})[k]) || d;
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rngOf = (s) => { let a = hash(s) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];

  // Cac truc bien doi cho tung loai khung (chi doi cach trinh bay, khong doi token).
  const AXES = {
    star: { layout: ['card', 'giant'], surface: ['paper'], align: ['left', 'center'], anchor: ['golden'], enter: ['left', 'right', 'up'], motif: ['none', 'ghost'] },
    quote: { layout: ['paper', 'bare'], align: ['left', 'center'], anchor: ['golden'], enter: ['up', 'left', 'right'], motif: ['none', 'ghost'] },
    map: { layout: ['map'], align: ['left'], anchor: ['golden'], enter: ['up', 'scale'], motif: ['none'] },
    chain: { layout: ['stairs', 'timeline', 'numbered'], align: ['left'], anchor: ['golden'], enter: ['up', 'left'], motif: ['none'] },
    tickers: { layout: ['grid', 'list', 'pills'], align: ['left', 'center'], anchor: ['golden'], enter: ['up', 'left', 'scale'], motif: ['none', 'ghost'] },
    calendar: { layout: ['paper', 'bigdate'], align: ['left'], anchor: ['golden'], enter: ['up', 'left'], motif: ['none'] },
    watch: { layout: ['tiles', 'table', 'grid2'], align: ['left'], anchor: ['golden'], enter: ['left', 'up', 'right'], motif: ['none'] },
    footage: { layout: ['framed', 'bleed'], align: ['left'], anchor: ['golden'], enter: ['up', 'scale'], motif: ['none'] },
  };

  Object.assign(W, {
    kindOf(b) {
      if (b.footage) return 'footage';
      if (b.star) return 'star'; if (b.quote) return 'quote'; if (b.map) return 'map';
      if (b.rows) return 'calendar'; if (b.tiles) return 'watch'; if (b.tickers) return 'tickers'; if (b.items) return 'chain';
      return 'star';
    },
    okVariant(b, v) {
      if (v.kind === 'tickers' && v.layout === 'list' && b.tickers.length > (b.head ? 5 : 7)) return false;
      if (v.kind === 'watch' && v.layout === 'grid2' && (b.tiles.length < 2 || b.tiles.length > 4)) return false;
      if (v.kind === 'star' && v.layout === 'giant' && b.star.value.length > 8) return false;
      if (v.kind === 'star' && !b.head && v.anchor === 'upper') return false; // khong tieu de thi so ngoi sao khong dinh sat chrome
      if (v.kind === 'calendar' && v.layout === 'bigdate' && !/\d/.test(b.rows[0].date)) return false;
      if (v.kind === 'quote' && v.layout === 'bare' && b.quote.text.length > 110) return false;
      return true;
    },
    // Ke hoach bo cuc cho ca phim: thuan ham cua B (cung du lieu + ngay -> cung ket qua).
    plan(B) {
      const key = B.date + '#' + JSON.stringify(B.beats).length;
      if (W._pk === key) return W._plan;
      const avoid = new Set(B.avoid || []), out = {}, used = {}; let prev = null;
      B.beats.forEach((b) => {
        if (b.id === 'outro') return;
        const kind = W.kindOf(b), ax = AXES[kind], r = rngOf(B.date + '|' + b.id + '|' + JSON.stringify(b));
        let best = null, bs = 1e9;
        for (let i = 0; i < 60; i++) {
          const v = { kind }; Object.keys(ax).forEach((k) => { v[k] = pick(r, ax[k]); });
          if (v.layout !== 'card') v.surface = 'none';
          if (!W.okVariant(b, v)) continue;
          v.sig = kind + ':' + v.layout + '-' + v.surface + '-' + v.align + '-' + v.motif;
          let s = r() * 0.5;
          if (avoid.has(v.sig)) s += 10;
          if (avoid.has(kind + ':' + v.layout)) s += 3;
          if (used[kind + v.layout]) s += 2;
          if (prev) { if (prev.enter === v.enter) s += 2; if (prev.motif === v.motif && v.motif !== 'none') s += 2; if (prev.anchor === v.anchor) s += 1; if (prev.align === v.align) s += 0.5; }
          if (s < bs) { bs = s; best = v; }
        }
        out[b.id] = best; used[kind + best.layout] = 1; prev = best;
      });
      W._pk = key; W._plan = out; return out;
    },
    // ---- Tien ich ----
    fit(el, o) {
      const lh = o.lh || 1.15; let s = o.max;
      const lines = () => Math.round(el.offsetHeight / (s * lh));
      el.style.lineHeight = lh; el.style.fontSize = s + 'px';
      while (s > o.min && (lines() > o.lines || el.scrollWidth > el.clientWidth + 1)) { s -= 4; el.style.fontSize = s + 'px'; }
      if (lines() > o.lines || el.scrollWidth > el.clientWidth + 1) el.dataset.err = 'overflow'; else delete el.dataset.err;
      return s;
    },
    fitW(el, maxW, max, min) { let s = max; el.style.fontSize = s + 'px'; while (s > min && el.offsetWidth > maxW) { s -= 4; el.style.fontSize = s + 'px'; } if (el.offsetWidth > maxW) el.dataset.err = 'overflow'; return s; },
    parseNum(str) { const m = String(str).match(/^([−-]?)(\d{1,3}(?:\.\d{3})*|\d+)(?:,(\d+))?(.*)$/); if (!m) return null; return { sign: m[1], dec: (m[3] || '').length, rest: m[4], v: parseFloat(m[2].replace(/\./g, '') + '.' + (m[3] || '0')) }; },
    fmtNum(v, dec) { const s = v.toFixed(dec).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s.join(','); },
    countTo(el, str, p) { const n = W.parseNum(str); if (!n || p >= 1) { if (el.textContent !== str) el.textContent = str; return; } el.textContent = n.sign + W.fmtNum(n.v * (0.5 + 0.5 * p), n.dec) + n.rest; },
    // Chuyen dong vao theo huong da sinh.
    ent(kit, el, t, v, t0, rot, i) {
      const { seg, eo, eob, lerp } = kit, a = eob(seg(t, t0, t0 + 0.7), 1.5), o = eo(seg(t, t0, t0 + 0.3));
      const k = (i || 0) % 2 ? 1 : -1, r = rot ? lerp(rot * 3 * k, rot * k, a) : 0;
      const tr = v.enter === 'left' ? 'translateX(' + lerp(-520, 0, a).toFixed(1) + 'px)' : v.enter === 'right' ? 'translateX(' + lerp(520, 0, a).toFixed(1) + 'px)' : v.enter === 'scale' ? 'scale(' + lerp(0.86, 1, a).toFixed(3) + ')' : 'translateY(' + lerp(140, 0, a).toFixed(1) + 'px)';
      el.style.opacity = o; el.style.transform = tr + ' rotate(' + r.toFixed(2) + 'deg)';
    },
    // Be mat chua noi dung: giay tu lieu, bang sang tran ngang, hoac chu dat thang len nen.
    surf(inner, v, w) {
      if (v.surface === 'band') return '<div class="v2-surf" data-box style="position:relative;margin-left:-60px;width:1080px;box-sizing:border-box;padding:40px 60px;background:var(--main);color:var(--ink);box-shadow:' + ((TK().material || {}).paperShadow || '0 28px 60px rgba(0,0,0,.35)') + '">' + inner + '</div>';
      if (v.surface === 'paper') return '<div class="paper v2-surf" data-box style="position:relative;width:' + (w || 860) + 'px">' + inner + '</div>';
      return '<div class="v2-surf" data-box style="position:relative;width:' + (w || 900) + 'px">' + inner + '</div>';
    },

    // ---- Canh tong quat: kit.scene('<id>', W.beat('<id>')) ----
    beat(id) {
      return {
        async init(kit) {
          if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) {} }
          const B = kit.json('beats.json'), b = B.beats.find((x) => x.id === id);
          this.b = b; this.kind = W.kindOf(b); this.v = W.plan(B)[id]; const v = this.v;
          this.grid = W.backdrop(kit);
          const lay = kit.h('<div class="layer"></div>'); kit.stage.append(lay);
          // Hau canh sinh theo noi dung: chu so/chu mo khong lo, hoac vach cam.
          if (v.motif === 'ghost') {
            const g = b.star ? b.star.value : b.tickers ? (typeof b.tickers[0] === 'string' ? b.tickers[0] : b.tickers[0].code) : b.quote ? '“' : (b.head || '').split(' ')[0];
            this.ghost = kit.h('<div style="position:absolute;left:' + (v.align === 'center' ? 120 : 30) + 'px;top:' + (v.anchor === 'lower' ? 520 : 760) + 'px;font-size:420px;font-weight:800;letter-spacing:-18px;line-height:1;color:var(--main);opacity:.055;white-space:nowrap;pointer-events:none">' + esc(g) + '</div>');
            lay.append(this.ghost);
          } else if (v.motif === 'rule') {
            // Vach doc ben trai vung noi dung (khong dung vao dong chrome phia tren).
            this.ghost = kit.h('<div style="position:absolute;left:26px;top:470px;width:3px;height:680px;background:color-mix(in srgb, var(--main) 28%, transparent)"><div style="position:absolute;left:-4px;top:0;width:11px;height:160px;background:var(--accent)"></div></div>');
            lay.append(this.ghost);
          }
          const zone = kit.h('<div class="v2-zone" style="position:absolute;left:60px;top:450px;width:900px;height:720px;display:flex;flex-direction:column;gap:28px;--up:' + C('up', '#1FAA59') + ';--down:' + C('down', '#E5484D') + '"></div>');
          lay.append(zone); this.zone = zone;
          if (b.head) {
            this.head = kit.h('<h2 class="head v2-head" data-box data-text style="margin:0;text-align:' + v.align + '">' + esc(b.head) + '</h2>');
            zone.append(this.head); W.fit(this.head, { max: 76, min: 60, lines: 2, lh: 1.1 });
          }
          const jc = v.anchor === 'upper' ? 'flex-start' : v.anchor === 'lower' ? 'flex-end' : 'center';
          const body = kit.h('<div class="v2-body" style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:' + jc + ';align-items:' + (v.align === 'center' ? 'center' : 'flex-start') + ';position:relative"></div>');
          zone.append(body);
          this.c = W.comp[this.kind](kit, b, body, v, B);
          W.chrome(kit, b.source || '');
          const kk = kit.stage.querySelector('.chrome-kick'); if (kk) kk.textContent = 'Bản tin thị trường · ' + B.date;
          this.subs = W.subs(kit, b.subs, 0.6, Math.max(1.5, (b.dur || 8) - 1.6));
        },
        render(t, kit) {
          const { seg, eo } = kit;
          this.zone.style.transform = 'translateY(' + (-1.5 * t).toFixed(1) + 'px)';
          if (this.ghost) { this.ghost.style.transform = 'translateX(' + (-4 * t).toFixed(1) + 'px)'; this.ghost.style.opacity = this.v.motif === 'ghost' ? (0.055 * eo(seg(t, 0, 1))).toFixed(3) : eo(seg(t, 0, 0.6)).toFixed(3); }
          if (this.head) { const p = eo(seg(t, -0.4, 0.3)); this.head.style.opacity = p; this.head.style.transform = 'translateX(' + (30 * (1 - p)).toFixed(1) + 'px)'; }
          this.c.render(t, kit); this.subs.render(t);
        },
      };
    },

    // ---- Thu vien thanh phan, moi thanh phan nhieu bo cuc ----
    comp: {
      star(kit, b, body, v) {
        const { seg, eo, eio } = kit, s = b.star, stock = b.market === 'stock';
        const onPaper = v.layout === 'card', ta = v.align === 'center' ? 'center' : 'left', ai = v.align === 'center' ? 'center' : 'flex-start';
        const col = stock && s.dir === 'down' ? 'var(--down)' : stock && s.dir === 'up' ? 'var(--up)' : (onPaper ? 'var(--ink)' : 'var(--second)');
        const kick = '<span class="kick" data-text style="' + (onPaper ? '' : 'font-family:' + MONO + ';color:var(--accent);') + '">' + esc(s.kick) + '</span>';
        const fs = v.layout === 'giant' ? 260 : (s.value.length <= 7 ? 200 : s.value.length <= 9 ? 160 : 120);
        const num = '<span class="big hl v2-num" data-star data-text style="padding:0 8px;white-space:nowrap;color:' + col + '">' + esc(s.value) + '</span>';
        const unit = s.unit ? '<span class="unit v2-unit" data-text style="' + (onPaper ? '' : 'color:var(--main);') + (v.layout === 'ruled' ? 'border-top:3px solid color-mix(in srgb, var(--main) 35%, transparent);padding-top:18px;' : '') + '">' + esc(s.unit) + '</span>' : '';
        const rule = v.layout === 'ruled' ? '<span style="width:200px;height:12px;background:var(--accent)"></span>' : '';
        const inner = '<div class="words" style="position:relative;gap:18px;align-items:' + ai + ';text-align:' + ta + '">' + rule + kick + num + unit + '</div>';
        const el = kit.h(W.surf(inner, v, 860)); body.append(el);
        const n = el.querySelector('.v2-num'); W.fitW(n, (onPaper ? 860 - 88 : 900) - 10, fs, 96);
        const u = el.querySelector('.v2-unit'); if (u) W.fit(u, { max: 46, min: 34, lines: 2, lh: 1.2 });
        let tag = null;
        if (s.tag) { tag = kit.h('<div class="tag" data-box data-text style="position:relative;left:0;top:0;margin-top:36px">' + esc(s.tag) + '</div>'); body.append(tag); }
        const tilt = v.surface === 'paper' ? 1.5 : 0;
        return {
          render(t) {
            W.ent(kit, el, t, v, -0.6, tilt, 0);
            if (s.count !== false) W.countTo(n, s.value, eo(seg(t, 0.2, 2.6)));
            // Bút dạ quang chỉ trên giấy; chữ đặt thẳng lên nền thì không tô (tránh đỏ chồng cam).
            n.style.backgroundSize = onPaper ? (100 * eio(seg(t, 2.7, 3.5))).toFixed(1) + '% 34%' : '0% 34%';
            if (tag) W.ent(kit, tag, t, { enter: 'up' }, 3.5, 1.5, 1);
          },
        };
      },

      quote(kit, b, body, v) {
        const { seg, eio } = kit, q = b.quote, bare = v.layout === 'bare';
        let txt = esc(q.text); if (q.hl) txt = txt.replace(esc(q.hl), '<span class="hl v2-hl" data-star>' + esc(q.hl) + '</span>');
        const ta = v.align === 'center' ? 'center' : 'left';
        const inner = '<div class="words" style="position:relative;gap:24px;text-align:' + ta + '">' +
          '<span class="kick" data-text style="' + (bare ? 'font-family:' + MONO + ';color:var(--accent);' : '') + '">' + esc(q.outlet + ' · ' + q.date) + '</span>' +
          '<p class="v2-q" data-text style="margin:0;font-family:' + SERIF + ';font-weight:700;' + (bare ? 'color:var(--second);' : '') + '">' + txt + '</p>' +
          (q.note ? '<p class="note v2-qn" data-text style="margin:0;border-top:3px solid ' + (bare ? 'color-mix(in srgb, var(--main) 35%, transparent)' : 'var(--rule)') + ';padding-top:20px;' + (bare ? 'color:var(--main);' : '') + '">' + esc(q.note) + '</p>' : '') + '</div>';
        const el = kit.h(bare ? '<div class="v2-surf" data-box style="position:relative;width:900px">' + inner + '</div>' : '<div class="paper v2-surf" data-box style="position:relative;width:880px;background:' + C('quotePaper', '#F5F1E8') + ';padding:44px 52px">' + inner + '</div>');
        body.append(el);
        const qp = el.querySelector('.v2-q'); W.fit(qp, { max: bare ? 68 : 60, min: 44, lines: 4, lh: 1.18 });
        const qn = el.querySelector('.v2-qn'); if (qn) W.fit(qn, { max: 32, min: 26, lines: 2, lh: 1.3 });
        const hl = el.querySelector('.v2-hl');
        return {
          render(t) {
            W.ent(kit, el, t, v, -0.5, bare ? 0 : 1.2, 0);
            qp.style.clipPath = 'inset(-10px ' + (100 - 100 * eio(seg(t, 0.5, 2.6))).toFixed(1) + '% -10px -10px)';
            if (hl) hl.style.backgroundSize = (100 * eio(seg(t, 2.9, 3.7))).toFixed(1) + '% 34%';
          },
        };
      },

      map(kit, b, body, v) {
        const { seg, eo, eio, lerp } = kit, m = b.map, W2 = 900, sc = W2 / m.w, H2 = Math.round(m.h * sc);
        const P = (k) => [m.points[k][0] * sc, m.points[k][1] * sc], f1 = (x) => x.toFixed(1);
        let svg = '<svg class="art" viewBox="0 0 ' + W2 + ' ' + H2 + '" style="position:absolute;left:0;top:0;width:' + W2 + 'px;height:' + H2 + 'px;overflow:visible">';
        (m.arrows || []).forEach((a) => {
          const f = P(a.from), to = P(a.to);
          svg += '<path class="v2-ar" d="M' + f1(f[0]) + ' ' + f1(f[1]) + ' C ' + f1(f[0] + 60) + ' ' + f1(f[1] - 95) + ', ' + f1(to[0] - 70) + ' ' + f1(to[1] - 85) + ', ' + f1(to[0]) + ' ' + f1(to[1] - 4) + '" style="fill:none;stroke:var(--accent);stroke-width:5;stroke-linecap:round"/>' +
            '<circle cx="' + f1(f[0]) + '" cy="' + f1(f[1]) + '" r="7" style="fill:var(--accent)"/><circle cx="' + f1(to[0]) + '" cy="' + f1(to[1]) + '" r="9" style="fill:var(--second)"/>';
        });
        let labs = (m.labels || []).map((l) => { const p = P(l.at); return '<div class="label v2-ml" data-text data-box style="position:absolute;left:' + f1(p[0] + (l.dx || 0)) + 'px;top:' + f1(p[1] + (l.dy || 0)) + 'px;font-size:32px;font-weight:800;color:var(--second);white-space:nowrap">' + esc(l.text) + '</div>'; }).join('');
        if (m.points.HS && m.points.TS && m.islandLabels !== false) {
          const h = P('HS'), s = P('TS');
          svg += '<path d="M' + f1(h[0] + 3) + ' ' + f1(h[1] - 3) + ' L' + f1(h[0] + 44) + ' ' + f1(h[1] - 44) + '" style="stroke:var(--accent);stroke-width:2"/><path d="M' + f1(s[0] + 3) + ' ' + f1(s[1] + 3) + ' L' + f1(s[0] + 46) + ' ' + f1(s[1] + 28) + '" style="stroke:var(--accent);stroke-width:2"/>';
          const isl = (x, y, n) => '<div class="v2-isl" data-isl data-text data-box style="position:absolute;left:' + f1(x) + 'px;top:' + f1(y) + 'px;font-family:' + MONO + ';font-size:24px;font-weight:700;line-height:1.25;color:var(--accent);white-space:nowrap">QĐ. ' + n + '<br>(VIỆT NAM)</div>';
          labs += isl(h[0] + 48, h[1] - 104, 'HOÀNG SA') + isl(s[0] + 50, s[1] + 20, 'TRƯỜNG SA');
        }
        svg += '</svg>';
        const el = kit.h('<div class="v2-map" style="position:relative;width:' + W2 + 'px;height:' + H2 + 'px"><img class="v2-img" alt="Bản đồ Natural Earth" style="position:absolute;inset:0;width:' + W2 + 'px;height:' + H2 + 'px">' + svg + labs + '</div>');
        body.append(el); el.querySelector('.v2-img').src = kit.assets.url(m.img);
        let note = null; if (m.note) { note = kit.h('<div class="label" data-text style="margin-top:24px;font-size:26px;line-height:1.3">' + esc(m.note) + '</div>'); body.append(note); }
        const ars = [...el.querySelectorAll('.v2-ar')].map((p) => ({ p, len: Math.ceil(p.getTotalLength ? p.getTotalLength() : 900) }));
        const labels = [...el.querySelectorAll('.v2-ml, .v2-isl')];
        return {
          render(t) {
            el.style.opacity = eo(seg(t, -0.4, 0.6));
            el.style.transform = v.enter === 'scale' ? 'scale(' + lerp(1.12, 1, eio(seg(t, -0.4, 1.6))).toFixed(4) + ')' : 'translateY(' + lerp(60, 0, eio(seg(t, -0.4, 0.8))).toFixed(1) + 'px) scale(' + lerp(1, 1.04, eio(seg(t, 0, 8))).toFixed(4) + ')';
            ars.forEach((a) => { const p = eio(seg(t, 1, 3.2)); a.p.style.strokeDasharray = a.len + ' ' + a.len; a.p.style.strokeDashoffset = (a.len * (1 - p)).toFixed(1); });
            labels.forEach((l) => { l.style.opacity = eo(seg(t, 0.6, 1.2)); });
            if (note) note.style.opacity = eo(seg(t, 1.2, 1.7));
          },
        };
      },

      chain(kit, b, body, v) {
        const { seg, eio } = kit, n = b.items.length, gap = n > 3 ? 1.1 : 1.5;
        const items = []; let svg = null;
        if (v.layout === 'stairs') {
          const step = n > 1 ? Math.min(140, 280 / (n - 1)) : 0; body.style.gap = '34px';
          b.items.forEach((it, i) => {
            const ml = Math.round(i * step);
            const c = kit.h('<div class="paper" data-box style="position:relative;align-self:flex-start;margin-left:' + ml + 'px;max-width:' + (900 - ml) + 'px;padding:22px 34px;box-sizing:border-box"><span data-text style="display:block;font-size:26px;font-weight:700;letter-spacing:3px;color:var(--ink2)">' + esc(it.label || ('0' + (i + 1))) + '</span><span class="v2-ct" data-text ' + (it.star ? 'data-star ' : '') + 'style="display:block;font-weight:800;letter-spacing:-1px">' + esc(it.text) + '</span></div>');
            body.append(c); items.push(c);
          });
        } else {
          body.style.gap = v.layout === 'timeline' ? '40px' : '30px';
          b.items.forEach((it, i) => {
            const lead = v.layout === 'timeline'
              ? '<span style="flex:none;position:relative;width:46px;height:46px;margin-top:6px;border-radius:50%;border:4px solid var(--accent);background:var(--ground);box-sizing:border-box"></span>'
              : '<span style="flex:none;width:150px;font-size:120px;font-weight:800;letter-spacing:-6px;line-height:.9;color:color-mix(in srgb, var(--main) 38%, transparent)">' + String(i + 1).padStart(2, '0') + '</span>';
            const c = kit.h('<div data-box style="position:relative;width:900px;display:flex;gap:28px;align-items:flex-start">' + lead +
              '<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px"><span data-text style="font-family:' + MONO + ';font-size:28px;font-weight:700;letter-spacing:3px;color:var(--accent)">' + esc(it.label || '') + '</span><span class="v2-ct" data-text ' + (it.star ? 'data-star ' : '') + 'style="font-weight:800;letter-spacing:-1px;color:var(--second)">' + esc(it.text) + '</span></span></div>');
            body.append(c); items.push(c);
          });
        }
        items.forEach((c) => { const ct = c.querySelector('.v2-ct'); W.fit(ct, { max: 54, min: 44, lines: 1, lh: 1.12 }); if (ct.dataset.err) W.fit(ct, { max: 44, min: 40, lines: 2, lh: 1.12 }); });
        // Duong noi: bac thang = mui ten giua the; dong thoi gian = truc doc qua cac cham.
        let d = '';
        if (v.layout === 'stairs') for (let i = 0; i < n - 1; i++) { const a = items[i], z = items[i + 1], x0 = a.offsetLeft + 50, y0 = a.offsetTop + a.offsetHeight, x1 = z.offsetLeft + 40, y1 = z.offsetTop; d += '<path class="v2-car" d="M' + x0 + ' ' + (y0 + 4) + ' C ' + x0 + ' ' + (y0 + 30) + ', ' + (x1 - 20) + ' ' + (y1 - 26) + ', ' + x1 + ' ' + (y1 - 4) + '" style="fill:none;stroke:var(--accent);stroke-width:7;stroke-linecap:round"/>'; }
        if (v.layout === 'timeline' && n > 1) { const a = items[0], z = items[n - 1]; d = '<path class="v2-car" d="M23 ' + (a.offsetTop + 52) + ' L23 ' + (z.offsetTop + 6) + '" style="fill:none;stroke:color-mix(in srgb, var(--main) 45%, transparent);stroke-width:4"/>'; }
        if (d) { svg = kit.h('<svg class="art" style="position:absolute;left:0;top:0;width:900px;height:' + body.offsetHeight + 'px;overflow:visible;pointer-events:none">' + d + '</svg>'); body.prepend(svg); }
        const ars = svg ? [...svg.querySelectorAll('.v2-car')].map((p) => ({ p, len: Math.ceil(p.getTotalLength ? p.getTotalLength() : 160) })) : [];
        return {
          render(t) {
            items.forEach((el, i) => W.ent(kit, el, t, v, 0.7 + i * gap, v.layout === 'stairs' ? 1.5 : 0, i));
            ars.forEach((a, i) => { const p = v.layout === 'timeline' ? eio(seg(t, 0.8, 0.8 + n * gap)) : eio(seg(t, 1.6 + i * gap, 2.2 + i * gap)); a.p.style.strokeDasharray = a.len + ' ' + a.len; a.p.style.strokeDashoffset = (a.len * (1 - p)).toFixed(1); });
          },
        };
      },

      tickers(kit, b, body, v) {
        const { seg, eo } = kit, n = b.tickers.length;
        const norm = b.tickers.map((tk) => { const o = typeof tk === 'object' && tk !== null; return { code: o ? tk.code : String(tk), sub: o && typeof tk.sub === 'string' ? tk.sub : '', dir: o ? tk.dir : '' }; });
        const dc = (k) => (b.market === 'stock' && k.dir === 'down' ? 'var(--down)' : b.market === 'stock' && k.dir === 'up' ? 'var(--up)' : null);
        let wrap, cells;
        if (v.layout === 'grid') {
          const cols = n <= 3 ? n : n === 4 ? 2 : 3, w = Math.floor((900 - (cols - 1) * 30) / cols);
          wrap = kit.h('<div style="display:grid;grid-template-columns:repeat(' + cols + ',' + w + 'px);gap:30px"></div>');
          cells = norm.map((k) => kit.h('<div class="paper" data-box style="position:relative;padding:28px 0;text-align:center;box-sizing:border-box"><span class="v2-code" data-text style="display:inline-block;font-weight:800;letter-spacing:-1px;line-height:1;white-space:nowrap;font-size:72px">' + esc(k.code) + '</span>' + (k.sub ? '<span data-text style="display:block;margin-top:8px;font-size:32px;font-weight:700;color:' + (dc(k) || 'var(--ink2)') + '">' + esc(k.sub) + '</span>' : '') + '</div>'));
        } else if (v.layout === 'list') {
          wrap = kit.h('<div style="width:900px;display:flex;flex-direction:column"></div>');
          cells = norm.map((k, i) => kit.h('<div data-box style="position:relative;display:flex;justify-content:space-between;align-items:baseline;padding:16px 0;border-top:3px solid color-mix(in srgb, var(--main) ' + (i ? 22 : 60) + '%, transparent)"><span class="v2-code" data-text style="font-size:64px;font-weight:800;letter-spacing:-1px;color:var(--second)">' + esc(k.code) + '</span>' + (k.sub ? '<span data-text style="font-size:36px;font-weight:700;color:' + (dc(k) || 'var(--main)') + '">' + esc(k.sub) + '</span>' : '<span style="width:120px;height:10px;background:color-mix(in srgb, var(--accent) 80%, transparent)"></span>') + '</div>'));
        } else {
          wrap = kit.h('<div style="width:900px;display:flex;flex-wrap:wrap;gap:24px;justify-content:' + (v.align === 'center' ? 'center' : 'flex-start') + '"></div>');
          cells = norm.map((k) => kit.h('<div data-box style="position:relative;padding:14px 34px;border:3px solid var(--main);display:flex;gap:18px;align-items:baseline"><span class="v2-code" data-text style="font-size:64px;font-weight:800;letter-spacing:-1px;color:var(--second)">' + esc(k.code) + '</span>' + (k.sub ? '<span data-text style="font-size:32px;font-weight:700;color:' + (dc(k) || 'var(--main)') + '">' + esc(k.sub) + '</span>' : '') + '</div>'));
        }
        body.append(wrap); cells.forEach((c) => wrap.append(c));
        let note = null; if (b.note) { note = kit.h('<div class="label" data-text style="margin-top:28px;font-size:26px;line-height:1.3;text-align:' + (v.align === 'center' ? 'center' : 'left') + '">' + esc(b.note) + '</div>'); body.append(note); }
        return {
          render(t) {
            cells.forEach((el, i) => W.ent(kit, el, t, v, 0.8 + i * 0.22, v.layout === 'grid' ? 1.2 : 0, i));
            if (note) note.style.opacity = eo(seg(t, 0.8 + n * 0.22, 1.3 + n * 0.22));
          },
        };
      },

      calendar(kit, b, body, v) {
        const { seg, eo } = kit; let el, rows;
        if (v.layout === 'bigdate') {
          const r0 = b.rows[0], rest = b.rows.slice(1);
          el = kit.h('<div class="v2-surf" data-box style="position:relative;width:900px;display:flex;flex-direction:column;gap:18px">' +
            '<span style="font-family:' + MONO + ';font-size:28px;font-weight:700;letter-spacing:4px;color:var(--accent)">LỊCH SỰ KIỆN</span>' +
            '<span class="v2-bd" data-text data-star style="font-size:136px;font-weight:800;letter-spacing:-5px;line-height:1;color:var(--second);white-space:nowrap">' + esc(r0.date) + '</span>' +
            '<span class="v2-be" data-text style="font-weight:700;color:var(--main)">' + esc(r0.text) + '</span>' +
            rest.map((r) => '<div class="v2-row" style="display:flex;gap:24px;align-items:baseline;padding-top:18px;border-top:3px solid color-mix(in srgb, var(--main) 30%, transparent)"><span data-text style="flex:none;font-family:' + MONO + ';font-size:30px;font-weight:700;color:var(--accent)">' + esc(r.date) + '</span><span data-text style="font-size:34px;font-weight:700;color:var(--second);line-height:1.25">' + esc(r.text) + '</span></div>').join('') +
            (b.note ? '<p data-text style="margin:6px 0 0;font-size:28px;color:var(--main);line-height:1.3">' + esc(b.note) + '</p>' : '') + '</div>');
          body.append(el); W.fitW(el.querySelector('.v2-bd'), 900, 136, 88); W.fit(el.querySelector('.v2-be'), { max: 44, min: 34, lines: 2, lh: 1.2 });
        } else {
          el = kit.h('<div class="paper v2-surf" data-box style="position:relative;width:900px;padding:0 44px 30px;box-sizing:border-box">' +
            '<div style="margin:0 -44px 10px;padding:22px 44px;background:var(--accent);color:var(--ground);font-size:30px;font-weight:800;letter-spacing:4px;text-transform:uppercase">Lịch sự kiện</div>' +
            b.rows.map((r) => '<div class="v2-row" style="display:flex;gap:30px;align-items:baseline;padding:28px 0;border-top:3px solid var(--rule)"><span class="v2-d" data-text style="flex:none;font-size:44px;font-weight:800;white-space:nowrap">' + esc(r.date) + '</span><span class="v2-e" data-text style="flex:1;min-width:0;font-weight:700">' + esc(r.text) + '</span></div>').join('') +
            (b.note ? '<p class="note" data-text style="margin:6px 0 0;font-size:28px">' + esc(b.note) + '</p>' : '') + '</div>');
          body.append(el);
          const ds = [...el.querySelectorAll('.v2-d')], dw = Math.max(...ds.map((d) => d.offsetWidth)); ds.forEach((d) => { d.style.width = dw + 'px'; });
          el.querySelectorAll('.v2-e').forEach((e) => W.fit(e, { max: 40, min: 32, lines: 2, lh: 1.25 }));
        }
        rows = [...el.querySelectorAll('.v2-row')];
        return {
          render(t) {
            W.ent(kit, el, t, v, -0.5, v.layout === 'paper' ? 1 : 0, 0);
            rows.forEach((r, i) => { const s = eo(seg(t, 0.9 + i * 0.4, 1.5 + i * 0.4)); r.style.opacity = s; r.style.transform = 'translateX(' + (40 * (1 - s)).toFixed(1) + 'px)'; });
          },
        };
      },

      watch(kit, b, body, v) {
        const { seg, eio } = kit; let tiles;
        if (v.layout === 'grid2') {
          const g = kit.h('<div style="display:grid;grid-template-columns:repeat(2,435px);gap:30px"></div>'); body.append(g);
          tiles = b.tiles.map((k) => { const el = kit.h('<div class="paper" data-box style="position:relative;padding:26px 30px;box-sizing:border-box;display:flex;flex-direction:column;gap:10px"><span data-text style="font-size:30px;font-weight:700;color:var(--ink2);line-height:1.2">' + esc(k.label) + '</span><span class="v2-val" data-text style="font-weight:800;letter-spacing:-2px;white-space:nowrap">' + esc(k.value) + '</span></div>'); g.append(el); W.fitW(el.querySelector('.v2-val'), 375, 64, 44); return el; });
        } else {
          const table = v.layout === 'table'; body.style.gap = table ? '0px' : '28px';
          tiles = b.tiles.map((k, i) => {
            const el = kit.h('<div ' + (table ? '' : 'class="paper" ') + 'data-box style="position:relative;width:900px;box-sizing:border-box;' + (table ? 'padding:30px 0;border-top:3px solid color-mix(in srgb, var(--main) ' + (i ? 25 : 60) + '%, transparent);' : 'padding:28px 40px;') + 'display:flex;justify-content:space-between;align-items:center;gap:24px">' +
              '<span style="display:flex;align-items:center;gap:20px;min-width:0"><span style="flex:none;width:22px;height:22px;border-radius:50%;background:var(--accent)"></span><span data-text style="font-size:40px;font-weight:700;line-height:1.15;' + (table ? 'color:var(--main)' : '') + '">' + esc(k.label) + '</span></span>' +
              '<span class="v2-val" data-text style="flex:none;font-size:76px;font-weight:800;letter-spacing:-2px;white-space:nowrap;' + (table ? 'color:var(--second)' : '') + '">' + esc(k.value) + '</span></div>');
            body.append(el);
            const val = el.querySelector('.v2-val'), lab = el.querySelector('[data-text]'); let s = 76;
            const bad = () => el.scrollWidth > el.clientWidth + 1 || lab.offsetHeight > 40 * 1.15 * 2 + 4;
            while (s > 52 && bad()) { s -= 4; val.style.fontSize = s + 'px'; }
            if (bad()) val.dataset.err = 'overflow';
            return el;
          });
        }
        return {
          render(t) {
            tiles.forEach((el, i) => {
              W.ent(kit, el, t, v, 0.6 + i * 0.4, v.layout === 'table' ? 0 : 0.8, i);
              const on = seg(t, 2.6 + i * 1.6, 3.2 + i * 1.6) - seg(t, 4 + i * 1.6, 4.4 + i * 1.6);
              el.style.transform += ' scale(' + (1 + 0.035 * eio(on)).toFixed(4) + ')';
            });
          },
        };
      },

      // Footage: CHI tu nguon co ban quyen hop le. Bat buoc ghi credit + giay phep tren hinh (kiem tra chan).
      footage(kit, b, body, v) {
        const { seg, eo, lerp } = kit, f = b.footage, bleed = v.layout === 'bleed';
        const W2 = bleed ? 1080 : 900, H2 = Math.round(W2 * 9 / 16);
        const media = f.type === 'video' ? '<video class="v2-fm" muted playsinline style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video>' : '<img class="v2-fm" alt="' + esc(f.alt || 'footage') + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">';
        const el = kit.h('<div data-box style="position:relative;' + (bleed ? 'margin-left:-60px;' : '') + 'width:' + W2 + 'px;height:' + H2 + 'px;overflow:hidden;background:var(--deep)">' + media +
          '<div style="position:absolute;inset:0;background:color-mix(in srgb, var(--ground) 35%, transparent);mix-blend-mode:multiply"></div></div>');
        body.append(el);
        const m = el.querySelector('.v2-fm'); if (f.type === 'video') { const vid = kit.video ? null : null; m.src = kit.assets.url(f.src); } else m.src = kit.assets.url(f.src);
        const cr = kit.h('<div class="v2-credit" data-text data-credit style="margin-top:18px;font-family:' + MONO + ';font-size:24px;font-weight:700;color:var(--main)">' + esc('Ảnh/clip: ' + (f.credit || '') + (f.license ? ' · ' + f.license : '')) + '</div>');
        body.append(cr);
        return {
          render(t) {
            el.style.opacity = eo(seg(t, -0.4, 0.4));
            m.style.transform = 'scale(' + lerp(1.08, 1.0, seg(t, 0, b.dur || 8)).toFixed(4) + ') translateX(' + lerp(-14, 14, seg(t, 0, b.dur || 8)).toFixed(1) + 'px)';
            cr.style.opacity = eo(seg(t, 0.5, 1));
          },
        };
      },
    },

    // ---- Tu kiem tra mot canh o trang thai cuoi ----
    audit(kit, b, kind) {
      const st = kit.stage, out = [], sr = st.getBoundingClientRect(), k = 1080 / sr.width;
      const R = (el) => { const r = el.getBoundingClientRect(); return { x0: (r.left - sr.left) * k, y0: (r.top - sr.top) * k, x1: (r.right - sr.left) * k, y1: (r.bottom - sr.top) * k }; };
      const short = (s) => s.replace(/\s+/g, ' ').trim().slice(0, 40);
      const maxY = ((TK().grid || {}).safe || {}).textMaxY || 1440;
      st.querySelectorAll('[data-err]').forEach((e) => out.push(['LOI', 'Tran chu (da co toi co nho nhat): ' + short(e.textContent)]));
      st.querySelectorAll('[data-text]').forEach((e) => { if (!e.textContent.trim()) return; const r = R(e); if (r.x0 < 54 || r.x1 > 966 || r.y0 < 244 || r.y1 > maxY + 6) out.push(['LOI', 'Ngoai vung an toan: ' + short(e.textContent) + ' [' + [r.x0, r.y0, r.x1, r.y1].map(Math.round).join(',') + ']']); });
      const boxes = [...st.querySelectorAll('[data-box]')].map((e) => [e, R(e)]);
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const [a, ra] = boxes[i], [c, rc] = boxes[j]; if (a.contains(c) || c.contains(a)) continue;
        const ox = Math.min(ra.x1, rc.x1) - Math.max(ra.x0, rc.x0), oy = Math.min(ra.y1, rc.y1) - Math.max(ra.y0, rc.y0);
        if (ox > 12 && oy > 12) out.push(['LOI', 'Chong chu: "' + short(a.textContent) + '" / "' + short(c.textContent) + '"']);
      }
      const stars = st.querySelectorAll('[data-star]').length;
      if ((kind === 'star' || kind === 'quote') && stars !== 1) out.push(['LOI', 'Can dung 1 so ngoi sao, dang co ' + stars]);
      if (stars > 1) out.push(['LOI', 'Nhieu hon 1 so ngoi sao: ' + stars]);
      (b.subs || []).forEach((l) => { if (l.replace(/\|/g, '').trim().length > 24) out.push(['LOI', 'Phu de qua 24 ky tu: ' + l]); });
      const txt = st.innerText || st.textContent;
      if (/\b\d{1,2}\/\d{1,2}\b/.test(txt)) out.push(['LOI', 'Ngay dung dau / (phai dung dau cham)']);
      const junk = txt.match(/native code|\bundefined\b|\bNaN\b|\[object/); if (junk) out.push(['LOI', 'Chu rac tren hinh: ' + junk[0]]);
      ['hàng đầu', 'số 1', 'nên mua', 'nên bán', 'giá mục tiêu', 'bắt đáy', 'sập', 'hoảng loạn', '[Ngày]', '[NN]'].forEach((w) => { if (txt.toLowerCase().indexOf(w.toLowerCase()) >= 0) out.push(['LOI', 'Tu cam / cho giu cho: ' + w]); });
      if (kind === 'map' && b.map && b.map.vn !== false && b.map.islandLabels !== false) {
        const isl = [...st.querySelectorAll('[data-isl]')].map((e) => e.textContent);
        if (!isl.some((s) => s.indexOf('HOÀNG SA') >= 0 && s.indexOf('(VIỆT NAM)') >= 0) || !isl.some((s) => s.indexOf('TRƯỜNG SA') >= 0 && s.indexOf('(VIỆT NAM)') >= 0)) out.push(['LOI', 'Thieu nhan QD. Hoang Sa / Truong Sa (Viet Nam)']);
      }
      if (kind === 'footage') { const f = b.footage || {}; if (!f.credit || !f.license) out.push(['LOI', 'Footage thieu credit hoac giay phep (bat buoc)']); if (/^(bao|bai bao|screenshot)/i.test(f.license || '')) out.push(['LOI', 'Footage khong co giay phep hop le']); }
      if (kind === 'watch') { const src = st.querySelector('.src'); if (!src || src.textContent.indexOf('không phải khuyến nghị đầu tư') < 0) out.push(['LOI', 'Canh theo doi thieu dong tuan thu']); }
      if (b.market !== 'stock' && st.innerHTML.indexOf('var(--down)') >= 0) out.push(['CANH BAO', 'Mau do/xanh chi dung cho co phieu']);
      return out;
    },
  });
})();
