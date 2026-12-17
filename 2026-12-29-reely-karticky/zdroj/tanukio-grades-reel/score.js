(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = false;
  const clock = makeClock({ bpm: 90, offset: 0 });
  const { T, BEAT } = clock;
  const DURATION = 13.0;
  const ev = {
    bell: 0.05,
    panels: 1.0,
    cafe: 1.0,
    row2: 1.9,        // A: Loyalty exemplary
    pe: 2.7,          // B: PE excellent
    sprint: 3.9,      // B: Sprint school record
    passed: 5.4,      // A: Budget passed + PASSED stamp
    failed: 6.1,      // B: Budget failed + FAILED stamp + shake
    notes: 7.5,
    bubble: 8.3,
    app: 9.6,
    cta: 10.4,
    reset: 12.5,
  };
  // card rows in card px: [y0, y1, gradeX]  (gradeX: where the grade word starts)
  const ROWS = {
    A: { cafe: [512, 633, 0], loyal: [633, 748, 700], budget: [748, 930, 520], note: [935, 1110, 0] },
    B: { cafe: [482, 600, 0], pe: [600, 770, 700], sprint: [770, 940, 600], budget: [940, 1052, 700], note: [1055, 1235, 0] },
  };
  const REVEAL = {
    A: { cafe: ev.cafe, loyal: ev.row2, budget: ev.passed, note: ev.notes },
    B: { cafe: ev.cafe, pe: ev.pe, sprint: ev.sprint, budget: ev.failed, note: ev.notes + 0.3 },
  };
  const S = { hook: [0, ev.panels], grades: [ev.panels, ev.app], app: [ev.app, DURATION] };
  const { chords, chordAt } = makeChords(clock, {
    Cmaj7: { notes: ['G3', 'B3', 'E4'], bass: 'C2' }, Am7: { notes: ['G3', 'C4', 'E4'], bass: 'A1' },
    Dm7: { notes: ['F3', 'A3', 'C4'], bass: 'D2' }, G7: { notes: ['F3', 'B3', 'D4'], bass: 'G1' },
  }, [[0, 0, 4, 'Cmaj7'], [1, 0, 4, 'Am7'], [2, 0, 4, 'Dm7'], [3, 0, 4, 'G7'], [4, 0, 4, 'Cmaj7'], [5, 0, 4, 'Cmaj7']]);
  const markers = {
    passed: { t: ev.passed, sync: 'v' }, failed: { t: ev.failed, sync: 'v' }, app: { t: ev.app, sync: 'v' },
  };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, ev, markers, ROWS, REVEAL, captions: [] };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
