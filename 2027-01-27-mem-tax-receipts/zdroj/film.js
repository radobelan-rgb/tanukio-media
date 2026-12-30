// Static 4:5 meme: tax-return night, two versions of the same tanuki. Flat style, Ch.tanukiNovy.
(function () {
  const Ch = globalThis.Ch, G = globalThis.G, UI = globalThis.UI, Studio = globalThis.Studio;
  const W = G.W, H = G.H, TAU = Math.PI * 2, PH = H / 2;
  const F = { size: 40, weight: 900 };
  const T = (c, s, x, y, o) => UI.text(c, s, x, y, Object.assign({ color: '#fff', align: 'left' }, F, o));
  const rr = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const ell = (c, x, y, rx, ry, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); c.fill(); };
  const poly = (c, pts, f) => { c.fillStyle = f; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); };

  // receipt centred on (x, y); fade 0 = readable, 1 = blank thermal paper
  function receipt(c, x, y, w, h, rot, fade, tint) {
    c.save(); c.translate(x, y); c.rotate(rot);
    const n = 8, st = w / n, a = [[-w / 2, -h / 2], [w / 2, -h / 2]];
    for (let i = 0; i <= n; i++) a.push([w / 2 - i * st, h / 2 + (i % 2 ? 9 : 0)]);
    poly(c, a.map((p) => [p[0] + 5, p[1] + 7]), 'rgba(20,10,40,0.18)');
    poly(c, a, tint || '#FBF6EA');
    c.globalAlpha = 1 - 0.93 * fade; c.fillStyle = '#8C829A';
    c.fillRect(-w * 0.28, -h * 0.4, w * 0.56, h * 0.05);
    for (let i = 0; i < 5; i++) { const yy = -h * 0.26 + i * h * 0.105; c.fillRect(-w * 0.38, yy, w * (0.3 + (i * 7 % 3) * 0.06), h * 0.032); c.fillRect(w * 0.2, yy, w * 0.18, h * 0.032); }
    c.fillRect(-w * 0.38, h * 0.31, w * 0.76, h * 0.06);
    c.restore();
  }
  function calendar(c, x, y) {
    rr(c, x + 6, y + 8, 200, 212, 18, 'rgba(20,10,40,0.2)');
    rr(c, x, y, 200, 212, 18, '#FFF8EC');
    c.save(); c.beginPath(); c.roundRect(x, y, 200, 212, 18); c.clip(); c.fillStyle = '#E5484D'; c.fillRect(x, y, 200, 54); c.restore();
    T(c, 'JAN', x + 100, y + 40, { size: 34, align: 'center' });
    T(c, '31', x + 100, y + 142, { size: 92, color: '#2B2440', align: 'center' });
    T(c, 'TAX RETURN', x + 100, y + 186, { size: 27, color: '#E5484D', align: 'center' });
  }
  const badge = (c, l, x, y, f) => { ell(c, x, y, 44, 44, f); T(c, l, x, y + 21, { size: 58, color: '#2B2440', align: 'center' }); };
  function clock(c, x, y) {
    rr(c, x + 6, y + 8, 236, 112, 22, 'rgba(20,10,40,0.2)'); rr(c, x, y, 236, 112, 22, '#2B2440');
    T(c, '23:40', x + 118, y + 78, { size: 66, color: '#FF7A7D', align: 'center' });
  }
  function table(c, y, top, front) { c.fillStyle = top; c.fillRect(0, y, W, 26); c.fillStyle = front; c.fillRect(0, y + 26, W, PH - y); }

  function chaos(c) {
    const g = c.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, '#3A2A63'); g.addColorStop(1, '#7A4172'); c.fillStyle = g; c.fillRect(0, 0, W, PH);
    calendar(c, 64, 170);
    const ty = 540, x = 712, y = 770, s = 0.78;
    receipt(c, x + 236, y - 400, 140, 236, 0.14, 1);           // the faded one he is squinting at
    Ch.tanukiNovy(c, { x, y, s, expr: 'worried', sweat: 1, look: 0.95, lookY: 0.15, turn: 0.35, headRot: 0.04, handR: [252, -420], gripR: 'fist', handL: [-258, -400], gripL: 'fist', tail: -0.5 });
    receipt(c, x + 72, y - 566, 62, 100, 0.55, 0.2);           // stuck in the hair
    table(c, ty, '#B9764F', '#94583E');
    // shoebox, overflowing
    const bx = 284, by = ty - 100, bw = 262;
    [[-84, -40, -0.4, 0.3], [-34, -66, -0.12, 0.95], [30, -52, 0.16, 0.1], [74, -28, 0.34, 0.85], [0, -26, 0.05, 0.5]].forEach(([a, b, r, f], i) => receipt(c, bx + bw / 2 + a, by + b + 30, 88, 150, r, f, i % 2 ? '#F1EADB' : '#FBF6EA'));
    rr(c, bx, by, bw, 122, 8, '#E2894A'); rr(c, bx, by, bw, 26, 8, '#C96F35');
    rr(c, bx + 43, by + 44, 176, 56, 8, '#FFF3DC'); T(c, 'RECEIPTS', bx + 131, by + 83, { size: 31, color: '#6A3A22', align: 'center' });
    // spill
    [[90, 600, 1.3, 0.2], [225, 622, 1.75, 0.95], [700, 606, 1.45, 0.4], [835, 628, 1.8, 1], [985, 598, 1.2, 0.2], [530, 640, 1.6, 0.7]].forEach(([a, b, r, f], i) => receipt(c, a, b, 84, 150, r, f, i % 2 ? '#F1EADB' : '#FBF6EA'));
    badge(c, 'A', 106, 90, '#FFD166'); T(c, '31 January, 23:40', 172, 116, { size: 74 });
  }

  function calm(c) {
    const g = c.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, '#1C6B57'); g.addColorStop(1, '#5FB08E'); c.fillStyle = g; c.fillRect(0, 0, W, PH);
    clock(c, 64, 250);
    const ty = 540, x = 712, y = 770, s = 0.78;
    // phone, held up beside him (generic screen, not an app screenshot)
    c.save(); c.translate(x + 238, y - 396); c.rotate(0.1);
    rr(c, -72, -128, 144, 256, 24, '#1F1830'); rr(c, -62, -116, 124, 232, 16, '#F2FBF6');
    for (let i = 0; i < 3; i++) { rr(c, -50, -100 + i * 58, 100, 46, 10, '#DDF1E6'); rr(c, -40, -86 + i * 58, 42, 8, 4, '#8FB8A5'); rr(c, -40, -70 + i * 58, 28, 7, 3, '#B4D3C4'); ell(c, 30, -77 + i * 58, 14, 14, '#1FA36B'); c.strokeStyle = '#fff'; c.lineWidth = 4.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(23, -77 + i * 58); c.lineTo(28, -71 + i * 58); c.lineTo(37, -83 + i * 58); c.stroke(); }
    c.restore();
    // mug behind the paw
    const mx = 469, my = 486;
    c.strokeStyle = '#FFD166'; c.lineWidth = 15; c.beginPath(); c.arc(mx + 44, my + 4, 26, -Math.PI / 2, Math.PI / 2); c.stroke();
    rr(c, mx - 50, my - 48, 96, 108, 16, '#FFD166'); ell(c, mx - 2, my - 46, 48, 11, '#A85F2A');
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 8; c.lineCap = 'round';
    for (const k of [-22, 14]) { c.beginPath(); c.moveTo(mx + k, my - 72); c.bezierCurveTo(mx + k - 18, my - 92, mx + k + 18, my - 108, mx + k, my - 130); c.stroke(); }
    Ch.tanukiNovy(c, { x, y, s, expr: 'proud', turn: -0.2, headRot: -0.03, handR: [252, -400], gripR: 'fist', handL: [-228, -354], gripL: 'fist' });
    table(c, ty, '#D9A36B', '#B97F4E');
    badge(c, 'B', 106, 90, '#FFD166'); T(c, 'The one who scanned', 172, 106, { size: 62 });
    T(c, 'them all year', 172, 176, { size: 62 });
    T(c, 'Are you A or B?', 64, PH - 34, { size: 52 }); T(c, '@tanukioofficial', W - 64, PH - 36, { size: 28, weight: 700, align: 'right', alpha: 0.85 });
  }

  Studio.film({
    post: { paper: 0, vignette: 0, grain: 0 },
    draw(c) {
      c.save(); c.beginPath(); c.rect(0, 0, W, PH); c.clip(); chaos(c); c.restore();
      c.save(); c.translate(0, PH); c.beginPath(); c.rect(0, 0, W, PH); c.clip(); calm(c); c.restore();
      c.fillStyle = '#FFF8EC'; c.fillRect(0, PH - 6, W, 12);
    },
  });
})();
