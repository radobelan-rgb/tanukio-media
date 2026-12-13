// THE FILM (9:16): "This budget app never asks for your bank login."
// Real Tanukio screenshots (demo data) in a phone; the tanuki is drawn in code (tanuki.js v13).
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, BEAT, ev, clock } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  const CX = SAFE.x + SAFE.w / 2;
  const C = { bg: '#EEF7F2', bg2: '#D7EDE2', green: '#0F6B52', green2: '#16805F', ink: '#10231C', muted: '#5E6F68', red: '#D23B3B', bank: '#2F3B52', bankBg: '#F2F3F6', white: '#FFFFFF' };
  const IMG = {};
  const tw = (t, a, b, e = ease.outCubic) => e(clamp((t - a) / (b - a), 0, 1));
  const hop = (t, amp) => amp * Math.abs(Math.sin(Math.PI * clock.phase(t)));

  function txt(ctx, s, x, y, { size = 60, font = 'IX', color = C.ink, align = 'center', alpha = 1 } = {}) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.fillText(s, x, y); ctx.restore();
  }
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 3) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  function background(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, C.bg); g.addColorStop(1, C.bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  // headline: two lines, the second one coloured; swaps per section with a quick pop
  function headline(ctx, t) {
    let l1, l2, col2, t0;
    if (t < ev.phoneIn) { l1 = 'This budget app never asks'; l2 = 'for your bank login.'; col2 = C.red; t0 = -1; }
    else if (t < ev.home) { l1 = 'Just a photo'; l2 = 'of your receipt.'; col2 = C.green; t0 = ev.phoneIn; }
    else if (t < ev.end) { l1 = 'Scanned on your phone.'; l2 = 'No account.'; col2 = C.green; t0 = ev.home; }
    else return;
    const p = t0 < 0 ? 1 : tw(t, t0, t0 + 0.22, ease.outBack);
    ctx.save(); ctx.translate(CX, 330); ctx.scale(0.85 + 0.15 * p, 0.85 + 0.15 * p); ctx.globalAlpha = clamp(p * 1.5, 0, 1);
    txt(ctx, l1, 0, -10, { size: l1.length > 20 ? 62 : 72 });
    txt(ctx, l2, 0, 74, { size: 72, color: col2 });
    ctx.restore();
  }

  // the bank-login form (generic, no real bank)
  function bankForm(ctx, t) {
    if (t > ev.receiptIn + 0.5) return;
    const drop = tw(t, ev.nope + BEAT * 0.5, ev.receiptIn + 0.3, ease.inCubic);
    const shake = Math.sin(t * 90) * 14 * pulse(t, ev.nope, 9) * (t >= ev.nope ? 1 : 0);
    const x = CX - 330 + shake, y = 520 + drop * 1300, w = 660, h = 760;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(drop * 0.5); ctx.translate(-w / 2, -h / 2);
    ctx.shadowColor = 'rgba(20,30,50,0.18)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
    rr(ctx, 0, 0, w, h, 34, C.white); ctx.shadowColor = 'transparent';
    // bank icon
    ctx.fillStyle = C.bank; ctx.beginPath(); ctx.moveTo(w / 2 - 54, 110); ctx.lineTo(w / 2, 72); ctx.lineTo(w / 2 + 54, 110); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 4; i++) ctx.fillRect(w / 2 - 44 + i * 26, 116, 12, 40);
    ctx.fillRect(w / 2 - 56, 160, 112, 10);
    txt(ctx, 'Connect your bank', w / 2, 232, { size: 46, color: C.bank });
    const field = (label, val, fy, active) => {
      txt(ctx, label, 50, fy, { size: 28, font: 'IB', color: C.muted, align: 'left' });
      rr(ctx, 44, fy + 16, w - 88, 84, 16, C.bankBg, active ? C.bank : '#C9CED8', active ? 4 : 2);
      txt(ctx, val, 70, fy + 72, { size: 36, font: 'IB', color: C.bank, align: 'left' });
    };
    field('Online banking ID', 'j.smith1987', 300, false);
    const n = S.keys.filter((k) => t >= k.t).length;
    field('Password', '●'.repeat(n), 440, true);
    if (n < S.keys.length && (t * 2.5) % 1 < 0.6) { ctx.font = '36px IB'; const dw = ctx.measureText('●'.repeat(n)).width; ctx.fillStyle = C.bank; ctx.fillRect(72 + dw + (n ? 4 : 0), 478, 4, 40); }
    field('One-time code', '', 580, false);
    rr(ctx, 44, h - 64 - 20, w - 88, 0, 0);
    ctx.restore();
    // the cross
    if (t >= ev.nope) {
      const p1 = tw(t, ev.nope, ev.nope + 0.08, ease.linear), p2 = tw(t, ev.nope + 0.08, ev.nope + 0.16, ease.linear);
      ctx.save(); ctx.translate(shake, drop * 1300); ctx.strokeStyle = C.red; ctx.lineWidth = 34; ctx.lineCap = 'round';
      const a = [x + 60, y + 90], b = [x + w - 60, y + h - 90], c = [x + w - 60, y + 90], d = [x + 60, y + h - 90];
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(lerp(a[0], b[0], p1), lerp(a[1], b[1], p1)); ctx.stroke();
      if (p2 > 0) { ctx.beginPath(); ctx.moveTo(...c); ctx.lineTo(lerp(c[0], d[0], p2), lerp(c[1], d[1], p2)); ctx.stroke(); }
      ctx.restore();
    }
  }

  // the paper receipt, then the camera shutter
  function receipt(ctx, t) {
    if (t < ev.receiptIn || t > ev.phoneIn + 0.35) return;
    const pin = tw(t, ev.receiptIn, ev.receiptIn + 0.4, ease.outBack);
    const out = tw(t, ev.phoneIn - 0.05, ev.phoneIn + 0.35, ease.inCubic);
    const img = IMG.receipt; if (!img) return;
    const w = 600;
    const cx = CX, cy = 960 + (1 - pin) * 1100 - out * 40;
    ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(cx, cy); ctx.rotate(-0.04 * (1 - out)); ctx.scale(1 - 0.25 * out, 1 - 0.25 * out);
    ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    // crop the photo's dark table edges: show the paper only
    const sx = 150, sy = 500, sw = 1000, sh = 1220;
    const ph = w * sh / sw;
    ctx.drawImage(img, sx, sy, sw, sh, -w / 2, -ph / 2, w, ph);
    if (t >= ev.totalRing) {
      const q = tw(t, ev.totalRing, ev.totalRing + 0.2, ease.outBack), pu = pulse(t, ev.totalRing, 6);
      ctx.strokeStyle = C.green; ctx.lineWidth = 9 + 6 * pu; ctx.globalAlpha = (1 - out) * clamp(q, 0, 1);
      ctx.beginPath(); ctx.roundRect(-275 - 10 * (1 - q), 90 - 10 * (1 - q), 550 + 20 * (1 - q), 82 + 20 * (1 - q), 18); ctx.stroke();
    }
    ctx.restore();
    // viewfinder corners
    const vf = tw(t, ev.receiptIn + 0.5, ev.receiptIn + 0.75, ease.outBack) * (1 - out);
    if (vf > 0) {
      ctx.save(); ctx.globalAlpha = vf; ctx.strokeStyle = C.white; ctx.lineWidth = 12; ctx.lineCap = 'round';
      const hw = 350 * (1.15 - 0.15 * vf), hh = 500 * (1.15 - 0.15 * vf), L = 80;
      for (const [sx2, sy2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        ctx.beginPath(); ctx.moveTo(CX + sx2 * hw, 960 + sy2 * (hh - L)); ctx.lineTo(CX + sx2 * hw, 960 + sy2 * hh); ctx.lineTo(CX + sx2 * (hw - L), 960 + sy2 * hh); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // phone with a real screenshot; returns the screen mapper
  function phone(ctx, img, cx, cy, h, alpha = 1) {
    const sh = h - 24, k = sh / img.height, sw = img.width * k, w = sw + 24;
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.shadowColor = 'rgba(15,60,45,0.28)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
    rr(ctx, cx - w / 2, cy - h / 2, w, h, 64, '#121614'); ctx.shadowColor = 'transparent';
    ctx.save(); ctx.beginPath(); ctx.roundRect(cx - sw / 2, cy - sh / 2, sw, sh, 52); ctx.clip();
    ctx.drawImage(img, cx - sw / 2, cy - sh / 2, sw, sh);
    ctx.restore(); ctx.restore();
    return { x: cx - sw / 2, y: cy - sh / 2, k };
  }
  function highlight(ctx, m, t, t0, [x0, y0, x1, y1], color = C.green) {
    if (t < t0) return;
    const p = tw(t, t0, t0 + 0.25, ease.outBack), puls = pulse(t, t0, 6);
    const x = m.x + x0 * m.k, y = m.y + y0 * m.k, w = (x1 - x0) * m.k, h = (y1 - y0) * m.k, g = 10 * (1 - p) + 6;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 7 + 6 * puls; ctx.globalAlpha = clamp(p, 0, 1);
    ctx.beginPath(); ctx.roundRect(x - g, y - g, w + 2 * g, h + 2 * g, 22); ctx.stroke();
    // check badge
    const bx = x + w + g - 6, by = y - g + 6, r = 26 * p;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill();
    ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(bx - 11 * p, by); ctx.lineTo(bx - 3 * p, by + 9 * p); ctx.lineTo(bx + 12 * p, by - 9 * p); ctx.stroke();
    ctx.restore();
  }

  function phoneScenes(ctx, t) {
    if (t < ev.phoneIn - 0.1) return;
    const pin = tw(t, ev.phoneIn - 0.1, ev.phoneIn + 0.3, ease.outCubic);
    const toEnd = tw(t, ev.end, ev.end + 0.45, ease.inOutCubic);
    const h = lerp(1020, 560, toEnd), cy = lerp(950 + (1 - pin) * 1100, 1090, toEnd), cx = CX + 40 * (1 - toEnd) + 30 * toEnd;
    // scan screen, then home (crossfade with a small slide)
    const swap = tw(t, ev.home - 0.12, ev.home + 0.18, ease.inOutQuad);
    if (swap < 1 && IMG.scan) {
      // zoom into the fields the scan filled in, then back out for Home
      const z = tw(t, ev.phoneIn, ev.amount - 0.05, ease.inOutCubic) * (1 - tw(t, ev.home - 0.3, ev.home, ease.inOutCubic));
      ctx.save(); ctx.beginPath(); ctx.rect(0, 440, W, H - 440); ctx.clip();
      const fy = cy + (0.33 - 0.5) * h; // screen point (33 % down: the filled fields) that the zoom centres on
      ctx.translate(cx, lerp(fy, 900, z)); ctx.scale(1 + 0.5 * z, 1 + 0.5 * z); ctx.translate(-cx, -fy);
      const m = phone(ctx, IMG.scan, cx, cy, h);
      highlight(ctx, m, t, ev.amount, [50, 345, 1030, 610]);
      highlight(ctx, m, t, ev.merchant, [70, 735, 1010, 900]);
      highlight(ctx, m, t, ev.category, [70, 930, 1010, 1110]);
      ctx.restore();
    }
    if (swap > 0 && IMG.home) {
      const z = tw(t, ev.home, ev.home + 0.4, ease.inOutCubic) * (1 - tw(t, ev.end - 0.05, ev.end + 0.3, ease.inOutCubic));
      ctx.save(); ctx.beginPath(); ctx.rect(0, 440 * (1 - toEnd), W, H); ctx.clip();
      const fy = cy + (0.45 - 0.5) * h;
      ctx.translate(cx, lerp(fy, 930, z)); ctx.scale(1 + 0.35 * z, 1 + 0.35 * z); ctx.translate(-cx, -fy);
      const m = phone(ctx, IMG.home, cx, cy, h, swap);
      if (t < ev.end) { highlight(ctx, m, t, ev.home + 0.5, [50, 300, 1030, 570]); highlight(ctx, m, t, ev.home + 1.0, [60, 1525, 1020, 1660], '#D23B3B'); }
      ctx.restore();
    }
  }

  function tanuki(ctx, t) {
    let o;
    if (t < ev.nope) o = { expr: 'deadpan', pose: 'crossed', look: 0.6 };
    else if (t < ev.receiptIn) o = { expr: 'disappointed', pose: 'shrug' };
    else if (t < ev.phoneIn) o = { expr: 'sly', pose: 'point', look: 0.7 };
    else if (t < ev.end) o = { expr: 'confident', mouth: 'smile', pose: 'proud', look: 0.5 };
    else o = { expr: 'proud', pose: 'wave' };
    const sw = pulse(t, [ev.nope, ev.receiptIn, ev.phoneIn, ev.end].filter((a) => t >= a).pop() || -9, 8);
    Ch.tanuki(ctx, { x: 150, y: 1500 - hop(t, 6), s: 0.5, blink: (t % 3.1) < 0.12 ? 1 : 0, sx: 1 + 0.05 * sw, sy: 1 - 0.06 * sw, ...o });
  }

  function endCard(ctx, t) {
    if (t < ev.end) return;
    const p = tw(t, ev.end, ev.end + 0.35, ease.outBack);
    ctx.save(); ctx.translate(CX, 270 + (1 - p) * -60);
    rr(ctx, -400, 0, 800, 380, 44, C.green);
    txt(ctx, 'Tanukio', 0, 120, { size: 104, color: C.white });
    txt(ctx, 'free on Android', 0, 190, { size: 46, font: 'IB', color: '#CFEDE0' });
    txt(ctx, 'Scan receipts. No account.', 0, 300, { size: 50, color: C.white });
    ctx.restore();
    if (t >= ev.cta) {
      const q = tw(t, ev.cta, ev.cta + 0.3, ease.outBack), puls = 0.03 * Math.sin((t - ev.cta) * 6);
      ctx.save(); ctx.translate(CX, 740); ctx.scale(q + puls, q + puls);
      rr(ctx, -300, -58, 600, 116, 58, C.ink);
      txt(ctx, 'Comment SCAN for the link', 0, 15, { size: 40, color: C.white });
      ctx.restore();
    }
  }

  function scene(ctx, t) {
    background(ctx);
    headline(ctx, t);
    bankForm(ctx, t);
    receipt(ctx, t);
    phoneScenes(ctx, t);
    endCard(ctx, t);
    tanuki(ctx, t);
    // shutter flash
    if (t >= ev.shutter && t < ev.shutter + 0.4) { ctx.fillStyle = `rgba(255,255,255,${1 - (t - ev.shutter) / 0.4})`; ctx.fillRect(0, 0, W, H); }
  }

  Studio.film({
    fadeOut: 0,
    post: { paper: 0, vignette: 0.06, grain: 0 },
    async init() {
      await Studio.loadFont('IX', 'assets/Inter-ExtraBold.otf', 800);
      await Studio.loadFont('IB', 'assets/Inter-Bold.otf', 700);
      for (const [k, f] of [['scan', 'assets/scan2.png'], ['home', 'assets/home2.png'], ['receipt', 'assets/receipt.jpg']]) IMG[k] = await Studio.loadImage(f);
    },
    draw(ctx, t) {
      scene(ctx, t);
      // loop: fade back into the very first frame
      if (t > ev.reset) { ctx.save(); ctx.globalAlpha = tw(t, ev.reset, S.DURATION, ease.inOutQuad); scene(ctx, 0); ctx.restore(); }
    },
  });
})();
