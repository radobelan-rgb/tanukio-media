// TANUKIO — "Same €100 left this month. Only one scans his receipts." (9:16, 13.5 s)
// Split screen: tanuki (top) tracks with the real Tanukio "Remaining" card; owl (bottom) pockets receipts (€?).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30, FORMAT = '9:16';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT, BAR } = clock;
  const DURATION = T(6) + 1.5; // 13.5 s
  const ev = {
    land: T(0, 1), snap: T(0, 3), tick1: T(0, 3.5), pocket: T(1, 0), owlQ: T(1, 0.5), land2: T(1, 1.5), pocket2: T(2, 1),
    scanIn: T(1, 3), amount: T(2, 0), merchant: T(2, 1), category: T(2, 2), back: T(2, 3), tick2: T(2, 3.5),
    bakery: T(3, 0), slice: T(3, 1), tick3: T(3, 2), grab: T(3, 3),
    breath: [T(4, 0), T(4, 1)], reveal: T(4, 1),
    end: T(5, 0), cta: T(5, 1), reset: DURATION - 0.4,
  };
  // the real Remaining card values over time
  const remaining = [[0, '100.00'], [ev.tick1, '51.30'], [ev.tick2, '25.99'], [ev.tick3, '20.00']];
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' }, Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' },
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F1' }, G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' },
  }, [[0, 0, 4, 'C'], [1, 0, 4, 'Am'], [2, 0, 4, 'F'], [3, 0, 4, 'G'], [4, 0, 4, 'C'], [5, 0, 4, 'F'], [6, 0, 4, 'C']]);
  const markers = {
    snap: { t: ev.snap, sync: 'av' }, scan: T(1, 3), reveal: { t: ev.reveal, sync: 'av' }, end: { t: ev.end, sync: 'av' },
  };
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, m, chords, chordAt, ev, remaining, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
