// TANUKIO — "Same €200 in the sales. One of them 'saved' €290." (9:16, 15.5 s, 120 BPM)
// Top: tanuki buys 3 things from a list and scans the receipt; bottom: the owl buys every −50% deal,
// a green SAVED counter climbs to €290, then flips to SPENT €290 (€90 over the €200).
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
  const DURATION = T(7, 2) + 0.5; // 15.5 s
  const tanukiItems = [
    { t: T(0, 1), eur: 62, name: 'BOOTS', col: '#C9874A' },
    { t: T(1, 1), eur: 68, name: 'JACKET', col: '#2F6FB5' },
    { t: T(2, 1), eur: 38, name: 'HEADPHONES', col: '#3C3F46' },
  ];
  const owlItems = [
    { t: T(0, 1), eur: 40, name: 'SWEATER', col: '#D86B8A' },
    { t: T(0, 3), eur: 60, name: 'BOOTS', col: '#C9874A' },
    { t: T(1, 1), eur: 25, name: 'LAMP', col: '#E2B93B' },
    { t: T(1, 3), eur: 70, name: 'JACKET', col: '#2F6FB5' },
    { t: T(2, 1), eur: 45, name: 'HEADPHONES', col: '#3C3F46' },
    { t: T(2, 3), eur: 30, name: 'PERFUME', col: '#9B6BD0' },
    { t: T(3, 1), eur: 20, name: 'TOASTER', col: '#7FB069' },
  ];
  const ev = {
    scanIn: T(2, 1.25), scanOut: T(3, 1.25), nope: T(3, 1.5), nopeOut: T(3, 3.75),
    brag: T(3, 3), breath: [T(4, 2), T(4, 3)], reveal: T(4, 3), bubble: T(5, 0),
    end: T(6, 2), cta: T(6, 2), reset: DURATION - 0.45,
  };
  const { chords, chordAt } = makeChords(clock, {
    Dm: { notes: ['D4', 'F4', 'A4', 'C5'], bass: 'D2' }, G: { notes: ['D4', 'F4', 'G4', 'B4'], bass: 'G1' },
    C: { notes: ['C4', 'E4', 'G4', 'B4'], bass: 'C2' }, A: { notes: ['C#4', 'E4', 'G4', 'A4'], bass: 'A1' },
  }, [[0, 0, 4, 'Dm'], [1, 0, 4, 'G'], [2, 0, 4, 'C'], [3, 0, 4, 'A'], [4, 0, 4, 'Dm'], [5, 0, 4, 'G'], [6, 0, 4, 'C'], [7, 0, 4, 'A']]);
  const markers = {
    first: { t: T(0, 1), sync: 'av' }, scan: { t: ev.scanIn, sync: 'v' }, reveal: { t: ev.reveal, sync: 'av' }, end: { t: ev.end, sync: 'av' },
  };
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, m, chords, chordAt, ev, tanukiItems, owlItems, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
