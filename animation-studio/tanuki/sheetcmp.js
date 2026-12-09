// Comparison with the Character Master Sheet front view: reference (top left), code character (top right),
// 50% overlay (bottom left), head close-ups reference / code (bottom right),
// the sheet's expressions row with the code's `expr` presets under it (bottom).
(function () {
  const G = globalThis.G, Ch = globalThis.Ch, Studio = globalThis.Studio;
  let ref, exp;
  const U = 1.75;              // tanuki units per sheet-front pixel
  const FX = 133, FY = 409.5;  // feet of the reference character, in sheet-front pixels
  const face = { expr: 'confident' };
  Studio.film({
    async init() { ref = await Studio.loadImage('assets/sheet-front.png'); exp = await Studio.loadImage('assets/sheet-expressions.png'); },
    post: { paper: 0, vignette: 0, grain: 0 },
    draw(ctx, t) {
      G.bg(ctx, '#E9E5DD');
      const a = 1.75, W = 300 * a;
      // row 1: reference | code
      ctx.drawImage(ref, 0, 0, 300, 425, 8, 8, W, 425 * a);
      Ch.tanuki(ctx, { x: 545 + FX * a, y: 8 + FY * a, s: a / U, ...face });
      // row 2 left: overlay
      const oy = 770;
      Ch.tanuki(ctx, { x: 8 + FX * a, y: oy + FY * a, s: a / U, ...face, shadow: false });
      ctx.save(); ctx.globalAlpha = 0.5; ctx.drawImage(ref, 0, 0, 300, 425, 8, oy, W, 425 * a); ctx.restore();
      // row 2 right: head close-ups
      const h = 2.35, hx = 545;
      ctx.drawImage(ref, 28, 0, 220, 160, hx, oy, 220 * h, 160 * h);
      ctx.save(); ctx.beginPath(); ctx.rect(hx, oy + 160 * h + 6, 220 * h, 160 * h); ctx.clip();
      Ch.tanuki(ctx, { x: hx + (FX - 28) * h, y: oy + 160 * h + 6 + FY * h, s: h / U, ...face, shadow: false });
      ctx.restore();
      // sheet expressions
      ctx.drawImage(exp, 0, 0, 1536, 250, 0, 1535, 1080, 250 * 1080 / 1536);
      // the same six expressions drawn by the code (Ch.tanuki `expr` presets)
      ['confident', 'sly', 'proud', 'deadpan', 'realization', 'disappointed'].forEach((e, i) => {
        ctx.save(); ctx.beginPath(); ctx.rect(i * 176 + 12, 1716, 176, 196); ctx.clip();
        Ch.tanuki(ctx, { x: i * 176 + 100, y: 2010, s: 0.37, expr: e, shadow: false });
        ctx.restore();
      });
    },
  });
})();
