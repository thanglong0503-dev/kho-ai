const { seg, eo, eob, eio, lerp } = kit;
kit.scene('hook', {
  init(kit) {
    this.grid = W.backdrop(kit);
    const c = kit.h('<div class="layer hook-c">' +
      '<div class="paper hook-paper" style="left:60px;top:560px;width:860px"><div class="words" style="position:relative;gap:18px"><span class="kick">Tỷ giá trung tâm · sáng 27.11</span><span class="big hl hook-num">25.687</span><span class="unit">đồng / USD</span></div></div>' +
      '<div class="tag hook-tag" style="left:60px;top:1060px">Cao nhất từ trước đến nay</div></div>');
    kit.stage.append(c);
    W.chrome(kit, 'Nguồn: NHNN, qua báo Thanh Niên · sáng 27.11.2026');
    this.subs = W.subs(kit, ['Tỷ giá trung tâm sáng nay', 'lên 25.687 đồng một USD'], 0.6, 5.4);
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { c, paper: q('.hook-paper'), num: q('.hook-num'), tag: q('.hook-tag') });
  },
  render(t, kit) {
    this.grid.style.transform = 'translateY(' + (-6 * t).toFixed(1) + 'px)';
    W.drift(this.c, t, 2);
    const p = eob(seg(t, -0.6, 0.9), 1.5);
    this.paper.style.transform = 'translateX(' + lerp(760, 0, p).toFixed(1) + 'px) rotate(' + lerp(4, -2, p).toFixed(2) + 'deg)';
    kit.count(this.num, t, 0.2, 2.6, { from: 25500 });
    this.num.style.backgroundSize = (100 * eio(seg(t, 2.7, 3.5))).toFixed(1) + '% 34%';
    const g = eob(seg(t, 3.5, 4.1), 1.6);
    this.tag.style.opacity = eo(seg(t, 3.5, 3.8));
    this.tag.style.transform = 'translateY(' + lerp(40, 0, g).toFixed(1) + 'px) rotate(' + lerp(-4, 1.5, g).toFixed(2) + 'deg)';
    this.subs.render(t);
  },
});
