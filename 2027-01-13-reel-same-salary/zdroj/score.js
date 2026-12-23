// "Same €2,100 salary. One is broke by day 9." — one timeline for picture and sound.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30, FORMAT = '9:16', STYLE = 'flat';
  const clock = makeClock({ bpm: 120, offset: 0 }); // beat 0.5 s, bar 2 s
  const { T, BEAT } = clock;
  const DURATION = 17;
  const PAY = 2100, BILLS = 1240, FREE = PAY - BILLS; // 860
  const DAILY = 28;

  const ev = { land: 0.25, pull: 1.0, bills: 1.5, laugh: 2, laughEnd: 3.7, days: 4, meteor: 8.4, day9: 8.6, impact: 9, paid: 9.75,
    line1: 11, line2: 11.5, card: 13.5, rewind: 15.6, day1: 16.4 };
  const buys = [
    { t: 4, amount: 320, item: 'plane', label: 'TRIP €320' },
    { t: 5, amount: 190, item: 'headphones', label: 'HEADPHONES €190' },
    { t: 6, amount: 140, item: 'sneaker', label: 'SNEAKERS €140' },
    ...['cup', 'burger', 'bag', 'pizza', 'gift', 'popcorn'].map((item, i) => ({ t: 7 + i * 0.25, amount: i < 4 ? 42 : 41, item, small: true, label: 'LITTLE THINGS €250' })),
  ];
  const ticks = [];
  for (let d = 1; d <= 8; d++) ticks.push({ t: ev.days + (d - 1) * 0.5625, day: d });

  const S = { hook: [0, 1], split: [1, 4], spend: [4, 8.5], breath: [8.5, 9], crash: [9, 11], reveal: [11, 13.5], card: [13.5, 15.6], loop: [15.6, 17] };
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['G3', 'C4', 'E4', 'B4'], bass: 'C2' }, D: { notes: ['F#3', 'A3', 'D4', 'E4'], bass: 'D2' },
    Em: { notes: ['G3', 'B3', 'E4', 'F#4'], bass: 'E2' }, G: { notes: ['G3', 'B3', 'D4', 'A4'], bass: 'G1' },
    Am: { notes: ['A3', 'C4', 'E4', 'G4'], bass: 'A1' }, Cm: { notes: ['G3', 'C4', 'Eb4', 'A4'], bass: 'C2' },
  }, [[0, 0, 4, 'G'], [1, 0, 4, 'C'], [2, 0, 4, 'Em'], [3, 0, 4, 'C'], [4, 0, 1, 'Am'], [4, 2, 2, 'Cm'], [5, 0, 3, 'Cm'], [5, 3, 1, 'G'], [6, 0, 3, 'G'], [6, 3, 1, 'C'], [7, 0, 3, 'C'], [7, 3, 1, 'D'], [8, 0, 2, 'D']]);
  const markers = { land: ev.land, split: ev.bills, trip: { t: 4, sync: 'a' }, day9: ev.day9, impact: { t: ev.impact, sync: 'av' }, paid: ev.paid, reveal: { t: ev.line2, sync: 'av' }, card: ev.card, loop: ev.day1 };
  const [W, H] = U.formatSize(FORMAT);
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE: U.safeArea(W, H), DURATION, clock, T, BEAT, S, m, chords, chordAt, ev, buys, ticks, markers, PAY, BILLS, FREE, DAILY };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
