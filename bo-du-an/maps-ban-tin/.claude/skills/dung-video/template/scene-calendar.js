const { seg, eo, eob, eio, lerp, TextFx } = kit;
kit.scene('calendar', {
  init(kit) {
    this.grid = W.backdrop(kit);
    const row = (cls, d, txt) => '<div class="' + cls + '" style="display:flex;gap:30px;align-items:baseline;padding:30px 0;border-top:3px solid var(--rule)"><span style="font-size:44px;font-weight:800;min-width:190px">' + d + '</span><span style="font-size:40px;font-weight:700;line-height:1.25">' + txt + '</span></div>';
    const c = kit.h('<div class="layer cal-c">' +
      '<div class="words" style="left:60px;top:480px;width:860px"><h2 class="head cal-head">Điều có thể thay đổi diễn biến</h2></div>' +
      '<div class="paper cal-paper" style="left:60px;top:660px;width:900px;padding:0 44px 30px">' +
      '<div style="margin:0 -44px 10px;padding:22px 44px;background:var(--accent);color:var(--ground);font-size:30px;font-weight:800;letter-spacing:4px;text-transform:uppercase">Lịch sự kiện</div>' +
      row('cal-row', '[Ngày]', 'Chỉ số giá tiêu dùng CPI Mỹ · BLS') + row('cal-row', '[Ngày]', 'Họp chính sách FOMC · Fed') +
      '<p class="note cal-note" style="margin:6px 0 0;font-size:28px">Ngày được điền tự động từ lịch công bố chính thức</p></div>' +
      '<div class="paper cal-sheet" style="left:60px;top:660px;width:900px;height:470px;display:flex;align-items:center;justify-content:center"><span style="font-size:150px;font-weight:800;letter-spacing:-4px;color:var(--ink2)">27.11</span></div></div>');
    kit.stage.append(c);
    W.chrome(kit, 'Nguồn: lịch công bố của BLS và Fed');
    this.subs = W.subs(kit, ['Diễn biến còn tùy vào', 'lạm phát Mỹ và điều hành'], 0.6, 6);
    const q = (s) => kit.stage.querySelector(s);
    this.rows = [...kit.stage.querySelectorAll('.cal-row')];
    Object.assign(this, { c, head: q('.cal-head'), sheet: q('.cal-sheet'), paper: q('.cal-paper'), note: q('.cal-note') });
  },
  render(t) {
    this.grid.style.transform = 'translateY(' + (-342 - 6 * t).toFixed(1) + 'px)';
    W.drift(this.c, t, 1.5);
    TextFx.fadeFromRight(this.head, t, -0.4);
    const a = eob(seg(t, -0.5, 0.7), 1.3);
    this.paper.style.transform = 'rotate(' + lerp(-3, -1, a).toFixed(2) + 'deg)';
    const f = eio(seg(t, 1.4, 2.1));
    this.sheet.style.transformOrigin = '450px 0px';
    this.sheet.style.transform = 'translateY(' + lerp(0, 0, a) + 'px) rotate(' + lerp(-3, -1, a).toFixed(2) + 'deg) perspective(1400px) rotateX(' + (f * 92).toFixed(1) + 'deg)';
    this.sheet.style.opacity = f < 0.98 ? 1 : 0;
    this.rows.forEach((el, i) => {
      const s = eo(seg(t, 2.2 + i * 0.4, 2.8 + i * 0.4));
      el.style.opacity = s;
      el.style.transform = 'translateX(' + lerp(40, 0, s).toFixed(1) + 'px)';
    });
    this.note.style.opacity = eo(seg(t, 3.4, 3.9));
    this.subs.render(t);
  },
});
