// Expression sheet: the 6 faces of the Character Master Sheet (Ch.tanuki `expr` presets) with fitting body poses,
// plus talking and santa holding a gift.
(function () {
  const G = globalThis.G, Ch = globalThis.Ch, Studio = globalThis.Studio;
  // small wrapped gift, drawn in character units around the anchor returned / passed by Ch.tanuki (pose 'hold')
  const gift = (ctx, [x, y]) => {
    G.rrect(ctx, x - 54, y - 30, 108, 76, 6, { fill: '#D23B32', lw: 4.5, seed: 31, amp: 0.5 });
    G.rrect(ctx, x - 60, y - 46, 120, 28, 6, { fill: '#E2493F', lw: 4.5, seed: 32, amp: 0.5 });
    G.rrect(ctx, x - 9, y - 46, 18, 92, 2, { fill: '#F6E7B4', lw: 3, seed: 33, amp: 0.3 });
    for (const sd of [-1, 1]) G.shape(ctx, [[x, y - 48], [x + sd * 14, y - 74], [x + sd * 34, y - 70], [x + sd * 30, y - 52]], { fill: '#F6E7B4', lw: 3.5, seed: 34 + sd, amp: 0.4 });
    G.ellipse(ctx, x, y - 50, 8, 7, { fill: '#F6E7B4', lw: 3, seed: 36, amp: 0.2 });
  };
  const cells = [
    { expr: 'confident', label: 'neutral confident', pose: 'neutral' },
    { expr: 'sly', label: 'sly smirk', pose: 'point' },
    { expr: 'proud', label: 'proud / victorious', pose: 'proud' },
    { expr: 'deadpan', label: 'sarcastic deadpan', pose: 'crossed' },
    { expr: 'realization', label: 'blank realization', pose: { shL: 12, shR: 12, headY: 4, headRot: 0.04, tail: -0.5, bristle: 0.5, handL: [-178, -214], handR: [150, -208], gripL: 'open', gripR: 'open' } },
    { expr: 'disappointed', label: 'dry disappointment', pose: 'slump' },
    { expr: 'confident', mouth: { open: 0.7, wide: 0.3 }, label: 'talking', pose: 'talk' },
    { expr: 'confident', mouth: 'smile', label: 'santa', santa: true, pose: 'hold', prop: gift },
  ];
  Studio.film({
    post: { paper: 0, vignette: 0, grain: 0 },
    draw(ctx, t) {
      G.bg(ctx, '#E9E5DD');
      cells.forEach((c, i) => {
        const cx = (i % 2) * 530 + 232, cy = Math.floor(i / 2) * 476 + 432;
        Ch.tanuki(ctx, { x: cx, y: cy, s: 0.58, ...c });
        G.text(ctx, c.label, cx + 24, cy + 32, { size: 27, align: 'center' });
      });
    },
  });
})();
