const { seg, eo, eio, eob, lerp } = kit;
// OUTRO v3 "Ban do phang" (16 s). Mot anh ban do phang duy nhat (Natural Earth I, flat-asia.png 3600x4339),
// may quay dung o Seoul roi bay mot mach ve Viet Nam: khong doi anh, khong lo duong noi.
// Bo cuc doc theo duong vang: o so y 430-690, ban do Viet Nam y 735-1186, phu de K06 y 1196.
// Nhip lech: phu de doi truoc, may quay sau 0,3 s, o so sau them 0,3 s; o so doi chu bang cuon, khong bao gio trong.
// Cam chi o Viet Nam va tu dang doc; nhan, duong bay, chu nho dung mau sang trung tinh.
kit.scene('outro', {
  init(kit) {
    kit.css('.o3-map{position:absolute;left:0;top:0;width:3600px;height:4339px;max-width:none;transform-origin:0 0;' +
        '-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 9%,#000 91%,transparent 100%),linear-gradient(90deg,transparent 0,#000 7%,#000 93%,transparent 100%);-webkit-mask-composite:source-in;' +
        'mask-image:linear-gradient(180deg,transparent 0,#000 9%,#000 91%,transparent 100%),linear-gradient(90deg,transparent 0,#000 7%,#000 93%,transparent 100%);mask-composite:intersect}' +
      '.o3-slot{position:absolute;left:0;top:0;white-space:nowrap}' +
      '.o3-kick{position:absolute;left:60px;top:430px;width:900px;height:42px;overflow:hidden;font-family:var(--mono, ui-monospace, monospace);font-size:32px;font-weight:700;letter-spacing:3px;color:var(--main)}' +
      '.o3-num{position:absolute;left:52px;top:474px;width:900px;height:140px;overflow:hidden;font-size:136px;font-weight:800;letter-spacing:-5px;line-height:1;font-variant-numeric:tabular-nums}' +
      '.o3-unit{position:absolute;left:60px;top:630px;width:900px;height:64px;overflow:hidden;font-size:52px;font-weight:700;line-height:1.15;color:var(--second)}' +
      '.o3-lab{position:absolute;left:0;top:0;font-family:var(--mono, ui-monospace, monospace);font-size:24px;font-weight:700;letter-spacing:1px;line-height:1.25;color:var(--main);white-space:nowrap}' +
      '.o3-dot{position:absolute;left:0;top:0;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:var(--second);box-shadow:0 0 0 4px color-mix(in srgb, var(--ground) 70%, transparent)}');
    this.grid = W.backdrop(kit);
    // BAN THU (27.11.2026): bo luoi o caro theo y anh; giu nen navy tron va hat nhieu rat nhe.
    this.grid.style.display = 'none';
    const slot = (cls) => '<div class="' + cls + '"><span class="o3-slot"></span><span class="o3-slot"></span></div>';
    const el = kit.h('<div class="layer">' +
      '<img class="o3-map" alt="Bản đồ phẳng Đông Á: Việt Nam tô cam gồm quần đảo Hoàng Sa và Trường Sa, Hàn Quốc màu sáng">' +
      // Dai toi diu vung tren: o so doc ro, Han Quoc mau sang khong tranh voi watermark.
      '<div style="position:absolute;left:0;right:0;top:0;height:780px;background:linear-gradient(180deg,color-mix(in srgb, var(--ground) 92%, transparent) 0,color-mix(in srgb, var(--ground) 88%, transparent) 62%,transparent 100%)"></div>' +
      '<svg class="art" viewBox="0 0 1080 1920"><path class="o3-route" style="fill:none;stroke:var(--second);stroke-width:4;stroke-linecap:round;opacity:.9"/></svg>' +
      '<div class="o3-dot o3-seoul-d"></div><div class="o3-dot o3-vn-d"></div>' +
      '<div class="o3-lab o3-seoul">SEOUL</div>' +
      '<div class="o3-lab o3-hcm" style="width:240px;text-align:right;color:var(--second)">TP. HỒ CHÍ MINH</div>' +
      '<div class="o3-lab o3-hs">QĐ. HOÀNG SA<br>(VIỆT NAM)</div>' +
      '<div class="o3-lab o3-ts">QĐ. TRƯỜNG SA<br>(VIỆT NAM)</div>' +
      slot('o3-kick') + slot('o3-num') + slot('o3-unit') +
      '<p class="o3-name" style="position:absolute;left:60px;right:140px;top:1196px;margin:0;text-align:center;font-size:44px;font-weight:800;letter-spacing:-0.5px;white-space:nowrap">Chứng khoán Mirae Asset Việt Nam</p>' +
      '</div>');
    kit.stage.append(el);
    const q = (s) => el.querySelector(s);
    this.map = q('.o3-map'); this.map.src = kit.assets.url('flat-asia.png');
    this.route = q('.o3-route');
    W.chrome(kit, '');
    const kk = kit.stage.querySelector('.chrome-kick'); if (kk) kk.style.display = 'none';
    const fmt = (v, dec) => { const s = v.toFixed(dec).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s.join(','); };
    // O so: moi o co 2 dong de cuon; moc thoi gian lech nhau 0,12 s giua nhan nho, so va don vi.
    const mk = (cls, keys) => ({ els: [...q('.' + cls).children], keys });
    this.slots = [
      // Tong tai san: BCTC Quy III/2026 (cong bo masvn.com 20.10.2026), Bao cao tinh hinh tai chinh tai ngay 30.09.2026:
      // TONG CONG TAI SAN 21.059.984.332.881 dong ~ 21.060 ty dong. Khong so voi von ban dau 300 ty (khac dai luong).
      // Logic cau chu: (1) tai san QUAN LY cua CA TAP DOAN -> (2) nam thanh lap tai Viet Nam -> (3) TONG TAI SAN cua cong ty Viet Nam, co moc ngay.
      mk('o3-kick', [{ t: 0, s: 'TẬP ĐOÀN MIRAE ASSET · Q2/2026' }, { t: 4.4, s: 'THÀNH LẬP TẠI VIỆT NAM' }, { t: 7.0, s: 'TỔNG TÀI SẢN MIRAE ASSET VIỆT NAM' }]),
      mk('o3-num', [{ t: 0, f: (t) => fmt(lerp(488.2, 976.4, eo(seg(t, 0, 1.5))), 1) }, { t: 4.52, s: '2007' }, { t: 7.12, f: (t) => { const c = eio(seg(t, 7.12, 9.9)); return c >= 1 ? '21.060' : fmt(10530 + 10530 * c, 0); } }]),
      mk('o3-unit', [{ t: 0, s: 'tỷ USD tài sản quản lý' }, { t: 4.64, s: 'Mirae Asset Việt Nam' }, { t: 7.24, s: 'tỷ đồng · cập nhật 30.09.2026' }]),
    ];
    this.subs = [
      W.subs(kit, ['Tập đoàn Mirae Asset', 'quản lý 976,4 tỷ USD'], 0.3, 3.5),
      W.subs(kit, ['Ra đời ở Seoul năm 1997,', 'đến Việt Nam năm 2007'], 3.9, 6.3),
      W.subs(kit, ['Sau gần 19 năm,', 'tổng tài sản đã đạt'], 6.7, 9.7),
      W.subs(kit, ['21.060 tỷ đồng,', 'tại ngày 30.09.2026'], 10.2, 12.6),
    ];
    this.subsEl = [...kit.stage.querySelectorAll('.subs')];
    this.win = [[0, 3.8], [3.8, 6.6], [6.6, 10.1], [10.1, 12.9]];
    this.e = {}; ['seoul-d', 'vn-d', 'seoul', 'hcm', 'hs', 'ts', 'name'].forEach((n) => { this.e[n] = q('.o3-' + n); });
    // Diem tren anh ban do (px cua flat-asia.png).
    // Dich duong bay: TP. Ho Chi Minh, tru so Mirae Asset Viet Nam (106,70E; 10,78N). Diem uon ra bien, khong cat qua quan dao.
    this.P = { seoul: [3017, 1066], vn: [1556, 3402], ctrl: [2200, 1900], hs: [2009, 2896], ts: [2131, 3435] };
  },
  render(t) {
    const e = this.e, o = (n, v) => { e[n].style.opacity = Math.max(0, Math.min(1, v)).toFixed(3); };
    // May quay: c = diem anh o tieu diem f, ty le s. Seoul -> Viet Nam, bay vong nhe (thu nho giua duong).
    const A = { c: [3017, 1066], f: [770, 950], s: 0.6 }, B = { c: [1670, 2982], f: [540, 960], s: 0.336 };
    const m = eio(seg(t, 4.1, 6.0));
    const cx = lerp(A.c[0], B.c[0], m), cy = lerp(A.c[1], B.c[1], m), fx = lerp(A.f[0], B.f[0], m), fy = lerp(A.f[1], B.f[1], m);
    const s = lerp(A.s * (1 + 0.015 * seg(t, 0, 4.1)), B.s * (1 + 0.012 * seg(t, 6, 16)), m) * (1 - 0.1 * Math.sin(Math.PI * m));
    const tx = fx - cx * s, ty = fy - cy * s, P = (p) => [tx + p[0] * s, ty + p[1] * s];
    this.map.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + s.toFixed(5) + ')';
    // Luoi nen di cung may quay (cham hon de co chieu sau), dung khi may dung.
    this.grid.style.transform = 'translate(' + (((tx - (A.f[0] - A.c[0] * A.s)) * 0.06) % 72).toFixed(1) + 'px,' + (((ty - (A.f[1] - A.c[1] * A.s)) * 0.06) % 72).toFixed(1) + 'px)';
    const place = (n, p, dx, dy) => { const q = P(p); e[n].style.transform = 'translate(' + (q[0] + dx).toFixed(1) + 'px,' + (q[1] + dy).toFixed(1) + 'px)'; };
    // Duong bay ve tren lop man hinh: do day co dinh, dap xuong thanh cham dinh vi Viet Nam va o lai.
    const a = P(this.P.seoul), c = P(this.P.ctrl), b = P(this.P.vn), pr = eio(seg(t, 4.1, 5.9));
    let d = 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1);
    for (let i = 1; i <= 40; i++) { const u = pr * i / 40, w = 1 - u; d += ' L' + (w * w * a[0] + 2 * w * u * c[0] + u * u * b[0]).toFixed(1) + ' ' + (w * w * a[1] + 2 * w * u * c[1] + u * u * b[1]).toFixed(1); }
    this.route.setAttribute('d', d);
    this.route.style.opacity = (0.9 * (1 - seg(t, 6.6, 7.4))).toFixed(3);
    place('seoul-d', this.P.seoul, 0, 0); o('seoul-d', eo(seg(t, 0.6, 1.0)) * (1 - seg(t, 6.6, 7.4)));
    place('seoul', this.P.seoul, -130, -14); o('seoul', eo(seg(t, 0.8, 1.2)) * (1 - seg(t, 5.0, 5.4)));
    place('vn-d', this.P.vn, 0, 0); o('vn-d', eo(seg(t, 5.8, 6.1)));
    place('hcm', this.P.vn, -258, -16); o('hcm', eo(seg(t, 6.0, 6.4)));
    e['vn-d'].style.transform += ' scale(' + (1 + 0.6 * (1 - eob(seg(t, 5.8, 6.3), 1.8))).toFixed(3) + ')';
    // Nhan quan dao neo dung toa do cum dao, co chu khong doi; hien ngay khi cum dao vao khung.
    place('hs', this.P.hs, 16, -26); place('ts', this.P.ts, 16, -22);
    o('hs', 1); o('ts', 1);
    // O so: cuon 0,4 s, dong cu len tren, dong moi tu duoi len.
    this.slots.forEach((sl) => {
      let i = 0; for (let k = 0; k < sl.keys.length; k++) if (t >= sl.keys[k].t) i = k;
      const K = sl.keys[i], txt = K.f ? K.f(t) : K.s;
      let j = i; while (j > 0 && sl.keys[j].keep) j--;
      const cur = sl.els[j % 2], prev = sl.els[(j + 1) % 2];
      if (cur.textContent !== txt) cur.textContent = txt;
      const p = j === 0 ? eo(seg(t, -0.4, 0)) : eio(seg(t, sl.keys[j].t, sl.keys[j].t + 0.4));
      cur.style.transform = 'translateY(' + ((1 - p) * 40).toFixed(1) + 'px)'; cur.style.opacity = p.toFixed(3);
      if (j > 0) { const pk = sl.keys[j - 1], ptxt = pk.f ? pk.f(sl.keys[j].t) : pk.s; if (prev.textContent !== ptxt) prev.textContent = ptxt; }
      prev.style.transform = 'translateY(' + (-p * 40).toFixed(1) + 'px)'; prev.style.opacity = j === 0 ? '0' : (1 - p).toFixed(3);
    });
    // Ket: phu de tat o 12,9 s; ten cong ty o dung cho phu de, roi dong tuan thu. Logo goc giu nguyen (60, 300).
    const nm = eob(seg(t, 13.1, 13.7), 1.4);
    o('name', eo(seg(t, 13.1, 13.5))); e.name.style.transform = 'translateY(' + lerp(24, 0, nm).toFixed(1) + 'px)';    this.subsEl.forEach((sx, i) => { sx.style.visibility = t >= this.win[i][0] && t < this.win[i][1] ? 'visible' : 'hidden'; });
    this.subs.forEach((sx, i) => { if (t >= this.win[i][0] && t < this.win[i][1]) sx.render(t); });
  },
});
