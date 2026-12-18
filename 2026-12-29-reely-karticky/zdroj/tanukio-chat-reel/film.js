(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, UI = globalThis.UI;
  const { ev, STRIPS } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const BG = '#0d1411', INK = '#F3EFE6', MINT = '#86C9A5';
  const FONT = 'DM Sans, Inter, Helvetica, Arial, sans-serif';
  let card, cFrames = [], bFrames = [];
  const load = (p) => Studio.loadImage(p);

  function txt(ctx, s, x, y, size, o = {}) {
    ctx.save();
    ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    ctx.font = `${o.weight || 800} ${size}px ${FONT}`;
    ctx.fillStyle = o.color || INK; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(s, x, y);
    ctx.restore();
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  // the persistent label (inside the safe area, above the platform UI)
  function label(ctx, t) {
    const a = clamp(t / 0.3);
    const s = 'Tanukio · free Android app';
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = `800 40px ${FONT}`; const w = ctx.measureText(s).width + 64;
    rr(ctx, 500 - w / 2, 1292, w, 72, 36); ctx.fillStyle = MINT; ctx.fill();
    ctx.restore();
    txt(ctx, s, 500, 1342, 40, { color: '#10261b', alpha: a });
  }

  // CHAT built from exact pixel strips of the real exported card
  const SC = 0.8, CXC = 500, TOP = 300;
  function chat(ctx, t) {
    const order = ['b1', 'b2', 'b3', 'b4', 'b5'];
    // layout: header, then each visible bubble stacked with the card's own 23 px gap
    let y = 248 + 52;
    const pos = {};
    for (const k of order) { const [a, b] = STRIPS[k]; pos[k] = y; y += (b - a) + 23; }
    const totalH = y + 40;
    const inT = clamp((t - ev.phoneIn) / 0.45);
    const zoom = t > ev.b5 ? 1 + 0.06 * ease.inOutQuad(clamp((t - ev.b5) / 1.2)) : 1;
    const out = clamp((t - (ev.share - 0.25)) / 0.25);
    ctx.save();
    ctx.globalAlpha = 1 - out;
    ctx.translate(CXC, TOP + (1 - ease.outCubic(inT)) * 900);
    ctx.scale(SC * zoom, SC * zoom);
    ctx.translate(-540, 0);
    // phone body
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 60;
    rr(ctx, -24, -24, 1128, totalH + 48, 70); ctx.fillStyle = '#050807'; ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, 0, 0, 1080, totalH, 52); ctx.clip();
    ctx.fillStyle = 'rgb(15,21,18)'; ctx.fillRect(0, 0, 1080, totalH);
    ctx.drawImage(card, 0, 0, 1080, 248, 0, 0, 1080, 248);
    for (const k of order) {
      const a = t - ev[k]; if (a < 0) continue;
      const [y0, y1, side] = STRIPS[k]; const h = y1 - y0;
      const p = ease.outBack(clamp(a / 0.28), 2.2) * (k === 'b5' ? 1 + 0.08 * clamp((a - 0.25) / 0.15) : 1);
      const ox = side === 'r' ? 1030 : 50, oy = pos[k] + h;
      ctx.save(); ctx.translate(ox, oy); ctx.scale(p, p); ctx.translate(-ox, -oy);
      ctx.globalAlpha = clamp(a / 0.12);
      ctx.drawImage(card, 0, y0, 1080, h, 0, pos[k], 1080, h);
      ctx.restore();
      if (k !== 'b5' && t > ev.b5) { ctx.save(); ctx.globalAlpha = 0.55 * clamp((t - ev.b5) / 0.2); ctx.fillStyle = 'rgb(15,21,18)'; ctx.fillRect(0, pos[k] - 2, 1080, h + 4); ctx.restore(); }
    }
    // typing dots before tanuki replies
    for (const k of ['b2', 'b5']) {
      const d = ev[k] - t;
      if (d > 0 && d < 0.6) {
        rr(ctx, 50, pos[k], 190, 105, 52); ctx.fillStyle = '#26302b'; ctx.fill();
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(105 + i * 40, pos[k] + 52 + Math.sin(t * 14 - i) * 6, 11, 0, 7); ctx.fillStyle = '#9aa7a0'; ctx.fill(); }
      }
    }
    ctx.restore(); ctx.restore();
  }

  function seq(ctx, frames, t, t0, t1, alphaIn) {
    if (!frames.length) return;
    const i = clamp(Math.floor((t - t0) / (t1 - t0) * frames.length), 0, frames.length - 1);
    const im = frames[i]; const w = 390, h = im.height * (390 / im.width);
    const x = 500 - w / 2, y = 396;
    ctx.save(); ctx.globalAlpha = alphaIn;
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 50;
    rr(ctx, x - 16, y - 16, w + 32, h + 32, 56); ctx.fillStyle = '#050807'; ctx.fill(); ctx.shadowBlur = 0;
    rr(ctx, x, y, w, h, 42); ctx.clip(); ctx.drawImage(im, x, y, w, h);
    ctx.restore();
  }

  function endCard(ctx, t) {
    const a = clamp((t - ev.end) / 0.3);
    const p = ease.outBack(a, 1.6);
    // the real card, small and tilted
    ctx.save(); ctx.globalAlpha = a;
    ctx.translate(500, 590); ctx.rotate(-0.05); ctx.scale(0.36 * p, 0.36 * p);
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 80;
    ctx.drawImage(card, -540, -960); ctx.restore();
    txt(ctx, 'Scan 3 receipts.', 500, 1020, 76, { alpha: a });
    txt(ctx, 'Get judged.', 500, 1105, 76, { alpha: a, color: MINT });
    txt(ctx, 'Search “Tanukio” on Google Play', 500, 1205, 44, { alpha: clamp((t - ev.end - 0.4) / 0.3), weight: 600 });
  }

  Studio.film({
    async init() {
      card = await load('assets/chat.png');
      const nc = 135, nb = 0;
      cFrames = await Promise.all(Array.from({ length: nc }, (_, i) => load(`assets/c/${String(i + 1).padStart(3, '0')}.jpg`)));
      bFrames = await Promise.all(Array.from({ length: nb }, (_, i) => load(`assets/b/${String(i + 1).padStart(3, '0')}.jpg`)));
    },
    draw(ctx, t) {
      ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      const secs = [0, ev.phoneIn, ev.share, ev.scan, ev.end, 99]; let s0 = 0, s1 = 1;
      for (let i = 0; i < secs.length - 1; i++) if (t >= secs[i]) { s0 = secs[i]; s1 = secs[i + 1]; }
      const dz = 1 + 0.035 * clamp((t - s0) / Math.min(4, s1 - s0));
      ctx.save(); ctx.translate(500, 760); ctx.scale(dz, dz); ctx.translate(-500, -760);
      // hook
      const hk = t < ev.phoneIn + 0.4 ? 1 : 1 - clamp((t - ev.phoneIn - 0.4) / 0.3);
      if (t < ev.share) {
        const y = t < ev.phoneIn ? 820 : lerp(820, 300, ease.inOutCubic(clamp((t - ev.phoneIn) / 0.4)));
        const s = t < ev.phoneIn ? 1 : lerp(1, 0.0001, 0);
        if (hk > 0) {
          const pop = lerp(0.85, 1, ease.outBack(clamp(t / 0.35), 2));
          ctx.save(); ctx.translate(500, y); ctx.scale(pop, pop);
          txt(ctx, 'My budget app', 0, -60, 96, { alpha: hk });
          txt(ctx, 'texted me about', 0, 50, 96, { alpha: hk });
          txt(ctx, 'December.', 0, 160, 96, { alpha: hk, color: MINT });
          ctx.restore();
        }
      }
      if (t >= ev.phoneIn && t < ev.share) chat(ctx, t);
      if (t >= ev.share - 0.05 && t < ev.scan) { seq(ctx, cFrames, t, ev.share, ev.scan, clamp((t - ev.share + 0.05) / 0.15));
        txt(ctx, 'It made this card', 500, 305, 54, { alpha: clamp((t - ev.share - 0.1) / 0.25) });
        txt(ctx, 'for my story.', 500, 362, 54, { alpha: clamp((t - ev.share - 0.1) / 0.25), color: MINT }); }
      if (t >= ev.scan && t < ev.end) {
        seq(ctx, bFrames, t, ev.scan, ev.end, 1);
        
      }
      if (t >= ev.end) endCard(ctx, t);
      ctx.restore();
      label(ctx, t);
      // flash on the cuts
      for (const c of [ev.share, ev.end]) { const f = 0.5 * Math.exp(-(t - c) * 14); if (t >= c && f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); } }
      // loop reset: last 0.4 s fade to the hook background
      const r = clamp((t - (S.DURATION - 0.4)) / 0.4); if (r > 0) { ctx.fillStyle = `rgba(13,20,17,${r})`; ctx.fillRect(0, 0, W, H); }
    },
    post: { paper: 0, vignette: 0.15, grain: 0.02 },
    fadeOut: 0,
  });
})();
