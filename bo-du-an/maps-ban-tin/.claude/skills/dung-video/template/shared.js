// Phong dieu hanh: nen luoi, giay tu lieu, khung chung (logo, watermark, phu de karaoke, nguon).
window.W = {
  uri(kit, name) { return 'url("data:image/svg+xml,' + encodeURIComponent(kit.module(name)) + '")'; },
  // Lop nen: mau nen, luoi va hat nhieu. Luoi dat trong mot lop rieng de canh troi nhe.
  backdrop(kit) {
    const el = kit.h('<div class="layer"><div class="ground"></div><div class="bg-grid"></div><div class="bg-grain"></div></div>');
    kit.stage.append(el);
    return el.querySelector('.bg-grid');
  },
  // Khung chung moi canh: logo (2 lop mat na de doi mau theo bang mau), watermark, nhan dau trang, dong nguon.
  chrome(kit, source) {
    const box = kit.h('<div class="layer"><div class="chrome-logo"><div class="chrome-logo-t" style="background:var(--second)"></div><div class="chrome-logo-m" style="background:var(--accent)"></div></div><div class="chrome-wm">Trung Tâm Kinh Doanh Số</div><div class="chrome-kick">Bản tin thị trường · 27.11.2026 · bản dựng thử</div><div class="src">' + kit.esc(source) + '</div></div>');
    kit.stage.append(box);
    const t = box.querySelector('.chrome-logo-t'), m = box.querySelector('.chrome-logo-m');
    const ut = W.uri(kit, 'logo-text.txt'), um = W.uri(kit, 'logo-mark.txt');
    t.style.webkitMaskImage = ut; t.style.maskImage = ut;
    m.style.webkitMaskImage = um; m.style.maskImage = um;
    return { src: box.querySelector('.src') };
  },
  // Phu de karaoke kieu MOODBOARD DA DUYET (anh chot 27.11.2026, bo K06): hien tron 2 dong kich ban,
  // Inter 800 51 px, can giua tu y 1200; tu da doc trang, tu dang doc cam, tu chua doc xanh xam.
  // lines: 2 dong (<= 24 ky tu/dong); dau '|' cua K06 cu duoc bo qua. a..b la khoang doc, chia deu cho tung tu
  // (co giong that Vbee: moc trang neo vao quang lang mp3, xem dung-phim-storyboard.ps1).
  subs(kit, lines, a, b) {
    const box = kit.h('<div class="subs">' + lines.map((l) => '<p class="subs-line">' + l.replace(/\|/g, ' ').split(/\s+/).filter(Boolean).map((w) => '<span>' + kit.esc(w) + '</span>').join(' ') + '</p>').join('') + '</div>');
    kit.stage.append(box);
    const words = [].slice.call(box.querySelectorAll('span'));
    const n = words.length, step = (b - a) / n, at = words.map((_, i) => a + i * step);
    return {
      render(t) {
        box.style.opacity = kit.eo(kit.seg(t, 0.15, 0.5));
        let k = -1;
        for (let i = 0; i < n; i++) if (t >= at[i]) k = i;
        const done = t >= b;
        words.forEach((s, i) => { s.style.color = i < k || (done && i === k) ? 'var(--second)' : (i === k ? 'var(--accent)' : 'var(--sub-dim)'); });
      },
    };
  },
  // K06 cu (khong con dung, giu de tham khao): moi lan mot cum toi da 3 tu, chu 84 px.
  subsK06(kit, lines, a, b) {
    // Cum khong bao gio vat qua 2 dong kich ban. Muon tu chon cho ngat thi viet '|' trong dong,
    // vi du 'Tỷ giá | trung tâm sáng nay' (moi doan giua hai dau | la mot cum).
    // Khong co '|' thi: it cum nhat co the (moi cum <= 3 tu va <= CHUNK_MAX ky tu); trong cac cach chia
    // do, uu tien KHONG co tu dung le, roi uu tien don chu ve cum dau
    // (vd 'Vốn điều lệ | hiện nay', 'gấp gần | 22 lần', 'Mirae Asset | toàn cầu').
    const CHUNK_MAX = 16;
    const part = (ws) => {
      const len = (g) => g.join(' ').length, ok = (g) => g.length === 1 || (g.length <= 3 && len(g) <= CHUNK_MAX);
      const better = (a, b) => {
        const sa = a.filter((g) => g.length === 1).length, sb = b.filter((g) => g.length === 1).length;
        if (sa !== sb) return sa < sb;
        for (let i = 0; i < a.length; i++) if (a[i].length !== b[i].length) return a[i].length > b[i].length;
        return false;
      };
      for (let k = 1; k <= ws.length; k++) {
        let best = null;
        const rec = (s, left, acc) => {
          if (left === 1) { const g = ws.slice(s); if (!ok(g)) return; const all = acc.concat([g]); if (!best || better(all, best)) best = all; return; }
          for (let e = s + 1; e <= ws.length - left + 1; e++) { const g = ws.slice(s, e); if (ok(g)) rec(e, left - 1, acc.concat([g])); }
        };
        rec(0, k, []);
        if (best) return best;
      }
      return ws.map((w) => [w]);
    };
    const all = [], chunks = [];
    lines.forEach((line) => {
      const marked = line.indexOf('|') >= 0;
      line.split('|').forEach((seg) => {
        const ws = seg.split(/\s+/).filter(Boolean);
        if (!ws.length) return;
        (marked ? [ws] : part(ws)).forEach((g) => chunks.push(g.map((w) => all.push(w) - 1)));
      });
    });
    const box = kit.h('<div class="subs">' + all.map((w) => '<span>' + kit.esc(w) + '</span>').join('') + '</div>');
    kit.stage.append(box);
    const words = [].slice.call(box.children);
    const chunkOf = all.map((_, i) => chunks.findIndex((c) => c.indexOf(i) >= 0));
    const n = all.length, step = (b - a) / n;
    const at = all.map((_, i) => a + i * step);
    return {
      render(t) {
        box.style.opacity = kit.eo(kit.seg(t, 0.15, 0.5));
        let k = -1;
        for (let i = 0; i < n; i++) if (t >= at[i]) k = i;
        const done = t >= b, ch = chunkOf[Math.max(0, k)];
        const p = k < 0 || done ? 1 : kit.clamp01((t - at[k]) / step);
        words.forEach((s, i) => {
          s.style.display = chunkOf[i] === ch ? '' : 'none';
          const cur = i === k && !done;
          s.style.color = cur ? 'var(--accent)' : (i <= k ? 'var(--second)' : 'var(--dim)');
          s.style.transform = cur ? 'scale(' + (1 + 0.15 * (1 - p)).toFixed(3) + ')' : '';
        });
      },
    };
  },
  // Duong bieu do tu du lieu that: tra ve diem trong khung w x h.
  pts(data, x0, y0, w, h) {
    const lo = Math.min.apply(null, data), hi = Math.max.apply(null, data);
    return data.map((v, i) => ({ x: +(x0 + i * w / (data.length - 1)).toFixed(1), y: +(y0 + h * (1 - (v - lo) / (hi - lo))).toFixed(1) }));
  },
  path(p) { return p.map((q, i) => (i ? 'L' : 'M') + q.x + ' ' + q.y).join(' '); },
  len(p) { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y); return Math.ceil(s); },
  // Canh tho: lop noi dung troi rat nhe theo t.
  drift(el, t, amt) { el.style.transform = 'translateY(' + (-amt * t).toFixed(2) + 'px) scale(' + (1 + 0.004 * Math.sin(t * 2.1)).toFixed(4) + ')'; },
};
