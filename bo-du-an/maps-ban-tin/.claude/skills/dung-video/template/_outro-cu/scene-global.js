const { seg, eo, eob, eio, lerp } = kit;
// Outro phan 1: Tap doan toan cau tren ban do Natural Earth. Anh 1800x745 hien 900x373 tai (60, 540). Viet Nam o pixel (683,330) -> (401.5, 705).
kit.scene('global', {
  init(kit) {
    this.grid = W.backdrop(kit);
    const st = [['67', 'văn phòng'], ['21', 'quốc gia'], ['1997', 'năm thành lập']];
    const c = kit.h('<div class="layer glob-c">' +
      '<div class="words" style="left:60px;top:466px;width:900px"><span class="label glob-kick" style="letter-spacing:4px;color:var(--accent);font-size:28px">TẬP ĐOÀN TÀI CHÍNH MIRAE ASSET</span></div>' +
      '<div class="glob-map" style="position:absolute;left:60px;top:540px;width:900px;height:373px;transform-origin:341.5px 165px"><img class="glob-img" alt="Bản đồ thế giới Natural Earth, Việt Nam tô cam" style="position:absolute;inset:0;width:900px;height:373px">' +
      '<svg class="art" viewBox="0 0 900 373" style="overflow:visible"><circle class="glob-ring" cx="341.5" cy="165" r="14" style="fill:none;stroke:var(--accent);stroke-width:4"/><circle class="glob-ring" cx="341.5" cy="165" r="14" style="fill:none;stroke:var(--accent);stroke-width:3"/></svg></div>' +
      '<div class="paper glob-hero" style="left:150px;top:800px;width:720px;padding:26px 40px;text-align:center"><span style="display:block;font-size:104px;font-weight:800;letter-spacing:-3px;line-height:1">976,4 tỷ USD</span><span class="note" style="display:block;margin-top:8px">tài sản đang quản lý · Q2/2026</span></div>' +
      '<div class="glob-row" style="position:absolute;left:60px;top:1026px;width:900px;display:grid;grid-template-columns:repeat(3, minmax(0, 1fr));gap:20px">' +
      st.map((s, i) => '<div class="glob-st" style="text-align:center;border-top:4px solid var(--accent);padding-top:12px"><span class="glob-v' + i + '" style="display:block;font-size:76px;font-weight:800;letter-spacing:-2px;line-height:1">' + s[0] + '</span><span class="label" style="display:block;margin-top:6px">' + s[1] + '</span></div>').join('') + '</div></div>');
    kit.stage.append(c);
    c.querySelector('.glob-img').src = kit.assets.url('ne-world.png');
    W.chrome(kit, 'Nguồn: masvn.com, Q2/2026 · Bản đồ: Natural Earth');
    this.subs = W.subs(kit, ['Hiện diện tại 21 quốc gia,', '67 văn phòng toàn cầu'], 1.6, 5.2);
    const q = (s) => kit.stage.querySelector(s);
    this.rings = [...kit.stage.querySelectorAll('.glob-ring')];
    this.st = [...kit.stage.querySelectorAll('.glob-st')];
    Object.assign(this, { c, map: q('.glob-map'), hero: q('.glob-hero'), row: q('.glob-row'), kick: q('.glob-kick'), v0: q('.glob-v0'), v1: q('.glob-v1') });
  },
  render(t) {
    this.grid.style.transform = 'translateY(' + (-420 - 6 * t).toFixed(1) + 'px)';
    this.kick.style.opacity = eo(seg(t, -0.3, 0.4));
    const z = eio(seg(t, 5.6, 7));
    this.map.style.opacity = eo(seg(t, -0.5, 0.6));
    this.map.style.transform = 'scale(' + (lerp(1.03, 1.0, eio(seg(t, 0, 2))) * lerp(1, 3.2, z)).toFixed(4) + ')';
    this.rings.forEach((r, i) => {
      const ph = ((t + i * 0.8) % 1.6) / 1.6;
      r.setAttribute('r', (14 + 40 * ph).toFixed(1));
      r.style.opacity = (t > 0.6 ? 1 - ph : 0).toFixed(3);
    });
    const out = 1 - eo(seg(t, 5.4, 6));
    const h = eob(seg(t, 0.8, 1.6), 1.5);
    this.hero.style.opacity = (eo(seg(t, 0.8, 1.1)) * out).toFixed(3);
    this.hero.style.transform = 'translateY(' + lerp(60, 0, h).toFixed(1) + 'px) rotate(' + lerp(3, -1, h).toFixed(2) + 'deg)';
    this.st.forEach((el, i) => {
      const s = eob(seg(t, 2.2 + i * 0.3, 2.9 + i * 0.3), 1.5);
      el.style.opacity = (eo(seg(t, 2.2 + i * 0.3, 2.5 + i * 0.3)) * out).toFixed(3);
      el.style.transform = 'translateY(' + lerp(40, 0, s).toFixed(1) + 'px)';
    });
    kit.count(this.v0, t, 2.2, 3.6);
    kit.count(this.v1, t, 2.5, 3.9);
    this.subs.render(t);
  },
});
