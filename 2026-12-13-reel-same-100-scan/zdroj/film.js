// THE FILM (9:16): "Same €100 left this month. Only one scans his receipts."
// Top: tanuki (code, v13) + the real Tanukio Remaining card; bottom: the owl (sprites) with a "€?" tag.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, BEAT, ev, clock } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  const C = { bg: '#F7F3EA', p1: '#E6F3EC', p2: '#ECE9F3', green: '#0F6B52', ink: '#10231C', muted: '#5E6F68', red: '#D23B3B', white: '#FFFFFF', cake: '#F4B6C2', cream: '#FFF4E6', sponge: '#E8B77A' };
  const IMG = {};
  const tw = (t, a, b, e = ease.outCubic) => e(clamp((t - a) / (b - a), 0, 1));
  const P1 = { x: 30, y: 400, w: 1020, h: 560 }, P2 = { x: 30, y: 975, w: 1020, h: 560 };
  const CX = 470;
  function txt(ctx, s, x, y, { size = 60, font = 'IX', color = C.ink, align = 'center', alpha = 1 } = {}) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y); ctx.restore();
  }
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 3) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
  const valAt = (t) => { let v = S.remaining[0][1], tt = -9; for (const [a, b] of S.remaining) if (t >= a) { v = b; tt = a; } return [v, tt]; };

  function headline(ctx, t) {
    if (t >= ev.end) return;
    const rev = t >= ev.reveal;
    const p = rev ? tw(t, ev.reveal, ev.reveal + 0.25, ease.outBack) : 1;
    ctx.save(); ctx.translate(CX, 300); ctx.scale(0.85 + 0.15 * p, 0.85 + 0.15 * p);
    if (!rev) { txt(ctx, 'Same €100 left this month.', 0, -6, { size: 66 }); txt(ctx, 'Only one scans his receipts.', 0, 64, { size: 46, color: C.green }); }
    else { txt(ctx, 'Only one knew', 0, -6, { size: 70 }); txt(ctx, 'what was left.', 0, 70, { size: 70, color: C.green }); }
    ctx.restore();
  }
  function panel(ctx, P, fill) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.06)'; ctx.shadowBlur = 20; rr(ctx, P.x, P.y, P.w, P.h, 40, fill); ctx.restore(); }

  // the real Home "Remaining" card (cropped screenshot), number redrawn in Roboto
  function card(ctx, t, x, y, w) {
    const img = IMG.card; if (!img) return;
    const k = w / img.width, h = img.height * k;
    const [v, tv] = valAt(t), pu = pulse(t, tv, 7);
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(1 + 0.07 * pu, 1 + 0.07 * pu); ctx.translate(-w / 2, -h / 2);
    ctx.shadowColor = 'rgba(15,60,45,0.18)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    ctx.beginPath(); ctx.roundRect(0, 0, w, h, 40 * k); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.save(); ctx.clip(); ctx.drawImage(img, 0, 0, w, h); ctx.restore();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(40 * k, 100 * k, 600 * k, 125 * k);
    ctx.font = `${92 * k}px DM`; ctx.letterSpacing = `${-1.5 * k}px`; ctx.fillStyle = pu > 0.3 ? C.green : 'rgb(30,32,28)'; ctx.textAlign = 'left'; ctx.fillText('€' + v, 47 * k, 185 * k); ctx.letterSpacing = '0px';
    if (t >= ev.reveal && t < ev.end) { ctx.strokeStyle = C.green; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-8, -8, w + 16, h + 16, 40 * k + 8); ctx.stroke(); }
    ctx.restore();
    return h;
  }
  // the owl's tag: same size, but he only knows "€?"
  function owlTag(ctx, t, x, y, w, h) {
    let v = '€100', col = C.ink, tv = -9;
    if (t >= ev.owlQ) { v = '€?'; col = '#8A8F9C'; tv = ev.owlQ; }
    if (t >= ev.reveal) { v = '−€3.91'; col = C.red; tv = ev.reveal; }
    const pu = pulse(t, tv, 7);
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(1 + 0.1 * pu, 1 + 0.1 * pu); ctx.rotate(t >= ev.reveal ? -0.03 : 0);
    ctx.shadowColor = 'rgba(0,0,0,0.12)'; ctx.shadowBlur = 20; rr(ctx, -w / 2, -h / 2, w, h, 22, C.white); ctx.shadowColor = 'transparent';
    txt(ctx, t >= ev.reveal ? 'Reality:' : 'In his head:', -w / 2 + 30, -h / 2 + 52, { size: 30, font: 'IB', color: C.muted, align: 'left' });
    txt(ctx, v, -w / 2 + 28, h / 2 - 34, { size: 100, color: col, align: 'left' });
    ctx.restore();
  }
  function paperReceipt(ctx, x, y, s, rot, amount) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(0,0,0,0.15)'; ctx.shadowBlur = 12; ctx.fillStyle = C.white;
    ctx.beginPath(); ctx.moveTo(-70, -100); ctx.lineTo(70, -100); for (let i = 0; i <= 7; i++) ctx.lineTo(70 - i * 20, 100 + (i % 2 ? -10 : 0)); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#C9CED8'; for (let i = 0; i < 5; i++) ctx.fillRect(-50, -70 + i * 22, 70 + (i * 23) % 30, 8);
    txt(ctx, amount, 0, 70, { size: 34, color: C.ink });
    ctx.restore();
  }
  function cake(ctx, x, y, s, { slice = 0, tag = null, tagCol = C.ink } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#DCD3C4'; ctx.beginPath(); ctx.ellipse(0, 6, 120, 22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C.sponge; ctx.beginPath(); ctx.ellipse(0, 0, 100, 22, 0, 0, 7); ctx.fill(); ctx.fillRect(-100, -80, 200, 80);
    ctx.fillStyle = C.cake; ctx.beginPath(); ctx.ellipse(0, -80, 100, 24, 0, 0, 7); ctx.fill(); ctx.fillRect(-100, -80, 200, 22);
    ctx.fillStyle = C.cream; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-80 + i * 40, -88, 12, 0, 7); ctx.fill(); }
    ctx.fillStyle = C.red; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-80 + i * 40, -102, 9, 0, 7); ctx.fill(); }
    if (slice > 0) { ctx.fillStyle = '#F7F3EA'; ctx.globalAlpha = slice; ctx.beginPath(); ctx.moveTo(10, -40); ctx.lineTo(100, -100); ctx.lineTo(100, 30); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
    if (tag) { rr(ctx, -64, -190, 128, 54, 14, C.white, tagCol, 4); txt(ctx, tag, 0, -151, { size: 34, color: tagCol }); }
    ctx.restore();
  }
  function sliceProp(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = C.sponge; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, -30); ctx.lineTo(40, 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.cake; ctx.fillRect(-40, -12, 80, 12); ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(20, -40, 9, 0, 7); ctx.fill();
    ctx.restore();
  }
  function phone(ctx, img, cx, cy, h) {
    const sh = h - 24, k = sh / img.height, sw = img.width * k, w = sw + 24;
    rr(ctx, cx - w / 2, cy - h / 2, w, h, 64, '#121614');
    ctx.save(); ctx.beginPath(); ctx.roundRect(cx - sw / 2, cy - sh / 2, sw, sh, 52); ctx.clip(); ctx.drawImage(img, cx - sw / 2, cy - sh / 2, sw, sh); ctx.restore();
    return { x: cx - sw / 2, y: cy - sh / 2, k };
  }
  function highlight(ctx, m, t, t0, [x0, y0, x1, y1]) {
    if (t < t0) return;
    const p = tw(t, t0, t0 + 0.25, ease.outBack), pu = pulse(t, t0, 6);
    const x = m.x + x0 * m.k, y = m.y + y0 * m.k, w = (x1 - x0) * m.k, h = (y1 - y0) * m.k;
    ctx.save(); ctx.strokeStyle = C.green; ctx.lineWidth = 8 + 6 * pu; ctx.globalAlpha = clamp(p, 0, 1); ctx.beginPath(); ctx.roundRect(x - 8, y - 8, w + 16, h + 16, 20); ctx.stroke();
    const bx = x + w + 2, by = y - 2, r = 26 * p; ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill();
    ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx - 11 * p, by); ctx.lineTo(bx - 3 * p, by + 9 * p); ctx.lineTo(bx + 12 * p, by - 9 * p); ctx.stroke();
    ctx.restore();
  }
  function sprite(ctx, name, cx, bottom, h) { const im = IMG[name]; if (!im) return; const w = im.width * h / im.height; ctx.drawImage(im, cx - w / 2, bottom - h, w, h); }

  function topPanel(ctx, t) {
    panel(ctx, P1, C.p1);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P1.x, P1.y, P1.w, P1.h, 40); ctx.clip();
    const floor = P1.y + P1.h - 30;
    const inScan = t >= ev.scanIn - 0.15 && t < ev.back + 0.2;
    // tanuki
    let o = { expr: 'confident', pose: 'neutral' };
    if (t >= ev.land && t < ev.scanIn) o = { expr: 'sly', pose: 'hold', prop: (c, [x, y]) => { c.fillStyle = '#1B1A1F'; c.beginPath(); c.roundRect(x - 36, y - 70, 72, 130, 12); c.fill(); c.fillStyle = '#E3F4EC'; c.fillRect(x - 28, y - 60, 56, 108); } };
    if (t >= ev.bakery) o = { expr: 'sly', pose: 'point' };
    if (t >= ev.slice + 0.3) o = { expr: 'proud', pose: 'hold', prop: (c, [x, y]) => sliceProp(c, x, y, 2.0) };
    if (t >= ev.reveal) o = { expr: 'proud', mouth: 'smile', pose: 'hold', prop: (c, [x, y]) => sliceProp(c, x, y, 2.0) };
    Ch.tanuki(ctx, { x: 220, y: floor - (t >= ev.reveal && t < ev.end ? 10 * Math.abs(Math.sin((t - ev.reveal) * 6.28)) : 0), s: 0.6, blink: (t % 2.9) < 0.12 ? 1 : 0, ...o });
    card(ctx, t, 430, P1.y + 36, 500);
    // receipt falls, then is snapped
    if (t >= ev.land && t < ev.snap + 0.3) {
      const f = tw(t, ev.land, ev.land + 0.45, ease.outBounce);
      paperReceipt(ctx, 620, lerp(P1.y - 120, P1.y + 360, f), 1.1 * (1 - tw(t, ev.snap, ev.snap + 0.3)), -0.1, '€48.70');
    }
    if (t >= ev.land2 && t < ev.scanIn + 0.2) {
      const f = tw(t, ev.land2, ev.land2 + 0.45, ease.outBounce);
      paperReceipt(ctx, 640, lerp(P1.y - 120, P1.y + 360, f), 1.1, 0.08, '€25.31');
    }
    // bakery
    if (t >= ev.bakery) {
      const f = tw(t, ev.bakery, ev.bakery + 0.35, ease.outBack);
      cake(ctx, lerp(1150, 700, f), floor - 10, 1.05, { slice: tw(t, ev.slice, ev.slice + 0.2), tag: t >= ev.slice ? null : '€29.90' });
      if (t >= ev.slice && t < ev.end) {
        const q = tw(t, ev.slice, ev.slice + 0.25, ease.outBack);
        ctx.save(); ctx.translate(700, P1.y + 300); ctx.scale(q, q); rr(ctx, -80, -30, 160, 60, 16, C.white, C.green, 5); txt(ctx, '−€5.99', 0, 13, { size: 38, color: C.green }); ctx.restore();
      }
    }
    if (inScan) {
      const z = tw(t, ev.scanIn - 0.15, ev.scanIn + 0.2) * (1 - tw(t, ev.back - 0.1, ev.back + 0.2));
      ctx.fillStyle = `rgba(230,243,236,${0.96 * z})`; ctx.fillRect(P1.x, P1.y, P1.w, P1.h);
      if (z > 0.02) {
        ctx.save(); ctx.globalAlpha = z;
        const h = 1300, cy = P1.y + P1.h / 2 + (0.5 - 0.47) * h + (1 - z) * 300;
        const m = phone(ctx, IMG.scan, 520, cy, h);
        highlight(ctx, m, t, ev.amount, [40, 552, 1040, 680]);
        highlight(ctx, m, t, ev.merchant, [40, 1136, 1040, 1250]);
        ctx.restore();
      }
    }
    if (t >= ev.snap && t < ev.snap + 0.3) { ctx.fillStyle = `rgba(255,255,255,${1 - (t - ev.snap) / 0.3})`; ctx.fillRect(P1.x, P1.y, P1.w, P1.h); }
    ctx.restore();
  }
  function bottomPanel(ctx, t) {
    panel(ctx, P2, C.p2);
    ctx.save(); ctx.beginPath(); ctx.roundRect(P2.x, P2.y, P2.w, P2.h, 40); ctx.clip();
    const floor = P2.y + P2.h - 30;
    let name = 'f_idle';
    if ((t >= ev.pocket && t < ev.pocket + 0.5) || (t >= ev.pocket2 && t < ev.pocket2 + 0.5)) name = 'f_tap';
    if (t >= ev.grab) name = 'f_cheer';
    if (t >= ev.reveal) name = 'f_shock';
    if ((t % 3.3) < 0.12 && name === 'f_idle') name = 'f_blink';
    sprite(ctx, name, 220 + (t >= ev.reveal && t < ev.end ? Math.sin(t * 38) * 5 : 0), floor, 430);
    owlTag(ctx, t, 430, P2.y + 36, 500, 226);
    if (t >= ev.land && t < ev.pocket + 0.35) {
      const f = tw(t, ev.land, ev.land + 0.45, ease.outBounce), q = tw(t, ev.pocket, ev.pocket + 0.35, ease.inCubic);
      paperReceipt(ctx, lerp(620, 260, q), lerp(lerp(P2.y - 120, P2.y + 360, f), floor - 250, q), 1.1 * (1 - 0.85 * q), -0.1 + q, '€48.70');
    }
    if (t >= ev.land2 && t < ev.pocket2 + 0.35) {
      const f = tw(t, ev.land2, ev.land2 + 0.45, ease.outBounce), q = tw(t, ev.pocket2, ev.pocket2 + 0.35, ease.inCubic);
      paperReceipt(ctx, lerp(640, 260, q), lerp(lerp(P2.y - 120, P2.y + 360, f), floor - 250, q), 1.1 * (1 - 0.85 * q), 0.08 + q, '€25.31');
    }
    if (t >= ev.bakery) {
      const f = tw(t, ev.bakery, ev.bakery + 0.35, ease.outBack), g = tw(t, ev.grab, ev.grab + 0.35, ease.inOutCubic);
      cake(ctx, lerp(lerp(1150, 700, f), 330, g), lerp(floor - 10, floor - 160, g), lerp(1.05, 0.8, g), { tag: g > 0.3 ? null : '€29.90' });
    }
    if (t >= ev.reveal) {
      const p = tw(t, ev.reveal, ev.reveal + 0.18, ease.outBack);
      ctx.save(); ctx.translate(700, P2.y + 330); ctx.rotate(-0.12); ctx.scale(1.6 - 0.6 * p, 1.6 - 0.6 * p); ctx.globalAlpha = clamp(p, 0, 1);
      rr(ctx, -210, -62, 420, 124, 18, null, C.red, 12); txt(ctx, 'DECLINED', 0, 26, { size: 76, color: C.red });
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
    ctx.save(); ctx.globalAlpha = q; phone(ctx, IMG.scan, CX + 60, 1080 + (1 - q) * 200, 600); ctx.restore();
    Ch.tanuki(ctx, { x: 190, y: 1440, s: 0.5, expr: 'proud', pose: 'wave' });
    if (t >= ev.cta) {
      const r = tw(t, ev.cta, ev.cta + 0.3, ease.outBack), pu = 0.03 * Math.sin((t - ev.cta) * 6);
      ctx.save(); ctx.translate(CX, 720); ctx.scale(r + pu, r + pu); rr(ctx, -300, -58, 600, 116, 58, C.ink); txt(ctx, 'Comment SCAN for the link', 0, 15, { size: 40, color: C.white }); ctx.restore();
    }
  }
  function scene(ctx, t) {
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    headline(ctx, t); topPanel(ctx, t); bottomPanel(ctx, t); endCard(ctx, t);
  }
  Studio.film({
    fadeOut: 0, post: { paper: 0, vignette: 0.05, grain: 0 },
    async init() {
      await Studio.loadFont('IX', 'assets/Inter-ExtraBold.otf', 800); await Studio.loadFont('IB', 'assets/Inter-Bold.otf', 700);
      await Studio.loadFont('DM', 'assets/DMSans-Bold.ttf', 700);
      for (const k of ['card', 'scan2', 'f_idle', 'f_shock', 'f_cheer', 'f_tap', 'f_blink']) IMG[k === 'scan2' ? 'scan' : k] = await Studio.loadImage('assets/' + k + '.png');
    },
    draw(ctx, t) {
      scene(ctx, t);
      if (t > ev.reset) { ctx.save(); ctx.globalAlpha = tw(t, ev.reset, S.DURATION - 0.07, ease.inOutQuad); scene(ctx, 0); ctx.restore(); }
    },
  });
})();
