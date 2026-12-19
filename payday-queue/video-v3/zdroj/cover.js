(function () {
  const Ch = globalThis.Ch, G = globalThis.G, UI = globalThis.UI, Studio = globalThis.Studio;
  const W = G.W, H = G.H;
  const phone = (c, [px, py]) => { c.save(); c.translate(px + 10, py - 30); c.rotate(0.12);
    c.fillStyle = '#1E2A26'; c.beginPath(); c.roundRect(-62, -110, 124, 220, 20); c.fill();
    c.fillStyle = '#8FD3F4'; c.beginPath(); c.roundRect(-52, -98, 104, 196, 12); c.fill(); c.restore(); };
  Studio.film({ duration: 3, fadeIn: 0, fadeOut: 0, draw(ctx, t) {
    ctx.fillStyle = '#1B2A3A'; ctx.fillRect(0, 0, W, H);
    UI.text(ctx, 'Payday,', W / 2, 560, { size: 150, weight: 800, color: '#FFFFFF', align: 'center' });
    UI.text(ctx, '9:00 a.m.', W / 2, 730, { size: 150, weight: 800, color: '#FFFFFF', align: 'center' });
    // the circle with the tanuki, cut at the bottom by a line
    const cx = W / 2, cy = 1260, r = 400, base = 1530;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, base); ctx.clip(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
    ctx.fillStyle = '#3E6670'; ctx.fillRect(0, 0, W, H);
    Ch.tanuki(ctx, { x: cx - 10, y: base + 170, s: 1.05, pose: 'hold', expr: 'proud', look: 0.3, prop: phone, mouth: { open: 0.5, wide: 0.6 } });
    ctx.restore();
    ctx.fillStyle = '#6FC3D6'; ctx.fillRect(60, base, W - 120, 6);
    UI.text(ctx, 'Watch', 90, base + 90, { size: 46, weight: 700, color: '#AEB8CC', align: 'left' });
    UI.text(ctx, 'tanukio', W - 90, base + 90, { size: 46, weight: 900, color: '#FFFFFF', align: 'right' });
  } });
})();
