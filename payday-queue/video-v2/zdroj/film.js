// PAYDAY QUEUE v2 (9:16). Close to the reference format: a dark top panel with the balance draining,
// below it a hallway where people with signs queue at the tanuki's front door. Pure function of t, timed by score.js.
(function () {
  const Ch = globalThis.Ch, U = globalThis.U, G = globalThis.G, UI = globalThis.UI, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, BEATS, swarm, swarmItems, voice, minutes, LINES } = S;
  const { clamp, lerp } = U;
  const W = G.W, H = G.H;

  const C = {
    navy: '#14213D', navy2: '#1E2F52', white: '#FFFFFF', soft: '#AEB8CC', green: '#3DDC84', red: '#FF5A5F',
    hall: '#7FB7B2', hall2: '#73ABA6', hallFloor: '#5E8F8A', flat: '#F6E2C2', flat2: '#EED3A8', flatFloor: '#C9A57A',
    frame: '#5B3A22', door: '#2F5D50', ink: '#1E2A26', gold: '#F2B33D', paper: '#FFFDF7', tan: '#17604A', stick: '#7A5230',
  };
  const TOP = 690;            // panel bottom
  const FLOOR = 1480;         // where everyone stands
  const DOORX = 600;          // the door opening: x DOORX..DOORX+DW
  const DW = 210, DTOP = 930;
  const TAN = { x: 880, y: FLOOR - 4, s: 0.74 };
  const FRONT = 455, GAP = 220, PS = 1.15;
  const easeIO = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const backOut = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const win = (t, a, b) => clamp((t - a) / (b - a));
  const blinkAt = (t, seed) => { const p = (t + seed * 0.37) % 3.1; return p < 0.12 ? 1 : 0; };

  // ---------- voices ----------
  function talking(t, who) {
    for (const v of voice) {
      if (v.who !== who) continue;
      const L = LINES[v.key], d = L ? L.dur : 1.2;
      if (t >= v.at && t < v.at + d) {
        const i = Math.floor((t - v.at) * 30); const o = L ? L.env[Math.min(L.env.length - 1, i)] || 0 : 0.5;
        return { v, open: clamp(o * 1.3) };
      }
    }
    return null;
  }
  function bubbleOf(t, who, hold = 0.45) {
    let best = null;
    for (const v of voice) {
      if (v.who !== who) continue;
      const d = LINES[v.key] ? LINES[v.key].dur : 1.2;
      if (t >= v.at - 0.05 && t < v.at + d + hold) best = { v, a: Math.min(win(t, v.at - 0.05, v.at + 0.1), 1 - win(t, v.at + d + hold - 0.15, v.at + d + hold)) };
    }
    return best;
  }

  // ---------- the cast: who holds which sign ----------
  const P = {
    rent: [{ sign: 'RENT', st: { outfit: 'shirt', shirt: '#8E3B2E', bottoms: 'pants', hairStyle: 'bald', facialHair: 'beard', build: 'heavy', skin: '#E0AC69' } }],
    car: [{ sign: 'CAR', st: { outfit: 'hoodie', shirt: '#2D6CDF', bottoms: 'pants', hairStyle: 'short', hair: '#2B1B10', skin: '#C68642' } }],
    umbrella: [{ sign: 'INSURANCE', st: { outfit: 'dress', shirt: '#7B4FB8', bottoms: 'pants', hairStyle: 'bun', hair: '#5A3A1A', skin: '#F1C27D', glasses: true } }],
    bag: [{ sign: 'GROCERIES', st: { outfit: 'tee', shirt: '#4FA35B', bottoms: 'pants', hairStyle: 'long', hair: '#C9A227', skin: '#FFDBAC' } }],
    phone: [{ sign: 'PHONE', st: { outfit: 'tee', shirt: '#F2B33D', bottoms: 'pants', hairStyle: 'curly', hair: '#1A1A1A', skin: '#8D5524' } }],
    tvs: [
      { sign: 'STREAM #1', st: { outfit: 'tee', shirt: '#E85D9B', bottoms: 'pants', hairStyle: 'short', hair: '#3B2412', skin: '#E0AC69' }, dx: -34, s: 0.8 },
      { sign: 'STREAM #2', st: { outfit: 'tee', shirt: '#E85D9B', bottoms: 'pants', hairStyle: 'long', hair: '#1A1A1A', skin: '#C68642' }, dx: 34, s: 0.8, dy: 6 },
      { sign: 'STREAM #3', st: { outfit: 'tee', shirt: '#E85D9B', bottoms: 'pants', hairStyle: 'bun', hair: '#7A4A22', skin: '#FFDBAC' }, dx: 0, s: 0.86, dy: 14 },
    ],
    gym: [{ sign: 'GYM', st: { outfit: 'tee', shirt: '#D7263D', bottoms: 'shorts', hairStyle: 'short', hair: '#1A1A1A', skin: '#F1C27D', build: 'athletic' } }],
  };
  const KIDS = ['COFFEE', 'SNACKS', 'DELIVERY', 'IN-APP'];
  const KID_ST = [
    { outfit: 'hoodie', shirt: '#8B5A3C', bottoms: 'pants', hairStyle: 'short', hair: '#2B1B10', skin: '#E0AC69' },
    { outfit: 'tee', shirt: '#F2B33D', bottoms: 'pants', hairStyle: 'curly', hair: '#1A1A1A', skin: '#8D5524' },
    { outfit: 'tee', shirt: '#E9824F', bottoms: 'pants', hairStyle: 'long', hair: '#5A3A1A', skin: '#FFDBAC' },
    { outfit: 'hoodie', shirt: '#6C5CE7', bottoms: 'pants', hairStyle: 'bun', hair: '#3B2412', skin: '#C68642' },
  ];

  function sign(ctx, text, x, y, s, { alpha = 1, rot = 0, red = false } = {}) {
    // a cardboard placard held in front of the chest
    const cx = x + 8 * s, cy = y - 255 * s;
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.translate(cx, cy); ctx.rotate(rot - 0.03);
    const bw = 186 * s, bh = 92 * s;
    let size = Math.round(44 * s); while (size > 12 && UI.measure(ctx, text, size, 900) > bw - 22 * s) size--;
    ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(2, 3 * s);
    ctx.fillStyle = red ? '#FFE3E3' : '#F4E3C3'; ctx.lineWidth = Math.max(3, 5 * s);
    ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 8 * s); ctx.fill(); ctx.stroke();
    UI.text(ctx, text, 0, size * 0.36, { size, weight: 900, color: red ? '#B3121F' : C.ink, align: 'center' });
    ctx.restore();
  }
  function person(ctx, st, x, y, s, { t, open = 0, look = 1, seed = 1, mouth, walk } = {}) {
    Ch.person(ctx, { x, y, s, pose: 'stand', style: st, look, mouth: open > 0.08 ? 'open' : (mouth || 'flat'), blink: blinkAt(t, seed), handR: [70, -275], walk });
  }

  // ---------- room ----------
  function room(ctx, t) {
    // hallway (left)
    ctx.fillStyle = C.hall; ctx.fillRect(0, TOP, DOORX, FLOOR - TOP);
    ctx.fillStyle = C.hall2; for (let x = 30; x < DOORX - 20; x += 110) ctx.fillRect(x, TOP, 40, FLOOR - TOP);
    ctx.fillStyle = C.hallFloor; ctx.fillRect(0, FLOOR, DOORX, H - FLOOR);
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(0, FLOOR, DOORX, 14);
    // a hallway lamp
    ctx.fillStyle = '#FFE7A8'; ctx.beginPath(); ctx.ellipse(300, TOP + 40, 70, 18, 0, 0, 7); ctx.fill();
    // flat wall (right) with the door opening
    ctx.fillStyle = C.flat2; ctx.fillRect(DOORX, TOP, W - DOORX, FLOOR - TOP);
    ctx.fillStyle = C.flatFloor; ctx.fillRect(DOORX, FLOOR, W - DOORX, H - FLOOR);
    // inside the opening: the warm flat
    ctx.fillStyle = C.flat; ctx.fillRect(DOORX, DTOP, DW, FLOOR - DTOP);
    ctx.fillStyle = '#E7C79A'; ctx.fillRect(DOORX, FLOOR - 120, DW, 120);
    // a small picture inside
    ctx.fillStyle = C.frame; ctx.fillRect(DOORX + 120, DTOP + 120, 60, 70); ctx.fillStyle = '#9FD3C7'; ctx.fillRect(DOORX + 128, DTOP + 128, 44, 54);
    // frame
    ctx.fillStyle = C.frame;
    ctx.fillRect(DOORX - 18, DTOP - 26, 18, FLOOR - DTOP + 26);
    ctx.fillRect(DOORX + DW, DTOP - 26, 18, FLOOR - DTOP + 26);
    ctx.fillRect(DOORX - 18, DTOP - 26, DW + 36, 26);
    // number plate
    UI.card(ctx, DOORX + DW / 2 - 46, DTOP - 92, 92, 52, 10, { fill: C.gold });
    UI.text(ctx, '4B', DOORX + DW / 2, DTOP - 52, { size: 36, weight: 900, color: C.ink, align: 'center' });
    // doormat
    ctx.fillStyle = '#9E3D2B'; ctx.beginPath(); ctx.roundRect(DOORX - 30, FLOOR + 8, DW + 60, 34, 8); ctx.fill();
    // the rest of the flat wall: a coat hook + plant
    
  }
  function doorLeaf(ctx, t) {
    // open: the leaf is swung inside, seen as a narrow strip on the hinge side. shut: fills the opening.
    const open = easeOut(win(t, 0.15, 0.6));
    const shut = t >= ev.slam ? 1 : 0;
    const k = shut ? 1 : 1 - 0.86 * open;
    const w = DW * k;
    ctx.fillStyle = C.door; ctx.fillRect(DOORX + DW - w, DTOP, w, FLOOR - DTOP);
    if (w > 60) {
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 6;
      ctx.strokeRect(DOORX + DW - w + 22, DTOP + 30, w - 44, 200); ctx.strokeRect(DOORX + DW - w + 22, DTOP + 270, w - 44, 240);
      ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(DOORX + DW - w + 28, DTOP + 300, 11, 0, 7); ctx.fill();
    }
  }

  // ---------- panel ----------
  function balanceAt(t) {
    let v = S.START, last = -1;
    for (const b of BEATS) {
      if (b.swarm) { for (const it of swarmItems) if (t >= it.t) { v = it.after; last = it.t; } }
      else if (t >= b.pay) { v = b.after; last = b.pay; }
    }
    return { v, last };
  }
  function clockAt(t) { let mnt = 0; for (const x of minutes) if (t >= x.t) mnt = x.v; return mnt; }
  function panel(ctx, t) {
    ctx.fillStyle = C.navy; ctx.fillRect(0, 0, W, TOP);
    ctx.fillStyle = C.navy2; ctx.fillRect(0, TOP - 6, W, 6);
    const sw = win(t, ev.title - 0.15, ev.title + 0.15);
    if (sw < 1) { ctx.save(); ctx.globalAlpha *= 1 - sw; UI.text(ctx, `Payday, 9:0${clockAt(t)} a.m.`, W / 2, 330, { size: 62, weight: 900, color: C.white, align: 'center' }); ctx.restore(); }
    if (sw > 0) { ctx.save(); ctx.globalAlpha *= sw; const p = 0.9 + 0.1 * backOut(sw); ctx.translate(W / 2, 330); ctx.scale(p, p); UI.text(ctx, 'Which one would you bounce?', 0, 0, { size: 58, weight: 900, color: C.gold, align: 'center' }); ctx.restore(); }
    UI.text(ctx, 'In the account', W / 2, 400, { size: 38, weight: 700, color: C.soft, align: 'center' });
    const { v, last } = balanceAt(t);
    const p = last > 0 ? Math.max(0, 1 - (t - last) / 0.18) : 0;
    const low = v < 100;
    ctx.save(); ctx.translate(W / 2, 540); ctx.scale(1 + 0.08 * p, 1 + 0.08 * p);
    UI.text(ctx, '€' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), 0, 0, { size: 140, weight: 900, color: low ? C.red : C.green, align: 'center' });
    ctx.restore();
    const bx = 130, bw = W - 260, by = 585;
    ctx.fillStyle = '#2B3D63'; ctx.beginPath(); ctx.roundRect(bx, by, bw, 18, 9); ctx.fill();
    ctx.fillStyle = low ? C.red : C.green; ctx.beginPath(); ctx.roundRect(bx, by, Math.max(18, bw * v / S.START), 18, 9); ctx.fill();
    const lg = win(t, ev.ask, ev.ask + 0.3);
    if (lg > 0) { ctx.save(); ctx.globalAlpha *= lg; UI.text(ctx, 'tanukio  ·  scan the small ones', W / 2, 662, { size: 48, weight: 800, color: C.white, align: 'center' }); ctx.restore(); }
  }

  // ---------- queue ----------
  function slotOf(i, t) { let a = 0; for (let j = 0; j < i; j++) { const b = BEATS[j]; a += 1 - easeIO(win(t, b.shift, b.shift + 0.4)); } return a; }
  const hopY = (t, t0, t1, amp) => { if (t < t0 || t > t1) return 0; const k = (t - t0) / (t1 - t0); return -amp * Math.abs(Math.sin(Math.PI * k * 2)); };
  const INX = DOORX + 105; // where payers walk to (into the flat)

  function queue(ctx, t, layer) { // layer 'in' = walking into the flat (behind tanuki), 'out' = waiting in the hallway
    const items = [];
    BEATS.forEach((b, i) => {
      if (b.swarm) return;
      const slot = slotOf(i, t);
      let x = FRONT - slot * GAP - 260 * (1 - easeOut(win(t, 0, 1.0))), y = FLOOR, alpha = 1, inside = false, walk = t < 1.0 ? (t * 2.5) % 1 : undefined;
      for (let j = 0; j < i; j++) { const h = hopY(t, BEATS[j].shift, BEATS[j].shift + 0.4, 10); y += h; if (h) walk = (t * 2.5) % 1; }
      if (t >= b.pay) {
        const k1 = easeIO(win(t, b.pay, b.pay + 0.3)), k2 = easeIO(win(t, b.enter, b.enter + 0.4));
        x = lerp(FRONT, DOORX - 70, k1); if (k2 > 0) x = lerp(DOORX - 70, INX, k2);
        y = lerp(FLOOR, FLOOR - 70, k2); alpha = 1 - win(t, b.enter + 0.28, b.enter + 0.4); inside = k2 > 0.3;
        if ((k1 > 0 && k1 < 1) || (k2 > 0 && k2 < 1)) walk = (t * 2.5) % 1; }
      if (alpha <= 0 || x < -260) return;
      if ((layer === 'in') !== inside) return;
      const tk = talking(t, b.id);
      P[b.id].forEach((pp, n) => items.push({ b, pp, x: x + (pp.dx || 0), y: y + (pp.dy || 0), s: PS * (pp.s || 1) * (1 - 0.25 * easeIO(win(t, b.enter, b.enter + 0.4))), alpha, open: tk ? tk.open * (n === 2 || P[b.id].length === 1 ? 1 : 0.7) : 0, seed: i * 3 + n, walk,
        mouth: b.id === 'gym' && t > b.tan0 + 0.15 ? 'wavy' : (['phone', 'tvs', 'umbrella'].includes(b.id) ? 'smirk' : 'flat') }));
    });
    {
      // the gang of small ones waits behind the gym guy, then rushes in one by one
      swarmItems.forEach((it) => {
        const base = slotOf(7, t) + 0.1 + (it.k % 4) * 0.42 + Math.floor(it.k / 4) * 0.0;
        if (it.k >= 4 && t < it.t - 0.32) return; // only 4 kids are visible at a time; the rest stream in from the left
        let x = FRONT - base * GAP, y = FLOOR, alpha = 1, walk;
        const start = it.t - 0.32;
        if (it.k >= 4) x = lerp(-120, INX, easeIO(win(t, start, it.t)));
        else if (t >= start) x = lerp(x, INX, easeIO(win(t, start, it.t)));
        if (t >= start) { y += hopY(t, start, it.t, 22); walk = (t * 3) % 1; alpha = 1 - win(t, it.t - 0.06, it.t); }
        if (alpha <= 0) return;
        const kin = t >= start && win(t, start, it.t) > 0.6;
        if ((layer === 'in') !== kin) return;
        const tk = talking(t, 'swarm');
        items.push({ kid: KIDS[it.k % 4], st: KID_ST[it.k % 4], x, y, s: 0.82, alpha, open: tk ? tk.open : 0, seed: it.seed, walk, mouth: 'smirk', z: 1 });
      });
      // last coffee kid: waits at the back, steps up after the swarm, gets bounced
      if (layer === 'out') {
      const rs = slotOf(7, t) + 2.6; const restX = FRONT - rs * GAP;
      let x = restX, rot = 0, walk;
      if (t >= swarm.payEnd - 0.3) { const k = easeIO(win(t, swarm.payEnd - 0.3, swarm.payEnd + 0.3)); x = lerp(restX, FRONT - 120, k); if (k < 1) walk = (t * 3) % 1; }
      let y = FLOOR;
      if (t >= ev.coffeeHop) { const k = easeIO(win(t, ev.coffeeHop, ev.coffeeHop + 0.35)); x = lerp(FRONT - 120, FRONT + 10, k); y += hopY(t, ev.coffeeHop, ev.coffeeHop + 0.35, 16); }
      const bo = win(t, ev.notYou + 0.15, ev.notYou + 0.5);
      if (bo > 0) { x -= 150 * easeOut(bo); rot = -0.15 * Math.sin(Math.PI * bo); }
      if (x > -200) items.push({ kid: 'COFFEE', st: KID_ST[0], x, y, s: 0.82, alpha: 1, open: 0, seed: 77, walk, mouth: t > ev.notYou + 0.2 ? 'wavy' : 'smile', rot, last: true });
    }
    }
    items.sort((a, b) => a.x - b.x);
    for (const it of items) {
      ctx.save(); ctx.globalAlpha *= it.alpha;
      if (it.rot) { ctx.translate(it.x, it.y); ctx.rotate(it.rot); ctx.translate(-it.x, -it.y); }
      const st = it.st || it.pp.st;
      person(ctx, st, it.x, it.y, it.s, { t, open: it.open, look: 1, seed: it.seed, mouth: it.mouth, walk: it.walk });
      sign(ctx, it.kid || it.pp.sign, it.x, it.y, it.s, { red: it.last && t > ev.notYou + 0.15 });
      ctx.restore();
    }
  }

  // ---------- tanuki in his doorway, phone in hand ----------
  const phoneProp = (c, [px, py]) => {
    c.save(); c.translate(px, py - 10); c.rotate(-0.08);
    c.fillStyle = '#1E2A26'; c.beginPath(); c.roundRect(-46, -80, 92, 160, 16); c.fill();
    c.fillStyle = '#8FD3F4'; c.beginPath(); c.roundRect(-38, -70, 76, 136, 10); c.fill();
    c.fillStyle = '#3DDC84'; c.fillRect(-28, -50, 56, 12); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 4; i++) c.fillRect(-28, -28 + i * 20, 56 - i * 8, 8);
    c.restore();
  };
  function tanuki(ctx, t) {
    const tk = talking(t, 'tanuki');
    let pose = 'hold', expr = 'deadpan', look = -0.6, mouth, prop = phoneProp, handL, gripL;
    if (tk) mouth = { open: 0.15 + 0.85 * tk.open, wide: 0.4 };
    const line = tk && tk.v.key;
    if (t < ev.doorOpen + 0.2) { look = -0.3; }
    if (line === 't07') { expr = 'sly'; look = -0.2; }
    if (t >= ev.notYou - 0.1 && t < ev.slam + 0.2) { pose = 'hold'; handL = [-330, -380]; gripL = 'open'; prop = null; look = -0.9; }
    if (t >= ev.slam + 0.2) { pose = 'shrug'; expr = 'sly'; look = 0.3; prop = null; }
    // a small glance down at the phone after each payment (he is checking the balance)
    for (const b of BEATS) if (!b.swarm && t > b.pay && t < b.pay + 0.5 && !tk) look = 0.2;
    return Ch.tanuki(ctx, { x: TAN.x, y: TAN.y, s: TAN.s, expr, pose, look, mouth, blink: blinkAt(t, 9), prop, handL, gripL });
  }

  // ---------- bubbles ----------
  function bubble(ctx, text, x, y, { a = 1, tx = 0, maxW = 520, size = 46, fill = '#FFFFFF', color = C.ink } = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const s = 0.85 + 0.15 * backOut(Math.min(1, a));
    ctx.translate(x, y); ctx.scale(s, s);
    const words = text.split(' '); const lines = []; let line = '';
    for (const w of words) { const tryL = line ? line + ' ' + w : w; if (UI.measure(ctx, tryL, size, 800) > maxW && line) { lines.push(line); line = w; } else line = tryL; }
    lines.push(line);
    const lw = Math.max(...lines.map((l) => UI.measure(ctx, l, size, 800)));
    const bw = lw + 60, bh = lines.length * size * 1.2 + 38;
    ctx.fillStyle = fill; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-bw / 2, -bh, bw, bh, 28); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx - 16, -3); ctx.lineTo(tx + 6, 34); ctx.lineTo(tx + 18, -3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx - 16, 0); ctx.lineTo(tx + 6, 34); ctx.lineTo(tx + 18, 0); ctx.stroke();
    ctx.fillRect(tx - 14, -8, 30, 10);
    lines.forEach((l, i) => UI.text(ctx, l, 0, -bh + 19 + size * 0.95 + i * size * 1.2, { size, weight: 800, color, align: 'center' }));
    ctx.restore();
  }

  function phoneList(ctx, t) {
    const v = voice.find((x) => x.key === 't07'); if (!v) return;
    const a = Math.min(win(t, v.at - 0.1, v.at + 0.15), 1 - win(t, ev.notYou - 0.2, ev.notYou + 0.05));
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; const p = 0.8 + 0.2 * backOut(Math.min(1, a));
    ctx.translate(245, 1150); ctx.rotate(-0.04); ctx.scale(0.8 * p, 0.8 * p);
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(-210, -300, 420, 560, 40); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(-190, -280, 380, 520, 28); ctx.fill();
    UI.text(ctx, 'Small stuff, last month', 0, -225, { size: 30, weight: 800, color: '#6E7C76', align: 'center' });
    const rows = [['Coffees', '€118.40'], ['Snacks', '€96.20'], ['Delivery', '€131.40'], ['In-app', '€59.50']];
    rows.forEach((r, i) => { const yy = -150 + i * 70, ri = win(t, v.at + 0.1 + i * 0.12, v.at + 0.25 + i * 0.12); ctx.save(); ctx.globalAlpha *= ri;
      UI.text(ctx, r[0], -160, yy, { size: 36, weight: 700, color: C.ink, align: 'left' }); UI.text(ctx, r[1], 160, yy, { size: 36, weight: 800, color: C.ink, align: 'right' }); ctx.restore(); });
    ctx.fillStyle = '#E4E8E6'; ctx.fillRect(-160, 125, 320, 4);
    const rt = win(t, v.at + 0.7, v.at + 0.9); ctx.save(); ctx.globalAlpha *= rt;
    UI.text(ctx, 'Total', -160, 195, { size: 40, weight: 900, color: C.ink, align: 'left' }); UI.text(ctx, '€405.50', 160, 195, { size: 44, weight: 900, color: '#D7263D', align: 'right' }); ctx.restore();
    ctx.restore();
  }
  function freePill(ctx, t) {
    const a = win(t, ev.ask, ev.ask + 0.3); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; const p = 0.85 + 0.15 * backOut(a); ctx.translate(330, 820); ctx.scale(p, p);
    UI.card(ctx, -240, -48, 480, 92, 46, { fill: C.tan }); UI.text(ctx, 'Free on Google Play', 0, 14, { size: 40, weight: 900, color: '#FFFFFF', align: 'center' });
    ctx.restore();
  }
  Studio.film({
    duration: S.DURATION,
    fadeOut: 0.0,
    draw(ctx, t) {
      const shk = t >= ev.slam ? U.pulse(t, ev.slam, 12) * 14 : 0;
      ctx.save(); ctx.translate(shk * Math.sin(t * 90), shk * 0.6 * Math.cos(t * 70));
      room(ctx, t);
      queue(ctx, t, 'in');
      doorLeaf(ctx, t);
      tanuki(ctx, t);
      queue(ctx, t, 'out');
      for (const b of BEATS) {
        const bb = bubbleOf(t, b.id); if (!bb) continue;
        bubble(ctx, b.say, b.swarm ? 380 : 300, 820, { a: bb.a, tx: 110, size: b.swarm ? 42 : 46, maxW: 720 });
      }
      const tb = bubbleOf(t, 'tanuki');
      if (tb && tb.v.key !== 't10') bubble(ctx, tb.v.text, 640, 930, { a: tb.a, tx: 190, size: 46, fill: C.tan, color: '#FFFFFF', maxW: 560 });
      phoneList(ctx, t);
      freePill(ctx, t);
      ctx.restore();
      panel(ctx, t);
    },
  });
})();
