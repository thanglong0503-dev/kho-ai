kit.scene('dxy', {
  init(kit) {
    this.grid = W.backdrop(kit);
    this.card = W.chartCard(kit, { id: 'dxy', top: 500, rot: -1, kick: 'Chỉ số DXY · sức mạnh USD', value: '103,69', note: 'cao nhất trong 6 tháng qua', peak: 'đỉnh 103,81', end: '27.11', tail: 5,
      data: [98.91,100.07,99.75,100.85,101.36,100.86,100.97,100.75,101.47,99.8,99.6,99.67,98.8,99.7,99.16,99.12,100.22,100.97,101.93,102.21,101.84,101.81,101.88,102.3,103.41,103.81,103.67,103.69] });
    this.c = kit.h('<div class="layer dxy-c">' + this.card.markup + '</div>');
    kit.stage.append(this.c);
    this.card.bind(kit.stage);
    W.chrome(kit, 'Nguồn: Yahoo Finance (tham khảo) · ICE DXY · đóng cửa tuần, 24.05–27.11.2026');
    this.subs = W.subs(kit, ['Chỉ số DXY lên 103,69,', 'cao nhất trong 6 tháng'], 0.6, 6.6);
  },
  render(t) {
    this.grid.style.transform = 'translateY(' + (-190 - 6 * t).toFixed(1) + 'px)';
    W.drift(this.c, t, 2);
    this.card.render(t);
    this.subs.render(t);
  },
});
