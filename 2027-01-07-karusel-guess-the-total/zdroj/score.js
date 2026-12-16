// Static 2-slide carousel (4:5): t < 1 = slide 1 (guess), t >= 1 = slide 2 (answer).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const FPS = 30, FORMAT = '4:5';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = MU.makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT } = clock;
  const DURATION = 2;
  const items = [['Milk 1 L ×2', 2.18], ['Bread', 1.89], ['Eggs ×10', 2.99], ['Chicken breast 600 g', 6.49], ['Pasta 500 g ×2', 1.98], ['Cheese 400 g', 3.79], ['Tomatoes 1 kg', 2.49], ['Bananas 1 kg', 1.49], ['Coffee 500 g', 6.99], ['Toilet paper ×8', 3.95]];
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, items, markers: {}, S: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
