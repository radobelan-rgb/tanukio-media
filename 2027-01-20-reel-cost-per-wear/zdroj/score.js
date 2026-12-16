// TANUKIO — "Same 5 winters. €120 boots vs €40 boots. Who paid more?" (9:16, 15.5 s, 120 BPM)
// Top: tanuki buys one €120 pair and wears it 5 winters; bottom: the owl buys a €40 pair every winter (€200).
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
  const DURATION = T(7, 0) + 0.5; // 14.5 s
  const YEARS = [2027, 2028, 2029, 2030, 2031];
  const winters = [T(0, 1), T(1, 3), T(3, 0), T(3, 3), T(4, 1.5)];
  const tanukiItems = [{ t: winters[0], eur: 120 }];
  const owlItems = winters.map((t) => ({ t, eur: 40 }));
  const owlGlasses = [];
  const ev = {
    scanIn: T(1, 2), scanOut: T(2, 1.5), breath: [T(4, 2.5), T(4, 3)], reveal: T(4, 3), bubble: T(5, 1),
    end: T(6, 2), cta: T(6, 2), reset: DURATION - 0.45,
  };
  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4', 'G4'], bass: 'A1' }, F: { notes: ['A3', 'C4', 'F4', 'E4'], bass: 'F1' },
    C: { notes: ['G3', 'C4', 'E4', 'B4'], bass: 'C2' }, G: { notes: ['G3', 'B3', 'D4', 'F#4'], bass: 'G1' },
  }, [[0, 0, 4, 'Am'], [1, 0, 4, 'F'], [2, 0, 4, 'C'], [3, 0, 4, 'G'], [4, 0, 4, 'Am'], [5, 0, 4, 'F'], [6, 0, 4, 'C'], [7, 0, 4, 'G']]);
  const markers = { first: { t: winters[0], sync: 'av' }, reveal: { t: ev.reveal, sync: 'av' }, end: { t: ev.end, sync: 'av' } };
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, m, chords, chordAt, ev, YEARS, winters, tanukiItems, owlItems, owlGlasses, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
