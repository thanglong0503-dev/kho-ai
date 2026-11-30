const { seg, eo, eob, eio, lerp, TextFx } = kit;
kit.scene('impact', {
  init(kit) {
    this.grid = W.backdrop(kit);
    const r = kit.rng(11);
    let stacks = '';
    for (let col = 0; col < 6; col++) {
      const h = 2 + Math.floor(r() * 3);
      for (let row = 0; row < h; row++) {
        const m = Math.round(30 + r() * 45);
        stacks += '<rect x="' + (90 + col * 92) + '" y="' + (1030 - row * 44) + '" width="88" height="40" style="fill:color-mix(in srgb, var(--main) ' + m + '%, var(--ground))"/><path d="M' + (100 + col * 92) + ' ' + (1036 - row * 44) + 'v28m14 -28v28m14 -28v28m14 -28v28m14 -28v28" style="stroke:color-mix(in srgb, var(--ground) 30%, transparent);stroke-width:3"/>';
      }
    }
    const c = kit.h('<div class="layer impact-c">' +
      '<div class="words" style="left:60px;top:480px;width:860px"><h2 class="head impact-head" style="font-size:68px">Doanh nghiệp nhập khẩu và vay ngoại tệ cảm nhận trước</h2></div>' +
      '<svg class="art impact-art" viewBox="0 0 1080 1920"><g class="impact-port">' +
      '<rect x="40" y="1074" width="1000" height="20" style="fill:color-mix(in srgb, var(--main) 40%, var(--ground))"/>' + stacks +
      '<rect x="40" y="1094" width="1000" height="70" style="fill:var(--deep)"/>' +
      '<path d="M700 1094 L720 1150 H980 L1000 1094 Z" style="fill:color-mix(in srgb, var(--main) 55%, var(--ground))"/>' +
      '<rect x="740" y="1050" width="88" height="40" style="fill:color-mix(in srgb, var(--main) 45%, var(--ground))"/><rect x="832" y="1050" width="88" height="40" style="fill:color-mix(in srgb, var(--main) 60%, var(--ground))"/>' +
      '<g style="fill:var(--soft)"><rect x="640" y="800" width="14" height="274"/><rect x="930" y="800" width="14" height="274"/><rect x="600" y="786" width="420" height="18"/><path d="M654 820 L930 1000 M654 1000 L930 820" style="stroke:var(--soft);stroke-width:5"/></g>' +
      '<g class="impact-trolley"><rect x="-30" y="-8" width="60" height="22" style="fill:var(--second)"/><line class="impact-rope" x1="0" y1="14" x2="0" y2="120" style="stroke:var(--second);stroke-width:4"/><g class="impact-box"><rect x="-44" y="0" width="88" height="40" style="fill:var(--accent)"/><path d="M-34 6v28m14 -28v28m14 -28v28m14 -28v28m14 -28v28m14 -28v28" style="stroke:color-mix(in srgb, var(--ground) 35%, transparent);stroke-width:3"/></g></g></g></svg>' +
      '<div class="label" style="position:absolute;left:60px;top:700px;font-size:26px">minh họa · bản dựng thật dùng footage cảng có bản quyền</div></div>');
    kit.stage.append(c);
    W.chrome(kit, 'MAPS tổng hợp');
    this.subs = W.subs(kit, ['Doanh nghiệp nhập khẩu', 'thường chịu tác động trước'], 0.6, 6);
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { c, head: q('.impact-head'), port: q('.impact-port'), tr: q('.impact-trolley'), rope: q('.impact-rope'), box: q('.impact-box') });
  },
  render(t) {
    this.grid.style.transform = 'translateY(' + (-294 - 6 * t).toFixed(1) + 'px)';
    W.drift(this.c, t, 1.5);
    TextFx.fadeFromRight(this.head, t, -0.4);
    this.port.setAttribute('transform', 'translate(' + lerp(30, -30, eio(seg(t, 0, 8))).toFixed(1) + ' 0)');
    const move = eio(seg(t, 1.2, 4.2)), drop = eio(seg(t, 4.4, 6.2));
    const x = lerp(880, 720, move);
    const len = move < 1 ? 230 - 140 * eio(seg(t, 1.2, 2)) : 90 + 130 * drop;
    this.tr.setAttribute('transform', 'translate(' + x.toFixed(1) + ' 800)');
    this.rope.setAttribute('y2', (14 + len).toFixed(1));
    this.box.setAttribute('transform', 'translate(0 ' + (14 + len).toFixed(1) + ') rotate(' + (2 * Math.sin(t * 2.4) * (1 - drop)).toFixed(2) + ')');
    this.subs.render(t);
  },
});
