// 52-WEEK CHALLENGE v2 (9:16). Every frame is a pure function of t, timed by score.js.
(function () {
  const Ch = globalThis.Ch, U = globalThis.U, G = globalThis.G, UI = globalThis.UI, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, voice, V, coins, gifts, LINES } = S;
  const { clamp, lerp } = U;
  const W = G.W, H = G.H;
  const C = {
    bg: '#F3EEE4', dot: '#E3DCCD', ink: '#1E2A26', green: '#17604A', green2: '#2E8B57', mint: '#CFEBDD', water: '#BFE3CF',
    orange: '#F28C28', orange2: '#B85A10', red: '#D7263D', blue: '#7FB2E5', gold: '#F2B33D', paper: '#FFFDF7', muted: '#6E7C76', note: '#8FD3A8',
  };
  const F = '"Lilita One", "Inter", sans-serif';
  const FN = '"Nunito", "Inter", sans-serif';
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const easeIO = (x) => { x = clamp(x); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
  const backOut = (x) => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const win = (t, a, b) => clamp((t - a) / (b - a));
  const pop = (t, at, d = 0.28) => backOut(win(t, at, at + d));

  // ---------- text helpers ----------
  function txt(ctx, s, x, y, { size = 60, fam = F, color = C.ink, align = 'center', stroke = null, sw = 0, weight = '400', alpha = 1, base = 'middle' } = {}) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${weight} ${size}px ${fam}`; ctx.textAlign = align; ctx.textBaseline = base;
    if (stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = sw; ctx.strokeStyle = stroke; ctx.strokeText(s, x, y); }
    ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore();
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function box(ctx, x, y, w, h, r, fill, lw = 6, stroke = C.ink, shadow = true) {
    if (shadow) { ctx.fillStyle = C.ink; rr(ctx, x + 7, y + 8, w, h, r); ctx.fill(); }
    ctx.fillStyle = fill; rr(ctx, x, y, w, h, r); ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke();
  }
  // tilted label pill at the top ("52-WEEK CHALLENGE", "THE PROBLEM" ...)
  function label(ctx, s, t, at, { y = 350, fill = C.green, rot = -0.03, size = 58, fg = '#FFFFFF' } = {}) {
    const k = pop(t, at, 0.3); if (k <= 0) return;
    ctx.save(); ctx.font = `400 ${size}px ${F}`; const w = ctx.measureText(s).width + 70, h = size + 34;
    ctx.translate(W / 2, y); ctx.rotate(rot); ctx.scale(k, k);
    box(ctx, -w / 2, -h / 2, w, h, h / 2, fill, 6);
    txt(ctx, s, 0, 3, { size, color: fg }); ctx.restore();
  }

  // ---------- props ----------
  function coin(ctx, x, y, r, spin = 0, val = '€') {
    const sx = Math.max(0.25, Math.abs(Math.cos(spin)));
    ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
    ctx.fillStyle = C.orange2; ctx.beginPath(); ctx.ellipse(0, 5, r, r, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.ellipse(0, 0, r, r, 0, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = C.orange2; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.72, r * 0.72, 0, 0, 7); ctx.stroke();
    if (sx > 0.5) txt(ctx, val, 0, 2, { size: r * (val.length > 1 ? 0.75 : 1.0), color: C.orange2 });
    ctx.restore();
  }
  function jar(ctx, x, y, w, h, level, nIn = 0) {
    // x = center, y = bottom
    const L = x - w / 2, Tp = y - h;
    ctx.fillStyle = C.ink; rr(ctx, L - 24, y - 4, w + 48, 26, 13); ctx.fill();
    // water
    const lv = clamp(level);
    if (lv > 0) { const wh = (h - 40) * lv; ctx.fillStyle = C.water; rr(ctx, L + 8, y - 8 - wh, w - 16, wh, [10, 10, 18, 18]); ctx.fill(); ctx.fillStyle = '#A9D8BE'; ctx.fillRect(L + 8, y - 8 - wh, w - 16, 10); }
    // coins resting at the bottom
    for (let i = 0; i < nIn; i++) { const cx = L + 50 + ((i * 53) % (w - 100)), cy = y - 30 - Math.floor(i / 6) * 16; coin(ctx, cx, cy, 22, 1.2 + i, ''); }
    // glass
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; rr(ctx, L, Tp, w, h, [6, 6, 26, 26]); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(L + 22, Tp + 30, 14, h - 80);
    ctx.fillStyle = C.paper; rr(ctx, L - 14, Tp - 16, w + 28, 22, 11); ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.lineWidth = 4; for (let i = 1; i < 6; i++) { const yy = y - h * i / 6.4; ctx.beginPath(); ctx.moveTo(L + w - 34, yy); ctx.lineTo(L + w - 12, yy); ctx.stroke(); }
  }
  function calendar(ctx, x, y, s, top, big, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    box(ctx, -95, -95, 190, 190, 22, C.paper, 6);
    ctx.save(); rr(ctx, -95, -95, 190, 58, [22, 22, 0, 0]); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(-95, -95, 190, 58); ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rr(ctx, -95, -95, 190, 190, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-95, -37); ctx.lineTo(95, -37); ctx.stroke();
    ctx.fillStyle = C.ink; for (const cx of [-48, 48]) { rr(ctx, cx - 8, -112, 16, 36, 8); ctx.fill(); }
    txt(ctx, top, 0, -64, { size: 34, color: '#FFFFFF' });
    txt(ctx, big, 0, 30, { size: big.length > 2 ? 78 : 104, color: C.ink });
    ctx.restore();
  }
  // the 52-cell stamp card
  function stampCard(ctx, cx, cy, w, { stamped = 0, stampT = [], t = 0, amounts = null, logo = false, hi = -1 } = {}) {
    const cols = 13, rows = 4, pad = 22, cw = (w - pad * 2) / cols, h = cw * rows + pad * 2 + (logo ? 56 : 0);
    const x0 = cx - w / 2, y0 = cy - h / 2;
    box(ctx, x0, y0, w, h, 26, C.paper, 6);
    for (let i = 0; i < 52; i++) {
      const c = i % cols, r = Math.floor(i / cols), x = x0 + pad + c * cw, y = y0 + pad + r * cw;
      const on = i < stamped || (stampT[i] != null && t >= stampT[i] - 0.15); const k = on && stampT[i] != null ? pop(t, stampT[i] - 0.15, 0.2) : on ? 1 : 0;
      ctx.lineWidth = 3.5; ctx.strokeStyle = C.ink; ctx.fillStyle = i === hi && !on ? '#FFE3B3' : '#FFFFFF'; rr(ctx, x + 4, y + 4, cw - 8, cw - 8, 8); ctx.fill(); ctx.stroke();
      if (k > 0) {
        ctx.save(); ctx.translate(x + cw / 2, y + cw / 2); const sc = 1 + (1 - k) * 0.9; ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 1.5);
        ctx.fillStyle = C.green2; rr(ctx, -cw / 2 + 4, -cw / 2 + 4, cw - 8, cw - 8, 8); ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke();
        txt(ctx, amounts ? amounts[i] : '✓', 0, 2, { size: cw * (amounts ? 0.36 : 0.5), color: '#FFFFFF' }); ctx.restore();
      } else txt(ctx, String(i + 1), x + cw / 2, y + cw / 2 + 2, { size: cw * 0.36, fam: FN, weight: '800', color: C.ink });
    }
    if (logo) { txt(ctx, '52-WEEK CHALLENGE · FLIP IT', x0 + pad + 4, y0 + h - 40, { size: 30, color: C.green, align: 'left' }); txt(ctx, 'tanukio', x0 + w - pad - 4, y0 + h - 40, { size: 30, color: C.orange, align: 'right' }); }
    return { x0, y0, w, h, cw, pad };
  }
  function banknote(ctx, x, y, val, s = 1, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    box(ctx, -110, -60, 220, 120, 12, C.note, 6);
    ctx.lineWidth = 4; ctx.strokeStyle = C.green; rr(ctx, -92, -44, 184, 88, 8); ctx.stroke();
    txt(ctx, val, 0, 3, { size: 56, color: C.green });
    ctx.restore();
  }
  function gift(ctx, x, y, w, h, c, rot) {
    const cols = [[C.red, C.gold], [C.green2, C.red], [C.orange, C.blue], [C.blue, C.gold]][c];
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    box(ctx, -w / 2, -h, w, h, 6, cols[0], 5, C.ink, false);
    ctx.fillStyle = cols[1]; ctx.fillRect(-9, -h, 18, h); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.strokeRect(-9, -h, 18, h);
    ctx.beginPath(); ctx.ellipse(-16, -h - 10, 18, 11, -0.4, 0, 7); ctx.ellipse(16, -h - 10, 18, 11, 0.4, 0, 7); ctx.fillStyle = cols[1]; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function partyHat(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.25);
    ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(0, -150); ctx.lineTo(60, 0); ctx.closePath(); ctx.fillStyle = '#8E5BD6'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.gold; for (const [px, py] of [[-20, -40], [15, -75], [-5, -105], [25, -25]]) { ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, -156, 18, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // ---------- voice → mouth ----------
  function speaking(t) {
    for (const v of voice) {
      const L = LINES[v.key], d = L ? L.dur : v.end - v.at;
      if (t >= v.at && t < v.at + d) {
        let o = L && L.env ? L.env[Math.min(L.env.length - 1, Math.floor((t - v.at) * 30))] || 0 : 0.5 + 0.5 * Math.sin((t - v.at) * 22);
        return clamp(o * 1.3);
      }
    }
    return -1;
  }
  const blinkAt = (t) => { const p = (t + 0.7) % 3.7; return p < 0.12 ? Math.sin(p / 0.12 * Math.PI) : 0; };
  function tanuki(ctx, t, o) {
    const sp = speaking(t);
    const mouth = sp >= 0 ? { open: sp, wide: 0.35 + 0.3 * sp } : (o.mouth || 'smirk');
    const bob = sp >= 0 ? Math.sin(t * 9) * 3 : Math.sin(t * 2.6) * 5;
    return Ch.tanuki(ctx, Object.assign({ blink: blinkAt(t), bag: false }, o, { y: o.y + bob, mouth: o.mouthOverride || mouth }));
  }

  // ---------- captions: up to 3 words, word by word, current word pops ----------
  const CHUNKS = [];
  for (const v of voice) {
    let cur = [];
    v.words.forEach((w, i) => { cur.push(w); const brk = /[.,?!:]$/.test(w.w) || cur.length === 3 || i === v.words.length - 1; if (brk) { CHUNKS.push(cur); cur = []; } });
  }
  function captions(ctx, t) {
    const ch = CHUNKS.find((c, i) => t >= c[0].t - 0.02 && t < (CHUNKS[i + 1] && CHUNKS[i + 1][0].t - 0.02 < c[c.length - 1].end + 0.35 ? CHUNKS[i + 1][0].t - 0.02 : c[c.length - 1].end + 0.35));
    if (!ch) return;
    const y = 1440, size = 92;
    ctx.save(); ctx.font = `400 ${size}px ${F}`;
    const words = ch.filter((w) => t >= w.t - 0.02).map((w) => ({ ...w, s: w.w.replace(/[,:]$/, '').toUpperCase() }));
    const gapW = 26, ws = words.map((w) => ctx.measureText(w.s).width);
    let total = ws.reduce((a, b) => a + b, 0) + gapW * (words.length - 1);
    const sc = Math.min(1, 940 / total);
    let x = W / 2 - total * sc / 2;
    words.forEach((w, i) => {
      const k = pop(t, w.t - 0.02, 0.16), z = (0.6 + 0.4 * k) * sc;
      const now = t < w.end + 0.05 && i === words.length - 1;
      ctx.save(); ctx.translate(x + ws[i] * sc / 2, y); ctx.scale(z, z);
      txt(ctx, w.s, 0, 6, { size, color: C.orange2, stroke: C.orange2, sw: 16 });
      txt(ctx, w.s, 0, 0, { size, color: now ? '#FFE7C4' : C.orange, stroke: C.ink, sw: 7 });
      ctx.restore();
      x += (ws[i] + gapW) * sc;
    });
    ctx.restore();
  }

  function background(ctx) {
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = C.dot; for (let y = 20; y < H; y += 44) for (let x = 20 + ((y / 44) % 2) * 22; x < W; x += 44) { ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill(); }
  }
  const FLOOR = 1250;
  function floor(ctx, x0 = 80, x1 = W - 80) { ctx.fillStyle = '#DCD3C2'; rr(ctx, x0, FLOOR - 4, x1 - x0, 10, 5); ctx.fill(); }

  // ================= scenes =================
  function sJar(ctx, t, loopMode = false) {
    // jar center, calendar flies JAN 1 -> DEC 31 along a dashed arc, coins rain in
    label(ctx, '52-WEEK CHALLENGE', t, -1);
    const fly = loopMode ? 0 : easeIO(win(t, ev.calFly, ev.calFly + 0.9));
    ctx.save(); ctx.setLineDash([16, 14]); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.moveTo(230, 640); ctx.quadraticCurveTo(540, 560, 850, 640); ctx.stroke(); ctx.restore();
    const ax = lerp(230, 850, fly), ay = 640 - Math.sin(fly * Math.PI) * 60;
    const jan = fly < 0.5;
    calendar(ctx, 230, 680, 0.8, 'JAN', '1', -0.08);
    if (fly > 0) calendar(ctx, ax, ay + 40, 0.8, jan ? 'JAN' : 'DEC', jan ? '1' : '31', lerp(-0.08, 0.08, fly));
    const level = loopMode ? 0.08 : 0.06 + 0.84 * easeOut(win(t, 0.3, ev.jarFull));
    const nIn = loopMode ? 3 : Math.min(18, coins.filter((c) => t > c.t + 0.45).length);
    jar(ctx, W / 2, FLOOR - 10, 340, 420, level, nIn);
    if (!loopMode) for (const c of coins) {
      const u = (t - c.t) / 0.45; if (u < 0 || u > 1) continue;
      coin(ctx, W / 2 + c.x, 740 + u * u * 440, 30 * c.s, c.spin + t * 8);
    }
    { const k = 1 + 0.06 * Math.sin(t * 6);
      ctx.save(); ctx.translate(W / 2, 470); ctx.scale(k, k);
      txt(ctx, '€6,890', 0, 0, { size: 120, color: C.green, stroke: '#FFFFFF', sw: 14 });
      txt(ctx, 'BY DECEMBER', 0, 78, { size: 40, color: C.ink });
      ctx.restore(); }
    tanuki(ctx, t, { x: 215, y: FLOOR, s: 0.48, expr: 'confident', pose: 'point', look: 0.6 });
  }

  function sWeeks(ctx, t) {
    const n = ev.stamps.filter((s) => t >= s).length;
    const wk = Math.max(1, n);
    label(ctx, `WEEK ${wk} → SAVE €${wk * 5}`, t, ev.s2 + 0.05);
    const amounts = Array.from({ length: 52 }, (_, i) => `€${(i + 1) * 5}`);
    stampCard(ctx, W / 2, 610, 860, { stamped: n, stampT: ev.stamps, t, amounts, hi: n });
    // jar + running total
    const tot = [0, 5, 15, 30][n];
    jar(ctx, 640, FLOOR - 10, 260, 330, 0.06 + tot / 200, Math.min(9, n * 3));
    const k = n ? pop(t, ev.stamps[n - 1], 0.25) : 1;
    ctx.save(); ctx.translate(900, 930); ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); box(ctx, -95, -50, 190, 100, 18, C.paper, 6); txt(ctx, `€${tot}`, 0, 4, { size: 64, color: C.green }); ctx.restore();
    // the tanuki holds a rubber stamp; it slams down on each stamp time
    const slam = ev.stamps.reduce((a, s) => (t >= s - 0.12 && t < s + 0.2 ? s : a), null);
    const lift = slam ? (t < slam ? 1 - (slam - t) / 0.12 : clamp((t - slam) / 0.2)) : 1;
    tanuki(ctx, t, { x: 260, y: FLOOR, s: 0.48, expr: 'confident', pose: 'talk', look: 0.4,
      prop: (c, p) => { c.save(); c.translate(p[0], p[1] + (1 - lift) * 20); c.fillStyle = '#8A5A3B'; c.strokeStyle = C.ink; c.lineWidth = 8; rr(c, -18, -110, 36, 80, 14); c.fill(); c.stroke(); c.fillStyle = C.green2; rr(c, -46, -34, 92, 40, 8); c.fill(); c.stroke(); c.restore(); } });
  }

  function sPick(ctx, t) {
    label(ctx, 'PICK YOUR STEP', t, ev.s3 + 0.05, { fill: C.ink });
    const items = [
      { x: 230, lab: 'SMALLER', val: '€2', end: '€2,756', on: ev.pickSmall },
      { x: 540, lab: 'STANDARD', val: '€5', end: '€6,890', on: ev.pickMid },
      { x: 850, lab: 'BIGGER', val: '€10', end: '€13,780', on: ev.pickBig },
    ];
    items.forEach((it, i) => {
      const k = pop(t, ev.s3 + 0.1 + i * 0.12, 0.3);
      const act = t >= it.on ? pop(t, it.on, 0.25) : 0;
      ctx.save(); ctx.translate(it.x, 620 - act * 30); ctx.scale(k * (1 + act * 0.12), k * (1 + act * 0.12));
      if (i === 0) coin(ctx, 0, 0, 74, 0, '€2'); else banknote(ctx, 0, 0, it.val, 0.95, (i - 1.5) * 0.06);
      txt(ctx, it.lab, 0, 125, { size: 40, color: act > 0 ? (i === 1 ? C.green : C.orange) : C.ink });
      txt(ctx, act > 0 ? it.end : '?', 0, 200, { size: act > 0 ? 52 : 66, color: act > 0 ? C.green : C.muted });
      ctx.restore();
    });
    tanuki(ctx, t, { x: W / 2, y: FLOOR, s: 0.48, expr: t >= ev.pickBig ? 'sly' : 'confident', pose: t >= ev.pickBig ? 'point' : 'talk', look: t < ev.pickBig ? -0.5 : 0.6 });
  }

  function sReveal(ctx, t) {
    label(ctx, '€5 STEPS · 52 WEEKS', t, ev.s4 + 0.05);
    const f = easeOut(win(t, ev.fill0, ev.reveal));
    jar(ctx, 300, FLOOR - 10, 360, 520, 0.1 + 0.82 * f, Math.round(6 + 12 * f));
    const val = Math.round(6890 * f);
    const k = pop(t, ev.reveal, 0.35);
    ctx.save(); ctx.translate(740, 640); ctx.scale(0.85 + 0.2 * k, 0.85 + 0.2 * k);
    txt(ctx, `€${val.toLocaleString('en-US')}`, 0, 0, { size: 130, color: t >= ev.reveal ? C.green : C.ink, stroke: '#FFFFFF', sw: 14 });
    ctx.restore();
    if (t >= ev.revealSmall - 0.1) {
      const a = win(t, ev.revealSmall - 0.1, ev.revealSmall + 0.2);
      txt(ctx, '€2 → €2,756', 740, 770, { size: 46, color: '#4E5C56', alpha: a });
      txt(ctx, '€10 → €13,780', 740, 830, { size: 46, color: '#4E5C56', alpha: a });
    }
    tanuki(ctx, t, { x: 790, y: FLOOR, s: 0.48, expr: t >= ev.reveal ? 'proud' : 'confident', pose: t >= ev.reveal ? 'proud' : 'neutral', look: -0.6 });
  }

  function sProblem(ctx, t) {
    label(ctx, 'THE PROBLEM', t, ev.s5 + 0.05, { fill: C.red });
    { const wk = ev.s5 + 0.15; if (t >= wk - 0.05) calendar(ctx, 270, 640, 1.05 * pop(t, wk - 0.05, 0.3), t >= ev.week52 - 0.05 ? 'DEC' : 'WEEK', t >= ev.week52 - 0.05 ? '52' : '?', -0.06); }
    if (t >= ev.card260 - 0.05) {
      const k = pop(t, ev.card260 - 0.05, 0.3);
      ctx.save(); ctx.translate(730, 640); ctx.rotate(0.03); ctx.scale(k, k);
      box(ctx, -230, -120, 460, 240, 26, C.paper, 7, C.red);
      txt(ctx, 'SAVE', 0, -62, { size: 46, color: C.red }); txt(ctx, '€260', 0, 22, { size: 120, color: C.red });
      ctx.restore();
      if (t >= ev.inDec - 0.4) { const k2 = pop(t, V.w5.words.find((w) => /one/.test(w.w)).t, 0.25); ctx.save(); ctx.translate(730, 800); ctx.scale(k2, k2); box(ctx, -190, -32, 380, 64, 32, C.red, 5); txt(ctx, 'IN ONE WEEK', 0, 3, { size: 38, color: '#FFFFFF' }); ctx.restore(); }
    }
    // gifts rain onto the floor around the tanuki
    for (const g of gifts) {
      const u = win(t, g.t, g.t + 0.4); if (u <= 0) continue;
      const yy = lerp(250, FLOOR, u * u), bounce = u >= 1 ? 0 : 0;
      gift(ctx, W / 2 + g.x, yy + bounce, g.w, g.h, g.c, g.rot * (1 - u));
    }
    const slump = t >= ev.nobody;
    const r = tanuki(ctx, t, { x: W / 2, y: FLOOR, s: 0.48, expr: slump ? 'disappointed' : t >= ev.gifts ? 'realization' : 'deadpan', pose: slump ? 'slump' : t >= ev.gifts ? 'tense' : 'neutral', sweat: t >= ev.gifts ? 1 : 0, look: 0 });
    if (t >= ev.party && r && r.head) { const k = pop(t, ev.party, 0.25); const hd = r.head; partyHat(ctx, hd[0] - 10, hd[1] - 45 + (1 - k) * -200, 0.55); }
  }

  function sFlip(ctx, t) {
    label(ctx, 'DO IT BACKWARDS', t, ev.s6 + 0.05, { fill: C.orange });
    // 12 bars; before the flip they rise (the normal way), on "flip" they swing around and fall
    const bx0 = 125, bw = 52, gap = 12, base = 1010, maxH = 470;
    const fs0 = Math.max(ev.flip, ev.s6 + 0.45); const fl = easeIO(win(t, fs0, fs0 + 1.0));
    for (let i = 0; i < 12; i++) {
      const up = (i + 1) / 12, down = (12 - i) / 12;
      const grow = easeOut(win(t, ev.s6 + i * 0.015, ev.s6 + 0.18 + i * 0.015));
      const h = maxH * lerp(up, down, fl) * grow * (1 + 0.012 * Math.sin(t * 5 + i));
      const x = bx0 + i * (bw + gap);
      const first = i === 0 && fl > 0.5, last = i === 11 && fl > 0.5;
      box(ctx, x, base - h, bw, h, 8, first ? C.orange : C.blue, 5, C.ink, false);
      txt(ctx, 'JFMAMJJASOND'[i], x + bw / 2, base + 34, { size: 32, color: C.ink });
    }
    if (t >= ev.big) { const k = pop(t, ev.big, 0.3); ctx.save(); ctx.translate(330, 470); ctx.scale(k, k); box(ctx, -150, -36, 300, 72, 36, C.gold, 5); txt(ctx, 'WEEK 1: €260', 0, 3, { size: 38 }); ctx.restore();
      const k3 = pop(t, ev.big + 0.25, 0.3); ctx.save(); ctx.translate(330, 545); ctx.scale(k3, k3); box(ctx, -110, -24, 220, 48, 24, C.green2, 4); txt(ctx, 'MOTIVATED', 0, 2, { size: 28, color: '#FFFFFF' }); ctx.restore(); }
    if (t >= ev.small) { const k = pop(t, ev.small, 0.3); ctx.save(); ctx.translate(690, 800); ctx.scale(k, k); box(ctx, -150, -36, 300, 72, 36, C.paper, 5); txt(ctx, 'WEEK 52: €5', 0, 3, { size: 38 }); ctx.restore(); }
    if (t >= ev.same) {
      const k = pop(t, ev.same, 0.3); ctx.save(); ctx.translate(W / 2, 1120); ctx.scale(k, k);
      txt(ctx, 'SAME €6,890.', 0, -10, { size: 78, color: C.green, stroke: '#FFFFFF', sw: 12 });
      txt(ctx, 'LESS PAIN.', 0, 70, { size: 66, color: C.orange, stroke: '#FFFFFF', sw: 12 });
      ctx.restore();
    }
    // the tanuki rides the last bar down as it shrinks
    const lastH = maxH * lerp(1, 1 / 12, fl);
    tanuki(ctx, t, { x: bx0 + 11 * (bw + gap) + bw / 2 + 10, y: base - lastH * easeOut(win(t, ev.s6 + 0.15, ev.s6 + 0.4)), s: 0.3, expr: fl > 0.9 ? 'proud' : 'sly', pose: fl > 0.9 ? 'proud' : 'talk', look: -0.7, shadow: false });
  }

  function sComment(ctx, t) {
    // comment bubble
    const k = pop(t, ev.s7 + 0.05, 0.3);
    if (k > 0) {
      ctx.save(); ctx.translate(W / 2, 400); ctx.rotate(-0.02); ctx.scale(k * 1.08, k * 1.08);
      box(ctx, -360, -80, 720, 160, 80, C.paper, 7);
      ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(-270, 0, 50, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      txt(ctx, 'you', -270, 2, { size: 34, fam: FN, weight: '900' });
      txt(ctx, 'your comment', -190, -34, { size: 28, fam: FN, weight: '700', color: C.muted, align: 'left' });
      { const typed = Math.floor(4 * win(t, ev.comment - 0.05, ev.comment + 0.25)); txt(ctx, 'FLIP'.slice(0, typed) + (typed < 4 && Math.floor(t * 4) % 2 ? '|' : ''), -192, 22, { size: 84, color: C.orange, align: 'left' }); }
      ctx.restore();
    }
    { const kf = pop(t, ev.comment + 0.3, 0.3); if (kf > 0) { ctx.save(); ctx.translate(W / 2, 530); ctx.rotate(0.03); ctx.scale(kf, kf); box(ctx, -230, -36, 460, 72, 36, C.green, 5); txt(ctx, 'FREE STAMP CARD', 0, 3, { size: 42, color: '#FFFFFF' }); ctx.restore(); } }
    const kc = pop(t, ev.card - 0.05, 0.35);
    if (kc > 0) {
      ctx.save(); ctx.translate(W / 2, 760); ctx.rotate(-0.025 * kc); ctx.scale(kc, kc); ctx.translate(-W / 2, -760);
      const n = t >= ev.stampIt ? 1 : 0;
      stampCard(ctx, W / 2, 760, 860, { stamped: n, stampT: [ev.stampIt], t, logo: true, amounts: ['€260'] });
      ctx.restore();
    }
    const handing = easeOut(win(t, ev.card, ev.card + 0.4));
    tanuki(ctx, t, { x: W / 2 + 280, y: FLOOR, s: 0.48, expr: t >= ev.friday ? 'sly' : 'confident', pose: handing > 0.5 ? 'up' : 'talk', look: -0.4 });
    // end card: logo line
    if (t >= ev.logo) {
      const a = win(t, ev.logo, ev.logo + 0.3);
      txt(ctx, 'tanukio', 300, 1080, { size: 84, color: C.green, alpha: a });
      txt(ctx, 'scan the small ones', 300, 1150, { size: 36, fam: FN, weight: '800', color: C.muted, alpha: a });
    }
  }

  const SCENES = [[ev.s1, sJar], [ev.s2, sWeeks], [ev.s3, sPick], [ev.s4, sReveal], [ev.s5, sProblem], [ev.s6, sFlip], [ev.s7, sComment]];
  Studio.film({
    duration: S.DURATION,
    fadeOut: 0.0,
    async init() {
      await Studio.loadFont('Lilita One', 'assets/LilitaOne.ttf', '400');
      for (const w of ['700', '800', '900']) await Studio.loadFont('Nunito', 'assets/Nunito.ttf', w);
    },
    draw(ctx, t) {
      background(ctx);
      let idx = 0; for (let i = 0; i < SCENES.length; i++) if (t >= SCENES[i][0]) idx = i;
      const [t0, fn] = SCENES[idx];
      // quick punch-in on every cut
      const z = 1.08 * (1 + 0.04 * (1 - easeOut(win(t, t0, t0 + 0.25))));
      ctx.save(); ctx.translate(W / 2, 700); ctx.scale(z, z); ctx.translate(-W / 2, -700);
      floor(ctx);
      fn(ctx, t);
      ctx.restore();
      captions(ctx, t);
      // loop: cross-fade back to the opening jar
      if (t >= ev.loop) { ctx.save(); background(ctx); ctx.translate(W / 2, 700); ctx.scale(1.08, 1.08); ctx.translate(-W / 2, -700); floor(ctx); sJar(ctx, 0, true); ctx.restore(); }
    },
  });
})();
