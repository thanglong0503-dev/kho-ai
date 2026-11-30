const { seg, eo, eob, eio, lerp } = kit;
// Outro phan 2: Chung khoan Mirae Asset Viet Nam. Ban do VN Natural Earth 50m (1000x1150) hien 520x598 tai (20, 520), co quan dao Hoang Sa, Truong Sa.
kit.scene('end', {
  init(kit) {
    this.grid = W.backdrop(kit);
    const P = (x, y) => [Math.round(20 + x * 0.52), Math.round(520 + y * 0.52)];
    const cities = [P(318, 190), P(365, 202), P(454, 531), P(365, 891), P(387, 921), P(311, 943), P(362, 878)];
    const isl = [P(651, 507), P(715, 480), P(692, 541), P(746, 883), P(840, 986), P(887, 904), P(700, 1034)];
    const cards = [['2007', 'thành lập tại TP.HCM'], ['6.590,5 tỷ', 'đồng vốn điều lệ, gấp gần 22 lần năm 2007'], ['100%', 'vốn nước ngoài, một trong những CTCK đầu tiên tại Việt Nam (2015)'], ['10', 'chi nhánh mở từ 2009 đến 2025']];
    const lab = (x, y, s) => '<div class="label" style="position:absolute;left:' + x + 'px;top:' + y + 'px;font-size:26px;color:var(--second)">' + s + '</div>';
    const c = kit.h('<div class="layer end-c">' +
      '<div class="words" style="left:60px;top:466px;width:900px"><span class="label" style="letter-spacing:4px;color:var(--accent);font-size:28px">CHỨNG KHOÁN MIRAE ASSET VIỆT NAM</span></div>' +
      '<div class="end-map" style="position:absolute;left:20px;top:520px;width:520px;height:598px"><img class="end-img" alt="Bản đồ Việt Nam Natural Earth tô cam, có quần đảo Hoàng Sa và Trường Sa" style="position:absolute;inset:0;width:520px;height:598px"></div>' +
      '<svg class="art end-dots" viewBox="0 0 1080 1920">' + isl.map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" style="fill:var(--accent)"/>').join('') +
      cities.map((p) => '<g class="end-city"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="18" style="fill:color-mix(in srgb, var(--second) 25%, transparent)"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" style="fill:var(--second)"/></g>').join('') + '</svg>' +
      '<div class="end-labs">' + lab(206, 592, 'Hà Nội') + lab(274, 780, 'Đà Nẵng') + lab(240, 945, 'TP.HCM') + lab(312, 730, 'QĐ Hoàng Sa') + lab(340, 1068, 'QĐ Trường Sa') + '</div>' +
      '<div style="position:absolute;left:560px;top:520px;width:400px;display:flex;flex-direction:column;gap:14px">' +
      cards.map((k) => '<div class="paper end-card" style="position:relative;padding:20px 26px"><span style="display:block;font-size:54px;font-weight:800;letter-spacing:-2px;line-height:1">' + k[0] + '</span><span style="display:block;margin-top:6px;font-size:24px;line-height:1.3;font-weight:700;color:var(--ink2)">' + k[1] + '</span></div>').join('') + '</div></div>');
    kit.stage.append(c);
    c.querySelector('.end-img').src = kit.assets.url('ne-vn.png');
    const fin = kit.h('<div class="layer end-fin"><div class="end-logo" style="position:absolute;left:190px;top:640px;width:700px;height:220px"><div class="end-lt" style="position:absolute;inset:0;background:var(--second);-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat"></div><div class="end-lm" style="position:absolute;inset:0;background:var(--accent);-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat"></div></div>' +
      '<div class="words end-fw" style="left:90px;top:900px;width:900px;align-items:center;gap:14px"><p class="label" style="font-size:44px;color:var(--second);text-align:center">Chứng khoán Mirae Asset Việt Nam</p><p class="label" style="font-size:30px;text-align:center">Thành viên Tập đoàn Tài chính Mirae Asset</p></div></div>');
    kit.stage.append(fin);
    const lt = fin.querySelector('.end-lt'), lm = fin.querySelector('.end-lm'), ut = W.uri(kit, 'logo-text.txt'), um = W.uri(kit, 'logo-mark.txt');
    lt.style.webkitMaskImage = ut; lt.style.maskImage = ut; lm.style.webkitMaskImage = um; lm.style.maskImage = um;
    W.chrome(kit, 'Nguồn: masvn.com · Bản đồ: Natural Earth · Thông tin tham khảo, không phải khuyến nghị đầu tư');
    this.subs = W.subs(kit, ['Mirae Asset Việt Nam', 'đồng hành từ năm 2007'], 0.6, 4.8);
    const q = (s) => kit.stage.querySelector(s);
    this.cities = [...kit.stage.querySelectorAll('.end-city')];
    this.cards = [...kit.stage.querySelectorAll('.end-card')];
    Object.assign(this, { c, fin, map: q('.end-map'), dots: q('.end-dots'), labs: q('.end-labs'), logo: q('.end-logo'), lm, fw: q('.end-fw'), clogo: q('.chrome-logo'), subsEl: q('.subs') });
  },
  render(t) {
    this.grid.style.transform = 'translateY(' + (-470 - 4 * t).toFixed(1) + 'px)';
    const zin = eio(seg(t, -0.6, 1.2));
    this.map.style.opacity = eo(seg(t, -0.6, 0.4));
    this.map.style.transform = 'scale(' + lerp(1.18, 1, zin).toFixed(4) + ')';
    this.cities.forEach((g, i) => { g.style.opacity = eo(seg(t, 0.9 + i * 0.12, 1.2 + i * 0.12)); });
    this.labs.style.opacity = eo(seg(t, 1.4, 1.9));
    this.cards.forEach((el, i) => {
      const s = eob(seg(t, 1 + i * 0.45, 1.7 + i * 0.45), 1.5);
      el.style.opacity = eo(seg(t, 1 + i * 0.45, 1.3 + i * 0.45));
      el.style.transform = 'translateX(' + lerp(80, 0, s).toFixed(1) + 'px) rotate(' + ((i % 2 ? 0.8 : -0.8) * s).toFixed(2) + 'deg)';
    });
    const f = eio(seg(t, 5.4, 6.2));
    this.c.style.opacity = (1 - 0.88 * f).toFixed(3);
    this.c.style.transform = 'scale(' + lerp(1, 0.97, f).toFixed(4) + ')';
    this.clogo.style.opacity = (1 - f).toFixed(3);
    this.subsEl.style.visibility = t < 5.4 ? 'visible' : 'hidden';
    const l = eob(seg(t, 5.8, 6.7), 1.5);
    this.logo.style.opacity = eo(seg(t, 5.8, 6.2));
    this.logo.style.transform = 'translateY(' + lerp(40, 0, l).toFixed(1) + 'px) scale(' + lerp(0.92, 1, l).toFixed(3) + ')';
    const m = eob(seg(t, 6.3, 7), 1.8);
    this.lm.style.transform = 'translate(' + lerp(-30, 0, m).toFixed(1) + 'px, ' + lerp(20, 0, m).toFixed(1) + 'px)';
    this.fw.style.opacity = eo(seg(t, 6.6, 7.1));
    this.subs.render(t);
  },
});
