// "Tax return due tonight. Why is B so calm?" One timeline for picture and sound.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock } = MU;
  const FPS = 30, FORMAT = '9:16', STYLE = 'flat', DURATION = 16;
  const clock = makeClock({ bpm: 120, offset: 0 }), { T, BEAT } = clock;
  const TOTAL = 214;
  const ev = { roll: 1.5, rollEnd: 3.5, blank: 4, blankEnd: 5.6, flip: 6.5, boxHit: 7, hush: 8.5, point: 9.5, cta: 10, peek: 11.5, ask: 12, midnight: 12.5, drop: 13, reset: 14.8, resetEnd: 15.4 };
  // found receipts: [time, value]
  const found = [[0, 12], [0.5, 15], [1, 19], [2, 26], [2.5, 28], [3, 33], [3.5, 36], [4.5, 27], [5, 31], [5.5, 36], [6, 40], [7, 42]];
  // receipts thrown out of the box: every half beat, then a burst when the box lands on the owl
  const r = U.mulberry32(31), throwsA = [];
  for (let t = -0.5; t < 6.4; t += 0.25) if (!(t >= ev.roll && t < ev.rollEnd - 0.3)) throwsA.push({ t, x: 60 + r() * 900, y: r(), rot: (r() - 0.5) * 2.6, up: 120 + r() * 130, fade: r(), burst: false });
  for (let i = 0; i < 26; i++) throwsA.push({ t: ev.boxHit + r() * 0.12, x: -20 + r() * 1080, y: r(), rot: (r() - 0.5) * 3, up: 40 + r() * 110, fade: r(), burst: true });
  const cheers = [12, 14];
  const markers = { roll: ev.roll, blank: { t: 4.5, sync: 'a' }, boxHit: { t: ev.boxHit, sync: 'av' }, point: { t: ev.point, sync: 'av' }, peek: ev.peek, drop: { t: ev.drop, sync: 'av' }, reset: ev.reset };
  const [W, H] = U.formatSize(FORMAT);
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE: U.safeArea(W, H), DURATION, clock, T, BEAT, m, ev, found, throwsA, cheers, markers, TOTAL };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
