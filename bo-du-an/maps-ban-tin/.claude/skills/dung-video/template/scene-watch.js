const { seg, eo, eob, eio, lerp, TextFx } = kit;
kit.scene('watch', {
  init(kit) {
    this.grid = W.backdrop(kit);
    const tiles = [['Chỉ số DXY', '103,69'], ['Lợi suất UST 10 năm', '4,85%'], ['Tỷ giá trung tâm', '25.687']];
    const c = kit.h('<div class="layer watch-c">' +
      '<div class="words" style="left:60px;top:480px;width:860px"><h2 class="head watch-head">3 chỉ báo cần theo dõi</h2></div>' +
      tiles.map((k, i) => '<div class="paper watch-tile" style="left:60px;top:' + (640 + i * 168) + 'px;width:900px;padding:30px 40px;display:flex;justify-content:space-between;align-items:center;gap:24px">' +
        '<span style="display:flex;align-items:center;gap:20px"><span class="watch-dot" style="width:22px;height:22px;border-radius:50%;background:var(--accent)"></span><span style="font-size:40px;font-weight:700">' + k[0] + '</span></span>' +
        '<span style="font-size:76px;font-weight:800;letter-spacing:-2px">' + k[1] + '</span></div>').join('') + '</div>');
    kit.stage.append(c);
    W.chrome(kit, 'Thông tin tham khảo, không phải khuyến nghị đầu tư');
    this.subs = W.subs(kit, ['Ba chỉ báo cần theo dõi', 'trong những ngày tới'], 0.6, 6);
    this.tiles = [...kit.stage.querySelectorAll('.watch-tile')];
    this.dots = [...kit.stage.querySelectorAll('.watch-dot')];
    Object.assign(this, { c, head: kit.stage.querySelector('.watch-head') });
  },
  render(t) {
    this.grid.style.transform = 'translateY(' + (-390 - 6 * t).toFixed(1) + 'px)';
    W.drift(this.c, t, 1.5);
    TextFx.fadeFromRight(this.head, t, -0.4);
    this.tiles.forEach((el, i) => {
      const a = eob(seg(t, 0.6 + i * 0.4, 1.3 + i * 0.4), 1.5);
      el.style.opacity = eo(seg(t, 0.6 + i * 0.4, 0.9 + i * 0.4));
      const on = seg(t, 2.6 + i * 1.6, 3.2 + i * 1.6) - seg(t, 4 + i * 1.6, 4.4 + i * 1.6);
      el.style.transform = 'translateX(' + lerp(-500, 0, a).toFixed(1) + 'px) rotate(' + (i % 2 ? 0.8 : -0.8) + 'deg) scale(' + (1 + 0.035 * eio(on)).toFixed(4) + ')';
      this.dots[i].style.transform = 'scale(' + (1 + 0.5 * eio(on)).toFixed(3) + ')';
    });
    this.subs.render(t);
  },
});
