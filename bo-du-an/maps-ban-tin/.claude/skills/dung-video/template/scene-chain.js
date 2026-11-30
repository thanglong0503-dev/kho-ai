const { seg, eo, eob, eio, lerp, TextFx } = kit;
kit.scene('chain', {
  init(kit) {
    this.grid = W.backdrop(kit);
    const cards = [['Lãi suất Mỹ cao', 60, 640, -2], ['USD mạnh lên', 200, 820, 1.5], ['Áp lực lên tỷ giá', 300, 1000, -1]];
    const c = kit.h('<div class="layer chain-c">' +
      '<div class="words" style="left:60px;top:480px;width:860px"><h2 class="head chain-head">Từ Mỹ đến tỷ giá trong nước</h2></div>' +
      '<svg class="art" viewBox="0 0 1080 1920"><path class="chain-ar" d="M170 742 C 150 800, 180 830, 214 846" style="fill:none;stroke:var(--accent);stroke-width:8;stroke-linecap:round"/><path class="chain-ar" d="M300 922 C 280 980, 290 1004, 316 1024" style="fill:none;stroke:var(--accent);stroke-width:8;stroke-linecap:round"/></svg>' +
      cards.map((k, i) => '<div class="paper chain-card" style="left:' + k[1] + 'px;top:' + k[2] + 'px;padding:26px 36px"><span style="display:block;font-size:26px;font-weight:700;letter-spacing:3px;color:var(--ink2)">0' + (i + 1) + '</span><span style="display:block;font-size:54px;font-weight:800;letter-spacing:-1px">' + k[0] + '</span></div>').join('') + '</div>');
    kit.stage.append(c);
    W.chrome(kit, 'MAPS tổng hợp');
    this.subs = W.subs(kit, ['USD mạnh lên tạo', 'áp lực lên tỷ giá'], 0.8, 6.4);
    this.rot = cards.map((k) => k[3]);
    this.cards = [...kit.stage.querySelectorAll('.chain-card')];
    this.ars = [...kit.stage.querySelectorAll('.chain-ar')].map((el) => ({ el, len: Math.ceil(el.getTotalLength ? el.getTotalLength() : 160) }));
    Object.assign(this, { c, head: kit.stage.querySelector('.chain-head') });
  },
  render(t) {
    this.grid.style.transform = 'translateY(' + (-240 - 6 * t).toFixed(1) + 'px)';
    W.drift(this.c, t, 2);
    TextFx.fadeFromRight(this.head, t, -0.4);
    this.cards.forEach((el, i) => {
      const a = eob(seg(t, 0.7 + i * 1.5, 1.4 + i * 1.5), 1.7);
      el.style.opacity = eo(seg(t, 0.7 + i * 1.5, 0.95 + i * 1.5));
      el.style.transform = 'translateY(' + lerp(-120, 0, a).toFixed(1) + 'px) rotate(' + lerp(this.rot[i] * 4, this.rot[i], a).toFixed(2) + 'deg)';
    });
    this.ars.forEach((a, i) => {
      const d = eio(seg(t, 1.6 + i * 1.5, 2.2 + i * 1.5));
      a.el.style.strokeDasharray = a.len + ' ' + a.len;
      a.el.style.strokeDashoffset = (a.len * (1 - d)).toFixed(1);
    });
    this.subs.render(t);
  },
});
