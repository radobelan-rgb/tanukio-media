// Draws frame t. Pure function of t; every time comes from score.js.
(function () {
  const { U, G, Ch, P, SCORE: S, Studio } = globalThis;
  const { ev, buys, ticks, PAY, BILLS, FREE, DAILY } = S;
  const { clamp, lerp, ease, tween, pulse, hash, springKick } = U;
  const TAU = Math.PI * 2, W = G.W, H = G.H;
  const GROUND = 1296, PX = 0.186, OWL = 262, TAN = 676, BILLX = 852, CS = 0.42; // columns, px per euro, character scale
  const R = 246, PL1 = [262, GROUND + R - 6], PL2 = [748, GROUND + R - 6];
  const { ell, rr, poly } = P;
  const FONT = (z) => `800 ${z}px Inter`;
  const eur = (v) => (v < 0 ? '−' : '') + '€' + Math.abs(Math.round(v)).toLocaleString('en-US');
  const txt = (c, s, x, y, z, f, al = 'center') => { c.font = FONT(z); c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillStyle = f; c.fillText(s, x, y); return c.measureText(s).width; };
  const popIn = (t, t0, d = 0.32) => (t < t0 ? 0 : ease.outBack(clamp((t - t0) / d), 2.1));

  // ---------- money ----------
  const back = (t) => ease.inOutCubic(clamp((t - ev.rewind - 0.05) / 0.8));
  const owlMoney = (t) => {
    let b = PAY; for (const q of buys) b -= q.amount * ease.outCubic(clamp((t - q.t) / (q.small ? 0.2 : 0.45)));
    b -= BILLS * ease.outCubic(clamp((t - ev.impact) / 0.55));
    return lerp(b, PAY, back(t));
  };
  const tanMoney = (t) => {
    let b = PAY - BILLS * ease.inOutCubic(clamp((t - ev.pull) / 0.5));
    for (const k of ticks) b -= DAILY * ease.outCubic(clamp((t - k.t) / 0.25));
    return lerp(b, PAY, back(t));
  };
  // stack heights (px)
  const D0 = (ev.land + 0.08) * 2.75, fall = (t) => -34 * (1 - ease.outBounce(clamp((t + 0.08) / D0))), LOOP = S.DURATION; // first touch exactly at ev.land
  const drop = (t) => (t < 1 ? fall(t) : t > LOOP - 0.45 ? fall(0) * ease.inOutQuad(clamp((t - LOOP + 0.45) / 0.45)) : 0);
  const owlH = (t) => (t >= ev.impact && t < ev.rewind ? 0 : Math.max(0, owlMoney(t)) * PX);

  // ---------- background (static, cached) ----------
  function space(c) {
    let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1B1250'); g.addColorStop(0.45, '#3A1F86'); g.addColorStop(0.75, '#5B2A97'); g.addColorStop(1, '#241260'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // marbled nebula bands
    const band = (y, a, col, h, ph) => { c.fillStyle = col; c.beginPath(); for (let x = -20; x <= W + 20; x += 20) { const yy = y + Math.sin(x / 210 + ph) * a + Math.sin(x / 90 + ph * 2) * a * 0.25 - x * 0.22; x < 0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } for (let x = W + 20; x >= -20; x -= 20) c.lineTo(x, y + h + Math.sin(x / 170 + ph + 1) * a * 0.8 - x * 0.22); c.closePath(); c.fill(); };
    band(560, 60, 'rgba(120,60,190,.34)', 330, 0.3); band(660, 46, 'rgba(198,86,190,.20)', 170, 1.1); band(1180, 60, 'rgba(76,96,220,.28)', 330, 2.2); band(1300, 40, 'rgba(80,190,230,.14)', 130, 3.1); band(1700, 60, 'rgba(150,60,170,.3)', 300, 4);
    // far ringed planet + small moon
    c.save(); c.translate(948, 1650); c.rotate(-0.35); ell(c, 0, 0, 92, 92, '#C692C6'); c.save(); c.beginPath(); c.arc(0, 0, 92, 0, TAU); c.clip(); ell(c, 40, 34, 100, 96, '#9A63B8'); c.fillStyle = 'rgba(255,220,230,.35)'; c.fillRect(-100, -44, 200, 16); c.fillRect(-100, -12, 200, 9); c.restore(); c.strokeStyle = '#FFBC84'; c.lineWidth = 13; c.beginPath(); c.ellipse(0, 4, 158, 32, 0, -0.35, Math.PI + 0.35); c.stroke(); c.restore();
    for (let i = 0; i < 130; i++) { const r = 1.2 + hash(i, 3) * 2.6; ell(c, hash(i, 1) * W, hash(i, 2) * H, r, r, `rgba(255,255,255,${0.25 + hash(i, 4) * 0.5})`); }
  }
  function planet(c, [x, y], cols, seed) {
    const g = c.createRadialGradient(x, y, R * 0.95, x, y, R * 1.28); g.addColorStop(0, cols[4]); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - R * 1.3, y - R * 1.3, R * 2.6, R * 2.6);
    ell(c, x, y, R, R, cols[0]); c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip();
    ell(c, x + 46, y + 74, R * 1.03, R * 1.02, cols[1]); ell(c, x + 96, y + 150, R, R, cols[2]);
    for (let i = 0; i < 9; i++) { const a = hash(seed, i) * TAU, q = Math.sqrt(hash(seed, i, 2)) * R * 0.86, r = 13 + hash(seed, i, 3) * 26, px = x + Math.cos(a) * q, py = y + 40 + Math.abs(Math.sin(a) * q) * 0.85; ell(c, px, py, r, r * 0.72, cols[3]); ell(c, px + 3, py + 5, r * 0.8, r * 0.52, cols[1]); }
    c.restore();
  }
  function stage(c) { space(c); planet(c, PL1, ['#FF7D6B', '#ED4C77', '#B52C74', '#D43A6E', 'rgba(255,110,130,.45)'], 5); planet(c, PL2, ['#56E5C4', '#23B59E', '#12807F', '#1B9C8E', 'rgba(86,255,232,.38)'], 9); }

  // ---------- coin tower: h px tall, base at y ----------
  const TH = 18.6; // one coin = €100
  function tower(c, x, y, h, rx, t, o = {}) {
    if (h < 3) return;
    const n = Math.ceil(h / TH - 1e-6);
    ell(c, x + 6, y + 6, rx * 1.18, rx * 0.26, 'rgba(40,10,60,.28)');
    for (let i = 0; i < n; i++) {
      const frac = Math.min(1, h / TH - i), yy = y - TH * i - TH * frac, j = (hash(o.seed || 1, i) - 0.5) * 9;
      const w = o.wave ? Math.sin(t * 9 - i * 0.55) * o.wave * i * 0.12 : 0;
      P.coin(c, x + j + w, yy, rx, TH * frac, o.dim);
    }
    if (o.face && h > 74) { // the tower itself is alive
      const fy = y - h * 0.5, w = o.worry || 0, bl = (t + (o.seed || 0) * 0.7) % 2.3 < 0.11 ? 0.12 : 1;
      for (const s of [-1, 1]) { ell(c, x + s * 29, fy, 17, 19 * bl, '#fff'); if (bl > 0.5) { ell(c, x + s * 29 + (o.lookX || 0) * 6, fy + 2 - w * 6, 9 - w * 3, 10 - w * 3, '#241338'); ell(c, x + s * 29 + 3, fy - 3 - w * 5, 3, 3, '#fff'); } }
      c.strokeStyle = '#8A3B1F'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); if (w > 0.4) c.arc(x, fy + 33, 9, Math.PI * 1.1, Math.PI * 1.9); else c.arc(x, fy + 17, 11, Math.PI * 0.12, Math.PI * 0.88); c.stroke();
    }
  }

  // characters are drawn on their own layer so one soft light can wrap them
  function lit(c, key, x, y, fn, light) {
    const w = 460, h = 480, k = G.scale, off = G.scratch(key, Math.ceil(w * k), Math.ceil(h * k)), q = off.getContext('2d');
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, off.width, off.height); q.setTransform(k, 0, 0, k, (w / 2) * k, (h - 60) * k);
    fn(q);
    q.setTransform(k, 0, 0, k, (w / 2) * k, (h - 60) * k); q.globalCompositeOperation = 'source-atop';
    let g = q.createLinearGradient(-90, -300, 110, 20); g.addColorStop(0, light); g.addColorStop(0.42, 'rgba(255,255,255,0)'); g.addColorStop(0.62, 'rgba(60,20,120,0)'); g.addColorStop(1, 'rgba(60,20,120,.38)'); q.fillStyle = g; q.fillRect(-w / 2, -h + 60, w, h);
    q.globalCompositeOperation = 'source-over';
    c.drawImage(off, x - w / 2, y - h + 60, w, h);
  }

  const pill = (c, s, x, y, z, bg, fg, k = 1, rot = 0) => { if (k <= 0.01) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.font = FONT(z); const w = c.measureText(s).width + z * 1.1, h = z * 1.62; rr(c, -w / 2, -h / 2 + 5, w, h, h / 2, 'rgba(20,8,60,.35)'); rr(c, -w / 2, -h / 2, w, h, h / 2, bg); txt(c, s, 0, z * 0.36, z, fg); c.restore(); };

  function counter(c, v, x, y, bad, good, kick) {
    c.save(); c.translate(x, y); const k = 1 + kick * 0.14; c.scale(k, k); const s = eur(v); c.font = FONT(60); const w = Math.max(200, c.measureText(s).width + 40);
    rr(c, -w / 2, -40, w, 86, 26, 'rgba(20,8,60,.35)'); rr(c, -w / 2, -46, w, 86, 26, bad ? '#FF3B5C' : good ? '#0B8A62' : '#FFFFFF'); txt(c, s, 0, 19, 60, bad || good ? '#fff' : '#241338'); c.restore();
  }

  // ---------- the bill, as a meteor ----------
  function bill(c, x, y, k, rot, t, flame) {
    c.save(); c.translate(x, y);
    if (flame > 0) for (const [w, h, f] of [[150, 420, '#ED278F'], [118, 330, '#FF7D3B'], [80, 230, '#FFD349']]) { const j = Math.sin(t * 40 + w) * 12; c.fillStyle = f; c.globalAlpha = flame; c.beginPath(); c.moveTo(-w * k, 30); c.quadraticCurveTo(-w * k * 0.8, -h * 0.55 * k, 60 * k + j, -h * k); c.quadraticCurveTo(w * k * 0.9, -h * 0.4 * k, w * k, 30); c.quadraticCurveTo(0, 150 * k, -w * k, 30); c.fill(); c.globalAlpha = 1; }
    c.rotate(rot); c.scale(k, k);
    let d = 'M-140 -96 L140 -96 L140 84'; for (let i = 0; i < 8; i++) d += ` L${140 - i * 35 - 17.5} ${106} L${140 - (i + 1) * 35} 84`; poly(c, 'rgba(20,8,60,.3)', d.replace(/-96/g, '-86') + ' Z'); poly(c, '#FFF8EE', d + ' Z');
    rr(c, -140, -96, 280, 20, 4, '#FF3B5C');
    for (const s of [-1, 1]) { ell(c, s * 34, -42, 19, 20, '#241338'); ell(c, s * 34 - s * 4, -46, 5, 5, '#fff'); c.strokeStyle = '#241338'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 60, -72); c.lineTo(s * 16, -58); c.stroke(); }
    txt(c, 'RENT + BILLS', 0, 18, 35, '#241338'); txt(c, eur(BILLS), 0, 72, 54, '#E0254A'); c.restore();
  }

  function burst(c, t, t0, x, y, n, spread, up, seed, life = 0.9, r = 17) {
    const q = (t - t0) / life; if (q <= 0 || q >= 1) return;
    for (let i = 0; i < n; i++) { const a = (hash(seed, i) - 0.5) * 2, v = 0.45 + hash(seed, i, 1) * 0.75; c.globalAlpha = clamp((1 - q) * 3); P.spin(c, x + a * spread * q * v * 1.4, y - up * v * q * 2.2 + 900 * q * q * life * 0.62, r * (0.7 + hash(seed, i, 2) * 0.5), t * 14 + i * 2); }
    c.globalAlpha = 1;
  }

  // things the owl bought orbit the owl
  function orbit(c, t, front) {
    if (t < buys[0].t || t > ev.impact + 0.9) return;
    const top = GROUND - owlH(Math.min(t, ev.impact - 0.01)), cy = Math.min(top - 40, 1130);
    buys.forEach((q, i) => {
      const a0 = t - q.t; if (a0 < 0) return;
      const big = !q.small, slot = (i / 9) * TAU * 2.0, an = slot + t * 1.5, k = ease.outBack(clamp(a0 / 0.4), 1.6);
      const isF = Math.sin(an) > 0; if (isF !== front) return;
      let x = OWL + Math.cos(an) * 196 * lerp(0.2, 1, clamp(k)), y = cy + Math.sin(an) * 52 + (big ? -30 : 36) + Math.sin(t * 3 + i) * 6, z = (big ? 0.86 : 0.56) * k * (isF ? 1 : 0.86), r = Math.sin(t * 2.4 + i) * 0.2;
      const e = clamp((t - ev.impact) / 0.85); if (e > 0) { x += (hash(i, 7) - 0.62) * 900 * e; y -= (300 + hash(i, 8) * 700) * e - 500 * e * e; r += e * 9 * (hash(i, 9) - 0.5); c.globalAlpha = 1 - ease.inQuad(e); }
      c.save(); c.translate(x, y); c.rotate(r); c.scale(z, z); P.icons[q.item](c); c.restore(); c.globalAlpha = 1;
    });
  }

  function owl(c, t) {
    const dY = drop(t);
    let y = GROUND - owlH(t) + dY + 4, expr = 'happy', wingL = 0.85 + Math.sin(t * 9) * 0.12, wingR = 0.85 - Math.sin(t * 9) * 0.12, look = 0.2, lookY = 0, rot = 0, ruffle = 0, headRot = Math.sin(t * 4.5) * 0.04, sy = 1 - pulse(t, ev.land, 9) * 0.09;
    if (t > 0.7 && t < ev.pull) { const k = ease.inOutQuad(clamp((t - 0.7) / 0.3)); wingL = lerp(wingL, 0.05, k); wingR = lerp(wingR, 0.05, k); }
    if (t >= ev.pull) { wingL = wingR = 0.05; look = 1; lookY = 0.3; expr = 'gasp'; }
    if (t >= ev.laugh - 0.25) { expr = 'laugh'; look = 1; wingL = 0.1; wingR = 0.62 + Math.sin(t * 24) * 0.06; rot = -0.05 + Math.sin(t * 24) * 0.018; headRot = -0.08; }
    if (t >= ev.laughEnd) { expr = 'happy'; look = 0; wingL = wingR = 0.3; rot = 0; }
    if (t >= ev.days) { const last = buys.filter((q) => q.t <= t).pop(), a = t - last.t, k = Math.exp(-a * 4); wingL = 0.25 + k * 0.75; wingR = 0.25 + k * 0.75; look = Math.cos(t * 1.5) * 0.8; lookY = -0.1; sy = 1 + springKick(t, last.t, 3.4, 6) * 0.07; expr = a > 0.55 ? 'smug' : 'happy'; }
    if (t >= ev.meteor + 0.05) { expr = 'gasp'; look = 0; lookY = -1; wingL = wingR = 0.15; ruffle = 0.4; }
    if (t >= ev.impact) {
      const a = t - ev.impact, y0 = GROUND - 1200 * PX, y1 = GROUND + 34, f = clamp(a / 0.62); y = lerp(y0, y1, f) - Math.sin(Math.PI * f) * 170 + (a > 0.62 ? 0 : 0);
      expr = 'shock'; ruffle = 1; lookY = -0.7; look = 0; wingL = wingR = 0.95 - 0.9 * ease.inOutQuad(clamp((a - 0.62) / 0.3)); rot = Math.sin(a * 11) * 0.12 * (1 - f); sy = 1 - pulse(t, ev.impact + 0.62, 8) * 0.18; headRot = 0;
      if (t > ev.line1) { expr = 'sad'; ruffle = 0.3; lookY = -0.6; look = 0.5; headRot = 0.07 + Math.sin(t * 2.2) * 0.03; y += Math.sin(t * 3) * 2; }
      if (t > ev.card) { look = 1; lookY = -0.1; }
    }
    if (t >= ev.rewind) { const k = back(t); y = lerp(GROUND + 34, GROUND - PAY * PX + 4, k) + dY; expr = k > 0.25 ? 'happy' : 'gasp'; ruffle = 0; const w = ease.inOutQuad(clamp((k - 0.2) / 0.8)); wingL = lerp(0.05, 0.85 + Math.sin((t - LOOP) * 9) * 0.12, w); wingR = lerp(0.05, 0.85 - Math.sin((t - LOOP) * 9) * 0.12, w); look = 0.2 * w; lookY = 0; headRot = Math.sin((t - LOOP) * 4.5) * 0.04 * w; }
    const blink = (t % 2.9) > 2.78 && expr !== 'gasp' && expr !== 'shock' ? 1 : 0;
    lit(c, 'owl', OWL, y, (q) => Ch.owl(q, { x: 0, y: 0, s: CS, expr, wingL, wingR, look, lookY, rot, ruffle, headRot, sy, sx: 2 - sy, blink }), 'rgba(255,190,150,.34)');
    return y;
  }

  function tanuki(c, t) {
    const dY = drop(t), h = tanMoney(t) * PX;
    let y = GROUND - h + dY + 4, o = { expr: 'proud', pose: 'proud' }, sy = 1 - pulse(t, ev.land, 9) * 0.09, tail = Math.sin(t * 4.5) * 0.25;
    if (t >= 0.5) { const k = ease.inOutQuad(clamp((t - 0.5) / 0.35)); o = { expr: 'sly', pose: { from: 'proud', to: 'point', t: k }, turn: lerp(-0.46, 0.4, k) }; }
    if (t >= ev.pull && t < ev.bills + 0.5) { // the tablecloth trick: he hangs in the air, then falls onto what is left
      const a = t - ev.pull, f = clamp((a - 0.2) / 0.3); y = lerp(GROUND - PAY * PX, GROUND - FREE * PX, f * f) + 4; sy = 1 + f * 0.06 * (t < ev.bills ? 1 : 0) - pulse(t, ev.bills, 9) * 0.14; o = { expr: t < ev.bills ? 'realization' : 'confident', pose: t < ev.bills ? 'up' : 'neutral' };
    }
    if (t >= ev.bills + 0.5) o = { expr: 'confident', pose: { from: 'neutral', to: 'crossed', t: ease.inOutQuad(clamp((t - ev.bills - 0.5) / 0.35)) } };
    if (t >= ev.days) { const last = ticks.filter((q) => q.t <= t).pop(); sy = 1 + springKick(t, last.t, 4, 9) * 0.025; if (t > ev.laughEnd + 1.5) o.expr = 'deadpan'; o.look = -1; }
    if (t >= ev.meteor + 0.1) o = { expr: 'realization', pose: { from: 'crossed', to: 'tense', t: ease.outCubic(clamp((t - ev.meteor - 0.1) / 0.2)) }, look: -1, turn: -0.8 };
    if (t >= ev.paid) { const k = ease.outCubic(clamp((t - ev.paid) / 0.3)); o = { expr: 'proud', pose: { from: 'tense', to: 'proud', t: k } }; }
    if (t >= ev.line1 + 0.2) { const k = ease.inOutQuad(clamp((t - ev.line1 - 0.2) / 0.4)), u = [120, -560 + Math.sin(t * 5) * 8]; o = { expr: 'confident', pose: { from: 'proud', to: { shR: 8, headRot: 0.03, handL: [-120, -232], gripL: 'fist', rotL: 0.5, handR: [236, -520], gripR: 'point' }, t: k }, lookY: -0.6 }; void u; }
    if (t >= ev.card) { const k = ease.inOutQuad(clamp((t - ev.card) / 0.35)); o = { expr: 'proud', pose: { from: { handR: [236, -520], gripR: 'point' }, to: { handR: [236, -520 + Math.sin(t * 8) * 26], gripR: 'open', rotR: 0.2 + Math.sin(t * 8) * 0.25, shR: 10, headRot: -0.05 }, t: k } }; }
    if (t >= ev.rewind) { const k = ease.inOutQuad(clamp((t - ev.rewind) / 0.6)); o = { expr: 'proud', pose: { from: 'wave', to: 'proud', t: k } }; }
    if (t > LOOP - 1) tail = Math.sin((t - LOOP) * 4.5) * 0.25;
    const blink = ((t + 1.3) % 3.1) > 2.98 ? 1 : 0;
    lit(c, 'tan', TAN, y, (q) => Ch.tanukiCosmos(q, Object.assign({ x: 0, y: 0, s: CS, sy, sx: 2 - sy, tail, blink, shadow: false }, o)), 'rgba(150,240,255,.30)');
    return y;
  }

  // ---------- frame ----------
  function draw(c, t) {
    const hit = pulse(t, ev.impact, 5.5), sh = hit * 26;
    c.save();
    const zoom = 1.012 + 0.012 * Math.sin(TAU * (t / LOOP) * 2) + (t > ev.impact + 1 ? Math.sin(Math.PI * clamp((t - ev.impact - 1) / (ev.rewind - ev.impact - 1))) * 0.045 : 0) + hit * 0.02;
    c.translate(W / 2 + Math.sin(t * 71) * sh, 900 + Math.cos(t * 63) * sh); c.scale(zoom, zoom); c.translate(-W / 2, -900);
    c.drawImage(Studio.cache('stage', stage, { variants: 1 }), 0, 0, W, H);
    for (let i = 0; i < 26; i++) { const x = hash(i, 11) * W, y = hash(i, 12) < 0.2 ? hash(i, 12) * 1200 : 600 + hash(i, 12) * 640, a = 0.5 + 0.5 * Math.sin(TAU * (t / LOOP) * (4 + (i % 5) * 2) + i * 2), r = 3 + hash(i, 13) * 3.5; c.globalAlpha = a; poly(c, '#FFF6D8', `M${x} ${y - r * 2.6} L${x + r * 0.7} ${y - r * 0.7} L${x + r * 2.6} ${y} L${x + r * 0.7} ${y + r * 0.7} L${x} ${y + r * 2.6} L${x - r * 0.7} ${y + r * 0.7} L${x - r * 2.6} ${y} L${x - r * 0.7} ${y - r * 0.7} Z`); } c.globalAlpha = 1;

    // crater
    const cr = t < ev.impact ? 0 : ease.outCubic(clamp((t - ev.impact) / 0.2)) * (1 - ease.inOutQuad(clamp((t - ev.rewind) / 0.4)));
    if (cr > 0) { ell(c, OWL, GROUND + 16, 168 * cr, 40 * cr, '#FF9A7D'); ell(c, OWL, GROUND + 20, 148 * cr, 32 * cr, '#7C1A56'); }

    // ---- right: tanuki
    const pullK = ease.inOutCubic(clamp((t - ev.pull) / 0.5)), rew = back(t), dY = drop(t);
    const paidK = ease.inQuad(clamp((t - ev.paid) / 0.45));
    if (t < ev.bills || t >= ev.rewind) {
      if (t < ev.pull || t >= ev.rewind) tower(c, TAN, GROUND + dY, tanMoney(t) * PX, 92, t, { seed: 2, face: true, lookX: 0.4 });
      else { // lower part slides out, upper part hangs, then falls
        const f = clamp((t - ev.pull - 0.2) / 0.3), up = lerp(BILLS * PX, 0, f * f);
        tower(c, lerp(TAN, BILLX, pullK), GROUND + lerp(0, 18, pullK), BILLS * PX, lerp(92, 60, pullK), t, { seed: 4, dim: pullK > 0.55 });
        tower(c, TAN, GROUND - up, FREE * PX, 92, t, { seed: 2, face: true });
      }
    } else tower(c, TAN, GROUND, tanMoney(t) * PX, 92, t, { seed: 2, face: true, lookX: -0.6 });
    if (t >= ev.bills && t < ev.paid + 0.5) { // reserved money under a dome
      const bh = BILLS * PX * (1 - paidK);
      if (bh > 3) tower(c, BILLX, GROUND + 18 - paidK * 200, bh, 60, t, { seed: 4, dim: true });
      const dk = popIn(t, ev.bills + 0.05, 0.35) * (1 - clamp((t - ev.paid) / 0.25)); if (dk > 0.02) { c.save(); c.translate(BILLX, GROUND + 34); c.scale(dk, dk); c.beginPath(); c.moveTo(-84, 0); c.lineTo(-84, -200); c.arc(0, -200, 84, Math.PI, 0); c.lineTo(84, 0); c.closePath(); c.fillStyle = 'rgba(120,230,255,.16)'; c.fill(); c.strokeStyle = 'rgba(190,245,255,.75)'; c.lineWidth = 5; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(0, -200, 62, Math.PI * 1.08, Math.PI * 1.36); c.stroke(); c.strokeStyle = '#FFF1C9'; c.lineWidth = 11; c.beginPath(); c.arc(0, -146, 21, Math.PI, 0); c.stroke(); rr(c, -36, -146, 72, 60, 14, '#FFD349'); ell(c, 0, -122, 8, 8, '#241338'); c.fillStyle = '#241338'; c.fillRect(-3.5, -120, 7, 18); c.restore(); }
    }
    burst(c, t, ev.paid + 0.15, BILLX, GROUND - 120, 12, 70, 330, 31, 0.8, 14);
    const ty = tanuki(c, t);
    if (t >= ev.bills && t < ev.line1 + 0.3) { const paid = t >= ev.paid, out = 1 - ease.inBack(clamp((t - ev.line1) / 0.3)); const k = (paid ? 1 + pulse(t, ev.paid, 7) * 0.3 : popIn(t, ev.bills + 0.1)) * out; pill(c, paid ? 'BILLS PAID' : 'BILLS €1,240', paid ? 800 : 775, GROUND + 84, 45, paid ? '#0B8A62' : '#FFFFFF', paid ? '#FFFFFF' : '#241338', k); }

    // ---- left: owl
    orbit(c, t, false);
    const worry = clamp((t - 5) / 3);
    if (t < ev.impact || t >= ev.rewind) tower(c, OWL, GROUND + dY, owlH(t), 92, t, { seed: 1, face: true, worry: t > 4 && t < 11 ? worry : 0, wave: t > 4 && t < 9 ? pulse(t, buys.filter((q) => q.t <= t).pop()?.t ?? 0, 5) * 9 : 0 });
    if (t < ev.impact || t > ev.rewind + 0.2) { // the bill is on its way from the very first frame
      const near = t < ev.impact ? ease.inOutQuad(clamp(t / ev.meteor)) : 0, f = t < ev.impact ? Math.pow(clamp((t - ev.meteor) / (ev.impact - ev.meteor)), 1.8) : 0, inn = t > ev.rewind ? ease.outCubic(clamp((t - ev.rewind - 0.2) / 0.9)) : 1;
      const w = Math.sin(TAU * (t / LOOP) * 9), mx = lerp(lerp(178, 214, near), OWL, f) + w * 5 * (1 - f), my = lerp(lerp(178, 168, near) - (1 - inn) * 420, GROUND - 330, f) + Math.cos(TAU * (t / LOOP) * 7) * 6 * (1 - f);
      bill(c, mx, my, lerp(lerp(0.4, 0.66, near), 1.08, f), lerp(0.16, 0, f) + w * 0.03, t, 1);
    }
    const by = (() => { const a = t - ev.impact; if (a < 0) return null; const up = ease.outBack(clamp((a - 0.05) / 0.6), 1.4); return lerp(GROUND - 60, 798, up) + Math.sin(t * 3.4) * 6 - 1300 * ease.inBack(clamp((t - ev.line1 + 0.5) / 0.45), 1.2); })();
    if (by !== null && t < ev.line1 + 0.4) bill(c, OWL, by, 1, Math.sin(t * 2.6) * 0.035, t, clamp(1 - (t - ev.impact) / 0.3));
    for (const q of buys) burst(c, t, q.t, OWL, GROUND - owlH(q.t), q.small ? 4 : 12, q.small ? 130 : 210, q.small ? 150 : 260, 50 + q.t * 4, 0.8, q.small ? 13 : 18);
    const oy = owl(c, t);
    if (cr > 0) { c.save(); c.beginPath(); c.rect(OWL - 180, GROUND + 26, 360, 60); c.clip(); c.lineWidth = 16; c.strokeStyle = '#FF9A7D'; c.beginPath(); c.ellipse(OWL, GROUND + 18, 158 * cr, 36 * cr, 0, 0.25, Math.PI - 0.25); c.stroke(); c.restore(); }
    orbit(c, t, true);
    burst(c, t, ev.impact, OWL, GROUND - 110, 34, 420, 620, 77, 1.25, 22);
    { const q = clamp((t - ev.impact) / 0.5); if (q > 0 && q < 1) { c.globalAlpha = (1 - q) * 0.9; c.strokeStyle = '#FFF6D8'; c.lineWidth = 34 * (1 - q) + 2; c.beginPath(); c.ellipse(OWL, GROUND - 30, 90 + 560 * ease.outCubic(q), 34 + 210 * ease.outCubic(q), 0, 0, TAU); c.stroke(); c.globalAlpha = 1; } }
    // purchase labels
    buys.forEach((q, i) => { if (q.small && buys[i - 1].small) return; const end = q.small ? ev.meteor : q.t + 0.94, a = t - q.t; if (a < 0 || t > end + 0.12) return; const k = popIn(t, q.t, 0.26) * (1 - clamp((t - end) / 0.12)); pill(c, q.label, OWL, GROUND + 84, q.small ? 41 : 45, '#FFD349', '#241338', k, -0.03); });

    // counters ride above the heads
    const lastBuy = buys.filter((q) => q.t <= t).pop(), kO = (lastBuy && t < 8.6 ? pulse(t, lastBuy.t, 9) : 0) + pulse(t, ev.impact + 0.1, 5) * 1.6;
    const kT = pulse(t, ev.bills, 7) + pulse(t, ev.paid, 7) * 0.6;
    counter(c, owlMoney(t), OWL, oy - 352, owlMoney(t) < 0, false, kO);
    counter(c, tanMoney(t), TAN + 6, ty - 352, false, t >= ev.paid && t < ev.rewind + 0.3, kT);
    // owl's joke
    { const k = popIn(t, ev.laugh) * (1 - ease.inBack(clamp((t - ev.laughEnd) / 0.2))); if (k > 0.01) { c.save(); c.translate(500, 664); c.scale(k, k); c.rotate(0.03); poly(c, '#fff', 'M-120 -14 L-164 14 L-110 26 Z'); rr(c, -140, -50, 280, 98, 38, '#fff'); txt(c, 'Only €860?', 0, 16, 46, '#241338'); c.restore(); } }
    c.restore();

    // ---- words
    const tOut = ease.inCubic(clamp((t - ev.meteor + 0.12) / 0.22)), tIn = t > 15.95 ? ease.outCubic(clamp((t - 15.95) / 0.45)) : 1 - tOut;
    if (tIn > 0.01) { c.save(); c.globalAlpha = tIn; c.translate(0, (1 - tIn) * -60); txt(c, 'Same €2,100 salary.', 505, 344, 85, '#FFFFFF'); txt(c, 'One is broke by day 9.', 505, 430, 76, '#FFD349'); c.restore(); }
    // day chip
    let day = 0; for (const q of ticks) if (t >= q.t) day = q.day; if (t >= ev.day9) day = 9; const tk = day === 9 ? ev.day9 : day ? ticks[day - 1].t : -9;
    if (t >= ev.rewind) day = Math.max(1, 9 - Math.floor((t - ev.rewind) / 0.106));
    const dOut = (1 - ease.inCubic(clamp((t - ev.line1 + 0.3) / 0.25))) + (t > ev.rewind ? popIn(t, ev.rewind + 0.05) : 0);
    if (dOut > 0.01) pill(c, `DAY ${Math.max(1, day)}`, 471, 502, 42, day === 9 && t < 13 ? '#FF3B5C' : '#7B5CFF', '#fff', dOut * (1 + pulse(t, tk, 10) * (day === 9 ? 0.45 : 0.16)));

    // the point
    if (t >= ev.line1 && t < ev.card + 0.3) {
      const o = 1 - ease.inCubic(clamp((t - ev.card + 0.05) / 0.25)), a = ease.outCubic(clamp((t - ev.line1) / 0.3)); c.save(); c.globalAlpha = o; c.translate(0, (1 - o) * -70);
      c.save(); c.globalAlpha *= a; c.font = FONT(62); const w1 = c.measureText('It was never ').width, w2 = c.measureText('€2,100.').width, x0 = 505 - (w1 + w2) / 2; txt(c, 'It was never ', x0, 338, 62, '#fff', 'left'); txt(c, '€2,100.', x0 + w1, 338, 62, '#C9B8FF', 'left'); const st = ease.outCubic(clamp((t - ev.line1 - 0.32) / 0.16)); if (st > 0) { c.strokeStyle = '#FF3B5C'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 + w1 - 4, 320); c.lineTo(x0 + w1 - 4 + (w2 - 8) * st, 314); c.stroke(); } c.restore();
      if (t >= ev.line2) { const k = t < ev.line2 + 0.3 ? lerp(1.35, 1, ease.outCubic(clamp((t - ev.line2) / 0.22))) : 1; c.save(); c.translate(505, 480); c.scale(k, k); txt(c, 'It was €860.', 0, 0, 132, '#FFD349'); c.restore(); }
      // where the 2,100 went: one bar, true to scale
      const bx = 84, bw = 842, by0 = 530, bh = 74, g = ease.outCubic(clamp((t - ev.line1 - 0.05) / 0.4)), cut = bw * (BILLS / PAY), lit2 = clamp((t - ev.line2) / 0.15);
      c.save(); c.beginPath(); c.roundRect(bx, by0, bw * g, bh, 24); c.clip(); c.fillStyle = '#FFC93C'; c.fillRect(bx, by0, bw, bh); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(bx, by0, bw, 12); if (lit2 > 0) { c.globalAlpha *= lit2; c.fillStyle = '#4C6BE0'; c.fillRect(bx, by0, cut - 6, bh); c.fillStyle = '#2A1868'; c.fillRect(bx + cut - 6, by0, 8, bh); } c.restore();
      if (lit2 > 0) { c.save(); c.globalAlpha *= lit2; txt(c, 'bills €1,240', bx + cut / 2, by0 + 51, 40, '#fff'); txt(c, 'yours', bx + cut + (bw - cut) / 2, by0 + 51, 42, '#241338'); c.restore(); }
      c.restore();
    }
    // end card
    if (t >= ev.card && t < ev.rewind + 0.4) {
      const k = popIn(t, ev.card + 0.08, 0.38) * (1 - ease.inBack(clamp((t - ev.rewind) / 0.3))); if (k > 0.01) { c.save(); c.translate(505, 436 + Math.sin(t * 2.4) * 4); c.scale(k, k); rr(c, -425, -150, 850, 316, 46, 'rgba(20,8,60,.4)'); rr(c, -425, -162, 850, 316, 46, '#F2FFFA'); txt(c, 'See what’s left', 0, -72, 72, '#241338'); txt(c, 'after bills.', 0, 6, 72, '#0E9A6D'); rr(c, -350, 40, 700, 84, 42, '#12805F'); txt(c, 'Tanukio · free on Google Play', 0, 96, 40, '#fff'); c.restore(); }
    }
    if (hit > 0.35) { c.globalAlpha = clamp((hit - 0.35) * 1.2); c.fillStyle = '#FFF6D8'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    { const f = pulse(t, ev.line2, 9); if (f > 0.1) { c.globalAlpha = f * 0.35; c.fillStyle = '#FFD349'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } }
  }
  G.setStyle('flat');
  Studio.film({ draw, fadeOut: 0, post: { vignette: 0.12, bloom: 0.28 } });
})();
