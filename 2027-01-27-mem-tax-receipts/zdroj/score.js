(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const clock = MU.makeClock({ bpm: 120, offset: 0 });
  const FORMAT = '4:5', [W, H] = U.formatSize(FORMAT);
  const SCORE = { FPS: 30, FORMAT, STYLE: 'flat', W, H, SAFE: U.safeArea(W, H), DURATION: 2, clock, T: clock.T, BEAT: clock.BEAT, markers: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
