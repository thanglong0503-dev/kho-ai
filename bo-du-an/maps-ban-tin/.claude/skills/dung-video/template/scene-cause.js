const { seg, eo, eob, eio, lerp } = kit;
Object.assign(W, {
  // Dieu hau gap giay, nhin nghieng khi luon, ve bang cac mat phang; mot nhan 'minh hoa' di kem.
  hawk(cls) {
    return '<g class="' + cls + '"><polygon points="0,60 150,36 120,96" style="fill:color-mix(in srgb, var(--main) 88%, var(--ground))"/>' +
      '<polygon points="150,36 300,-10 196,92" style="fill:var(--main)"/><polygon points="120,96 150,36 196,92" style="fill:color-mix(in srgb, var(--main) 70%, var(--ground))"/>' +
      '<polygon points="196,92 246,108 180,124" style="fill:var(--accent)"/><polygon points="120,96 180,124 142,170" style="fill:color-mix(in srgb, var(--main) 55%, var(--ground))"/>' +
      '<polygon points="0,60 -30,54 8,74" style="fill:color-mix(in srgb, var(--main) 60%, var(--ground))"/></g>';
  },
});
kit.scene('cause', {
  init(kit) {
    this.grid = W.backdrop(kit);
    const c = kit.h('<div class="layer cause-c">' +
      '<div class="paper cause-paper" style="left:60px;top:690px;width:880px;padding:44px 52px"><div class="words" style="position:relative;gap:24px">' +
      '<span class="kick">Financial Times · 26.11.2026</span>' +
      '<p class="cause-head" style="font-family:var(--serif, Georgia, serif);font-size:60px;line-height:1.16;font-weight:700">Hawkish Fed poised to <span class="hl cause-hl">raise rates</span> despite stock market turmoil</p>' +
      '<p class="note" style="border-top:3px solid var(--rule);padding-top:20px">Fed nghiêng về tăng lãi suất dù chứng khoán biến động</p></div></div>' +
      '<svg class="art cause-art" viewBox="0 0 1080 1920"><g class="cause-fly">' + W.hawk('cause-hawk') + '</g></svg>' +
      '<div class="label cause-lab" style="position:absolute;left:640px;top:610px">minh họa</div></div>');
    kit.stage.append(c);
    W.chrome(kit, 'Nguồn: Financial Times · 26.11.2026 · tiêu đề trích dẫn, dựng lại bằng chữ');
    this.subs = W.subs(kit, ['Theo Financial Times,', 'Fed nghiêng về tăng lãi suất'], 0.6, 6.2);
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { c, paper: q('.cause-paper'), head: q('.cause-head'), hl: q('.cause-hl'), fly: q('.cause-fly'), lab: q('.cause-lab') });
  },
  render(t) {
    this.grid.style.transform = 'translateY(' + (-42 - 6 * t).toFixed(1) + 'px)';
    W.drift(this.c, t, 2);
    const p = eob(seg(t, -0.5, 0.8), 1.4);
    this.paper.style.transform = 'translateY(' + lerp(260, 0, p).toFixed(1) + 'px) rotate(' + lerp(-3, 1.5, p).toFixed(2) + 'deg)';
    const r = eio(seg(t, 0.5, 2.6));
    this.head.style.clipPath = 'inset(-10px ' + (100 - 100 * r).toFixed(1) + '% -10px -10px)';
    this.hl.style.backgroundSize = (100 * eio(seg(t, 2.9, 3.7))).toFixed(1) + '% 34%';
    const f = seg(t, 2.2, 7.6);
    const x = lerp(1180, 520, eio(f)), y = 470 + 18 * Math.sin(f * 3.2);
    this.fly.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (-6 + 4 * Math.sin(t * 1.6)).toFixed(2) + ') scale(-0.75 0.75)');
    this.lab.style.opacity = eo(seg(t, 3.2, 3.8)) * 0.9;
    this.lab.style.transform = 'translateX(' + (x - 760).toFixed(1) + 'px)';
    this.subs.render(t);
  },
});
