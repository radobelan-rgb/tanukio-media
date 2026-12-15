// TANUKIO — "Same €50 night out. One of them woke up to €138." (9:16, 15.5 s, 120 BPM)
// Split screen: tanuki (top) tracks card payments via notifications; owl (bottom) doesn't (€?).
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
  // drinks both sides share (price, kind)
  const shared = [
    { t: T(0, 1), eur: 6.5, kind: 'beer', label: 'BEER €6.50' },
    { t: T(0, 3), eur: 9, kind: 'cocktail', label: 'COCKTAIL €9' },
    { t: T(1, 1), eur: 6.5, kind: 'beer', label: 'BEER €6.50' },
    { t: T(1, 3), eur: 9, kind: 'cocktail', label: 'COCKTAIL €9' },
    { t: T(2, 1), eur: 6.5, kind: 'beer', label: 'BEER €6.50' },
  ];
  const tanukiOnly = [
    { t: T(3, 1), eur: 0, kind: 'water', label: 'WATER €0' },
    { t: T(4, 0), eur: 2.5, kind: 'bus', label: 'NIGHT BUS €2.50' },
  ];
  const owlOnly = [
    { t: T(2, 3), eur: 9, kind: 'cocktail', label: 'ONE MORE €9' },
    { t: T(3, 0), eur: 4.5, kind: 'shot', label: 'SHOT €4.50' },
    { t: T(3, 1), eur: 35, kind: 'round', n: 5, label: 'ROUND FOR ALL €35' },
    { t: T(3, 3), eur: 9, kind: 'cocktail', label: 'COCKTAIL €9' },
    { t: T(4, 0), eur: 6.5, kind: 'beer', label: 'BEER €6.50' },
    { t: T(4, 1), eur: 4.5, kind: 'shot', label: 'SHOT €4.50' },
    { t: T(4, 1.5), eur: 32, kind: 'taxi', label: 'TAXI €32' },
  ];
  const ev = {
    notif: T(2, 1.5), phone: T(2, 2), phoneOut: T(3, 0.5), think: T(3, 0.5),
    breath: [T(4, 2), T(4, 3)], reveal: T(4, 3), bubble: T(5, 0), ask: 99,
    end: T(6, 2), cta: T(6, 2), reset: DURATION - 0.45,
  };
  const tanukiItems = shared.concat(tanukiOnly), owlItems = shared.concat(owlOnly);
  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4', 'G4'], bass: 'A1' }, F: { notes: ['A3', 'C4', 'F4', 'E4'], bass: 'F1' },
    C: { notes: ['G3', 'C4', 'E4', 'B4'], bass: 'C2' }, G: { notes: ['G3', 'B3', 'D4', 'F#4'], bass: 'G1' },
  }, [[0, 0, 4, 'Am'], [1, 0, 4, 'F'], [2, 0, 4, 'C'], [3, 0, 4, 'G'], [4, 0, 4, 'Am'], [5, 0, 4, 'F'], [6, 0, 4, 'C'], [7, 0, 4, 'G']]);
  const markers = {
    first: { t: shared[0].t, sync: 'av' }, notif: ev.notif, round: { t: owlOnly[2].t, sync: 'av' },
    taxi: owlOnly[6].t, reveal: { t: ev.reveal, sync: 'av' }, end: { t: ev.end, sync: 'av' },
  };
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, m, chords, chordAt, ev, tanukiItems, owlItems, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
