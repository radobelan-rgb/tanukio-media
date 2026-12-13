// THE FILM (9:16): "Paid by card. Already in my budget app." Real recording in a phone + code overlays.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, EDL } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H;
  const CX = 470;
  const C = { bg: '#EEF7F2', bg2: '#D7EDE2', green: '#0F6B52', ink: '#10231C', red: '#D23B3B', white: '#FFFFFF' };
  const FR = {};
  const tw = (t, a, b, e = ease.outCubic) => e(clamp((t - a) / (b - a), 0, 1));
  function txt(ctx, s, x, y, { size = 60, font = 'IX', color = C.ink, align = 'center' } = {}) { ctx.save(); ctx.font = `${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y); ctx.restore(); }
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 3) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
  const srcFrame = (t) => { for (const [a, b, f] of EDL) if (t < b) return f + Math.floor((t - a) * 30 + 1e-6); const l = EDL[EDL.length - 1]; return l[2] + Math.floor((l[1] - l[0]) * 30) - 1; };
  function phone(ctx, img, cx, cy, h) {
    const sh = h - 24, k = sh / 1920, sw = 1080 * k, w = sw + 24;
    ctx.save(); ctx.shadowColor = 'rgba(15,60,45,0.28)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
    rr(ctx, cx - w / 2, cy - h / 2, w, h, 64, '#121614'); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect(cx - sw / 2, cy - sh / 2, sw, sh, 52); ctx.clip(); if (img) ctx.drawImage(img, cx - sw / 2, cy - sh / 2, sw, sh); ctx.restore();
    return { x: cx - sw / 2, y: cy - sh / 2, k };
  }
  function box(ctx, m, t, t0, [x0, y0, x1, y1], t1 = 99) {
    if (t < t0 || t > t1) return;
    const p = tw(t, t0, t0 + 0.25, ease.outBack), pu = pulse(t, t0, 6);
    ctx.save(); ctx.strokeStyle = C.green; ctx.lineWidth = 8 + 6 * pu; ctx.globalAlpha = clamp(p, 0, 1);
    ctx.beginPath(); ctx.roundRect(m.x + x0 * m.k - 8, m.y + y0 * m.k - 8, (x1 - x0) * m.k + 16, (y1 - y0) * m.k + 16, 22); ctx.stroke(); ctx.restore();
  }
  function tap(ctx, m, t, t0, [x, y]) {
    if (t < t0 - 0.15 || t > t0 + 0.45) return;
    const X = m.x + x * m.k, Y = m.y + y * m.k, p = clamp((t - t0) / 0.45, 0, 1), pre = clamp((t - t0 + 0.15) / 0.15, 0, 1);
    ctx.save(); ctx.fillStyle = `rgba(15,107,82,${0.35 * (1 - p)})`; ctx.beginPath(); ctx.arc(X, Y, 30 + 60 * p, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${0.9 * pre * (1 - p)})`; ctx.strokeStyle = `rgba(16,35,28,${0.8 * pre * (1 - p)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X, Y, 26, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function headline(ctx, t) {
    let a, b, t0;
    if (t < ev.check) { a = 'Paid by card.'; b = 'My budget app caught it.'; t0 = -1; }
    else if (t < ev.cat) { a = 'Nothing is saved'; b = 'until I confirm it.'; t0 = ev.check; }
    else if (t < ev.home) { a = 'I pick the category.'; b = 'Save.'; t0 = ev.cat; }
    else if (t < ev.end) { a = 'No bank login.'; b = 'No typing.'; t0 = ev.home; }
    else return;
    const p = t0 < 0 ? 1 : tw(t, t0, t0 + 0.22, ease.outBack);
    ctx.save(); ctx.translate(CX, 320); ctx.scale(0.85 + 0.15 * p, 0.85 + 0.15 * p);
    txt(ctx, a, 0, -8, { size: 70 }); txt(ctx, b, 0, 66, { size: 58, color: C.green }); ctx.restore();
  }
  function cardProp(c, [x, y]) {
    c.save(); c.translate(x, y); c.rotate(-0.3); rr(c, -70, -45, 140, 90, 12, '#1E6FD9'); c.fillStyle = '#F2C94C'; c.fillRect(-48, -14, 30, 24); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(-48, 22, 90, 8); c.restore();
  }
  function scene(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.bg); g.addColorStop(1, C.bg2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    headline(ctx, t);
    const toEnd = tw(t, ev.end, ev.end + 0.45, ease.inOutCubic);
    const drift = 1 + 0.06 * Math.min(t, ev.end) / ev.end;
    const z = tw(t, ev.zoomIn, ev.zoomIn + 0.35, ease.inOutCubic) * (1 - tw(t, ev.zoomOut, ev.zoomOut + 0.35, ease.inOutCubic));
    const h = lerp(lerp(1040 * drift, 1380, z), 600, toEnd), cy = lerp(lerp(960, 1110, z), 1070, toEnd), cx = lerp(CX + 60, CX + 60, toEnd);
    const img = FR[srcFrame(t)];
    const m = phone(ctx, img, cx, cy, h);
    if (t < ev.end) {
      box(ctx, m, t, ev.check, [30, 1210, 1050, 1540], ev.confirm);
      tap(ctx, m, t, ev.confirm, [249, 1443]);
      tap(ctx, m, t, ev.cat, [321, 969]);
      tap(ctx, m, t, ev.save, [540, 1755]);
      box(ctx, m, t, ev.spend, [30, 370, 1050, 570]);
    }
    // the bank notification drops in, then flies into the To-check card
    if (t >= ev.pay && t < ev.cardIn + 0.35) {
      const p = tw(t, ev.pay, ev.pay + 0.3, ease.outBack), f = tw(t, ev.cardIn - 0.1, ev.cardIn + 0.3, ease.inCubic);
      const y = lerp(lerp(380, 540, p), m.y + 1300 * m.k, f), sc = lerp(1, 0.55, f);
      ctx.save(); ctx.globalAlpha = 1 - f * 0.9; ctx.translate(CX + 60, y); ctx.scale(sc, sc);
      ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
      rr(ctx, -400, -80, 800, 160, 36, C.white); ctx.shadowColor = 'transparent';
      rr(ctx, -370, -50, 100, 100, 24, '#1E6FD9'); ctx.fillStyle = '#F2C94C'; ctx.fillRect(-345, -18, 30, 24);
      txt(ctx, 'Demo Bank · now', -245, -12, { size: 34, font: 'IB', color: '#5B6B64', align: 'left' });
      txt(ctx, '€25.31 at GREENLEAF', -245, 42, { size: 46, color: C.ink, align: 'left' });
      ctx.restore();
    }
    // result label
    if (t >= ev.spend && t < ev.end) {
      const p = tw(t, ev.spend + 0.15, ev.spend + 0.45, ease.outBack);
      ctx.save(); ctx.translate(m.x + 860 * m.k, m.y + 330 * m.k); ctx.scale(p, p); rr(ctx, -120, -42, 240, 84, 42, C.red); txt(ctx, '−€25.31', 0, 15, { size: 44, color: C.white }); ctx.restore();
    }
    // end card
    if (t >= ev.end) {
      const p = tw(t, ev.end, ev.end + 0.35, ease.outBack);
      ctx.save(); ctx.translate(CX, 250 - (1 - p) * 60); rr(ctx, -400, 0, 800, 400, 44, C.green);
      txt(ctx, 'Tanukio', 0, 120, { size: 104, color: C.white }); txt(ctx, 'free on Android', 0, 190, { size: 46, font: 'IB', color: '#CFEDE0' });
      txt(ctx, 'Card payments + receipts.', 0, 280, { size: 50, color: C.white }); txt(ctx, 'No account. No bank login.', 0, 340, { size: 40, font: 'IB', color: '#CFEDE0' }); ctx.restore();
      if (t >= ev.cta) { const q = tw(t, ev.cta, ev.cta + 0.3, ease.outBack), pu = 0.03 * Math.sin((t - ev.cta) * 6); ctx.save(); ctx.translate(CX, 720); ctx.scale(q + pu, q + pu); rr(ctx, -300, -58, 600, 116, 58, C.ink); txt(ctx, 'Comment SCAN for the link', 0, 15, { size: 40, color: C.white }); ctx.restore(); }
    }
    // tanuki
    let o = { expr: 'confident', pose: 'hold', prop: cardProp };
    if (t >= ev.cardIn) o = { expr: 'sly', pose: 'point', look: 0.7 };
    if (t >= ev.home) o = { expr: 'proud', pose: 'proud' };
    if (t >= ev.end) o = { expr: 'proud', pose: 'wave' };
    const hop = Math.sin(clamp((t - ev.pay + 0.25) / 0.5, 0, 1) * Math.PI) * 40;
    Ch.tanuki(ctx, { x: 150 + 25 * Math.sin(t * 2.2), y: 1500 - hop, s: 0.5, blink: (t % 3.1) < 0.12 ? 1 : 0, ...o });
  }
  Studio.film({
    fadeOut: 0, post: { paper: 0, vignette: 0.06, grain: 0 },
    async init() {
      await Studio.loadFont('IX', 'assets/Inter-ExtraBold.otf', 800); await Studio.loadFont('IB', 'assets/Inter-Bold.otf', 700);
      const need = new Set(); for (let i = 0; i < S.DURATION * 30; i++) need.add(srcFrame(i / 30));
      await Promise.all([...need].map(async (f) => { FR[f] = await Studio.loadImage('assets/fr/' + f + '.jpg'); }));
    },
    draw(ctx, t) { scene(ctx, t); if (t > ev.reset) { ctx.save(); ctx.globalAlpha = tw(t, ev.reset, S.DURATION - 0.05, ease.inOutQuad); scene(ctx, 0); ctx.restore(); } },
  });
})();
