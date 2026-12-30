// Draws frame t. Pure function of t; every time comes from score.js.
(function () {
  const { U, G, Ch, P, SCORE: S, Studio } = globalThis;
  const { ev, found, throwsA, cheers, TOTAL } = S;
  const { clamp, lerp, ease, pulse, hash, springKick } = U;
  const { ell, rr, poly } = P;
  const TAU = Math.PI * 2, W = G.W, H = G.H, LOOP = S.DURATION;
  const SPLIT = 880, TA = 792, TB = 1480, OX = 690, BX = 430, NX = 690;
  const INK = '#241338', GOLD = '#FFD349', RED = '#E8274B', GREEN = '#0B8A62';
  const FONT = (z) => `800 ${z}px Inter`;
  const txt = (c, s, x, y, z, f, al = 'center') => { c.font = FONT(z); c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillStyle = f; c.fillText(s, x, y); };
  const popIn = (t, t0, d = 0.32) => (t < t0 ? 0 : ease.outBack(clamp((t - t0) / d), 2.1));
  const gone = (t, t0, d = 0.22) => 1 - ease.inCubic(clamp((t - t0) / d));
  const io = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));
  const wag = (t, n) => Math.sin(TAU * (t / LOOP) * n);
  const pill = (c, s, x, y, z, bg, fg, k = 1) => { if (k <= 0.01) return; c.save(); c.translate(x, y); c.scale(k, k); c.font = FONT(z); const w = c.measureText(s).width + z * 1.1, h = z * 1.62; rr(c, -w / 2, -h / 2 + 6, w, h, h / 2, 'rgba(20,8,60,.35)'); rr(c, -w / 2, -h / 2, w, h, h / 2, bg); txt(c, s, 0, z * 0.36, z, fg); c.restore(); };

  // ---------- receipts ----------
  function receipt(c, x, y, w, h, rot, fade, k = 1) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k);
    const n = 6, st = w / n; let d = `M${-w / 2} ${-h / 2} L${w / 2} ${-h / 2} L${w / 2} ${h / 2}`;
    for (let i = 0; i < n; i++) d += ` L${w / 2 - (i + 0.5) * st} ${h / 2 + 7} L${w / 2 - (i + 1) * st} ${h / 2}`;
    c.save(); c.translate(4, 6); poly(c, 'rgba(30,8,50,.22)', d + ' Z'); c.restore(); poly(c, fade > 0.6 ? '#F3ECDD' : '#FFFAF0', d + ' Z');
    c.globalAlpha *= 1 - 0.9 * fade; c.fillStyle = '#8D83A6'; c.fillRect(-w * 0.28, -h * 0.4, w * 0.56, h * 0.06);
    for (let i = 0; i < 4; i++) { const yy = -h * 0.24 + i * h * 0.12; c.fillRect(-w * 0.38, yy, w * (0.3 + (i % 3) * 0.06), h * 0.04); c.fillRect(w * 0.18, yy, w * 0.2, h * 0.04); } c.fillRect(-w * 0.38, h * 0.3, w * 0.76, h * 0.07); c.restore();
  }
  const back = (t) => ease.inOutCubic(clamp((t - ev.reset) / (ev.resetEnd - ev.reset)));
  function thrown(c, t0, front) { // front: receipts that fall in front of the desk edge
    throwsA.forEach((q, i) => {
      const t = t0 > LOOP - 0.55 && q.t < 0 ? t0 - LOOP : t0; if (t < q.t) return; const wrap = t < 0 || (q.t < 0 && t < 2);
      const lands = !(q.burst && q.y > 0.62); // some of the burst rains down past the lower panel
      if (front !== !lands) return;
      const sx = q.burst ? OX : BX, sy = q.burst ? 560 : 690, D = lands ? 0.75 : 2.1, u = clamp((t - q.t) / D), k = wrap ? 0 : back(t0);
      const ly = lands ? TA + 6 + q.y * 74 : 1960;
      let x = lerp(sx, q.x, lands ? u : Math.min(1, u * 1.6)) + (lands ? 0 : Math.sin(u * 11 + i) * 46), y = lerp(sy, ly, u * u) - Math.sin(Math.PI * Math.min(1, u * (lands ? 1 : 1.7))) * q.up;
      if (!lands && u >= 1) return; x = lerp(x, BX, k); y = lerp(y, 700, k) - Math.sin(Math.PI * k) * 160; if (k >= 1) return;
      receipt(c, x, y, 62, 104, q.rot * (0.6 + u * 0.4) + (1 - u) * 5 * (i % 2 ? 1 : -1) + (lands ? (q.rot > 0 ? 0.7 : -0.7) * u : 0), q.fade * 0.95, 1 - k * 0.3);
    });
  }

  // ---------- rooms (cached) ----------
  function rooms(c) {
    let g = c.createLinearGradient(0, 0, 0, SPLIT); g.addColorStop(0, '#2A1650'); g.addColorStop(0.55, '#5A2469'); g.addColorStop(1, '#A53E63'); c.fillStyle = g; c.fillRect(0, 0, W, SPLIT);
    c.fillStyle = 'rgba(255,255,255,.03)'; for (let x = 30; x < W; x += 120) c.fillRect(x, 0, 54, TA);
    g = c.createRadialGradient(OX, 560, 20, OX, 560, 430); g.addColorStop(0, 'rgba(255,190,110,.38)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(0, 0, W, SPLIT);
    // lower room: warm, tidy, green
    g = c.createLinearGradient(0, SPLIT, 0, TB); g.addColorStop(0, '#0F4F4C'); g.addColorStop(1, '#3FA184'); c.fillStyle = g; c.fillRect(0, SPLIT, W, H - SPLIT);
    c.fillStyle = 'rgba(255,255,255,.035)'; for (let x = 30; x < W; x += 120) c.fillRect(x, SPLIT, 54, TB - SPLIT);
    g = c.createRadialGradient(NX, 1240, 20, NX, 1240, 520); g.addColorStop(0, 'rgba(255,226,150,.42)'); g.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = g; c.fillRect(0, SPLIT, W, TB - SPLIT);
    rr(c, 930, 1180, 170, 16, 6, '#C98A5A'); poly(c, '#FF9A6B', 'M970 1112 L1046 1112 L1036 1180 L980 1180 Z'); for (const [a, l] of [[-0.9, 70], [-0.3, 92], [0.25, 96], [0.8, 70]]) { c.save(); c.translate(1008, 1114); c.rotate(a); ell(c, 0, -l / 2, 16, l / 2, l > 90 ? '#7CE0A8' : '#2FBF8F'); c.restore(); }
  }
  function deskA(c) { let g = c.createLinearGradient(0, TA, 0, SPLIT); g.addColorStop(0, '#E08A55'); g.addColorStop(1, '#C2653F'); c.fillStyle = g; c.fillRect(0, TA, W, SPLIT - TA); c.fillStyle = '#FFF3DF'; c.fillRect(0, SPLIT - 5, W, 10); }
  function deskB(c) {
    let g = c.createLinearGradient(0, TB, 0, TB + 130); g.addColorStop(0, '#F0B57C'); g.addColorStop(1, '#FFD09A'); c.fillStyle = g; c.fillRect(0, TB, W, 130);
    for (const [x, y, w] of [[60, 1510, 200], [760, 1530, 230], [330, 1580, 330]]) rr(c, x, y, w, 5, 3, 'rgba(190,110,66,.25)');
    c.fillStyle = '#B9683F'; c.fillRect(0, TB + 130, W, 26); g = c.createLinearGradient(0, TB + 156, 0, H); g.addColorStop(0, '#8A4A35'); g.addColorStop(1, '#4A2430'); c.fillStyle = g; c.fillRect(0, TB + 156, W, H);
    for (const x of [70, 560]) { rr(c, x, TB + 196, 450, 150, 16, 'rgba(255,190,140,.12)'); rr(c, x + 175, TB + 256, 100, 20, 10, '#E2A05F'); }
  }

  // ---------- box ----------
  function box(c, x, y, rot, full) { // (x, y) = bottom centre
    c.save(); c.translate(x, y); c.rotate(rot);
    if (full > 0.05) for (const [a, b, r, f] of [[-78, -128, -0.35, 0.2], [-30, -146, -0.1, 0.9], [22, -138, 0.14, 0.1], [70, -124, 0.36, 0.7]]) receipt(c, a, b + 36 * (1 - full), 66, 110, r, f);
    rr(c, -122, -118, 244, 118, 10, '#E2894A'); rr(c, -128, -124, 256, 28, 8, '#C96F35'); rr(c, -92, -78, 184, 54, 8, '#FFF3DC'); txt(c, 'RECEIPTS', 0, -39, 34, '#6A3A22'); c.restore();
  }
  function headBox(c, t) { // on the owl's head, opening down
    const fl = clamp((t - ev.flip) / (ev.boxHit - ev.flip)), k = back(t);
    let x = lerp(BX, OX, ease.inOutQuad(fl)), y = lerp(TA - 4, 470, fl) - Math.sin(Math.PI * fl) * 210, rot = Math.PI * ease.inOutQuad(fl);
    if (t >= ev.boxHit) { const up = 0.8 * ease.outBack(clamp((t - ev.peek) / 0.3), 1.6) * (1 - ease.inCubic(clamp((t - ev.drop + 0.14) / 0.14))); y = 500 - 92 * up + springKick(t, ev.boxHit, 3.6, 6) * 22 + pulse(t, ev.drop, 5) * 14; rot = Math.PI + Math.sin(t * 9) * 0.05 * (1 - up) + up * 0.12; x = OX; }
    if (t >= ev.reset) { x = lerp(OX, BX, k); y = lerp(500, TA - 4, k) - Math.sin(Math.PI * k) * 200; rot = Math.PI * (1 - k); }
    box(c, x, y, rot, t < ev.flip + 0.1 ? 1 : t > ev.reset ? k : 0);
  }

  // ---------- characters ----------
  function owl(c, t) {
    const dig = Math.sin(t * TAU * 2), digging = t < ev.flip || t > ev.resetEnd; let wL = 0.36 + dig * 0.2, wR = 0.5 + 0.3 * Math.sin(t * TAU * 2 + 1), expr = 'gasp', look = -0.8, lookY = 0.6, hr = dig * 0.09, ruffle = 0.6, sy = 1 + dig * 0.03, rot = -0.05 + dig * 0.03;
    if (t > ev.roll && t < ev.rollEnd) { expr = t > 2.3 ? 'shock' : 'gasp'; look = -0.9; lookY = 0.9; }
    if (t > ev.blank - 0.1 && t < ev.blankEnd) { const k = io(t, ev.blank - 0.1, ev.blank + 0.2) * (1 - io(t, ev.blankEnd - 0.25, ev.blankEnd)); wR = lerp(wR, 0.78, k); look = lerp(-0.8, 1, k); lookY = -0.2; hr = 0.06 * k; expr = t > 4.45 ? 'shock' : 'gasp'; if (t > 4.45) { ruffle = 1; rot = 0; } }
    if (!digging) { const f = clamp((t - ev.flip) / 0.4); wL = wR = 0.3 + 0.55 * f; expr = 'shock'; lookY = -1; look = 0; rot = 0; hr = 0; if (t > ev.boxHit) { const p = pulse(t, ev.boxHit, 3); wL = 0.2 + 0.65 * p + 0.1 * Math.sin(t * 11); wR = 0.2 + 0.65 * p - 0.1 * Math.sin(t * 11); sy = 1 + springKick(t, ev.boxHit, 3.4, 6) * 0.09; hr = Math.sin(t * 9) * 0.05; } if (t > ev.peek) { expr = 'sad'; look = -0.3; lookY = 0.7; const kk = io(t, ev.peek, ev.peek + 0.3) * (1 - io(t, ev.drop - 0.1, ev.drop)); wL = 0.15 + 0.4 * kk; wR = 0.15 + 0.4 * kk; } if (t > ev.reset) { expr = 'gasp'; lookY = lerp(-1, 0.6, back(t)); look = -0.8 * back(t); } }
    Ch.owl(c, { x: OX, y: 890, s: 0.6, expr, wingL: wL, wingR: wR, look, lookY, rot, ruffle, headRot: hr, sy, sx: 2 - sy });
    if (t > ev.blank - 0.1 && t < ev.blankEnd) { const k = popIn(t, ev.blank, 0.25) * gone(t, ev.blankEnd - 0.2, 0.2); receipt(c, 868, 560, 120, 190, 0.1 + Math.sin(t * 16) * 0.03, 1, k); if (t > 4.45) txt(c, '?', 868, 596, 110 * k, RED); }
  }
  const NS = 0.8, NY = 1612;
  const sip = (t) => io(t, 0.9, 1.3) * (1 - io(t, 2.1, 2.5)) + io(t, 5.2, 5.6) * (1 - io(t, 6.3, 6.7));
  function mug(c, x, y, t, tilt) {
    c.save(); c.translate(x, y); c.rotate(tilt); c.strokeStyle = '#FF7D5C'; c.lineWidth = 15; c.beginPath(); c.arc(46, 2, 27, -Math.PI / 2, Math.PI / 2); c.stroke(); rr(c, -52, -56, 104, 114, 18, '#FF7D5C'); rr(c, -52, -56, 26, 114, 14, '#FF9B7E'); ell(c, 0, -54, 50, 12, '#8E4A24'); c.restore();
    if (Math.abs(tilt) < 0.1) { c.lineCap = 'round'; c.lineWidth = 8; for (const k of [-18, 16]) for (let i = 0; i < 1; i++) { const u = (t * 0.5 + (k > 0 ? 0.5 : 0)) % 1; c.strokeStyle = `rgba(255,255,255,${0.55 * Math.sin(Math.PI * u)})`; const yy = y - 74 - u * 46; c.beginPath(); c.moveTo(x + k, yy); c.bezierCurveTo(x + k - 16, yy - 18, x + k + 16, yy - 32, x + k, yy - 50); c.stroke(); } }
  }
  function phone(c, t, x, y, k, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); rr(c, -156, -232, 320, 480, 46, 'rgba(10,30,40,.3)'); rr(c, -160, -240, 320, 480, 46, '#1F1830'); rr(c, -142, -222, 284, 444, 32, '#F2FBF6');
    const n = TOTAL, b = 1 + pulse(t, ev.point, 5) * 0.12;
    c.save(); c.translate(0, -128); c.scale(b, b); txt(c, String(n), 0, 12, 124, GREEN); txt(c, 'of ' + TOTAL, 0, 66, 50, INK); c.restore();
    c.save(); c.beginPath(); c.roundRect(-142, -40, 284, 262, [0, 0, 32, 32]); c.clip(); const sc = 700 * ease.outCubic(clamp((t - ev.point) / 0.7)) + Math.max(0, t - ev.point - 0.7) * 26;
    for (let i = 0; i < 40; i++) { const yy = -30 + i * 72 - sc; if (yy < -120 || yy > 230) continue; rr(c, -122, yy, 244, 60, 14, '#DDF1E6'); rr(c, -104, yy + 16, 70 + hash(i, 3) * 60, 11, 5, '#7FAF9B'); rr(c, -104, yy + 36, 50 + hash(i, 4) * 30, 9, 4, '#B4D3C4'); ell(c, 86, yy + 30, 19, 19, '#1FA36B'); c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(77, yy + 30); c.lineTo(84, yy + 38); c.lineTo(96, yy + 22); c.stroke(); } c.restore(); c.restore();
  }
  function tanuki(c, t) {
    const s = sip(t), up = io(t, ev.point - 0.25, ev.point) * (1 - io(t, ev.reset, ev.reset + 0.4)); let ch = 0; for (const q of cheers) ch += io(t, q - 0.3, q) * (1 - io(t, q + 0.35, q + 0.7));
    let expr = 'confident', look = -0.3, lookY = 0, mouth, sy = 1 + wag(t, 32) * 0.006, hr = wag(t, 8) * 0.025, blink = (t % 2.9) > 2.78 ? 1 : 0;
    if (s > 0.5) blink = 1;
    if (t > ev.roll + 0.8 && t < 4) { expr = 'deadpan'; look = -1; lookY = 0.1; blink = 0; }
    if (t > ev.boxHit && t < ev.point - 0.3) { expr = 'deadpan'; look = t < 8 ? 0 : -0.6; lookY = -1; hr = 0.03; blink = t > 8.2 && t < 8.35 ? 1 : 0; }
    if (up > 0.3) { expr = 'proud'; look = -0.6; mouth = 'smile'; blink = 0; hr += 0.03 * Math.sin(t * TAU); sy += springKick(t, ev.point, 3.6, 6) * 0.05; if (t > ev.peek && t < ev.drop) { expr = 'sly'; mouth = 'grin'; lookY = -0.7; look = 0; } }
    const rest = [222, -300], hs = [lerp(lerp(rest[0], 96, s), 214, ch), lerp(lerp(rest[1], -368, s), -420, ch)], hl = [lerp(-170, -292, up), lerp(-196, -392, up)];
    if (up > 0.01) { const q = popIn(t, ev.point - 0.25, 0.3) * (1 - io(t, ev.reset, ev.reset + 0.35)); phone(c, t, lerp(500, 268, up), lerp(1500, 1190, up) + wag(t, 12) * 4, q, lerp(0.5, -0.05, up)); }
    Ch.tanukiNovy(c, { x: NX, y: NY, s: NS, sy, sx: 2 - sy, expr, mouth, look, lookY, blink, headRot: hr, turn: -0.3, tail: wag(t, 16) * 0.3, handR: hs, gripR: 'fist', handL: hl, gripL: up > 0.3 ? 'fist' : 'relaxed' });
    const S0 = [98, -322], dx = hs[0] - S0[0], dy = hs[1] - S0[1], d = Math.hypot(dx, dy), q = Math.min(1, 206 / d), hx = NX + (S0[0] + dx * q) * NS, hy = NY + (S0[1] + dy * q) * NS;
    return () => { mug(c, hx + lerp(34, -22, s), hy - lerp(6, 4, s), t, -0.42 * s); for (let i = 0; i < 3; i++) ell(c, hx + lerp(-14, 26, s), hy - 24 + i * 20, 17, 11, i % 2 ? '#5C403C' : '#46302F'); };
  }

  // ---------- the endless receipt ----------
  function roll(c, t) {
    if (t < ev.roll || t > ev.rollEnd + 0.4) return; const L = ease.inOutQuad(clamp((t - ev.roll) / 1.3)) * 760, off = ease.inCubic(clamp((t - ev.rollEnd + 0.2) / 0.5)) * 1500, x = 232 + Math.sin(t * 5) * 8, w = 112, y0 = 706 + off, y1 = y0 + 20 + L;
    if (off < 5) { c.strokeStyle = '#EADFCB'; c.lineWidth = 60; c.lineCap = 'butt'; c.beginPath(); c.moveTo(BX - 70, 700); c.quadraticCurveTo(x + 40, 640, x, 716); c.stroke(); }
    let d = `M${x - w / 2} ${y0} Q${x} ${y0 - 26} ${x + w / 2} ${y0} L${x + w / 2} ${y1}`; for (let i = 0; i < 7; i++) d += ` L${x + w / 2 - (i + 0.5) * 16} ${y1 + 10} L${x + w / 2 - (i + 1) * 16} ${y1}`;
    c.save(); c.translate(8, 8); poly(c, 'rgba(20,8,50,.25)', d + ' Z'); c.restore(); poly(c, '#FFFAF0', d + ' Z'); c.save(); c.clip(new Path2D(d + ' Z')); c.fillStyle = '#9A90B2'; for (let y = y1 - 30, i = 0; y > y0; y -= 26, i++) { c.fillRect(x - 42, y, 26 + hash(i, 9) * 22, 8); c.fillRect(x + 20, y, 24, 8); } c.restore();
  }

  // ---------- numbers and words ----------
  const badge = (c, l, x, y, k = 1) => { c.save(); c.translate(x, y); c.scale(k, k); ell(c, 0, 5, 46, 46, 'rgba(20,8,50,.35)'); ell(c, 0, 0, 46, 46, GOLD); txt(c, l, 0, 22, 62, INK); c.restore(); };
  function chip(c, t) {
    let v = 12, hit = 0; for (const [a, n] of found) if (t >= a) { v = n; hit = a; } if (t >= ev.reset) v = Math.round(lerp(42, 12, back(t)));
    const p = t < ev.reset ? pulse(t, hit, 7) : 0, bad = (t > 4.5 && t < 5) || (t >= ev.point && t < ev.reset), k = 1 + p * 0.1 + (t >= ev.point && t < ev.reset ? 0.1 * ease.outBack(clamp((t - ev.point) / 0.25), 2) + pulse(t, ev.point, 5) * 0.1 : 0);
    c.save(); c.translate(312, 504); c.scale(k, k); rr(c, -152, -48, 312, 108, 32, 'rgba(20,8,50,.35)'); rr(c, -152, -56, 312, 108, 32, bad ? RED : '#fff'); const f = bad ? '#fff' : INK; txt(c, String(v), -132, 27, 82, f, 'left'); txt(c, 'of ' + TOTAL, -16, 27, 50, f, 'left'); c.restore();
  }
  const late0 = (t) => t >= ev.midnight && t < ev.reset;
  function stamp(c, t) { // the fixed late filing penalty lands on A
    if (t < ev.drop - 0.12 || t > ev.reset + 0.2) return; const u = clamp((t - ev.drop + 0.12) / 0.12), k = lerp(2.4, 1, u * u) * (1 + pulse(t, ev.drop, 8) * 0.06);
    c.save(); c.globalAlpha = Math.min(1, u * 1.5) * gone(t, ev.reset, 0.2); c.translate(OX - 20, 640); c.rotate(-0.13); c.scale(k, k); rr(c, -205, -68, 410, 146, 24, 'rgba(20,8,50,.35)'); rr(c, -205, -76, 410, 146, 24, '#fff'); c.strokeStyle = RED; c.lineWidth = 9; c.beginPath(); c.roundRect(-190, -61, 380, 116, 15); c.stroke(); txt(c, '£100 LATE', 0, 21, 64, RED); c.restore();
  }
  function clockPill(c, t) {
    const mi = t >= ev.reset ? lerp(59, 40, back(t)) : 40 + Math.min(19, Math.floor(t * 2 + 1e-6)), hot = t >= ev.point && t < ev.reset, p = hot ? pulse(t, ev.point, 4) : pulse(t % 0.5, 0, 14) * 0.3, late = clamp((t - 6) / 3) * (t < ev.point ? 1 : 0);
    c.save(); c.translate(560 + Math.sin(t * 60) * 3 * late, SPLIT); c.scale(1 + p * 0.1, 1 + p * 0.1); rr(c, -232, -58, 464, 128, 36, 'rgba(20,8,50,.4)'); rr(c, -232, -66, 464, 128, 36, hot ? RED : '#1B1033'); txt(c, late0(t) ? '1 FEB' : '31 JAN', -204, 16, 46, hot ? '#FFE3E8' : '#B7A6D9', 'left'); txt(c, late0(t) ? '00:00' : '23:' + String(Math.floor(mi)).padStart(2, '0'), 206, 27, 78, hot ? '#fff' : lerp(0, 1, late) > 0.6 ? '#FF7A7D' : GOLD, 'right'); c.restore();
  }
  function words(c, t) {
    const hk = t > ev.reset + 0.2 ? ease.outCubic(clamp((t - ev.reset - 0.25) / 0.35)) : Math.max(gone(t, 4.3, 0.15), ease.outCubic(clamp((t - 6.05) / 0.25))) * gone(t, ev.point - 0.15, 0.15);
    if (hk > 0.01) { c.save(); c.globalAlpha = hk; c.translate(0, (1 - hk) * -50); txt(c, 'Tax return due tonight.', 490, 298, 74, '#fff'); txt(c, 'Why is B so calm?', 490, 392, 94, GOLD); c.restore(); }
    const two = (l1, l2, a, b2) => { if (t < a || t > b2 + 0.25) return; const k = popIn(t, a, 0.28); c.save(); c.globalAlpha = gone(t, b2, 0.18); c.translate(490, 340); c.scale(k, k); txt(c, l1, 0, -36, 92, '#fff'); txt(c, l2, 0, 60, 96, GOLD); c.restore(); };
    two('Oh no.', '9 have faded.', 4.5, 5.9); two('B scanned them', 'all year.', ev.point, ev.ask - 0.2); two('A or B?', 'Be honest.', ev.ask, ev.reset);
    { const k = popIn(t, ev.cta) * gone(t, ev.reset); if (k > 0.01) { c.save(); c.translate(706, 1010); c.scale(k, k); rr(c, -226, -56, 452, 126, 34, 'rgba(20,8,60,.35)'); rr(c, -226, -62, 452, 126, 34, '#F2FFFA'); txt(c, 'Tanukio', 0, -4, 58, '#0B6E50'); txt(c, 'Free on Google Play', 0, 44, 40, INK); c.restore(); } }
  }

  function draw(c, t) {
    const hit = Math.max(pulse(t, ev.boxHit, 7), 0.7 * pulse(t, ev.drop, 7) * (t >= ev.drop)), pt = pulse(t, ev.point, 8);
    c.save(); const z = 1.01 + 0.006 * wag(t, 2) + hit * 0.02 + pt * 0.02 + io(t, 7.5, 9.4) * 0.025 * (1 - io(t, 9.45, 9.55)); c.translate(W / 2 + Math.sin(t * 71) * hit * 12, 880 + Math.cos(t * 63) * hit * 16); c.scale(z, z); c.translate(-W / 2, -880);
    c.drawImage(Studio.cache('rooms', rooms, { variants: 1 }), 0, 0, W, H);
    c.save(); c.beginPath(); c.rect(-40, -40, W + 80, SPLIT + 36); c.clip(); owl(c, t); deskA(c);
    for (const [x, y, r, f] of [[90, 838, 1.3, 0.1], [930, 846, 1.8, 0.9], [640, 852, 1.5, 0.3]]) receipt(c, x, y, 62, 104, r, f);
    if (t < ev.flip || t >= ev.resetEnd) { const j = Math.sin(t * TAU * 4) * 0.02; box(c, BX, TA + 26, j, 1); }
    thrown(c, t, false); c.restore();
    c.save(); c.beginPath(); c.rect(-40, SPLIT + 5, W + 80, H); c.clip(); const front = tanuki(c, t); deskB(c); front(); c.restore();
    if (t >= ev.flip && t < ev.resetEnd) headBox(c, t);
    roll(c, t); thrown(c, t, true); badge(c, 'A', 98, 504); badge(c, 'B', 98, 990, 1 + (t < ev.point ? 0.08 * Math.max(0, wag(t, 16)) : 0)); chip(c, t); clockPill(c, t); stamp(c, t);
    c.restore(); words(c, t);
    const f = Math.max(pt * 0.45, t >= ev.drop ? pulse(t, ev.drop, 10) * 0.4 : 0); if (f > 0.03) { c.globalAlpha = f; c.fillStyle = '#FFF1C9'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  }
  G.setStyle('flat');
  Studio.film({ draw, fadeOut: 0, post: { vignette: 0.1, bloom: 0.15 } });
})();
