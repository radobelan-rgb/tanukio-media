// THE FILM (9:16): "Same €50 night out. One of them woke up to €138."
// Top: tanuki (code, v13) tracks card payments (real Tanukio notification screens); bottom: the owl (sprites), "€?".
// Each drink = one glass on a pyramid. The owl completes a full 15-glass pyramid + a taxi.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, ev } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H;
  const C = { bg: '#F7F3EA', p1: '#E6F3EC', p2: '#ECE9F3', green: '#0F6B52', ink: '#10231C', muted: '#5E6F68', red: '#D23B3B', white: '#FFFFFF',
    beer: '#F2B33D', foam: '#FFF8E8', pink: '#F07AA0', water: '#BFE3F5', glass: 'rgba(255,255,255,0.55)', line: '#3A3F4A' };
  const IMG = {};
  const tw = (t, a, b, e = ease.outCubic) => e(clamp((t - a) / (b - a), 0, 1));
  const P1 = { x: 30, y: 400, w: 1020, h: 560 }, P2 = { x: 30, y: 975, w: 1020, h: 560 };
  const CX = 470, PYR_X = 590, SLOT_W = 94, SLOT_H = 88;
  function txt(ctx, s, x, y, { size = 60, font = 'IX', color = C.ink, align = 'center', alpha = 1 } = {}) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y); ctx.restore();
  }
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 3) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
  const fmt = (v) => '€' + v.toFixed(2);
  const spentAt = (items, t) => items.reduce((s, it) => s + (t >= it.t ? it.eur : 0), 0);
  const lastHit = (items, t) => { let x = -9; for (const it of items) if (t >= it.t) x = it.t; return x; };

  // ---------- props ----------
  function glass(ctx, kind, x, y, s = 1, a = 1) { // y = bottom of glass
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.lineJoin = 'round';
    const shot = kind === 'shot';
    const w = shot ? 40 : 58, top = shot ? 30 : 32, hh = shot ? 46 : 66;
    const body = () => { ctx.beginPath(); ctx.moveTo(-top, -hh); ctx.lineTo(top, -hh); ctx.lineTo(w / 2 - 4, 0); ctx.lineTo(-w / 2 + 4, 0); ctx.closePath(); };
    body(); ctx.fillStyle = C.glass; ctx.fill();
    const fill = { beer: C.beer, cocktail: C.pink, shot: '#B5462F', water: C.water }[kind] || C.beer;
    const lvl = kind === 'water' ? 0.75 : 0.8;
    ctx.save(); body(); ctx.clip(); ctx.fillStyle = fill; ctx.fillRect(-40, -hh * lvl, 80, hh * lvl);
    if (kind === 'beer') { ctx.fillStyle = C.foam; ctx.fillRect(-40, -hh * lvl - 12, 80, 16); }
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-top + 8, -hh + 6, 7, hh - 12);
    ctx.restore();
    body(); ctx.strokeStyle = C.line; ctx.lineWidth = 4; ctx.stroke();
    if (kind === 'cocktail') { // lime + straw
      ctx.strokeStyle = '#2E7D4F'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(8, -hh + 20); ctx.lineTo(22, -hh - 26); ctx.stroke();
      ctx.fillStyle = '#9ED36A'; ctx.beginPath(); ctx.arc(-top + 4, -hh, 13, Math.PI, 0); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.restore();
  }
  function pyramidPos(k) { // k-th glass -> slot on a 5-4-3-2-1 pyramid
    let r = 0, n = 5, i = k;
    while (i >= n) { i -= n; r++; n--; }
    return [(i - (n - 1) / 2) * SLOT_W, -r * SLOT_H];
  }
  function bus(ctx, x, y, s) { // y = ground
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(ctx, -90, -110, 180, 96, 18, '#2F6FB5', C.line, 4);
    ctx.fillStyle = '#D9ECF7'; for (let i = 0; i < 3; i++) rr(ctx, -76 + i * 52, -98, 44, 38, 6, '#D9ECF7', C.line, 3);
    ctx.fillStyle = '#FFE38A'; ctx.beginPath(); ctx.arc(78, -30, 7, 0, 7); ctx.fill();
    for (const wx of [-52, 52]) { ctx.fillStyle = '#22252B'; ctx.beginPath(); ctx.arc(wx, -12, 17, 0, 7); ctx.fill(); ctx.fillStyle = '#AAB'; ctx.beginPath(); ctx.arc(wx, -12, 6, 0, 7); ctx.fill(); }
    txt(ctx, 'N', 0, -52, { size: 30, color: C.white });
    ctx.restore();
  }
  function taxi(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#F4C430'; ctx.strokeStyle = C.line; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-95, -22); ctx.lineTo(-95, -62); ctx.lineTo(-55, -66); ctx.lineTo(-32, -100); ctx.lineTo(38, -100); ctx.lineTo(62, -66); ctx.lineTo(95, -60); ctx.lineTo(95, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
    rr(ctx, -26, -94, 26, 26, 4, '#D9ECF7', C.line, 3); rr(ctx, 6, -94, 30, 26, 4, '#D9ECF7', C.line, 3);
    rr(ctx, -22, -122, 44, 20, 5, C.white, C.line, 3); txt(ctx, 'TAXI', 0, -106, { size: 15, color: C.ink });
    ctx.fillStyle = '#22252B'; for (let i = 0; i < 6; i++) ctx.fillRect(-95 + i * 32, -48, 16, 10);
    for (const wx of [-55, 55]) { ctx.fillStyle = '#22252B'; ctx.beginPath(); ctx.arc(wx, -20, 19, 0, 7); ctx.fill(); ctx.fillStyle = '#AAB'; ctx.beginPath(); ctx.arc(wx, -20, 7, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function phoneProp(c, [x, y]) { c.fillStyle = '#1B1A1F'; c.beginPath(); c.roundRect(x - 34, y - 66, 68, 124, 12); c.fill(); c.fillStyle = '#F4F1EA'; c.fillRect(x - 27, y - 57, 54, 104); c.fillStyle = C.green; c.fillRect(x - 20, y - 40, 40, 8); }

  // ---------- frame parts ----------
  function headline(ctx, t) {
    if (t >= ev.end) return;
    txt(ctx, 'Same €50 night out.', CX, 292, { size: 70 });
    const ask = t >= ev.ask, p = ask ? tw(t, ev.ask, ev.ask + 0.3, ease.outBack) : 1;
    ctx.save(); ctx.translate(CX, 356); ctx.scale(p, p);
    if (!ask) txt(ctx, 'One of them woke up to €138.', 0, 0, { size: 48, color: C.red });
    else txt(ctx, 'How much was YOUR last one? ↓', 0, 0, { size: 46, color: C.green });
    ctx.restore();
  }
  function panel(ctx, P, fill) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.06)'; ctx.shadowBlur = 20; rr(ctx, P.x, P.y, P.w, P.h, 40, fill); ctx.restore(); }
  function clockPill(ctx, t) {
    if (t >= ev.end) return;
    let s;
    if (t >= ev.reveal) s = 'NEXT MORNING';
    else { const mins = 21 * 60 + Math.floor(270 * tw(t, 0, ev.breath[0], ease.linear)); s = `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`; }
    const pu = pulse(t, ev.reveal, 7), w = t >= ev.reveal ? 460 : 190, rh = t >= ev.reveal ? 44 : 32;
    ctx.save(); ctx.translate(CX + 120, 967); ctx.scale(1 + 0.1 * pu, 1 + 0.1 * pu);
    rr(ctx, -w / 2, -rh, w, rh * 2, rh, t >= ev.reveal ? '#F6C945' : C.ink);
    txt(ctx, s, 0, t >= ev.reveal ? 18 : 13, { size: t >= ev.reveal ? 52 : 36, color: t >= ev.reveal ? C.ink : C.white });
    ctx.restore();
  }
  function tag(ctx, t, P, { label, value, color, sub, subColor, pu = 0, check = false }) {
    const x = 672, y = P.y + 34, w = 270, h = 172;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(1 + 0.08 * pu, 1 + 0.08 * pu);
    ctx.shadowColor = 'rgba(0,0,0,0.12)'; ctx.shadowBlur = 20; rr(ctx, -w / 2, -h / 2, w, h, 24, C.white); ctx.shadowColor = 'transparent';
    txt(ctx, label, -w / 2 + 24, -h / 2 + 42, { size: 28, font: 'IB', color: C.muted, align: 'left' });
    ctx.save(); ctx.font = '76px IX'; const vw = ctx.measureText(value).width; ctx.restore();
    const sz = Math.min(76, 76 * (w - 44) / vw);
    txt(ctx, value, -w / 2 + 22, 26, { size: sz, color, align: 'left' });
    if (sub) txt(ctx, sub, -w / 2 + 24, h / 2 - 22, { size: 30, font: 'IB', color: subColor || C.muted, align: 'left' });
    if (check) { const r = 26, bx = w / 2 - 6, by = -h / 2 + 6; ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill(); ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx - 11, by); ctx.lineTo(bx - 3, by + 9); ctx.lineTo(bx + 12, by - 9); ctx.stroke(); }
    ctx.restore();
  }
  function priceTag(ctx, t, it, x, y) {
    const d = t - it.t; if (d < 0 || d > 0.85) return;
    const p = tw(t, it.t, it.t + 0.2, ease.outBack), a = 1 - tw(t, it.t + 0.6, it.t + 0.85, ease.linear);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y - 20 * tw(t, it.t, it.t + 0.85)); ctx.scale(p, p);
    ctx.font = '30px IX'; const w = ctx.measureText(it.label).width + 34;
    rr(ctx, -w / 2, -28, w, 56, 28, C.ink); txt(ctx, it.label, 0, 10, { size: 30, color: C.white });
    ctx.restore();
  }
  // glasses (and vehicles) of one side
  function drinks(ctx, t, items, floor) {
    let k = 0, tags = [];
    for (const it of items) {
      if (it.kind === 'bus' || it.kind === 'taxi') {
        if (t < it.t) continue;
        const f = tw(t, it.t, it.t + 0.25, ease.outBack);
        const x = 880 + 3 * Math.sin((t - it.t) * 40) * Math.exp(-(t - it.t) * 6);
        (it.kind === 'bus' ? bus : taxi)(ctx, x, floor, 0.85 * f);
        tags.push([it, 880, floor - 160]);
        continue;
      }
      const n = it.n || 1;
      for (let j = 0; j < n; j++) {
        const [dx, dy] = pyramidPos(k++); const t0 = it.t + j * 0.07 - 0.28;
        if (t < t0) continue;
        const f = tw(t, t0, t0 + 0.28, ease.inQuad);
        const y = lerp(floor - 560, floor + dy, f);
        const sq = t > t0 + 0.28 ? 1 - 0.12 * Math.exp(-(t - t0 - 0.28) * 14) : 1;
        ctx.save(); ctx.translate(PYR_X + dx, y); ctx.scale(1.25 / sq, 1.25 * sq); glass(ctx, it.kind, 0, 0, 1); ctx.restore();
        if (j === 0) tags.push([it, PYR_X + dx, floor + dy - 110]);
      }
    }
    for (const [it] of tags) priceTag(ctx, t, it, 485, floor - 470);
  }

  function topPanel(ctx, t) {
    panel(ctx, P1, C.p1);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P1.x, P1.y, P1.w, P1.h, 40); ctx.clip();
    const floor = P1.y + P1.h - 34;
    ctx.fillStyle = 'rgba(15,107,82,0.08)'; ctx.fillRect(P1.x, floor, P1.w, 40);
    drinks(ctx, t, S.tanukiItems, floor);
    // tanuki acting
    const hold = (kind) => (c, [x, y]) => glass(c, kind, x, y + 50, 1.6);
    let o = { expr: 'confident', pose: 'hold', prop: hold('beer') };
    if (t >= T(0, 3)) o = { expr: 'sly', pose: 'hold', prop: hold('cocktail') };
    if (t >= T(1, 1)) o = { expr: 'confident', mouth: 'smile', pose: 'hold', prop: hold('beer') };
    if (t >= ev.notif) o = { expr: 'deadpan', pose: 'hold', prop: phoneProp, look: 0.4 };
    if (t >= ev.think) o = { expr: 'realization', pose: 'hold', prop: phoneProp };
    if (t >= T(3, 1)) o = { expr: 'proud', pose: 'hold', prop: hold('water') };
    if (t >= ev.reveal) o = { expr: 'proud', mouth: 'grin', pose: 'up' };
    const bounce = t >= ev.reveal && t < ev.end ? 12 * Math.abs(Math.sin((t - ev.reveal) * Math.PI * 2)) : 0;
    const r = Ch.tanuki(ctx, { x: 200, y: floor - bounce, s: 0.58, blink: (t % 2.9) < 0.12 ? 1 : 0, ...o });
    // tag: running total (the tanuki knows it)
    const late = ev.phone + 0.4, early = S.tanukiItems.filter((i) => i.t < ev.notif - 0.3 || i.t > ev.notif);
    const spent = t >= late ? spentAt(S.tanukiItems, t) : spentAt(early, t), hit = Math.max(lastHit(early, t), t >= late ? late : -9);
    const left = 50 - spent;
    tag(ctx, t, P1, {
      label: 'Tonight:', value: fmt(spent), color: t >= ev.reveal ? C.green : C.ink,
      sub: t >= ev.reveal ? '€10 left' : `€${left.toFixed(2)} left`, subColor: left < 15 ? C.green : C.muted,
      pu: pulse(t, hit, 7) + pulse(t, ev.reveal, 7), check: t >= ev.reveal,
    });
    // bubble at the end
    if (t >= ev.bubble && t < ev.end) {
      const p = tw(t, ev.bubble, ev.bubble + 0.3, ease.outBack);
      ctx.save(); ctx.translate(480, P1.y + 100); ctx.scale(p, p);
      rr(ctx, -150, -52, 300, 104, 26, C.white, C.ink, 5);
      ctx.fillStyle = C.white; ctx.beginPath(); ctx.moveTo(-120, 40); ctx.lineTo(-170, 86); ctx.lineTo(-80, 50); ctx.fill();
      txt(ctx, '€10 left.', 0, -6, { size: 38 }); txt(ctx, 'Kebab.', 0, 36, { size: 38, color: C.green });
      ctx.restore();
    }
    // the app moment: bank notification -> Tanukio logs it
    if (t >= ev.notif - 0.05 && t < ev.phoneOut + 0.3) {
      const a = tw(t, ev.notif - 0.05, ev.notif + 0.2) * (1 - tw(t, ev.phoneOut, ev.phoneOut + 0.3));
      const im = IMG.notif, w = 620, h = im.height * w / im.width, y0 = P1.y + 20 - (1 - tw(t, ev.notif - 0.05, ev.notif + 0.15, ease.outBack)) * 160;
      ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 24;
      ctx.beginPath(); ctx.roundRect(P1.x + 20, y0, w, h, h / 2); ctx.fillStyle = '#ECEBF5'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.clip();
      ctx.drawImage(im, P1.x + 20, y0, w, h); ctx.restore();
      if (t >= ev.phone) {
        const q = tw(t, ev.phone, ev.phone + 0.25, ease.outBack) * (1 - tw(t, ev.phoneOut, ev.phoneOut + 0.3, ease.inCubic));
        const e = IMG.expense, ew = 540, eh = e.height * ew / e.width;
        ctx.save(); ctx.globalAlpha = clamp(q, 0, 1); ctx.translate(345, P1.y + 345); ctx.scale(q, q);
        ctx.shadowColor = 'rgba(15,60,45,0.25)'; ctx.shadowBlur = 30; rr(ctx, -ew / 2 - 14, -eh / 2 - 14, ew + 28, eh + 28, 40, '#121614'); ctx.shadowColor = 'transparent';
        ctx.beginPath(); ctx.roundRect(-ew / 2, -eh / 2, ew, eh, 28); ctx.clip(); ctx.drawImage(e, -ew / 2, -eh / 2, ew, eh);
        ctx.restore();
        // "logged" chip
        const g = tw(t, ev.phone + 0.25, ev.phone + 0.45, ease.outBack);
        if (g > 0) { ctx.save(); ctx.globalAlpha = 1 - tw(t, ev.phoneOut, ev.phoneOut + 0.2); ctx.translate(810, P1.y + 300); ctx.scale(g, g); rr(ctx, -150, -32, 300, 64, 32, C.green); txt(ctx, 'Auto-logged ✓', 0, 12, { size: 32, color: C.white }); ctx.restore(); }
      }
    }
    ctx.restore();
  }
  function bottomPanel(ctx, t) {
    panel(ctx, P2, C.p2);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P2.x, P2.y, P2.w, P2.h, 40); ctx.clip();
    const floor = P2.y + P2.h - 34;
    ctx.fillStyle = 'rgba(60,50,110,0.07)'; ctx.fillRect(P2.x, floor, P2.w, 40);
    drinks(ctx, t, S.owlItems, floor);
    let name = 'f_idle';
    if (t >= T(1, 1)) name = 'f_tap2';
    if (t >= T(2, 3)) name = (Math.floor((t - T(2, 3)) / 1.0) % 2 === 0) ? 'f_cheer' : 'f_tap2';
    if (t >= ev.breath[0]) name = 'f_idle';
    if (t >= ev.reveal) name = 'f_shock';
    if ((t % 3.3) < 0.12 && name === 'f_idle') name = 'f_blink';
    const im = IMG[name], h = name === 'f_shock' ? 400 : 420, w = im.width * h / im.height;
    const sx = 200 + (t >= ev.reveal && t < ev.end ? Math.sin(t * 38) * 5 : 0);
    ctx.drawImage(im, sx - w / 2, floor - h, w, h);
    if (t >= T(2, 3) && t < T(3, 3)) { // "one more!"
      const p = tw(t, T(2, 3), T(2, 3) + 0.25, ease.outBack);
      ctx.save(); ctx.translate(150, P2.y + 60); ctx.scale(p, p); rr(ctx, -110, -36, 220, 72, 20, C.white, C.ink, 4); txt(ctx, 'One more!', 0, 13, { size: 34 }); ctx.restore();
    }
    const rev = t >= ev.reveal;
    tag(ctx, t, P2, rev
      ? { label: 'Bank app, 9:12', value: '€138.00', color: C.red, pu: pulse(t, ev.reveal, 7) }
      : { label: 'Tonight:', value: '€?', color: '#8A8F9C', sub: '"I\'ll check later"', pu: 0 });
    if (rev) { const p = tw(t, ev.reveal + 0.15, ev.reveal + 0.4, ease.outBack); ctx.save(); ctx.translate(807, P2.y + 262); ctx.rotate(-0.04); ctx.scale(p, p); rr(ctx, -150, -34, 300, 68, 18, C.red); txt(ctx, '€88 OVER', 0, 15, { size: 44, color: C.white }); ctx.restore(); }
    ctx.restore();
  }
  function endCard(ctx, t) {
    if (t < ev.end) return;
    const a = tw(t, ev.end, ev.end + 0.15, ease.linear), p = tw(t, ev.end, ev.end + 0.35, ease.outBack);
    ctx.fillStyle = `rgba(247,243,234,${a})`; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(CX, 250 - (1 - p) * 60);
    rr(ctx, -400, 0, 800, 380, 44, C.green);
    txt(ctx, 'Tanukio', 0, 120, { size: 104, color: C.white }); txt(ctx, 'free on Android', 0, 190, { size: 46, font: 'IB', color: '#CFEDE0' });
    txt(ctx, 'Logs card payments for you.', 0, 285, { size: 46, color: C.white }); txt(ctx, 'No bank login.', 0, 345, { size: 46, color: '#CFEDE0' });
    ctx.restore();
    const q = tw(t, ev.end + 0.1, ev.end + 0.5, ease.outCubic);
    { const img = IMG.today, h = 600, sh = h - 24, k = sh / img.height, sw = img.width * k, w = sw + 24, cx = CX + 60, cy = 1080 + (1 - q) * 200;
      ctx.save(); ctx.globalAlpha = q; rr(ctx, cx - w / 2, cy - h / 2, w, h, 64, '#121614');
      ctx.beginPath(); ctx.roundRect(cx - sw / 2, cy - sh / 2, sw, sh, 52); ctx.clip(); ctx.drawImage(img, cx - sw / 2, cy - sh / 2, sw, sh); ctx.restore(); }
    Ch.tanuki(ctx, { x: 190, y: 1440, s: 0.5, expr: 'proud', pose: 'wave' });
    if (t >= ev.cta) {
      const r = tw(t, ev.cta, ev.cta + 0.3, ease.outBack), pu = 0.03 * Math.sin((t - ev.cta) * 6);
      ctx.save(); ctx.translate(CX, 720); ctx.scale(r + pu, r + pu); rr(ctx, -300, -58, 600, 116, 58, C.ink); txt(ctx, 'Comment SCAN for the link', 0, 15, { size: 40, color: C.white }); ctx.restore();
    }
  }
  function scene(ctx, t) {
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    headline(ctx, t); topPanel(ctx, t); bottomPanel(ctx, t); clockPill(ctx, t); endCard(ctx, t);
  }
  Studio.film({
    fadeOut: 0, post: { paper: 0, vignette: 0.05, grain: 0 },
    async init() {
      await Studio.loadFont('IX', 'assets/Inter-ExtraBold.otf', 800); await Studio.loadFont('IB', 'assets/Inter-Bold.otf', 700);
      for (const k of ['notif', 'expense', 'today', 'f_idle', 'f_shock', 'f_cheer', 'f_tap2', 'f_blink']) IMG[k] = await Studio.loadImage('assets/' + k + '.png');
    },
    draw(ctx, t) {
      scene(ctx, t);
      if (t > ev.reset) { ctx.save(); ctx.globalAlpha = tw(t, ev.reset, S.DURATION - 0.07, ease.inOutQuad); scene(ctx, 0); ctx.restore(); }
    },
  });
})();
