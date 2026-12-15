// TANUKIO — "Same €80 food budget. One of them kept 'popping in'." (9:16, 15.5 s, 120 BPM half-time)
// Both do the same €70 weekly shop. Tanuki adds one €3.20 milk and scans it (€6.80 left); the owl pops in every day (+€53).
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
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const dayT = days.map((_, i) => (i === 0 ? 0 : T(0, 1) + i * 2 * 0.5)); // MON 0, TUE 1.5, WED 2.5 ... SUN 6.5
  const big = T(0, 1);
  const tanukiItems = [
    { t: big, eur: 70, kind: 'big', label: 'WEEKLY SHOP €70' },
    { t: dayT[3], eur: 3.2, kind: 'milk', label: 'MILK €3.20' },
  ];
  const owlItems = [
    { t: big, eur: 70, kind: 'big', label: 'WEEKLY SHOP €70' },
    { t: dayT[1], eur: 6.4, kind: 'small', label: 'JUST POPPING IN €6.40', col: '#E58E3C' },
    { t: dayT[2], eur: 11.2, kind: 'small', label: 'SNACKS €11.20', col: '#D86B8A' },
    { t: dayT[3], eur: 4.9, kind: 'small', label: 'BREAD €4.90', col: '#C9874A' },
    { t: dayT[4], eur: 14.3, kind: 'small', label: 'WINE + CHIPS €14.30', col: '#9B6BD0' },
    { t: dayT[5], eur: 7.5, kind: 'small', label: 'ICE CREAM €7.50', col: '#5DA9E9' },
    { t: dayT[6], eur: 8.7, kind: 'small', label: 'SUNDAY TREATS €8.70', col: '#7FB069' },
  ];
  const ev = {
    scanIn: dayT[3] + 0.25, scanOut: dayT[3] + 2.25, nope: T(3, 0.5), nopeOut: T(4, 0),
    breath: [T(4, 2), T(4, 3)], reveal: T(4, 3), bubble: T(5, 0),
    end: T(6, 2), cta: T(6, 2), reset: DURATION - 0.45,
  };
  const { chords, chordAt } = makeChords(clock, {
    Fmaj7: { notes: ['F3', 'A3', 'C4', 'E4'], bass: 'F1' }, Em7: { notes: ['E3', 'G3', 'B3', 'D4'], bass: 'E1' },
    Dm7: { notes: ['D3', 'F3', 'A3', 'C4'], bass: 'D2' }, Cmaj7: { notes: ['C3', 'E3', 'G3', 'B3'], bass: 'C2' },
  }, [[0, 0, 4, 'Fmaj7'], [1, 0, 4, 'Em7'], [2, 0, 4, 'Dm7'], [3, 0, 4, 'Cmaj7'], [4, 0, 4, 'Fmaj7'], [5, 0, 4, 'Em7'], [6, 0, 4, 'Dm7'], [7, 0, 4, 'Cmaj7']]);
  const markers = { first: { t: big, sync: 'av' }, reveal: { t: ev.reveal, sync: 'av' }, end: { t: ev.end, sync: 'v' } };
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, m, chords, chordAt, ev, days, dayT, tanukiItems, owlItems, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
