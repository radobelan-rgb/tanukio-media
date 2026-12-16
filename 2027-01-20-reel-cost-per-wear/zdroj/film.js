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

  function boot(ctx, x, y, col, k = 1, wear = 0, broken = 0) { // one pair, y = bottom
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = 'round';
    for (const dx of [-34, 30]) {
      ctx.save(); ctx.translate(dx, 0);
      ctx.beginPath(); ctx.moveTo(-26, -118); ctx.lineTo(18, -118); ctx.lineTo(20, -46); ctx.quadraticCurveTo(64, -40, 66, -14); ctx.lineTo(66, 0); ctx.lineTo(-28, 0); ctx.closePath();
      ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-28, -122, 48, 14); ctx.strokeRect(-28, -122, 48, 14);
      const so = broken * 0.5; ctx.save(); ctx.translate(66, -2); ctx.rotate(so); ctx.fillStyle = '#2B2622'; ctx.fillRect(-94, -4, 94, 12); ctx.restore();
      if (wear > 0) { ctx.strokeStyle = `rgba(255,255,255,${0.5 * wear})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, -80); ctx.lineTo(4, -70); ctx.moveTo(30, -30); ctx.lineTo(44, -24); ctx.stroke(); }
      if (broken > 0) { ctx.strokeStyle = C.red; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-6, -96); ctx.lineTo(4, -84); ctx.lineTo(-4, -74); ctx.lineTo(6, -62); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
  }
  function snow(ctx, P, t) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 26; i++) { const h = U.hash ? U.hash(i, 7) : ((i * 9301 + 49297) % 233280) / 233280; const h2 = ((i * 7919) % 101) / 101; const x = P.x + 20 + h2 * (P.w - 40), y = P.y + ((h * P.h + t * (40 + 30 * h2)) % P.h); ctx.beginPath(); ctx.arc(x + 8 * Math.sin(t * 2 + i), y, 5 + 3 * h2, 0, 7); ctx.fill(); } }
  function dropIn(t, t1) { return t < t1 - 0.28 ? null : tw(t, t1 - 0.28, t1, ease.inQuad); }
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
    txt(ctx, '€120 boots vs €40 boots.', CX, 290, { size: 62 });
    txt(ctx, 'Same 5 winters. Who paid more?', CX, 356, { size: 50, color: C.green });
  }
  function fridayChip(ctx, t) {
    if (t >= ev.end) return; let k = 0; S.winters.forEach((w, i) => { if (t >= w - 0.3) k = i; });
    const lab = t >= ev.reveal ? '5 WINTERS LATER' : 'WINTER ' + S.YEARS[k];
    const p = 1 + 0.1 * pulse(t, S.winters[k] - 0.3, 8);
    ctx.save(); ctx.translate(CX + 70, 968); ctx.scale(p, p); ctx.font = '34px IX'; const w = ctx.measureText(lab).width + 60;
    rr(ctx, -w / 2, -32, w, 64, 32, C.ink); txt(ctx, '❄ ' + lab, 0, 12, { size: 34, color: C.white }); ctx.restore();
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

  function topPanel(ctx, t) {
    panel(ctx, P1, C.p1);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P1.x, P1.y, P1.w, P1.h, 40); ctx.clip();
    snow(ctx, P1, t);
    const floor = P1.y + P1.h - 34;
    ctx.fillStyle = 'rgba(15,107,82,0.08)'; ctx.fillRect(P1.x, floor, P1.w, 40);
    const it = S.tanukiItems[0], f = dropIn(t, it.t);
    if (f != null) { const sq = t > it.t ? 1 - 0.12 * Math.exp(-(t - it.t) * 14) : 1; const wear = clamp((t - it.t) / (ev.reveal - it.t), 0, 1);
      ctx.save(); ctx.translate(560, lerp(floor - 560, floor, f)); ctx.scale(1.45 / sq, 1.45 * sq); boot(ctx, 0, 0, '#7A4A2A', 1, wear); ctx.restore(); }
    priceTag(ctx, t, it, 'BOOTS €120', 560, P1.y + 250, C.green);
    let o = { expr: 'confident', pose: 'neutral' };
    if (t >= it.t) o = { expr: 'confident', mouth: 'smile', pose: 'neutral' };
    if (t >= ev.scanIn) o = { expr: 'sly', pose: 'hold', prop: (c, [x, y]) => { c.fillStyle = '#1B1A1F'; c.beginPath(); c.roundRect(x - 34, y - 66, 68, 124, 12); c.fill(); c.fillStyle = '#F4F1EA'; c.fillRect(x - 27, y - 57, 54, 104); } };
    if (t >= ev.scanOut + 0.3) o = { expr: 'confident', pose: 'crossed', mouth: 'smile' };
    if (t >= ev.reveal) o = { expr: 'proud', mouth: 'grin', pose: 'up' };
    const bounce = t >= ev.reveal && t < ev.end ? 12 * Math.abs(Math.sin((t - ev.reveal) * Math.PI * 2)) : 0;
    Ch.tanuki(ctx, { x: 180, y: floor - bounce, s: 0.58, blink: (t % 2.9) < 0.12 ? 1 : 0, ...o });
    const spent = sumAt(S.tanukiItems, t), rev = t >= ev.reveal;
    tag(ctx, t, P1, { label: 'Spent:', value: fmt0(spent), color: rev ? C.green : C.ink, sub: rev ? '€0.24 per wear' : '1 pair', subColor: rev ? C.green : C.muted, pu: pulse(t, it.t, 7) + pulse(t, ev.reveal, 7), check: rev });
    if (t >= ev.bubble && t < ev.end) bubble(ctx, 470, P1.y + 200, [['Cheap is only'], ['cheap once.', C.green]], ev.bubble, t, 420, 44);
    if (t >= ev.scanIn && t < ev.scanOut + 0.3) {
      if (t < ev.scanIn + 0.15) { ctx.fillStyle = `rgba(255,255,255,${1 - tw(t, ev.scanIn, ev.scanIn + 0.15, ease.linear)})`; ctx.fillRect(P1.x, P1.y, P1.w, P1.h); }
      const q = tw(t, ev.scanIn, ev.scanIn + 0.25, ease.outBack) * (1 - tw(t, ev.scanOut, ev.scanOut + 0.3, ease.inCubic));
      const e = IMG.scan, ew = 400, eh = e.height * ew / e.width;
      ctx.save(); ctx.globalAlpha = clamp(q, 0, 1); ctx.translate(470, P1.y + 230); ctx.scale(q, q);
      ctx.shadowColor = 'rgba(15,60,45,0.25)'; ctx.shadowBlur = 30; rr(ctx, -ew / 2 - 14, -eh / 2 - 14, ew + 28, eh + 28, 40, '#121614'); ctx.shadowColor = 'transparent';
      ctx.save(); ctx.beginPath(); ctx.roundRect(-ew / 2, -eh / 2, ew, eh, 28); ctx.clip(); ctx.drawImage(e, -ew / 2, -eh / 2, ew, eh); ctx.restore();
      if (t >= ev.scanIn + 0.5) { const g = tw(t, ev.scanIn + 0.5, ev.scanIn + 0.7, ease.outBack); ctx.save(); ctx.translate(0, eh / 2 + 52); ctx.scale(g, g); rr(ctx, -235, -30, 470, 60, 30, C.green); txt(ctx, 'Receipt scanned → €120 logged', 0, 11, { size: 28, color: C.white }); ctx.restore(); }
      ctx.restore();
    }
    ctx.restore();
  }
  function bottomPanel(ctx, t) {
    panel(ctx, P2, C.p2);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P2.x, P2.y, P2.w, P2.h, 40); ctx.clip();
    snow(ctx, P2, t + 3);
    const floor = P2.y + P2.h - 34;
    ctx.fillStyle = 'rgba(60,50,110,0.07)'; ctx.fillRect(P2.x, floor, P2.w, 40);
    const cols = ['#C9874A', '#3C3F46', '#8E2440', '#2F6FB5', '#7FB069'];
    S.owlItems.forEach((it, i) => {
      const f = dropIn(t, it.t); if (f == null) return; const next = S.owlItems[i + 1];
      const br = next ? tw(t, next.t - 0.6, next.t - 0.3) : 0; const old = next ? tw(t, next.t - 0.3, next.t + 0.1, ease.inOutQuad) : 0;
      const pileX = 800 + (i % 2) * 90, pileY = floor - Math.floor(i / 2) * 70 - (i % 2) * 10;
      const x = lerp(560, pileX, old), y = lerp(lerp(floor - 560, floor, f), pileY, old), k = lerp(1.45, 1.0, old);
      ctx.save(); ctx.globalAlpha = 1 - 0.25 * old; boot(ctx, x, y, cols[i], k, 0, Math.max(br, old)); ctx.restore();
    });
    for (const it of S.owlItems) priceTag(ctx, t, it, 'BOOTS €40', 560, P2.y + 150, C.red);
    let name = 'f_idle';
    if (t >= S.winters[0]) name = 'f_cheer';
        if (t >= ev.breath[0]) name = 'f_idle';
    if (t >= ev.reveal) name = 'f_shock';
    if ((t % 3.3) < 0.12 && name === 'f_idle') name = 'f_blink';
    const im = IMG[name], h = name === 'f_shock' ? 400 : 420, w = im.width * h / im.height;
    ctx.drawImage(im, 190 + (t >= ev.reveal && t < ev.end ? Math.sin(t * 38) * 5 : 0) - w / 2, floor - h - 4 * Math.abs(Math.sin(t * Math.PI * 2)), w, h);
    const rev = t >= ev.reveal + 0.15, spent = sumAt(S.owlItems, t), n = S.owlItems.filter((x) => t >= x.t).length;
    tag(ctx, t, P2, rev
      ? { label: 'Spent:', value: '€200', color: C.red, sub: '€0.40 per wear', subColor: C.red, flip: ev.reveal }
      : { label: 'Spent:', value: fmt0(spent), color: C.ink, sub: n + (n === 1 ? ' pair' : ' pairs'), pu: pulse(t, lastHit(S.owlItems, t), 7), flip: t >= ev.reveal ? ev.reveal : null });
    if (t >= ev.reveal + 0.3) { const p = tw(t, ev.reveal + 0.3, ev.reveal + 0.55, ease.outBack); ctx.save(); ctx.translate(780, P2.y + 262); ctx.rotate(-0.04); ctx.scale(p, p); rr(ctx, -210, -34, 420, 68, 18, C.red); txt(ctx, '5 PAIRS. €80 MORE.', 0, 15, { size: 40, color: C.white }); ctx.restore(); }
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
    headline(ctx, t); topPanel(ctx, t); bottomPanel(ctx, t); fridayChip(ctx, t); if (t < ev.end) { txt(ctx, 'Example: 100 wears per winter', 62, P2.y + 52, { size: 26, font: 'IB', color: C.muted, align: 'left' }); } endCard(ctx, t);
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
