const { seg, eo, eob, eio, lerp, TextFx } = kit;
// Ban do Natural Earth (phep chieu Natural Earth I, tam 150E) do skill dung-video/natural-earth ve; toa do pixel tu script, anh 1800x745 hien 900x372 tai (60, 700).
kit.scene('flow', {
  init(kit) {
    this.grid = W.backdrop(kit);
    const P = (x, y) => [60 + x * 0.5, 700 + y * 0.5];
    const us = P(1419, 196), from = [P(683, 330), P(684, 219), P(846, 211), P(796, 211), P(553, 295), P(735, 434)];
    const arc = (a) => 'M' + a[0] + ' ' + a[1] + ' C ' + (a[0] + 120) + ' ' + (a[1] - 190) + ', ' + (us[0] - 140) + ' ' + (us[1] - 170) + ', ' + us[0] + ' ' + (us[1] - 8);
    const c = kit.h('<div class="layer flow-c">' +
      '<div class="words" style="left:60px;top:480px;width:860px"><h2 class="head flow-head">Lãi suất USD cao hút vốn về Mỹ</h2></div>' +
      '<div class="flow-map" style="position:absolute;left:60px;top:700px;width:900px;height:373px"><img class="flow-img" alt="Bản đồ thế giới Natural Earth, Việt Nam tô cam, Mỹ tô sáng" style="position:absolute;inset:0;width:900px;height:373px"></div>' +
      '<svg class="art flow-art" viewBox="0 0 1080 1920">' +
      from.map((a, i) => '<path class="flow-arrow" d="' + arc(a) + '" style="fill:none;stroke:var(--accent);stroke-width:' + (i ? 3 : 6) + ';stroke-linecap:round;opacity:' + (i ? 0.6 : 1) + '"/>').join('') +
      from.map((a, i) => '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + (i ? 5 : 8) + '" style="fill:' + (i ? 'var(--soft)' : 'var(--accent)') + '"/>').join('') +
      '<circle class="flow-ring" cx="' + us[0] + '" cy="' + us[1] + '" r="20" style="fill:none;stroke:var(--second);stroke-width:4"/><circle cx="' + us[0] + '" cy="' + us[1] + '" r="10" style="fill:var(--second)"/></svg>' +
      '<div class="label flow-us" style="position:absolute;left:' + (us[0] - 30) + 'px;top:' + (us[1] - 110) + 'px;color:var(--second);font-size:40px;font-weight:800">Mỹ</div>' +
      '<div class="label" style="position:absolute;left:250px;top:' + (from[0][1] + 40) + 'px">Châu Á · Việt Nam</div>' +
      '<div class="label flow-note" style="position:absolute;left:60px;top:1112px;font-size:26px">mũi tên minh họa cơ chế, không phải số liệu dòng vốn</div></div>');
    kit.stage.append(c);
    c.querySelector('.flow-img').src = kit.assets.url('ne-flow.png');
    W.chrome(kit, 'MAPS tổng hợp · Bản đồ: Natural Earth');
    this.subs = W.subs(kit, ['Lãi suất USD cao khiến', 'dòng vốn có xu hướng về Mỹ'], 0.6, 6.2);
    const q = (s) => kit.stage.querySelector(s);
    this.arrows = [...kit.stage.querySelectorAll('.flow-arrow')].map((el) => ({ el, len: Math.ceil(el.getTotalLength ? el.getTotalLength() : 900) }));
    Object.assign(this, { c, head: q('.flow-head'), map: q('.flow-map'), ring: q('.flow-ring'), us: q('.flow-us') });
  },
  render(t) {
    this.grid.style.transform = 'translateY(' + (-90 - 6 * t).toFixed(1) + 'px)';
    W.drift(this.c, t, 1.5);
    TextFx.fadeFromRight(this.head, t, -0.4);
    this.map.style.opacity = eo(seg(t, -0.4, 0.6));
    this.map.style.transform = 'scale(' + lerp(1.0, 1.04, eio(seg(t, 0, 8))).toFixed(4) + ')';
    this.arrows.forEach((a, i) => {
      const s = 1 + i * 0.25, p = eio(seg(t, s, s + 2.2));
      a.el.style.strokeDasharray = p < 1 ? a.len + ' ' + a.len : '20 16';
      a.el.style.strokeDashoffset = p < 1 ? (a.len * (1 - p)).toFixed(1) : (-(t - s - 2.2) * 50).toFixed(1);
    });
    const r = (t - 3.4) % 1.6, on = t > 3.4;
    this.ring.setAttribute('r', on ? (20 + 34 * r / 1.6).toFixed(1) : 20);
    this.ring.style.opacity = on ? (1 - r / 1.6).toFixed(3) : 0;
    this.us.style.opacity = eo(seg(t, 3.2, 3.7));
    this.subs.render(t);
  },
});
