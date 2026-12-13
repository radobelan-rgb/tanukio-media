// TANUKIO — "Paid by card. Already in my budget app." (9:16, 10.7 s). Real screen recording (Tanukio 1.2.1,
// emulator, demo data) cut into 4 segments, played at real speed; overlays + tanuki in code.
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
  const DURATION = 10.3;
  // edit list: [outStart, outEnd, srcFrameAtOutStart] (30 fps source, real speed)
  const EDL = [[0, 2.6, 120], [2.6, 3.33, 506], [3.33, 3.9, 538], [3.9, 5.0, 700], [5.0, 7.9, 846]];
  const ev = {
    pay: 0.5, cardIn: 1.4, check: T(1, 1), confirm: 3.07, cat: 4.17, zoomIn: 2.75, zoomOut: 5.75, save: 5.33, home: 5.97, spend: 6.3,
    end: 7.9, cta: 8.25, reset: DURATION - 0.35,
  };
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' }, Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' },
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F1' }, G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' },
  }, [[0, 0, 4, 'C'], [1, 0, 4, 'Am'], [2, 0, 4, 'F'], [3, 0, 4, 'G'], [4, 0, 4, 'C'], [5, 0, 2, 'C']]);
  const markers = { pay: { t: ev.pay, sync: 'a' }, card: { t: ev.cardIn, sync: 'a' }, end: { t: ev.end, sync: 'av' } };
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, m, chords, chordAt, ev, EDL, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
