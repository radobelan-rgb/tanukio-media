// THE FILM (9:16): "Same bar. Same 4 Fridays. One ordered cola."
// Top: tanuki (code, v13) with a 3-item list; scans the receipt (real Tanukio "Check the expense" screen).
// Bottom: the owl (sprites) buys every −50% deal; his green SAVED counter flips to SPENT at the reveal.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, ev } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H;
  const C = { bg: '#F7F3EA', p1: '#E6F3EC', p2: '#ECE9F3', green: '#0F6B52', ink: '#10231C', muted: '#5E6F68', red: '#D23B3B', white: '#FFFFFF', line: '#3A3F4A', paper: '#FFFDF6' };
  const IMG = {};
  const tw = (t, a, b, e = ease.outCubic) => e(clamp((t - a) / (b - a), 0, 1));
  const P1 = { x: 30, y: 400, w: 1020, h: 560 }, P2 = { x: 30, y: 975, w: 1020, h: 560 };
  const CX = 470, STACK_X = 610, SLOT_W = 150, SLOT_H = 138;
  function txt(ctx, s, x, y, { size = 60, font = 'IX', color = C.ink, align = 'center', alpha = 1 } = {}) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y); ctx.restore();
  }
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 3) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
  const fmt0 = (v) => '€' + Math.round(v);
  const sumAt = (items, t) => items.reduce((s, it) => s + (t >= it.t ? it.eur : 0), 0);
  const lastHit = (items, t) => { let x = -9; for (const it of items) if (t >= it.t) x = it.t; return x; };

  function glass(ctx, x, y, kind, k = 1) { // y = bottom, drawn at scale k
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.strokeStyle = C.line; ctx.lineWidth = 4;
    const liq = { cola: '#5A2E1C', tonic: '#DCEFF0', beer: '#E9A93A', cocktail: '#E8648A', shot: '#C9873A', wine: '#8E2440' }[kind];
    if (kind === 'tea') { rr(ctx, -34, -70, 68, 70, 12, '#FFFFFF', C.line, 4); ctx.beginPath(); ctx.arc(38, -38, 16, -1.3, 1.3); ctx.stroke(); ctx.fillStyle = '#B5652E'; ctx.fillRect(-28, -62, 56, 12); ctx.strokeStyle = 'rgba(90,90,90,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8, -82); ctx.bezierCurveTo(-18, -100, 4, -108, -6, -126); ctx.moveTo(12, -82); ctx.bezierCurveTo(2, -100, 24, -108, 14, -126); ctx.stroke(); ctx.restore(); return; }
    if (kind === 'cocktail') { ctx.beginPath(); ctx.moveTo(-42, -110); ctx.lineTo(42, -110); ctx.lineTo(0, -60); ctx.closePath(); ctx.fillStyle = liq; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, -6); ctx.moveTo(-24, 0); ctx.lineTo(24, 0); ctx.stroke(); ctx.fillStyle = '#7FB069'; ctx.beginPath(); ctx.arc(30, -112, 10, 0, 7); ctx.fill(); ctx.restore(); return; }
    if (kind === 'wine') { ctx.beginPath(); ctx.ellipse(0, -88, 30, 34, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill(); ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.ellipse(0, -88, 28, 32, 0, 0, 7); ctx.clip(); ctx.fillStyle = liq; ctx.fillRect(-30, -86, 60, 40); ctx.restore(); ctx.beginPath(); ctx.moveTo(0, -54); ctx.lineTo(0, -4); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.stroke(); ctx.restore(); return; }
    const h = kind === 'shot' ? 52 : 120, wt = kind === 'shot' ? 26 : 34, wb = kind === 'shot' ? 22 : 28;
    ctx.beginPath(); ctx.moveTo(-wt, -h); ctx.lineTo(wt, -h); ctx.lineTo(wb, 0); ctx.lineTo(-wb, 0); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = liq; ctx.fillRect(-40, -h * (kind === 'beer' ? 0.8 : 0.85), 80, h); if (kind === 'beer') { ctx.fillStyle = '#FFF8E6'; ctx.fillRect(-40, -h, 80, h * 0.2); }
    if (kind === 'cola' || kind === 'tonic') { ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-14 + (i * 13) % 30, -20 - i * 17, 4, 0, 7); ctx.fill(); } }
    ctx.restore(); ctx.stroke();
    if (kind === 'cola' || kind === 'tonic') { ctx.strokeStyle = '#D23B3B'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(8, -h + 30); ctx.lineTo(22, -h - 26); ctx.stroke(); }
    if (kind === 'tonic') { ctx.fillStyle = '#9BC53D'; ctx.beginPath(); ctx.arc(-wt + 4, -h + 2, 14, Math.PI, 0); ctx.fill(); }
    ctx.restore();
  }
  function dropIn(t, t1) { return t < t1 - 0.28 ? null : tw(t, t1 - 0.28, t1, ease.inQuad); }
  function glassesTop(ctx, t, floor) {
    S.tanukiItems.forEach((it, i) => { const f = dropIn(t, it.t); if (f == null) return; const sq = t > it.t ? 1 - 0.12 * Math.exp(-(t - it.t) * 14) : 1;
      ctx.save(); ctx.translate(440 + i * 105, lerp(floor - 560, floor, f)); ctx.scale(1 / sq, sq); glass(ctx, 0, 0, it.kind, 1.05); ctx.restore(); });
  }
  function glassesBottom(ctx, t, floor) {
    S.owlGlasses.forEach((g, i) => { const f = dropIn(t, g.t); if (f == null) return; const row = Math.floor(i / 10), col = i % 10;
      const x = 365 + col * 62 + (row % 2) * 28, y = floor - row * 140; const sq = t > g.t ? 1 - 0.12 * Math.exp(-(t - g.t) * 14) : 1;
      ctx.save(); ctx.translate(x, lerp(y - 560, y, f)); ctx.scale(1 / sq, sq); glass(ctx, 0, 0, g.kind, 0.85); ctx.restore(); });
  }
  function priceTag(ctx, t, it, label, x, y, col = C.ink) {
    const d = t - it.t; if (d < 0 || d > 0.9) return;
    const p = tw(t, it.t, it.t + 0.2, ease.outBack), a = 1 - tw(t, it.t + 0.65, it.t + 0.9, ease.linear);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y - 20 * tw(t, it.t, it.t + 0.9)); ctx.scale(p, p);
    ctx.font = '30px IX'; const w = ctx.measureText(label).width + 34;
    rr(ctx, -w / 2, -28, w, 56, 28, col); txt(ctx, label, 0, 10, { size: 30, color: C.white });
    ctx.restore();
  }
  function headline(ctx, t) {
    if (t >= ev.end) return;
    txt(ctx, 'Same bar. Same 4 Fridays.', CX, 292, { size: 66 });
    txt(ctx, 'Who kept €161?', CX, 358, { size: 56, color: C.green });
  }
  function fridayChip(ctx, t) {
    if (t >= ev.end) return; let k = -1; S.owlItems.forEach((f, i) => { if (t >= f.t - 0.3) k = i; }); if (k < 0) k = 0;
    const lab = t >= ev.reveal ? '4 FRIDAYS LATER' : 'FRI ' + S.FRI[k] + ' JAN';
    const p = 1 + 0.1 * pulse(t, S.owlItems[k].t - 0.3, 8);
    ctx.save(); ctx.translate(CX + 70, 968); ctx.scale(p, p); ctx.font = '34px IX'; const w = ctx.measureText(lab).width + 60;
    rr(ctx, -w / 2, -32, w, 64, 32, C.ink); txt(ctx, lab, 0, 12, { size: 34, color: C.white }); ctx.restore();
  }
  function panel(ctx, P, fill) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.06)'; ctx.shadowBlur = 20; rr(ctx, P.x, P.y, P.w, P.h, 40, fill); ctx.restore(); }
  function tag(ctx, t, P, { label, value, color, sub, subColor, pu = 0, check = false, flip = null }) {
    const x = 672, y = P.y + 34, w = 270, h = 172;
    let sx = 1; if (flip != null) { const k = clamp((t - flip) / 0.3, 0, 1); sx = Math.max(0.02, Math.abs(Math.cos(k * Math.PI))); }
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(sx * (1 + 0.08 * pu), 1 + 0.08 * pu);
    ctx.shadowColor = 'rgba(0,0,0,0.12)'; ctx.shadowBlur = 20; rr(ctx, -w / 2, -h / 2, w, h, 24, C.white); ctx.shadowColor = 'transparent';
    txt(ctx, label, -w / 2 + 24, -h / 2 + 42, { size: 30, font: 'IB', color: C.muted, align: 'left' });
    txt(ctx, value, -w / 2 + 22, 30, { size: 80, color, align: 'left' });
    if (sub) txt(ctx, sub, -w / 2 + 24, h / 2 - 20, { size: 30, font: 'IB', color: subColor || C.muted, align: 'left' });
    if (check) { const r = 26, bx = w / 2 - 6, by = -h / 2 + 6; ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill(); ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx - 11, by); ctx.lineTo(bx - 3, by + 9); ctx.lineTo(bx + 12, by - 9); ctx.stroke(); }
    ctx.restore();
  }
  function bubble(ctx, x, y, lines, t0, t, w = 420, fs = 36) {
    const p = tw(t, t0, t0 + 0.3, ease.outBack), lh = fs * 1.17, h = 34 + lines.length * lh;
    ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
    rr(ctx, -w / 2, -h / 2, w, h, 26, C.white, C.ink, 5);
    ctx.fillStyle = C.white; ctx.beginPath(); ctx.moveTo(-w / 2 + 40, h / 2 - 4); ctx.lineTo(-w / 2 - 10, h / 2 + 40); ctx.lineTo(-w / 2 + 90, h / 2 - 4); ctx.fill();
    lines.forEach((l, i) => txt(ctx, l[0], 0, -h / 2 + 17 + fs + i * lh, { size: fs, color: l[1] || C.ink }));
    ctx.restore();
  }

  const fmt2 = (v) => '€' + (Math.round(v * 100) % 100 ? v.toFixed(2) : Math.round(v));
  function topPanel(ctx, t) {
    panel(ctx, P1, C.p1);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P1.x, P1.y, P1.w, P1.h, 40); ctx.clip();
    const floor = P1.y + P1.h - 34;
    ctx.fillStyle = 'rgba(15,107,82,0.08)'; ctx.fillRect(P1.x, floor, P1.w, 40);
    glassesTop(ctx, t, floor);
    for (const it of S.tanukiItems) priceTag(ctx, t, it, `${it.name} ${fmt2(it.eur)}`, 560, P1.y + 250, C.green);
    let o = { expr: 'confident', pose: 'neutral' };
    if (t >= T(0, 1)) o = { expr: 'confident', mouth: 'smile', pose: 'neutral' };
    if (t >= ev.scanIn) o = { expr: 'sly', pose: 'hold', prop: (c, [x, y]) => { c.fillStyle = '#1B1A1F'; c.beginPath(); c.roundRect(x - 34, y - 66, 68, 124, 12); c.fill(); c.fillStyle = '#F4F1EA'; c.fillRect(x - 27, y - 57, 54, 104); } };
    if (t >= ev.scanOut + 0.3) o = { expr: 'confident', pose: 'neutral', mouth: 'smile' };
    if (t >= ev.reveal) o = { expr: 'proud', mouth: 'grin', pose: 'up' };
    const bounce = t >= ev.reveal && t < ev.end ? 12 * Math.abs(Math.sin((t - ev.reveal) * Math.PI * 2)) : 0;
    Ch.tanuki(ctx, { x: 180, y: floor - bounce, s: 0.58, blink: (t % 2.9) < 0.12 ? 1 : 0, ...o });
    const spent = sumAt(S.tanukiItems, t), rev = t >= ev.reveal;
    tag(ctx, t, P1, { label: rev ? 'Kept:' : 'Spent:', value: rev ? '€161' : fmt2(spent), color: rev ? C.green : C.ink, sub: rev ? '€15 spent' : 'on drinks', subColor: rev ? C.green : C.muted, pu: pulse(t, lastHit(S.tanukiItems, t), 7) + pulse(t, ev.reveal, 7), check: rev });
    if (t >= ev.reveal + 0.3) { const p = tw(t, ev.reveal + 0.3, ev.reveal + 0.55, ease.outBack); ctx.save(); ctx.translate(800, P1.y + 262); ctx.rotate(-0.04); ctx.scale(p, p); rr(ctx, -150, -30, 300, 60, 16, C.green); txt(ctx, '= 1 weekend away', 0, 12, { size: 33, color: C.white }); ctx.restore(); }
    if (t >= ev.bubble && t < ev.end) bubble(ctx, 445, P1.y + 300, [['Still went out.']], ev.bubble, t, 360, 42);
    if (t >= ev.scanIn && t < ev.scanOut + 0.3) {
      if (t < ev.scanIn + 0.15) { ctx.fillStyle = `rgba(255,255,255,${1 - tw(t, ev.scanIn, ev.scanIn + 0.15, ease.linear)})`; ctx.fillRect(P1.x, P1.y, P1.w, P1.h); }
      const q = tw(t, ev.scanIn, ev.scanIn + 0.25, ease.outBack) * (1 - tw(t, ev.scanOut, ev.scanOut + 0.3, ease.inCubic));
      const e = IMG.scan, ew = 400, eh = e.height * ew / e.width;
      ctx.save(); ctx.globalAlpha = clamp(q, 0, 1); ctx.translate(470, P1.y + 230); ctx.scale(q, q);
      ctx.shadowColor = 'rgba(15,60,45,0.25)'; ctx.shadowBlur = 30; rr(ctx, -ew / 2 - 14, -eh / 2 - 14, ew + 28, eh + 28, 40, '#121614'); ctx.shadowColor = 'transparent';
      ctx.save(); ctx.beginPath(); ctx.roundRect(-ew / 2, -eh / 2, ew, eh, 28); ctx.clip(); ctx.drawImage(e, -ew / 2, -eh / 2, ew, eh); ctx.restore();
      if (t >= ev.scanIn + 0.5) { const g = tw(t, ev.scanIn + 0.5, ev.scanIn + 0.7, ease.outBack); ctx.save(); ctx.translate(0, eh / 2 + 52); ctx.scale(g, g); rr(ctx, -235, -30, 470, 60, 30, C.green); txt(ctx, 'Receipt scanned → €3.50 logged', 0, 11, { size: 28, color: C.white }); ctx.restore(); }
      ctx.restore();
    }
    ctx.restore();
  }
  function bottomPanel(ctx, t) {
    panel(ctx, P2, C.p2);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P2.x, P2.y, P2.w, P2.h, 40); ctx.clip();
    const floor = P2.y + P2.h - 34;
    ctx.fillStyle = 'rgba(60,50,110,0.07)'; ctx.fillRect(P2.x, floor, P2.w, 40);
    glassesBottom(ctx, t, floor);
    for (const it of S.owlItems) priceTag(ctx, t, it, `ROUND €${it.eur}`, 470, P2.y + 70, C.red);
    let name = 'f_idle';
    if (t >= T(0, 1)) name = 'f_cheer';
    if (t >= ev.breath[0]) name = 'f_idle';
    if (t >= ev.reveal) name = 'f_shock';
    if ((t % 3.3) < 0.12 && name === 'f_idle') name = 'f_blink';
    const im = IMG[name], h = name === 'f_shock' ? 400 : 420, w = im.width * h / im.height;
    ctx.drawImage(im, 190 + (t >= ev.reveal && t < ev.end ? Math.sin(t * 38) * 5 : 0) - w / 2, floor - h - 4 * Math.abs(Math.sin(t * Math.PI * 2)), w, h);
    const rev = t >= ev.reveal + 0.15, spent = sumAt(S.owlItems, t);
    tag(ctx, t, P2, rev
      ? { label: 'Spent:', value: '€176', color: C.red, sub: 'on drinks', subColor: C.red, flip: ev.reveal }
      : { label: 'Spent:', value: fmt0(spent), color: C.ink, sub: 'on drinks', pu: pulse(t, lastHit(S.owlItems, t), 7), flip: t >= ev.reveal ? ev.reveal : null });
    if (t >= ev.bubble2 && t < ev.end) bubble(ctx, 470, P2.y + 250, [['Dry February?']], ev.bubble2, t, 400, 48);
    ctx.restore();
  }
  function endCard(ctx, t) {
    if (t < ev.end) return;
    const a = tw(t, ev.end, ev.end + 0.15, ease.linear), p = tw(t, ev.end, ev.end + 0.35, ease.outBack);
    ctx.fillStyle = `rgba(247,243,234,${a})`; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(CX, 250 - (1 - p) * 60);
    rr(ctx, -400, 0, 800, 380, 44, C.green);
    txt(ctx, 'Tanukio', 0, 120, { size: 104, color: C.white }); txt(ctx, 'free on Android', 0, 190, { size: 46, font: 'IB', color: '#CFEDE0' });
    txt(ctx, 'Scan receipts. No account.', 0, 300, { size: 50, color: C.white });
    ctx.restore();
    const q = tw(t, ev.end + 0.1, ev.end + 0.5, ease.outCubic);
    { const img = IMG.today, h = 600, sh = h - 24, k = sh / img.height, sw = img.width * k, w = sw + 24, cx = CX + 60, cy = 1080 + (1 - q) * 200;
      ctx.save(); ctx.globalAlpha = q; rr(ctx, cx - w / 2, cy - h / 2, w, h, 64, '#121614');
      ctx.beginPath(); ctx.roundRect(cx - sw / 2, cy - sh / 2, sw, sh, 52); ctx.clip(); ctx.drawImage(img, cx - sw / 2, cy - sh / 2, sw, sh); ctx.restore(); }
    Ch.tanuki(ctx, { x: 190, y: 1440, s: 0.5, expr: 'proud', pose: 'wave' });
    const r = tw(t, ev.cta, ev.cta + 0.3, ease.outBack), pu = 0.03 * Math.sin((t - ev.cta) * 6);
    ctx.save(); ctx.translate(CX, 720); ctx.scale(r + pu, r + pu); rr(ctx, -300, -58, 600, 116, 58, C.ink); txt(ctx, 'Comment SCAN for the link', 0, 15, { size: 40, color: C.white }); ctx.restore();
  }
  function scene(ctx, t) {
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    headline(ctx, t); topPanel(ctx, t); bottomPanel(ctx, t); fridayChip(ctx, t); if (t < ev.end) { txt(ctx, 'Example prices', 62, P2.y + 52, { size: 26, font: 'IB', color: C.muted, align: 'left' }); } endCard(ctx, t);
  }
  Studio.film({
    fadeOut: 0, post: { paper: 0, vignette: 0.05, grain: 0 },
    async init() {
      await Studio.loadFont('IX', 'assets/Inter-ExtraBold.otf', 800); await Studio.loadFont('IB', 'assets/Inter-Bold.otf', 700);
      for (const k of ['scan', 'today', 'f_idle', 'f_shock', 'f_cheer', 'f_tap2', 'f_blink']) IMG[k] = await Studio.loadImage('assets/' + k + '.png');
    },
    draw(ctx, t) {
      scene(ctx, t);
      if (t > ev.reset) { ctx.save(); ctx.globalAlpha = tw(t, ev.reset, S.DURATION - 0.07, ease.inOutQuad); scene(ctx, 0); ctx.restore(); }
    },
  });
})();
