const { seg, eo, eio, eob, lerp } = kit;
// OUTRO "Xoan oc vang" (16 s). Mot o so co dinh tren luoi vang, mot cu may xoan oc tu Seoul ve Viet Nam,
// match-cut sang ban do atlas, so chot dung diem cat vang 9,9 s (16/phi), 3,1 s cuoi giu tinh voi logo.
// Nhip theo day phi: 0 / 3,8 / 6,1 / 9,9 / 12,9 / 16. Thang chu phi: 32 / 52 / 84 / 136.
// Luoi: so ngoi sao chan chu y 727,5; ban do dat lien VN ket thuc y 1022,5; logo ket tai y 1022,5; phu de K06 y 1196 (~1186,6).
kit.scene('outro', {
  init(kit) {
    kit.css('.o2-lab{position:absolute;font-family:var(--mono, ui-monospace, monospace);font-size:20px;font-weight:700;letter-spacing:1px;line-height:1.3;color:var(--accent)}' +
      '.o2-kick{position:absolute;left:60px;top:560px;font-family:var(--mono, ui-monospace, monospace);font-size:32px;font-weight:700;letter-spacing:3px;color:var(--accent);white-space:nowrap}' +
      '.o2-num{position:absolute;left:52px;top:627px;font-size:136px;font-weight:800;letter-spacing:-5px;line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap}' +
      '.o2-unit{position:absolute;left:60px;top:772px;font-size:52px;font-weight:700;line-height:1.1;color:var(--main);white-space:nowrap}' +
      '.o2-x{position:absolute;left:52px;top:846px;padding:0 8px;font-size:52px;font-weight:800;line-height:1.15;background-image:linear-gradient(var(--hi), var(--hi));background-repeat:no-repeat;background-position:0 86%;background-size:0% 36%}' +
      '.o2-img{position:absolute;max-width:none}');
    this.grid = W.backdrop(kit);
    const isl = (x, y, n, w) => '<div class="o2-lab" style="left:' + x + 'px;top:' + y + 'px;font-size:' + (w || 20) + 'px">QĐ. ' + n + '<br>(VIỆT NAM)</div>';
    const el = kit.h('<div class="layer">' +
      '<div class="o2-cam" style="position:absolute;inset:0;transform-origin:670px 733.5px">' +
        '<img class="o2-img o2-globe" alt="Địa cầu, Việt Nam tô cam gồm Hoàng Sa và Trường Sa" style="left:-74px;top:-64px;width:1540px;height:1540px">' +
        '<svg class="art" viewBox="0 0 1080 1920"><path class="o2-spiral" d="M893 439 C1000 560 940 820 790 850 C690 870 610 810 625 750 C635 712 680 712 682 738 C683 752 674 742 670 733" style="fill:none;stroke:var(--accent);stroke-width:4;stroke-linecap:round"/>' +
          '<circle class="o2-sd" cx="893" cy="439" r="9" style="fill:var(--second)"/></svg>' +
        '<span class="o2-seoul" style="position:absolute;left:715px;top:396px;width:160px;text-align:right;font-family:var(--mono, ui-monospace, monospace);font-size:24px;font-weight:700;letter-spacing:2px">SEOUL</span>' +
      '</div>' +
      '<img class="o2-img o2-atlas" alt="Bản đồ Việt Nam nét mảnh, đất liền và quần đảo Hoàng Sa, Trường Sa tô cam" style="left:494px;top:402px;width:600px;height:690px;opacity:0">' +
      // Mot bo nhan duy nhat, luon hien tu 1,4 s, di theo quan dao suot cu may (dia cau -> atlas).
      '<div class="o2-ai">' + isl(770, 690, 'HOÀNG SA') + isl(790, 800, 'TRƯỜNG SA') + '</div>' +
      '<div class="o2-kick">TOÀN TẬP ĐOÀN · Q2/2026</div>' +
      '<div class="o2-num">976,4</div>' +
      '<div class="o2-unit">tỷ USD tài sản quản lý</div>' +
      '<div class="o2-x">gấp gần 22 lần</div>' +
      '<div class="o2-logo" style="position:absolute;left:60px;top:1022px;width:412px;height:130px"><div class="o2-lt" style="position:absolute;inset:0;background:var(--second);-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:left center;mask-position:left center"></div><div class="o2-lm" style="position:absolute;inset:0;background:var(--accent);-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:left center;mask-position:left center"></div></div>' +
      '<p class="o2-tag" style="position:absolute;left:60px;top:1166px;margin:0;font-size:32px;font-weight:700;color:var(--main)">Chứng khoán Mirae Asset Việt Nam</p>' +
      '<p class="o2-cmp" style="position:absolute;left:60px;top:1392px;margin:0;font-size:32px;font-weight:500;color:var(--soft)">Thông tin tham khảo, không phải khuyến nghị đầu tư</p>' +
      '</div>');
    kit.stage.append(el);
    const q = (s) => el.querySelector(s);
    q('.o2-globe').src = kit.assets.url('globe-a2.png');
    q('.o2-atlas').src = kit.assets.url('atlas-vn.png');
    const lt = q('.o2-lt'), lm = q('.o2-lm'), ut = W.uri(kit, 'logo-text.txt'), um = W.uri(kit, 'logo-mark.txt');
    lt.style.webkitMaskImage = ut; lt.style.maskImage = ut; lm.style.webkitMaskImage = um; lm.style.maskImage = um;
    W.chrome(kit, '');
    const kk = kit.stage.querySelector('.chrome-kick'); if (kk) kk.style.display = 'none';
    this.clogo = kit.stage.querySelector('.chrome-logo');
    this.subs = [
      W.subs(kit, ['Mirae Asset toàn cầu', 'quản lý | 976,4 tỷ USD'], 0.3, 3.5),
      W.subs(kit, ['Từ Seoul | năm 1997', 'đến Việt Nam | năm 2007'], 3.9, 5.9),
      W.subs(kit, ['Vốn ban đầu | 300 tỷ đồng', 'nay đạt | 6.590,5 tỷ đồng'], 6.2, 9.7),
      W.subs(kit, ['Gấp gần 22 lần', 'so với | ngày đầu'], 10, 12.6),
    ];
    this.subsEl = [...kit.stage.querySelectorAll('.subs')];
    this.win = [[0, 3.8], [3.8, 6.1], [6.1, 9.9], [9.9, 12.9]];
    this.e = {};
    this.labs = [...el.querySelectorAll('.o2-ai .o2-lab')];
    ['cam', 'globe', 'spiral', 'sd', 'seoul', 'atlas', 'ai', 'kick', 'num', 'unit', 'x', 'logo', 'lm', 'tag', 'cmp'].forEach((n) => { this.e[n] = q('.o2-' + n); });
    this.len = 900; try { this.len = this.e.spiral.getTotalLength(); } catch (x) {}
    this.e.spiral.style.strokeDasharray = this.len;
  },
  render(t) {
    const e = this.e, o = (n, v) => { e[n].style.opacity = Math.max(0, Math.min(1, v)).toFixed(3); };
    const vis = (a, b, c, d) => eo(seg(t, a, b)) * (1 - seg(t, c, d));
    const fmt = (v, dec) => { const s = v.toFixed(dec).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s.join(','); };
    this.grid.style.transform = 'translateY(' + (-2 * Math.min(t, 12.9)).toFixed(1) + 'px)';
    // Cu may xoan oc: dia cau xoay ve 0 do, roi phong x3,12 quanh tam VN (670; 733,5 = giao diem vang) va dat VN trung ban do atlas (match-cut).
    const z = eio(seg(t, 4.6, 6.1)), rot = lerp(-2.5, 0, eio(seg(t, 0, 4.6)));
    e.cam.style.transform = 'translate(' + (13 * z).toFixed(1) + 'px,' + (-9.5 * z).toFixed(1) + 'px) scale(' + lerp(1, 3.12, z).toFixed(4) + ') rotate(' + rot.toFixed(3) + 'deg)';
    o('globe', 1 - seg(t, 5.9, 6.2));
    e.spiral.style.strokeDashoffset = (this.len * (1 - eio(seg(t, 3.8, 5.4)))).toFixed(1);
    o('spiral', 1 - seg(t, 5.7, 6.1)); o('sd', vis(1.2, 1.6, 4.4, 4.8)); o('seoul', vis(1.2, 1.7, 4.3, 4.7));
    o('atlas', eo(seg(t, 5.9, 6.2))); o('ai', eo(seg(t, 1.4, 1.9)));
    // Nhan dao: tu canh cum dao tren dia cau (HS 770,690 · TS 790,800) truot toi vi tri tren atlas (HS 800,615 · TS 790,1066).
    const L = [[770, 690, 800, 615], [790, 800, 790, 1066]];
    this.labs.forEach((lb, i) => { lb.style.transform = 'translate(' + ((L[i][2] - L[i][0]) * z).toFixed(1) + 'px,' + ((L[i][3] - L[i][1]) * z).toFixed(1) + 'px)'; lb.style.fontSize = (18 + 2 * z).toFixed(1) + 'px'; });
    // O so duy nhat: chi doi noi dung tai cac moc phi, khong doi cho.
    let k, n, u;
    if (t < 3.8) { k = 'TOÀN TẬP ĐOÀN · Q2/2026'; n = fmt(lerp(488.2, 976.4, eo(seg(t, 0, 1.5))), 1); u = 'tỷ USD tài sản quản lý'; }
    else if (t < 6.1) { k = 'TỪ SEOUL · 1997'; n = '2007'; u = 'Mirae Asset Việt Nam'; }
    else if (t < 7.6) { k = 'THÀNH LẬP 18.12.2007'; n = '300'; u = 'tỷ đồng vốn ban đầu'; }
    else { const c = eio(seg(t, 7.6, 9.9)); k = 'VỐN ĐIỀU LỆ MASVN'; n = c >= 1 ? '6.590,5' : fmt(300 + 6290.5 * c, 0); u = 'tỷ đồng vốn điều lệ'; }
    if (e.kick.textContent !== k) e.kick.textContent = k;
    if (e.num.textContent !== n) e.num.textContent = n;
    if (e.unit.textContent !== u) e.unit.textContent = u;
    const dip = Math.min(1, Math.abs(t - 3.8) / 0.18, Math.abs(t - 6.1) / 0.18);
    const dk = Math.min(dip, Math.abs(t - 7.6) / 0.18);
    o('kick', dk); o('num', dip * eo(seg(t, -0.5, 0))); o('unit', dk);
    o('x', eo(seg(t, 10, 10.4)));
    e.x.style.backgroundSize = (100 * eo(seg(t, 10.3, 10.9))).toFixed(1) + '% 36%';
    // Ket: 12,9 s logo vao dung duong vang y 1022,5 roi dung yen tuyet doi den 16 s.
    this.clogo.style.opacity = (1 - seg(t, 12.9, 13.2)).toFixed(3);
    const l = eob(seg(t, 12.9, 13.5), 1.5), m = eob(seg(t, 13.2, 13.8), 1.6);
    o('logo', eo(seg(t, 12.9, 13.2)));
    e.logo.style.transform = 'translateY(' + lerp(30, 0, l).toFixed(1) + 'px)';
    e.lm.style.transform = 'translate(' + lerp(-24, 0, m).toFixed(1) + 'px,' + lerp(16, 0, m).toFixed(1) + 'px)';
    o('tag', eo(seg(t, 13.2, 13.6))); o('cmp', eo(seg(t, 13.3, 13.7)));
    this.subsEl.forEach((s, i) => { s.style.visibility = t >= this.win[i][0] && t < this.win[i][1] ? 'visible' : 'hidden'; });
    this.subs.forEach((s, i) => { if (t >= this.win[i][0] && t < this.win[i][1]) s.render(t); });
  },
});
