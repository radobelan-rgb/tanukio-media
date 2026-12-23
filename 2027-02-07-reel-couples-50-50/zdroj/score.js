// "They split 50/50. One has €500 left." One timeline for picture and sound.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30, FORMAT = '9:16', STYLE = 'flat';
  const clock = makeClock({ bpm: 120, offset: 0 }); // beat 0.5 s, bar 2 s
  const { T, BEAT } = clock;
  const DURATION = 20;
  const PAY_O = 4000, PAY_T = 2000;
  // every bill: chopped at t, the two pieces reach the towers at t + 0.7
  const bills = [
    { t: 0.5, name: 'RENT + BILLS', icon: 'house', total: 1800, o: 900, k: 900 },
    { t: 3, name: 'FOOD', icon: 'burger', total: 600, o: 300, k: 300 },
    { t: 5, name: 'TRIP', icon: 'plane', total: 600, o: 300, k: 300 },
    { t: 11, name: 'ALL BILLS', icon: 'house', total: 3000, o: 2000, k: 1000, income: true },
  ];
  bills.forEach((b) => { b.in = b.t - 0.8; b.hit = b.t + 0.7; });
  const ev = { ask: 6.1, askEnd: 7.35, point1: 7.5, point2: 8, back: 10, half: 11.75, fine: 9, fineEnd: 9.85, bubble: 14, bubbleEnd: 15.8, signs: 16, cta: 16.5, reset: 19.2 };
  const bumps = [16.5, 17, 17.5, 18, 18.5, 19];
  const S = { hook: [0, 2], month: [2, 6], breath: [6, 7.5], point: [7.5, 10], income: [10, 14], catch: [14, 16], signs: [16, 19.2], loop: [19.2, 20] };
  const { chords, chordAt } = makeChords(clock, {
    F: { notes: ['A3', 'C4', 'E4', 'G4'], bass: 'F1' }, Dm: { notes: ['F3', 'A3', 'C4', 'E4'], bass: 'D2' },
    Gm: { notes: ['F3', 'Bb3', 'D4', 'A4'], bass: 'G1' }, C: { notes: ['E3', 'Bb3', 'D4', 'A4'], bass: 'C2' },
    Bb: { notes: ['F3', 'A3', 'D4', 'G4'], bass: 'Bb1' }, Bbm: { notes: ['F3', 'Ab3', 'Db4', 'G4'], bass: 'Bb1' },
  }, [[0, 0, 4, 'F'], [1, 0, 2, 'Dm'], [1, 2, 2, 'Gm'], [2, 0, 2, 'Gm'], [2, 2, 2, 'C'], [3, 0, 3, 'Bb'], [4, 0, 4, 'Bbm'], [5, 0, 2, 'C'], [5, 3, 1, 'F'], [6, 0, 2, 'F'], [6, 2, 2, 'Dm'], [7, 0, 4, 'Gm'], [8, 0, 2, 'F'], [8, 2, 2, 'Dm'], [9, 0, 2, 'Gm'], [9, 2, 2, 'C']]);
  const markers = { chop1: { t: 0.5, sync: 'av' }, chop2: { t: 3, sync: 'av' }, chop3: { t: 5, sync: 'av' }, ask: ev.ask, point: { t: ev.point2, sync: 'av' }, back: ev.back, chop4: { t: 11, sync: 'av' }, half: ev.half, bubble: ev.bubble, signs: ev.signs, loop: 19.6 };
  const [W, H] = U.formatSize(FORMAT);
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE: U.safeArea(W, H), DURATION, clock, T, BEAT, S, m, chords, chordAt, ev, bills, bumps, markers, PAY_O, PAY_T };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
