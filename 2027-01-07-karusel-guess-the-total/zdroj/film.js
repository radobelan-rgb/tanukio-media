(function () {
  const G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const W = G.W, H = G.H;
  const C = { bg: '#F7F3EA', green: '#0F6B52', ink: '#10231C', muted: '#5E6F68', red: '#D23B3B', white: '#FFFFFF', paper: '#FFFDF6', mint: '#E6F3EC' };
  const IMG = {};
  function txt(ctx, s, x, y, { size = 60, font = 'IX', color = C.ink, align = 'center' } = {}) { ctx.font = `${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y); }
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 3) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
  const total = S.items.reduce((a, b) => a + b[1], 0);
  function receipt(ctx, ans) {
    const x = 450, y = 245, w = 580, h = 870;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(0.025); ctx.translate(-w / 2, -h / 2);
    ctx.shadowColor = 'rgba(0,0,0,0.15)'; ctx.shadowBlur = 24; ctx.fillStyle = C.paper;
    ctx.beginPath(); ctx.moveTo(0, 0); for (let i = 0; i <= 20; i++) ctx.lineTo(i * w / 20, i % 2 ? 12 : 0); ctx.lineTo(w, h); for (let i = 20; i >= 0; i--) ctx.lineTo(i * w / 20, h - (i % 2 ? 12 : 0)); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent';
    txt(ctx, 'MARKET', w / 2, 82, { size: 46, font: 'IX' }); txt(ctx, 'Weekly shop · 07.01.2027', w / 2, 124, { size: 24, font: 'IB', color: C.muted });
    ctx.setLineDash([10, 8]); ctx.strokeStyle = '#C9C3B5'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(30, 150); ctx.lineTo(w - 30, 150); ctx.stroke();
    S.items.forEach(([n, p], i) => { const yy = 205 + i * 56; txt(ctx, n, 36, yy, { size: 30, font: 'IB', align: 'left' });
      if (ans) txt(ctx, '€' + p.toFixed(2), w - 36, yy, { size: 30, font: 'IB', align: 'right' }); else rr(ctx, w - 150, yy - 28, 114, 36, 8, '#E4DED0'); });
    ctx.beginPath(); ctx.moveTo(30, 770); ctx.lineTo(w - 30, 770); ctx.stroke(); ctx.setLineDash([]);
    txt(ctx, 'TOTAL', 36, 818, { size: 46, align: 'left' });
    if (ans) { rr(ctx, w - 250, 766, 220, 72, 16, C.green); txt(ctx, '€' + total.toFixed(2), w - 140, 818, { size: 46, color: C.white }); }
    else { rr(ctx, w - 250, 766, 220, 72, 16, C.red); txt(ctx, '€??.??', w - 140, 818, { size: 46, color: C.white }); }
    ctx.restore();
  }
  const phone = (c, [x, y]) => { c.fillStyle = '#1B1A1F'; c.beginPath(); c.roundRect(x - 34, y - 66, 68, 124, 12); c.fill(); c.fillStyle = '#F4F1EA'; c.fillRect(x - 27, y - 57, 54, 104); };
  function slide1(ctx) {
    txt(ctx, '10 items.', 40, 130, { size: 84, align: 'left' }); txt(ctx, 'Guess the total.', 40, 214, { size: 72, color: C.green, align: 'left' });
    receipt(ctx, false);
    Ch.tanuki(ctx, { x: 215, y: 1105, s: 0.62, expr: 'sly', pose: 'point', look: 0.6 });
    rr(ctx, 40, 1150, 1000, 100, 50, C.ink); txt(ctx, 'Comment your guess, then swipe →', W / 2, 1215, { size: 44, color: C.white });
  }
  function slide2(ctx) {
    txt(ctx, '€' + total.toFixed(2) + '.', 40, 130, { size: 84, align: 'left' }); txt(ctx, 'Closer than you thought?'.replace('?', '.'), 40, 214, { size: 64, color: C.green, align: 'left' });
    receipt(ctx, true);
    const e = IMG.scan, ew = 400, eh = e.height * ew / e.width, cx = 225, cy = 410;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.03); ctx.shadowColor = 'rgba(15,60,45,0.25)'; ctx.shadowBlur = 24; rr(ctx, -ew / 2 - 12, -eh / 2 - 12, ew + 24, eh + 24, 32, '#121614'); ctx.shadowColor = 'transparent';
    ctx.save(); ctx.beginPath(); ctx.roundRect(-ew / 2, -eh / 2, ew, eh, 22); ctx.clip(); ctx.drawImage(e, -ew / 2, -eh / 2, ew, eh); ctx.restore();
    rr(ctx, -170, eh / 2 + 24, 340, 56, 28, C.green); txt(ctx, 'Scanned. No typing.', 0, eh / 2 + 62, { size: 30, color: C.white }); ctx.restore();
    Ch.tanuki(ctx, { x: 215, y: 1105, s: 0.62, expr: 'proud', mouth: 'grin', pose: 'hold', prop: phone });
    rr(ctx, 40, 1150, 1000, 100, 50, C.ink); txt(ctx, 'What would this cost where you live?', W / 2, 1215, { size: 42, color: C.white });
    txt(ctx, 'Example prices', 1040, 1325, { size: 24, font: 'IB', color: C.muted, align: 'right' });
  }
  Studio.film({
    fadeOut: 0, post: { paper: 0, vignette: 0.04, grain: 0 },
    async init() { await Studio.loadFont('IX', 'assets/Inter-ExtraBold.otf', 800); await Studio.loadFont('IB', 'assets/Inter-Bold.otf', 700); IMG.scan = await Studio.loadImage('assets/scan.png'); },
    draw(ctx, t) { ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H); if (t < 1) slide1(ctx); else slide2(ctx); },
  });
})();
