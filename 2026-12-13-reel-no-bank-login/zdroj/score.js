// TANUKIO — "This budget app never asks for your bank login." (9:16, ~10.6 s)
// Bank-login form (typing a password) gets crossed out → shutter on a real receipt → real Tanukio scan
// screen with the read fields → real Home screen → end card. One timeline for music and picture.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = '9:16';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT, BAR } = clock;
  const DURATION = T(5) + 1.6; // 11.6 s; the last 0.3 s fades back to the first frame (loop)

  const ev = {
    typeStart: T(0, 0.5),
    nope: T(1, 0), // red cross slams on the bank form
    receiptIn: T(1, 1),
    shutter: T(1, 3), // camera flash on the receipt
    phoneIn: T(2, 0), // real scan screen
    amount: T(2, 1), // highlight EUR 25.31
    merchant: T(2, 2), // highlight GREENLEAF
    category: T(2, 3),
    home: T(3, 0), // real Home screen: Remaining €531.30
    end: T(4, 0), // end card
    cta: T(4, 0.5),
    totalRing: T(1, 2.2), // the receipt total gets a ring before the flash
    reset: T(5) + 1.3,
  };
  // the password typed into the bank form, one dot per 8th
  const keys = Array.from({ length: 6 }, (_, i) => ({ t: ev.typeStart + i * BEAT / 2, i }));

  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' },
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F1' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' },
    Fmaj7: { notes: ['A3', 'C4', 'E4'], bass: 'F1' },
  }, [[0, 0, 4, 'Am'], [1, 0, 4, 'F'], [2, 0, 4, 'C'], [3, 0, 4, 'G'], [4, 0, 4, 'Fmaj7'], [5, 0, 2, 'C']]);

  const markers = {
    nope: { t: ev.nope, sync: 'av' },
    shutter: { t: ev.shutter, sync: 'av' },
    phone: T(2),
    home: { t: ev.home, sync: 'a' },
    end: { t: ev.end, sync: 'av' },
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, m, chords, chordAt, ev, keys, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
