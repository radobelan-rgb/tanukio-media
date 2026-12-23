// Ch.owl — the owl from our "Same €X" reels, redrawn in code without outlines. Origin at the feet, ~690 units tall at s = 1.
(function () {
  const Ch = globalThis.Ch, TAU = Math.PI * 2;
  const C = { head: '#A9685F', dark: '#7C4157', face: '#FFDFC4', ring: '#F2BE9E', coat: '#6B3FC4', coatD: '#532CA3', coatL: '#8A5DE0', shirt: '#FFF1E0', beak: '#FFB43B', beakD: '#F28A2E', foot: '#FFA63B', ink: '#241338', pocket: '#FF7D5C', wing: '#C98B78', wingD: '#96586A' };
  const EX = { // lid 0..1, brow [lift, tilt], pupil size, mouth 0 closed .. 1 open
    happy: { lid: 0, brow: [-6, 0], pup: 1, mouth: 0.55 }, smug: { lid: 0.42, brow: [2, -0.12], pup: 1, mouth: 0.12 },
    laugh: { arc: true, brow: [-12, 0.1], pup: 1, mouth: 1 }, gasp: { lid: 0, brow: [-26, 0.18], pup: 0.55, mouth: 0.8, big: 1.12 },
    shock: { lid: 0, brow: [-34, 0.3], pup: 0.38, mouth: 1, big: 1.22 }, sad: { lid: 0.28, brow: [-10, 0.42], pup: 0.85, mouth: 0.05 },
  };
  const ell = (c, x, y, rx, ry, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); c.fill(); };
  const poly = (c, f, d) => { c.fillStyle = f; c.fill(new Path2D(d)); };
  // o: x, y, s, expr, wingL / wingR (0 hanging .. 1 raised), look, lookY, blink, rot, sx, sy, ruffle
  Ch.owl = (c, o) => {
    const { x, y, s = 1, expr = 'happy', wingL = 0, wingR = 0, look = 0, lookY = 0, blink = 0, rot = 0, sx = 1, sy = 1, ruffle = 0, headRot = 0 } = o;
    const e = EX[expr];
    c.save(); c.translate(x, y); c.scale(s * sx, s * sy); c.rotate(rot); c.lineCap = 'round'; c.lineJoin = 'round';
    // tail
    for (const [r, f] of [[0.95, C.wingD], [0.65, C.dark], [0.35, C.wingD]]) { c.save(); c.translate(-70, -120); c.rotate(r); ell(c, 0, 62, 32, 78, f); c.restore(); }
    // feet
    for (const sd of [-1, 1]) { c.fillStyle = C.beakD; c.fillRect(sd * 58 - 15, -70, 30, 50); for (const k of [-1, 0, 1]) ell(c, sd * 58 + k * 26, -14, 19, 16, k ? C.foot : '#FFBE5C'); }
    // belly feathers
    ell(c, 0, -140, 122, 86, C.face);
    c.fillStyle = C.ring; for (let r = 0; r < 2; r++) for (let k = -2 + r * 0.5; k <= 2; k++) { c.beginPath(); c.arc(k * 42, -118 + r * 26, 21, 0, Math.PI); c.fill(); }
    // coat
    poly(c, C.coat, 'M-104 -368 C-160 -330 -156 -220 -138 -158 Q0 -128 138 -158 C156 -220 160 -330 104 -368 Z');
    poly(c, C.coatD, 'M20 -368 L104 -368 C160 -330 156 -220 138 -158 Q96 -148 60 -145 C96 -220 92 -310 20 -368 Z');
    poly(c, C.shirt, 'M-58 -380 L58 -380 L0 -262 Z');
    poly(c, C.coatL, 'M-104 -376 L-50 -384 L6 -258 L-12 -238 Z'); poly(c, C.coatL, 'M104 -376 L50 -384 L-6 -258 L12 -238 Z');
    c.fillStyle = C.coatD; c.fillRect(-9, -246, 18, 104); ell(c, 0, -226, 11, 11, C.beak);
    c.fillStyle = C.pocket; c.beginPath(); c.roundRect(48, -276, 54, 62, 10); c.fill(); c.fillStyle = '#FFA07F'; c.fillRect(48, -262, 54, 9);
    // wings: sleeve + feathers, rotating about the shoulder
    for (const sd of [-1, 1]) {
      const r = sd < 0 ? wingL : wingR;
      c.save(); c.translate(sd * 112, -338); c.scale(sd, 1); c.rotate(-0.22 - r * 2.25);
      for (const [a, f] of [[-0.3, C.wingD], [0, C.wing], [0.3, '#E0A68E']]) { c.save(); c.translate(4, 118); c.rotate(-a); ell(c, 0, 40, 23, 62, f); c.restore(); }
      c.fillStyle = sd < 0 ? C.coat : C.coatD; c.beginPath(); c.roundRect(-38, -26, 80, 160, 40); c.fill();
      c.fillStyle = C.coatL; c.beginPath(); c.roundRect(-40, 112, 84, 24, 12); c.fill();
      c.restore();
    }
    // head
    c.translate(0, -390); c.rotate(headRot); c.translate(0, 390);
    const tuft = 1 + ruffle * 0.7;
    for (const sd of [-1, 1]) poly(c, C.dark, `M${sd * 60} -632 Q${sd * 118} ${-660 - 26 * tuft} ${sd * (150 + 22 * ruffle)} ${-664 - 34 * tuft} Q${sd * 150} -620 ${sd * 146} -566 Z`);
    ell(c, 0, -510, 176, 152, C.head);
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) poly(c, C.dark, `M${sd * (168 - k * 10)} ${-470 + k * 30} L${sd * (194 - k * 10 + ruffle * 22)} ${-444 + k * 30} L${sd * (150 - k * 12)} ${-438 + k * 30} Z`);
    c.fillStyle = C.dark; for (const k of [-1, 0, 1]) { c.save(); c.translate(k * 42, -636 + Math.abs(k) * 8); c.rotate(k * 0.35); c.beginPath(); c.ellipse(0, 0, 10, 26, 0, 0, TAU); c.fill(); c.restore(); }
    ell(c, -70, -492, 92, 104, C.face); ell(c, 70, -492, 92, 104, C.face); ell(c, 0, -440, 92, 62, C.face);
    ell(c, -68, -508, 66, 66, C.ring); ell(c, 68, -508, 66, 66, C.ring);
    // eyes
    for (const sd of [-1, 1]) {
      const ex = sd * 66, ey = -508, R = 48 * (e.big || 1);
      if (e.arc || blink > 0.9) { c.strokeStyle = C.ink; c.lineWidth = 12; c.beginPath(); if (e.arc) c.arc(ex, ey + 20, 34, Math.PI * 1.12, Math.PI * 1.88); else c.arc(ex, ey - 14, 34, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
      else {
        c.save(); c.beginPath(); c.arc(ex, ey, R, 0, TAU); c.clip(); c.fillStyle = '#fff'; c.fillRect(ex - 80, ey - 80, 160, 160);
        ell(c, ex + look * 17, ey + 3 + lookY * 17, 30 * e.pup, 32 * e.pup, C.ink); ell(c, ex + look * 17 + 11 * e.pup, ey - 9 + lookY * 17, 8.5, 8.5, '#fff');
        const lid = Math.max(e.lid || 0, blink); if (lid > 0) { c.fillStyle = C.head; c.fillRect(ex - 80, ey - R - 4, 160, (2 * R + 4) * lid); }
        c.restore();
      }
      c.strokeStyle = C.dark; c.lineWidth = 15; c.save(); c.translate(ex, ey - 68 + e.brow[0]); c.rotate(sd * e.brow[1]); c.beginPath(); c.moveTo(-34, 6); c.quadraticCurveTo(0, -14, 34, 6); c.stroke(); c.restore();
    }
    // beak
    const op = e.mouth * 34;
    if (op > 3) { poly(c, '#7A1F4B', `M-26 -446 L26 -446 L0 ${-418 + op} Z`); poly(c, C.beakD, `M-20 ${-438 + op * 0.55} L20 ${-438 + op * 0.55} L0 ${-410 + op} Z`); }
    poly(c, C.beak, 'M0 -482 Q30 -470 30 -446 Q12 -444 0 -420 Q-12 -444 -30 -446 Q-30 -470 0 -482 Z');
    if (e.brow[1] < 0.1 && !e.big) { ell(c, -112, -452, 20, 12, 'rgba(255,110,120,.45)'); ell(c, 112, -452, 20, 12, 'rgba(255,110,120,.45)'); }
    c.restore();
  };
})();
