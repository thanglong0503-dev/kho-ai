const { seg, eo, eob, eio, lerp } = kit;
Object.assign(W, {
  // The bieu do tren giay: duong du lieu that ve dan, nhan dinh va diem cuoi. Tra ve markup va ham render.
  chartCard(kit, o) {
    const p = W.pts(o.data, 10, 40, 792, 240), pk = p[o.data.indexOf(Math.max.apply(null, o.data))], e = p[p.length - 1];
    const markup = '<div class="paper ' + o.id + '-paper" style="left:60px;top:' + o.top + 'px;width:900px"><div class="words" style="position:relative;gap:10px">' +
      '<span class="kick">' + kit.esc(o.kick) + '</span><span class="mid ' + o.id + '-num">' + kit.esc(o.value) + '</span><span class="note">' + kit.esc(o.note) + '</span>' +
      '<div style="position:relative;width:812px;height:320px;margin-top:14px"><svg class="art" viewBox="0 0 812 320">' +
      '<line x1="0" y1="' + pk.y + '" x2="812" y2="' + pk.y + '" style="stroke:var(--rule);stroke-width:2;stroke-dasharray:6 8"/>' +
      '<line x1="0" y1="280" x2="812" y2="280" style="stroke:var(--rule);stroke-width:2"/>' +
      '<path class="' + o.id + '-tail" d="' + W.path(p.slice(-o.tail)) + '" style="fill:none;stroke:var(--hi);stroke-width:26;stroke-linecap:round;stroke-linejoin:round"/>' +
      '<path class="' + o.id + '-line" d="' + W.path(p) + '" style="fill:none;stroke:var(--ink);stroke-width:6;stroke-linejoin:round;stroke-linecap:round"/>' +
      '<circle cx="' + pk.x + '" cy="' + pk.y + '" r="9" style="fill:var(--ink)"/><circle class="' + o.id + '-end" cx="' + e.x + '" cy="' + e.y + '" r="14" style="fill:var(--accent)"/></svg>' +
      '<span class="' + o.id + '-pk" style="position:absolute;left:' + Math.min(640, pk.x - 70) + 'px;top:' + (pk.y - 56) + 'px;font-size:28px;font-weight:800">' + kit.esc(o.peak) + '</span>' +
      '<span style="position:absolute;left:0;top:290px;font-size:24px;color:var(--ink2)">24.05</span><span style="position:absolute;right:0;top:290px;font-size:24px;color:var(--ink2)">' + kit.esc(o.end) + '</span></div></div></div>';
    return {
      markup,
      bind(stage) {
        const q = (s) => stage.querySelector(s);
        this.paper = q('.' + o.id + '-paper'); this.line = q('.' + o.id + '-line'); this.tailEl = q('.' + o.id + '-tail'); this.endEl = q('.' + o.id + '-end'); this.pk = q('.' + o.id + '-pk'); this.num = q('.' + o.id + '-num');
        this.len = W.len(p);
      },
      render(t) {
        const a = eob(seg(t, -0.5, 0.8), 1.4);
        this.paper.style.transform = 'translateX(' + lerp(-700, 0, a).toFixed(1) + 'px) rotate(' + lerp(-4, o.rot, a).toFixed(2) + 'deg)';
        this.num.style.opacity = eo(seg(t, 0.4, 0.9));
        const d = eio(seg(t, 0.9, 4.2));
        this.line.style.strokeDasharray = this.len + ' ' + this.len;
        this.line.style.strokeDashoffset = (this.len * (1 - d)).toFixed(1);
        this.pk.style.opacity = eo(seg(t, 2.6, 3.1));
        this.tailEl.style.opacity = eo(seg(t, 4.2, 4.8));
        this.endEl.style.opacity = eo(seg(t, 4.0, 4.3));
        this.endEl.setAttribute('r', (14 + 3 * Math.sin(Math.max(0, t - 4.3) * 3)).toFixed(2));
      },
    };
  },
});
kit.scene('yield', {
  init(kit) {
    this.grid = W.backdrop(kit);
    this.card = W.chartCard(kit, { id: 'yield', top: 500, rot: 1, kick: 'Lợi suất trái phiếu Mỹ 10 năm', value: '4,85%', note: 'giảm từ đỉnh 5,28% (tuần 28.09)', peak: 'đỉnh 5,28%', end: '25.11', tail: 4,
      data: [4.45,4.54,4.49,4.45,4.37,4.49,4.57,4.54,4.68,4.74,4.66,4.7,4.74,4.72,4.78,4.97,5,5.18,5.28,5.24,5.1,4.99,4.93,4.86,5.15,4.91,4.85,4.85] });
    this.c = kit.h('<div class="layer yield-c">' + this.card.markup + '</div>');
    kit.stage.append(this.c);
    this.card.bind(kit.stage);
    W.chrome(kit, 'Nguồn: Yahoo Finance (tham khảo) · ^TNX · đóng cửa tuần, 24.05–25.11.2026');
    this.subs = W.subs(kit, ['Lợi suất trái phiếu Mỹ', '10 năm ở mức 4,85%'], 0.6, 6.6);
  },
  render(t) {
    this.grid.style.transform = 'translateY(' + (-140 - 6 * t).toFixed(1) + 'px)';
    W.drift(this.c, t, 2);
    this.card.render(t);
    this.subs.render(t);
  },
});
