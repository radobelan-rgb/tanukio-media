(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, ROWS, REVEAL } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const BG = '#0d1411', INK = '#F3EFE6', MINT = '#86C9A5', CREAM = 'rgb(251,248,242)', RED = '#c0392b';
  const FONT = 'DM Sans, Inter, Helvetica, Arial, sans-serif';
  let cards = {}, mascot, aFrames = [];
  const load = (p) => Studio.loadImage(p);
  function txt(ctx, s, x, y, size, o = {}) {
    ctx.save(); ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    ctx.font = `${o.weight || 800} ${size}px ${FONT}`;
    ctx.fillStyle = o.color || INK; ctx.textAlign = o.align || 'center'; ctx.fillText(s, x, y); ctx.restore();
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  function label(ctx, t) {
    const s = 'Tanukio · free Android app';
    ctx.save(); ctx.font = `800 40px ${FONT}`; const w = ctx.measureText(s).width + 64;
    rr(ctx, 500 - w / 2, 1292, w, 72, 36); ctx.fillStyle = MINT; ctx.fill(); ctx.restore();
    txt(ctx, s, 500, 1342, 40, { color: '#10261b' });
  }

  // scroll keyframes (card px at the top of the window)
  const SCROLL = {
    A: [[0, 140], [ev.passed - 0.4, 140], [ev.passed, 400], [ev.notes - 0.35, 400], [ev.notes + 0.05, 560]],
    B: [[0, 130], [ev.pe - 0.35, 130], [ev.pe, 230], [ev.sprint - 0.35, 230], [ev.sprint, 350], [ev.failed - 0.4, 350], [ev.failed, 500], [ev.notes - 0.1, 500], [ev.notes + 0.3, 760]],
  };
  function track(kf, t) {
    for (let i = kf.length - 1; i >= 0; i--) if (t >= kf[i][0]) {
      const n = kf[i + 1]; if (!n) return kf[i][1];
      return lerp(kf[i][1], n[1], ease.inOutCubic(clamp((t - kf[i][0]) / (n[0] - kf[i][0]))));
    }
    return kf[0][1];
  }
  // which row is in focus for each card at time t
  function focus(side, t) {
    let f = null, ft = -1;
    for (const k in REVEAL[side]) if (t >= REVEAL[side][k] && REVEAL[side][k] > ft) { f = k; ft = REVEAL[side][k]; }
    return f;
  }

  const SC = 0.8, PW = 1080 * SC, PX = 500 - PW / 2, PH = 490;
  const PANEL = { A: 262, B: 777 };
  function panel(ctx, side, t) {
    const card = cards[side];
    const top = track(SCROLL[side], t);
    const y = PANEL[side];
    const inT = ease.outCubic(clamp((t - ev.panels + (side === 'A' ? 0.25 : 0.1)) / 0.4));
    const hookIn = ease.outCubic(clamp((t - 0.1) / 0.4));
    let shake = 0;
    if (side === 'B') { const a = t - ev.failed; if (a > 0 && a < 0.5) shake = Math.sin(a * 70) * 18 * (1 - a / 0.5); }
    ctx.save();
    ctx.translate(shake + (1 - hookIn) * (side === 'A' ? -1100 : 1100), 0);
    // frame
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40;
    rr(ctx, PX, y, PW, PH, 28); ctx.fillStyle = CREAM; ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, PX, y, PW, PH, 28); ctx.clip();
    ctx.translate(PX, y); ctx.scale(SC, SC); ctx.translate(0, -top);
    ctx.drawImage(card, 0, 0);
    const f = focus(side, t);
    for (const k in ROWS[side]) {
      const [y0, y1, gx] = ROWS[side][k];
      const rt = REVEAL[side][k];
      if (t < rt) { ctx.fillStyle = CREAM; ctx.fillRect(62, y0 + 2, 960, y1 - y0 - 2); continue; }
      const a = t - rt;
      // grade stamp: the grade text is covered then slams in
      if (gx && a < 0.25) {
        const p = clamp(a / 0.18);
        ctx.fillStyle = CREAM; ctx.fillRect(gx, y0 + 2, 1022 - gx, y1 - y0 - 2);
        const s = lerp(1.8, 1, ease.outCubic(p));
        const cx = (gx + 1015) / 2, cy = (y0 + y1) / 2;
        ctx.save(); ctx.globalAlpha = p; ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
        ctx.drawImage(card, gx, y0, 1022 - gx, y1 - y0, gx, y0, 1022 - gx, y1 - y0); ctx.restore();
      } else if (!gx && a < 0.3) {
        ctx.save(); ctx.globalAlpha = 1 - a / 0.3; ctx.fillStyle = CREAM; ctx.fillRect(62, y0 + 2, 960, y1 - y0 - 2); ctx.restore();
      }
      // dim rows that are not in focus
      if (k !== f) { ctx.save(); ctx.globalAlpha = 0.62; ctx.fillStyle = CREAM; ctx.fillRect(62, y0 + 2, 960, y1 - y0 - 2); ctx.restore(); }
      // budget highlight
      if (k === 'budget' && t >= rt) {
        const g = clamp(a / 0.15);
        ctx.save(); ctx.globalAlpha = g * 0.9; ctx.lineWidth = 8; ctx.strokeStyle = side === 'A' ? '#2f7d55' : RED;
        rr(ctx, 50, y0 - 6, 980, y1 - y0 + 12, 22); ctx.stroke(); ctx.restore();
      }
    }
    ctx.restore();
    // big rubber stamp on the budget verdict
    { const st = side === 'A' ? ev.passed : ev.failed, a = t - st;
      if (a >= 0 && t < ev.notes + 0.2) {
        const p = clamp(a / 0.16), sc = lerp(2.2, 1, ease.outCubic(p)), fo = 1 - clamp((t - ev.notes + 0.1) / 0.3);
        const word = side === 'A' ? 'PASSED' : 'FAILED', col = side === 'A' ? '#1f7a4a' : '#c62828';
        ctx.save(); ctx.globalAlpha = p * fo * 0.92; ctx.translate(PX + PW * 0.62, y + PH * 0.42); ctx.rotate(-0.2); ctx.scale(sc, sc);
        ctx.font = `900 130px ${FONT}`; const sw = ctx.measureText(word).width + 60;
        ctx.lineWidth = 12; ctx.strokeStyle = col; rr(ctx, -sw / 2, -95, sw, 170, 18); ctx.stroke();
        ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(word, 0, 45); ctx.restore(); } }
    // tag
    const tag = side === 'A' ? 'HUMAN A' : 'HUMAN B';
    ctx.save(); ctx.font = `800 34px ${FONT}`; const tw = ctx.measureText(tag).width + 40;
    rr(ctx, PX + 22, y - 22, tw, 54, 27); ctx.fillStyle = side === 'A' ? '#1f5a3d' : '#7a2a22'; ctx.fill(); ctx.restore();
    txt(ctx, tag, PX + 22 + tw / 2, y + 17, 34, { color: '#fff' });
    ctx.restore();
  }

  function bubble(ctx, t) {
    const a = t - ev.bubble; if (a < -0.45) return;
    // tanuki peeks up from the bottom-right corner of panel B
    const up = ease.outBack(clamp((a + 0.45) / 0.4), 1.4);
    const mw = 240, mh = mascot.height * mw / mascot.width;
    const mx = PX + PW - mw + 10, my = PANEL.B + PH - mh * 0.5 * up + (1 - up) * 30;
    ctx.save(); rr(ctx, 0, 0, W, PANEL.B + PH, 0); ctx.clip();
    ctx.drawImage(mascot, mx, my, mw, mh); ctx.restore();
    if (a < 0) return;
    const p = ease.outBack(clamp(a / 0.3), 2);
    const bx = 70, by = PANEL.B + 30, bw = 610, bh = 92;
    ctx.save(); ctx.translate(bx + bw, by + bh); ctx.scale(p, p); ctx.translate(-(bx + bw), -(by + bh));
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 30;
    rr(ctx, bx, by, bw, bh, 40); ctx.fillStyle = '#1f5a3d'; ctx.fill(); ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.moveTo(bx + bw - 90, by + bh - 4); ctx.lineTo(bx + bw + 40, by + bh + 70); ctx.lineTo(bx + bw - 30, by + bh - 4); ctx.fill();
    txt(ctx, 'Still my favourite human.', bx + bw / 2, by + 62, 45, {});
    ctx.restore();
  }

  function appPart(ctx, t) {
    const a = ease.inOutCubic(clamp((t - ev.app) / 0.5));
    // two cards shrink to the sides
    for (const [side, dir] of [['A', -1], ['B', 1]]) {
      ctx.save(); ctx.globalAlpha = a;
      ctx.translate(500 + dir * lerp(0, 320, a), lerp(700, 620, a)); ctx.rotate(dir * 0.09 * a);
      const s = lerp(0.6, 0.3, a); ctx.scale(s, s);
      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 60; ctx.drawImage(cards[side], -540, -960); ctx.restore();
    }
    // phone with the real app
    const i = clamp(Math.floor((t - ev.app - 0.15) / (ev.reset - ev.app - 0.15) * aFrames.length), 0, aFrames.length - 1);
    const im = aFrames[i]; const w = 360, h = im.height * w / im.width, x = 500 - w / 2;
    const y = lerp(1300, 232, ease.outCubic(clamp((t - ev.app - 0.1) / 0.45)));
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 50;
    rr(ctx, x - 14, y - 14, w + 28, h + 28, 50); ctx.fillStyle = '#050807'; ctx.fill(); ctx.shadowBlur = 0;
    rr(ctx, x, y, w, h, 38); ctx.clip(); ctx.drawImage(im, x, y, w, h); ctx.restore();
    const c = clamp((t - ev.cta) / 0.3);
    txt(ctx, 'Your tanuki grades your month.', 500, 1112, 56, { alpha: c });
    txt(ctx, 'Free on Android.', 500, 1176, 56, { alpha: c, color: MINT });
    txt(ctx, 'Search “Tanukio” on Google Play', 500, 1238, 40, { alpha: clamp((t - ev.cta - 0.35) / 0.3), weight: 600 });
  }

  Studio.film({
    async init() {
      cards.A = await load('assets/good.png'); cards.B = await load('assets/bad.png');
      mascot = await load('assets/mascot.png');
      aFrames = await Promise.all(Array.from({ length: 164 }, (_, i) => load(`assets/a/${String(i + 1).padStart(3, '0')}.jpg`)));
    },
    draw(ctx, t) {
      ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      const out = clamp((t - ev.app) / 0.3);
      if (t < ev.app + 0.3) {
        ctx.save(); ctx.globalAlpha = 1 - out;
        const dz = 1 + 0.03 * clamp(t / ev.app); ctx.translate(500, 770); ctx.scale(dz, dz); ctx.translate(-500, -770);
        panel(ctx, 'A', t); panel(ctx, 'B', t); bubble(ctx, t);
        ctx.restore();
      }
      // hook text over the blank report cards
      const hk = 1 - clamp((t - ev.panels) / 0.3);
      if (hk > 0) {
        const pop = lerp(0.85, 1, ease.outBack(clamp(t / 0.35), 2));
        ctx.save(); ctx.globalAlpha = hk * 0.88; ctx.fillStyle = BG; ctx.fillRect(0, 560, W, 400); ctx.restore();
        ctx.save(); ctx.translate(500, 750); ctx.scale(pop, pop);
        txt(ctx, 'Your budget app', 0, -60, 92, { alpha: hk });
        txt(ctx, 'grades you.', 0, 40, 92, { alpha: hk, color: MINT });
        txt(ctx, 'Same December. Two humans.', 0, 135, 50, { alpha: hk, weight: 600 });
        ctx.restore();
      }
      if (t >= ev.app) { const dz = 1 + 0.04 * clamp((t - ev.app - 0.5) / 3); ctx.save(); ctx.translate(500, 640); ctx.scale(dz, dz); ctx.translate(-500, -640); appPart(ctx, t); ctx.restore(); }
      label(ctx, t);
      // flashes
      for (const [c, col] of [[ev.passed, '134,201,165'], [ev.failed, '192,57,43'], [ev.app, '255,255,255']]) {
        const f = 0.32 * Math.exp(-(t - c) * 12); if (t >= c && f > 0.01) { ctx.fillStyle = `rgba(${col},${f})`; ctx.fillRect(0, 0, W, H); }
      }
      const r = clamp((t - ev.reset) / (S.DURATION - ev.reset)); if (r > 0) { ctx.fillStyle = `rgba(13,20,17,${r})`; ctx.fillRect(0, 0, W, H); }
    },
    post: { paper: 0, vignette: 0.15, grain: 0.02 },
    fadeOut: 0,
  });
})();
