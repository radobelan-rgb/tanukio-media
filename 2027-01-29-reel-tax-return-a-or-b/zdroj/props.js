// Flat, outline-free props for the cosmos look. Icons are ~100 units wide around the origin.
(function () {
  const TAU = Math.PI * 2, P = {};
  const ell = (c, x, y, rx, ry, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); c.fill(); };
  const rr = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const poly = (c, f, d) => { c.fillStyle = f; c.fill(new Path2D(d)); };
  P.ell = ell; P.rr = rr; P.poly = poly;
  P.icons = {
    plane: (c) => { poly(c, '#C9D6FF', 'M-58 -34 L-38 -34 L-20 -4 L-46 -4 Z'); poly(c, '#FFFFFF', 'M-54 -6 Q-20 -20 30 -18 Q62 -14 62 0 Q62 14 28 16 L-30 16 Q-52 14 -54 -6 Z'); poly(c, '#FF5770', 'M-54 -6 Q-20 6 62 0 Q62 14 28 16 L-30 16 Q-52 14 -54 -6 Z'); poly(c, '#FFD349', 'M-12 4 L18 4 L-14 44 L-34 44 Z'); for (let k = 0; k < 4; k++) ell(c, -16 + k * 16, -8, 4.5, 4.5, '#3D6BE0'); },
    headphones: (c) => { c.strokeStyle = '#FF5770'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.arc(0, 4, 42, Math.PI * 1.03, Math.PI * 1.97); c.stroke(); for (const s of [-1, 1]) { rr(c, s * 42 - 14, -4, 28, 48, 13, '#FFD349'); rr(c, s * 34 - 7, 0, 14, 40, 7, '#FFFFFF'); } },
    sneaker: (c) => { poly(c, '#56FFE8', 'M-54 -30 Q-36 -20 -18 -30 L6 -34 Q20 -6 50 0 Q62 6 60 22 L-54 22 Z'); poly(c, '#FF5770', 'M-54 -30 Q-46 -24 -36 -25 L-30 22 L-54 22 Z'); rr(c, -58, 18, 120, 15, 7, '#FFFFFF'); c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-4 + k * 13, -20 + k * 9); c.lineTo(-18 + k * 13, -10 + k * 8); c.stroke(); } },
    cup: (c) => { poly(c, '#FFFFFF', 'M-30 -28 L30 -28 L22 46 L-22 46 Z'); poly(c, '#12B981', 'M-27 -4 L27 -4 L24 24 L-24 24 Z'); rr(c, -36, -40, 72, 15, 7, '#F28A2E'); },
    burger: (c) => { poly(c, '#FFB43B', 'M-46 -4 Q-44 -42 0 -42 Q44 -42 46 -4 Z'); rr(c, -48, -6, 96, 11, 5, '#7CE577'); rr(c, -46, 3, 92, 16, 8, '#8B3A4A'); rr(c, -46, 18, 92, 20, 10, '#F28A2E'); ell(c, -14, -26, 5, 3, '#FFEBD6'); ell(c, 12, -30, 5, 3, '#FFEBD6'); },
    bag: (c) => { c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.beginPath(); c.arc(0, -22, 20, Math.PI, 0); c.stroke(); poly(c, '#ED278F', 'M-38 -24 L38 -24 L44 44 L-44 44 Z'); poly(c, '#FF7DBB', 'M-38 -24 L-6 -24 L-8 44 L-44 44 Z'); },
    pizza: (c) => { poly(c, '#FFD349', 'M-44 -30 L44 -30 L0 50 Z'); rr(c, -50, -42, 100, 19, 9, '#F28A2E'); ell(c, -14, -8, 9, 9, '#FF5770'); ell(c, 15, -4, 9, 9, '#FF5770'); ell(c, 0, 20, 8, 8, '#FF5770'); },
    gift: (c) => { rr(c, -40, -16, 80, 58, 7, '#3D9BFF'); rr(c, -46, -28, 92, 20, 7, '#7CC0FF'); c.fillStyle = '#FFD349'; c.fillRect(-8, -28, 16, 70); ell(c, -14, -36, 15, 9, '#FFD349', 0.5); ell(c, 14, -36, 15, 9, '#FFD349', -0.5); },
    popcorn: (c) => { for (const [a, b] of [[-22, -24], [0, -34], [22, -24], [-10, -16], [12, -16]]) ell(c, a, b, 16, 14, '#FFF1C9'); poly(c, '#FFFFFF', 'M-34 -14 L34 -14 L26 46 L-26 46 Z'); poly(c, '#FF5770', 'M-34 -14 L-14 -14 L-11 46 L-26 46 Z M14 -14 L34 -14 L26 46 L11 46 Z'); },
  };
  // one coin seen slightly from above; (x, y) = centre of its top face
  P.coin = (c, x, y, rx, th, dim = 0) => {
    const ry = rx * 0.25, a = dim ? '#5F86F2' : '#F59A2C', b = dim ? '#4263D6' : '#D86B2B', top = dim ? '#A9C4FF' : '#FFE066', inn = dim ? '#86A8FF' : '#FFC93C';
    c.fillStyle = a; c.beginPath(); c.moveTo(x - rx, y); c.lineTo(x - rx, y + th); c.ellipse(x, y + th, rx, ry, 0, Math.PI, 0, true); c.lineTo(x + rx, y); c.closePath(); c.fill();
    c.fillStyle = b; c.beginPath(); c.moveTo(x + rx * 0.35, y); c.lineTo(x + rx * 0.35, y + th + ry * 0.93); c.quadraticCurveTo(x + rx * 0.95, y + th + ry * 0.7, x + rx, y + th); c.lineTo(x + rx, y); c.closePath(); c.fill();
    ell(c, x, y, rx, ry, top); ell(c, x, y + 1, rx * 0.76, ry * 0.7, inn);
  };
  // a flying coin, spinning
  P.spin = (c, x, y, r, a) => { const k = Math.abs(Math.cos(a)) * 0.85 + 0.15; ell(c, x, y, r * k, r, '#F59A2C'); ell(c, x - r * 0.08, y, r * k * 0.78, r * 0.78, '#FFE066'); };
  globalThis.P = P;
})();
