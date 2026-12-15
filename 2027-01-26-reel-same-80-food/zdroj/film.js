// THE FILM (9:16): "Same €80 food budget. One of them kept 'popping in'."
// Top: tanuki (code, v13): one big weekly shop + one milk, scanned (real Tanukio "Check the expense" screen).
// Bottom: the owl (sprites) pops in every day; small bags pile up next to the big one. Reveal: €123, TOP-UPS €53.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, ev } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H;
  const C = { bg: '#F7F3EA', p1: '#E6F3EC', p2: '#ECE9F3', green: '#0F6B52', ink: '#10231C', muted: '#5E6F68', red: '#D23B3B', white: '#FFFFFF', line: '#3A3F4A', kraft: '#C99A62' };
  const IMG = {};
  const tw = (t, a, b, e = ease.outCubic) => e(clamp((t - a) / (b - a), 0, 1));
  const P1 = { x: 30, y: 400, w: 1020, h: 560 }, P2 = { x: 30, y: 975, w: 1020, h: 560 };
  const CX = 470, BIG_X = 450;
  function txt(ctx, s, x, y, { size = 60, font = 'IX', color = C.ink, align = 'center', alpha = 1 } = {}) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y); ctx.restore();
  }
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 3) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
  const fmt = (v) => '€' + v.toFixed(2);
  const sumAt = (items, t) => items.reduce((s, it) => s + (t >= it.t ? it.eur : 0), 0);
  const lastHit = (items, t) => { let x = -9; for (const it of items) if (t >= it.t) x = it.t; return x; };

  function bigBag(ctx, x, y) { // paper grocery bag full of food; y = bottom
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
    // food sticking out
    ctx.fillStyle = '#F2D27A'; ctx.save(); ctx.translate(-50, -210); ctx.rotate(-0.35); rr(ctx, -16, -70, 32, 110, 14, '#E9C46A', C.line, 4); ctx.restore(); // baguette
    ctx.fillStyle = '#6DBE6A'; for (const [dx, dy] of [[20, -200], [50, -190], [35, -215]]) { ctx.beginPath(); ctx.arc(dx, dy, 22, 0, 7); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.stroke(); }
    rr(ctx, 70, -235, 36, 70, 6, '#FFFFFF', C.line, 4); ctx.fillStyle = '#5DA9E9'; ctx.fillRect(72, -210, 32, 18);
    ctx.beginPath(); ctx.moveTo(-100, -180); ctx.lineTo(100, -180); ctx.lineTo(92, 0); ctx.lineTo(-92, 0); ctx.closePath(); ctx.fillStyle = C.kraft; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-100, -160); ctx.lineTo(100, -160); ctx.stroke();
    rr(ctx, -64, -110, 128, 46, 10, C.white); txt(ctx, '€70', 0, -76, { size: 34 });
    ctx.restore();
  }
  function smallBag(ctx, x, y, col, eur) {
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
    ctx.strokeStyle = C.line; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -70, 18, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-40, -70); ctx.lineTo(40, -70); ctx.lineTo(36, 0); ctx.lineTo(-36, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    rr(ctx, -34, -48, 68, 28, 8, C.white); txt(ctx, '€' + (eur % 1 ? eur.toFixed(2) : eur), 0, -27, { size: 19 });
    ctx.restore();
  }
  function milk(ctx, x, y) {
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-30, -90); ctx.lineTo(-15, -112); ctx.lineTo(15, -112); ctx.lineTo(30, -90); ctx.lineTo(30, 0); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#5DA9E9'; ctx.fillRect(-28, -70, 56, 30); txt(ctx, 'MILK', 0, -48, { size: 18, color: C.white });
    ctx.restore();
  }
  function chocolate(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.15);
    rr(ctx, -70, -32, 140, 64, 8, '#6B3E26', C.line, 4); ctx.fillStyle = '#B23A48'; ctx.fillRect(-30, -32, 60, 64);
    txt(ctx, '€2.99', 0, 10, { size: 22, color: C.white });
    ctx.restore();
  }
  const smallPos = (i) => [628 + (i % 3) * 118, -Math.floor(i / 3) * 122]; // 2 rows of 3 next to the big bag
  function drop(t, t0) { return tw(t, t0 - 0.28, t0, ease.inQuad); }
  function squash(t, t0) { return t > t0 ? 1 - 0.12 * Math.exp(-(t - t0) * 14) : 1; }
  function goods(ctx, t, items, floor) {
    let si = 0;
    for (const it of items) {
      if (t < it.t - 0.28) { if (it.kind === 'small') si++; continue; }
      const f = drop(t, it.t), sq = squash(t, it.t);
      if (it.kind === 'big') { ctx.save(); ctx.translate(BIG_X, lerp(floor - 600, floor, f)); ctx.scale(1 / sq, sq); bigBag(ctx, 0, 0); ctx.restore(); }
      else if (it.kind === 'milk') { ctx.save(); ctx.translate(640, lerp(floor - 600, floor, f)); ctx.scale(1 / sq, sq); milk(ctx, 0, 0); ctx.restore(); }
      else { const [x, dy] = smallPos(si++); ctx.save(); ctx.translate(x, lerp(floor - 600, floor + dy, f)); ctx.scale(1.3 / sq, 1.3 * sq); smallBag(ctx, 0, 0, it.col, it.eur); ctx.restore(); }
    }
  }
  function priceTag(ctx, t, it, x, y) {
    const d = t - it.t; if (d < 0 || d > 0.9) return;
    const p = tw(t, it.t, it.t + 0.2, ease.outBack), a = 1 - tw(t, it.t + 0.65, it.t + 0.9, ease.linear);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y - 20 * tw(t, it.t, it.t + 0.9)); ctx.scale(p, p);
    ctx.font = '30px IX'; const w = ctx.measureText(it.label).width + 34;
    rr(ctx, -w / 2, -28, w, 56, 28, C.ink); txt(ctx, it.label, 0, 10, { size: 30, color: C.white });
    ctx.restore();
  }
  function headline(ctx, t) {
    if (t >= ev.end) return;
    txt(ctx, 'Same €80 food budget.', CX, 292, { size: 68 });
    txt(ctx, 'One of them kept "popping in".', CX, 356, { size: 46, color: C.red });
  }
  function panel(ctx, P, fill) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.06)'; ctx.shadowBlur = 20; rr(ctx, P.x, P.y, P.w, P.h, 40, fill); ctx.restore(); }
  function dayPill(ctx, t) {
    if (t >= ev.end) return;
    let s = S.days[0], hit = 0; S.dayT.forEach((d, i) => { if (t >= d) { s = S.days[i]; hit = d; } });
    if (t >= ev.reveal) { s = 'WEEK TOTAL'; hit = ev.reveal; }
    const pu = pulse(t, hit, 7), w = t >= ev.reveal ? 380 : 170, rh = t >= ev.reveal ? 44 : 32;
    ctx.save(); ctx.translate(CX + 120, 967); ctx.scale(1 + 0.1 * pu, 1 + 0.1 * pu);
    rr(ctx, -w / 2, -rh, w, rh * 2, rh, t >= ev.reveal ? '#F6C945' : C.ink);
    txt(ctx, s, 0, t >= ev.reveal ? 18 : 13, { size: t >= ev.reveal ? 50 : 36, color: t >= ev.reveal ? C.ink : C.white });
    ctx.restore();
  }
  function tag(ctx, t, P, { label, value, color, sub, subColor, pu = 0, check = false }) {
    const x = 672, y = P.y + 34, w = 270, h = 172;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(1 + 0.08 * pu, 1 + 0.08 * pu);
    ctx.shadowColor = 'rgba(0,0,0,0.12)'; ctx.shadowBlur = 20; rr(ctx, -w / 2, -h / 2, w, h, 24, C.white); ctx.shadowColor = 'transparent';
    txt(ctx, label, -w / 2 + 24, -h / 2 + 42, { size: 30, font: 'IB', color: C.muted, align: 'left' });
    ctx.save(); ctx.font = '76px IX'; const vw = ctx.measureText(value).width; ctx.restore();
    txt(ctx, value, -w / 2 + 22, 28, { size: Math.min(76, 76 * (w - 44) / vw), color, align: 'left' });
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
    const floor = P1.y + P1.h - 34;
    ctx.fillStyle = 'rgba(15,107,82,0.08)'; ctx.fillRect(P1.x, floor, P1.w, 40);
    goods(ctx, t, S.tanukiItems, floor);
    for (const it of S.tanukiItems) priceTag(ctx, t, it, 470, P1.y + 70);
    let o = { expr: 'confident', pose: 'neutral' };
    if (t >= S.tanukiItems[0].t) o = { expr: 'confident', mouth: 'smile', pose: 'neutral' };
    if (t >= ev.scanIn) o = { expr: 'sly', pose: 'hold', prop: (c, [x, y]) => { c.fillStyle = '#1B1A1F'; c.beginPath(); c.roundRect(x - 34, y - 66, 68, 124, 12); c.fill(); c.fillStyle = '#F4F1EA'; c.fillRect(x - 27, y - 57, 54, 104); } };
    if (t >= ev.nope) o = { expr: 'deadpan', pose: 'crossed', turn: 0.2 };
    if (t >= ev.nopeOut) o = { expr: 'confident', pose: 'neutral' };
    if (t >= ev.reveal) o = { expr: 'proud', mouth: 'grin', pose: 'up' };
    const bounce = t >= ev.reveal && t < ev.end ? 12 * Math.abs(Math.sin((t - ev.reveal) * Math.PI * 2)) : 0;
    Ch.tanuki(ctx, { x: 180, y: floor - bounce, s: 0.58, blink: (t % 2.9) < 0.12 ? 1 : 0, ...o });
    const logged = ev.scanIn + 0.5, early = S.tanukiItems.slice(0, 1);
    const spent = t >= logged ? sumAt(S.tanukiItems, t) : sumAt(early, t), rev = t >= ev.reveal;
    tag(ctx, t, P1, { label: 'Spent:', value: fmt(spent), color: rev ? C.green : C.ink, sub: `€${(80 - spent).toFixed(2)} left`, subColor: rev ? C.green : C.muted, pu: pulse(t, Math.max(lastHit(early, t), t >= logged ? logged : -9), 7) + pulse(t, ev.reveal, 7), check: rev });
    // temptation: chocolate floats in, tanuki crosses its arms
    if (t >= ev.nope && t < ev.nopeOut + 0.3) {
      const p = tw(t, ev.nope, ev.nope + 0.25, ease.outBack), q = tw(t, ev.nopeOut, ev.nopeOut + 0.3, ease.inCubic);
      chocolate(ctx, lerp(760, 1200, q), P1.y + 330, p * 1.2);
      if (t < ev.nopeOut) bubble(ctx, 560, P1.y + 250, [['Not this week.']], ev.nope + 0.15, t, 320);
      if (t >= ev.nope + 0.2 && t < ev.nopeOut) { const g = tw(t, ev.nope + 0.2, ev.nope + 0.4); ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(700, P1.y + 290); ctx.lineTo(700 + 120 * g, P1.y + 290 + 80 * g); ctx.stroke(); ctx.restore(); }
    }
    if (t >= ev.bubble && t < ev.end) bubble(ctx, 600, P1.y + 292, [['Same week.'], ['€49.80 less.', C.green]], ev.bubble, t, 460, 48);
    // the scan
    if (t >= ev.scanIn && t < ev.scanOut + 0.3) {
      if (t < ev.scanIn + 0.15) { ctx.fillStyle = `rgba(255,255,255,${1 - tw(t, ev.scanIn, ev.scanIn + 0.15, ease.linear)})`; ctx.fillRect(P1.x, P1.y, P1.w, P1.h); }
      const q = tw(t, ev.scanIn, ev.scanIn + 0.25, ease.outBack) * (1 - tw(t, ev.scanOut, ev.scanOut + 0.3, ease.inCubic));
      const e = IMG.scan, ew = 470, eh = e.height * ew / e.width;
      ctx.save(); ctx.globalAlpha = clamp(q, 0, 1); ctx.translate(590, P1.y + 300); ctx.scale(q, q);
      ctx.shadowColor = 'rgba(15,60,45,0.25)'; ctx.shadowBlur = 30; rr(ctx, -ew / 2 - 14, -eh / 2 - 14, ew + 28, eh + 28, 40, '#121614'); ctx.shadowColor = 'transparent';
      ctx.save(); ctx.beginPath(); ctx.roundRect(-ew / 2, -eh / 2, ew, eh, 28); ctx.clip(); ctx.drawImage(e, -ew / 2, -eh / 2, ew, eh); ctx.restore();
      if (t >= ev.scanIn + 0.5) { const g = tw(t, ev.scanIn + 0.5, ev.scanIn + 0.7, ease.outBack); ctx.save(); ctx.translate(0, eh / 2 + 48); ctx.scale(g, g); rr(ctx, -290, -36, 580, 72, 36, C.green); txt(ctx, 'Receipt scanned → €3.20 logged', 0, 13, { size: 35, color: C.white }); ctx.restore(); }
      ctx.restore();
    }
    ctx.restore();
  }
  function bottomPanel(ctx, t) {
    panel(ctx, P2, C.p2);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P2.x, P2.y, P2.w, P2.h, 40); ctx.clip();
    const floor = P2.y + P2.h - 34;
    ctx.fillStyle = 'rgba(60,50,110,0.07)'; ctx.fillRect(P2.x, floor, P2.w, 40);
    goods(ctx, t, S.owlItems, floor);
    for (const it of S.owlItems) priceTag(ctx, t, it, 450, P2.y + 60);
    let name = 'f_idle';
    if (t >= S.dayT[1]) name = (Math.floor((t - S.dayT[1]) / 1.0) % 2 === 0) ? 'f_cheer' : 'f_idle';
    if (t >= ev.breath[0]) name = 'f_idle';
    if (t >= ev.reveal) name = 'f_shock';
    if ((t % 3.3) < 0.12 && name === 'f_idle') name = 'f_blink';
    const im = IMG[name], h = name === 'f_shock' ? 400 : 420, w = im.width * h / im.height;
    ctx.drawImage(im, 180 + (t >= ev.reveal && t < ev.end ? Math.sin(t * 38) * 5 : 0) - w / 2, floor - h, w, h);
    const rev = t >= ev.reveal;
    tag(ctx, t, P2, rev
      ? { label: 'Spent:', value: '€123.00', color: C.red, sub: '€43 over', subColor: C.red, pu: 2.5 * pulse(t, ev.reveal, 5) }
      : { label: 'Spent:', value: '€?', color: '#8A8F9C', sub: t >= S.dayT[1] ? '"only a few €"' : '', pu: t >= ev.breath[0] - 1.0 ? 0.5 + 0.5 * Math.sin(t * 22) : 0 });
    if (t >= ev.reveal + 0.25) { // bracket over the small bags
      const p = tw(t, ev.reveal + 0.25, ev.reveal + 0.5, ease.outBack), x0 = 570, x1 = 925, y = floor - 248;
      ctx.save(); ctx.globalAlpha = clamp(p, 0, 1); ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y + 20); ctx.lineTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1, y + 20); ctx.stroke();
      ctx.translate((x0 + x1) / 2, y - 34); ctx.scale(p, p); rr(ctx, -195, -30, 390, 60, 18, C.red); txt(ctx, '6 "POP-INS" = €53', 0, 15, { size: 40, color: C.white });
      ctx.restore();
    }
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
    ctx.save(); ctx.translate(CX, 720); ctx.scale(r + pu, r + pu); rr(ctx, -370, -66, 740, 132, 66, C.ink); txt(ctx, 'Comment SCAN for the link', 0, 18, { size: 50, color: C.white }); ctx.restore();
  }
  function scene(ctx, t) {
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    headline(ctx, t); topPanel(ctx, t); bottomPanel(ctx, t); dayPill(ctx, t); endCard(ctx, t);
  }
  Studio.film({
    fadeOut: 0, post: { paper: 0, vignette: 0.05, grain: 0 },
    async init() {
      await Studio.loadFont('IX', 'assets/Inter-ExtraBold.otf', 800); await Studio.loadFont('IB', 'assets/Inter-Bold.otf', 700);
      for (const k of ['scan', 'today', 'f_idle', 'f_shock', 'f_cheer', 'f_blink']) IMG[k] = await Studio.loadImage('assets/' + k + '.png');
    },
    draw(ctx, t) {
      // slow push-in during the held breath (no frozen frames before the reveal), snaps back on the reveal
      const z = t >= ev.breath[0] - 1.0 && t < ev.reveal ? 0.05 * ease.inOutQuad(clamp((t - ev.breath[0] + 1.0) / (ev.reveal - ev.breath[0] + 1.0), 0, 1)) : 0;
      if (z) { ctx.save(); ctx.translate(540, 900); ctx.scale(1 + z, 1 + z); ctx.translate(-540, -900); }
      scene(ctx, t);
      if (z) ctx.restore();
      if (t > ev.reset) { ctx.save(); ctx.globalAlpha = tw(t, ev.reset, S.DURATION - 0.07, ease.inOutQuad); scene(ctx, 0); ctx.restore(); }
    },
  });
})();
