kit.score(function (S, T) {
  S.tempo(100, { t0: 0 });
  S.program('pad', 'pad', { rev: 0.6, gain: -4 }); S.program('bass', 'bass', { gain: -6 }); S.program('ep', 'ep', { rev: 0.4, gain: -8 }); S.program('bell', 'glock', { rev: 0.7, gain: -10 });
  const prog = [['D3', 'F3', 'A3', 'C4'], ['Bb2', 'D3', 'F3', 'A3'], ['F3', 'A3', 'C4', 'E4'], ['C3', 'E3', 'G3', 'Bb3']];
  const roots = ['D2', 'Bb1', 'F2', 'C2'];
  for (let bar = 0; bar < 36; bar++) {
    const ch = prog[bar % 4], quiet = bar >= 24 && bar < 27;
    S.chord('pad', ch, { beat: bar * 4, beats: 4, vel: bar === 0 ? 26 : (quiet ? 30 : (bar >= 31 ? 46 : 38)) });
    if (bar >= 1 && bar < 35 && !quiet) {
      S.note('bass', roots[bar % 4], { beat: bar * 4, beats: 1.5, vel: 58 });
      S.note('bass', roots[bar % 4], { beat: bar * 4 + 2.5, beats: 1, vel: 46 });
    }
    if (bar >= 2 && bar < 35 && bar % 2 === 0 && !quiet) S.pattern('ep', '..x...x.', { from: bar * 4, repeat: 2, pitch: [ch[2].replace('3', '4'), ch[3]], vel: 40 });
  }
  S.drums({ hat: 'oxoxoxox', sidestick: '....x...' }, { from: 4, repeat: 23 });
  S.drums({ kick: 'x.......' }, { from: 8, repeat: 22 });
  S.drums({ hat: 'oxoxoxox', kick: 'x...x...' }, { from: 108, repeat: 15 });
  // Outro ban do phang (chot 27.11.2026): bay Seoul -> TP.HCM 4,1-6,0 s; tong tai san chot o 9,9 s (diem vang); ket 12,9 s.
  const O = T.outro;
  if (O !== undefined) {
    S.run('bell', ['D5', 'F5', 'A5', 'C6'], { t: O + 0.1, step: 0.18, vel: 40 });
    S.fx('whoosh', O + 4.1, { dur: 1.8, vel: 44 });
    S.fx('pop', O + 6.0, { vel: 46 });
    S.ticks([8.4, 8.9, 9.3, 9.6, 9.8].map((x) => O + x), { vel: 24 });
    S.fx('revswell', O + 8.3, { dur: 1.6, vel: 48 });
    S.chord('pad', ['D3', 'A3', 'D4', 'F4'], { t: O + 9.9, dur: 3.4, vel: 64 });
    S.note('bass', 'D2', { t: O + 9.9, dur: 3, vel: 70 });
    S.drum('crash', { t: O + 9.9, vel: 58 });
    S.fx('chime', O + 10.4, { vel: 60 });
    S.run('bell', ['A4', 'D5', 'F5', 'A5'], { t: O + 13.1, step: 0.2, vel: 40 });
  }
  S.fx('pop', T.hook + 0.9, { vel: 46 });
  S.ticks([0.4, 0.8, 1.2, 1.6, 2, 2.4].map((x) => T.hook + x), { vel: 26 });
  S.fx('thud', T.hook + 3.9, { vel: 50 });
  [T.cause, T.flow, T.yield, T.dxy, T.chain, T.impact, T.calendar, T.watch, T.outro].filter((x) => x !== undefined).forEach((x) => S.fx('whoosh', x + 0.05, { dur: 0.45, vel: 34 }));
  S.fx('ding', T.yield + 4.2, { vel: 36 }); S.fx('ding', T.dxy + 4.2, { vel: 36 });
  [1.4, 2.9, 4.4].forEach((x) => S.fx('thud', T.chain + x, { vel: 44 }));
  S.fx('whoosh', T.calendar + 1.4, { dur: 0.6, vel: 40 });
  [1.3, 1.7, 2.1].forEach((x) => S.fx('pop', T.watch + x, { vel: 40 }));
  S.master({ gain: -8, fadeOut: 2 });
});
