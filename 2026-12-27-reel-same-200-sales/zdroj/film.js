// THE FILM (9:16): "Same €200 in the sales. One of them 'saved' €290."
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

  function bag(ctx, x, y, col, label, sale) { // y = bottom
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
    ctx.strokeStyle = C.line; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -96, 26, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-54, -96); ctx.lineTo(54, -96); ctx.lineTo(48, 0); ctx.lineTo(-48, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-46, -90, 12, 84);
    ctx.save(); ctx.font = '19px IX'; const mw = ctx.measureText(label).width; ctx.restore();
    const fs = Math.min(19, 19 * 80 / mw), w = Math.min(92, mw * fs / 19 + 12);
    rr(ctx, -w / 2, -60, w, 28, 8, C.white); txt(ctx, label, 0, -39, { size: fs, color: C.ink });
    if (sale) { ctx.save(); ctx.translate(40, -104); ctx.rotate(0.25); rr(ctx, -30, -17, 60, 34, 8, C.red); txt(ctx, '−50%', 0, 8, { size: 20, color: C.white }); ctx.restore(); }
    ctx.restore();
  }
  function slot(k) { const rows = [4, 3, 2]; let r = 0, i = k; while (i >= rows[r]) { i -= rows[r]; r++; } return [(i - (rows[r] - 1) / 2) * SLOT_W, -r * SLOT_H]; }
  function bags(ctx, t, items, floor, sale) {
    items.forEach((it, k) => {
      const t0 = it.t - 0.28; if (t < t0) return;
      if (!sale && k === 0 && false) return;
      const [dx, dy] = slot(k), f = tw(t, t0, it.t, ease.inQuad);
      const sq = t > it.t ? 1 - 0.12 * Math.exp(-(t - it.t) * 14) : 1;
      ctx.save(); ctx.translate(STACK_X + dx, lerp(floor - 560, floor + dy, f)); ctx.scale(1.3 / sq, 1.3 * sq); bag(ctx, 0, 0, it.col, it.name, sale); ctx.restore();
    });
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
    txt(ctx, 'Same €200 in the sales.', CX, 292, { size: 66 });
    txt(ctx, 'One of them "saved" €290.', CX, 356, { size: 48, color: C.green });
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
  function list(ctx, t) { // the tanuki's shopping list
    const x = 330, y = P1.y + 30, w = 260, h = 190;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.03);
    ctx.shadowColor = 'rgba(0,0,0,0.12)'; ctx.shadowBlur = 14; rr(ctx, -w / 2, -h / 2, w, h, 10, C.paper); ctx.shadowColor = 'transparent';
    txt(ctx, 'MY LIST', -w / 2 + 20, -h / 2 + 38, { size: 26, color: C.muted, align: 'left' });
    ['boots', 'jacket', 'headphones'].forEach((s, i) => {
      const yy = -h / 2 + 80 + i * 40, done = t >= S.tanukiItems[i].t;
      rr(ctx, -w / 2 + 20, yy - 22, 26, 26, 5, C.white, C.line, 3);
      if (done) { const p = tw(t, S.tanukiItems[i].t, S.tanukiItems[i].t + 0.2); ctx.strokeStyle = C.green; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-w / 2 + 24, yy - 10); ctx.lineTo(-w / 2 + 31, yy - 2); ctx.lineTo(-w / 2 + 31 + 14 * p, yy - 2 - 22 * p); ctx.stroke(); }
      txt(ctx, s, -w / 2 + 58, yy, { size: 30, font: 'IB', color: done ? C.muted : C.ink, align: 'left' });
    });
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
    bags(ctx, t, S.tanukiItems, floor, false);
    for (const it of S.tanukiItems) priceTag(ctx, t, it, `${it.name} €${it.eur} ✓`, STACK_X, P1.y + 260, C.green);
    let o = { expr: 'confident', pose: 'neutral' };
    if (t >= T(0, 1)) o = { expr: 'confident', mouth: 'smile', pose: 'neutral' };
    if (t >= ev.scanIn) o = { expr: 'sly', pose: 'hold', prop: (c, [x, y]) => { c.fillStyle = '#1B1A1F'; c.beginPath(); c.roundRect(x - 34, y - 66, 68, 124, 12); c.fill(); c.fillStyle = '#F4F1EA'; c.fillRect(x - 27, y - 57, 54, 104); } };
    if (t >= ev.nope) o = { expr: 'deadpan', pose: 'crossed', turn: 0.2 };
    if (t >= ev.nopeOut) o = { expr: 'confident', pose: 'neutral' };
    if (t >= ev.reveal) o = { expr: 'proud', mouth: 'grin', pose: 'up' };
    const bounce = t >= ev.reveal && t < ev.end ? 12 * Math.abs(Math.sin((t - ev.reveal) * Math.PI * 2)) : 0;
    Ch.tanuki(ctx, { x: 180, y: floor - bounce, s: 0.58, blink: (t % 2.9) < 0.12 ? 1 : 0, ...o });
    list(ctx, t);
    const logged = ev.scanIn + 0.5, early = S.tanukiItems.slice(0, 2);
    const spent = t >= logged ? sumAt(S.tanukiItems, t) : sumAt(early, t), rev = t >= ev.reveal;
    tag(ctx, t, P1, { label: 'Spent:', value: fmt0(spent), color: rev ? C.green : C.ink, sub: rev ? '€32 kept' : `€${200 - spent} left`, subColor: rev ? C.green : C.muted, pu: pulse(t, Math.max(lastHit(early, t), t >= logged ? logged : -9), 7) + pulse(t, ev.reveal, 7), check: rev });
    // "not on the list": a −70% deal floats in, the tanuki crosses its arms
    if (t >= ev.nope && t < ev.nopeOut + 0.3) {
      const p = tw(t, ev.nope, ev.nope + 0.25, ease.outBack), q = tw(t, ev.nopeOut, ev.nopeOut + 0.3, ease.inCubic);
      ctx.save(); ctx.translate(lerp(STACK_X + 40, 1200, q), P1.y + 345); ctx.rotate(0.12); ctx.scale(p, p);
      rr(ctx, -110, -46, 220, 92, 16, C.red); txt(ctx, '−70%', 0, 22, { size: 64, color: C.white });
      ctx.restore();
      if (t < ev.nopeOut) bubble(ctx, STACK_X, P1.y + 235, [['Not on the list.']], ev.nope + 0.15, t, 360);
    }
    if (t >= ev.bubble && t < ev.end) bubble(ctx, 600, P1.y + 292, [["You can't save money"], ['by spending it.', C.green]], ev.bubble, t, 600, 48);
    // the scan: real "Check the expense" screen
    if (t >= ev.scanIn && t < ev.scanOut + 0.3) {
      if (t < ev.scanIn + 0.15) { ctx.fillStyle = `rgba(255,255,255,${1 - tw(t, ev.scanIn, ev.scanIn + 0.15, ease.linear)})`; ctx.fillRect(P1.x, P1.y, P1.w, P1.h); }
      const q = tw(t, ev.scanIn, ev.scanIn + 0.25, ease.outBack) * (1 - tw(t, ev.scanOut, ev.scanOut + 0.3, ease.inCubic));
      const e = IMG.scan, ew = 470, eh = e.height * ew / e.width;
      ctx.save(); ctx.globalAlpha = clamp(q, 0, 1); ctx.translate(590, P1.y + 335); ctx.scale(q, q);
      ctx.shadowColor = 'rgba(15,60,45,0.25)'; ctx.shadowBlur = 30; rr(ctx, -ew / 2 - 14, -eh / 2 - 14, ew + 28, eh + 28, 40, '#121614'); ctx.shadowColor = 'transparent';
      ctx.save(); ctx.beginPath(); ctx.roundRect(-ew / 2, -eh / 2, ew, eh, 28); ctx.clip(); ctx.drawImage(e, -ew / 2, -eh / 2, ew, eh); ctx.restore();
      if (t >= ev.scanIn + 0.5) { const g = tw(t, ev.scanIn + 0.5, ev.scanIn + 0.7, ease.outBack); ctx.save(); ctx.translate(0, eh / 2 + 52); ctx.scale(g, g); rr(ctx, -225, -30, 450, 60, 30, C.green); txt(ctx, 'Receipt scanned → €38 logged', 0, 11, { size: 28, color: C.white }); ctx.restore(); }
      ctx.restore();
    }
    ctx.restore();
  }
  function bottomPanel(ctx, t) {
    panel(ctx, P2, C.p2);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P2.x, P2.y, P2.w, P2.h, 40); ctx.clip();
    const floor = P2.y + P2.h - 34;
    ctx.fillStyle = 'rgba(60,50,110,0.07)'; ctx.fillRect(P2.x, floor, P2.w, 40);
    bags(ctx, t, S.owlItems, floor, true);
    for (const it of S.owlItems) priceTag(ctx, t, it, `${it.name}: SAVED €${it.eur}`, 430, P2.y + 60, C.green);
    let name = 'f_idle';
    if (t >= T(0, 3)) name = 'f_cheer';
    
    if (t >= ev.breath[0]) name = 'f_idle';
    if (t >= ev.reveal) name = 'f_shock';
    if ((t % 3.3) < 0.12 && name === 'f_idle') name = 'f_blink';
    const im = IMG[name], h = name === 'f_shock' ? 400 : 420, w = im.width * h / im.height;
    ctx.drawImage(im, 190 + (t >= ev.reveal && t < ev.end ? Math.sin(t * 38) * 5 : 0) - w / 2, floor - h, w, h);
    const rev = t >= ev.reveal + 0.15, saved = sumAt(S.owlItems, t);
    tag(ctx, t, P2, rev
      ? { label: 'Spent:', value: '€290', color: C.red, sub: 'budget: €200', subColor: C.red, flip: ev.reveal }
      : { label: 'Saved:', value: fmt0(saved), color: C.green, sub: 'budget: €200', pu: pulse(t, lastHit(S.owlItems, t), 7), flip: t >= ev.reveal ? ev.reveal : null });
    if (t >= ev.reveal + 0.3) { const p = tw(t, ev.reveal + 0.3, ev.reveal + 0.55, ease.outBack); ctx.save(); ctx.translate(807, P2.y + 262); ctx.rotate(-0.04); ctx.scale(p, p); rr(ctx, -150, -34, 300, 68, 18, C.red); txt(ctx, '€90 OVER', 0, 15, { size: 44, color: C.white }); ctx.restore(); }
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
    headline(ctx, t); topPanel(ctx, t); bottomPanel(ctx, t); endCard(ctx, t);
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
