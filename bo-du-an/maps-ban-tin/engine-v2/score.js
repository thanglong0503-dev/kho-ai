kit.score(function (S, T) {
  // Nhac nen chung cho moi phim engine v2: doc danh sach canh tu T, khong goi ten canh co dinh.
  const ids = Object.keys(T).filter((k) => k !== 'END' && typeof T[k] === 'number');
  const END = T.END || 80, bars = Math.ceil(END / 2.4);
  S.tempo(100, { t0: 0 });
  S.program('pad', 'pad', { rev: 0.6, gain: -4 }); S.program('bass', 'bass', { gain: -6 }); S.program('ep', 'ep', { rev: 0.4, gain: -8 }); S.program('bell', 'glock', { rev: 0.7, gain: -10 });
  const prog = [['D3', 'F3', 'A3', 'C4'], ['Bb2', 'D3', 'F3', 'A3'], ['F3', 'A3', 'C4', 'E4'], ['C3', 'E3', 'G3', 'Bb3']], roots = ['D2', 'Bb1', 'F2', 'C2'];
  for (let bar = 0; bar < bars; bar++) {
    const ch = prog[bar % 4];
    S.chord('pad', ch, { beat: bar * 4, beats: 4, vel: bar === 0 ? 26 : 38 });
    if (bar >= 1 && bar < bars - 1) { S.note('bass', roots[bar % 4], { beat: bar * 4, beats: 1.5, vel: 56 }); S.note('bass', roots[bar % 4], { beat: bar * 4 + 2.5, beats: 1, vel: 44 }); }
    if (bar >= 2 && bar < bars - 1 && bar % 2 === 0) S.pattern('ep', '..x...x.', { from: bar * 4, repeat: 2, pitch: [ch[2].replace('3', '4'), ch[3]], vel: 38 });
  }
  S.drums({ hat: 'oxoxoxox', sidestick: '....x...' }, { from: 4, repeat: Math.max(1, bars - 3) });
  ids.forEach((id) => { if (T[id] > 0.2) S.fx('whoosh', T[id] + 0.05, { dur: 0.45, vel: 32 }); });
  const O = T.outro;
  if (O !== undefined) {
    S.fx('whoosh', O + 4.1, { dur: 1.8, vel: 44 }); S.fx('pop', O + 6.0, { vel: 46 });
    S.ticks([8.4, 8.9, 9.3, 9.6, 9.8].map((x) => O + x), { vel: 24 });
    S.chord('pad', ['D3', 'A3', 'D4', 'F4'], { t: O + 9.9, dur: 3.4, vel: 62 }); S.drum('crash', { t: O + 9.9, vel: 56 }); S.fx('chime', O + 10.4, { vel: 58 });
  }
  S.master({ gain: -8, fadeOut: 2 });
});
