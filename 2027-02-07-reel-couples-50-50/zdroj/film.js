// Draws frame t. Pure function of t; every time comes from score.js.
(function () {
  const { U, G, Ch, P, SCORE: S, Studio } = globalThis;
  const { ev, bills, bumps, PAY_O, PAY_T } = S;
  const { clamp, lerp, ease, pulse, hash, springKick } = U;
  const { ell, rr, poly } = P;
  const TAU = Math.PI * 2, W = G.W, H = G.H, LOOP = S.DURATION;
  const MID = 508, OWL = 164, TAN = 888, OT = 334, TT = 682; // columns: board, characters, towers
  const TOP = 1128, BASE = 1212, FEET = 1282, CS = 0.72, PX = 0.112, RX = 64;
  const INK = '#241338', GOLD = '#FFD349', RED = '#FF3B5C', GREEN = '#0B8A62';
  const FONT = (z) => `800 ${z}px Inter`;
  const eur = (v) => '€' + Math.abs(Math.round(v)).toLocaleString('en-US');
  const txt = (c, s, x, y, z, f, al = 'center') => { c.font = FONT(z); c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillStyle = f; c.fillText(s, x, y); };
  const popIn = (t, t0, d = 0.32) => (t < t0 ? 0 : ease.outBack(clamp((t - t0) / d), 2.1));
  const gone = (t, t0, d = 0.22) => 1 - ease.inCubic(clamp((t - t0) / d));
  const io = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));

  // ---------- money ----------
  const money = (t, who) => {
    const pay = who === 'o' ? PAY_O : PAY_T; let v = pay;
    for (const b of bills) if (!b.income) v -= b[who] * ease.outCubic(clamp((t - b.hit) / 0.45));
    v = lerp(v, pay, ease.inOutCubic(clamp((t - ev.back) / 0.7)));
    v -= bills[3][who] * ease.outCubic(clamp((t - bills[3].hit) / 0.45));
    return lerp(v, pay, ease.inOutCubic(clamp((t - ev.reset) / 0.65)));
  };

  // ---------- the kitchen (static, cached) ----------
  function kitchen(c) {
    let g = c.createLinearGradient(0, 0, 0, TOP); g.addColorStop(0, '#2C1A55'); g.addColorStop(0.45, '#4A2670'); g.addColorStop(1, '#8E3F78'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.035)'; for (let x = 30; x < W; x += 120) c.fillRect(x, 0, 54, TOP);
    // tiles behind the table
    for (let r = 0; r < 4; r++) for (let k = -1; k < 10; k++) rr(c, k * 124 + (r % 2 ? 62 : 0) + 4, 880 + r * 64, 116, 56, 8, `rgba(255,170,150,${0.09 + hash(r, k) * 0.07})`);
    // window with a night town
    rr(c, 22, 516, 292, 332, 26, '#C9685F'); rr(c, 38, 532, 260, 300, 16, '#1B1A5C'); c.save(); c.beginPath(); c.roundRect(38, 532, 260, 300, 16); c.clip();
    ell(c, 232, 598, 34, 34, '#FFE9B8'); ell(c, 246, 590, 30, 30, '#1B1A5C');
    for (let i = 0; i < 16; i++) ell(c, 44 + hash(i, 1) * 250, 540 + hash(i, 2) * 150, 2.4, 2.4, 'rgba(255,255,255,.75)');
    for (let i = 0; i < 6; i++) { const x = 30 + i * 48, h = 60 + hash(i, 5) * 90; c.fillStyle = i % 2 ? '#38308A' : '#2B2674'; c.fillRect(x, 832 - h, 46, h); for (let k = 0; k < 6; k++) if (hash(i, k, 7) > 0.45) { c.fillStyle = '#FFC75A'; c.fillRect(x + 8 + (k % 2) * 18, 842 - h + Math.floor(k / 2) * 24, 9, 12); } }
    c.restore(); c.fillStyle = '#C9685F'; c.fillRect(162, 532, 12, 300); c.fillRect(38, 676, 260, 12); rr(c, 8, 842, 320, 22, 10, '#E58A6E');
    // shelf: plant, mugs, jar
    rr(c, 740, 770, 320, 20, 8, '#E58A6E'); rr(c, 740, 786, 320, 8, 4, '#B4545F');
    poly(c, '#FF9A6B', 'M968 706 L1042 706 L1032 770 L978 770 Z'); for (const [a, l] of [[-0.9, 74], [-0.35, 96], [0.2, 100], [0.8, 74]]) { c.save(); c.translate(1005, 708); c.rotate(a); ell(c, 0, -l / 2, 17, l / 2, l > 90 ? '#2FBF8F' : '#1E9C7E'); c.restore(); }
    for (const [x, f] of [[776, '#56C8E8'], [852, '#FF6F7D']]) { c.strokeStyle = f; c.lineWidth = 9; c.beginPath(); c.arc(x + 48, 742, 13, -1.4, 1.4); c.stroke(); rr(c, x, 716, 50, 54, 9, f); rr(c, x + 8, 716, 9, 54, 4, 'rgba(255,255,255,.3)'); }
    // lamp and its light
    g = c.createRadialGradient(MID, 260, 20, MID, 900, 900); g.addColorStop(0, 'rgba(255,205,120,.36)'); g.addColorStop(0.6, 'rgba(255,170,110,.13)'); g.addColorStop(1, 'rgba(255,170,110,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(MID - 120, 222); c.lineTo(MID + 120, 222); c.lineTo(W + 190, TOP); c.lineTo(-190, TOP); c.closePath(); c.fill();
    c.fillStyle = '#1C1038'; c.fillRect(MID - 4, 0, 8, 120); ell(c, MID, 222, 118, 20, '#FFE9A8'); poly(c, '#FF7D5C', `M${MID - 126} 222 Q${MID - 112} 112 ${MID} 108 Q${MID + 112} 112 ${MID + 126} 222 Z`); poly(c, '#E0574F', `M${MID + 20} 108 Q${MID + 112} 112 ${MID + 126} 222 L${MID + 58} 222 Q${MID + 66} 140 ${MID + 20} 108 Z`);
  }
  function table(c) {
    c.fillStyle = '#1F1240'; c.fillRect(0, 1560, W, H - 1560);
    // cloth
    c.save(); c.beginPath(); c.moveTo(0, 1210); c.lineTo(W, 1210); c.lineTo(W, 1700); for (let i = 0; i < 9; i++) c.quadraticCurveTo(W - i * 120 - 60, 1762, W - (i + 1) * 120, 1700); c.closePath(); c.clip();
    c.fillStyle = '#FFE3C9'; c.fillRect(0, 1200, W, 600); c.fillStyle = 'rgba(240,86,96,.45)'; for (let x = 0; x < W; x += 120) c.fillRect(x, 1200, 60, 600); for (let y = 1310; y < 1800; y += 120) c.fillRect(0, y, W, 60);
    const g = c.createLinearGradient(0, 1290, 0, 1760); g.addColorStop(0, 'rgba(70,20,90,.12)'); g.addColorStop(1, 'rgba(50,14,90,.62)'); c.fillStyle = g; c.fillRect(0, 1200, W, 600); c.restore();
    // top
    let q = c.createLinearGradient(0, TOP, 0, 1300); q.addColorStop(0, '#F0A56C'); q.addColorStop(1, '#FFC98C'); rr(c, -40, TOP, W + 80, 172, 26, q); c.fillStyle = 'rgba(200,100,70,.22)'; for (const [x, y, w] of [[60, 1160, 200], [700, 1150, 260], [330, 1268, 330], [800, 1262, 220], [20, 1240, 120]]) { rr(c, x, y, w, 5, 3, 'rgba(190,96,66,.28)'); }
    rr(c, -40, 1284, W + 80, 30, 12, '#C9685A');
    // chopping board
    rr(c, MID - 112, 1172, 224, 92, 20, 'rgba(120,50,60,.35)'); rr(c, MID - 112, 1162, 224, 92, 20, '#B8693F'); rr(c, MID - 112, 1156, 224, 86, 20, '#DE9558'); ell(c, MID + 92, 1199, 7, 7, '#9A5333');
  }

  // ---------- towers ----------
  function tower(c, x, h, t, seed, k) {
    ell(c, x + 6, BASE + 8, RX * 1.2, 20, 'rgba(110,40,60,.35)'); if (h < 2) return;
    const TH = 11.2, n = Math.ceil(h / TH - 1e-6);
    for (let i = 0; i < n; i++) { const fr = Math.min(1, h / TH - i), j = (hash(seed, i) - 0.5) * 7 + Math.sin(t * 30 + i * 0.6) * k * i * 0.35; P.coin(c, x + j, BASE - TH * i - TH * fr, RX, TH * fr); }
  }
  const pill = (c, s, x, y, z, bg, fg, k = 1, rot = 0) => { if (k <= 0.01) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.font = FONT(z); const w = c.measureText(s).width + z * 1.1, h = z * 1.62; rr(c, -w / 2, -h / 2 + 5, w, h, h / 2, 'rgba(20,8,60,.35)'); rr(c, -w / 2, -h / 2, w, h, h / 2, bg); txt(c, s, 0, z * 0.36, z, fg); c.restore(); };
  function counter(c, v, x, y, tag, kick, bg, k) {
    if (k <= 0.01) return; c.save(); c.translate(x, y); k *= 1 + kick * 0.14; c.scale(k, k); const s = eur(v), w = 236;
    if (tag > 0.01) { c.save(); c.globalAlpha = tag; rr(c, -56, -82, 112, 60, 18, '#7B5CFF'); txt(c, 'PAY', 0, -46, 34, '#fff'); c.restore(); }
    rr(c, -w / 2, -34, w, 80, 26, 'rgba(20,8,60,.35)'); rr(c, -w / 2, -40, w, 80, 26, bg); txt(c, s, 0, 20, 58, bg === '#FFFFFF' ? INK : '#fff'); c.restore();
  }
  function burst(c, t, t0, x, y, n, spread, up, seed, life = 0.8, r = 14) {
    const q = (t - t0) / life; if (q <= 0 || q >= 1) return;
    for (let i = 0; i < n; i++) { const a = (hash(seed, i) - 0.5) * 2, v = 0.45 + hash(seed, i, 1) * 0.75; c.globalAlpha = clamp((1 - q) * 3); P.spin(c, x + a * spread * q * v * 1.4, y - up * v * q * 2.2 + 900 * q * q * life * 0.62, r * (0.7 + hash(seed, i, 2) * 0.5), t * 14 + i * 2); } c.globalAlpha = 1;
  }

  // ---------- characters, on their own layer so the lamp can light them ----------
  function lit(c, key, x, y, fn, light, dir) {
    const w = 640, h = 660, k = G.scale, off = G.scratch(key, Math.ceil(w * k), Math.ceil(h * k)), q = off.getContext('2d');
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, off.width, off.height); q.setTransform(k, 0, 0, k, (w / 2) * k, (h - 60) * k); fn(q);
    q.setTransform(k, 0, 0, k, (w / 2) * k, (h - 60) * k); q.globalCompositeOperation = 'source-atop';
    const g = q.createLinearGradient(dir * 190, -480, -dir * 150, 0); g.addColorStop(0, light); g.addColorStop(0.42, 'rgba(255,255,255,0)'); g.addColorStop(0.6, 'rgba(60,20,120,0)'); g.addColorStop(1, 'rgba(60,20,120,.40)'); q.fillStyle = g; q.fillRect(-w / 2, -h + 60, w, h); q.globalCompositeOperation = 'source-over';
    c.drawImage(off, x - w / 2, y - h + 60, w, h);
  }
  const lastHit = (t) => bills.filter((b) => b.hit <= t).pop();
  const wag = (t, n) => Math.sin(TAU * (t / LOOP) * n); // loops cleanly
  function owl(c, t) {
    let expr = 'happy', wL = 0.12, wR = 0.12, look = 0.7, lookY = 0.2, rot = wag(t, 9) * 0.02, hr = wag(t, 18) * 0.035, sy = 1 + wag(t, 36) * 0.006, ruffle = 0;
    for (const b of bills) { // looks up at the bill, claps at the clean cut
      if (t >= b.in && t < b.t) lookY = -0.5;
      if (!b.income && t >= b.t && t < b.t + 0.9) { const k = Math.exp(-(t - b.t) * 3.4); wL = wR = 0.12 + k * 0.7; lookY = 0.4; expr = 'laugh'; sy += springKick(t, b.t, 3.4, 6) * 0.05; }
    }
    if (t >= ev.ask - 0.1 && t < ev.askEnd + 0.1) { expr = 'happy'; look = 1; lookY = 0; const k = io(t, ev.ask - 0.1, ev.ask + 0.2) * (1 - io(t, ev.askEnd, ev.askEnd + 0.1)); wR = 0.12 + k * (0.62 + Math.sin(t * 13) * 0.08); hr = -0.05; }
    if (t >= ev.point1) { expr = t > 8.6 ? 'gasp' : 'smug'; look = t > 8.6 ? 1 : 0.2; lookY = t > 8.6 ? 0.35 : 0; }
    if (t >= ev.back) { expr = 'happy'; look = 0.6; lookY = -0.3; }
    if (t >= bills[3].t) { expr = 'gasp'; look = 0.9; lookY = 0.5; ruffle = 0.3 * pulse(t, bills[3].t, 3); }
    if (t >= bills[3].hit) { expr = 'shock'; ruffle = 1; wL = wR = 0.12 + 0.5 * pulse(t, bills[3].hit, 3); sy += springKick(t, bills[3].hit, 3.4, 6) * 0.07; }
    if (t >= 12.9) { expr = 'sad'; ruffle = 0.3; look = 0.8; lookY = 0.3; hr = 0.05; }
    if (t >= ev.bubble) { expr = Math.sin(t * 22) > -0.1 && t < 15.4 ? 'gasp' : 'sad'; look = 1; lookY = 0; const k = io(t, ev.bubble, ev.bubble + 0.25); wL = 0.12 + 0.35 * k; wR = 0.12 + k * (0.42 + Math.sin(t * 9) * 0.1); hr = Math.sin(t * 9) * 0.04; }
    if (t >= ev.signs - 0.1) { const k = io(t, ev.signs - 0.1, ev.signs + 0.2) * (1 - io(t, ev.reset, ev.reset + 0.35)); expr = 'smug'; look = 1; lookY = 0; wR = 0.12 + 0.88 * k; wL = 0.12; ruffle = 0; hr = -0.03; const b = bumps.filter((q) => q <= t).pop(); if (b) rot = 0.06 * pulse(t, b, 5); }
    if (t >= ev.reset + 0.2) { expr = 'happy'; look = 0.7; lookY = -0.5 * io(t, 19.4, 19.7); hr = wag(t, 18) * 0.035; }
    const blink = (t % 2.9) > 2.78 && !['gasp', 'shock'].includes(expr) ? 1 : 0;
    lit(c, 'owl', OWL, FEET, (q) => Ch.owl(q, { x: 0, y: 0, s: CS, expr, wingL: wL, wingR: wR, look, lookY, rot, ruffle, headRot: hr, sy, sx: 2 - sy, blink }), 'rgba(255,205,140,.42)', 1);
  }
  function tanuki(c, t) {
    let o = { expr: 'confident', pose: 'neutral', look: -0.9 }, sy = 1 + wag(t, 36) * 0.006, tail = wag(t, 27) * 0.25, rot = 0;
    const h = lastHit(t); if (h && t < ev.point1 + 3) sy += springKick(t, h.hit, 3.6, 6) * 0.06;
    if (t >= bills[0].hit) { const k = ease.outCubic(clamp((t - bills[0].hit) / 0.2)) * (1 - io(t, 2, 2.4)); o = { expr: 'realization', look: -1, lookY: 0.35, pose: { from: 'neutral', to: 'tense', t: k } }; if (t > 2.1) o = { expr: 'deadpan', look: -1.1, pose: 'neutral' }; }
    if (t >= bills[1].hit) o = { expr: 'realization', look: -1, lookY: 0.5, eyes: 'worried', brows: 'worried', mouth: 'grit', pose: { from: 'neutral', to: 'tense', t: ease.outCubic(clamp((t - bills[1].hit) / 0.2)) }, sweat: 1 };
    if (t >= bills[2].hit) o = { expr: 'disappointed', look: -1, lookY: 0.4, sweat: 1, pose: { from: 'tense', to: 'slump', t: io(t, bills[2].hit, bills[2].hit + 0.35) } };
    if (t >= ev.ask + 0.35) o = { expr: 'deadpan', look: -1.1, pose: 'slump', sweat: 1 };
    if (t >= ev.point1) { o = { expr: 'disappointed', eyes: 'worried', brows: 'worried', look: -0.8, lookY: 0.6, pose: 'slump', headRot: wag(t, 18) * 0.02 }; }
    if (t >= ev.back) o = { expr: 'realization', look: -0.9, lookY: -0.2, pose: { from: 'slump', to: 'neutral', t: io(t, ev.back, ev.back + 0.4) } };
    if (t >= bills[3].hit) { const k = ease.outCubic(clamp((t - bills[3].hit) / 0.25)) * (1 - io(t, 13.3, 13.7)); o = { expr: 'proud', pose: { from: 'neutral', to: 'up', t: k } }; }
    if (t >= ev.bubble) o = { expr: 'sly', eyes: 'sly', mouth: 'smirk', look: t < 15 ? 1.2 : -1, lookY: t < 15 ? -0.7 : 0, pose: { from: 'neutral', to: 'crossed', t: io(t, ev.bubble, ev.bubble + 0.35) }, headRot: Math.sin(t * 6) * 0.03 };
    if (t >= ev.signs - 0.1) { const k = io(t, ev.signs - 0.1, ev.signs + 0.2) * (1 - io(t, ev.reset, ev.reset + 0.35)), UPP = { handL: [-206, -520], gripL: 'fist', handR: [116, -232], gripR: 'fist', rotR: -0.5, shL: 10 }; o = { expr: 'confident', look: -1, pose: { from: t < ev.reset ? 'crossed' : 'neutral', to: UPP, t: k } }; const b = bumps.filter((q) => q <= t).pop(); if (b) rot = -0.05 * pulse(t, b, 5); if (t > ev.reset + 0.2) o.look = -0.9; }
    const blink = ((t + 1.3) % 3.1) > 2.98 ? 1 : 0;
    lit(c, 'tan', TAN, FEET, (q) => Ch.tanukiNovy(q, Object.assign({ x: 0, y: 0, s: CS, sy, sx: 2 - sy, tail, rot, blink, shadow: false }, o)), 'rgba(255,205,140,.36)', -1);
  }

  // ---------- bill and cleaver ----------
  const house = (c) => { poly(c, '#FF7D5C', 'M-50 -4 L0 -46 L50 -4 Z'); rr(c, -36, -6, 72, 48, 5, '#FFC98C'); rr(c, -10, 10, 22, 32, 4, '#7B5CFF'); rr(c, 18, 4, 13, 13, 3, '#56C8E8'); rr(c, -30, 4, 13, 13, 3, '#56C8E8'); };
  const BW = 212, BH = 222;
  function paper(c, x0, x1) { // bill body between x0..x1, zigzag bottom
    let d = `M${x0} ${-BH} L${x1} ${-BH} L${x1} -14`; const n = Math.max(2, Math.round((x1 - x0) / 27)), s = (x1 - x0) / n; for (let i = 0; i < n; i++) d += ` L${x1 - i * s - s / 2} 0 L${x1 - (i + 1) * s} -14`; poly(c, '#FFF8EE', d + ' Z'); c.fillStyle = RED; c.fillRect(x0, -BH, x1 - x0, 16);
  }
  function bill(c, b, t) {
    const a = t - b.t, Y = 1208; if (t < b.in && !(b === bills[0] && t > LOOP - 0.7)) return; if (a > 0.72) { if (!(b === bills[0] && t > LOOP - 0.7)) return; }
    const cut = b.income ? BW / 6 : 0; // where the blade lands
    if (a < 0 || a > 5) { // falling, then resting on the board. The first bill starts its fall at the end of the loop
      const f = clamp(((a > 5 ? t - LOOP : t) - b.in) / 0.42), y = lerp(330, Y, f < 0.72 ? Math.pow(f / 0.72, 2) : 1) - (f > 0.72 ? Math.sin(Math.PI * (f - 0.72) / 0.28) * 26 : 0);
      if (y < 345 && b !== bills[0]) return;
      const vis = clamp((y - 470) / 90); if (vis <= 0) return; c.save(); c.globalAlpha = vis; c.translate(MID, y); c.rotate((1 - f) * 0.22); face(c, b, b.income ? 1.0 : 1); c.restore(); return;
    }
    // two pieces: jump apart, show their amounts, fly to the towers
    for (const s of [-1, 1]) {
      const sep = ease.outBack(clamp(a / 0.16), 1.6), fl = ease.inCubic(clamp((a - 0.46) / 0.24)), v = s < 0 ? b.o : b.k, w = s < 0 ? BW / 2 + cut : BW / 2 - cut;
      const x = lerp(MID + cut + s * (4 + 30 * sep), s < 0 ? OT : TT, fl), top = BASE - money(b.hit - 0.01, s < 0 ? 'o' : 'k') * PX, y = lerp(Y - 26 * Math.sin(Math.PI * clamp(a / 0.2)), top + 60, fl) - Math.sin(Math.PI * fl) * 130, k = lerp(1, 0.55, fl);
      c.save(); c.translate(x + s * w / 2 * (1 - fl), y); c.rotate(s * (0.07 * sep + fl * 0.5)); c.scale(k, k); paper(c, -w / 2, w / 2); const z = Math.min(46, w / 2.75); if (b.income) pill(c, eur(v), 0, -96, 42, RED, '#fff', 1 + pulse(t, b.t, 6) * 0.2); else txt(c, eur(v), 0, -84, z, '#E0254A'); c.restore();
    }
  }
  function face(c, b) {
    c.save(); c.translate(5, 8); poly(c, 'rgba(60,20,60,.3)', `M${-BW / 2} ${-BH} L${BW / 2} ${-BH} L${BW / 2} -8 L${-BW / 2} -8 Z`); c.restore();
    paper(c, -BW / 2, BW / 2); c.save(); c.translate(0, -148); c.scale(0.86, 0.86); (b.icon === 'house' ? house : P.icons[b.icon])(c); c.restore();
    txt(c, b.name, 0, -76, b.name.length > 9 ? 27 : 36, INK); txt(c, eur(b.total), 0, -28, 48, '#E0254A');
    c.strokeStyle = '#C9B8D8'; c.lineWidth = 4; c.setLineDash([11, 9]); const x = b.income ? BW / 6 : 0; c.beginPath(); c.moveTo(x, -BH + 18); c.lineTo(x, -198); c.moveTo(x, -12); c.lineTo(x, -18); c.stroke(); c.setLineDash([]);
  }
  function cleaver(c, t) {
    let y = 850, r = -0.42, x = MID + 8, show = 1, mood = 0;
    for (const b of bills) {
      const a = t - b.t, cx = b.income ? BW / 6 : 0;
      if (a > -0.7 && a < 0.6) { x = MID + 8 + cx; if (a < -0.1) { const k = io(a, -0.35, -0.1); y = 850 - 50 * k; r = -0.42 - 0.2 * k; } else if (a < 0) { const k = (a + 0.1) / 0.1; y = lerp(800, 1196, k * k); r = lerp(-0.62, 0, k); } else { const k = io(a, 0.1, 0.36); y = lerp(1196, 850, k) + Math.sin(a * 60) * 5 * Math.exp(-a * 14); r = lerp(0, -0.42, k); mood = 1 - k; } }
    }
    if (t > ev.ask - 0.4 && t < 10.6) show = t < 8 ? 1 - io(t, ev.ask - 0.4, ev.ask) : ease.outBack(clamp((t - 10.2) / 0.35), 1.4);
    if (t > 11.6 && t < 19.8) show = t < 14 ? 1 - io(t, 11.6, 11.9) : io(t, 19.4, 19.75);
    if (show < 0.01) return; if (show < 1) { y -= (1 - show) * 260; c.globalAlpha = clamp(show * 1.6); }
    y += wag(t, 27) * 5 * (mood ? 0 : 1);
    c.save(); c.translate(x + clamp((1000 - y) / 150) * 34, y); c.scale(0.8, 0.8); c.translate(-92, 0); c.rotate(r); c.translate(92, 0);
    rr(c, 84, -142, 128, 40, 18, '#8A3B4F'); rr(c, 84, -142, 128, 16, 10, '#B4545F'); ell(c, 124, -121, 6, 6, '#FFD9B8'); ell(c, 172, -121, 6, 6, '#FFD9B8');
    rr(c, -106, -156, 206, 156, 16, '#C5CFF2'); rr(c, -106, -156, 206, 118, 16, '#E8EEFF'); c.fillStyle = '#C5CFF2'; c.fillRect(-106, -52, 206, 14); poly(c, '#fff', 'M-106 -40 L100 -40 L100 -8 Q-4 4 -106 -8 Z'); ell(c, -82, -132, 10, 10, '#6A4A92');
    for (const s of [-1, 1]) { ell(c, s * 30, -100, 17, 19, '#fff'); ell(c, s * 30, -94, 9, 10, INK); ell(c, s * 30 + 3, -98, 3, 3, '#fff'); c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 50, -130); c.lineTo(s * 16, -119); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(0, -80, 14, 0.25, Math.PI - 0.25); c.stroke(); c.restore(); c.globalAlpha = 1;
  }

  // ---------- signs ----------
  function sign(c, x, y, lines, bg, fg, k, rot) {
    if (k <= 0.01) return; c.save(); c.translate(x, y + (1 - k) * 420); c.rotate(rot); c.scale(1.02, 1.02); rr(c, -9, -40, 18, 210, 8, '#B8693F');
    rr(c, -128, -168, 256, 164, 24, 'rgba(20,8,60,.35)'); rr(c, -128, -176, 256, 164, 24, bg); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6; c.beginPath(); c.roundRect(-116, -164, 232, 140, 16); c.stroke();
    if (lines.length === 1) txt(c, lines[0], 0, -66, 78, fg); else { txt(c, lines[0], 0, -106, 50, fg); txt(c, lines[1], 0, -50, 50, fg); } c.restore();
  }
  function bubble(c, t, t0, t1, x, y, lines, z, tx) {
    const k = popIn(t, t0) * (1 - ease.inBack(clamp((t - t1) / 0.2))); if (k <= 0.01) return; c.font = FONT(z); const w = Math.max(...lines.map((l) => c.measureText(l).width)) + 72, h = lines.length * z * 1.18 + 46;
    c.save(); c.translate(tx, y + h / 2 + 34); c.scale(k, k); c.translate(-tx, -(y + h / 2 + 34)); poly(c, '#fff', `M${tx - 12} ${y + h / 2 + 46} L${tx + 18} ${y + h / 2 - 12} L${tx + 76} ${y + h / 2 - 12} Z`); rr(c, x - w / 2, y - h / 2, w, h, 42, '#fff'); lines.forEach((l, i) => txt(c, l, x, y - h / 2 + 23 + z * (0.94 + i * 1.18), z, INK)); c.restore();
  }

  function cards(c, t, t0, a, b, ba, bb) {
    if (t < t0) return; const k = lerp(1.4, 1, ease.outCubic(clamp((t - t0) / 0.2)));
    for (const [x, s, bg] of [[266, a, ba], [736, b, bb]]) { c.save(); c.translate(x, 490); c.scale(k, k); rr(c, -214, -94, 428, 236, 44, 'rgba(20,8,60,.4)'); rr(c, -214, -104, 428, 236, 44, bg); txt(c, s, 0, 22, 108, '#fff'); txt(c, 'left', 0, 98, 60, '#fff'); c.restore(); }
  }
  function draw(c, t) {
    const hit = Math.max(...bills.map((b) => pulse(t, b.t, 9))), hb = Math.max(...bills.map((b) => pulse(t, b.hit, 9)));
    c.save();
    const push = t < ev.point1 + 2.5 ? io(t, 6, 8.2) * 0.07 : 0.07 * (1 - io(t, 10, 10.5)), zoom = 1.012 + 0.01 * wag(t, 2) + push + hit * 0.014;
    c.translate(W / 2 + Math.sin(t * 71) * hit * 9, 1000 + Math.cos(t * 63) * hit * 14); c.scale(zoom, zoom); c.translate(-W / 2, -1000);
    c.drawImage(Studio.cache('kitchen', kitchen, { variants: 1 }), 0, 0, W, H);
    // steam-like dust in the lamp light
    for (let i = 0; i < 22; i++) { const u = (hash(i, 3) + (t / LOOP) * (1 + (i % 3))) % 1; c.globalAlpha = Math.sin(Math.PI * u) * 0.5; ell(c, MID + (hash(i, 1) - 0.5) * 700 + wag(t, 4 + (i % 4)) * 14, 1080 - u * 760, 3, 3, '#FFE0A0'); } c.globalAlpha = 1;
    // the trip they just bought flies round the room
    if (t > 5.15 && t < 7.4) { const u = (t - 5.15) / 2.25, x = lerp(-120, W + 160, u), y = 600 - Math.sin(u * Math.PI) * 80 + Math.sin(u * 9) * 12; c.save(); c.translate(x, y); c.rotate(-0.12 * Math.cos(u * Math.PI)); c.scale(1.5, 1.5); P.icons.plane(c); c.restore(); for (let i = 1; i < 7; i++) ell(c, x - 80 - i * 34, y + 10 + i * 3, 11 - i, 11 - i, `rgba(255,255,255,${0.5 - i * 0.07})`); }
    owl(c, t); tanuki(c, t);
    c.drawImage(Studio.cache('table', table, { variants: 1 }), 0, 0, W, H);

    const mo = money(t, 'o'), mt = money(t, 'k'), ho = mo * PX, ht = mt * PX, lh = lastHit(t), wob = lh ? pulse(t, lh.hit, 6) : 0;
    // the pay they started with, as an outline
    const gh = popIn(t, ev.half + 0.25) * gone(t, ev.bubble + 0.1);
    if (gh > 0.01) for (const [x, p, h] of [[OT, PAY_O, ho], [TT, PAY_T, ht]]) { c.save(); c.globalAlpha = clamp(gh); c.strokeStyle = '#FFE066'; c.lineWidth = 6; c.setLineDash([16, 12]); c.beginPath(); c.roundRect(x - RX, BASE - p * PX, RX * 2, p * PX - h + 6, 20); c.fillStyle = 'rgba(255,224,102,.2)'; c.fill(); c.stroke(); c.restore(); }
    tower(c, OT, ho, t, 1, wob); tower(c, TT, ht, t, 2, wob);
    // food on the table
    for (const [n, x, i] of [['pizza', 466, 0], ['popcorn', 552, 1]]) { const k = popIn(t, 3.55 + i * 0.12) * gone(t, 9.95); if (k > 0.01) { c.save(); c.translate(x, 1226); c.scale(k * 0.88, k * 0.88); P.icons[n](c); c.restore(); } }
    const cutNow = bills.some((b) => t < b.t - 0.12 || t >= b.t) && !bills.some((b) => t >= b.t - 0.12 && t < b.t);
    if (cutNow) cleaver(c, t); for (const b of bills) bill(c, b, t); if (!cutNow) cleaver(c, t);
    for (const b of bills) { const q = clamp((t - b.t) / 0.22); if (t >= b.t && q < 1) { const x = MID + (b.income ? BW / 6 : 0); c.globalAlpha = 1 - q; c.fillStyle = '#FFF6D8'; c.beginPath(); c.moveTo(x - 10 * (1 - q), 1230); c.lineTo(x, 700 - 160 * q); c.lineTo(x + 10 * (1 - q), 1230); c.fill(); c.strokeStyle = '#FFF6D8'; c.lineWidth = 20 * (1 - q); c.beginPath(); c.ellipse(x, 1204, 60 + 240 * q, 16 + 56 * q, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
      burst(c, t, b.hit, OT, BASE - money(b.hit, 'o') * PX, b.o > 500 ? 14 : 9, 170, 230, 5 + b.t, 0.8); burst(c, t, b.hit, TT, BASE - money(b.hit, 'k') * PX, b.k > 500 ? 14 : 9, 170, 230, 9 + b.t, 0.8);
      const a = t - b.hit; if (a >= 0 && a < 0.95) { const k = popIn(t, b.hit, 0.22) * gone(t, b.hit + 0.75, 0.2), y = 1330; for (const [x, v] of [[OT - 66, b.o], [TT + 66, b.k]]) pill(c, '−' + eur(v), x, y - 88, 56, RED, '#fff', k, 0); } }
    burst(c, t, ev.back + 0.15, OT, 1000, 10, 120, 260, 71, 0.8); burst(c, t, ev.back + 0.15, TT, 1100, 10, 120, 260, 72, 0.8);
    // live balances
    const cK = gone(t, ev.point1 - 0.1) + popIn(t, ev.back + 0.05) * (t < ev.bubble ? gone(t, ev.half - 0.15, 0.15) : popIn(t, ev.bubble)), cEnd = gone(t, ev.signs - 0.25) + popIn(t, ev.reset + 0.2), tag = 1 - io(t, bills[0].hit - 0.1, bills[0].hit + 0.05) + io(t, ev.back + 0.3, ev.back + 0.5) * (1 - io(t, 11.5, 11.7)) + io(t, 19.5, 19.8), low = mt < 850 && t < ev.back;
    counter(c, mo, OT + 22, BASE - lerp(ho, PAY_O * PX, clamp(gh)) - 74, clamp(tag), hb, '#FFFFFF', cK * cEnd); counter(c, mt, TT, BASE - lerp(ht, PAY_T * PX, clamp(gh)) - 74, clamp(tag), hb, low ? RED : '#FFFFFF', cK * cEnd);
    // signs
    { const k = ease.outBack(clamp((t - ev.signs) / 0.35), 1.5) * (1 - ease.inCubic(clamp((t - ev.reset) / 0.3))); if (k > 0.01) { const b = bumps.filter((q) => q <= t).pop(), p = b ? pulse(t, b, 6) : 0, nx = bumps.find((q) => q > t), an = nx ? ease.inCubic(clamp(1 - (nx - t) / 0.22)) : 0, push2 = Math.max(p, an); sign(c, 364 + push2 * 5, 946, ['50/50'], '#7B5CFF', '#fff', k, -0.09 + push2 * 0.12); sign(c, 654 - push2 * 5, 946, ['BY', 'INCOME'], '#0B8A62', '#fff', k, 0.09 - push2 * 0.12); if (p > 0.4) for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, r = 30 + (1 - p) * 130; ell(c, 512 + Math.cos(a) * r, 870 + Math.sin(a) * r, 9 * p, 9 * p, GOLD); } } }
    bubble(c, t, ev.ask, ev.askEnd, 400, 640, ['Same again', 'next month?'], 56, 236);
    bubble(c, t, ev.fine, ev.fineEnd, 690, 724, ['I’m fine.'], 60, 760);
    bubble(c, t, ev.bubble, ev.bubbleEnd, 440, 610, ['So I pay double', 'for the same flat?'], 60, 236);
    c.restore();

    // ---- words
    const hk = t > 19.3 ? ease.outCubic(clamp((t - 19.35) / 0.35)) : gone(t, 5.85); // hook
    if (hk > 0.01) { c.save(); c.globalAlpha = hk; c.translate(0, (1 - hk) * -50); txt(c, 'They split 50/50.', 505, 350, 98, '#fff'); txt(c, 'One has €500 left.', 505, 448, 90, GOLD); c.restore(); }
    if (t >= ev.point1 && t < ev.back + 0.25) { const o = gone(t, ev.back); c.save(); c.globalAlpha = o; c.translate(0, (1 - o) * -60); { const a = ease.outCubic(clamp((t - ev.point1) / 0.25)); c.save(); c.globalAlpha *= a; txt(c, 'Same bills.', 505, 348 - (1 - a) * 30, 96, '#fff'); c.restore(); }
      cards(c, t, ev.point2, '€2,500', '€500', GREEN, RED); c.restore(); }
    if (t >= ev.back + 0.1 && t < ev.half + 0.2) { const k = popIn(t, ev.back + 0.1, 0.3) * gone(t, ev.half - 0.2, 0.15); if (k > 0.01) { c.save(); c.translate(505, 390); c.scale(k, k); txt(c, 'Now split by income', 0, 0, 86, '#fff'); c.restore(); } }
    if (t >= ev.half && t < ev.bubble + 0.2) { const o = gone(t, ev.bubble - 0.1); c.save(); c.globalAlpha = o; c.translate(0, (1 - o) * -60); txt(c, 'Both keep half their pay.', 482, 344, 72, GOLD); cards(c, t, ev.half, '€2,000', '€1,000', GREEN, GREEN); c.restore(); }
    if (t >= ev.signs && t < ev.reset + 0.3) { const o = gone(t, ev.reset, 0.2), k = popIn(t, ev.signs + 0.05); c.save(); c.globalAlpha = o; c.save(); c.translate(505, 366); c.scale(k, k); txt(c, 'Which one is fair?', 0, 0, 94, '#fff'); c.restore(); pill(c, 'Tanukio · free on Google Play', 505, 470, 47, '#F2FFFA', '#0B6E50', popIn(t, ev.cta)); c.restore(); }
    { const f = pulse(t, ev.point2, 9); if (f > 0.1) { c.globalAlpha = f * 0.4; c.fillStyle = '#FFE9B8'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } if (hit > 0.3) { c.globalAlpha = (hit - 0.3) * 0.32; c.fillStyle = '#FFF6D8'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } }
  }
  G.setStyle('flat');
  Studio.film({ draw, fadeOut: 0, post: { vignette: 0.14, bloom: 0.22 } });
})();
