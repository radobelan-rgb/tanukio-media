// "Every Money Trap the Middle Class Falls Into": intro + trap #9 (demo).
// Flat dark look; chalk for the two calculation scenes. Every frame is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { clamp, lerp, ease } = U;
  const { seg, wt, ev, line } = S;
  const W = G.W, H = G.H;
  const F = 'system-ui, sans-serif';
  const FLAT = { wall: '#12352B', wall2: '#0F2D25', floor: '#0D2A22', door: '#1D4D3E', doorIn: '#25604D', gold: '#F2B33D', ink: '#FFF6E9', mute: '#9DBDAF', red: '#FF6B5E', paper: '#FFFDF7', paperInk: '#1E2A26', card: '#0A211B', green: '#3CCB8F', blue: '#6FC3FF' };
  const CHALK = { ...FLAT, ink: '#F4EBD0', gold: '#FFD866', red: '#FF8A7A', green: '#9BE3B4', mute: '#B9CDBE' };
  let C = FLAT;

  const pop = (t, t0, d = 0.32) => (t < t0 ? 0 : ease.outBack(clamp((t - t0) / d), 2.2));
  const fade = (t, t0, d = 0.25) => clamp((t - t0) / d);
  const io = (t, t0, d) => ease.inOutQuad(clamp((t - t0) / d));
  const hit = (t, t0, k = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * k));
  const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
  const txt = (ctx, s, x, y, size, color, o = {}) => G.text(ctx, s, x, y, { size, weight: 900, color, fam: F, align: 'center', ...o });
  const outline = (ctx, x, y, w, h, r, color, lw, seed) => G.rrect(ctx, x, y, w, h, r, { stroke: color, lw, seed });
  function cam(ctx, k, cx, cy, fn) { ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-cx, -cy); fn(); ctx.restore(); }
  function scaled(ctx, x, y, k, fn) { if (k <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(); ctx.restore(); }

  function bg(ctx, floorY = 800) {
    G.bg(ctx, C.wall);
    if (G.styleName === 'flat') {
      const g = ctx.createRadialGradient(W / 2, 420, 100, W / 2, 420, 1300);
      g.addColorStop(0, '#17443A'); g.addColorStop(1, C.wall2);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (floorY) { ctx.fillStyle = C.floor; ctx.fillRect(0, floorY, W, H - floorY); }
    }
  }

  // ---------- the bill counter ----------
  function billValue(t) {
    if (t < ev.billUp) return 0;
    if (t < ev.billReset) return 104700 * ease.outCubic(clamp((t - ev.billUp) / 1.3));
    if (t < ev.stamp) return 104700 * (1 - ease.outCubic(clamp((t - ev.billReset) / 0.5)));
    if (t < ev.stamp8) return 1950 * ease.outCubic(clamp((t - ev.stamp) / 0.5));
    if (t < ev.stamp7) return 1950 + 2500 * ease.outCubic(clamp((t - ev.stamp8) / 0.5));
    if (t < ev.stamp6) return 4450 + 3600 * ease.outCubic(clamp((t - ev.stamp7) / 0.5));
    if (t < ev.stamp5) return 8050 + 4000 * ease.outCubic(clamp((t - ev.stamp6) / 0.5));
    if (t < ev.stamp4) return 12050 + 12400 * ease.outCubic(clamp((t - ev.stamp5) / 0.6));
    if (t < ev.stamp3) return 24450 + 18000 * ease.outCubic(clamp((t - ev.stamp4) / 0.6));
    if (t < ev.stamp2) return 42450 + 28250 * ease.outCubic(clamp((t - ev.stamp3) / 0.6));
    return 70700 + 34000 * ease.outCubic(clamp((t - ev.stamp2) / 1.0)); // one straight run: +$34,000 (passes 100k on the way)
  }
  function bill(ctx, t, cx, cy, k) {
    const p = Math.max(hit(t, ev.billUp + 1.3), hit(t, ev.stamp + 0.5), hit(t, ev.stamp8 + 0.5), hit(t, ev.stamp7 + 0.5), hit(t, ev.stamp6 + 0.5), hit(t, ev.stamp5 + 0.6), hit(t, ev.stamp4 + 0.6), hit(t, ev.stamp3 + 0.6), hit(t, ev.stamp2 + 0.6), hit(t, ev.hundred + 0.5));
    scaled(ctx, cx, cy, k * (1 + 0.1 * p), () => {
      G.rrect(ctx, -300, -84, 600, 168, 26, { fill: C.card, seed: 12 });
      outline(ctx, -300, -84, 600, 168, 26, C.gold, 5, 12);
      txt(ctx, "SAM'S 10-YEAR BILL", 0, -28, 38, C.ink, { weight: 800 });
      const v = billValue(t);
      if (t < ev.billUp) { // the open question: digits keep rolling until the reveal
        txt(ctx, '$1', -196, 58, 86, C.gold);
        ['?', '?', ',', '?', '?', '?'].forEach((c, d) => txt(ctx, c, -92 + d * 58 - (d > 2 ? 22 : 0) + (d === 2 ? -6 : 0), 58 - (c === '?' ? 9 * Math.max(0, Math.sin(t * 5 - d * 0.7)) : 0), 86, c === '?' ? C.red : C.gold));
      } else txt(ctx, money(v), 0, 54, 86, v > 0 ? C.red : C.gold);
    });
  }
  const CORNER = [1610, 118, 0.86];
  function cornerBill(ctx, t) { bill(ctx, t, ...CORNER); }

  // ---------- doors ----------
  const DX = (i) => 200 + i * 190; // i = 0..8 are doors #9..#1
  const DFLOOR = 800;
  function door(ctx, t, i, { open = 0, glow = null, locked = false, a = 1, tag = null } = {}) {
    const x = DX(i), w = 140, h = 320, y = DFLOOR - h;
    scaled(ctx, x, DFLOOR, a, () => {
      ctx.translate(-x, -DFLOOR);
      G.rrect(ctx, x - w / 2 - 10, y - 10, w + 20, h + 10, 6, { fill: '#0A211B', seed: 20 + i });
      if (open > 0) {
        G.rrect(ctx, x - w / 2, y, w, h, 4, { fill: glow || '#051511', seed: 30 + i });
        if (glow) { const g = ctx.createRadialGradient(x, y + h / 2, 10, x, y + h / 2, 420); g.addColorStop(0, 'rgba(111,195,255,0.45)'); g.addColorStop(1, 'rgba(111,195,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 420, y - 260, 840, 840); }
      }
      const dw = w * (1 - 0.72 * open);
      const col = locked ? C.red : C.door, col2 = locked ? '#E2574B' : C.doorIn;
      G.rrect(ctx, x - w / 2, y, dw, h, 4, { fill: col, seed: 40 + i });
      G.rrect(ctx, x - w / 2 + 16 * (dw / w), y + 18, dw - 32 * (dw / w), 120, 4, { fill: col2, seed: 60 + i });
      G.rrect(ctx, x - w / 2 + 16 * (dw / w), y + 158, dw - 32 * (dw / w), 140, 4, { fill: col2, seed: 80 + i });
      G.ellipse(ctx, x - w / 2 + dw - 20 * (dw / w), y + 170, 8, 8, { fill: C.gold, seed: 90 + i });
      if (locked) { G.ellipse(ctx, x, y + 150, 22, 24, { stroke: C.paper, lw: 8, seed: 5 }); G.rrect(ctx, x - 30, y + 148, 60, 50, 8, { fill: C.paper, seed: 6 }); }
      // sign
      const sy = y - 62;
      ctx.save(); ctx.translate(x, sy - 22); ctx.rotate(Math.sin(i * 2.3) * 0.03 + Math.sin(t * 1.7 + i * 1.3) * 0.035); ctx.translate(0, 22);
      G.rrect(ctx, -70, -22, 140, 44, 8, { fill: locked ? C.paper : C.gold, seed: 110 + i });
      txt(ctx, locked ? '? ? ?' : 'GOOD IDEA', 0, 8, 21, locked ? '#C23B30' : C.paperInk, { weight: 800 });
      ctx.restore();
    });
    if (tag) scaled(ctx, x, y + 60, tag.k, () => { ctx.rotate(-0.12); G.rrect(ctx, -78, -30, 156, 60, 8, { fill: C.paper, stroke: C.red, lw: 5, seed: 7 }); txt(ctx, tag.text, 0, 12, 34, '#C23B30'); });
  }
  function number(ctx, i, k) { scaled(ctx, DX(i), DFLOOR - 440, k, () => txt(ctx, '#' + (9 - i), 0, 0, 44, i === 8 ? C.red : C.ink)); }

  function coin(ctx, x, y, r, seed = 1) {
    G.ellipse(ctx, x, y, r, r, { fill: C.gold, stroke: '#B77F14', lw: 3, seed });
    txt(ctx, '$', x, y + r * 0.42, r * 1.2, '#7A5200');
  }

  // ---------- Sam ----------
  function payslip(ctx, [x, y], k = 1) {
    scaled(ctx, x + 45, y - 78, k, () => {
      ctx.rotate(0.07);
      G.rrect(ctx, -105, -90, 210, 180, 8, { fill: C.paper, seed: 7 });
      txt(ctx, 'PAYSLIP', 0, -52, 24, C.paperInk, { weight: 800 });
      G.line(ctx, [[-80, -36], [80, -36]], { color: C.paperInk, lw: 2, seed: 8 });
      txt(ctx, '$4,200', 0, 22, 50, '#17604A');
      txt(ctx, 'take-home / month', 12, 60, 18, C.paperInk, { weight: 600 });
      // thumb in front of the card so the paw grips it
      ctx.save(); ctx.translate(-100, 70); ctx.rotate(0.3);
      G.rrect(ctx, -13, -30, 26, 52, 13, { fill: '#43362B', seed: 9 });
      ctx.lineWidth = 4; ctx.strokeStyle = '#16110E'; ctx.beginPath(); ctx.roundRect(-13, -30, 26, 52, 13); ctx.stroke();
      ctx.restore();
    });
  }
  const SAM_STYLE = { skin: '#E0A982', hair: '#4A2E1A', hairStyle: 'short', facialHair: 'stubble', outfit: 'shirt', shirt: '#7FB3D5', collar: '#FFFFFF', bottoms: 'pants', shorts: '#2E3B4E', build: 'regular', shoes: '#3A2A22' };
  const FACE = { confident: ['normal', 'neutral', 'smirk'], proud: ['happy', 'up', 'grin'], realization: ['wide', 'worried', 'o'], deadpan: ['normal', 'neutral', 'flat'], disappointed: ['normal', 'worried', 'wavy'], sly: ['normal', 'determined', 'smirk'] };
  const GEST = { crossed: 'akimbo', point: 'point', talk: 'shrug', shrug: 'shrug', tense: 'facepalm', slump: undefined, neutral: undefined, hold: undefined };
  function samHuman(ctx, t, o) {
    const [eyes, brows, mouth] = FACE[o.expr] || FACE.confident;
    const pose = typeof o.pose === 'object' ? o.pose.to : o.pose;
    const s = (o.s || 1) * 1.55;
    const p = { x: o.x, y: o.y, s, sx: o.sx, pose: 'stand', style: SAM_STYLE, eyes, brows, mouth, blink: o.blink, sweat: o.sweat, gesture: GEST[pose], look: o.sx === -1 ? -0.5 : 0.4 };
    if (pose === 'slump') { p.headY = 14; p.headRot = 0.08; }
    if (o.handL) { p.gesture = undefined; p.handR = [o.x + 150 * s, o.y - 330 * s]; }
    Ch.person(ctx, p);
    return { handL: [o.x + 60 * s, o.y - 330 * s] };
  }
  const PAYSLIP_POSE = { chest: 0.4, headRot: -0.03, handR: [185, -385], gripR: 'hold' };
  function act(ctx, t, keys, base) { return Ch.tanukiAct(ctx, t, keys, { y: 985, ...base, s: (base.s || 1) * 0.86 }); }
  function sam(ctx, t, o) {
    if (globalThis.HUMAN_SAM) { const b = Math.sin(t * 2.2) * 0.004; return samHuman(ctx, t, { y: 985, s: 1, sy: 1 + b, blink: (t % 3.7) < 0.12 ? 1 : 0, ...o }); }
    const b = Math.sin(t * 2.2) * 0.004;
    return Ch.tanuki(ctx, { y: 985, s: 1, sy: 1 + b, tail: -0.35 + 0.2 * Math.sin(t * 3), blink: (t % 3.7) < 0.12 ? 1 : 0, ...o });
  }

  // ================= INTRO =================
  function sH0(ctx, t) { // HOOK: Sam is about to lose over $100,000. And Sam is the careful one.
    bg(ctx);
    const z = 1 + 0.04 * io(t, 0, 6);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    const tD = wt('h0', 'dollars'), tC = wt('h0', 'careful');
    act(ctx, t, [
      { t: -0.3, pose: 'shock', expr: 'realization', sweat: 1 },
      { t: wt('h0', 'lose') - 0.05, pose: 'shock', expr: 'realization', anim: 'stagger', sweat: 1, dur: 0.22 },
      { t: wt('h0', 'and') - 0.1, pose: 'crossed', expr: 'confident' },
      { t: tC - 0.1, pose: 'crossed', expr: 'proud', anim: 'nod' },
    ], { x: 420, s: 1.15 });
    // the money: rolls up from the very first frame, lands on 100,000 on "dollars"
    const u = clamp(t / Math.max(0.5, tD - 0.05));
    const v = u >= 1 ? 100000 : 9000 + 91000 * ease.outCubic(u);
    const sh = 12 * hit(t, tD, 6);
    ctx.save(); ctx.translate(U.noise1(t * 40, 3) * sh, U.noise1(t * 40, 4) * sh);
    txt(ctx, 'SAM WILL LOSE', 1250, 300, 72, C.gold, { weight: 900 });
    const k = 1 + 0.12 * hit(t, tD, 5);
    scaled(ctx, 1270, 500, k, () => txt(ctx, money(v) + (u >= 1 ? '+' : ''), 0, 0, 185, C.red));
    txt(ctx, 'in the next 10 years', 1250, 640, 64, C.ink, { weight: 800 });
    ctx.restore();
    // ...and Sam is the careful one
    const kc = pop(t, tC - 0.05);
    scaled(ctx, 1250, 830, kc, () => {
      G.rrect(ctx, -350, -62, 700, 124, 62, { fill: C.gold, seed: 91 });
      G.line(ctx, [[-300, 0], [-276, 26], [-236, -28]], { color: C.paperInk, lw: 14, seed: 92 });
      txt(ctx, 'THE CAREFUL ONE', 45, 20, 56, C.paperInk);
    });
    ctx.restore();
  }

  function sI0(ctx, t) { // Sam, 34, $4,200, never done anything stupid
    bg(ctx);
    const z = 1 + 0.03 * io(t, 0, 8);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    const tk = act(ctx, t, [
      { t: 0, pose: 'neutral', expr: 'confident' },
      { t: wt('i0', 'sam') - 0.1, pose: 'wave', expr: 'proud', anim: 'wave' },
      { t: wt('i0', 'four') - 0.25, pose: PAYSLIP_POSE, expr: 'confident' },
      { t: wt('i0', 'never') - 0.1, pose: PAYSLIP_POSE, expr: 'proud', anim: 'nod' },
    ], { x: 420, s: 1.15 });
    payslip(ctx, tk.handR, pop(t, wt('i0', 'four') - 0.1));
    scaled(ctx, 800, 250, pop(t, 0.1), () => { G.rrect(ctx, -170, -52, 340, 104, 52, { fill: C.gold, seed: 3 }); txt(ctx, 'SAM, 34', 0, 22, 62, C.paperInk); });
    bill(ctx, t, 1380, 250, 1.1 * pop(t, 0.25));
    scaled(ctx, 1380, 405, pop(t, 1.5) * (1 - fade(t, wt('i0', 'never') - 0.3, 0.25)), () => txt(ctx, 'the price of 9 “sensible” decisions', 0, 0, 52, C.ink));
    const a = wt('i0', 'never');
    ['Never did', 'anything stupid', 'with money.'].forEach((s, i) => {
      const k = pop(t, a + i * 0.42);
      scaled(ctx, 1300, 520 + i * 110, k, () => txt(ctx, s, 0, 0, 92, i === 1 ? C.gold : C.ink));
    });
    ctx.restore();
  }

  function icon(ctx, kind) {
    if (kind === 0) { // dice
      G.rrect(ctx, -80, -80, 160, 160, 26, { fill: C.paper, seed: 1 });
      for (const [x, y] of [[-40, -40], [40, 40], [0, 0], [-40, 40], [40, -40]]) G.ellipse(ctx, x, y, 14, 14, { fill: C.paperInk, seed: 2 });
    } else if (kind === 1) { // a chart that peaks and crashes
      G.rrect(ctx, -95, -80, 190, 160, 18, { fill: C.card, stroke: C.mute, lw: 4, seed: 3 });
      G.line(ctx, [[-70, 45], [-35, 10], [-10, 25], [25, -55], [45, -20], [70, 50]], { color: C.gold, lw: 9, seed: 4 });
      coin(ctx, 25, -62, 20, 5);
    } else { // handbag
      G.ellipse(ctx, 0, -50, 46, 50, { stroke: C.gold, lw: 10, seed: 6 });
      G.rrect(ctx, -90, -40, 180, 125, 22, { fill: '#C96F4A', seed: 7 });
      G.rrect(ctx, -22, -6, 44, 30, 6, { fill: C.gold, seed: 8 });
    }
  }
  function sI1(ctx, t) { // No gambling. No crypto. No designer bags.
    bg(ctx);
    act(ctx, t, [
      { t: 0, pose: 'crossed', expr: 'proud' },
      { t: wt('i1', 'gambling') - 0.1, pose: 'crossed', expr: 'deadpan', anim: 'shake' },
      { t: wt('i1', 'crypto') - 0.05, pose: 'crossed', expr: 'deadpan', anim: 'shake' },
      { t: wt('i1', 'designer') - 0.05, pose: 'crossed', expr: 'sly', anim: 'shake' },
    ], { x: 330 });
    bill(ctx, t, 1380, 190, 0.8);
    const ws = [wt('i1', 'gambling'), wt('i1', 'crypto'), wt('i1', 'designer')];
    const done = [ws[0] + 0.35, ws[1] + 0.9, ws[2] + 0.7];
    const labels = ['GAMBLING', 'CRYPTO AT THE TOP', 'DESIGNER BAGS'];
    ws.forEach((w0, i) => {
      const x = 860 + i * 370, y = 520;
      scaled(ctx, x, y, pop(t, w0 - 0.15), () => {
        icon(ctx, i);
        txt(ctx, labels[i], 0, 150, 30, C.mute, { weight: 800 });
        const k = pop(t, done[i], 0.22);
        if (k > 0) { // "NO" strike
          ctx.save(); ctx.scale(k, k); ctx.rotate(-0.1);
          G.rrect(ctx, -80, -38, 160, 76, 12, { fill: C.green, seed: 9 }); txt(ctx, 'NO', 0, 22, 62, C.paperInk);
          ctx.restore();
        }
      });
    });
  }

  function sI2(ctx, t) { // ...lose almost $109,000. More than two years of salary.
    bg(ctx);
    const fell = t > ev.billUp + 0.5;
    const drop = io(t, ev.billUp + 0.3, 0.5);
    const sh = 14 * hit(t, ev.billUp + 1.3, 6);
    ctx.save(); ctx.translate(U.noise1(t * 40, 1) * sh, U.noise1(t * 40, 2) * sh);
    void drop;
    act(ctx, t, [
      { t: 0, pose: 'crossed', expr: 'sly' },
      { t: wt('i2', 'yet'), pose: 'think', expr: 'deadpan', look: 1 },
      { t: ev.billUp - 0.05, pose: 'shock', expr: 'realization', anim: 'stagger', sweat: 1, dur: 0.22 },
      { t: wt('i2', 'five') + 0.3, pose: 'facepalm', expr: 'disappointed', sweat: 1 },
      { t: wt('i2', 'more'), pose: 'sad', expr: 'disappointed', droop: 0.6, dur: 0.5 },
    ], { x: 330 });
    txt(ctx, 'OVER THE NEXT 10 YEARS', 1190, 190, 44, C.mute, { weight: 800, alpha: fade(t, wt('i2', 'over')) });
    { const m = io(t, seg.i2[0], 0.6); bill(ctx, t, lerp(1380, 1190, m), lerp(190, 360, m), lerp(0.8, 1.25, m)); }
    // 26 months of salary
    const t0 = wt('i2', 'more') - 0.1;
    if (t >= t0) {
      txt(ctx, '= 25 MONTHS OF SALARY', 1190, 600, 46, C.ink, { alpha: fade(t, t0) });
      for (let i = 0; i < 25; i++) {
        const k = pop(t, t0 + 0.15 + i * 0.045, 0.2);
        const x = 780 + (i % 13) * 63, y = 660 + Math.floor(i / 13) * 76;
        scaled(ctx, x + 28, y + 30, k, () => { G.rrect(ctx, -26, -30, 52, 60, 8, { fill: C.red, seed: 200 + i }); G.rrect(ctx, -26, -30, 52, 16, 6, { fill: '#C23B30', seed: 230 + i }); });
      }
    }
    ctx.restore();
  }

  function doorsRow(ctx, t, o = {}) {
    for (let i = 0; i < 9; i++) door(ctx, t, i, o.each ? o.each(i) : {});
  }
  function sI3(ctx, t) { // Not to scams. To nine decisions...
    bg(ctx);
    const a = wt('i3', 'nine');
    txt(ctx, 'Not to scams.', W / 2, 150, 84, C.ink, { alpha: fade(t, wt('i3', 'not')) * (1 - fade(t, a - 0.3, 0.3)) });
    txt(ctx, 'To 9 decisions everyone calls sensible.', W / 2, 130, 72, C.gold, { alpha: fade(t, a - 0.1, 0.3) });
    const pan = io(t, a, seg.i3[1] - a - 0.3);
    cam(ctx, 1.5, lerp(DX(0) + 430, DX(8) - 430, pan), 560, () => doorsRow(ctx, t, { each: (i) => ({ a: pop(t, a + i * 0.14) }) }));
    // who approves: bank, dealer, friends
    const who = [['THE BANK', wt('i3', 'bank')], ['THE CAR DEALER', wt('i3', 'car')], ['YOUR FRIENDS', wt('i3', 'most')]];
    who.forEach(([s, w0], i) => scaled(ctx, 400 + i * 560, 990, pop(t, w0), () => { G.rrect(ctx, -250, -50, 500, 100, 50, { fill: C.card, seed: 300 + i }); outline(ctx, -250, -50, 500, 100, 50, C.green, 5, 300 + i); txt(ctx, '✓ ' + s, 0, 18, 50, C.green); }));
  }

  function sI4(ctx, t) { // rank all nine... watch the counter
    bg(ctx);
    const a = wt('i4', 'rank');
    const back = io(t, seg.i4[0], 0.9);
    cam(ctx, lerp(1.5, 1, back), lerp(DX(8) - 430, W / 2, back), lerp(560, H / 2, back), () => {
      doorsRow(ctx, t);
      for (let i = 0; i < 9; i++) number(ctx, i, pop(t, a + i * 0.1));
    });
    for (let i = 0; i < 9; i++) scaled(ctx, DX(i), 872, pop(t, wt('i4', 'price') + i * 0.07), () => { ctx.rotate(Math.sin(i * 1.9) * 0.08 + Math.sin(t * 2 + i) * 0.03); G.rrect(ctx, -80, -38, 160, 76, 10, { fill: C.paper, seed: 400 + i }); txt(ctx, '$ ?', 0, 20, 54, '#C23B30'); });
    const c0 = wt('i4', 'cheapest'), c1 = wt('i4', 'most');
    txt(ctx, 'CHEAPEST', DX(0) + 60, 1000, 50, C.mute, { alpha: fade(t, c0) });
    txt(ctx, 'MOST EXPENSIVE', DX(8) - 150, 1000, 50, C.red, { alpha: fade(t, c1) });
    if (t > c0) { const k = io(t, c0, c1 - c0 + 0.4); G.line(ctx, [[DX(0) + 220, 984], [lerp(DX(0) + 220, DX(8) - 400, k), 984]], { color: C.mute, lw: 6, seed: 4 }); }
    // counter flies to its corner
    const m = io(t, ev.billReset - 0.1, 0.7), sh = pop(t, wt('i4', 'put') - 0.2);
    bill(ctx, t, lerp(W / 2, CORNER[0], m), lerp(140, CORNER[1], m), lerp(0.95, CORNER[2], m) * sh);
    const up = wt('i4', 'only');
    if (t > up) { const y = 240 - 14 * Math.abs(Math.sin((t - up) * 5)); G.poly(ctx, [[CORNER[0], y - 30], [CORNER[0] + 34, y + 14], [CORNER[0] - 34, y + 14]], { fill: C.red, seed: 9 }); }
  }

  function threads(ctx, t, t0) {
    [1, 2, 3, 6, 7].forEach((i, n) => { // doors #8 #7 #6 #3 #2
      const k = io(t, t0 + n * 0.16, 0.45); if (k <= 0) return;
      const x0 = DX(8), y0 = DFLOOR - 395, x1 = DX(i), pts = [];
      for (let s = 0; s <= 20 * k; s++) { const u = s / 20; pts.push([lerp(x0, x1, u), y0 - 40 - Math.sin(Math.PI * u) * (70 + (8 - i) * 22)]); }
      if (pts.length > 1) G.line(ctx, pts, { color: C.red, lw: 5, seed: 50 + i });
      if (k >= 1) G.ellipse(ctx, x1, y0 - 40, 9, 9, { fill: C.red, seed: 70 + i });
    });
  }
  function sI5(ctx, t) { // number one is a single question, behind five of the other eight
    bg(ctx);
    const lk = t >= ev.lock;
    const th = wt('i5', 'hiding');
    const close = lk ? 1 - io(t, th - 0.5, 0.7) : 0;
    cam(ctx, lerp(1, 2.2, close), lerp(W / 2, DX(8) - 110, close), lerp(H / 2, 520, close), () => {
      doorsRow(ctx, t, { each: (i) => ({ locked: i === 8 && lk }) });
      for (let i = 0; i < 9; i++) number(ctx, i, 1);
      const g = hit(t, ev.lock, 5);
      if (g > 0.01) { ctx.save(); ctx.globalAlpha = g * 0.5; ctx.fillStyle = C.red; ctx.fillRect(DX(8) - 120, 300, 240, 520); ctx.restore(); }
      threads(ctx, t, th);
    });
    { const ba = fade(t, wt('i5', 'not')); if (ba > 0) { ctx.save(); ctx.globalAlpha = 0.88 * ba; const gr = ctx.createLinearGradient(0, 880, 0, 960); gr.addColorStop(0, 'rgba(8,28,22,0)'); gr.addColorStop(1, 'rgba(8,28,22,1)'); ctx.fillStyle = gr; ctx.fillRect(0, 880, W, 80); ctx.fillStyle = 'rgba(8,28,22,1)'; ctx.fillRect(0, 960, W, H - 960); ctx.restore(); } }
    txt(ctx, 'Not a purchase.', 560, 985, 76, C.ink, { alpha: fade(t, wt('i5', 'not')) });
    txt(ctx, 'One question.', 1250, 985, 76, C.red, { alpha: fade(t, wt('i5', 'single')) });
    cornerBill(ctx, t);
  }

  function sI6(ctx, t) { // we start small: door 9 opens, a coin rolls out
    bg(ctx);
    const z = io(t, seg.i6[0], 1.6);
    const k = lerp(1, 2.1, z), cx = lerp(W / 2, DX(0) + 190, z), cy = lerp(H / 2, 540, z);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-cx, -cy);
    const op = io(t, ev.doorOpen - 0.5, 0.5);
    doorsRow(ctx, t, { each: (i) => ({ locked: i === 8, open: i === 0 ? op : 0 }) });
    for (let i = 0; i < 9; i++) number(ctx, i, 1 - z);
    const c = clamp((t - ev.doorOpen) / 0.9);
    if (c > 0) { const x = DX(0) + 20 + 170 * c, y = DFLOOR - 26 - Math.abs(Math.sin(c * Math.PI * 2.5)) * 60 * (1 - c); coin(ctx, x, y, 26, 3); }
    ctx.restore();
    cornerBill(ctx, t);
  }

  // ================= TRAP #9 =================
  function chapter(ctx, t) {
    const a = ev.chapter, k = 1.45 * pop(t, a, 0.3), out = 1 - fade(t, a + 4, 0.3);
    if (out <= 0) return;
    ctx.save(); ctx.globalAlpha = out;
    scaled(ctx, 380, 175, k, () => { G.rrect(ctx, -220, -90, 440, 180, 22, { fill: C.gold, seed: 5 }); txt(ctx, 'TRAP #9', 0, -8, 72, C.paperInk); txt(ctx, 'The reward card', 0, 52, 38, C.paperInk, { weight: 800 }); });
    ctx.restore();
  }
  function creditCard(ctx, x, y, k, rot, label = '1% BACK') {
    scaled(ctx, x, y, k, () => {
      ctx.rotate(rot);
      G.rrect(ctx, -250, -158, 500, 316, 28, { fill: '#1E7559', stroke: '#3CCB8F', lw: 5, seed: 11 });
      G.rrect(ctx, -200, -80, 84, 62, 10, { fill: C.gold, seed: 12 });
      txt(ctx, label, 20, 70, 76, C.paper);
      txt(ctx, 'SAM  •••• 4200', -60, 128, 28, '#BFE9D6', { weight: 700 });
    });
  }
  function jar(ctx, x, y, fill, label) {
    G.rrect(ctx, x - 95, y - 210, 190, 210, 26, { fill: 'rgba(255,255,255,0.12)', seed: 21 }); outline(ctx, x - 95, y - 210, 190, 210, 26, C.ink, 6, 21); G.rrect(ctx, x - 105, y - 232, 210, 26, 10, { fill: C.ink, seed: 22 });
    const n = Math.round(fill * 12);
    for (let i = 0; i < n; i++) coin(ctx, x - 55 + (i % 4) * 37 + (Math.floor(i / 4) % 2) * 10, y - 26 - Math.floor(i / 4) * 40, 20, 40 + i);
    if (label) txt(ctx, label, x, y + 86, 84, C.green);
  }
  function sN0(ctx, t) { // 1% back, $12,000 a year, $120 back. Free money.
    bg(ctx);
    act(ctx, t, [
      { t: 0, pose: 'present', expr: 'confident' },
      { t: wt('n0', 'twelve') - 0.1, pose: 'point', expr: 'confident' },
      { t: wt('n0', 'free') - 0.1, pose: 'thumbs', expr: 'proud', anim: 'bounce' },
    ], { x: 300, s: 0.95 });
    creditCard(ctx, 1000, 440, pop(t, line.n0.t), -0.06 + Math.sin(t * 1.5) * 0.01);
    txt(ctx, '$12,000 a year × 1%', 1000, 720, 64, C.ink, { alpha: fade(t, wt('n0', 'twelve')) });
    const a = wt('n0', 'one', 1), f = clamp((t - a) / 1.6);
    if (t > wt('n0', 'twelve')) jar(ctx, 1560, 760, f, f > 0 ? '+' + money(120 * f) : null);
    for (let i = 0; i < 12; i++) { // coins arc from the card into the jar
      const u = clamp((t - a - i * 0.12) / 0.5); if (u <= 0 || u >= 1) continue;
      coin(ctx, lerp(1200, 1560, u), lerp(440, 560, u) - Math.sin(Math.PI * u) * 170, 20, i);
    }
    const fm = pop(t, wt('n0', 'free'));
    scaled(ctx, 1560, 330, fm, () => { ctx.rotate(-0.08); outline(ctx, -260, -70, 520, 130, 16, C.gold, 9, 77); txt(ctx, 'FREE MONEY', 0, 22, 74, C.gold); });
    chapter(ctx, t);
    cornerBill(ctx, t);
  }

  function pipe(ctx, x0, x1, y) {
    G.rrect(ctx, x0, y - 44, x1 - x0, 88, 10, { fill: '#2B6B58', stroke: '#3CCB8F', lw: 4, seed: 31 });
    G.rrect(ctx, x1 - 26, y - 58, 40, 116, 8, { fill: '#3CCB8F', seed: 32 });
  }
  function sN1(ctx, t) { // the points are not a gift. Somebody pays for them.
    bg(ctx);
    const m = io(t, line.n1.t, 1.1), dx = 430 * m;
    ctx.save(); ctx.translate(dx, 0);
    pipe(ctx, -700, 640, 420);
    for (let i = 0; i < 7; i++) { const u = ((t * 0.5 + i / 7) % 1); coin(ctx, lerp(-600, 600, u), 420 + Math.sin(u * 30) * 4, 20, i); }
    creditCard(ctx, 900, 420, 1, -0.06);
    jar(ctx, 1480 - dx * 0.3, 760, 1, '+$120');
    ctx.restore();
    const q = pop(t, wt('n1', 'not') - 0.1);
    scaled(ctx, 520, 190, q * (1 - fade(t, wt('n1', 'somebody') - 0.2, 0.2)), () => txt(ctx, 'Not a gift.', 0, 0, 84, C.ink));
    scaled(ctx, 620, 190, pop(t, wt('n1', 'somebody')), () => txt(ctx, 'Somebody pays for them.', 0, 0, 84, C.red));
    scaled(ctx, 150, 640, pop(t, wt('n1', 'somebody') + 0.3), () => txt(ctx, '?', 0, 0, 200, C.red));
    cornerBill(ctx, t);
  }

  const SK = Ch.SKIN_TONES || [];
  const PEOPLE = [
    { skin: SK[1], hair: '#2B1B12', hairStyle: 'short', outfit: 'hoodie', shirt: '#C96F4A', bottoms: 'pants', shorts: '#26343A' },
    { skin: SK[3], hair: '#111111', hairStyle: 'curly', outfit: 'tee', shirt: '#6FA8DC', bottoms: 'pants', shorts: '#2C2C3A' },
    { skin: SK[0], hair: '#B5651D', hairStyle: 'ponytail', outfit: 'shirt', shirt: '#E8D9BC', bottoms: 'pants', shorts: '#3A2F2A' },
    { skin: SK[4], hair: '#222222', hairStyle: 'buzz', outfit: 'tee', shirt: '#B59AE0', bottoms: 'pants', shorts: '#2A3A33' },
    { skin: SK[2], hair: '#4A2E1A', hairStyle: 'bun', outfit: 'suit', robe: '#2E4057', trim: '#F2B33D', bottoms: 'pants', shorts: '#2E4057' },
    { skin: SK[5], hair: '#000000', hairStyle: 'short', outfit: 'shirt', shirt: '#9BD3B4', bottoms: 'pants', shorts: '#30303A', glasses: 'round' },
  ];
  function groups(ctx, t, flow, ly = 300) {
    for (let i = 0; i < 3; i++) {
      Ch.person(ctx, { x: 250 + i * 150, y: 900 - (i % 2) * 30, pose: 'stand', s: 0.72, style: PEOPLE[i], mouth: flow > 0.3 ? 'wavy' : 'flat', brows: flow > 0.3 ? 'worried' : 'neutral', eyes: 'normal', look: 0.6 });
      Ch.person(ctx, { x: 1370 + i * 150, y: 900 - (i % 2) * 30, pose: 'stand', s: 0.72, style: PEOPLE[3 + i], mouth: flow > 0.3 ? 'grin' : 'smile', eyes: flow > 0.3 ? 'happy' : 'normal', look: -0.6, gesture: flow > 0.6 && i === 1 ? 'cheer' : undefined });
    }
    scaled(ctx, 400, ly, 1, () => { G.rrect(ctx, -250, -44, 500, 88, 14, { fill: C.red, seed: 41 }); txt(ctx, 'LEAVE SOME UNPAID', 0, 15, 42, C.paperInk); });
    scaled(ctx, 1520, ly, 1, () => { G.rrect(ctx, -210, -44, 420, 88, 14, { fill: C.green, seed: 42 }); txt(ctx, 'PAY IT ALL OFF', 0, 15, 42, C.paperInk); });
    if (flow > 0) for (let i = 0; i < 14; i++) {
      const u = ((t * 0.45 + i / 14) % 1); if (u > flow) continue;
      coin(ctx, lerp(520, 1400, u), 640 - Math.sin(Math.PI * u) * 150, 20, i);
    }
  }
  function sN2(ctx, t) { // the Fed measured it: ~$15 billion a year moves between the groups
    bg(ctx, 860);
    const a = wt('n2', 'mostly') - 0.4;
    groups(ctx, t, clamp((t - a) / 1.2), 410);
    txt(ctx, 'Federal Reserve research', 700, 110, 52, C.mute, { weight: 800, alpha: fade(t, line.n2.t + 0.2) });
    scaled(ctx, 900, 270, pop(t, wt('n2', 'fifteen')), () => { txt(ctx, '$15 billion', 0, 0, 120, C.gold); txt(ctx, 'a year', 0, 62, 50, C.ink); });
    if (t > a) { const k = io(t, a, 0.8); G.line(ctx, [[640, 760], [lerp(640, 1280, k), 760]], { color: C.gold, lw: 8, seed: 3 }); if (k >= 1) G.poly(ctx, [[1310, 760], [1270, 735], [1270, 785]], { fill: C.gold, seed: 4 }); }
    cornerBill(ctx, t);
  }
  function sN3(ctx, t) { // which group are you in? Sam: $1,500 left on the card
    bg(ctx, 860);
    groups(ctx, t, 1, lerp(410, 300, io(t, seg.n3[0], 0.6)));
    const sl = io(t, wt('n3', 'fifteen') + 0.6, 3.2), x = lerp(960, 690, sl);
    if (sl > 0.15) for (let i = 0; i < 5; i++) { const u = ((t * 0.7 + i / 5) % 1); coin(ctx, lerp(x + 60, 1400, u), lerp(700, 640, u) - Math.sin(Math.PI * u) * 230, 20, 60 + i); }
    const worried = t > wt('n3', 'fifteen');
    void worried;
    act(ctx, t, [
      { t: 0, pose: 'shrug', expr: 'confident' },
      { t: wt('n3', 'fifteen') - 0.1, pose: 'tense', expr: 'realization', sweat: 1 },
      { t: wt('n3', 'nothing') - 0.1, pose: 'sad', expr: 'disappointed', droop: 0.5 },
    ], { x, y: 960, s: 0.82, rot: -0.05 * sl });
    scaled(ctx, 760, 170, pop(t, wt('n3', 'which') - 0.1) * (1 - fade(t, wt('n3', 'sam') - 0.2, 0.2)), () => txt(ctx, 'Which group are you in?', 0, 0, 80, C.ink));
    scaled(ctx, 1010, 220, pop(t, wt('n3', 'fifteen') - 0.1), () => { creditCard(ctx, 0, 0, 0.55, 0.05, '$1,500'); txt(ctx, 'UNPAID AT MONTH END', 0, 150, 46, C.red); });
    cornerBill(ctx, t);
  }

  function sN4(ctx, t) { // chalk: $1,500 x 21% = $315 a year
    bg(ctx, 0);
    txt(ctx, 'What the unpaid part costs', W / 2, 170, 56, C.mute, { weight: 800, alpha: fade(t, line.n4.t) });
    const rows = [['$1,500', line.n4.t + 0.1, C.ink, 'left unpaid'], ['× 21%', wt('n4', 'twenty-one'), C.gold, 'interest per year'], ['= $315', wt('n4', 'three'), C.red, 'paid to the bank, every year']];
    rows.forEach(([s, t0, col, note], i) => {
      const k = pop(t, t0);
      scaled(ctx, 760, 360 + i * 190, k, () => txt(ctx, s, 0, 0, 150, col, { align: 'right' }));
      txt(ctx, note, 820, 345 + i * 190, 54, C.mute, { align: 'left', weight: 700, alpha: fade(t, t0 + 0.2) });
    });
    if (t > rows[2][1] - 0.15) G.line(ctx, [[300, 600], [300 + 500 * io(t, rows[2][1] - 0.15, 0.3), 600]], { color: C.ink, lw: 7, seed: 5 });
    act(ctx, t, [
      { t: 0, pose: 'think', expr: 'deadpan' },
      { t: wt('n4', 'three') - 0.1, pose: 'facepalm', expr: 'disappointed' },
    ], { x: 1690, y: 1020, s: 0.72, sx: -1 });
  }
  function sN5(ctx, t) { // chalk: 120 in, 315 out = -195 a year
    bg(ctx, 0);
    const a = line.n5.t, b = wt('n5', 'three'), c = wt('n5', 'one', 1);
    const tilt = 0.24 * ease.outBack(clamp((t - b) / 0.6), 2) + 0.01 * Math.sin(t * 3);
    const px = 560, py = 400, L = 360;
    G.poly(ctx, [[px, py], [px - 80, 860], [px + 80, 860]], { fill: C.mute, seed: 6 });
    ctx.save(); ctx.translate(px, py); ctx.rotate(tilt);
    G.line(ctx, [[-L, 0], [L, 0]], { color: C.ink, lw: 12, seed: 7 });
    ctx.restore();
    const pan = (side, big, label, col, k) => {
      const x = px + side * L * Math.cos(tilt), y = py + side * L * Math.sin(tilt);
      G.line(ctx, [[x, y], [x - 110, y + 190]], { color: C.ink, lw: 5, seed: 8 }); G.line(ctx, [[x, y], [x + 110, y + 190]], { color: C.ink, lw: 5, seed: 9 });
      G.rrect(ctx, x - 140, y + 190, 280, 22, 10, { fill: C.ink, seed: 10 });
      scaled(ctx, x, y + 190, k, () => { const r = big ? 96 : 56; G.ellipse(ctx, 0, -r, r, r, { fill: col, seed: 11 }); txt(ctx, label, 0, -r + (big ? 22 : 14), big ? 62 : 40, C.paperInk); });
    };
    pan(-1, false, '+120', C.green, pop(t, a));
    pan(1, true, '−315', C.red, pop(t, b));
    txt(ctx, 'IN', px - L, 250, 50, C.green, { alpha: fade(t, a) });
    txt(ctx, 'OUT', px + L, 250, 50, C.red, { alpha: fade(t, b) });
    scaled(ctx, 1480, 470, pop(t, c), () => { txt(ctx, '−$195', 0, 0, 170, C.red); txt(ctx, 'a year', 0, 80, 56, C.ink); });
    txt(ctx, 'for the feeling', 1480, 660, 64, C.gold, { weight: 800, alpha: fade(t, wt('n5', 'for')) }); txt(ctx, 'of being rewarded', 1480, 735, 64, C.gold, { weight: 800, alpha: fade(t, wt('n5', 'for') + 0.25) });
  }

  function sN6(ctx, t) { // ten years: $1,950 (stamp + counter)
    bg(ctx);
    const sh = 22 * hit(t, ev.stamp, 6);
    ctx.save(); ctx.translate(U.noise1(t * 40, 1) * sh, U.noise1(t * 40, 2) * sh);
    txt(ctx, '$195 × 10 years', W / 2, 250, 70, C.mute, { alpha: fade(t, line.n6.t) });
    const k = t < ev.stamp ? 0 : lerp(2.6, 1, ease.outCubic(clamp((t - ev.stamp) / 0.16)));
    scaled(ctx, W / 2, 560, k, () => {
      ctx.rotate(-0.07);
      G.rrect(ctx, -520, -170, 1040, 340, 30, { stroke: C.red, lw: 16, seed: 13 });
      txt(ctx, 'TRAP #9  THE REWARD CARD', 0, -70, 54, C.red);
      txt(ctx, '$1,950', 0, 110, 190, C.red);
    });
    act(ctx, t, [
      { t: 0, pose: 'sad', expr: 'deadpan', droop: 0.5 },
      { t: ev.stamp, pose: 'shock', expr: 'realization', anim: 'stagger', sweat: 1, dur: 0.18 },
      { t: ev.stamp + 1.1, pose: 'sad', expr: 'disappointed', droop: 0.8, dur: 0.5 },
    ], { x: 260, s: 0.85 });
    ctx.restore();
    const f = hit(t, ev.stamp, 12); if (f > 0.02) { ctx.fillStyle = `rgba(255,246,233,${0.5 * f})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }

  function sN7(ctx, t) { // the rule
    bg(ctx);
    act(ctx, t, [
      { t: 0, pose: 'present', expr: 'sly' },
      { t: wt('n7', 'leave') - 0.1, pose: 'point', expr: 'sly' },
      { t: wt('n7', 'paying') - 0.1, pose: 'akimbo', expr: 'confident', anim: 'nod' },
    ], { x: 300, s: 0.95 });
    txt(ctx, 'THE RULE', 1150, 250, 54, C.mute, { weight: 800, alpha: fade(t, line.n7.t) });
    scaled(ctx, 1150, 420, pop(t, wt('n7', 'leave')), () => txt(ctx, 'Leave some unpaid', 0, 0, 104, C.ink));
    scaled(ctx, 1150, 530, pop(t, wt('n7', 'points')), () => txt(ctx, '=', 0, 0, 100, C.gold));
    scaled(ctx, 1150, 670, pop(t, wt('n7', 'not')), () => txt(ctx, 'the points are not free.', 0, 0, 100, C.red));
    txt(ctx, 'You are paying for them.', 1150, 810, 60, C.mute, { weight: 800, alpha: fade(t, wt('n7', 'paying')) });
    cornerBill(ctx, t);
  }

  function sN8(ctx, t) { // next: door 8, blue phone light
    bg(ctx);
    const z = io(t, seg.n8[0], 1.4) + 0.06 * clamp((t - seg.n8[0]) / 6);
    // after the line: the camera flies into the glowing door 8 (walk-through transition into trap #8)
    const thru = ease.inCubic(clamp((t - line.n8.end - 0.05) / (seg.p0[0] - line.n8.end - 0.05)));
    const k = lerp(1.25, 1.9, z) * (1 + 5 * thru), cx = lerp(lerp(DX(1) + 300, DX(1) + 120, z), DX(1) - 10, thru), cy = lerp(555, 640, thru);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-cx, -cy);
    const op = 0.45 * io(t, wt('n8', 'next') - 0.2, 0.8) + 0.55 * thru;
    doorsRow(ctx, t, { each: (i) => ({ locked: i === 8, open: i === 1 ? op : i === 0 ? 1 : 0, glow: i === 1 ? '#1B4E77' : null, tag: i === 0 ? { k: 1, text: '$1,950' } : i === 1 ? { k: pop(t, wt('n8', 'next') + 0.5), text: '#8  $ ?' } : null }) });
    ctx.restore();
    scaled(ctx, 1240, 965, pop(t, wt('n8', 'probably')) * (1 - thru), () => txt(ctx, 'Next: it’s in your hand right now.', 0, 0, 76, C.blue));
    const wash = clamp((thru - 0.55) / 0.45); if (wash > 0) { ctx.fillStyle = `rgba(27,78,119,${wash})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }


  // ================= TRAP #8 =================
  function chapter8(ctx, t) {
    const a = ev.chapter8, k = 1.45 * pop(t, a, 0.3), out = 1 - fade(t, a + 4, 0.3);
    if (out <= 0) return;
    ctx.save(); ctx.globalAlpha = out;
    scaled(ctx, 380, 175, k, () => { G.rrect(ctx, -220, -90, 440, 180, 22, { fill: C.gold, seed: 5 }); txt(ctx, 'TRAP #8', 0, -8, 72, C.paperInk); txt(ctx, 'The upgrade', 0, 52, 38, C.paperInk, { weight: 800 }); });
    ctx.restore();
  }
  // a phone: gen 0 = old (scratched, grey), gen>0 = new (shiny)
  function phone(ctx, x, y, k, gen = 1, rot = 0) {
    scaled(ctx, x, y, k, () => {
      ctx.rotate(rot);
      const body = gen ? '#2A2F3A' : '#5A5F66';
      G.rrect(ctx, -62, -120, 124, 240, 20, { fill: body, seed: 500 + gen });
      ctx.lineWidth = 5; ctx.strokeStyle = '#0B0F14'; ctx.beginPath(); ctx.roundRect(-62, -120, 124, 240, 20); ctx.stroke();
      const g = ctx.createLinearGradient(-50, -105, 50, 105);
      g.addColorStop(0, gen ? '#6FC3FF' : '#7C8C94'); g.addColorStop(1, gen ? '#3A6DE0' : '#4C5960');
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-52, -106, 104, 212, 12); ctx.fill();
      G.rrect(ctx, -18, -100, 36, 9, 4, { fill: '#0B0F14', seed: 3 });
      if (!gen) { G.line(ctx, [[-40, -60], [-6, -20], [-22, 18], [20, 52]], { color: '#DDE3E6', lw: 3, seed: 4 }); G.line(ctx, [[-6, -20], [30, -44]], { color: '#DDE3E6', lw: 3, seed: 5 }); }
      else { ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.moveTo(-52, -106); ctx.lineTo(10, -106); ctx.lineTo(-52, 10); ctx.fill(); }
    });
  }
  function heldPhone(ctx, t, [x, y], gen, k = 1) {
    scaled(ctx, x + 30, y - 70, k, () => {
      phone(ctx, 0, 0, 1, gen, 0.08);
      ctx.save(); ctx.translate(-58, 62); ctx.rotate(0.3);
      G.rrect(ctx, -13, -30, 26, 52, 13, { fill: '#43362B', seed: 9 });
      ctx.lineWidth = 4; ctx.strokeStyle = '#16110E'; ctx.beginPath(); ctx.roundRect(-13, -30, 26, 52, 13); ctx.stroke();
      ctx.restore();
    });
  }
  function sparkle(ctx, x, y, u) {
    if (u <= 0 || u >= 1) return;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = 60 + 110 * ease.outCubic(u); ctx.save(); ctx.globalAlpha = 1 - u; G.ellipse(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 9, 9, { fill: C.gold, seed: 600 + i }); ctx.restore(); }
  }
  function sP0(ctx, t) { // new phone every two years, same monthly bill
    bg(ctx);
    const s1 = wt('p0', 'new'), s2 = wt('p0', 'new', 1), s3 = wt('p0', 'shows');
    const gen = t < s2 ? (t < s1 ? 0 : 1) : 2;
    const tk = act(ctx, t, [
      { t: 0, pose: PAYSLIP_POSE, expr: 'confident' },
      { t: s1 - 0.05, pose: PAYSLIP_POSE, expr: 'proud', anim: 'nod' },
      { t: wt('p0', 'monthly') - 0.1, pose: PAYSLIP_POSE, expr: 'sly' },
      { t: s3 - 0.1, pose: PAYSLIP_POSE, expr: 'proud', anim: 'bounce' },
      { t: wt('p0', 'why') - 0.15, pose: 'shrug', expr: 'confident' },
    ], { x: 780, s: 1.0 });
    const showPhone = t < wt('p0', 'why') - 0.15;
    if (showPhone) {
      const sw = (t0) => 1 - 0.25 * hit(t, t0, 9) + 0.12 * Math.sin(Math.min(1, Math.max(0, t - t0) * 4) * Math.PI);
      heldPhone(ctx, t, tk.handR, gen, 1.25 * pop(t, line.p0.t + 0.1) * (t > s2 ? sw(s2) : t > s1 ? sw(s1) : 1));
      sparkle(ctx, tk.handR[0] + 30, tk.handR[1] - 70, (t - s1) / 0.6);
      sparkle(ctx, tk.handR[0] + 30, tk.handR[1] - 70, (t - s2) / 0.6);
    }
    // the bill that never changes
    const b0 = wt('p0', 'monthly') - 0.2;
    scaled(ctx, 1420, 500, pop(t, line.p0.t + 0.3), () => {
      G.rrect(ctx, -330, -250, 660, 500, 26, { fill: C.paper, seed: 700 });
      txt(ctx, 'PHONE PLAN', 0, -170, 44, C.paperInk, { weight: 800 });
      G.line(ctx, [[-270, -140], [270, -140]], { color: C.paperInk, lw: 3, seed: 701 });
      const rows = [['2027', line.p0.t + 0.4], ['2029', wt('p0', 'two')], ['2031', wt('p0', 'feels')]];
      rows.forEach(([yr, t0], i) => {
        const a = fade(t, t0, 0.25); if (a <= 0) return;
        txt(ctx, yr, -180, -70 + i * 70, 38, C.paperInk, { weight: 700, alpha: a });
        txt(ctx, '$42 / month', 120, -70 + i * 70, 44, '#17604A', { alpha: a });
      });
      const k = 1 + 0.15 * hit(t, b0 + 0.2, 6);
      if (t > b0) scaled(ctx, 0, 175, k * pop(t, b0), () => { G.rrect(ctx, -250, -46, 500, 92, 46, { fill: C.green, seed: 702 }); txt(ctx, 'SAME EVERY MONTH', 0, 16, 44, C.paperInk); });
    });
    scaled(ctx, 1420, 900, pop(t, wt('p0', 'why') - 0.1), () => txt(ctx, 'Why would you say no?', 0, 0, 80, C.gold));
    const out = 1 - clamp((t - seg.p0[0]) / 0.45); if (out > 0) { ctx.fillStyle = `rgba(27,78,119,${out})`; ctx.fillRect(0, 0, W, H); }
    chapter8(ctx, t);
    cornerBill(ctx, t);
  }

  function timeline(ctx, t, y, n, t0, label, sum, tSum, col) {
    const x0 = 250, x1 = 1440;
    G.line(ctx, [[x0, y], [x1, y]], { color: C.ink, lw: 6, seed: 710 + y });
    for (let yr = 0; yr <= 10; yr += 2) { const x = lerp(x0, x1, yr / 10); G.line(ctx, [[x, y - 14], [x, y + 14]], { color: C.ink, lw: 4, seed: 720 + yr }); txt(ctx, yr ? 'year ' + yr : 'now', x, y + 62, 40, C.mute, { weight: 700 }); }
    txt(ctx, label, x0 - 20, y - 250, 48, col, { weight: 800, align: 'left', alpha: fade(t, t0 - 0.3) });
    const step = 10 / n;
    for (let i = 0; i < Math.ceil(n); i++) {
      const x = lerp(x0, x1, (i * step) / 10) + 60, part = Math.min(1, n - i);
      const k = pop(t, t0 + i * 0.16, 0.25); if (k <= 0) continue;
      ctx.save();
      if (part < 1) { ctx.beginPath(); ctx.rect(x - 70, y - 220, 140 * part, 200); ctx.clip(); }
      phone(ctx, x, y - 120, 0.72 * k, 1, 0);
      ctx.restore();
      if (part < 1) txt(ctx, 'half', x + 40, y - 100, 52, col, { alpha: k, align: 'left' });
    }
    scaled(ctx, 1660, y - 80, pop(t, tSum), () => txt(ctx, sum, 0, 0, 92, col));
  }
  function sP12(ctx, t) { // chalk: 5 phones = $5,000 vs 2.5 phones = $2,500
    bg(ctx, 0);
    txt(ctx, 'A $1,000 phone, over 10 years', W / 2, 110, 56, C.mute, { weight: 800, alpha: fade(t, line.p1.t) });
    timeline(ctx, t, 430, 5, wt('p1', 'thousand-dollar') - 0.1, 'NEW EVERY 2 YEARS', '$5,000', wt('p1', 'five', 1), C.red);
    if (t > line.p1b.t - 0.2) {
      timeline(ctx, t, 820, t > line.p2.t - 0.2 ? 2.5 : 0, wt('p2', 'two') - 0.3, 'KEEP IT 4 YEARS', '$2,500', wt('p2', 'two', 1), C.green);
      // the payments: $42 for 2 years, then $0
      const xa = 250, xb = 250 + 1190 * 0.2, xc = 250 + 1190 * 0.4;
      const a1 = fade(t, wt('p1b', 'after'), 0.3), a2 = fade(t, wt('p1b', 'keep') - 0.1, 0.3);
      if (a1 > 0) { ctx.save(); ctx.globalAlpha = a1; G.rrect(ctx, xa + 4, 925, xb - xa - 8, 62, 14, { fill: '#7A3A33', seed: 900 }); txt(ctx, '$42 a month', (xa + xb) / 2, 967, 31, C.ink); ctx.restore(); }
      if (a2 > 0) { ctx.save(); ctx.globalAlpha = a2; G.rrect(ctx, xb + 4, 925, xc - xb - 8, 62, 14, { fill: '#2E6B4A', seed: 901 }); txt(ctx, '$0 a month', (xb + xc) / 2, 967, 31, C.ink); ctx.restore(); }
      scaled(ctx, 1150, 960, pop(t, wt('p1b', 'paid') - 0.1) * (1 - fade(t, line.p2.t - 0.3, 0.3)), () => txt(ctx, 'Paid off after 2 years.', 0, 0, 52, C.gold));
    }
  }

  function photo(ctx, x, y, k, label, sharp) {
    scaled(ctx, x, y, k, () => {
      G.rrect(ctx, -250, -190, 500, 380, 16, { fill: C.paper, seed: 800 });
      ctx.save(); ctx.beginPath(); ctx.roundRect(-230, -170, 460, 300, 10); ctx.clip();
      const g = ctx.createLinearGradient(0, -170, 0, 130); g.addColorStop(0, '#8FD0F0'); g.addColorStop(1, '#F6D7A8'); ctx.fillStyle = g; ctx.fillRect(-230, -170, 460, 300);
      G.ellipse(ctx, 120, -90, 40, 40, { fill: '#FFC94A', seed: 801 });
      G.poly(ctx, [[-230, 130], [-90, -40], [40, 130]], { fill: '#2F6B55', seed: 802 });
      G.poly(ctx, [[-40, 130], [110, -10], [230, 130]], { fill: '#1F5242', seed: 803 });
      if (!sharp) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(-230, -170, 460, 300); }
      ctx.restore();
      txt(ctx, label, 0, 172, 32, C.paperInk, { weight: 800 });
    });
  }
  function sP3(ctx, t) { // what did the other $2,500 buy? a slightly better camera
    bg(ctx);
    txt(ctx, 'What did the other $2,500 buy?', 760, 140, 62, C.ink, { alpha: fade(t, line.p3.t) });
    photo(ctx, 620, 520, pop(t, line.p3.t + 0.1), 'OLD PHONE', false);
    photo(ctx, 1300, 520, pop(t, line.p3.t + 0.3), 'NEW PHONE', true);
    const fl = Math.max(hit(t, wt('p3', 'camera'), 10), hit(t, wt('p3', 'few'), 10));
    // magnifier hunting for the difference
    const u = io(t, line.p3.t + 0.6, 3.6), mx = lerp(560, 1360, u) + 40 * Math.sin(t * 3), my = 470 + 50 * Math.sin(t * 2.2);
    G.ellipse(ctx, mx, my, 70, 70, { stroke: C.gold, lw: 12, seed: 810 });
    G.line(ctx, [[mx + 50, my + 50], [mx + 120, my + 120]], { color: C.gold, lw: 18, seed: 811 });
    scaled(ctx, W / 2, 900, pop(t, wt('p3', 'slightly') - 0.1), () => txt(ctx, 'A slightly better camera.', 0, 0, 76, C.gold));
    scaled(ctx, W / 2, 985, pop(t, wt('p3', 'few') - 0.1), () => txt(ctx, 'A few times.', 0, 0, 72, C.ink));
    if (fl > 0.02) { ctx.fillStyle = `rgba(255,255,255,${0.45 * fl})`; ctx.fillRect(0, 0, W, H); }
    act(ctx, t, [
      { t: 0, pose: 'think', expr: 'deadpan' },
      { t: wt('p3', 'slightly') - 0.1, pose: 'shrug', expr: 'deadpan', anim: 'nod' },
    ], { x: 1730, y: 1040, s: 0.62, sx: -1 });
    cornerBill(ctx, t);
  }

  function sP4(ctx, t) { // ten years: $2,500 (stamp + counter)
    bg(ctx);
    const sh = 22 * hit(t, ev.stamp8, 6);
    ctx.save(); ctx.translate(U.noise1(t * 40, 1) * sh, U.noise1(t * 40, 2) * sh);
    txt(ctx, '$5,000 − $2,500', W / 2, 250, 70, C.mute, { alpha: fade(t, line.p4.t) });
    const k = t < ev.stamp8 ? 0 : lerp(2.6, 1, ease.outCubic(clamp((t - ev.stamp8) / 0.16)));
    scaled(ctx, W / 2, 560, k, () => {
      ctx.rotate(-0.07);
      G.rrect(ctx, -520, -170, 1040, 340, 30, { stroke: C.red, lw: 16, seed: 13 });
      txt(ctx, 'TRAP #8  THE UPGRADE', 0, -70, 54, C.red);
      txt(ctx, '$2,500', 0, 110, 190, C.red);
    });
    act(ctx, t, [
      { t: 0, pose: 'think', expr: 'deadpan' },
      { t: ev.stamp8, pose: 'shock', expr: 'realization', anim: 'stagger', sweat: 1, dur: 0.18 },
      { t: ev.stamp8 + 1.1, pose: 'facepalm', expr: 'disappointed', dur: 0.5 },
    ], { x: 260, s: 0.85 });
    ctx.restore();
    const f = hit(t, ev.stamp8, 12); if (f > 0.02) { ctx.fillStyle = `rgba(255,246,233,${0.5 * f})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }

  function sP5(ctx, t) { // Sam never decided $5,000. Only said yes to $42 a month. It comes back.
    bg(ctx);
    const r = wt('p5', 'remember'), fly = io(t, r, 1.0);
    const z = io(t, r - 0.2, 1.2);
    // background: the doors, revealed as the tag flies to the locked #1
    if (z > 0) {
      ctx.save(); ctx.globalAlpha = z;
      cam(ctx, 1.0, W / 2, H / 2, () => {
        doorsRow(ctx, t, { each: (i) => ({ locked: i === 8, open: i < 2 ? 1 : 0, tag: i === 0 ? { k: 1, text: '$1,950' } : i === 1 ? { k: 1, text: '$2,500' } : null }) });
        const th = io(t, wt('p5', 'comes') - 0.1, 0.6);
        if (th > 0) { const x0 = DX(8), x1 = DX(1), y0 = DFLOOR - 435, pts = []; for (let s2 = 0; s2 <= 24 * th; s2++) { const u = s2 / 24; pts.push([lerp(x0, x1, u), y0 - Math.sin(Math.PI * u) * 150]); } if (pts.length > 1) G.line(ctx, pts, { color: C.red, lw: 10, seed: 77 }); }
      });
      ctx.restore();
    }
    const a1 = 1 - fade(t, r - 0.3, 0.3);
    if (a1 > 0) {
      ctx.save(); ctx.globalAlpha = a1;
      scaled(ctx, 700, 150, pop(t, line.p5.t), () => txt(ctx, 'Notice something.', 0, 0, 72, C.gold));
      txt(ctx, 'Sam never decided:', 700, 280, 64, C.mute, { weight: 800, alpha: fade(t, wt('p5', 'never')) });
      scaled(ctx, 700, 400, pop(t, wt('p5', 'five')), () => {
        txt(ctx, '$5,000 on phones', 0, 0, 96, C.ink);
        
      });
      txt(ctx, 'Sam only said yes to:', 700, 600, 64, C.mute, { weight: 800, alpha: fade(t, wt('p5', 'only')) });
      ctx.restore();
    }
    // the $42 tag: big, then flies to door #1
    const tag0 = wt('p5', 'monthly') - 0.2;
    if (t > tag0) {
      const x = lerp(700, 1550, ease.inOutQuad(fly)), y = lerp(760, 330, ease.inOutQuad(fly)) - Math.sin(Math.PI * fly) * 120;
      scaled(ctx, x, y, pop(t, tag0) * lerp(1.3, 0.55, fly), () => { ctx.rotate(-0.05 + 0.3 * fly); G.rrect(ctx, -300, -70, 600, 140, 70, { fill: C.gold, seed: 79 }); txt(ctx, '$42 / month', 0, 26, 80, C.paperInk); });
    }
    scaled(ctx, W / 2, 985, pop(t, wt('p5', 'comes') - 0.1), () => { G.rrect(ctx, -460, -52, 920, 104, 20, { fill: '#0A211B', seed: 80 }); txt(ctx, 'Remember it. It comes back at #1.', 0, 20, 58, C.red); });
    cornerBill(ctx, t);
  }

  function sP6(ctx, t) { // next: door 7, ticking
    bg(ctx);
    const z = io(t, seg.p6[0], 1.4) + 0.06 * clamp((t - seg.p6[0]) / 6);
    const thru = ease.inCubic(clamp((t - line.p6.end - 0.05) / (seg.q0[0] - line.p6.end - 0.05)));
    const k = lerp(1.25, 1.9, z) * (1 + 5 * thru), cx = lerp(lerp(DX(2) + 300, DX(2) + 120, z), DX(2) - 10, thru), cy = lerp(555, 640, thru);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-cx, -cy);
    const op = 0.45 * io(t, wt('p6', 'next') - 0.2, 0.8) + 0.55 * thru;
    doorsRow(ctx, t, { each: (i) => ({ locked: i === 8, open: i === 2 ? op : i < 2 ? 1 : 0, glow: i === 2 ? '#5A4A1A' : null, tag: i === 0 ? { k: 1, text: '$1,950' } : i === 1 ? { k: 1, text: '$2,500' } : i === 2 ? { k: pop(t, wt('p6', 'next') + 0.5), text: '#7  $ ?' } : null }) });
    ctx.restore();
    // a ticking clock hint
    const tk = Math.floor((t - line.p6.t) * 2);
    scaled(ctx, 1640, 520, pop(t, wt('p6', 'without') - 0.2) * (1 - thru), () => { G.ellipse(ctx, 0, 0, 90, 90, { fill: C.paper, seed: 90 }); ctx.lineWidth = 8; ctx.strokeStyle = C.paperInk; ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.stroke(); const a = tk * Math.PI / 6 - Math.PI / 2; G.line(ctx, [[0, 0], [Math.cos(a) * 66, Math.sin(a) * 66]], { color: C.red, lw: 8, seed: 91 }); G.line(ctx, [[0, 0], [0, -46]], { color: C.paperInk, lw: 10, seed: 92 }); });
    { ctx.save(); const gr = ctx.createLinearGradient(0, 880, 0, 960); gr.addColorStop(0, 'rgba(8,28,22,0)'); gr.addColorStop(1, 'rgba(8,28,22,0.92)'); ctx.fillStyle = gr; ctx.fillRect(0, 880, W, 80); ctx.fillStyle = 'rgba(8,28,22,0.92)'; ctx.fillRect(0, 960, W, H - 960); ctx.restore(); }
    scaled(ctx, W / 2, 1010, pop(t, wt('p6', 'money')) * (1 - thru), () => txt(ctx, 'Next: money spent without deciding.', 0, 0, 72, C.gold));
    const wash = clamp((thru - 0.55) / 0.45); if (wash > 0) { ctx.fillStyle = `rgba(90,74,26,${wash})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }


  // ================= TRAP #7 =================
  function chapter7(ctx, t) {
    const a = ev.chapter7, k = 1.45 * pop(t, a, 0.3), out = 1 - fade(t, a + 4, 0.3);
    if (out <= 0) return;
    ctx.save(); ctx.globalAlpha = out;
    scaled(ctx, 380, 175, k, () => { G.rrect(ctx, -220, -90, 440, 180, 22, { fill: C.gold, seed: 5 }); txt(ctx, 'TRAP #7', 0, -8, 72, C.paperInk); txt(ctx, 'Subscriptions', 0, 52, 38, C.paperInk, { weight: 800 }); });
    ctx.restore();
  }
  function clockFace(ctx, x, y, r, t, k = 1) {
    scaled(ctx, x, y, k, () => {
      G.ellipse(ctx, 0, 0, r, r, { fill: C.paper, seed: 950 }); ctx.lineWidth = 8; ctx.strokeStyle = C.paperInk; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      const a = Math.floor(t * 2) * Math.PI / 6 - Math.PI / 2;
      G.line(ctx, [[0, 0], [Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75]], { color: C.red, lw: 8, seed: 951 }); G.line(ctx, [[0, 0], [0, -r * 0.5]], { color: C.paperInk, lw: 10, seed: 952 });
    });
  }
  function sQ0(ctx, t) { // quick test: how much a month? pick a number (+ 3 s to guess)
    bg(ctx);
    act(ctx, t, [
      { t: 0, pose: 'point', expr: 'sly' },
      { t: wt('q0', 'how') - 0.1, pose: 'think', expr: 'deadpan' },
      { t: line.q0.end, pose: 'think', expr: 'sly', anim: 'nod' },
    ], { x: 560, s: 0.95 });
    scaled(ctx, 1100, 270, pop(t, line.q0.t + 0.1), () => { G.rrect(ctx, -230, -56, 460, 112, 56, { fill: C.gold, seed: 960 }); txt(ctx, 'QUICK TEST', 0, 22, 62, C.paperInk); });
    txt(ctx, "Don't check.", 1100, 390, 56, C.mute, { weight: 800, alpha: fade(t, wt('q0', "don't")) });
    scaled(ctx, 1100, 610, pop(t, wt('q0', 'subscriptions') - 0.1), () => {
      G.rrect(ctx, -420, -110, 840, 220, 26, { fill: C.card, seed: 961 }); outline(ctx, -420, -110, 840, 220, 26, C.gold, 6, 961);
      txt(ctx, 'Subscriptions:', 0, -40, 44, C.mute, { weight: 800 });
      txt(ctx, '$ ____ / month', 0, 60, 92, C.ink);
    });
    const c0 = line.q0.end + 0.3;
    if (t > c0 - 0.3) {
      clockFace(ctx, 1100, 880, 80, t, pop(t, c0 - 0.3));
      const n = 3 - Math.floor((t - c0) / 0.7);
      if (n >= 1 && n <= 3) txt(ctx, String(n), 1250, 910, 110, C.gold, { alpha: 1 - ((t - c0) % 0.7) / 0.7 * 0.6 });
    }
    chapter7(ctx, t);
    cornerBill(ctx, t);
    const out = 1 - clamp((t - seg.q0[0]) / 0.45); if (out > 0) { ctx.fillStyle = `rgba(90,74,26,${out})`; ctx.fillRect(0, 0, W, H); }
  }

  function sQ123(ctx, t) { // survey: guess $86 vs real $219; $133 gap; 42% forgot
    bg(ctx);
    const base = 860, sc = 2.6; // px per dollar
    const g0 = wt('q1', 'eighty-six'), r0 = wt('q2', 'two');
    txt(ctx, 'Survey: 1,000 Americans', 520, 150, 52, C.mute, { weight: 800, alpha: fade(t, line.q1.t) });
    txt(ctx, 'Source: C+R Research, 2022', 300, 1040, 30, C.mute, { weight: 700, align: 'left', alpha: fade(t, line.q1.t) });
    const bar = (x, v, t0, col, lab) => {
      const h = v * sc * ease.outCubic(clamp((t - t0) / 0.6)); if (t < t0) return;
      G.rrect(ctx, x - 120, base - h, 240, h, 10, { fill: col, seed: 970 + x });
      txt(ctx, lab, x, base + 64, 46, C.ink, { weight: 800 });
      scaled(ctx, x, base - h - 40, pop(t, t0 + 0.4), () => txt(ctx, money(v), 0, 0, 84, col));
    };
    G.line(ctx, [[300, base], [1250, base]], { color: C.mute, lw: 5, seed: 979 });
    // 1,000 people: 100 figures (each = 10 people) fill in before the first bar
    { const pa = 1 - fade(t, g0 - 0.5, 0.4); if (pa > 0) { ctx.save(); ctx.globalAlpha = pa;
      for (let i = 0; i < 100; i++) { const k = pop(t, line.q1.t + 0.3 + i * 0.022, 0.2); if (k <= 0) continue; const x = 360 + (i % 20) * 44, y = 330 + Math.floor(i / 20) * 96;
        scaled(ctx, x, y, k, () => { G.ellipse(ctx, 0, -18, 12, 12, { fill: C.ink, seed: 1100 + i }); G.rrect(ctx, -14, -4, 28, 34, 10, { fill: i % 3 ? C.mute : C.gold, seed: 1200 + i }); }); }
      ctx.restore(); } }
    // the real number is unknown until they add it up
    if (t > g0 + 0.6 && t < r0) { const p = 1 + 0.06 * Math.sin(t * 6); scaled(ctx, 1000, base - 120, p * pop(t, g0 + 0.6), () => { G.rrect(ctx, -120, -120, 240, 240, 16, { stroke: C.red, lw: 6, seed: 1300 }); txt(ctx, '?', 0, 50, 150, C.red); }); txt(ctx, 'REAL', 1000, base + 64, 46, C.ink, { weight: 800, alpha: fade(t, g0 + 0.6) }); }
    bar(520, 86, g0, C.gold, 'THEY GUESSED');
    bar(1000, 219, r0, C.red, 'REAL');
    const sh = 14 * hit(t, r0 + 0.6, 6);
    // the gap
    const q3 = line.q3.t;
    if (t > q3) {
      const a = fade(t, q3, 0.3), y0 = base - 219 * sc, y1 = base - 86 * sc;
      ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([16, 12]);
      ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.strokeRect(400, y0, 720, y1 - y0); ctx.setLineDash([]); ctx.restore();
      scaled(ctx, 1500, 420 + sh, pop(t, wt('q3', 'more') - 0.1), () => { txt(ctx, 'More than', 0, -60, 56, C.ink, { weight: 800 }); txt(ctx, 'DOUBLE', 0, 40, 110, C.red); });
    }
    txt(ctx, 'Your number? Probably too low.', 1500, 560, 44, C.gold, { weight: 800, alpha: fade(t, wt('q3', 'picked') - 0.2) });
    scaled(ctx, 1500, 750, pop(t, wt('q3', 'forty-two') - 0.1), () => {
      G.rrect(ctx, -330, -120, 660, 240, 24, { fill: C.card, seed: 980 }); outline(ctx, -330, -120, 660, 240, 24, C.red, 5, 980);
      txt(ctx, '42%', 0, -10, 110, C.red); txt(ctx, 'pay for a subscription', 0, 50, 40, C.ink, { weight: 800 }); txt(ctx, 'they forgot about', 0, 96, 40, C.ink, { weight: 800 });
    });
    cornerBill(ctx, t);
  }

  function statement(ctx, t, x, y, hl) {
    const rows = [['RENT', '1,650.00'], ['GROCERIES', '412.80'], ['STREAMIO', '12.99'], ['TUNEBOX MUSIC', '10.99'], ['CLOUDSPACE 2', '9.99'], ['PHONE PLAN', '42.00'], ['SNAPEDIT PRO', '6.99'], ['ELECTRIC', '96.10']];
    G.rrect(ctx, x - 360, y - 330, 720, 660, 18, { fill: C.paper, seed: 990 });
    txt(ctx, 'SAM · ACCOUNT STATEMENT', x, y - 270, 36, C.paperInk, { weight: 800 });
    G.line(ctx, [[x - 310, y - 240], [x + 310, y - 240]], { color: C.paperInk, lw: 3, seed: 991 });
    rows.forEach(([n, v], i) => {
      const yy = y - 180 + i * 62, sub = [2, 4, 6].includes(i);
      if (sub && hl[[2, 4, 6].indexOf(i)] > 0) { ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = '#FFE066'; ctx.fillRect(x - 320, yy - 40, 640 * hl[[2, 4, 6].indexOf(i)], 54); ctx.restore(); }
      txt(ctx, n, x - 300, yy, 34, C.paperInk, { align: 'left', weight: 700 });
      txt(ctx, '$' + v, x + 300, yy, 34, C.paperInk, { align: 'right', weight: 700 });
    });
  }
  function sQ4(ctx, t) { // Sam: about $30 a month nobody uses
    bg(ctx);
    act(ctx, t, [
      { t: 0, pose: 'akimbo', expr: 'proud' },
      { t: wt('q4', 'only') - 0.1, pose: 'point', expr: 'confident' },
    ], { x: 330, s: 0.95 });
    const a = wt('q4', 'thirty');
    statement(ctx, t, 1050, 560, [0, 1, 2].map((i) => io(t, a + i * 0.25, 0.3)));
    scaled(ctx, 560, 200, pop(t, wt('q4', 'forty-two') - 0.1), () => { G.rrect(ctx, -170, -50, 340, 100, 50, { fill: C.red, seed: 996 }); txt(ctx, 'IN THE 42%', 0, 18, 46, C.paper); });
    scaled(ctx, 1600, 560, pop(t, a + 0.8), () => { ctx.rotate(-0.08); G.rrect(ctx, -170, -100, 340, 200, 20, { fill: C.gold, seed: 995 }); txt(ctx, '≈ $30', 0, 10, 90, C.paperInk); txt(ctx, 'a month', 0, 70, 40, C.paperInk, { weight: 800 }); });
    cornerBill(ctx, t);
  }

  function web(ctx, x, y, r) { ctx.save(); ctx.strokeStyle = 'rgba(255,246,233,0.55)'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = i * Math.PI / 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke(); } for (let k = 1; k <= 3; k++) { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = i * Math.PI / 8, rr = r * k / 3; i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.stroke(); } ctx.restore(); }
  function sQ5(ctx, t) { // the three forgotten subscriptions, with cobwebs
    bg(ctx);
    const ws = [wt('q5', 'streaming'), wt('q5', 'second'), wt('q5', 'app')];
    const labels = [['STREAMIO', 'kept for 1 show'], ['CLOUDSPACE 2', 'a second cloud plan'], ['SNAPEDIT PRO', 'free trial, 2023']];
    ws.forEach((w0, i) => {
      const x = 420 + i * 540, y = 520, k = pop(t, w0 - 0.1);
      scaled(ctx, x, y, k, () => {
        if (i === 0) { G.rrect(ctx, -160, -110, 320, 210, 14, { fill: '#0A211B', stroke: C.mute, lw: 6, seed: 1000 }); G.poly(ctx, [[-30, -45], [-30, 35], [40, -5]], { fill: C.red, seed: 1001 }); G.rrect(ctx, -60, 100, 120, 16, 6, { fill: C.mute, seed: 1002 }); }
        else if (i === 1) { for (const [dx, dy, c] of [[-30, -40, '#9DBDAF'], [30, 30, '#6FC3FF']]) { G.ellipse(ctx, dx - 50, dy, 60, 48, { fill: c, seed: 1010 + dy }); G.ellipse(ctx, dx + 20, dy - 20, 70, 60, { fill: c, seed: 1011 + dy }); G.ellipse(ctx, dx + 80, dy + 5, 50, 42, { fill: c, seed: 1012 + dy }); } }
        else { G.rrect(ctx, -110, -110, 220, 220, 48, { fill: '#B59AE0', seed: 1020 }); G.ellipse(ctx, 0, -5, 52, 52, { fill: C.paper, seed: 1021 }); G.ellipse(ctx, 0, -5, 28, 28, { fill: '#6B4FA0', seed: 1022 }); G.rrect(ctx, -120, 70, 240, 50, 10, { fill: C.red, seed: 1023 }); txt(ctx, 'FREE TRIAL 2023', 0, 105, 26, C.paper); }
        web(ctx, -150, -130, 120 * clamp((t - w0 - 0.3) / 0.6));
        txt(ctx, labels[i][0], 0, 210, 46, C.ink);
        txt(ctx, labels[i][1], 0, 262, 36, C.mute, { weight: 800 });
      });
    });
    cornerBill(ctx, t);
  }

  function sQ6(ctx, t) { // chalk: $30 x 120 months = $3,600
    bg(ctx, 0);
    txt(ctx, 'Feels like nothing.', W / 2, 120, 64, C.mute, { weight: 800, alpha: fade(t, line.q6.t) * (1 - fade(t, wt('q6', 'thirty', 1) - 0.2)) });
    txt(ctx, '$30 a month × 12 months × 10 years', W / 2, 120, 60, C.ink, { weight: 800, alpha: fade(t, wt('q6', 'thirty', 1) - 0.1) });
    const g0 = wt('q6', 'thirty', 1), m = io(t, line.q6.end - 0.2, 0.5);
    for (let i = 0; i < 120; i++) {
      const k = pop(t, g0 + i * 0.012, 0.2); if (k <= 0) continue;
      const gx = 330 + (i % 15) * 90, gy = 230 + Math.floor(i / 15) * 72;
      const x = lerp(gx, W / 2, m), y = lerp(gy, 560, m);
      ctx.save(); ctx.globalAlpha = 1 - m; txt(ctx, '$30', x, y, 32 * k, C.gold); ctx.restore();
    }
    { const gA = 1 - fade(t, g0 - 0.2, 0.25); if (gA > 0) { ctx.save(); ctx.globalAlpha = gA;
      const c = wt('q6', 'cancel'), nw = wt('q6', 'new'), sl = io(t, nw - 0.1, 0.4);
      scaled(ctx, W / 2 - 230 * sl, 520, pop(t, line.q6.t), () => txt(ctx, '$30', 0, 0, 170, C.gold));
      if (t > c + 0.1) { const k = io(t, c + 0.1, 0.25); G.line(ctx, [[W / 2 - 230 * sl - 150, 440], [W / 2 - 230 * sl - 150 + 300 * k, 560]], { color: C.red, lw: 14, seed: 1050 }); }
      scaled(ctx, W / 2 + 230, 520, pop(t, nw), () => txt(ctx, '$30', 0, 0, 170, C.gold));
      ctx.restore(); } }
    scaled(ctx, W / 2, 600, pop(t, line.q6.end + 0.1), () => txt(ctx, '$3,600', 0, 0, 220, C.red));
    scaled(ctx, W / 2, 960, pop(t, wt('q6', 'cancel') - 0.1) * (1 - fade(t, wt('q6', 'thirty', 1) - 0.3, 0.3)), () => txt(ctx, 'Cancel one. A new one takes its place.', 0, 0, 60, C.gold));
    txt(ctx, '120 payments you barely noticed', W / 2, 760, 56, C.ink, { weight: 800, alpha: fade(t, line.q6.end + 0.5) });
  }

  function sQ7(ctx, t) { // ten years: $3,600 (stamp + counter)
    bg(ctx);
    const sh = 22 * hit(t, ev.stamp7, 6);
    ctx.save(); ctx.translate(U.noise1(t * 40, 1) * sh, U.noise1(t * 40, 2) * sh);
    txt(ctx, '$30 × 120 months', W / 2, 250, 70, C.mute, { alpha: fade(t, line.q7.t) });
    const k = t < ev.stamp7 ? 0 : lerp(2.6, 1, ease.outCubic(clamp((t - ev.stamp7) / 0.16)));
    scaled(ctx, W / 2, 560, k, () => {
      ctx.rotate(-0.07);
      G.rrect(ctx, -520, -170, 1040, 340, 30, { stroke: C.red, lw: 16, seed: 13 });
      txt(ctx, 'TRAP #7  SUBSCRIPTIONS', 0, -70, 54, C.red);
      txt(ctx, '$3,600', 0, 110, 190, C.red);
    });
    act(ctx, t, [
      { t: 0, pose: 'think', expr: 'deadpan' },
      { t: ev.stamp7, pose: 'shock', expr: 'realization', anim: 'stagger', sweat: 1, dur: 0.18 },
      { t: ev.stamp7 + 1.1, pose: 'sad', expr: 'disappointed', droop: 0.7, dur: 0.5 },
    ], { x: 260, s: 0.85 });
    ctx.restore();
    const f = hit(t, ev.stamp7, 12); if (f > 0.02) { ctx.fillStyle = `rgba(255,246,233,${0.5 * f})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }

  function priceTag(ctx, x, y, k, label, rot = 0) {
    scaled(ctx, x, y, k, () => { ctx.rotate(rot); G.poly(ctx, [[-150, -80], [110, -80], [170, 0], [110, 80], [-150, 80]], { fill: C.paper, seed: 1030 }); G.ellipse(ctx, 110, 0, 14, 14, { fill: C.wall, seed: 1031 }); txt(ctx, label, -20, 28, 84, C.paperInk); });
  }
  function sQ8(ctx, t) { // people don't feel small monthly numbers. What if every price could be small?
    bg(ctx);
    scaled(ctx, 700, 170, pop(t, wt('q8', 'people') - 0.1) * (1 - fade(t, wt('q8', 'what') - 0.4, 0.25)), () => { txt(ctx, 'People don’t feel', 0, -30, 60, C.ink); txt(ctx, 'small monthly numbers.', 0, 40, 60, C.ink); });
    const cut = wt('q8', 'what'), sp = io(t, cut + 0.35, 0.5);
    if (t < cut + 0.35) priceTag(ctx, W / 2, 560, pop(t, line.q8.t + 0.2) * (1 + 0.03 * Math.sin(t * 3)), '$100', 0.04 * Math.sin(t * 1.7));
    txt(ctx, 'A big number. You feel it.', W / 2, 760, 50, C.mute, { weight: 800, alpha: fade(t, wt('q8', 'people') + 0.6) * (1 - fade(t, cut - 0.3, 0.2)) });
    // the knife
    const kd = io(t, cut - 0.2, 0.45), ky = lerp(-200, 470, kd) - 120 * io(t, cut + 0.5, 0.4);
    if (t > cut - 0.2) { G.rrect(ctx, W / 2 - 22, ky - 330, 44, 150, 12, { fill: '#5A3A22', seed: 1040 }); G.poly(ctx, [[W / 2 - 40, ky - 180], [W / 2 + 40, ky - 180], [W / 2 + 40, ky + 60], [W / 2 - 40, ky - 20]], { fill: '#D9E2E6', seed: 1041 }); }
    const thru = ease.inCubic(clamp((t - line.q8.end - 0.05) / (seg.r0[0] - line.q8.end - 0.05)));
    if (t >= cut + 0.35) for (let i = 0; i < 4; i++) priceTag(ctx, lerp(lerp(W / 2, 360 + i * 400, sp), W / 2 + (i - 1.5) * 900, thru), lerp(600, 560, thru), 0.75 * (1 + 4 * thru), '$25', (i - 1.5) * 0.06 * sp);
    scaled(ctx, W / 2, 900, pop(t, wt('q8', 'small', 1)) * (1 - thru), () => txt(ctx, 'What if every price was a small number?', 0, 0, 68, C.gold));
    const wash = clamp((thru - 0.5) / 0.5); if (wash > 0) { ctx.fillStyle = `rgba(74,42,79,${wash})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }


  // ================= TRAP #6 =================
  const PURPLE = '#B59AE0';
  function chapter6(ctx, t) {
    const a = ev.chapter6, k = 1.45 * pop(t, a, 0.3), out = 1 - fade(t, a + 4, 0.3);
    if (out <= 0) return;
    ctx.save(); ctx.globalAlpha = out;
    scaled(ctx, 380, 175, k, () => { G.rrect(ctx, -220, -90, 440, 180, 22, { fill: C.gold, seed: 5 }); txt(ctx, 'TRAP #6', 0, -8, 72, C.paperInk); txt(ctx, 'Pay in 4', 0, 52, 38, C.paperInk, { weight: 800 }); });
    ctx.restore();
  }
  function sR0(ctx, t) { // 4 x $25 = $100. Where is the trap?
    bg(ctx);
    const zp = 1 + 0.08 * io(t, seg.r0[0], 9); ctx.save(); ctx.translate(W / 2 + 80, 500); ctx.scale(zp, zp); ctx.translate(-W / 2 - 80, -500);
    const px = W / 2 + 80, py = 380, L = 420, tilt = 0.015 * Math.sin(t * 2.4) * (1 - fade(t, wt('r0', 'same'), 0.6));
    G.poly(ctx, [[px, py], [px - 90, 860], [px + 90, 860]], { fill: C.mute, seed: 1400 });
    ctx.save(); ctx.translate(px, py); ctx.rotate(tilt); G.line(ctx, [[-L, 0], [L, 0]], { color: C.ink, lw: 12, seed: 1401 }); ctx.restore();
    const pan = (side) => { const x = px + side * L, y = py + side * L * tilt; G.line(ctx, [[x, y], [x - 120, y + 200]], { color: C.ink, lw: 5, seed: 1402 }); G.line(ctx, [[x, y], [x + 120, y + 200]], { color: C.ink, lw: 5, seed: 1403 }); G.rrect(ctx, x - 160, y + 200, 320, 22, 10, { fill: C.ink, seed: 1404 }); return [x, y + 200]; };
    const [lx, ly] = pan(-1), [rx, ry] = pan(1);
    for (let i = 0; i < 4; i++) priceTag(ctx, lx - 60 + (i % 2) * 120, ly - 50 - Math.floor(i / 2) * 90, 0.42 * pop(t, seg.r0[0] + 0.2 + i * 0.1), '$25', (i - 1.5) * 0.08);
    priceTag(ctx, rx, ry - 75, 0.62 * pop(t, seg.r0[0] + 0.5), '$100');
    ctx.restore();
    txt(ctx, 'No interest.', px, 985, 64, C.green, { weight: 800, alpha: fade(t, wt('r0', 'no')) * (1 - fade(t, wt('r0', 'same') - 0.2)) });
    txt(ctx, 'Nothing extra if you pay on time.', px, 1050, 46, C.ink, { weight: 800, alpha: fade(t, wt('r0', 'nothing')) * (1 - fade(t, wt('r0', 'same') - 0.2)) });
    scaled(ctx, px, 1010, pop(t, wt('r0', 'same')) * (1 - fade(t, wt('r0', 'where') - 0.2)), () => txt(ctx, '4 × $25 = $100', 0, 0, 72, C.ink));
    scaled(ctx, px, 1010, pop(t, wt('r0', 'where')), () => txt(ctx, 'So where is the trap?', 0, 0, 72, C.gold));
    const out = 1 - clamp((t - seg.r0[0]) / 0.45); if (out > 0) { ctx.fillStyle = `rgba(74,42,79,${out})`; ctx.fillRect(0, 0, W, H); }
    chapter6(ctx, t);
    cornerBill(ctx, t);
  }
  function sR1(ctx, t) { // the trap is in your head
    bg(ctx);
    const z = io(t, seg.r1[0], 1.6);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1 + 0.35 * z, 1 + 0.35 * z); ctx.translate(-W / 2, -H / 2 + 120 * z);
    act(ctx, t, [
      { t: 0, pose: 'think', expr: 'deadpan' },
      { t: wt('r1', 'head') - 0.15, pose: 'shock', expr: 'realization', anim: 'stagger', dur: 0.2 },
    ], { x: 620, s: 1.1 });
    ctx.restore();
    scaled(ctx, 1330, 380, pop(t, line.r1.t + 0.1), () => txt(ctx, 'Not in the price.', 0, 0, 76, C.mute));
    scaled(ctx, 1330, 520, pop(t, wt('r1', 'it') - 0.1), () => txt(ctx, 'In your head.', 0, 0, 110, PURPLE));
    cornerBill(ctx, t);
  }
  function sR2(ctx, t) { // the study: store adds a pay-later button
    bg(ctx);
    txt(ctx, 'Study: a big US store adds pay-later', W / 2 - 150, 150, 56, C.ink, { weight: 800, alpha: fade(t, line.r2.t) });
    txt(ctx, 'Source: Maesen & Ang, Journal of Marketing, 2025', 260, 1040, 30, C.mute, { weight: 700, align: 'left', alpha: fade(t, line.r2.t) });
    const card = (x, label, withBtn, k) => scaled(ctx, x, 560, k, () => {
      G.rrect(ctx, -300, -280, 600, 560, 30, { fill: C.paper, seed: 1410 + x });
      txt(ctx, label, 0, -215, 40, C.paperInk, { weight: 800 });
      txt(ctx, 'Total', -200, -110, 40, C.paperInk, { align: 'left', weight: 700 }); txt(ctx, '$100.00', 200, -110, 44, C.paperInk, { align: 'right' });
      G.rrect(ctx, -240, -40, 480, 100, 20, { fill: '#2A2F3A', seed: 1411 }); txt(ctx, 'PAY NOW', 0, 24, 46, C.paper);
      if (withBtn) { const kb = pop(t, wt('r2', 'button') - 0.1); scaled(ctx, 0, 140, kb * (1 + 0.04 * Math.sin(t * 5)), () => { G.rrect(ctx, -240, -50, 480, 100, 20, { fill: PURPLE, seed: 1412 }); txt(ctx, 'PAY IN 4 × $25', 0, 16, 44, C.paperInk); }); }
    });
    card(560, 'BEFORE', false, pop(t, line.r2.t + 0.2));
    card(1300, 'AFTER', true, pop(t, wt('r2', 'after') - 0.1));
    scaled(ctx, W / 2 - 30, 950, pop(t, wt('r2', 'same') - 0.1), () => txt(ctx, 'Same store. Same people.', 0, 0, 56, C.gold));
    cornerBill(ctx, t);
  }
  function sR3(ctx, t) { // +9% more often, +10% bigger orders
    bg(ctx);
    const base = 820;
    const grp = (x, title, v, t0, lab) => {
      txt(ctx, title, x, base + 70, 46, C.ink, { weight: 800, alpha: fade(t, line.r3.t) });
      const h0 = 360, h1 = h0 * (1 + v / 100) * 1.0, g = ease.outCubic(clamp((t - t0) / 0.6));
      G.rrect(ctx, x - 190, base - h0, 160, h0, 10, { fill: C.mute, seed: 1420 + x });
      txt(ctx, 'before', x - 110, base - h0 - 20, 30, C.mute, { weight: 700 });
      if (t > t0) { const h = lerp(h0, h1 + 70, g); G.rrect(ctx, x + 30, base - h, 160, h, 10, { fill: PURPLE, seed: 1421 + x }); scaled(ctx, x + 110, base - h - 50, pop(t, t0 + 0.3), () => txt(ctx, lab, 0, 0, 70, PURPLE)); }
    };
    G.line(ctx, [[200, base], [1500, base]], { color: C.mute, lw: 5, seed: 1425 });
    grp(500, 'HOW OFTEN', 9, wt('r3', 'nine'), '+9%');
    grp(1150, 'ORDER SIZE', 10, wt('r3', 'ten'), '+10%');
    txt(ctx, '(bars not to scale)', 1700, base, 26, C.mute, { weight: 600, alpha: fade(t, wt('r3', 'ten')) });
    cornerBill(ctx, t);
  }
  function cart(ctx, x, y, k) { scaled(ctx, x, y, k, () => { G.line(ctx, [[-260, -200], [-200, -200], [-150, 80], [200, 80]], { color: C.ink, lw: 12, seed: 1430 }); G.poly(ctx, [[-190, -150], [250, -150], [210, 40], [-150, 40]], { fill: 'rgba(255,246,233,0.12)', seed: 1431 }); G.line(ctx, [[-190, -150], [250, -150], [210, 40], [-150, 40], [-190, -150]], { color: C.ink, lw: 8, seed: 1432 }); G.ellipse(ctx, -110, 130, 26, 26, { fill: C.ink, seed: 1433 }); G.ellipse(ctx, 170, 130, 26, 26, { fill: C.ink, seed: 1434 }); }); }
  function sR4(ctx, t) { // nothing got cheaper; extra things drop into the cart
    bg(ctx);
    cart(ctx, 1000, 640, 1.2);
    const items = [['CANDLE', '#F2B33D'], ['HEADPHONES #3', '#6FC3FF'], ['CASE FOR A CASE', PURPLE], ['MORE SOCKS', '#3CCB8F']];
    const a = wt('r4', 'more');
    items.forEach(([n, col], i) => {
      const t0 = a + i * 0.3, u = clamp((t - t0) / 0.45); if (t < t0) return;
      const x = 820 + i * 110, y = lerp(-80, 500 - (i % 2) * 40, ease.outBounce ? ease.outBounce(u) : ease.outCubic(u));
      G.rrect(ctx, x - 70, y - 60, 140, 120, 12, { fill: col, seed: 1440 + i });
      txt(ctx, n, x, y + 110 + (i % 2) * 34, 26, C.ink, { weight: 800, alpha: fade(t, t0 + 0.45) });
    });
    scaled(ctx, 520, 300, pop(t, line.r4.t + 0.1), () => txt(ctx, 'Nothing got cheaper.', 0, 0, 64, C.ink));
    scaled(ctx, 520, 400, pop(t, wt('r4', 'felt') - 0.1), () => txt(ctx, 'It only felt cheaper.', 0, 0, 64, PURPLE));
    cornerBill(ctx, t);
  }
  function sR5(ctx, t) { // chalk: $4,000 online, half via pay-later, +20% = $400 a year
    bg(ctx, 0);
    const rows = [['$4,000', 'online a year', line.r5.t + 0.2, C.ink], ['½ → $2,000', 'through pay-later', wt('r5', 'half'), C.ink], ['+20%', 'more orders, bigger orders', wt('r5', 'twenty'), C.gold], ['= $400', 'a year Sam would not spend', wt('r5', 'four', 1), C.red]];
    rows.forEach(([a, b, t0, col], i) => { const y = 230 + i * 190; scaled(ctx, 820, y, pop(t, t0), () => txt(ctx, a, 0, 0, 120, col, { align: 'right' })); txt(ctx, b, 880, y - 14, 52, C.mute, { align: 'left', weight: 700, alpha: fade(t, t0 + 0.2) }); });
    if (t > rows[3][2] - 0.15) G.line(ctx, [[380, 630], [380 + 460 * io(t, rows[3][2] - 0.15, 0.3), 630]], { color: C.ink, lw: 7, seed: 1450 });
    txt(ctx, '(+9% orders × +10% size ≈ +20%)', 880, 650, 32, C.mute, { weight: 600, align: 'left', alpha: fade(t, wt('r5', 'twenty') + 0.4) });
  }
  function sR6(ctx, t) { // ten years: $4,000
    bg(ctx);
    const sh = 22 * hit(t, ev.stamp6, 6);
    ctx.save(); ctx.translate(U.noise1(t * 40, 1) * sh, U.noise1(t * 40, 2) * sh);
    txt(ctx, '$400 × 10 years', W / 2, 250, 70, C.mute, { alpha: fade(t, line.r6.t) });
    const k = t < ev.stamp6 ? 0 : lerp(2.6, 1, ease.outCubic(clamp((t - ev.stamp6) / 0.16)));
    scaled(ctx, W / 2, 560, k, () => { ctx.rotate(-0.07); G.rrect(ctx, -520, -170, 1040, 340, 30, { stroke: C.red, lw: 16, seed: 13 }); txt(ctx, 'TRAP #6  PAY IN 4', 0, -70, 54, C.red); txt(ctx, '$4,000', 0, 110, 190, C.red); });
    act(ctx, t, [
      { t: 0, pose: 'think', expr: 'deadpan' },
      { t: ev.stamp6, pose: 'shock', expr: 'realization', anim: 'stagger', sweat: 1, dur: 0.18 },
      { t: ev.stamp6 + 1.1, pose: 'facepalm', expr: 'disappointed', dur: 0.5 },
    ], { x: 260, s: 0.85 });
    ctx.restore();
    const f = hit(t, ev.stamp6, 12); if (f > 0.02) { ctx.fillStyle = `rgba(255,246,233,${0.5 * f})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }
  function sR7(ctx, t) { // halfway: $12,050 ≈ $100 a month. Sam would be fine.
    bg(ctx);
    const m = io(t, seg.r7[0], 0.8);
    act(ctx, t, [
      { t: 0, pose: 'sad', expr: 'deadpan', droop: 0.4 },
      { t: wt('r7', 'hurts') - 0.1, pose: 'akimbo', expr: 'confident', anim: 'nod' },
    ], { x: 330, s: 0.95 });
    txt(ctx, 'HALFWAY', 1150, 170, 60, C.mute, { weight: 800, alpha: fade(t, line.r7.t) });
    bill(ctx, t, lerp(CORNER[0], 1150, m), lerp(CORNER[1], 420, m), lerp(CORNER[2], 1.5, m));
    scaled(ctx, 1150, 700, pop(t, wt('r7', 'one') - 0.1), () => { txt(ctx, '≈ $100 a month', 0, 0, 100, C.gold); });
    scaled(ctx, 1150, 860, pop(t, wt('r7', 'fine') - 0.15), () => txt(ctx, 'It hurts. Sam would be fine.', 0, 0, 60, C.ink));
  }
  function sR8(ctx, t) { // the next four are different: congratulated, 8x more
    bg(ctx);
    const z = io(t, seg.r8[0], 1.0);
    cam(ctx, lerp(1.0, 1.25, z), lerp(W / 2, DX(6) - 40, z), lerp(H / 2, 540, z), () => {
      doorsRow(ctx, t, { each: (i) => ({ locked: i === 8, open: i < 4 ? 1 : 0, glow: null, tag: i === 0 ? { k: 1, text: '$1,950' } : i === 1 ? { k: 1, text: '$2,500' } : i === 2 ? { k: 1, text: '$3,600' } : i === 3 ? { k: 1, text: '$4,000' } : null }) });
      const gl = fade(t, wt('r8', 'different') - 0.2, 0.4);
      for (let i = 4; i < 8; i++) if (gl > 0) { ctx.save(); ctx.globalAlpha = 0.35 * gl * (0.85 + 0.15 * Math.sin(t * 4 + i)); ctx.fillStyle = C.gold; ctx.fillRect(DX(i) - 80, DFLOOR - 330, 160, 330); ctx.restore(); }
      const cg = wt('r8', 'congratulate');
      if (t > cg - 0.2) { for (let i = 0; i < 60; i++) { const u = (t - cg + 0.2) * 0.5 + (i * 0.37) % 1; const x = DX(4) - 100 + (i * 53) % 900, y = ((u * 700) % 760) + 60; G.rrect(ctx, x, y, 12, 20, 3, { fill: [C.gold, C.green, PURPLE, C.red][i % 4], seed: 1500 + i }); }
        for (let i = 4; i < 8; i++) scaled(ctx, DX(i), DFLOOR - 400, pop(t, cg + (i - 4) * 0.12), () => { G.rrect(ctx, -88, -26, 176, 52, 10, { fill: C.green, seed: 1520 + i }); txt(ctx, 'WELL DONE!', 0, 10, 26, C.paperInk); }); }
    });
    { ctx.save(); const gr = ctx.createLinearGradient(0, 880, 0, 960); gr.addColorStop(0, 'rgba(8,28,22,0)'); gr.addColorStop(1, 'rgba(8,28,22,0.92)'); ctx.fillStyle = gr; ctx.fillRect(0, 880, W, 80); ctx.fillStyle = 'rgba(8,28,22,0.92)'; ctx.fillRect(0, 960, W, H - 960); ctx.restore(); }
    scaled(ctx, W / 2, 1010, pop(t, wt('r8', 'eight') - 0.1), () => txt(ctx, 'The next four: 8× everything so far.', 0, 0, 66, C.gold));
    cornerBill(ctx, t);
  }
  function pig(ctx, x, y, k) { scaled(ctx, x, y, k, () => { G.ellipse(ctx, 0, 0, 90, 66, { fill: '#F4A7B9', seed: 1530 }); G.ellipse(ctx, 86, -6, 26, 22, { fill: '#E58FA4', seed: 1531 }); G.ellipse(ctx, -40, -58, 16, 20, { fill: '#E58FA4', seed: 1532 }); G.ellipse(ctx, 40, -22, 7, 7, { fill: C.paperInk, seed: 1533 }); G.rrect(ctx, -20, -66, 40, 8, 4, { fill: C.paperInk, seed: 1534 }); for (const dx of [-50, -10, 30, 60]) G.rrect(ctx, dx - 10, 50, 20, 34, 6, { fill: '#E58FA4', seed: 1535 + dx }); }); }
  function sR9(ctx, t) { // the first one is the most careful thing Sam does: door #5, piggy bank
    bg(ctx);
    const z = io(t, seg.r9[0], 1.2) + 0.06 * clamp((t - seg.r9[0]) / 6);
    const thru = ease.inCubic(clamp((t - line.r9.end - 0.05) / (seg.s0[0] - line.r9.end - 0.05)));
    const k = lerp(1.25, 1.9, z) * (1 + 5 * thru), cx = lerp(lerp(DX(4) + 300, DX(4) + 120, z), DX(4) - 10, thru), cy = lerp(555, 640, thru);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-cx, -cy);
    const op = 0.75 * io(t, wt('r9', 'careful') - 0.2, 0.8) + 0.25 * thru;
    doorsRow(ctx, t, { each: (i) => ({ locked: i === 8, open: i === 4 ? op : i < 4 ? 1 : 0, glow: i === 4 ? '#3A2A33' : null, tag: i === 3 ? { k: 1, text: '$4,000' } : i === 4 ? { k: pop(t, wt('r9', 'careful') + 0.4), text: '#5  $ ?' } : null }) });
    if (op > 0.05) { const x0 = DX(4) - 70 + 140 * (1 - 0.72 * op); ctx.save(); ctx.beginPath(); ctx.rect(x0, DFLOOR - 320, DX(4) + 70 - x0, 320); ctx.clip(); pig(ctx, DX(4) + 45, DFLOOR - 60, 0.45); ctx.restore(); }
    ctx.restore();
    { ctx.save(); const gr = ctx.createLinearGradient(0, 880, 0, 960); gr.addColorStop(0, 'rgba(8,28,22,0)'); gr.addColorStop(1, 'rgba(8,28,22,0.92)'); ctx.fillStyle = gr; ctx.fillRect(0, 880, W, 80); ctx.fillStyle = 'rgba(8,28,22,0.92)'; ctx.fillRect(0, 960, W, H - 960); ctx.restore(); }
    scaled(ctx, W / 2, 1010, pop(t, wt('r9', 'most') - 0.1) * (1 - thru), () => txt(ctx, 'Next: the most careful thing Sam does.', 0, 0, 70, C.gold));
    const wash = clamp((thru - 0.55) / 0.45); if (wash > 0) { ctx.fillStyle = `rgba(96,46,62,${wash})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }


  // ================= TRAP #5 =================
  const PINK = '#F4A7B9';
  const PARENTS = [
    { skin: '#E0A982', hair: '#9A9A9A', hairStyle: 'short', outfit: 'shirt', shirt: '#8FA36B', bottoms: 'pants', shorts: '#3A3F4A', glasses: true },
    { skin: '#E0A982', hair: '#B0A090', hairStyle: 'bun', outfit: 'shirt', shirt: '#C98BA0', bottoms: 'pants', shorts: '#4A3A44' },
  ];
  function chapter5(ctx, t) {
    const a = ev.chapter5, k = 1.45 * pop(t, a, 0.3), out = 1 - fade(t, a + 4, 0.3);
    if (out <= 0) return;
    ctx.save(); ctx.globalAlpha = out;
    scaled(ctx, 380, 175, k, () => { G.rrect(ctx, -240, -90, 480, 180, 22, { fill: PINK, seed: 5 }); txt(ctx, 'TRAP #5', 0, -8, 72, C.paperInk); txt(ctx, 'Saving, not investing', 0, 52, 36, C.paperInk, { weight: 800 }); });
    ctx.restore();
  }
  function bigPig(ctx, t, x, y, k, label) {
    pig(ctx, x, y, k);
    if (label) scaled(ctx, x - 10 * k, y + 10 * k, k / 2.2, () => txt(ctx, label, 0, 0, 52, C.paperInk));
  }
  function sS0(ctx, t) { // Sam saves $300 every month. Never misses. Everyone praises it.
    bg(ctx);
    const zp = 1 + 0.06 * io(t, seg.s0[0], 8); ctx.save(); ctx.translate(W / 2, 560); ctx.scale(zp, zp); ctx.translate(-W / 2, -560);
    // parents clapping in the back
    const cl = wt('s0', 'praises') - 0.3;
    PARENTS.forEach((st, i) => Ch.person(ctx, { x: 1420 + i * 190, y: 860, pose: 'stand', s: 0.8, style: st, eyes: t > cl ? 'happy' : 'normal', mouth: t > cl ? 'grin' : 'smile', look: -0.6, gesture: t > cl ? 'clap' : undefined }));
    bigPig(ctx, t, 1010, 760, 2.2, '');
    act(ctx, t, [
      { t: 0, pose: 'present', expr: 'proud' },
      { t: wt('s0', 'never') - 0.1, pose: 'thumbs', expr: 'confident', anim: 'nod' },
    ], { x: 520, s: 1.0 });
    // coins: one drop per "month"
    const c0 = wt('s0', 'three');
    for (let i = 0; i < 8; i++) { const t0 = c0 + i * 0.55, u = clamp((t - t0) / 0.5); if (t < t0 || u >= 1) continue; const x = lerp(700, 1000, u), y = lerp(600, 610, u) - Math.sin(Math.PI * u) * 90; coin(ctx, x, y, 26, 1600 + i); }
    ctx.restore();
    scaled(ctx, 1230, 300, pop(t, c0 - 0.1), () => txt(ctx, '$300 every month', 0, 0, 80, C.ink));
    scaled(ctx, 1230, 390, pop(t, wt('s0', 'never') - 0.1), () => txt(ctx, '✓ never misses', 0, 0, 58, C.green));
    const out = 1 - clamp((t - seg.s0[0]) / 0.45); if (out > 0) { ctx.fillStyle = `rgba(96,46,62,${out})`; ctx.fillRect(0, 0, W, H); }
    chapter5(ctx, t);
    cornerBill(ctx, t);
  }
  function sS1(ctx, t) { // after ten years Sam has put in $36,000
    bg(ctx);
    const t0 = line.s1.t + 0.1, t1 = wt('s1', 'thirty');
    // ten years light up
    for (let y = 0; y < 10; y++) { const on = t > t0 + y * 0.18; scaled(ctx, 330 + y * 140, 250, pop(t, t0 + y * 0.18), () => { G.rrect(ctx, -58, -40, 116, 80, 12, { fill: on ? C.card : C.wall2, seed: 1610 + y }); outline(ctx, -58, -40, 116, 80, 12, on ? PINK : C.mute, 4, 1610 + y); txt(ctx, 'YEAR ' + (y + 1), 0, 12, 26, on ? C.ink : C.mute, { weight: 800 }); }); }
    const fill = ease.outCubic(clamp((t - t0) / (t1 - t0 + 0.6)));
    bigPig(ctx, t, W / 2 - 40, 660, 2.4 + 0.5 * fill, '');
    const v = 36000 * fill;
    scaled(ctx, W / 2 - 40, 1000, 1, () => txt(ctx, money(v), 0, 0, 110, C.ink));
    txt(ctx, 'put in over 10 years', W / 2 - 40, 1060, 40, C.mute, { weight: 700, alpha: fade(t, t1) });
    cornerBill(ctx, t);
  }
  function bank(ctx, x, y, k) { scaled(ctx, x, y, k, () => { G.poly(ctx, [[-260, -300], [260, -300], [0, -440]], { fill: C.ink, seed: 1620 }); G.rrect(ctx, -240, -300, 480, 40, 4, { fill: C.ink, seed: 1621 }); for (let i = 0; i < 4; i++) G.rrect(ctx, -200 + i * 120, -250, 50, 250, 6, { fill: C.mute, seed: 1622 + i }); G.rrect(ctx, -260, 0, 520, 36, 4, { fill: C.ink, seed: 1627 }); txt(ctx, 'BANK', 0, -326, 44, C.paperInk); }); }
  function sS2(ctx, t) { // 0.4% a year -> about $700 in ten years. In total.
    bg(ctx);
    const zp = 1 + 0.05 * io(t, seg.s2[0], 9); ctx.save(); ctx.translate(560, 600); ctx.scale(zp, zp); ctx.translate(-560, -600);
    bank(ctx, 520, 780, 1.1 * pop(t, seg.s2[0] + 0.1));
    scaled(ctx, 520, 960, pop(t, wt('s2', 'zero') - 0.1), () => txt(ctx, '0.4% a year', 0, 0, 80, C.ink));
    // the tray comes out with a tiny pile
    const tr = wt('s2', 'adds') - 0.2, u = io(t, tr, 0.9);
    if (t > tr) {
      const x = lerp(700, 1300, u), y = 640;
      G.rrect(ctx, x - 170, y, 340, 18, 9, { fill: '#C9CED3', seed: 1630 });
      G.line(ctx, [[x, y], [x, y + 120]], { color: '#C9CED3', lw: 10, seed: 1631 });
      coin(ctx, x - 14, y - 16, 16, 1632); coin(ctx, x + 14, y - 16, 16, 1633); coin(ctx, x, y - 36, 16, 1634);
      scaled(ctx, x, y - 120, pop(t, wt('s2', 'seven') - 0.1), () => txt(ctx, '+$720', 0, 0, 96, C.green));
    }
    ctx.restore();
    scaled(ctx, 1300, 900, pop(t, wt('s2', 'total') - 0.1), () => txt(ctx, 'In 10 years. In total.', 0, 0, 62, C.mute));
    cornerBill(ctx, t);
  }
  function sS3(ctx, t) { // chalk: prices +3% a year -> $36,700 buys what $32,000 used to
    bg(ctx, 0);
    const a = line.s3.t + 0.2, b = wt('s3', 'thirty-two') - 0.2, sh = io(t, wt('s3', 'buys') - 0.1, 1.4);
    scaled(ctx, W / 2, 170, pop(t, a), () => txt(ctx, 'Prices: +3% every year', 0, 0, 80, C.gold));
    for (let i = 0; i < 10; i++) { const t0 = a + 0.3 + i * 0.12; if (t < t0) continue; const h = 30 * Math.pow(1.03, i * 6) * ease.outCubic(clamp((t - t0) / 0.3)); G.rrect(ctx, 1380 + i * 44, 470 - h, 30, h, 4, { fill: C.red, seed: 1640 + i }); }
    txt(ctx, 'prices', 1580, 510, 34, C.mute, { weight: 700, alpha: fade(t, a + 0.4) });
    const k = lerp(1.25, 1.25 * 0.87, sh);
    cart(ctx, 720, 600, k);
    scaled(ctx, 720, 520, pop(t, wt('s3', 'thirty-six') - 0.1), () => txt(ctx, '$36,700', 0, 0, 90, C.ink));
    scaled(ctx, 720, 900, pop(t, b), () => txt(ctx, 'buys what $32,000 used to', 0, 0, 66, C.red));
  }
  function arrow(ctx, x, y, up, col, k) { scaled(ctx, x, y, k, () => { const s = up ? -1 : 1; G.rrect(ctx, -30, -120, 60, 240, 8, { fill: col, seed: up ? 1650 : 1651 }); G.poly(ctx, [[-90, 120 * s], [90, 120 * s], [0, 220 * s]], { fill: col, seed: up ? 1652 : 1653 }); }); }
  function sS4(ctx, t) { // the number went up. what it buys went down.
    bg(ctx);
    const a = line.s4.t, b = wt('s4', 'what');
    arrow(ctx, 520, 560 - 30 * io(t, a, 0.6), true, C.green, pop(t, a - 0.05));
    txt(ctx, 'THE NUMBER', 520, 900, 60, C.green, { alpha: fade(t, a) });
    arrow(ctx, 1400, 520 + 30 * io(t, b, 0.6), false, C.red, pop(t, b - 0.05));
    txt(ctx, 'WHAT IT BUYS', 1400, 900, 60, C.red, { alpha: fade(t, b) });
    act(ctx, t, [{ t: 0, pose: 'think', expr: 'deadpan' }, { t: b, pose: 'shock', expr: 'realization', anim: 'stagger', dur: 0.2 }], { x: 960, s: 0.8 });
    cornerBill(ctx, t);
  }
  const SAV = 36700, FUND = 49100;
  function bars(ctx, t, tFund, gapK, tiles) {
    const base = 900, sc = 560 / FUND, x1 = 620, x2 = 1240;
    G.line(ctx, [[300, base], [1560, base]], { color: C.mute, lw: 5, seed: 1660 });
    const h1 = SAV * sc; G.rrect(ctx, x1 - 140, base - h1, 280, h1, 12, { fill: PINK, seed: 1661 });
    txt(ctx, 'SAVINGS', x1, base + 60, 46, C.ink, { weight: 800 }); txt(ctx, '$36,700', x1, base - h1 - 30, 70, C.ink);
    pig(ctx, x1, base - h1 / 2, 0.9);
    if (t > tFund) {
      const g = ease.outCubic(clamp((t - tFund) / 0.9)), h2 = FUND * sc * g;
      G.rrect(ctx, x2 - 140, base - h2, 280, h2, 12, { fill: C.green, seed: 1662 });
      txt(ctx, 'INDEX FUND', x2, base + 60, 46, C.ink, { weight: 800 });
      if (tiles > 0) for (let i = 0; i < 48; i++) { const r = Math.floor(i / 6), c = i % 6, yy = base - 30 - r * 40; if (yy < base - h2 + 20 || fade(t, tFund + 0.2 + i * 0.02) <= 0) continue; G.rrect(ctx, x2 - 120 + c * 40, yy - 14, 30, 28, 5, { fill: '#2FA877', seed: 1670 + i }); }
      if (g > 0.5) scaled(ctx, x2, base - h2 - 30, pop(t, tFund + 0.6), () => txt(ctx, '$49,100', 0, 0, 70, C.green));
    }
    if (gapK > 0) { const yT = base - FUND * sc, yS = base - h1; ctx.save(); ctx.globalAlpha = gapK; G.rrect(ctx, x2 - 140, yT, 280, yS - yT, 8, { fill: C.red, seed: 1663 }); G.line(ctx, [[x1 + 160, yS], [x2 - 160, yS]], { color: C.red, lw: 4, seed: 1664 }); ctx.restore(); }
    return { x2, gapY: base - (FUND + SAV) / 2 * sc };
  }
  function sS5(ctx, t) { // same $300 in an index fund: about $49,000
    bg(ctx);
    const tf = wt('s5', 'index') - 0.1;
    bars(ctx, t, tf, 0, 1);
    scaled(ctx, W / 2 - 60, 150, pop(t, line.s5.t + 0.1), () => txt(ctx, 'Same $300 a month', 0, 0, 70, C.ink));
    const ex = wt('s5', 'that') - 0.1;
    if (t > ex) { const k = pop(t, ex) * (1 - fade(t, wt('s5', 'six') - 0.3, 0.3)); scaled(ctx, 1680, 460, k, () => { G.rrect(ctx, -250, -110, 500, 220, 20, { fill: C.card, seed: 1680 }); outline(ctx, -250, -110, 500, 220, 20, C.green, 4, 1680); txt(ctx, 'INDEX FUND =', 0, -50, 40, C.green); txt(ctx, 'a small piece of', 0, 10, 38, C.ink, { weight: 700 }); txt(ctx, 'hundreds of big companies', 0, 60, 34, C.ink, { weight: 700 }); }); }
    scaled(ctx, 1660, 460, pop(t, wt('s5', 'six') - 0.1), () => txt(ctx, 'at 6% a year', 0, 0, 60, C.gold));
    cornerBill(ctx, t);
  }
  function sS6(ctx, t) { // 6% is a guess; some years -20%; only for money you won't need for years
    bg(ctx);
    const x0 = 260, x1 = 1500, y0 = 820, a = line.s6.t, p = io(t, a, 4.2);
    const val = (u) => { const yrs = u * 10; let v = Math.pow(1.06, yrs); if (yrs > 3 && yrs < 5) v *= 1 - 0.2 * Math.sin(Math.PI * (yrs - 3) / 2); v *= 1 + 0.03 * Math.sin(yrs * 7.1); return v; };
    const Y = (v) => y0 - (v - 0.8) * 560;
    G.line(ctx, [[x0, y0 + 40], [x1, y0 + 40]], { color: C.mute, lw: 4, seed: 1690 });
    for (let y = 0; y <= 10; y += 2) txt(ctx, 'year ' + y, x0 + (x1 - x0) * y / 10, y0 + 90, 28, C.mute, { weight: 700 });
    const pts = []; for (let s = 0; s <= 120 * p; s++) { const u = s / 120; pts.push([x0 + (x1 - x0) * u, Y(val(u))]); }
    if (pts.length > 1) G.line(ctx, pts, { color: C.green, lw: 9, seed: 1691 });
    scaled(ctx, 760, 150, pop(t, a + 0.1), () => txt(ctx, '6% is a guess, not a promise', 0, 0, 64, C.gold));
    const d = wt('s6', 'falls') - 0.2;
    if (p > 0.4) scaled(ctx, x0 + (x1 - x0) * 0.4, Y(val(0.4)) + 90, pop(t, d), () => { G.rrect(ctx, -110, -44, 220, 88, 12, { fill: C.red, seed: 1692 }); txt(ctx, '−20%', 0, 18, 56, C.paper); });
    scaled(ctx, 760, 250, pop(t, wt('s6', 'only') - 0.1), () => txt(ctx, 'Only for money', 0, 0, 52, C.ink, { weight: 800 }));
    scaled(ctx, 760, 320, pop(t, wt('s6', 'need') - 0.1), () => txt(ctx, 'you won’t need for years', 0, 0, 52, C.ink, { weight: 800 }));
    act(ctx, t, [{ t: 0, pose: 'think', expr: 'deadpan' }, { t: d, pose: 'shock', expr: 'realization', anim: 'stagger', dur: 0.2 }, { t: d + 1.2, pose: 'akimbo', expr: 'confident', dur: 0.5 }], { x: 1700, s: 0.62 });
    cornerBill(ctx, t);
  }
  function sS7(ctx, t) { // the gap: about $12,400 — what the safe choice cost
    bg(ctx);
    const g = wt('s7', 'twelve') - 0.15;
    const r = bars(ctx, t, -1, io(t, g, 0.4), 0);
    scaled(ctx, r.x2 + 400, r.gapY, pop(t, g), () => txt(ctx, '$12,400', 0, 20, 100, C.red));
    scaled(ctx, 780, 150, pop(t, wt('s7', 'safe') - 0.2), () => txt(ctx, 'What the safe choice cost Sam', 0, 0, 64, C.gold));
    cornerBill(ctx, t);
  }
  function sS8(ctx, t) { // ten years: $12,400 stamp
    bg(ctx);
    const sh = 22 * hit(t, ev.stamp5, 6);
    ctx.save(); ctx.translate(U.noise1(t * 40, 1) * sh, U.noise1(t * 40, 2) * sh);
    txt(ctx, '$49,100 − $36,700', W / 2, 250, 70, C.mute, { alpha: fade(t, line.s8.t) });
    const k = t < ev.stamp5 ? 0 : lerp(2.6, 1, ease.outCubic(clamp((t - ev.stamp5) / 0.16)));
    scaled(ctx, W / 2, 560, k, () => { ctx.rotate(-0.07); G.rrect(ctx, -560, -170, 1120, 340, 30, { stroke: C.red, lw: 16, seed: 13 }); txt(ctx, 'TRAP #5  SAVING, NOT INVESTING', 0, -70, 50, C.red); txt(ctx, '$12,400', 0, 110, 190, C.red); });
    act(ctx, t, [
      { t: 0, pose: 'think', expr: 'deadpan' },
      { t: ev.stamp5, pose: 'shock', expr: 'realization', anim: 'stagger', sweat: 1, dur: 0.18 },
      { t: ev.stamp5 + 1.1, pose: 'facepalm', expr: 'disappointed', dur: 0.5 },
    ], { x: 260, s: 0.85 });
    ctx.restore();
    const f = hit(t, ev.stamp5, 12); if (f > 0.02) { ctx.fillStyle = `rgba(255,246,233,${0.5 * f})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }
  function sS9(ctx, t) { // keep emergency money in savings; ten years of savings was in the wrong place
    bg(ctx);
    const mv = io(t, wt('s9', 'but') - 0.1, 1.1);
    act(ctx, t, [{ t: 0, pose: 'present', expr: 'confident' }, { t: wt('s9', 'wrong') - 0.1, pose: 'think', expr: 'confident', anim: 'nod' }], { x: 280, s: 0.9 });
    pig(ctx, 760, 860, 0.9 * pop(t, line.s9.t + 0.1));
    scaled(ctx, 760, 1010, pop(t, wt('s9', 'emergencies') - 0.2), () => { G.rrect(ctx, -190, -36, 380, 72, 12, { fill: C.card, seed: 1700 }); outline(ctx, -190, -36, 380, 72, 12, PINK, 4, 1700); txt(ctx, 'EMERGENCIES', 0, 16, 42, PINK); });
    txt(ctx, 'a few months of bills', 780, 720, 40, C.ink, { weight: 700, alpha: fade(t, wt('s9', 'few')) });
    // the big pig walks over to the fund
    const fx = 1560;
    G.rrect(ctx, fx - 140, 380, 280, 520, 12, { fill: C.green, seed: 1701, });
    txt(ctx, 'INDEX FUND', fx, 960, 44, C.ink, { weight: 800 });
    const px = lerp(1100, fx, mv), py = lerp(820, 640, mv) - Math.abs(Math.sin(mv * Math.PI * 3)) * 40 * (mv > 0 && mv < 1 ? 1 : 0);
    bigPig(ctx, t, px, py, 1.6 * (1 - 0.3 * mv) * pop(t, line.s9.t + 0.3), '');
    scaled(ctx, 1200, 300, pop(t, wt('s9', 'ten') - 0.1), () => txt(ctx, '10 years of savings', 0, 0, 64, C.ink));
    scaled(ctx, 1200, 380, pop(t, wt('s9', 'wrong') - 0.1), () => txt(ctx, 'was in the wrong place', 0, 0, 64, C.red));
    cornerBill(ctx, t);
  }
  function sS10(ctx, t) { // next: the best day of Sam's year (door #4, party light)
    bg(ctx);
    const z = io(t, seg.s10[0], 1.2) + 0.06 * clamp((t - seg.s10[0]) / 6);
    const thru = ease.inCubic(clamp((t - line.s10.end - 0.05) / (seg.t0[0] - line.s10.end - 0.05)));
    const k = lerp(1.25, 1.9, z) * (1 + 5 * thru), cx = lerp(lerp(DX(5) + 300, DX(5) + 120, z), DX(5) - 10, thru), cy = lerp(555, 640, thru);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-cx, -cy);
    const op = 0.6 * io(t, wt('s10', 'best') - 0.2, 0.8) + 0.4 * thru;
    doorsRow(ctx, t, { each: (i) => ({ locked: i === 8, open: i === 5 ? op : i < 5 ? 1 : 0, glow: i === 5 ? '#4A3A12' : null, tag: i === 4 ? { k: 1, text: '$12,400' } : i === 5 ? { k: pop(t, wt('s10', 'best') + 0.4), text: '#4  $ ?' } : null }) });
    if (op > 0.05) { const x0 = DX(5) - 70 + 140 * (1 - 0.72 * op); ctx.save(); ctx.beginPath(); ctx.rect(x0, DFLOOR - 320, DX(5) + 70 - x0, 320); ctx.clip(); for (let i = 0; i < 25; i++) { const u = ((t - seg.s10[0]) * 0.6 + i * 0.13) % 1; G.rrect(ctx, x0 + (i * 37) % 120, DFLOOR - 320 + u * 320, 10, 16, 3, { fill: [C.gold, C.green, PINK, C.red][i % 4], seed: 1710 + i }); } ctx.restore(); }
    ctx.restore();
    { ctx.save(); const gr = ctx.createLinearGradient(0, 880, 0, 960); gr.addColorStop(0, 'rgba(8,28,22,0)'); gr.addColorStop(1, 'rgba(8,28,22,0.92)'); ctx.fillStyle = gr; ctx.fillRect(0, 880, W, 80); ctx.fillStyle = 'rgba(8,28,22,0.92)'; ctx.fillRect(0, 960, W, H - 960); ctx.restore(); }
    scaled(ctx, W / 2, 1010, pop(t, wt('s10', 'best') - 0.1) * (1 - thru), () => txt(ctx, 'Next: the best day of Sam’s year.', 0, 0, 70, C.gold));
    const wash = clamp((thru - 0.55) / 0.45); if (wash > 0) { ctx.fillStyle = `rgba(110,60,20,${wash})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }


  // ================= TRAP #4 =================
  const ORANGE = '#FFA94D';
  const CROWD = [
    { skin: '#E0A982', hair: '#2B1B12', hairStyle: 'short', outfit: 'shirt', shirt: '#7FB3D5', bottoms: 'pants', shorts: '#2E3B4E' },
    { skin: '#8D5524', hair: '#111111', hairStyle: 'curly', outfit: 'tee', shirt: '#E07A5F', bottoms: 'pants', shorts: '#2C2C3A' },
    { skin: '#F1C27D', hair: '#B5651D', hairStyle: 'ponytail', outfit: 'hoodie', shirt: '#81B29A', bottoms: 'pants', shorts: '#3A2F2A' },
    { skin: '#C68642', hair: '#3B2A1A', hairStyle: 'bun', outfit: 'shirt', shirt: '#F2CC8F', bottoms: 'pants', shorts: '#26343A' },
    { skin: '#E0A982', hair: '#9A9A9A', hairStyle: 'short', outfit: 'shirt', shirt: '#8FA36B', bottoms: 'pants', shorts: '#3A3F4A', glasses: true },
  ];
  function chapter4(ctx, t) {
    const a = ev.chapter4, k = 1.45 * pop(t, a, 0.3), out = 1 - fade(t, a + 4, 0.3);
    if (out <= 0) return;
    ctx.save(); ctx.globalAlpha = out;
    scaled(ctx, 400, 175, k, () => { G.rrect(ctx, -260, -90, 520, 180, 22, { fill: ORANGE, seed: 5 }); txt(ctx, 'TRAP #4', 0, -8, 72, C.paperInk); txt(ctx, 'The raise that disappears', 0, 52, 34, C.paperInk, { weight: 800 }); });
    ctx.restore();
  }
  function confetti(ctx, t, t0, n = 70, x0 = 0, w = W) {
    if (t < t0) return;
    for (let i = 0; i < n; i++) { const u = (t - t0) * (0.35 + (i % 5) * 0.05) + (i * 0.173) % 1; const x = x0 + ((i * 97) % w) + 20 * Math.sin(t * 2 + i), y = ((u * 900) % 1000) - 40; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i); G.rrect(ctx, -6, -10, 12, 20, 3, { fill: [C.gold, C.green, ORANGE, C.red, C.blue][i % 5], seed: 1800 + i }); ctx.restore(); }
  }
  function paycheck(ctx, x, y, k, a, tB) {
    scaled(ctx, x, y, k, () => {
      ctx.rotate(-0.04);
      G.rrect(ctx, -230, -150, 460, 300, 14, { fill: C.paper, seed: 1810 });
      txt(ctx, 'PAYCHECK', 0, -92, 34, C.paperInk, { weight: 800 });
      G.line(ctx, [[-190, -70], [190, -70]], { color: C.paperInk, lw: 3, seed: 1811 });
      const sw = fade(a.t, tB, 0.3);
      txt(ctx, '$4,200', 0, 30, 96, '#17604A', { alpha: 1 - sw });
      if (sw > 0) { scaled(ctx, 0, 0, 1 + 0.15 * hit(a.t, tB, 5), () => txt(ctx, '$4,500', 0, 30, 96, '#17604A', { alpha: sw })); txt(ctx, '+$300 / month', 0, 105, 36, '#C2702A', { alpha: sw }); }
      else txt(ctx, 'take-home / month', 0, 105, 30, C.paperInk, { weight: 600 });
    });
  }
  function sT0(ctx, t) { // the best day of Sam's year: a raise. +$300. So where did it go?
    bg(ctx);
    const r = wt('t0', 'raise') - 0.1, w = wt('t0', 'where') - 0.15;
    confetti(ctx, t, r);
    act(ctx, t, [
      { t: 0, pose: 'present', expr: 'confident' },
      { t: r, pose: 'thumbs', expr: 'proud', anim: 'wave' },
      { t: w, pose: 'think', expr: 'realization', dur: 0.4 },
    ], { x: 520, s: 1.05 });
    paycheck(ctx, 1180, 560, 1.05 * pop(t, line.t0.t + 0.2), { t }, wt('t0', 'three'));
    scaled(ctx, 1180, 880, pop(t, wt('t0', 'good') - 0.1) * (1 - fade(t, w - 0.3, 0.2)), () => txt(ctx, 'Good news.', 0, 0, 72, C.green));
    scaled(ctx, 1180, 900, pop(t, w), () => txt(ctx, 'So where did it go?', 0, 0, 80, C.gold));
    const out = 1 - clamp((t - seg.t0[0]) / 0.45); if (out > 0) { ctx.fillStyle = `rgba(110,60,20,${out})`; ctx.fillRect(0, 0, W, H); }
    chapter4(ctx, t);
    cornerBill(ctx, t);
  }
  function dumbbell(ctx, x, y, k) { scaled(ctx, x, y, k, () => { G.rrect(ctx, -70, -8, 140, 16, 6, { fill: C.mute, seed: 1820 }); for (const s of [-1, 1]) { G.rrect(ctx, s * 70 - 16, -40, 32, 80, 8, { fill: C.ink, seed: 1821 + s }); } }); }
  function bag(ctx, x, y, k) { scaled(ctx, x, y, k, () => { G.rrect(ctx, -55, -50, 110, 110, 10, { fill: ORANGE, seed: 1825 }); G.line(ctx, [[-28, -50], [-28, -80], [28, -80], [28, -50]], { color: C.ink, lw: 7, seed: 1826 }); txt(ctx, '$$', 0, 30, 44, C.paperInk); }); }
  function sT12(ctx, t) { // month 1: +300; month 2: gym; month 4: groceries; month 6: back to the old line
    bg(ctx);
    const m1 = line.t1.t + 0.1, m2 = wt('t1', 'month', 1), m4 = wt('t1', 'month', 2), m6 = line.t2.t;
    const bx = 1180, base = 900, top = 260, oldH = 330, add = 230;
    const lvl = oldH + add * ease.outCubic(clamp((t - m1 - 0.3) / 0.6)) - add * 0.45 * io(t, wt('t1', 'gym') - 0.1, 0.5) - add * 0.4 * io(t, wt('t1', 'grocery') - 0.1, 0.5) - add * 0.15 * io(t, m6, 0.6);
    G.rrect(ctx, bx - 220, top, 440, base - top, 20, { fill: C.card, seed: 1830 });
    G.rrect(ctx, bx - 200, base - lvl, 400, lvl - 20, 14, { fill: C.blue, seed: 1831 });
    outline(ctx, bx - 220, top, 440, base - top, 20, C.ink, 6, 1830);
    txt(ctx, 'ACCOUNT', bx, base + 60, 46, C.ink, { weight: 800 });
    const oy = base - oldH; for (let x = bx - 280; x < bx + 280; x += 40) G.line(ctx, [[x, oy], [x + 22, oy]], { color: C.gold, lw: 5, seed: 1832 + x });
    txt(ctx, 'BEFORE THE RAISE', bx, oy - 16, 34, C.gold, { weight: 800 });
    if (t > m1) scaled(ctx, bx, base - oldH - add / 2, pop(t, m1 + 0.4) * (1 - fade(t, wt('t1', 'gym'), 0.3)), () => txt(ctx, '+$300', 0, 20, 80, C.ink));
    // month labels on the left
    const rows = [['MONTH 1', '+$300', m1, C.green], ['MONTH 2', 'nicer gym', m2, ORANGE], ['MONTH 4', 'pricier groceries', m4, ORANGE], ['MONTH 6', 'back to before', m6, C.red]];
    rows.forEach(([a, b, t0, col], i) => { const y = 300 + i * 120; scaled(ctx, 300, y, pop(t, t0), () => { txt(ctx, a, 0, 0, 44, C.mute, { weight: 800, align: 'left' }); txt(ctx, b, 230, 0, 48, col, { align: 'left' }); }); });
    // icons slice into the account
    const gy = wt('t1', 'gym') - 0.1, gr = wt('t1', 'grocery') - 0.1;
    if (t > gy - 0.3) dumbbell(ctx, lerp(760, bx, io(t, gy - 0.3, 0.4)), lerp(420, base - oldH - add * 0.75, io(t, gy - 0.3, 0.4)), 0.8 * (1 - fade(t, gy + 0.6, 0.3)));
    if (t > gr - 0.3) bag(ctx, lerp(760, bx, io(t, gr - 0.3, 0.4)), lerp(540, base - oldH - add * 0.3, io(t, gr - 0.3, 0.4)), 0.8 * (1 - fade(t, gr + 0.6, 0.3)));
    act(ctx, t, [{ t: 0, pose: 'thumbs', expr: 'proud' }, { t: m4, pose: 'think', expr: 'deadpan' }, { t: wt('t2', 'exactly') - 0.1, pose: 'shock', expr: 'realization', anim: 'stagger', dur: 0.2 }], { x: 1660, s: 0.62 });
    cornerBill(ctx, t);
  }
  const CHOICES = ['coffee', 'gym', 'takeout', 'app', 'shoes', 'snacks', 'taxi', 'upgrade'];
  function sT3(ctx, t) { // no bill says "better life $300"; forty small choices, each feels fine
    bg(ctx);
    const a = wt('t3', 'no') - 0.1, f = wt('t3', 'forty') - 0.2;
    // the bill that does not exist
    scaled(ctx, 960, 430, 1.35 * pop(t, a) * (1 - fade(t, f - 0.3, 0.3)), () => {
      ctx.rotate(-0.05); G.rrect(ctx, -250, -170, 500, 340, 12, { fill: C.paper, seed: 1840 });
      txt(ctx, 'BILL', 0, -110, 36, C.paperInk, { weight: 800 }); txt(ctx, 'Better life', -200, -10, 46, C.paperInk, { align: 'left', weight: 700 }); txt(ctx, '$300', 200, -10, 46, C.paperInk, { align: 'right' });
      const x = io(t, wt('t3', 'three') + 0.3, 0.3); if (x > 0) { G.line(ctx, [[-220, -150], [-220 + 440 * x, -150 + 300 * x]], { color: C.red, lw: 12, seed: 1841 }); G.line(ctx, [[220, -150], [220 - 440 * x, -150 + 300 * x]], { color: C.red, lw: 12, seed: 1842 }); }
    });
    txt(ctx, 'Nobody gets this bill.', 960, 780, 64, C.ink, { alpha: fade(t, wt('t3', 'no') + 0.3) * (1 - fade(t, f - 0.3, 0.3)) });
    // 40 small yes buttons
    const g0 = f, dt = 0.075;
    for (let i = 0; i < 40; i++) {
      const c = i % 8, r = Math.floor(i / 8), x = 400 + c * 160, y = 330 + r * 130, t0 = g0 + 0.3 + i * dt;
      const k = pop(t, g0 - 0.2 + c * 0.03 + r * 0.03, 0.3); if (k <= 0) continue;
      const pressed = t > t0, sq = pressed ? 1 - 0.18 * hit(t, t0, 10) : 1;
      scaled(ctx, x, y, k * sq, () => { G.rrect(ctx, -70, -40, 140, 80, 16, { fill: pressed ? C.green : C.card, seed: 1850 + i }); outline(ctx, -70, -40, 140, 80, 16, C.green, 4, 1850 + i); txt(ctx, 'YES', 0, 12, 38, pressed ? C.paperInk : C.green); });
    }
    scaled(ctx, 940, 1010, pop(t, wt('t3', 'each') - 0.1), () => txt(ctx, '40 small choices. Each one feels fine.', 0, 0, 60, C.gold));
    cornerBill(ctx, t);
  }
  function sT4(ctx, t) { // keep half: $150 a month, only that half, no interest
    bg(ctx);
    const sp = io(t, wt('t4', 'half') - 0.1, 0.6);
    const card = (x, label, sub, col, k) => scaled(ctx, x, 520, k, () => { G.rrect(ctx, -230, -150, 460, 300, 24, { fill: C.card, seed: 1860 + x }); outline(ctx, -230, -150, 460, 300, 24, col, 6, 1860 + x); txt(ctx, label, 0, -60, 52, col); txt(ctx, sub, 0, 60, 110, C.ink); });
    if (sp >= 0.5) confetti(ctx, t, wt('t4', 'enjoyed') - 0.2, 22, 340, 440);
    if (sp < 0.5) scaled(ctx, W / 2, 520, pop(t, line.t4.t + 0.1) * (1 - sp * 2), () => { G.rrect(ctx, -260, -150, 520, 300, 24, { fill: C.card, seed: 1859 }); outline(ctx, -260, -150, 520, 300, 24, C.gold, 6, 1859); txt(ctx, 'THE RAISE', 0, -60, 52, C.gold); txt(ctx, '+$300', 0, 60, 120, C.ink); });
    else { card(lerp(W / 2, 560, sp), 'ENJOY', '$150', ORANGE, 1); card(lerp(W / 2, 1360, sp), 'KEEP', '$150', C.green, 1); }
    { const c0 = wt('t4', 'one') + 0.2; if (t > c0) { const n = Math.min(24, Math.floor((t - c0) * 4)); for (let i = 0; i < n; i++) coin(ctx, 1680 + (i % 2) * 6, 700 - i * 18, 30, 1890 + i); if (n > 0) txt(ctx, n + ' months', 1680, 760, 36, C.green, { weight: 800 }); } }
    act(ctx, t, [{ t: 0, pose: 'present', expr: 'confident' }, { t: wt('t4', 'enjoyed') - 0.1, pose: 'thumbs', expr: 'proud', anim: 'nod' }, { t: wt('t4', 'count') - 0.1, pose: 'akimbo', expr: 'confident' }], { x: 180, s: 0.6 });
    scaled(ctx, 1360, 780, pop(t, wt('t4', 'one') - 0.1), () => txt(ctx, 'every month', 0, 0, 50, C.green));
    scaled(ctx, W / 2, 960, pop(t, wt('t4', 'count') - 0.1), () => txt(ctx, 'We count only the kept half. No interest.', 0, 0, 52, C.mute));
    cornerBill(ctx, t);
  }
  function sT5(ctx, t) { // ten years: $18,000 stamp
    bg(ctx);
    const sh = 22 * hit(t, ev.stamp4, 6);
    ctx.save(); ctx.translate(U.noise1(t * 40, 1) * sh, U.noise1(t * 40, 2) * sh);
    txt(ctx, '$150 × 120 months', W / 2, 250, 70, C.mute, { alpha: fade(t, line.t5.t) });
    const k = t < ev.stamp4 ? 0 : lerp(2.6, 1, ease.outCubic(clamp((t - ev.stamp4) / 0.16)));
    scaled(ctx, W / 2, 560, k, () => { ctx.rotate(-0.07); G.rrect(ctx, -580, -170, 1160, 340, 30, { stroke: C.red, lw: 16, seed: 13 }); txt(ctx, 'TRAP #4  THE RAISE THAT DISAPPEARS', 0, -70, 48, C.red); txt(ctx, '$18,000', 0, 110, 190, C.red); });
    act(ctx, t, [
      { t: 0, pose: 'think', expr: 'deadpan' },
      { t: ev.stamp4, pose: 'shock', expr: 'realization', anim: 'stagger', sweat: 1, dur: 0.18 },
      { t: ev.stamp4 + 1.1, pose: 'facepalm', expr: 'disappointed', dur: 0.5 },
    ], { x: 330, s: 0.8 });
    ctx.restore();
    const f = hit(t, ev.stamp4, 12); if (f > 0.02) { ctx.fillStyle = `rgba(255,246,233,${0.5 * f})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }
  function sT6(ctx, t) { // the fix: automatic transfer of half the raise before you see it
    bg(ctx);
    const a = line.t6.t, tr = wt('t6', 'automatic') - 0.1, sv = wt('t6', 'savings') - 0.1;
    scaled(ctx, 760, 170, pop(t, a + 0.1), () => txt(ctx, 'The fix: 2 minutes', 0, 0, 72, C.gold));
    // pipe: paycheck -> account, with a branch to savings
    const y = 580, x0 = 330, xs = 880, x1 = 1480;
    scaled(ctx, x0, y, pop(t, a + 0.3), () => { G.rrect(ctx, -150, -80, 300, 160, 14, { fill: C.paper, seed: 1870 }); txt(ctx, 'PAYCHECK', 0, -24, 32, C.paperInk, { weight: 800 }); txt(ctx, '$4,500', 0, 46, 62, '#17604A'); });
    scaled(ctx, x1, y, pop(t, a + 0.5), () => { G.rrect(ctx, -150, -80, 300, 160, 14, { fill: C.card, seed: 1871 }); outline(ctx, -150, -80, 300, 160, 14, C.blue, 5, 1871); txt(ctx, 'ACCOUNT', 0, -24, 32, C.ink, { weight: 800 }); txt(ctx, '$4,350', 0, 46, 62, C.blue, { alpha: fade(t, sv + 0.6) }); });
    G.line(ctx, [[x0 + 160, y], [x1 - 160, y]], { color: C.mute, lw: 14, seed: 1872 });
    const br = io(t, tr, 0.6);
    if (br > 0) { G.line(ctx, [[xs, y], [xs, y + 270 * br]], { color: C.green, lw: 14, seed: 1873 }); }
    scaled(ctx, xs, y + 330, pop(t, sv), () => { G.rrect(ctx, -170, -70, 340, 140, 14, { fill: C.card, seed: 1874 }); outline(ctx, -170, -70, 340, 140, 14, C.green, 5, 1874); txt(ctx, 'SAVINGS', 0, -16, 34, C.green, { weight: 800 }); txt(ctx, '+$150', 0, 46, 56, C.green); });
    scaled(ctx, xs + 40, y - 60, pop(t, tr), () => { G.rrect(ctx, -120, -30, 240, 60, 30, { fill: C.green, seed: 1875 }); txt(ctx, 'AUTOMATIC', 0, 12, 30, C.paperInk); });
    // coins travelling
    for (let i = 0; i < 8; i++) { const u = ((t - a) * 0.45 + i / 8) % 1; if (t < a + 0.6) continue; const side = i % 2 && t > tr + 0.6; const x = side ? xs : lerp(x0 + 160, x1 - 160, u), yy = side ? y + 270 * u : y; if (side && u > 0.95) continue; coin(ctx, x, yy, 16, 1880 + i); }
    scaled(ctx, 1480, 900, pop(t, wt('t6', 'hard') - 0.1), () => txt(ctx, 'Hard to miss money', 0, -36, 50, C.ink, { weight: 800 }));
    scaled(ctx, 1480, 960, pop(t, wt('t6', 'never') - 0.1), () => txt(ctx, 'you never see.', 0, 0, 50, C.ink, { weight: 800 }));
    cornerBill(ctx, t);
  }
  function sT7(ctx, t) { // two big purchases left; everyone says: buy both
    bg(ctx);
    const z = io(t, seg.t7[0], 1.2) + 0.05 * clamp((t - seg.t7[0]) / 6);
    cam(ctx, lerp(1.1, 1.45, z), lerp(W / 2, (DX(6) + DX(7)) / 2, z), lerp(H / 2, 560, z), () => {
      doorsRow(ctx, t, { each: (i) => ({ locked: i === 8, open: i < 6 ? 1 : 0, tag: i === 5 ? { k: 1, text: '$18,000' } : null }) });
      const gl = fade(t, line.t7.t, 0.4);
      for (const i of [6, 7]) { ctx.save(); ctx.globalAlpha = 0.4 * gl * (0.85 + 0.15 * Math.sin(t * 4 + i)); ctx.fillStyle = C.gold; ctx.fillRect(DX(i) - 80, DFLOOR - 330, 160, 330); ctx.restore(); }
    });
    const ev7 = wt('t7', 'everyone') - 0.1;
    CROWD.forEach((st, i) => { const k = pop(t, ev7 + i * 0.1); if (k <= 0) return; Ch.person(ctx, { x: 560 + i * 200, y: 950, pose: 'stand', s: 0.62 * k, style: st, eyes: 'happy', mouth: 'grin', look: 0.3, gesture: t > wt('t7', 'buy') - 0.2 ? 'thumbsUp' : undefined }); });
    { ctx.save(); ctx.fillStyle = 'rgba(8,28,22,0.92)'; ctx.fillRect(0, 965, W, H - 965); ctx.restore(); }
    scaled(ctx, W / 2, 1035, pop(t, wt('t7', 'buy') - 0.1), () => txt(ctx, 'Everyone says: buy both.', 0, 0, 66, C.gold));
    cornerBill(ctx, t);
  }
  function sT8(ctx, t) { // next: the biggest thing Sam will ever buy (door #3, warm light only)
    bg(ctx);
    const z = io(t, seg.t8[0], 1.2) + 0.06 * clamp((t - seg.t8[0]) / 6);
    const thru = ease.inCubic(clamp((t - line.t8.end - 0.05) / (seg.u0[0] - line.t8.end - 0.05)));
    const k = lerp(1.25, 1.9, z) * (1 + 5 * thru), cx = lerp(lerp(DX(6) + 300, DX(6) + 120, z), DX(6) - 10, thru), cy = lerp(555, 640, thru);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-cx, -cy);
    const op = 0.35 * io(t, wt('t8', 'biggest') - 0.2, 0.8) + 0.65 * thru;
    doorsRow(ctx, t, { each: (i) => ({ locked: i === 8, open: i === 6 ? op : i < 6 ? 1 : 0, glow: i === 6 ? '#6A4A16' : null, tag: i === 5 ? { k: 1, text: '$18,000' } : i === 6 ? { k: pop(t, wt('t8', 'biggest') + 0.4), text: '#3  $ ?' } : null }) });
    ctx.restore();
    { ctx.save(); const gr = ctx.createLinearGradient(0, 880, 0, 960); gr.addColorStop(0, 'rgba(8,28,22,0)'); gr.addColorStop(1, 'rgba(8,28,22,0.92)'); ctx.fillStyle = gr; ctx.fillRect(0, 880, W, 80); ctx.fillStyle = 'rgba(8,28,22,0.92)'; ctx.fillRect(0, 960, W, H - 960); ctx.restore(); }
    scaled(ctx, W / 2, 1010, pop(t, wt('t8', 'biggest') - 0.1) * (1 - thru), () => txt(ctx, 'Next: the biggest thing Sam will ever buy.', 0, 0, 68, C.gold));
    const wash = clamp((thru - 0.55) / 0.45); if (wash > 0) { ctx.fillStyle = `rgba(100,40,30,${wash})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }


  // ================= TRAP #3 =================
  const BRICK = '#E07A5F';
  const BANKER = { skin: '#E0A982', hair: '#3B2A1A', hairStyle: 'short', outfit: 'suit', robe: '#2C3550', shirt: '#FFFFFF', bottoms: 'pants', shorts: '#2C3550', glasses: true };
  function chapter3(ctx, t) {
    const a = ev.chapter3, k = 1.45 * pop(t, a, 0.3), out = 1 - fade(t, a + 4, 0.3);
    if (out <= 0) return;
    ctx.save(); ctx.globalAlpha = out;
    scaled(ctx, 400, 175, k, () => { G.rrect(ctx, -260, -90, 520, 180, 22, { fill: BRICK, seed: 5 }); txt(ctx, 'TRAP #3', 0, -8, 72, C.paperInk); txt(ctx, 'The house that’s too big', 0, 52, 34, C.paperInk, { weight: 800 }); });
    ctx.restore();
  }
  // a house: w wide, extra = width of an extra room on the right (glowing red when hot > 0)
  function house(ctx, x, y, k, w, extra = 0, hot = 0) {
    scaled(ctx, x, y, k, () => {
      const h = 240, W0 = w + extra, x0 = -W0 / 2;
      G.poly(ctx, [[x0 - 30, -h], [x0 + w + 30, -h], [x0 + w / 2, -h - 170]], { fill: '#8C3B2E', seed: 1900 + w });
      G.rrect(ctx, x0, -h, w, h, 6, { fill: '#F2E3C6', seed: 1901 + w });
      G.rrect(ctx, x0 + w / 2 - 36, -120, 72, 120, 6, { fill: '#6B4A2E', seed: 1902 });
      for (const dx of [0.2, 0.8]) G.rrect(ctx, x0 + w * dx - 36, -200, 72, 64, 6, { fill: C.blue, seed: 1903 + dx * 10 });
      if (extra > 0) {
        G.poly(ctx, [[x0 + w - 10, -h + 30], [x0 + W0 + 20, -h + 30], [x0 + W0 + 20, -h - 40]], { fill: '#8C3B2E', seed: 1906 });
        G.rrect(ctx, x0 + w, -h + 30, extra, h - 30, 6, { fill: hot > 0 ? `rgb(${Math.round(lerp(242, 255, hot))},${Math.round(lerp(227, 107, hot))},${Math.round(lerp(198, 94, hot))})` : '#F2E3C6', seed: 1907 });
        G.rrect(ctx, x0 + w + extra / 2 - 36, -180, 72, 64, 6, { fill: C.blue, seed: 1908 });
      }
    });
  }
  function bubble(ctx, x, y, k, s, col) { scaled(ctx, x, y, k, () => { G.rrect(ctx, -330, -60, 660, 120, 30, { fill: C.paper, seed: 1910 + x }); G.poly(ctx, [[-20, 58], [20, 58], [0, 100]], { fill: C.paper, seed: 1911 + x }); txt(ctx, s, 0, 14, 38, col || C.paperInk); }); }
  function sU0(ctx, t) { // the biggest thing Sam will ever buy is a house; everyone said the same thing
    bg(ctx);
    const hs = wt('u0', 'house') - 0.1;
    house(ctx, 380, 760, 1.05 * pop(t, hs), 360);
    act(ctx, t, [{ t: 0, pose: 'present', expr: 'confident' }, { t: wt('u0', 'everyone') - 0.1, pose: 'think', expr: 'deadpan' }], { x: 700, s: 0.75 });
    const ppl = [[1080, PARENTS[1], 'Rent is throwing money away.', wt('u0', 'rent')], [1400, CROWD[1], 'A house is an investment.', wt('u0', 'house', 1)], [1720, BANKER, 'Bank says yes? Go bigger!', wt('u0', 'if')]];
    ppl.forEach(([x, st, s, t0], i) => {
      const k = pop(t, wt('u0', 'everyone') + i * 0.15); if (k > 0) Ch.person(ctx, { x, y: 960, pose: 'stand', s: 0.6 * k, style: st, eyes: 'happy', mouth: t > t0 && t < t0 + 1.6 ? 'open' : 'smile', look: -0.4 });
      bubble(ctx, lerp(x, 1300, 0.6), 270 + i * 125, 1.0 * pop(t, t0 - 0.1), s, i === 2 ? '#C23B30' : C.paperInk);
    });
    const out = 1 - clamp((t - seg.u0[0]) / 0.45); if (out > 0) { ctx.fillStyle = `rgba(100,40,30,${out})`; ctx.fillRect(0, 0, W, H); }
    chapter3(ctx, t);
    cornerBill(ctx, t);
  }
  function sU12(ctx, t) { // two houses: big enough vs +$40,000 extra bedroom; a home can be a good buy, the trap is the extra part
    bg(ctx);
    const hot = io(t, wt('u1', 'forty') - 0.2, 0.5), z = io(t, wt('u2', 'extra') - 0.1, 1.0);
    cam(ctx, lerp(1, 1.7, z) * (1 + 0.05 * clamp((t - wt('u2', 'extra')) / 6)), lerp(W / 2, 1460, z), lerp(H / 2, 600, z), () => {
      house(ctx, 520, 820, pop(t, line.u1.t), 380);
      house(ctx, 1300, 820, pop(t, line.u1.t + 0.3), 380, 260, hot * (0.85 + 0.15 * Math.sin(t * 5)));
      txt(ctx, 'BIG ENOUGH', 520, 900, 46, C.ink, { weight: 800, alpha: fade(t, wt('u1', 'enough')) * (1 - z) });
      txt(ctx, 'EXTRA BEDROOM', 1430, 900, 46, BRICK, { weight: 800, alpha: fade(t, wt('u1', 'extra')) * (1 - z) });
      scaled(ctx, 1450, 440, pop(t, wt('u1', 'forty')), () => { ctx.rotate(-0.08); G.rrect(ctx, -150, -46, 300, 92, 12, { fill: C.paper, stroke: C.red, lw: 6, seed: 1920 }); txt(ctx, '+$40,000', 0, 18, 56, '#C23B30'); });
      scaled(ctx, 520, 420, pop(t, wt('u2', 'good') - 0.1), () => { G.ellipse(ctx, 0, 0, 56, 56, { fill: C.green, seed: 1921 }); G.line(ctx, [[-24, 2], [-6, 22], [28, -20]], { color: C.paperInk, lw: 12, seed: 1922 }); });
    });
    if (t > wt('u2', 'trap') - 0.1) { ctx.save(); ctx.fillStyle = 'rgba(8,28,22,0.85)'; ctx.fillRect(0, 960, W, H - 960); ctx.restore(); }
    scaled(ctx, W / 2, 1010, pop(t, wt('u2', 'trap') - 0.1) * (1 - fade(t, wt('u2', 'forty') - 0.3, 0.2)), () => txt(ctx, 'The trap is the extra part.', 0, 0, 66, C.gold));
    scaled(ctx, W / 2, 1010, pop(t, wt('u2', 'forty')), () => txt(ctx, 'Bought because the bank said yes.', 0, 0, 66, C.gold));
    cornerBill(ctx, t);
  }
  function sU3(ctx, t) { // borrow $40,000 for 30 years at 6.5% = about $250 a month
    bg(ctx);
    const rows = [['LOAN', '$40,000', wt('u3', 'forty')], ['YEARS', '30', wt('u3', 'thirty')], ['INTEREST', '6.5%', wt('u3', 'six')]];
    scaled(ctx, 760, 520, pop(t, line.u3.t + 0.1), () => {
      G.rrect(ctx, -380, -300, 760, 600, 28, { fill: C.paper, seed: 1930 });
      txt(ctx, 'BANK LOAN', 0, -220, 44, C.paperInk, { weight: 800 });
      rows.forEach(([a, b, t0], i) => { const y = -110 + i * 100; txt(ctx, a, -320, y, 40, '#5A6A64', { align: 'left', weight: 800, alpha: fade(t, t0 - 0.1) }); scaled(ctx, 320, y - 14, pop(t, t0 - 0.1), () => txt(ctx, b, 0, 14, 56, C.paperInk, { align: 'right' })); });
      G.line(ctx, [[-320, 200], [320, 200]], { color: C.paperInk, lw: 4, seed: 1931 });
    });
    scaled(ctx, 1500, 520, pop(t, wt('u3', 'two') - 0.1), () => { txt(ctx, '≈ $250', 0, 0, 120, C.gold); txt(ctx, 'a month', 0, 80, 50, C.ink, { weight: 800 }); });
    cornerBill(ctx, t);
  }
  function sU4(ctx, t) { // chalk: 10 years = $30,340: $6,090 loan paid down (Sam keeps), $24,250 interest (bank's price)
    bg(ctx, 0);
    const a = wt('u4', 'thirty') - 0.1, b = wt('u4', 'six') - 0.1, c = wt('u4', 'twenty-four') - 0.1;
    scaled(ctx, W / 2, 170, pop(t, seg.u4[0] + 0.15), () => txt(ctx, '10 years of payments: $30,340', 0, 0, 74, C.ink));
    const x0 = 260, x1 = 1660, y = 420, h = 170, sp = x0 + (x1 - x0) * (6090 / 30340);
    const g = io(t, seg.u4[0] + 0.3, 1.2);
    G.rrect(ctx, x0, y, (x1 - x0) * g, h, 14, { stroke: C.ink, lw: 6, seed: 1940 });
    if (t > b) { G.rrect(ctx, x0, y, (sp - x0) * io(t, b, 0.4), h, 10, { fill: C.green, seed: 1941 }); scaled(ctx, (x0 + sp) / 2, y + h + 90, pop(t, b + 0.2), () => { txt(ctx, '$6,090', 0, 0, 70, C.green); txt(ctx, 'loan paid down', 0, 56, 38, C.ink, { weight: 700 }); txt(ctx, 'Sam keeps it', 0, 104, 38, C.green, { weight: 700, alpha: fade(t, wt('u4', 'keeps') - 0.1) }); }); }
    if (t > c) { G.rrect(ctx, sp, y, (x1 - sp) * io(t, c, 0.6), h, 10, { fill: C.red, seed: 1942 }); scaled(ctx, (sp + x1) / 2 + 80, y + h + 90, pop(t, c + 0.2), () => { txt(ctx, '$24,250', 0, 0, 90, C.red); txt(ctx, 'interest', 0, 60, 42, C.ink, { weight: 700 }); txt(ctx, 'the bank’s price for the loan', 0, 110, 38, C.mute, { weight: 700, alpha: fade(t, wt('u4', 'price') - 0.1) }); }); }
  }
  function paint(ctx, x, y, k) { scaled(ctx, x, y, k, () => { G.rrect(ctx, -50, -60, 100, 120, 10, { fill: '#C9CED3', seed: 1950 }); G.rrect(ctx, -50, -20, 100, 40, 4, { fill: C.blue, seed: 1951 }); }); }
  function radiator(ctx, x, y, k) { scaled(ctx, x, y, k, () => { for (let i = 0; i < 5; i++) G.rrect(ctx, -70 + i * 30, -60, 22, 120, 10, { fill: '#E9E2D4', seed: 1952 + i }); }); }
  function win(ctx, x, y, k) { scaled(ctx, x, y, k, () => { G.rrect(ctx, -60, -70, 120, 140, 6, { fill: C.blue, stroke: C.ink, lw: 8, seed: 1958 }); G.line(ctx, [[0, -70], [0, 70]], { color: C.ink, lw: 6, seed: 1959 }); G.line(ctx, [[-60, 0], [60, 0]], { color: C.ink, lw: 6, seed: 1960 }); }); }
  function sU5(ctx, t) { // the room needs care: 1% a year = $4,000 in ten years
    bg(ctx);
    house(ctx, 640, 860, 1.25, 380, 260, 1);
    const items = [[paint, 'paint', wt('u5', 'care') - 0.2], [radiator, 'heating', wt('u5', 'rule') - 0.1], [win, 'window', wt('u5', 'percent') - 0.1]];
    items.forEach(([fn, n, t0], i) => { if (t < t0) return; const u = io(t, t0, 0.6), x = lerp(1500, 890, u), y = lerp(300 + i * 160, 640, u); fn(ctx, x, y, 0.9 * (1 - 0.7 * fade(t, t0 + 0.5, 0.2))); if (u < 1) txt(ctx, n, x, y + 110, 36, C.ink, { weight: 800 }); });
    scaled(ctx, 1450, 300, pop(t, wt('u5', 'one') - 0.1), () => txt(ctx, '1% a year', 0, 0, 76, C.gold));
    const v = 4000 * ease.outCubic(clamp((t - wt('u5', 'four') + 0.1) / 0.6));
    scaled(ctx, 1450, 560, pop(t, wt('u5', 'four') - 0.1), () => { txt(ctx, money(v), 0, 0, 120, C.red); txt(ctx, 'in 10 years', 0, 70, 46, C.ink, { weight: 800 }); });
    cornerBill(ctx, t);
  }
  function rack(ctx, x, y, k) { scaled(ctx, x, y, k, () => { G.line(ctx, [[-120, 0], [0, -200], [120, 0]], { color: C.mute, lw: 8, seed: 1970 }); for (let i = 0; i < 4; i++) G.line(ctx, [[-90 + i * 10, -60 - i * 35], [90 - i * 10, -60 - i * 35]], { color: C.mute, lw: 6, seed: 1971 + i }); G.rrect(ctx, -60, -150, 50, 80, 6, { fill: C.blue, seed: 1976 }); G.rrect(ctx, 10, -130, 44, 60, 6, { fill: PINK, seed: 1977 }); }); }
  function suitcase(ctx, x, y, k) { scaled(ctx, x, y, k, () => { G.rrect(ctx, -80, -150, 160, 150, 14, { fill: BRICK, seed: 1980 }); G.rrect(ctx, -30, -180, 60, 34, 10, { stroke: C.ink, lw: 7, seed: 1981 }); }); }
  function sU6(ctx, t) { // ten years: $28,250 stamp, room with a drying rack and a suitcase
    bg(ctx);
    const sh = 22 * hit(t, ev.stamp3, 6);
    ctx.save(); ctx.translate(U.noise1(t * 40, 1) * sh, U.noise1(t * 40, 2) * sh);
    txt(ctx, '$24,250 interest + $4,000 care', 760, 200, 56, C.mute, { alpha: fade(t, line.u6.t) });
    const k = t < ev.stamp3 ? 0 : lerp(2.6, 1, ease.outCubic(clamp((t - ev.stamp3) / 0.16)));
    scaled(ctx, 900, 470, k, () => { ctx.rotate(-0.07); G.rrect(ctx, -520, -160, 1040, 320, 30, { stroke: C.red, lw: 16, seed: 13 }); txt(ctx, 'TRAP #3  THE HOUSE THAT’S TOO BIG', 0, -64, 44, C.red); txt(ctx, '$28,250', 0, 110, 180, C.red); });
    ctx.restore();
    // the room: what it holds
    const rr = wt('u6', 'room') - 0.2;
    scaled(ctx, 1600, 1000, 1.1 * pop(t, rr), () => { G.rrect(ctx, -280, -260, 560, 300, 14, { fill: '#F2E3C6', seed: 1985 }); G.rrect(ctx, -280, 30, 560, 20, 4, { fill: '#8C6A4A', seed: 1986 }); rack(ctx, -90, 30, 0.95); suitcase(ctx, 160, 30, 0.9); });
    act(ctx, t, [{ t: 0, pose: 'think', expr: 'deadpan' }, { t: ev.stamp3, pose: 'shock', expr: 'realization', anim: 'stagger', sweat: 1, dur: 0.18 }, { t: ev.stamp3 + 1.1, pose: 'facepalm', expr: 'disappointed', dur: 0.5 }], { x: 260, s: 0.72 });
    const f = hit(t, ev.stamp3, 12); if (f > 0.02) { ctx.fillStyle = `rgba(255,246,233,${0.5 * f})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }
  function sU6b(ctx, t) { // honest note: may sell for more; but tax + insurance every year; counted neither
    bg(ctx);
    const card = (x, sign, a, b, col, t0) => scaled(ctx, x, 470, pop(t, t0), () => { G.rrect(ctx, -380, -170, 760, 340, 26, { fill: C.card, seed: 1990 + x }); outline(ctx, -380, -170, 760, 340, 26, col, 6, 1990 + x); txt(ctx, sign, 0, -40, 120, col); txt(ctx, a, 0, 70, 46, C.ink, { weight: 800 }); txt(ctx, b, 0, 124, 40, C.mute, { weight: 700 }); });
    card(540, '+', 'May sell for more one day', '(makes the cost smaller)', C.green, wt('u6b', 'sell') - 0.2);
    card(1380, '−', 'Tax + insurance every year', '(makes the cost bigger)', C.red, wt('u6b', 'tax') - 0.2);
    scaled(ctx, W / 2, 860, pop(t, wt('u6b', 'counted') - 0.1), () => txt(ctx, 'We counted neither.', 0, 0, 76, C.gold));
    scaled(ctx, W / 2, 140, pop(t, line.u6b.t + 0.1), () => txt(ctx, 'To be fair:', 0, 0, 60, C.mute));
    cornerBill(ctx, t);
  }
  function sU7(ctx, t) { // the question that sold it: nobody asked "do you want to pay $40,000 more?"
    bg(ctx);
    Ch.person(ctx, { x: 760, y: 960, pose: 'stand', s: 0.9, style: BANKER, eyes: 'normal', mouth: 'smile', look: 0.4 });
    G.rrect(ctx, 380, 760, 760, 40, 8, { fill: '#6B4A2E', seed: 2000 }); G.rrect(ctx, 420, 800, 30, 200, 6, { fill: '#6B4A2E', seed: 2001 }); G.rrect(ctx, 1070, 800, 30, 200, 6, { fill: '#6B4A2E', seed: 2002 });
    act(ctx, t, [{ t: 0, pose: 'think', expr: 'deadpan' }], { x: 1500, s: 0.85 });
    const q = wt('u7', 'do') - 0.1, x = io(t, wt('u7', 'more') + 0.3, 0.35);
    scaled(ctx, 820, 180, pop(t, q) * (1 + 0.03 * Math.sin(t * 3)), () => { G.rrect(ctx, -520, -90, 1040, 180, 30, { fill: C.paper, seed: 2003 }); txt(ctx, 'Pay $40,000 more?', 0, 30, 84, '#C23B30'); if (x > 0) { G.line(ctx, [[-480, -60], [-480 + 960 * x, 60]], { color: C.paperInk, lw: 14, seed: 2004 }); } });
    scaled(ctx, 820, 340, pop(t, wt('u7', 'nobody') - 0.1), () => txt(ctx, 'Nobody asked this.', 0, 0, 60, C.ink));
    cornerBill(ctx, t);
  }
  function sU8(ctx, t) { // they said: it is only $250 more a month. Can you manage that?
    bg(ctx);
    Ch.person(ctx, { x: 760, y: 960, pose: 'stand', s: 0.9, style: BANKER, eyes: 'happy', mouth: 'grin', look: 0.4, gesture: t > wt('u8', 'manage') - 0.2 ? 'thumbsUp' : 'shrug' });
    G.rrect(ctx, 380, 760, 760, 40, 8, { fill: '#6B4A2E', seed: 2000 }); G.rrect(ctx, 420, 800, 30, 200, 6, { fill: '#6B4A2E', seed: 2001 }); G.rrect(ctx, 1070, 800, 30, 200, 6, { fill: '#6B4A2E', seed: 2002 });
    act(ctx, t, [{ t: 0, pose: 'think', expr: 'deadpan' }, { t: wt('u8', 'manage'), pose: 'thumbs', expr: 'confident', anim: 'nod' }], { x: 1440, s: 0.85 });
    scaled(ctx, 900, 190, pop(t, wt('u8', 'only') - 0.1) * (1 + 0.05 * Math.sin(t * 4)), () => { G.rrect(ctx, -330, -80, 660, 160, 80, { fill: C.green, seed: 2010 }); txt(ctx, 'only $250 / month', 0, 22, 62, C.paperInk); });
    scaled(ctx, 900, 350, pop(t, wt('u8', 'can') - 0.1), () => txt(ctx, 'Can you manage that?', 0, 0, 60, C.ink));
    // the red thread to the locked door #1
    const th = io(t, line.u8.end - 0.6, 0.7);
    if (th > 0) { const pts = []; for (let s = 0; s <= 20 * th; s++) { const u = s / 20; pts.push([lerp(1230, 1720, u), lerp(190, 640, u) - Math.sin(Math.PI * u) * 160]); } if (pts.length > 1) G.line(ctx, pts, { color: C.red, lw: 6, seed: 2011 }); }
    scaled(ctx, 1720, 720, pop(t, line.u8.end - 0.7), () => { G.rrect(ctx, -60, -110, 120, 220, 6, { fill: C.red, seed: 2012 }); G.rrect(ctx, -40, -50, 80, 64, 8, { fill: C.paper, seed: 2013 }); txt(ctx, '#1', 0, -150, 40, C.red); });
    cornerBill(ctx, t);
  }
  function sU9(ctx, t) { // one purchase left; loses value every day; why buy it new? (door #2, headlights)
    bg(ctx);
    const z = io(t, seg.u9[0], 1.2) + 0.06 * clamp((t - seg.u9[0]) / 6);
    const thru = ease.inCubic(clamp((t - line.u9.end - 0.05) / (seg.v0[0] - line.u9.end - 0.05)));
    const k = lerp(1.25, 1.9, z) * (1 + 5 * thru), cx = lerp(lerp(DX(7) + 200, DX(7) + 60, z), DX(7) - 10, thru), cy = lerp(555, 640, thru);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-cx, -cy);
    const op = 0.3 * io(t, wt('u9', 'loses') - 0.2, 0.8) + 0.7 * thru;
    doorsRow(ctx, t, { each: (i) => ({ locked: i === 8, open: i === 7 ? op : i < 7 ? 1 : 0, glow: i === 7 ? '#2A3A4A' : null, tag: i === 6 ? { k: 1, text: '$28,250' } : i === 7 ? { k: pop(t, wt('u9', 'new') - 0.2), text: '#2  $ ?' } : null }) });
    if (op > 0.05) for (const dx of [-30, 30]) { const g = ctx.createRadialGradient(DX(7) + dx, DFLOOR - 120, 2, DX(7) + dx, DFLOOR - 120, 90); g.addColorStop(0, `rgba(255,250,220,${0.9 * op / 0.3})`); g.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = g; ctx.fillRect(DX(7) + dx - 90, DFLOOR - 210, 180, 180); }
    ctx.restore();
    { ctx.save(); const gr = ctx.createLinearGradient(0, 880, 0, 960); gr.addColorStop(0, 'rgba(8,28,22,0)'); gr.addColorStop(1, 'rgba(8,28,22,0.92)'); ctx.fillStyle = gr; ctx.fillRect(0, 880, W, 80); ctx.fillStyle = 'rgba(8,28,22,0.92)'; ctx.fillRect(0, 960, W, H - 960); ctx.restore(); }
    scaled(ctx, W / 2, 1010, pop(t, wt('u9', 'loses') - 0.1) * (1 - fade(t, wt('u9', 'why') - 0.3, 0.2)), () => txt(ctx, 'Loses value every day.', 0, 0, 68, C.gold));
    scaled(ctx, W / 2, 1010, pop(t, wt('u9', 'why') - 0.1) * (1 - thru), () => txt(ctx, 'So why does everyone say: buy it new?', 0, 0, 66, C.gold));
    const wash = clamp((thru - 0.55) / 0.45); if (wash > 0) { ctx.fillStyle = `rgba(30,50,80,${wash})`; ctx.fillRect(0, 0, W, H); }
    cornerBill(ctx, t);
  }


  // ================= TRAP #2 =================
  const STEEL = '#7FA7C9';
  const DEALER = { skin: '#C68642', hair: '#111111', hairStyle: 'short', outfit: 'suit', robe: '#5B2A3A', shirt: '#FFFFFF', bottoms: 'pants', shorts: '#3A2A30' };
  function chapter2(ctx, t) {
    const a = ev.chapter2, k = 1.45 * pop(t, a, 0.3), out = 1 - fade(t, a + 4, 0.3);
    if (out <= 0) return;
    ctx.save(); ctx.globalAlpha = out;
    scaled(ctx, 400, 175, k, () => { G.rrect(ctx, -260, -90, 520, 180, 22, { fill: STEEL, seed: 5 }); txt(ctx, 'TRAP #2', 0, -8, 72, C.paperInk); txt(ctx, 'The new car on a loan', 0, 52, 36, C.paperInk, { weight: 800 }); });
    ctx.restore();
  }
  function car(ctx, x, y, k, col = '#D64545', bow = 0, old = 0) {
    scaled(ctx, x, y, k, () => {
      G.rrect(ctx, -110, -170, 220, 80, 30, { fill: col, seed: 2100 });
      G.rrect(ctx, -90, -158, 80, 56, 10, { fill: '#BFE3F2', seed: 2101 }); G.rrect(ctx, 10, -158, 80, 56, 10, { fill: '#BFE3F2', seed: 2102 });
      G.rrect(ctx, -200, -110, 400, 90, 26, { fill: col, seed: 2103 });
      G.rrect(ctx, 160, -90, 36, 22, 8, { fill: '#FFF3B0', seed: 2104 });
      for (const dx of [-120, 120]) { G.ellipse(ctx, dx, -20, 42, 42, { fill: '#222', seed: 2105 + dx }); G.ellipse(ctx, dx, -20, 18, 18, { fill: '#999', seed: 2106 + dx }); }
      if (old > 0) { ctx.save(); ctx.globalAlpha = old; G.line(ctx, [[-60, -80], [-30, -60]], { color: '#00000055', lw: 4, seed: 2107 }); ctx.restore(); }
      if (bow > 0) scaled(ctx, 40, -170, bow, () => { G.poly(ctx, [[0, 0], [-70, -40], [-70, 40]], { fill: C.gold, seed: 2108 }); G.poly(ctx, [[0, 0], [70, -40], [70, 40]], { fill: C.gold, seed: 2109 }); G.ellipse(ctx, 0, 0, 18, 18, { fill: '#C99410', seed: 2110 }); });
    });
  }
  function sV0(ctx, t) { // why buy it new? nobody looks at the price, they look at $693 a month
    bg(ctx);
    const pm = wt('v0', 'six') - 0.1, pr = wt('v0', 'car') - 0.1;
    const zp = 1 + 0.07 * io(t, pm, 12); ctx.save(); ctx.translate(900, 600); ctx.scale(zp, zp); ctx.translate(-900, -600);
    car(ctx, 820, 860, 1.5 * pop(t, seg.v0[0] + 0.3), '#D64545', 1);
    scaled(ctx, 1100, 400, pop(t, line.v0.t + 0.05) * (1 - fade(t, pm - 0.3, 0.2)), () => txt(ctx, 'Why buy it new?', 0, 0, 80, C.gold));
    scaled(ctx, 520, 470, 1.5 * pop(t, wt('v0', 'price') - 0.1), () => { ctx.rotate(-0.1); G.rrect(ctx, -90, -32, 180, 64, 10, { fill: C.paper, seed: 2120 }); txt(ctx, '$35,000', 0, 14, 38, C.paperInk); });
    scaled(ctx, 900, 250, pop(t, pm) * (1 + 0.03 * Math.sin(t * 3)), () => { G.rrect(ctx, -370, -95, 740, 190, 30, { fill: C.gold, seed: 2121 }); txt(ctx, '$693 / month', 0, 30, 92, C.paperInk); });
    txt(ctx, '5 years · 7% · bank loan', 900, 410, 44, C.ink, { weight: 800, alpha: fade(t, pr + 0.4) });
    act(ctx, t, [{ t: 0, pose: 'present', expr: 'confident' }, { t: wt('v0', 'feels') - 0.1, pose: 'thumbs', expr: 'proud', anim: 'nod' }], { x: 1560, s: 0.95 });
    scaled(ctx, 1240, 520, pop(t, wt('v0', 'takes') - 0.1), () => { G.rrect(ctx, -190, -50, 380, 100, 14, { fill: C.paper, seed: 2122 }); txt(ctx, 'takes home $4,500', 0, 12, 34, '#17604A'); });
    ctx.restore();
    const out = 1 - clamp((t - seg.v0[0]) / 0.45); if (out > 0) { ctx.fillStyle = `rgba(30,50,80,${out})`; ctx.fillRect(0, 0, W, H); }
    chapter2(ctx, t);
    cornerBill(ctx, t);
  }
  function sV12(ctx, t) { // after 5 years worth about 40%; Sam's car loses $21,000
    bg(ctx);
    const a = wt('v1', 'after') - 0.1, f = wt('v1', 'forty') - 0.1, l = wt('v2', 'twenty-one') - 0.1;
    const yr = clamp((t - a) / (f - a + 0.4)) * 5;
    car(ctx, 620, 860, 1.4, '#D64545', 0, yr / 5);
    for (let i = 1; i <= 5; i++) scaled(ctx, 220 + i * 160, 300, pop(t, a + (i - 1) * (f - a + 0.4) / 5), () => { G.rrect(ctx, -60, -34, 120, 68, 10, { fill: i <= yr ? C.card : C.wall2, seed: 2130 + i }); outline(ctx, -60, -34, 120, 68, 10, STEEL, 4, 2130 + i); txt(ctx, 'YEAR ' + i, 0, 12, 28, C.ink, { weight: 800 }); });
    // value bar
    const bx = 1460, base = 880, H0 = 560, v = lerp(1, 0.4, ease.inOutQuad(clamp(yr / 5)));
    G.rrect(ctx, bx - 120, base - H0, 240, H0, 14, { stroke: C.mute, lw: 4, seed: 2140 });
    G.rrect(ctx, bx - 110, base - H0 * v + 10, 220, H0 * v - 20, 10, { fill: STEEL, seed: 2141 });
    txt(ctx, money(35000 * v), bx, base - H0 * v - 24, 64, C.ink);
    txt(ctx, 'CAR VALUE', bx, base + 54, 40, C.ink, { weight: 800 });
    if (t > f) scaled(ctx, bx + 230, base - H0 * 0.4 + 30, pop(t, f), () => txt(ctx, '40%', 0, 0, 60, C.gold));
    // banknotes fly off
    if (t > a + 0.3) for (let i = 0; i < 12; i++) { const u = ((t - a) * 0.5 + i / 12) % 1; if (t - a < u * 2) continue; ctx.save(); ctx.translate(560 + (i * 37) % 160 + u * 300, 700 - u * 500); ctx.rotate(u * 4 + i); ctx.globalAlpha = 1 - u; G.rrect(ctx, -34, -18, 68, 36, 5, { fill: '#7BC47F', seed: 2150 + i }); txt(ctx, '$', 0, 10, 26, '#2E6B33'); ctx.restore(); }
    scaled(ctx, 620, 470, pop(t, l), () => txt(ctx, '−$21,000', 0, 0, 110, C.red));
    txt(ctx, 'Source: Carfax estimate (≈ 60% lost in 5 years)', 240, 1040, 34, C.mute, { weight: 700, align: 'left', alpha: fade(t, f) });
    cornerBill(ctx, t);
  }
  function sV3(ctx, t) { // + bank's price for the loan: $6,600 -> $27,600 per car
    bg(ctx);
    const rows = [['$21,000', 'lost value', line.v3.t - 0.2, C.ink], ['+ $6,600', 'interest', wt('v3', 'six') - 0.1, C.ink], ['= $27,600', 'per car', line.v3.end - 0.2, C.red]];
    rows.forEach(([a, b, t0, col], i) => { const y = 300 + i * 190; scaled(ctx, 900, y, pop(t, t0), () => txt(ctx, a, 0, 0, 110, col, { align: 'right' })); txt(ctx, b, 960, y - 14, 52, C.mute, { align: 'left', weight: 700, alpha: fade(t, t0 + 0.2) }); });
    if (t > rows[2][2] - 0.15) G.line(ctx, [[420, 590], [420 + 520 * io(t, rows[2][2] - 0.15, 0.3), 590]], { color: C.ink, lw: 7, seed: 2160 });
    car(ctx, 1560, 900, 0.8, '#D64545');
    cornerBill(ctx, t);
  }
  function phoneIcon(ctx, x, y, k, ring) { scaled(ctx, x, y, k, () => { ctx.rotate(0.15 * Math.sin(ring * 40)); G.rrect(ctx, -50, -90, 100, 180, 16, { fill: '#2A2F3A', seed: 2170 }); G.rrect(ctx, -40, -74, 80, 140, 8, { fill: C.blue, seed: 2171 }); }); }
  function sV4(ctx, t) { // year five: loan ends; dealer calls: trade it in for a brand-new one. Same loan again.
    bg(ctx);
    const r = wt('v4', 'dealer') - 0.2, tr = wt('v4', 'trade') - 0.1, sa = wt('v4', 'same') - 0.1;
    scaled(ctx, 640, 170, pop(t, line.v4.t), () => txt(ctx, 'Year 5: loan paid off', 0, 0, 64, C.green));
    const ring = t > r && t < r + 1.4 ? t - r : 0;
    phoneIcon(ctx, 300, 560, pop(t, r - 0.1), ring);
    if (ring > 0) for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.6 - i * 0.18; ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(300, 560, 120 + i * 30 + 10 * Math.sin(t * 20), -0.6, 0.6); ctx.stroke(); ctx.restore(); }
    Ch.person(ctx, { x: 760, y: 960, pose: 'stand', s: 0.85, style: DEALER, eyes: 'happy', mouth: 'grin', look: 0.5, gesture: t > tr ? 'point' : 'wave' });
    car(ctx, 1280, 900, 1.0, '#D64545', 0, 1);
    if (t > tr) { const sw = io(t, tr, 0.6); car(ctx, lerp(1900, 1280, sw), 900 - 260, 1.0, '#3A7BD5', sw); scaled(ctx, 1280, 360, pop(t, tr + 0.3), () => txt(ctx, 'TRADE IN → BRAND-NEW', 0, 0, 52, C.gold)); }
    scaled(ctx, 1240, 930, pop(t, sa), () => { G.rrect(ctx, -400, -60, 800, 120, 60, { fill: C.gold, seed: 2180 }); txt(ctx, 'Same loan again: $693 / month', 0, 16, 44, C.paperInk); });
    cornerBill(ctx, t);
  }
  function sV5(ctx, t) { // two cars, ten years: $55,000 gone
    bg(ctx);
    const a = line.v5.t;
    car(ctx, 560, 820, 1.2 * pop(t, a), '#D64545'); car(ctx, 1300, 820, 1.2 * pop(t, a + 0.3), '#3A7BD5');
    txt(ctx, 'years 1–5', 560, 900, 44, C.mute, { weight: 800, alpha: fade(t, a + 0.2) }); txt(ctx, 'years 6–10', 1300, 900, 44, C.mute, { weight: 800, alpha: fade(t, a + 0.5) });
    scaled(ctx, 560, 470, pop(t, a + 0.5), () => txt(ctx, '$27,600', 0, 0, 70, C.red)); scaled(ctx, 1300, 470, pop(t, a + 0.8), () => txt(ctx, '$27,600', 0, 0, 70, C.red));
    scaled(ctx, 860, 300, pop(t, wt('v5', 'fifty') - 0.1), () => txt(ctx, '= $55,000 gone', 0, 0, 96, C.red));
    txt(ctx, 'Example numbers. Not financial advice.', 930, 1030, 32, C.mute, { weight: 700, alpha: fade(t, wt('v5', 'lost')) });
    cornerBill(ctx, t);
  }
  function sV6(ctx, t) { // chalk: same model, 3 years old: $22,000 + same loan $4,100 - sold for $5,000 = $21,000
    bg(ctx, 0);
    scaled(ctx, 700, 130, pop(t, line.v6.t + 0.1), () => txt(ctx, 'The other choice: same car, 3 years old', 0, 0, 58, C.gold));
    const rows = [['$22,000', 'to buy it', wt('v6', 'twenty-two') - 0.1, C.ink], ['+ $4,100', 'same bank, same loan', wt('v6', 'same', 1) - 0.1, C.ink], ['− $5,000', 'sold after 10 years', wt('v6', 'sell') - 0.1, C.green], ['= $21,000', 'total cost', wt('v6', 'twenty-one') - 0.1, C.gold]];
    rows.forEach(([a, b, t0, col], i) => { const y = 290 + i * 160; scaled(ctx, 760, y, pop(t, t0), () => txt(ctx, a, 0, 0, 96, col, { align: 'right' })); txt(ctx, b, 820, y - 12, 46, C.mute, { align: 'left', weight: 700, alpha: fade(t, t0 + 0.2) }); });
    if (t > rows[3][2] - 0.15) G.line(ctx, [[330, 690], [330 + 460 * io(t, rows[3][2] - 0.15, 0.3), 690]], { color: C.ink, lw: 7, seed: 2190 });
    const y0 = wt('v6', 'yes') - 0.1;
    scaled(ctx, 560, 930, pop(t, y0), () => txt(ctx, '+ more repairs', 0, 0, 60, C.red));
    scaled(ctx, 1260, 930, pop(t, wt('v6', 'insure') - 0.4), () => txt(ctx, '− cheaper insurance', 0, 0, 60, C.green));
    car(ctx, 1560, 700, 1.1 * pop(t, wt('v6', 'same') - 0.1), '#D64545', 0, 0.6);
  }
  function sV7(ctx, t) { // the difference: $34,000 stamp; the counter just passed $100,000
    bg(ctx);
    const sh = 22 * hit(t, ev.stamp2, 6);
    const c = wt('v7', 'counter') - 0.2, m = io(t, c, 0.8);
    ctx.save(); ctx.translate(U.noise1(t * 40, 1) * sh, U.noise1(t * 40, 2) * sh);
    ctx.globalAlpha = 1 - m;
    txt(ctx, '$55,000 − $21,000', 760, 200, 64, C.mute, { alpha: fade(t, line.v7.t) * (1 - m) });
    const k = t < ev.stamp2 ? 0 : lerp(2.6, 1, ease.outCubic(clamp((t - ev.stamp2) / 0.16)));
    scaled(ctx, 900, 480, k, () => { ctx.rotate(-0.07); G.rrect(ctx, -520, -160, 1040, 320, 30, { stroke: C.red, lw: 16, seed: 13 }); txt(ctx, 'TRAP #2  THE NEW CAR', 0, -64, 50, C.red); txt(ctx, '$34,000', 0, 110, 180, C.red); });
    ctx.globalAlpha = 1;
    act(ctx, t, [{ t: 0, pose: 'think', expr: 'deadpan' }, { t: ev.stamp2, pose: 'shock', expr: 'realization', anim: 'stagger', sweat: 1, dur: 0.18 }, { t: ev.stamp2 + 1.1, pose: 'facepalm', expr: 'disappointed', dur: 0.5 }, { t: c + 0.6, pose: 'sad', expr: 'disappointed', droop: 0.6, dur: 0.5 }], { x: 260, s: 0.75 });
    ctx.restore();
    const f = hit(t, ev.stamp2, 12); if (f > 0.02) { ctx.fillStyle = `rgba(255,246,233,${0.5 * f})`; ctx.fillRect(0, 0, W, H); }
    const tree = (x, t0) => scaled(ctx, x, 760, pop(t, t0) * (1 - m), () => { ctx.rotate(0.12 * Math.sin(t * 3 + x)); G.line(ctx, [[0, -150], [0, -100]], { color: C.ink, lw: 4, seed: 2200 + x }); G.poly(ctx, [[0, -100], [-55, -20], [-25, -20], [-70, 60], [70, 60], [25, -20], [55, -20]], { fill: C.green, seed: 2201 + x }); G.rrect(ctx, -10, 60, 20, 30, 4, { fill: C.green, seed: 2202 + x }); });
    tree(1500, wt('v7', 'smell') - 0.1); tree(1680, wt('v7', 'twice') - 0.1);
    bill(ctx, t, lerp(CORNER[0], 1150, m), lerp(CORNER[1], 520, m), lerp(CORNER[2], 1.7, m));
    scaled(ctx, 1150, 780, pop(t, wt('v7', 'hundred') - 0.1), () => txt(ctx, 'over $100,000', 0, 0, 90, C.red));
  }
  function sV8(ctx, t) { // eight traps, five began with the same question: trap number one -> fly into door #1
    bg(ctx);
    const z = io(t, seg.v8[0] + 0.3, 6) + 0.6 * io(t, wt('v8', 'that') - 0.2, 2.5);
    const thru = ease.inCubic(clamp((t - line.v8.end - 0.05) / (seg.w0[0] - line.v8.end - 0.05)));
    const k0 = lerp(1.0, 1.6, z), cx0 = lerp(W / 2, DX(8) - 160, Math.min(1, z)), cy0 = lerp(H / 2, 500, Math.min(1, z));
    const k = lerp(k0, 1.9, thru) * (1 + 5 * thru), cx = lerp(cx0, DX(8) - 10, thru), cy = lerp(cy0, 640, thru);
    const op = thru;
    cam(ctx, k, cx, cy, () => {
      doorsRow(ctx, t, { each: (i) => ({ locked: i === 8 && thru < 0.05, open: i < 8 ? 1 : op, glow: i === 8 ? '#7A1E1E' : null }) });
      threads(ctx, t, wt('v8', 'five') - 0.1);
    });
    { ctx.save(); ctx.globalAlpha = 1 - thru; ctx.fillStyle = 'rgba(8,28,22,0.9)'; ctx.fillRect(0, 880, W, 130); ctx.restore(); }
    scaled(ctx, W / 2, 965, pop(t, wt('v8', 'five') - 0.1) * (1 - fade(t, wt('v8', 'that') - 0.3, 0.2)), () => txt(ctx, '5 of 8 traps began with one question.', 0, 0, 62, C.gold));
    scaled(ctx, W / 2, 965, pop(t, wt('v8', 'that') - 0.1) * (1 - thru), () => txt(ctx, 'That question is trap #1.', 0, 0, 66, C.red));
    const wash = clamp((thru - 0.55) / 0.45); if (wash > 0) { ctx.fillStyle = `rgba(90,20,20,${wash})`; ctx.fillRect(0, 0, W, H); }
    bill(ctx, t, ...CORNER);
  }


  // ================= TRAP #1 + ENDING =================
  function chapter1(ctx, t) {
    const a = ev.chapter1, k = 1.45 * pop(t, a, 0.3), out = 1 - fade(t, a + 4, 0.3);
    if (out <= 0) return;
    ctx.save(); ctx.globalAlpha = out;
    scaled(ctx, 400, 175, k, () => { G.rrect(ctx, -260, -90, 520, 180, 22, { fill: C.red, seed: 5 }); txt(ctx, 'TRAP #1', 0, -8, 72, C.paperInk); txt(ctx, 'One question', 0, 52, 36, C.paperInk, { weight: 800 }); });
    ctx.restore();
  }
  const TAGS = [['#8 PHONE', '$42 / month'], ['#7 SUBSCRIPTIONS', '$30 / month'], ['#6 PAY-LATER', '4 × $25'], ['#3 HOUSE', '+$250 / month'], ['#2 CAR', '$693 / month']];
  function tagTimes() { return [wt('w0', 'phone'), wt('w0', 'subscriptions'), wt('w0', 'pay-later'), wt('w1', 'house'), wt('w1', 'car')]; }
  function hangTag(ctx, t, i, x, y, on, k = 1) {
    const sw = Math.sin(t * 1.6 + i * 1.3) * 0.05;
    G.line(ctx, [[x, 0], [x, y - 70]], { color: C.red, lw: 5, seed: 2300 + i });
    scaled(ctx, x, y, 1.2 * k, () => { ctx.rotate(sw); G.rrect(ctx, -190, -70, 380, 140, 16, { fill: on > 0 ? C.paper : '#2A3A34', seed: 2310 + i }); if (on > 0) outline(ctx, -190, -70, 380, 140, 16, C.red, 6 * on, 2310 + i); txt(ctx, TAGS[i][0], 0, -18, 30, on > 0 ? '#5A6A64' : C.mute, { weight: 800 }); txt(ctx, TAGS[i][1], 0, 42, 46, on > 0 ? '#C23B30' : C.mute); });
  }
  function sW01(ctx, t) { // trap #1: go back through the list; five tags on red threads light up
    bg(ctx);
    const T = tagTimes();
    for (let i = 0; i < 5; i++) { const x = 260 + i * 350, y = 420 + (i % 2) * 200; hangTag(ctx, t, i, x, y, fade(t, T[i] - 0.1, 0.25), pop(t, seg.w0[0] + 0.3 + i * 0.12) * (1 + 0.12 * hit(t, T[i], 5))); }
    { const cap = [['Go back through the list.', wt('w0', 'go') - 0.1], ['Phone: same monthly amount', T[0] - 0.1], ['Subscriptions: only $30 a month', T[1] - 0.1], ['Pay-later: only 4 small payments', T[2] - 0.1], ['House: only $250 more a month', T[3] - 0.1], ['Car: $693 a month', T[4] - 0.1]];
      let ci = -1; cap.forEach(([, t0], j) => { if (t >= t0) ci = j; });
      if (ci >= 0) scaled(ctx, W / 2, 965, pop(t, cap[ci][1], 0.25), () => txt(ctx, cap[ci][0], 0, 0, 66, ci ? C.gold : C.mute)); }
    const out = 1 - clamp((t - seg.w0[0]) / 0.45); if (out > 0) { ctx.fillStyle = `rgba(90,20,20,${out})`; ctx.fillRect(0, 0, W, H); }
    chapter1(ctx, t);
    cornerBill(ctx, t);
  }
  function sW2(ctx, t) { // five traps = one question: can I afford the payment?
    bg(ctx);
    const m = io(t, line.w2.t + 0.2, 1.2), q = wt('w2', 'question') - 0.1;
    for (let i = 0; i < 5; i++) { const x0 = 260 + i * 350, y0 = 420 + (i % 2) * 200; hangTag(ctx, t, i, lerp(x0, W / 2, m), lerp(y0, 520, m), 1, (1 - m) + 0.001); }
    scaled(ctx, W / 2, 330, pop(t, wt('w2', 'same') - 0.1) * (1 - fade(t, q - 0.2, 0.2)), () => txt(ctx, '5 of 8 traps = the same trap', 0, 0, 72, C.ink));
    scaled(ctx, W / 2, 560, pop(t, q, 0.45) * (1 + 0.02 * Math.sin(t * 2)), () => { G.rrect(ctx, -760, -120, 1520, 240, 40, { fill: C.red, seed: 2320 }); txt(ctx, 'Can I afford the payment?', 0, 36, 110, C.paper); });
    scaled(ctx, W / 2, 800, pop(t, q + 0.6), () => txt(ctx, 'TRAP #1', 0, 0, 64, C.red));
    cornerBill(ctx, t);
  }
  function calendarIcon(ctx, x, y, k) { scaled(ctx, x, y, k, () => { G.rrect(ctx, -120, -110, 240, 220, 18, { fill: C.paper, seed: 2330 }); G.rrect(ctx, -120, -110, 240, 60, 18, { fill: C.red, seed: 2331 }); for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) G.rrect(ctx, -100 + c * 42, -30 + r * 44, 30, 30, 5, { fill: '#D9D2C2', seed: 2332 + r * 5 + c }); }); }
  function sW3(ctx, t) { // Gourville: pennies-a-day
    bg(ctx);
    const p = wt('w3', 'pennies-a-day') - 0.1;
    scaled(ctx, 760, 200, pop(t, line.w3.t + 0.1), () => txt(ctx, 'Studied since the 1990s', 0, 0, 62, C.mute));
    scaled(ctx, 760, 420, pop(t, p), () => txt(ctx, '“Pennies-a-day”', 0, 0, 130, C.gold));
    txt(ctx, 'John Gourville, Harvard Business School, 1998', 760, 560, 52, C.ink, { weight: 800, alpha: fade(t, wt('w3', 'harvard') - 0.1) });
    { const pk = pop(t, wt('w3', 'harvard') - 0.2) * (1 - fade(t, wt('w3', 'pennies-a-day') - 0.3, 0.2)); if (pk > 0) scaled(ctx, 760, 380, pk, () => { ctx.rotate(-0.04); G.rrect(ctx, -150, -110, 300, 220, 10, { fill: C.paper, seed: 2335 }); for (let r = 0; r < 6; r++) G.rrect(ctx, -110, -76 + r * 30, r === 0 ? 160 : 220 - (r % 2) * 40, 12, 4, { fill: r === 0 ? '#C23B30' : '#C9C1B0', seed: 2336 + r }); }); }
    calendarIcon(ctx, 1560, 520, pop(t, p + 0.2));
    for (let i = 0; i < 6; i++) { const t0 = p + 0.5 + i * 0.15; if (t > t0) coin(ctx, 1450 + (i % 3) * 120, 760 + Math.floor(i / 3) * 100, 44 * pop(t, t0), 2340 + i); }
    scaled(ctx, W / 2, 960, pop(t, wt('w3', 'same') - 0.1), () => txt(ctx, 'Small pieces feel smaller.', 0, 0, 64, C.ink));
    cornerBill(ctx, t);
  }
  function cup(ctx, x, y, k) { scaled(ctx, x, y, k, () => { G.poly(ctx, [[-50, -60], [50, -60], [38, 60], [-38, 60]], { fill: C.paper, seed: 2350 }); G.rrect(ctx, -54, -72, 108, 20, 8, { fill: '#6B4A2E', seed: 2351 }); G.rrect(ctx, -50, -10, 100, 30, 4, { fill: '#B5835A', seed: 2352 }); }); }
  function sW4(ctx, t) { // cut $35,000 into pieces -> compare to a coffee: about $19 a day
    bg(ctx);
    const c = wt('w4', 'cut') + 0.2, sp = io(t, c + 0.5, 0.8), cf = wt('w4', 'coffee') - 0.2;
    const pieces = ['$3', '5,', '00', '0'];
    if (sp <= 0) scaled(ctx, W / 2, 420, pop(t, seg.w4[0] + 0.1), () => txt(ctx, '$35,000', 0, 0, 200, C.ink));
    else for (let i = 0; i < 12; i++) { const r = Math.floor(i / 6), cI = i % 6; scaled(ctx, lerp(W / 2, 460 + cI * 200, sp), lerp(420, 340 + r * 170 + 10 * Math.sin(i * 2.1), sp), lerp(1.4, 1, sp), () => { ctx.rotate(0.05 * Math.sin(i * 1.7) * sp); G.rrect(ctx, -80, -60, 160, 120, 14, { fill: C.card, seed: 2360 + i }); outline(ctx, -80, -60, 160, 120, 14, C.gold, 4, 2360 + i); txt(ctx, '$19', 0, 20, 60, C.gold); }); void pieces; }
    // knife from trap #6
    const kd = io(t, c - 0.3, 0.45), ky = lerp(-200, 330, kd) - 160 * io(t, c + 0.4, 0.4);
    if (t > c - 0.3 && t < c + 1.4) { G.rrect(ctx, W / 2 - 22, ky - 330, 44, 150, 12, { fill: '#5A3A22', seed: 1040 }); G.poly(ctx, [[W / 2 - 40, ky - 180], [W / 2 + 40, ky - 180], [W / 2 + 40, ky + 60], [W / 2 - 40, ky - 20]], { fill: '#D9E2E6', seed: 1041 }); }
    scaled(ctx, W / 2, 760, pop(t, wt('w4', 'big') - 0.1) * (1 - fade(t, cf - 0.3, 0.2)), () => txt(ctx, '$35,000 over 5 years ≈ $19 a day', 0, 0, 64, C.ink));
    if (t > cf) { cup(ctx, 760, 820, 1.5 * pop(t, cf)); scaled(ctx, 1160, 820, pop(t, cf + 0.2), () => { txt(ctx, '≈ $19 a day', 0, -10, 96, C.gold); txt(ctx, 'feels like a few coffees', 0, 60, 44, C.ink, { weight: 800 }); }); }
    cornerBill(ctx, t);
  }
  function sW5(ctx, t) { // sellers: the big number in small print, the small number in big print
    bg(ctx);
    scaled(ctx, 820, 560, pop(t, line.w5.t + 0.1), () => {
      ctx.rotate(-0.03);
      G.rrect(ctx, -420, -400, 840, 800, 20, { fill: C.paper, seed: 2370 });
      G.rrect(ctx, -420, -400, 840, 120, 20, { fill: C.red, seed: 2371 }); txt(ctx, 'NEW CAR SALE!', 0, -320, 64, C.paper);
      car(ctx, 0, -20, 0.95, '#3A7BD5', 1);
      txt(ctx, '$693', 0, 170, 180, '#C23B30'); txt(ctx, '/ month', 230, 190, 50, '#C23B30', { align: 'left' });
      txt(ctx, '60 payments. Total you pay: $41,580. 7% APR. Terms apply.', 0, 330, 20, '#7A847F', { weight: 600 });
    });
    const mg = io(t, wt('w5', 'big') - 0.2, 0.8), mx = lerp(1500, 820, mg), my = lerp(700, 890, mg);
    if (t > wt('w5', 'big') - 0.3) { G.ellipse(ctx, mx, my, 120, 120, { fill: 'rgba(255,255,255,0.85)', seed: 2372 }); ctx.save(); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(mx, my, 120, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); G.line(ctx, [[mx + 85, my + 85], [mx + 190, my + 190]], { color: C.ink, lw: 22, seed: 2373 }); if (mg > 0.9) txt(ctx, '$41,580', mx, my + 18, 56, '#C23B30'); }
    scaled(ctx, 1560, 520, pop(t, wt('w5', 'sellers') - 0.1), () => txt(ctx, 'Sellers know.', 0, 0, 76, C.gold));
    cornerBill(ctx, t);
  }
  function sW6(ctx, t) { // five traps: $72,350, more than two thirds of the bill
    bg(ctx);
    const x0 = 220, x1 = 1700, y = 460, h = 180, sp = x0 + (x1 - x0) * (72350 / 104700), g = io(t, line.w6.t, 0.6);
    G.rrect(ctx, x0, y, (x1 - x0) * g, h, 16, { fill: '#2A3A34', seed: 2380 });
    txt(ctx, 'THE WHOLE BILL  $104,700', W / 2, 400, 52, C.ink, { weight: 800, alpha: fade(t, line.w6.t) });
    const r = io(t, wt('w6', 'seventy-two') - 0.2, 0.8);
    if (r > 0) { G.rrect(ctx, x0, y, (sp - x0) * r, h, 16, { fill: C.red, seed: 2381 }); scaled(ctx, (x0 + sp) / 2, y + h / 2 + 30, pop(t, wt('w6', 'seventy-two')), () => txt(ctx, '$72,350', 0, 0, 100, C.paper)); }
    scaled(ctx, (x0 + sp) / 2, y + h + 80, pop(t, wt('w6', 'seventy-two') + 0.4), () => txt(ctx, '5 traps · one question', 0, 0, 48, C.red));
    scaled(ctx, (sp + x1) / 2, y + h + 80, pop(t, wt('w6', 'two') - 0.1), () => txt(ctx, 'the other 4', 0, 0, 40, C.mute, { weight: 800 }));
    scaled(ctx, W / 2, 920, pop(t, wt('w6', 'two') - 0.1), () => txt(ctx, 'More than 2/3 of the bill', 0, 0, 76, C.gold));
    cornerBill(ctx, t);
  }
  function calc(ctx, x, y, k) { scaled(ctx, x, y, k, () => { G.rrect(ctx, -110, -170, 220, 340, 24, { fill: '#2A2F3A', seed: 2390 }); G.rrect(ctx, -86, -146, 172, 70, 10, { fill: '#BFE3C8', seed: 2391 }); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) G.rrect(ctx, -80 + c * 58, -54 + r * 56, 44, 42, 8, { fill: r === 3 && c === 2 ? C.gold : '#4A5060', seed: 2392 + r * 3 + c }); }); }
  function sW7(ctx, t) { // the fix: multiply. $693 x 12 x 5 = $41,580. Would I pay that today?
    bg(ctx);
    act(ctx, t, [{ t: 0, pose: 'present', expr: 'confident' }, { t: wt('w7', 'multiply') - 0.1, pose: 'think', expr: 'deadpan' }, { t: wt('w7', 'would') - 0.1, pose: 'akimbo', expr: 'sly', anim: 'nod' }], { x: 300, s: 0.9 });
    calc(ctx, 640, 640, pop(t, wt('w7', 'multiply') - 0.2));
    scaled(ctx, 820, 170, pop(t, line.w7.t + 0.1), () => txt(ctx, 'The fix: multiply.', 0, 0, 72, C.gold));
    const rows = [['$693', wt('w7', 'multiply')], ['× 12', wt('w7', 'twelve') - 0.1], ['× 5 years', wt('w7', 'years') - 0.1], ['= $41,580', wt('w7', 'years') + 0.6]];
    rows.forEach(([s, t0], i) => scaled(ctx, 1260, 330 + i * 120, pop(t, t0), () => txt(ctx, s, 0, 0, i === 3 ? 110 : 84, i === 3 ? C.red : C.ink, { align: 'right' })));
    scaled(ctx, 1150, 920, pop(t, wt('w7', 'would') - 0.1), () => { G.rrect(ctx, -560, -70, 1120, 140, 70, { fill: C.card, seed: 2400 }); outline(ctx, -560, -70, 1120, 140, 70, C.gold, 5, 2400); txt(ctx, 'Would I pay $41,580 today, for this?', 0, 18, 54, C.gold); });
    cornerBill(ctx, t);
  }
  function sZ0(ctx, t) { // $104,700 = about two years of Sam's pay
    bg(ctx);
    const m = io(t, seg.z0[0], 0.8);
    bill(ctx, t, lerp(CORNER[0], W / 2, m), lerp(CORNER[1], 400, m), lerp(CORNER[2], 2.0, m));
    const a = wt('z0', 'about') - 0.1;
    for (let i = 0; i < 23; i++) { const k = pop(t, a + i * 0.04, 0.2); const x = 380 + (i % 12) * 100, y = 720 + Math.floor(i / 12) * 100; scaled(ctx, x, y, k, () => { G.rrect(ctx, -38, -38, 76, 76, 10, { fill: C.red, seed: 2410 + i }); G.rrect(ctx, -38, -38, 76, 22, 8, { fill: '#C23B30', seed: 2440 + i }); }); }
    scaled(ctx, W / 2, 990, pop(t, a + 1), () => txt(ctx, '≈ 2 years of Sam’s pay', 0, 0, 70, C.ink));
  }
  function sZ1(ctx, t) { // gone: phones, a spare room, the smell of a new car
    bg(ctx);
    scaled(ctx, W / 2, 230, pop(t, line.z1.t), () => txt(ctx, 'Gone.', 0, 0, 140, C.red));
    const it = [[wt('z1', 'phones'), (x, y, k) => { scaled(ctx, x, y, k, () => { G.rrect(ctx, -60, -110, 120, 220, 18, { fill: '#2A2F3A', seed: 2450 }); G.rrect(ctx, -48, -92, 96, 170, 8, { fill: C.blue, seed: 2451 }); }); }, '$2,500'], [wt('z1', 'spare'), (x, y, k) => house(ctx, x, y + 120, 0.75 * k, 260, 160, 1), '$28,250'], [wt('z1', 'smell'), (x, y, k) => car(ctx, x, y + 100, 0.9 * k, '#D64545', 1), '$34,000']];
    it.forEach(([t0, fn, s], i) => { const x = 420 + i * 540, k = pop(t, t0 - 0.1); fn(x, 600, k); scaled(ctx, x, 860, pop(t, t0 + 0.2), () => txt(ctx, s, 0, 0, 64, C.red)); });
    scaled(ctx, W / 2, 990, pop(t, wt('z1', 'smell') + 0.8), () => txt(ctx, '+ 5 more traps  =  $104,700', 0, 0, 58, C.gold));
  }
  function sZ2(ctx, t) { // Sam did nothing stupid; none of it looked like a mistake
    bg(ctx);
    const z = io(t, seg.z2[0], 7);
    cam(ctx, lerp(1.05, 1.15, z), W / 2, H / 2 - 40, () => doorsRow(ctx, t, { each: (i) => ({ locked: false, open: 0 }) }));
    act(ctx, t, [{ t: 0, pose: 'sad', expr: 'deadpan', droop: 0.3 }, { t: wt('z2', 'point') - 0.1, pose: 'think', expr: 'realization' }], { x: W / 2, s: 0.85 });
    { ctx.save(); ctx.fillStyle = 'rgba(8,28,22,0.9)'; ctx.fillRect(0, 960, W, H - 960); ctx.restore(); }
    scaled(ctx, W / 2, 1020, pop(t, line.z2.t) * (1 - fade(t, wt('z2', 'none') - 0.3, 0.2)), () => txt(ctx, 'Sam did nothing stupid.', 0, 0, 66, C.gold));
    scaled(ctx, W / 2, 1020, pop(t, wt('z2', 'none') - 0.1), () => txt(ctx, 'None of it looked like a mistake.', 0, 0, 66, C.gold));
    bill(ctx, t, ...CORNER);
  }
  function sZ3(ctx, t) { // pick the biggest one still ahead; multiply before you sign
    bg(ctx);
    act(ctx, t, [{ t: 0, pose: 'present', expr: 'confident' }, { t: wt('z3', 'multiply') - 0.1, pose: 'thumbs', expr: 'proud', anim: 'nod' }], { x: 1640, s: 0.95 });
    calc(ctx, 1330, 640, pop(t, wt('z3', 'multiply') - 0.2) * 0.9);
    scaled(ctx, 620, 300, pop(t, line.z3.t), () => txt(ctx, 'Not all nine.', 0, 0, 80, C.mute));
    scaled(ctx, 620, 460, pop(t, wt('z3', 'pick') - 0.1), () => txt(ctx, 'Pick the biggest one', 0, 0, 80, C.ink));
    scaled(ctx, 620, 560, pop(t, wt('z3', 'ahead') - 0.1), () => txt(ctx, 'still ahead of you.', 0, 0, 80, C.ink));
    scaled(ctx, 620, 760, pop(t, wt('z3', 'multiply') - 0.1), () => txt(ctx, 'Multiply before you sign.', 0, 0, 80, C.gold));
    bill(ctx, t, ...CORNER);
  }
  const NAMES = ['Reward card', 'New phone', 'Subscriptions', 'Pay in 4', 'Savings only', 'The raise', 'Big house', 'New car', 'The payment'];
  function sZ4(ctx, t) { // which trap is yours? comments. Then end screen.
    bg(ctx);
    const endT = line.z4.end + 1.2, e = io(t, endT, 0.6);
    ctx.save(); ctx.globalAlpha = 1 - e;
    scaled(ctx, W / 2, 150, pop(t, line.z4.t), () => txt(ctx, 'Which trap is yours?', 0, 0, 80, C.gold));
    for (let i = 0; i < 9; i++) { const n = 9 - i, x = 160 + i * 200, b = (n === 7 && t > wt('z4', 'seven') - 0.1) || (n === 1 && t > wt('z4', 'one') - 0.1) ? Math.abs(Math.sin((t - line.z4.t) * 6)) * 30 : 0; scaled(ctx, x, 470 - b + 8 * Math.sin(t * 2.2 + i * 0.7), pop(t, line.z4.t + 0.3 + i * 0.08), () => { G.rrect(ctx, -94, -130, 188, 260, 22, { fill: C.card, seed: 2460 + i }); outline(ctx, -94, -130, 188, 260, 22, n === 1 ? C.red : C.gold, 5, 2460 + i); txt(ctx, '#' + n, 0, 0, 96, n === 1 ? C.red : C.ink); const nm = NAMES[i].length > 9 && NAMES[i].includes(' ') ? NAMES[i].split(' ') : [NAMES[i]]; nm.forEach((w, j) => txt(ctx, w, 0, 66 + j * 34 - (nm.length - 1) * 10, w.length > 10 ? 25 : 30, C.mute, { weight: 800 })); }); }
    scaled(ctx, W / 2, 760, pop(t, wt('z4', 'comments') - 0.1), () => { txt(ctx, 'Write its number in the comments', 0, 0, 64, C.ink); txt(ctx, '↓', 0, 120 + 12 * Math.sin(t * 5), 110, C.gold); });
    ctx.restore();
    // end screen (no voice): space for YouTube end-screen elements
    if (e > 0) { ctx.save(); ctx.globalAlpha = e;
      G.rrect(ctx, 200, 300, 900, 506, 24, { stroke: C.mute, lw: 5, seed: 2480 }); txt(ctx, 'WATCH NEXT', 650, 575, 60, C.mute);
      G.ellipse(ctx, 1360, 553, 170, 170, { stroke: C.mute, lw: 5, seed: 2481 }); txt(ctx, 'SUBSCRIBE', 1360, 570, 42, C.mute);
      act(ctx, t, [{ t: 0, pose: 'present', expr: 'proud' }, { t: endT + 2, pose: 'thumbs', expr: 'proud', anim: 'wave', dur: 0.5 }], { x: 1700, s: 1.0 });
      txt(ctx, 'Illustrative example. Not financial advice.', W / 2, 1010, 32, C.mute, { weight: 700 });
      ctx.restore(); }
  }

  seg.w0[1] = seg.w1[1];
  seg.v1[1] = seg.v2[1];
  seg.u1[1] = seg.u2[1];
  seg.t1[1] = seg.t2[1];
  seg.p1[1] = seg.p2[1]; seg.p1b[1] = seg.p2[1]; seg.q1[1] = seg.q3[1]; seg.q2[1] = seg.q3[1]; // the two timelines are one continuous chalk scene
  const SCENES = { h0: sH0, i0: sI0, i1: sI1, i2: sI2, i3: sI3, i4: sI4, i5: sI5, i6: sI6, n0: sN0, n1: sN1, n2: sN2, n3: sN3, n4: sN4, n5: sN5, n6: sN6, n7: sN7, n8: sN8, p0: sP0, p1: sP12, p1b: sP12, p2: sP12, p3: sP3, p4: sP4, p5: sP5, p6: sP6, q0: sQ0, q1: sQ123, q2: sQ123, q3: sQ123, q4: sQ4, q5: sQ5, q6: sQ6, q7: sQ7, q8: sQ8, r0: sR0, r1: sR1, r2: sR2, r3: sR3, r4: sR4, r5: sR5, r6: sR6, r7: sR7, r8: sR8, r9: sR9, s0: sS0, s1: sS1, s2: sS2, s3: sS3, s4: sS4, s5: sS5, s6: sS6, s7: sS7, s8: sS8, s9: sS9, s10: sS10, t0: sT0, t1: sT12, t2: sT12, t3: sT3, t4: sT4, t5: sT5, t6: sT6, t7: sT7, t8: sT8, u0: sU0, u1: sU12, u2: sU12, u3: sU3, u4: sU4, u5: sU5, u6: sU6, u6b: sU6b, u7: sU7, u8: sU8, u9: sU9, v0: sV0, v1: sV12, v2: sV12, v3: sV3, v4: sV4, v5: sV5, v6: sV6, v7: sV7, v8: sV8, w0: sW01, w1: sW01, w2: sW2, w3: sW3, w4: sW4, w5: sW5, w6: sW6, w7: sW7, z0: sZ0, z1: sZ1, z2: sZ2, z3: sZ3, z4: sZ4 };
  const CHALKY = { n4: 1, n5: 1, p1: 1, p1b: 1, p2: 1, q6: 1, r5: 1, s3: 1, u4: 1, v6: 1 };
  const sceneAt = (t) => S.order.find((id) => t < seg[id][1]) || 'z4';

  Studio.film({
    duration: S.DURATION,
    draw(ctx, t) {
      const id = sceneAt(t);
      const want = CHALKY[id] ? 'chalk' : 'flat';
      if (G.styleName !== want) G.setStyle(want);
      C = CHALKY[id] ? CHALK : FLAT;
      const zz = 1 + 0.035 * clamp((t - seg[id][0]) / Math.max(1, seg[id][1] - seg[id][0]));
      ctx.save(); ctx.translate(W / 2, H * 0.55); ctx.scale(zz, zz); ctx.translate(-W / 2, -H * 0.55);
      SCENES[id](ctx, t);
      ctx.restore();
      // a quick dip at each cut keeps the picture moving
      const a = t - seg[id][0];
      if (id !== 'h0' && id !== 'p0' && id !== 'q0' && id !== 'r0' && id !== 's0' && id !== 't0' && id !== 't2' && id !== 'u0' && id !== 'u2' && id !== 'v0' && id !== 'v2' && id !== 'w0' && id !== 'w1' && a < 0.18) { ctx.fillStyle = `rgba(10,33,27,${0.55 * (1 - a / 0.18)})`; ctx.fillRect(0, 0, W, H); }
    },
    post: (t) => (CHALKY[sceneAt(t)] ? { paper: 0.4, vignette: 0.3, grain: 0.05 } : { paper: 0, vignette: 0.28, grain: 0.03 }),
    fadeOut: 0,
  });
})();
