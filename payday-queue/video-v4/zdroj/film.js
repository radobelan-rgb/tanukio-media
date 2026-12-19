// PAYDAY QUEUE (9:16). Every frame is a pure function of t, timed by score.js.
(function () {
  const Ch = globalThis.Ch, U = globalThis.U, G = globalThis.G, UI = globalThis.UI, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, BEATS, swarm, swarmItems, voice, minutes, LINES, low } = S;
  const { clamp, lerp } = U;
  const W = G.W, H = G.H;

  const C = {
    wall: '#F6E7CF', wall2: '#EFD9B8', floor: '#C9A57A', floor2: '#B48F63', ink: '#1E2A26',
    green: '#17604A', mint: '#DDEFE6', red: '#D7263D', gold: '#F2B33D', paper: '#FFFDF7', door: '#2F5D50', doorDark: '#13201C', muted: '#6E7C76',
  };
  const FLOOR = 1480; // where the queue stands
  const DOOR = { x: 650, y: 860, w: 250, h: 620 }; // door opening
  const TAN = { x: 575, y: 1525, s: 0.76 };
  const FRONT = 350, GAP = 118; // queue slot 0 x, spacing
  const easeIO = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const backOut = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const win = (t, a, b) => clamp((t - a) / (b - a));

  // ---------- voices: who is talking now, how open is the mouth ----------
  function talking(t, who) {
    for (const v of voice) {
      if (v.who !== who) continue;
      const L = LINES[v.key], d = L ? L.dur : 1.2;
      if (t >= v.at && t < v.at + d) {
        let o;
        if (L) { const i = Math.floor((t - v.at) * 30); o = L.env[Math.min(L.env.length - 1, i)] || 0; }
        else o = 0.5 + 0.5 * Math.sin((t - v.at) * 22);
        return { v, open: clamp(o * 1.3) };
      }
    }
    return null;
  }
  // the bubble stays a little after the line, so it can be read
  function latestAt(t) { let a = -1; for (const v of voice) if (v.at - 0.05 <= t && v.at > a) a = v.at; return a; }
  function bubbleOf(t, who, hold = 0.25) {
    let best = null; const la = latestAt(t);
    for (const v of voice) {
      if (v.who !== who) continue;
      if (v.at < la && who !== 'swarm') continue; // only the newest line keeps its bubble
      if (who === 'swarm' && v.at < la && voice.some((x) => x.at === la && x.who !== 'swarm')) continue;
      const d = LINES[v.key] ? LINES[v.key].dur : 1.2;
      if (t >= v.at - 0.05 && t < v.at + d + hold) best = { v, a: Math.min(win(t, v.at - 0.05, v.at + 0.1), 1 - win(t, v.at + d + hold - 0.15, v.at + d + hold)) };
    }
    return best;
  }

  // ---------- background ----------
  function room(ctx, t) {
    ctx.fillStyle = C.wall; ctx.fillRect(-40, 0, W + 80, H + 300);
    // vertical wallpaper stripes
    ctx.fillStyle = C.wall2;
    for (let x = 20; x < W; x += 90) ctx.fillRect(x, 700, 34, FLOOR - 700);
    // skirting + floor
    ctx.fillStyle = C.floor; ctx.fillRect(-40, FLOOR, W + 80, H - FLOOR + 300);
    ctx.fillStyle = C.floor2; ctx.fillRect(0, FLOOR, W, 14);
    for (let x = -40; x < W; x += 160) { ctx.fillRect(x, FLOOR + 120, 120, 6); ctx.fillRect(x + 80, FLOOR + 260, 120, 6); }
    // velvet rope post on the left of the tanuki (bouncer vibe)
    
  }

  function doorOpenness(t) {
    const open = easeOut(win(t, ev.doorOpen, ev.doorOpen + 0.35));
    const shut = t >= ev.slam ? 1 : win(t, ev.slam - 0.1, ev.slam) * 0.6;
    return open * (1 - shut * shut);
  }
  function door(ctx, t) {
    const { x, y, w, h } = DOOR;
    // frame
    ctx.fillStyle = '#5B3A22'; ctx.fillRect(x - 22, y - 22, w + 44, h + 22);
    ctx.fillStyle = C.doorDark; ctx.fillRect(x, y, w, h);
    // light inside
    const o = doorOpenness(t);
    const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, 'rgba(255,214,120,0.0)'); g.addColorStop(1, `rgba(255,214,120,${0.35 * o})`);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }
  function sign(ctx) {
    const { x, y, w } = DOOR;
    ctx.save(); ctx.translate(x + w / 2, y - 8);
    UI.card(ctx, -135, -30, 270, 58, 12, { fill: C.green });
    UI.text(ctx, 'YOUR ACCOUNT', 0, 10, { size: 28, weight: 900, color: '#FFFFFF', align: 'center', spacing: 1 });
    ctx.restore();
  }
  function doorPanel(ctx, t) { // drawn after the things that go in, so they disappear behind it while it closes
    const { x, y, w, h } = DOOR;
    const o = doorOpenness(t);
    const pw = w * (1 - 0.82 * o); // the panel swings inwards (foreshortened)
    const slam = U.pulse ? U.pulse(t, ev.slam, 9) : 0;
    ctx.save(); ctx.translate(x + w, y); ctx.rotate(slam * 0.012);
    ctx.fillStyle = C.door; ctx.fillRect(-pw, 0, pw, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 6;
    if (pw > 40) { ctx.strokeRect(-pw + 22, 30, pw - 44, h * 0.38); ctx.strokeRect(-pw + 22, h * 0.48, pw - 44, h * 0.44); }
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(-pw + 26, h * 0.52, 11, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ---------- faces for things ----------
  function face(ctx, x, y, s, { open = 0, mood = 'neutral', look = 1, blink = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const ex = 15, ey = -6;
    ctx.fillStyle = C.ink;
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.translate(sd * ex, ey);
      if (mood === 'sad') { ctx.beginPath(); ctx.ellipse(look * 2, 2, 5.5, 7 * (1 - blink), 0, 0, 7); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8 * sd, -14); ctx.lineTo(7 * sd, -9); ctx.stroke(); }
      else if (mood === 'smug') { ctx.beginPath(); ctx.ellipse(look * 2, 2, 6, 3.5, 0, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(8, -4); ctx.stroke(); }
      else { ctx.beginPath(); ctx.ellipse(look * 2, 0, 6, 8 * (1 - 0.9 * blink), 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(look * 2 + 2, -3, 2, 0, 7); ctx.fill(); ctx.fillStyle = C.ink; }
      ctx.restore();
    }
    // mouth
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    if (open > 0.08) {
      ctx.fillStyle = '#6B1F2A'; ctx.beginPath(); ctx.ellipse(0, 13, 8 + 3 * open, 2 + 9 * open, 0, 0, 7); ctx.fill(); ctx.stroke();
    } else if (mood === 'sad') { ctx.beginPath(); ctx.arc(0, 20, 8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    else if (mood === 'smug') { ctx.beginPath(); ctx.moveTo(-9, 12); ctx.quadraticCurveTo(2, 18, 11, 9); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0, 8, 8, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
    ctx.restore();
  }
  const blinkAt = (t, seed) => { const p = (t + seed * 0.37) % 3.1; return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0; };
  function outline(ctx, w = 6) { ctx.lineWidth = w; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke(); }

  // each thing is drawn with its feet at (0,0); returns the face anchor
  const THINGS = {
    house(ctx) {
      ctx.fillStyle = '#E9824F'; ctx.beginPath(); ctx.roundRect(-80, -150, 160, 150, 10); ctx.fill(); outline(ctx);
      ctx.fillStyle = '#9E3D2B'; ctx.beginPath(); ctx.moveTo(-100, -140); ctx.lineTo(0, -235); ctx.lineTo(100, -140); ctx.closePath(); ctx.fill(); outline(ctx);
      ctx.fillStyle = '#6B4226'; ctx.beginPath(); ctx.roundRect(-22, -60, 44, 60, 6); ctx.fill(); outline(ctx, 4);
      // key in its hand-less side
      ctx.save(); ctx.translate(92, -60); ctx.rotate(0.4); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill(); outline(ctx, 3); ctx.fillRect(10, -4, 34, 8); ctx.restore();
      return { fx: 0, fy: -100, fs: 1.25, top: -235 };
    },
    car(ctx) {
      ctx.fillStyle = '#3E7CC9'; ctx.beginPath(); ctx.roundRect(-105, -95, 210, 70, 26); ctx.fill(); outline(ctx);
      ctx.beginPath(); ctx.moveTo(-60, -92); ctx.quadraticCurveTo(-45, -150, 0, -150); ctx.quadraticCurveTo(45, -150, 62, -92); ctx.closePath(); ctx.fill(); outline(ctx);
      ctx.fillStyle = '#CFE6F5'; ctx.beginPath(); ctx.moveTo(-42, -95); ctx.quadraticCurveTo(-34, -135, 0, -136); ctx.quadraticCurveTo(34, -135, 44, -95); ctx.closePath(); ctx.fill(); outline(ctx, 4);
      ctx.fillStyle = C.ink; for (const x of [-62, 62]) { ctx.beginPath(); ctx.arc(x, -24, 24, 0, 7); ctx.fill(); ctx.fillStyle = '#9AA'; ctx.beginPath(); ctx.arc(x, -24, 9, 0, 7); ctx.fill(); ctx.fillStyle = C.ink; }
      return { fx: 0, fy: -112, fs: 1.05, top: -150 };
    },
    umbrella(ctx, t) {
      ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(0, -20); ctx.arc(-16, -20, 16, 0, Math.PI); ctx.stroke();
      ctx.fillStyle = '#7B4FB8'; ctx.beginPath(); ctx.moveTo(-110, -150);
      ctx.quadraticCurveTo(-100, -245, 0, -250); ctx.quadraticCurveTo(100, -245, 110, -150);
      for (let i = 0; i < 4; i++) { const x0 = 110 - i * 55; ctx.quadraticCurveTo(x0 - 27, -175, x0 - 55, -150); }
      ctx.closePath(); ctx.fill(); outline(ctx);
      return { fx: 0, fy: -192, fs: 1.0, top: -250 };
    },
    bag(ctx) {
      // baguette + leaves sticking out
      ctx.save(); ctx.rotate(-0.25); ctx.fillStyle = '#E0A85A'; ctx.beginPath(); ctx.roundRect(-30, -260, 34, 140, 17); ctx.fill(); outline(ctx, 4); ctx.restore();
      ctx.fillStyle = '#4FA35B'; ctx.beginPath(); ctx.ellipse(48, -190, 22, 38, 0.4, 0, 7); ctx.fill(); outline(ctx, 4);
      ctx.fillStyle = '#F4D35E'; ctx.beginPath(); ctx.arc(10, -185, 26, 0, 7); ctx.fill(); outline(ctx, 4); // cheese
      ctx.fillStyle = '#C89B63'; ctx.beginPath(); ctx.moveTo(-80, -175); ctx.lineTo(80, -175); ctx.lineTo(70, 0); ctx.lineTo(-70, 0); ctx.closePath(); ctx.fill(); outline(ctx);
      ctx.fillStyle = '#B0844F'; ctx.fillRect(-80, -175, 160, 16);
      return { fx: 0, fy: -95, fs: 1.15, top: -265 };
    },
    phone(ctx) {
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(-58, -210, 116, 210, 22); ctx.fill();
      ctx.fillStyle = '#8FD3F4'; ctx.beginPath(); ctx.roundRect(-48, -196, 96, 176, 14); ctx.fill();
      ctx.fillStyle = C.ink; ctx.fillRect(-15, -204, 30, 5);
      // signal bars
      for (let i = 0; i < 4; i++) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-36 + i * 10, -168 - i * 6, 7, 10 + i * 6); }
      return { fx: 0, fy: -100, fs: 1.0, top: -210 };
    },
    tvs(ctx, t) {
      const one = (dx, dy, s, seed) => {
        ctx.save(); ctx.translate(dx, dy); ctx.scale(s, s);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, -92); ctx.lineTo(-30, -120); ctx.moveTo(14, -92); ctx.lineTo(30, -120); ctx.stroke();
        ctx.fillStyle = '#5A5F6B'; ctx.beginPath(); ctx.roundRect(-55, -92, 110, 82, 12); ctx.fill(); outline(ctx, 5);
        ctx.fillStyle = '#A9E5C8'; ctx.beginPath(); ctx.roundRect(-44, -83, 88, 62, 8); ctx.fill();
        ctx.fillStyle = C.ink; ctx.fillRect(-30, -10, 10, 10); ctx.fillRect(20, -10, 10, 10);
        ctx.restore();
      };
      one(-70, 0, 0.85, 1); one(70, 0, 0.85, 2); one(0, -6, 1.0, 3);
      return { fx: 0, fy: -55, fs: 0.85, top: -125, faces: [[-70, -45, 0.72], [70, -45, 0.72], [0, -55, 0.85]] };
    },
    gym(ctx) {
      ctx.fillStyle = '#E8E8EE'; ctx.beginPath(); ctx.roundRect(-75, -200, 150, 200, 16); ctx.fill(); outline(ctx);
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.roundRect(-75, -200, 150, 48, [16, 16, 0, 0]); ctx.fill(); outline(ctx, 4);
      UI.text(ctx, 'GYM', 0, -166, { size: 30, weight: 900, color: '#fff', align: 'center', spacing: 3 });
      // dumbbell
      ctx.fillStyle = C.ink; ctx.fillRect(-38, -38, 76, 8); ctx.fillRect(-46, -50, 14, 32); ctx.fillRect(32, -50, 14, 32);
      return { fx: 0, fy: -100, fs: 1.0, top: -200 };
    },
    tv(ctx) {
      ctx.save(); ctx.scale(1.35, 1.35);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, -92); ctx.lineTo(-30, -122); ctx.moveTo(14, -92); ctx.lineTo(30, -122); ctx.stroke();
      ctx.fillStyle = '#5A5F6B'; ctx.beginPath(); ctx.roundRect(-60, -92, 120, 86, 12); ctx.fill(); outline(ctx, 5);
      ctx.fillStyle = '#A9E5C8'; ctx.beginPath(); ctx.roundRect(-48, -83, 96, 64, 8); ctx.fill();
      ctx.fillStyle = C.ink; ctx.fillRect(-34, -6, 12, 6); ctx.fillRect(22, -6, 12, 6);
      ctx.restore();
      // a little red badge: "renews"
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(70, -120, 22, 0, 7); ctx.fill(); outline(ctx, 3);
      UI.text(ctx, '↻', 70, -110, { size: 30, weight: 900, color: '#fff', align: 'center' });
      return { fx: 0, fy: -70, fs: 1.0, top: -165 };
    },
    fee(ctx) {
      // a stiff banknote in a tie
      ctx.save(); ctx.rotate(-0.04);
      ctx.fillStyle = '#9CCB8E'; ctx.beginPath(); ctx.roundRect(-70, -210, 140, 205, 10); ctx.fill(); outline(ctx);
      ctx.strokeStyle = '#5E8F55'; ctx.lineWidth = 4; ctx.strokeRect(-56, -196, 112, 177);
      UI.text(ctx, 'FEE', 0, -160, { size: 34, weight: 900, color: '#2F5D2A', align: 'center', spacing: 3 });
      ctx.restore();
      ctx.fillStyle = '#D7263D'; ctx.beginPath(); ctx.moveTo(-12, -62); ctx.lineTo(12, -62); ctx.lineTo(18, -20); ctx.lineTo(0, -4); ctx.lineTo(-18, -20); ctx.closePath(); ctx.fill(); outline(ctx, 3);
      ctx.fillStyle = '#A51D2E'; ctx.beginPath(); ctx.moveTo(-14, -74); ctx.lineTo(14, -74); ctx.lineTo(9, -60); ctx.lineTo(-9, -60); ctx.closePath(); ctx.fill(); outline(ctx, 3);
      return { fx: 0, fy: -118, fs: 1.05, top: -215 };
    },
    low(ctx) {
      // a small round fee stamp
      ctx.fillStyle = '#FF6B6B'; ctx.beginPath(); ctx.arc(0, -62, 60, 0, 7); ctx.fill(); outline(ctx);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -62, 48, 0, 7); ctx.stroke();
      ctx.save(); ctx.translate(0, -100); UI.card(ctx, -46, -14, 92, 26, 6, { fill: '#fff' }); UI.text(ctx, 'LOW', 0, 6, { size: 20, weight: 900, color: '#B3121F', align: 'center', spacing: 2 }); ctx.restore();
      return { fx: 0, fy: -52, fs: 0.8, top: -122 };
    },
    coffee(ctx) {
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-34, -90); ctx.lineTo(34, -90); ctx.lineTo(26, 0); ctx.lineTo(-26, 0); ctx.closePath(); ctx.fill(); outline(ctx, 5);
      ctx.fillStyle = '#8B5A3C'; ctx.beginPath(); ctx.roundRect(-40, -104, 80, 18, 6); ctx.fill(); outline(ctx, 5);
      ctx.fillStyle = '#C79A6B'; ctx.fillRect(-31, -62, 62, 26);
      return { fx: 0, fy: -48, fs: 0.62, top: -104 };
    },
    chips(ctx) {
      ctx.fillStyle = '#F2B33D'; ctx.beginPath(); ctx.moveTo(-40, -100); ctx.lineTo(40, -100); ctx.lineTo(46, 0); ctx.lineTo(-46, 0); ctx.closePath(); ctx.fill(); outline(ctx, 5);
      ctx.fillStyle = C.red; ctx.fillRect(-40, -68, 82, 18);
      return { fx: 0, fy: -34, fs: 0.6, top: -100 };
    },
    box(ctx) {
      ctx.fillStyle = '#D9A066'; ctx.beginPath(); ctx.roundRect(-50, -70, 100, 70, 6); ctx.fill(); outline(ctx, 5);
      ctx.fillStyle = '#B57D45'; ctx.fillRect(-8, -70, 16, 70);
      return { fx: 0, fy: -34, fs: 0.6, top: -70 };
    },
    receipt(ctx) {
      ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-32, -110);
      for (let i = 0; i <= 8; i++) ctx.lineTo(-32 + i * 8, -110 - (i % 2) * 8);
      ctx.lineTo(32, 0); for (let i = 8; i >= 0; i--) ctx.lineTo(-32 + i * 8, (i % 2) * -8); ctx.closePath(); ctx.fill(); outline(ctx, 4);
      ctx.fillStyle = '#B9C2BE'; for (let i = 0; i < 4; i++) ctx.fillRect(-20, -86 + i * 14, 40, 5);
      return { fx: 0, fy: -30, fs: 0.55, top: -115 };
    },
    candy(ctx) {
      ctx.fillStyle = '#E85D9B'; ctx.beginPath(); ctx.ellipse(0, -40, 40, 34, 0, 0, 7); ctx.fill(); outline(ctx, 5);
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 38, -40); ctx.lineTo(sd * 66, -62); ctx.lineTo(sd * 66, -18); ctx.closePath(); ctx.fill(); outline(ctx, 4); }
      return { fx: 0, fy: -40, fs: 0.6, top: -74 };
    },
  };

  function thing(ctx, kind, x, y, { s = 1, t = 0, open = 0, mood = 'neutral', rot = 0, alpha = 1, look = 1, seed = 1, sx = 1, sy = 1 } = {}) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sx, s * sy);
    // shadow
    ctx.fillStyle = 'rgba(60,40,20,0.18)'; ctx.beginPath(); ctx.ellipse(0, 4, 90, 14, 0, 0, 7); ctx.fill();
    const a = THINGS[kind](ctx, t);
    const b = blinkAt(t, seed);
    if (a.faces) a.faces.forEach((f, i) => face(ctx, f[0], f[1], f[2], { open: open * (i === 2 ? 1 : 0.8), mood, look, blink: blinkAt(t, seed + i) }));
    else face(ctx, a.fx, a.fy, a.fs, { open, mood, look, blink: b });
    ctx.restore();
    return { top: y + a.top * s, x };
  }

  // ---------- speech bubbles ----------
  function bubble(ctx, text, x, y, { a = 1, tail = 'down', tx = 0, maxW = 520, size = 46, fill = '#FFFFFF', color = C.ink, bold = 800 } = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const s = 0.85 + 0.15 * backOut(Math.min(1, a));
    ctx.translate(x, y); ctx.scale(s, s);
    const words = text.split(' '); const lines = []; let line = '';
    for (const w of words) { const tryL = line ? line + ' ' + w : w; if (UI.measure(ctx, tryL, size, bold) > maxW && line) { lines.push(line); line = w; } else line = tryL; }
    lines.push(line);
    const lw = Math.max(...lines.map((l) => UI.measure(ctx, l, size, bold)));
    const bw = lw + 60, bh = lines.length * size * 1.2 + 38;
    ctx.fillStyle = fill; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-bw / 2, -bh, bw, bh, 28); ctx.fill(); ctx.stroke();
    // tail
    ctx.beginPath(); ctx.moveTo(tx - 16, -3); ctx.lineTo(tx + 6, 30); ctx.lineTo(tx + 18, -3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx - 16, 0); ctx.lineTo(tx + 6, 30); ctx.lineTo(tx + 18, 0); ctx.stroke();
    ctx.fillStyle = fill; ctx.fillRect(tx - 14, -8, 30, 10);
    lines.forEach((l, i) => UI.text(ctx, l, 0, -bh + 19 + size * 0.95 + i * size * 1.2, { size, weight: bold, color, align: 'center' }));
    ctx.restore();
  }

  // ---------- the top panel: balance + clock ----------
  function balanceAt(t) {
    let v = S.START, last = -1;
    for (const b of BEATS) {
      if (b.swarm) {
        for (const it of swarmItems) if (t >= it.t) { v = it.after; last = it.t; }
      } else if (t >= b.pay) { v = b.after; last = b.pay; }
    }
    return { v, last };
  }
  function clockAt(t) { let mnt = 0; for (const x of minutes) if (t >= x.t) mnt = x.v; return mnt; }
  function panel(ctx, t) {
    const x = 70, y = 240, w = 860, h = 385;
    UI.card(ctx, x, y, w, h, 40, { fill: C.paper });
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.stroke();
    // title: hook -> question
    const sw = win(t, ev.title - 0.15, ev.title + 0.15);
    const tA = 1 - sw, tB = sw;
    if (tA > 0) { ctx.save(); ctx.globalAlpha *= tA; UI.text(ctx, `Payday, 9:0${clockAt(t)} a.m.`, x + w / 2, y + 80, { size: 60, weight: 900, color: C.ink, align: 'center' }); ctx.restore(); }
    if (tB > 0) { ctx.save(); ctx.globalAlpha *= tB; const p = 0.9 + 0.1 * backOut(tB); ctx.translate(x + w / 2, y + 80); ctx.scale(p, p); UI.text(ctx, 'Which one would you bounce?', 0, 0, { size: 52, weight: 900, color: C.red, align: 'center' }); ctx.restore(); }
    // clock chip
    const mm = clockAt(t);
    const lg = win(t, ev.ask, ev.ask + 0.3);
    if (lg > 0) { ctx.save(); ctx.globalAlpha *= lg; UI.card(ctx, x + w / 2 - 260, y + 102, 520, 60, 30, { fill: C.green }); UI.text(ctx, 'tanukio  ·  scan the small ones', x + w / 2, y + 143, { size: 32, weight: 800, color: '#FFFFFF', align: 'center' }); ctx.restore(); }

    UI.text(ctx, 'In the account', x + w / 2, y + 208, { size: 36, weight: 700, color: C.muted, align: 'center' });
    const { v, last } = balanceAt(t);
    const p = last > 0 ? Math.max(0, 1 - (t - last) / 0.18) : 0;
    const low = v < 100;
    ctx.save(); ctx.translate(x + w / 2, y + 312); ctx.scale(1 + 0.08 * p, 1 + 0.08 * p);
    UI.text(ctx, '€' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), 0, 0, { size: 132, weight: 900, color: low ? C.red : C.green, align: 'center' });
    ctx.restore();
    // drain bar
    const bx = x + 70, bw = w - 140, by = y + 342;
    ctx.fillStyle = '#E4E8E6'; ctx.beginPath(); ctx.roundRect(bx, by, bw, 18, 9); ctx.fill();
    ctx.fillStyle = low ? C.red : C.green; ctx.beginPath(); ctx.roundRect(bx, by, Math.max(18, bw * v / S.START), 18, 9); ctx.fill();
  }

  // ---------- the queue ----------
  // each payer's x over time: it stands in its slot, steps up when the one in front leaves, then walks into the door
  const ORDER = BEATS.filter((b) => !b.swarm);
  function slotOf(i, t) { // how many payers in front of payer i are still in the queue
    let ahead = 0;
    for (let j = 0; j < i; j++) { const b = BEATS[j]; ahead += 1 - easeIO(win(t, b.shift, b.shift + 0.4)); }
    return ahead;
  }
  const hopY = (t, t0, t1, amp) => { if (t < t0 || t > t1) return 0; const k = (t - t0) / (t1 - t0); return -amp * Math.abs(Math.sin(Math.PI * k * 2)); };

  function queue(ctx, t) {
    // back to front so the front one is drawn last
    const items = [];
    BEATS.forEach((b, i) => {
      if (b.swarm) return;
      let slot = slotOf(i, t);
      if (i > swarm.i) slot += 2.6 * (1 - easeIO(win(t, swarm.shift, swarm.shift + 0.4)));
      let x = FRONT - slot * GAP, y = FLOOR - slot * 40, s = 1.15 * Math.pow(0.86, slot), alpha = 1, rot = 0;
      // stepping hop while the queue moves
      for (let j = 0; j < i; j++) y += hopY(t, BEATS[j].shift, BEATS[j].shift + 0.4, 18);
      if (t >= b.pay) { // walk into the door
        const k = easeIO(win(t, b.pay, b.payEnd));
        x = lerp(FRONT, DOOR.x + DOOR.w / 2, k); y = lerp(FLOOR, DOOR.y + DOOR.h - 6, k) + hopY(t, b.pay, b.payEnd, b.slip ? 8 : 30);
        s = lerp(1.15, 0.6, k); alpha = 1 - win(t, b.payEnd - 0.12, b.payEnd);
      }
      if (alpha <= 0 || x < -200) return;
      const tk = talking(t, b.id);
      let mood = 'neutral';
      if (b.id === 'gym' && t > b.tan0 + 0.1) mood = 'sad';
      if (['tv', 'phone', 'umbrella', 'low', 'fee'].includes(b.id)) mood = 'smug';
      if (tk) y -= 6 * tk.open;
      items.push({ i, kind: b.kind, x, y, s, alpha, mood, open: tk ? tk.open : 0, z: x });
    });
    // the swarm waits behind the gym card, as a pile, then rushes in
    swarmItems.forEach((it) => {
            const baseSlot = slotOf(swarm.i, t) + 0.15;
      const bs = Math.pow(0.86, baseSlot); const col = it.k % 5, row = Math.floor(it.k / 5); let x = FRONT - baseSlot * GAP + 10 - col * 64 - row * 20, y = FLOOR - baseSlot * 40 - row * 62 - it.y * 10, s = 1.55 * bs * it.s, alpha = 1;
      const start = it.t - 0.32;
      if (t >= start) {
        const k = easeIO(win(t, start, it.t));
        x = lerp(x, DOOR.x + DOOR.w / 2, k); y = lerp(y, DOOR.y + DOOR.h - 6, k) + hopY(t, start, it.t, 40);
        s = lerp(s, 0.7, k); alpha = 1 - win(t, it.t - 0.06, it.t);
      }
      if (alpha <= 0 || x < -150) return;
      const tk = talking(t, 'swarm');
      items.push({ kind: it.kind, x, y, s, alpha, mood: 'smug', open: tk ? tk.open * (0.6 + 0.4 * ((it.k * 7) % 3) / 2) : 0, z: x, seed: it.seed });
    });
    items.sort((a, b) => a.y - b.y || a.z - b.z);
    for (const it of items) it.top = thing(ctx, it.kind, it.x, it.y, { s: it.s, t, open: it.open, mood: it.mood, alpha: it.alpha, rot: it.rot || 0, seed: it.seed || it.i || 1, look: 1 }).top;
    return items;
  }

  // ---------- the tanuki bouncer ----------
  function tanuki(ctx, t) {
    const tk = talking(t, 'tanuki');
    let pose = 'crossed', expr = 'deadpan', look = -0.6, mouth;
    if (tk) mouth = { open: 0.15 + 0.85 * tk.open, wide: 0.4 };
    const line = tk && tk.v.key;
    if (t < ev.doorOpen) { pose = 'point'; look = -0.2; }
    if (line === 't28') { pose = 'point'; look = 0.6; expr = 'sly'; }
    let handL; if (t >= ev.notYou - 0.1 && t < low.pay + 0.15) { pose = 'crossed'; handL = [-300, -380]; expr = 'deadpan'; look = -0.8; }
    if (t >= low.pay + 0.15 && t < ev.slam + 0.2) { pose = 'crossed'; expr = 'disappointed'; look = 0.7; }
    if (t >= ev.slam + 0.2) { pose = 'shrug'; expr = 'sly'; look = 0.4; }
    // a nod for "Rent." / "Car payment." (no line)
    let rot = 0;
    for (const b of BEATS.slice(0, 2)) rot += 0.03 * Math.sin(Math.PI * win(t, b.pay - 0.1, b.pay + 0.3));
    const r = Ch.tanuki(ctx, { x: TAN.x, y: TAN.y, s: TAN.s, expr, pose, look, mouth, rot, blink: blinkAt(t, 9), handL, gripL: handL ? 'open' : undefined });
    return r;
  }

  function logo(ctx, t) {
    const a = win(t, ev.ask, ev.ask + 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    UI.card(ctx, W / 2 - 330, 650, 660, 74, 37, { fill: C.green }); UI.text(ctx, 'tanukio  ·  scan the small ones', W / 2, 700, { size: 36, weight: 800, color: '#FFFFFF', align: 'center' });
    ctx.restore();
  }

  function bigAsk(ctx, t) {
    const a = win(t, ev.ask - 0.05, ev.ask + 0.25); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; const p = 0.85 + 0.15 * backOut(a);
    ctx.translate(W / 2, 760); ctx.scale(p, p);
    UI.card(ctx, -440, -70, 880, 140, 36, { fill: '#FFFFFF' });
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-440, -70, 880, 140, 36); ctx.stroke();
    UI.text(ctx, 'Which one would you bounce?', 0, 22, { size: 62, weight: 900, color: C.red, align: 'center' });
    ctx.restore();
  }
  function endCard(ctx, t) {
    const a = easeOut(win(t, ev.card, ev.card + 0.3)); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, H);
    const p = 0.92 + 0.08 * backOut(a); ctx.translate(W / 2, 820); ctx.scale(p, p);
    UI.text(ctx, 'No receipt?', 0, 0, { size: 110, weight: 900, color: '#FFFFFF', align: 'center' });
    UI.text(ctx, 'No entry.', 0, 130, { size: 110, weight: 900, color: C.gold, align: 'center' });
    UI.text(ctx, 'tanukio', 0, 290, { size: 64, weight: 900, color: '#FFFFFF', align: 'center', spacing: 2 });
    UI.card(ctx, -300, 340, 600, 100, 50, { fill: '#FFFFFF' }); UI.text(ctx, 'Free on Google Play', 0, 407, { size: 50, weight: 800, color: C.green, align: 'center' });
    ctx.restore();
  }
  Studio.film({
    duration: S.DURATION,
    fadeOut: 0.0,
    draw(ctx, t) {
      const shk = t >= ev.slam ? U.pulse(t, ev.slam, 12) * 16 : 0; ctx.save(); ctx.translate(shk * Math.sin(t * 90), shk * 0.6 * Math.cos(t * 70) + 10); ctx.translate(560, 1480); ctx.scale(1.28, 1.28); ctx.translate(-560, -1480);
      room(ctx, t);
      door(ctx, t);
      const items = queue(ctx, t);
      doorPanel(ctx, t);
      sign(ctx);
      tanuki(ctx, t);
      // bubbles: the speaker's bubble above it
      for (const b of BEATS) {
        const bb = bubbleOf(t, b.id); if (!bb) continue;
        if (b.swarm) bubble(ctx, bb.v.text, 330, 1110, { a: bb.a, tx: -40, size: 44, maxW: 380 });
        else bubble(ctx, bb.v.text, 330, 1170 - (['umbrella', 'bag', 'house', 'phone', 'gym', 'fee'].includes(b.id) ? 50 : 0), { a: bb.a, tx: 10, size: 44, maxW: 360 });
      }
      const tb = bubbleOf(t, 'tanuki');
      if (tb && tb.v.key !== 't10') bubble(ctx, tb.v.text, 540, 1000, { a: tb.a, tx: 20, size: 44, fill: C.green, color: '#FFFFFF', maxW: 680 });
      ctx.restore();
      panel(ctx, t);
      endCard(ctx, t);
    },
  });
})();
