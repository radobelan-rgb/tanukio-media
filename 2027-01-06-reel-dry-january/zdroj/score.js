// TANUKIO — "Same bar. Same 4 Fridays. One ordered cola." (9:16, 15.5 s, 120 BPM)
// Top: tanuki orders one soft drink per Friday (€15 in January); bottom: the owl buys the rounds (€176).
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
  const FRI = [8, 15, 22, 29];
  const tanukiItems = [
    { t: T(0, 1), eur: 4, name: 'COLA', kind: 'cola' },
    { t: T(1, 1), eur: 3.5, name: 'TONIC', kind: 'tonic' },
    { t: T(2, 1), eur: 4, name: 'COLA', kind: 'cola' },
    { t: T(3, 1), eur: 3.5, name: 'TEA', kind: 'tea' },
  ];
  const owlItems = [
    { t: T(0, 1), eur: 38, n: 4 }, { t: T(1, 1), eur: 46, n: 5 }, { t: T(2, 1), eur: 41, n: 4 }, { t: T(3, 1), eur: 51, n: 6 },
  ];
  const KINDS = ['beer', 'cocktail', 'beer', 'shot', 'wine', 'beer'];
  const owlGlasses = []; owlItems.forEach((f, i) => { for (let k = 0; k < f.n; k++) owlGlasses.push({ t: f.t + k * BEAT * 0.25, kind: KINDS[(k + i) % KINDS.length], fri: i }); });
  const ev = {
    scanIn: T(2, 1.5), scanOut: T(3, 0.75), breath: [T(4, 2), T(4, 3)], reveal: T(4, 3), bubble: T(5, 0), bubble2: T(5, 2),
    end: T(6, 2), cta: T(6, 2), reset: DURATION - 0.45,
  };
  const { chords, chordAt } = makeChords(clock, {
    Dm: { notes: ['D4', 'F4', 'A4', 'C5'], bass: 'D2' }, G: { notes: ['D4', 'F4', 'G4', 'B4'], bass: 'G1' },
    C: { notes: ['C4', 'E4', 'G4', 'B4'], bass: 'C2' }, A: { notes: ['C#4', 'E4', 'G4', 'A4'], bass: 'A1' },
  }, [[0, 0, 4, 'Dm'], [1, 0, 4, 'G'], [2, 0, 4, 'C'], [3, 0, 4, 'A'], [4, 0, 4, 'Dm'], [5, 0, 4, 'G'], [6, 0, 4, 'C'], [7, 0, 4, 'A']]);
  const markers = { first: { t: T(0, 1), sync: 'av' }, reveal: { t: ev.reveal, sync: 'av' }, end: { t: ev.end, sync: 'av' } };
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, m, chords, chordAt, ev, FRI, tanukiItems, owlItems, owlGlasses, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
