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
    phoneIn: 0.9,
    b1: 1.3,   // me: So, how bad is it?
    b2: 2.4,   // Delivery: 7 times.
    b3: 3.4,   // The courier is asking...
    b4: 5.0,   // me: And the total?
    b5: 6.0,   // Not telling. People are going to see this.  (punchline)
    share: 8.1, // real app: card -> Share picture -> share sheet
    scan: 10.0, // (scan shot dropped)
    end: 10.0,  // end card
  };
  // [y0, y1, side] strips from the real exported card (1080x1920)
  const STRIPS = { header: [0, 248], b1: [300, 405, 'r'], b2: [812, 917, 'l'], b3: [940, 1100, 'l'], b4: [1123, 1228, 'r'], b5: [1251, 1411, 'l'] };
  const S = { hook: [0, ev.phoneIn], chat: [ev.phoneIn, ev.share], app: [ev.share, ev.end], end: [ev.end, DURATION] };
  const { chords, chordAt } = makeChords(clock, {
    Fmaj7: { notes: ['A3', 'C4', 'E4'], bass: 'F2' }, Em7: { notes: ['G3', 'B3', 'D4'], bass: 'E2' },
    Dm7: { notes: ['F3', 'A3', 'C4'], bass: 'D2' }, Cmaj7: { notes: ['G3', 'B3', 'E4'], bass: 'C2' },
  }, [[0, 0, 4, 'Fmaj7'], [1, 0, 4, 'Em7'], [2, 0, 4, 'Dm7'], [3, 0, 4, 'Cmaj7'], [4, 0, 4, 'Fmaj7'], [5, 0, 4, 'Fmaj7']]);
  const markers = {
    b2: { t: ev.b2 }, b5: { t: ev.b5 }, share: { t: ev.share, sync: 'v' }, end: { t: ev.end, sync: 'v' },
  };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, ev, markers, STRIPS, captions: [] };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
