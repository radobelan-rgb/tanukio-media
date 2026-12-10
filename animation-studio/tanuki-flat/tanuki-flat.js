// Ch.tanukiFlat — Tanukio mascot in the flat "Same €100" sticker style (thick dark outline, flat fills, cocky look).
// Drawn only with Canvas 2D + Path2D, so he looks identical in every shot. Works standalone or next to the
// Animation Studio engine (registers itself as Ch.tanukiFlat when globalThis.Ch exists).
// Design space = the 1024 px reference "tanuki-drzy-hlavna-poza.png"; origin at the feet (565, 955).
// At s = 1 the character is ~700 units tall (same as the v13 Ch.tanuki), so both can share layouts.
(function (root) {
  const C = {
    line: '#2A201B', fur: '#8A7262', furD: '#3F2F27', cream: '#E6D7C6', mask: '#3E2E27', eye: '#F3ECE1',
    pupil: '#2A1E18', hood: '#27272A', hoodL: '#38383C', hoodD: '#1B1B1D', logo: '#E9E9E6', bag: '#5F7B4F', bagD: '#4E6741',
    hand: '#3A2A22', earIn: '#E6D7C6', earD: '#6A5547', brow: '#4A3A30', tooth: '#F6F1E8', phone: '#4A4C55', phoneScr: '#6E7280', paper: '#FBFAF6',
    cup: '#A26B45', cupLid: '#F2EEE6', sleeve: '#34343A',
  };
  const OX = 565, OY = 955, K = 700 / 915; // design px -> units
  const LW = 7; // outline width in design px

  const cache = {};
  const P = (d) => cache[d] || (cache[d] = new Path2D(d));
  function shape(ctx, d, fill, lw = LW) {
    const p = P(d);
    ctx.fillStyle = fill; ctx.fill(p);
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = C.line; ctx.stroke(p); }
  }
  function line(ctx, d, w, col = C.line) { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(P(d)); }
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  // ---------------------------------------------------------------- head
  const HEAD = 'M575,94 C668,92 752,146 784,226 L826,264 L800,280 L842,300 L804,318 L832,348 L794,356 L808,386 L768,392 C724,428 646,442 576,442 C504,442 428,428 384,392 L344,386 L358,356 L320,348 L348,318 L310,300 L352,280 L326,264 L368,226 C400,146 482,96 575,94 Z';
  const EAR_L = 'M396,214 C360,150 362,74 396,50 C440,46 482,88 506,120 Z';
  const EAR_L_IN = 'M404,184 C390,136 396,94 410,82 C438,84 464,108 480,128 Z';
  const EAR_R = 'M680,116 C706,80 752,44 796,50 C826,78 818,156 780,212 Z';
  const EAR_R_IN = 'M698,126 C722,98 760,74 784,80 C796,110 790,148 774,182 Z';
  const TUFT = 'M546,104 L556,46 L576,84 L598,38 L602,102 Z';
  const BROWBAND = 'M388,262 C380,196 446,160 520,172 C556,178 572,196 580,210 C592,194 614,174 656,170 C730,164 778,200 768,262 Z';
  const MASK = 'M396,276 C390,228 432,208 488,212 C532,216 566,228 584,240 C602,226 630,212 668,210 C726,208 760,236 756,276 C752,320 716,340 668,338 C632,336 610,326 590,326 C568,326 540,340 500,342 C440,344 400,322 396,276 Z';
  const MUZZLE = 'M508,364 C506,324 548,318 590,322 C640,318 668,342 664,382 C660,420 624,440 586,440 C542,440 510,412 508,364 Z';
  const NOSE = 'M584,334 C596,326 640,326 646,336 C644,348 626,364 616,368 C604,364 584,348 584,334 Z';
  const EYE = { L: [505, 276, 46, 36], R: [666, 276, 45, 34] };

  function drawEye(ctx, side, o) {
    const [cx, cy, rx, ry] = EYE[side];
    const wink = o.wink === side;
    if (wink) { // closed happy arc with a lash flick
      line(ctx, `M${cx - rx},${cy + 4} Q${cx},${cy - ry * 0.9} ${cx + rx},${cy + 4}`, 9);
      return;
    }
    const open = side === 'L' ? (o.openL ?? o.open) : (o.openR ?? o.open); // 1 = wide, 0 = shut
    ctx.save();
    const ep = new Path2D(); ep.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.eye; ctx.fill(ep); ctx.clip(ep);
    const lx = o.look[0] * rx * 0.45, ly = o.look[1] * ry * 0.4;
    const pr = ry * 0.74;
    ctx.fillStyle = C.pupil; ctx.beginPath(); ctx.arc(cx + lx, cy + ly + 3, pr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.eye; ctx.beginPath(); ctx.arc(cx + lx - pr * 0.35, cy + ly - pr * 0.3, pr * 0.28, 0, Math.PI * 2); ctx.fill();
    // upper lid: straight edge tilted (o.lidTilt > 0 = outer corner lower → cocky)
    const lidY = cy - ry + (1 - open) * ry * 2;
    const tilt = (side === 'L' ? -1 : 1) * o.lidTilt * ry;
    ctx.fillStyle = C.mask; ctx.beginPath();
    ctx.moveTo(cx - rx - 5, lidY - tilt); ctx.lineTo(cx + rx + 5, lidY + tilt); ctx.lineTo(cx + rx + 5, cy - ry - 5); ctx.lineTo(cx - rx - 5, cy - ry - 5); ctx.fill();
    if (open < 0.98) { ctx.lineWidth = 8; ctx.strokeStyle = C.line; ctx.beginPath(); ctx.moveTo(cx - rx - 5, lidY - tilt); ctx.lineTo(cx + rx + 5, lidY + tilt); ctx.stroke(); }
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,14,10,0.55)'; ctx.stroke(ep);
    ctx.restore();
    ctx.lineWidth = 5; ctx.strokeStyle = C.line; ctx.stroke(ep);
  }

  // brows: thick bars on the cream band. raise lifts them, angle > 0 = angry (inner end down), < 0 = worried
  const BROW = {
    L: { d: 'M450,232 C462,202 514,190 564,200 L566,230 C524,222 482,224 450,232 Z', c: [508, 214] },
    R: { d: 'M616,240 L612,208 C650,190 694,184 722,194 C706,214 664,226 616,240 Z', c: [664, 212] },
  };
  function drawBrow(ctx, side, raise, angle) {
    const b = BROW[side];
    ctx.save(); ctx.translate(b.c[0], b.c[1] - raise * 16); ctx.rotate((side === 'L' ? 1 : -1) * angle * 0.35); ctx.translate(-b.c[0], -b.c[1]);
    shape(ctx, b.d, C.brow, 5);
    ctx.restore();
  }

  function drawMouth(ctx, kind) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    switch (kind) {
      case 'grin': { // toothy cocky grin, wider on screen left
        const d = 'M528,356 C548,394 610,404 650,374 C640,378 600,382 560,372 C548,368 536,362 528,356 Z';
        const g = new Path2D('M528,356 C540,400 612,410 652,372 C612,388 566,382 528,356 Z');
        ctx.fillStyle = C.tooth; ctx.fill(g); line(ctx, 'M528,356 C540,400 612,410 652,372 C612,388 566,382 528,356 Z', 6);
        line(ctx, 'M560,372 L562,392 M590,380 L590,398 M620,380 L618,394', 3);
        line(ctx, 'M522,346 Q524,356 530,358', 5);
        break;
      }
      case 'smile': line(ctx, 'M530,360 C560,396 620,398 648,368', 6); line(ctx, 'M524,352 Q526,360 532,362 M654,362 Q650,368 644,370', 5); break;
      case 'frown': line(ctx, 'M572,394 C582,384 600,382 612,392', 6); break;
      case 'flat': line(ctx, 'M566,390 L614,388', 6); break;
      case 'o': shape(ctx, 'M578,388 C578,374 606,374 606,388 C606,404 578,404 578,388 Z', C.pupil, 5); break;
      case 'smirk':
      default: line(ctx, 'M522,362 C556,400 610,402 644,388', 6); line(ctx, 'M515,351 Q516,361 524,365', 5); break;
    }
  }

  function earIn(ctx, inner, zig) {
    ctx.fillStyle = C.earD; ctx.fill(P(inner));
    ctx.save(); ctx.clip(P(inner)); ctx.fillStyle = C.earIn; ctx.fill(P(zig)); ctx.lineWidth = 3; ctx.strokeStyle = C.line; ctx.stroke(P(zig)); ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = C.line; ctx.stroke(P(inner));
  }

  function drawHead(ctx, o) {
    ctx.save(); ctx.translate(578, 340); ctx.scale(0.94, 0.94); ctx.translate(-578, -340);
    ctx.save(); ctx.translate(-8, -10); ctx.rotate(-0.02); shape(ctx, EAR_L, C.fur); earIn(ctx, EAR_L_IN, 'M380,200 L398,150 L410,176 L422,128 L436,166 L450,124 L458,156 L478,126 L486,210 Z');
    ctx.restore(); ctx.save(); ctx.translate(10, -10); shape(ctx, EAR_R, C.fur); earIn(ctx, EAR_R_IN, 'M700,118 L720,146 L728,112 L744,148 L756,106 L764,146 L786,108 L800,200 L690,210 Z'); ctx.restore();
    shape(ctx, TUFT, C.fur);
    shape(ctx, HEAD, C.fur);
    shape(ctx, BROWBAND, C.cream, 0);
    shape(ctx, MASK, C.mask, 0);
    drawEye(ctx, 'L', o); drawEye(ctx, 'R', o);
    drawBrow(ctx, 'L', o.browL[0], o.browL[1]);
    drawBrow(ctx, 'R', o.browR[0], o.browR[1]);
    shape(ctx, MUZZLE, C.cream, 0);
    shape(ctx, NOSE, C.pupil, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(608, 335, 9, 4, -0.2, 0, Math.PI * 2); ctx.fill();
    
    drawMouth(ctx, o.mouth);
    ctx.restore();
  }

  // ---------------------------------------------------------------- body
  const TAIL = 'M470,800 C430,752 330,716 226,722 C140,728 104,790 110,848 C116,910 188,940 270,932 C354,924 432,884 470,852 Z';
  const TAIL_BANDS = [ // broad dark tip + one dark band, drawn clipped to the tail
    'M40,700 L210,700 C192,780 192,880 218,960 L40,960 Z',
    'M276,700 L340,700 C322,790 324,870 350,960 L288,960 C262,880 260,790 276,700 Z',
  ];
  const PANTS = 'M436,750 L736,750 C750,800 756,860 748,910 L622,910 C618,870 606,836 588,826 C570,836 560,870 556,910 L424,910 C414,860 422,800 436,750 Z';
  const FOOT = 'M414,904 L428,894 L444,906 L460,892 L476,906 L494,894 L510,906 L526,896 L552,906 C572,916 578,944 564,956 C540,966 432,966 400,956 C384,946 390,918 414,904 Z';
  const BELLY = 'M450,752 C462,800 528,816 586,816 C644,816 704,800 716,752 Z';
  const TORSO = 'M436,466 C404,496 390,560 390,630 C390,690 394,730 404,758 C430,770 714,772 744,760 C758,720 766,670 762,620 C758,550 742,494 712,462 Z';
  const HEM = 'M404,742 C480,752 680,752 752,742';
  const COLLAR = 'M384,506 C366,462 404,420 462,416 C526,414 636,412 694,416 C746,420 768,462 752,506 C730,474 690,462 646,468 L592,500 L538,468 C484,460 412,474 384,506 Z';
  const V_NECK = 'M592,500 L592,520';
  const LOGO = 'M544,572 L646,572 L646,602 L612,602 L612,690 L578,690 L578,602 L544,602 Z';
  const BAG = 'M316,662 C330,646 420,640 462,650 C480,690 482,750 472,792 C440,804 360,806 324,796 C310,752 308,702 316,662 Z';
  const BAG_FLAP = 'M316,662 C330,646 420,640 462,650 L466,724 C420,736 360,738 318,724 Z';
  const BAG_CLASP = 'M376,718 L400,716 L402,746 L378,748 Z';
  const STRAP = 'M436,668 L688,462 L714,482 L462,690 Z';

  function drawTail(ctx, flip) {
    ctx.save();
    if (flip) { ctx.translate(2 * 575, 0); ctx.scale(-1, 1); }
    shape(ctx, TAIL, C.fur, 0);
    ctx.save(); ctx.clip(P(TAIL));
    for (const b of TAIL_BANDS) { ctx.fillStyle = C.furD; ctx.fill(P(b)); }
    ctx.restore();
    line(ctx, TAIL, LW);
    ctx.restore();
  }

  function drawLegs(ctx) {
    shape(ctx, PANTS, C.fur);
    for (const m of [0, 1]) {
      ctx.save(); if (m) { ctx.translate(2 * 583, 0); ctx.scale(-1, 1); }
      shape(ctx, FOOT, C.furD); line(ctx, 'M444,958 L446,938 M488,958 L490,936', 4);
      ctx.restore();
    }
  }

  function drawTorso(ctx, o) {
    shape(ctx, BELLY, C.cream, 0);
    line(ctx, 'M450,752 C462,800 528,816 586,816 C644,816 704,800 716,752', LW);
    shape(ctx, TORSO, C.hood);
    line(ctx, HEM, 5, C.hoodD);
    if (o.logo) shape(ctx, LOGO, C.logo, 0);
  }

  function drawCollar(ctx) {
    shape(ctx, 'M520,420 L664,420 L646,470 L592,502 L538,470 Z', C.fur, 0);
    shape(ctx, COLLAR, C.hood);
    line(ctx, 'M392,470 C410,440 440,430 470,428 M722,428 C744,440 752,456 752,474', 4, C.hoodD);
    line(ctx, V_NECK, 5);
  }

  function drawBag(ctx, o) {
    if (!o.bag) return;
    ctx.save();
    if (o.bagSide === 'R') { ctx.translate(2 * 575, 0); ctx.scale(-1, 1); }
    if (o._part !== 'body') shape(ctx, STRAP, C.bag, 5);
    if (o._part === 'strap') { ctx.restore(); return; }
    shape(ctx, BAG, C.bag); shape(ctx, BAG_FLAP, C.bagD, 5); shape(ctx, BAG_CLASP, C.bag, 4);
    ctx.restore();
  }

  // ---------------------------------------------------------------- arms & hands
  // an arm is a thick sleeve stroke shoulder -> elbow -> wrist, then a hand at the wrist
  function sleeve(ctx, pts, w = 100) {
    const p = new Path2D();
    p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = w + LW * 2; ctx.strokeStyle = C.line; ctx.stroke(p);
    ctx.lineWidth = w; ctx.strokeStyle = C.sleeve; ctx.stroke(p);
  }

  // hand drawn in local space: wrist at origin, fingers pointing along +x; ang rotates, flip mirrors
  const FIST = 'M-12,-26 C6,-32 30,-32 38,-28 C52,-28 54,-14 42,-13 C56,-12 56,2 44,2 C58,3 57,17 44,17 C55,19 52,32 38,30 C20,34 0,32 -12,26 Z';
  const KNUCKLES = 'M28,-13 L42,-13 M30,2 L44,2 M30,17 L44,17';
  function hand(ctx, at, ang, grip, flip) {
    ctx.save(); ctx.translate(at[0], at[1]); ctx.rotate(ang); ctx.scale(1.15, flip ? -1.15 : 1.15);
    switch (grip) {
      case 'point':
        shape(ctx, 'M-12,-26 C6,-32 30,-30 44,-26 L96,-24 C110,-23 110,-9 96,-8 L46,-8 C56,-6 56,6 44,7 C56,8 55,22 42,22 C50,26 46,34 34,32 C16,34 0,32 -12,26 Z', C.hand, 6);
        line(ctx, 'M32,7 L44,7 M30,22 L42,22', 3.5);
        break;
      case 'thumb':
        shape(ctx, FIST, C.hand, 6); line(ctx, KNUCKLES, 3.5);
        shape(ctx, 'M-2,-24 C-6,-50 -2,-70 12,-74 C28,-76 30,-56 24,-28 Z', C.hand, 6);
        break;
      case 'hip': // hand tucked on the hip: only the knuckles show
        shape(ctx, 'M-8,-22 C10,-28 30,-26 34,-18 C44,-14 44,-2 34,0 C44,4 42,16 30,16 C20,24 6,26 -8,22 Z', C.hand, 6);
        line(ctx, 'M24,0 L34,0', 3.5);
        break;
      case 'hold':
      case 'fist':
      default:
        shape(ctx, FIST, C.hand, 6); line(ctx, KNUCKLES, 3.5);
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- props
  const PROPS = {
    phone(ctx, at, o) {
      ctx.save(); ctx.translate(at[0], at[1]); ctx.rotate(o.propAng ?? -0.25);
      shape(ctx, 'M-36,-92 L30,-92 C40,-92 44,-88 44,-78 L44,58 C44,68 40,72 30,72 L-36,72 C-46,72 -50,68 -50,58 L-50,-78 C-50,-88 -46,-92 -36,-92 Z', C.phone, 6);
      shape(ctx, 'M-38,-80 L34,-80 L34,60 L-38,60 Z', C.phoneScr, 0);
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill(new Path2D('M-38,-80 L0,-80 L-38,-20 Z'));
      ctx.restore();
    },
    receipt(ctx, at) {
      ctx.save(); ctx.translate(at[0], at[1]);
      const d = 'M-56,-80 C-30,-98 40,-94 64,-80 C52,-20 58,80 54,180 C50,260 70,330 120,372 C140,388 150,400 136,410 C100,424 40,418 18,404 C-14,350 -28,270 -32,190 C-38,90 -60,0 -56,-80 Z';
      shape(ctx, d, C.paper, 6);
      ctx.save(); ctx.clip(P(d));
      ctx.strokeStyle = '#77716A'; ctx.lineWidth = 3.5;
      for (let i = 0; i < 24; i++) { const y = -60 + i * 18; const x0 = -36 + Math.max(0, (y - 190) * 0.3); const w = [62, 48, 70, 40][i % 4];
        ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo(x0 + w / 2, y - 4, x0 + w, y); ctx.stroke(); }
      ctx.restore();
      line(ctx, 'M-56,-80 L-46,-70 L-34,-82 L-22,-70 L-10,-82 L2,-70 L14,-82 L26,-70 L38,-82 L50,-70 L64,-80', 4);
      line(ctx, 'M18,404 C40,390 90,384 136,410', 4);
      ctx.restore();
    },
    coffee(ctx, at) {
      ctx.save(); ctx.translate(at[0], at[1]); ctx.scale(1.25, 1.25);
      shape(ctx, 'M-40,-60 L40,-60 L32,70 C30,80 -30,80 -32,70 Z', C.cup, 6);
      shape(ctx, 'M-38,-20 L38,-20 L35,24 L-35,24 Z', C.cupLid, 4);
      shape(ctx, 'M-48,-84 L48,-84 L50,-60 L-50,-60 Z', C.cupLid, 6);
      ctx.restore();
    },
  };

  // ---------------------------------------------------------------- poses
  // arm = { sh, el, wr, grip, ang, flip, front }. L = screen-left arm (character's right).
  const SH_L = [440, 504], SH_R = [708, 504];
  const POSES = {
    neutral: {
      L: { el: [392, 610], wr: [392, 700], grip: 'fist', ang: Math.PI / 2 },
      R: { el: [758, 610], wr: [760, 700], grip: 'fist', ang: Math.PI / 2, flip: true },
    },
    crossed: { // arms folded: screen-right forearm on top
      L: { el: [392, 632], wr: [668, 566], grip: 'hip', ang: -0.25 },
      R: { el: [778, 632], wr: [500, 556], grip: 'fist', ang: Math.PI + 0.3, flip: true, under: true, handOver: true },
    },
    phone: { // phone up at screen left, other hand on hip
      L: { el: [366, 690], wr: [318, 600], grip: 'hold', ang: -1.35, prop: 'phone', propAt: [-2, -44] },
      R: { el: [806, 616], wr: [744, 712], grip: 'hip', ang: 2.2, flip: true },
    },
    receipt: { // screen-left hand points at the receipt held at screen right
      L: { el: [440, 640], wr: [600, 600], grip: 'point', ang: -0.12 },
      R: { el: [796, 660], wr: [810, 548], grip: 'hold', ang: -1.6, flip: true, prop: 'receipt', propAt: [20, 30], propBehind: true },
    },
    thumbs: { // thumbs-up at screen left, other hand on hip
      L: { el: [330, 640], wr: [290, 556], grip: 'thumb', ang: -0.1 },
      R: { el: [810, 610], wr: [748, 712], grip: 'hip', ang: 2.2, flip: true },
    },
    coffee: { // phone in screen-left hand, coffee cup in screen-right hand
      L: { el: [366, 690], wr: [318, 600], grip: 'hold', ang: -1.35, prop: 'phone', propAt: [-2, -44] },
      R: { el: [780, 700], wr: [680, 650], grip: 'hold', ang: Math.PI + 0.1, flip: true, prop: 'coffee', propAt: [-6, -4] },
    },
  };

  const EXPRESSIONS = {
    // [raise, angle, arch] per brow; open 0..1; lidTilt; look [x, y]
    confident: { open: 0.64, lidTilt: 0.06, look: [0.1, 0.25], browL: [0, 0], browR: [0, 0], mouth: 'smirk' },
    sly: { open: 0.55, lidTilt: 0.12, look: [0.85, 0.4], browL: [-0.3, 1], browR: [-0.2, 1], mouth: 'grin' },
    meh: { open: 0.5, lidTilt: 0.04, look: [-0.85, 0.55], browL: [-0.2, 0.6], browR: [0.1, 0.2], mouth: 'frown' },
    smug: { open: 0.55, lidTilt: 0.08, look: [-0.85, 0.55], browL: [-0.1, 0.5], browR: [0.1, 0.2], mouth: 'smirk' },
    wink: { open: 0.95, lidTilt: 0, look: [0, 0], wink: 'R', browL: [0.5, -0.3], browR: [-0.3, 0.5], mouth: 'smile' },
    shock: { open: 1, lidTilt: 0, look: [0, 0], browL: [1, -0.6], browR: [1, -0.6], mouth: 'o' },
  };

  function resolveArm(side, a) {
    return Object.assign({ sh: side === 'L' ? SH_L : SH_R }, a);
  }

  const propAt = (a) => [a.wr[0] + a.propAt[0], a.wr[1] + a.propAt[1]];
  function drawSleeve(ctx, a, o) {
    if (a.prop && a.propBehind) PROPS[a.prop](ctx, propAt(a), o);
    sleeve(ctx, [a.sh, a.el, a.wr]);
  }
  function drawHand(ctx, a, o) {
    hand(ctx, a.wr, a.ang, a.grip, a.flip);
    if (a.prop && !a.propBehind) {
      PROPS[a.prop](ctx, propAt(a), o);
      if (a.grip === 'hold') hand(ctx, a.wr, a.ang, 'hold', a.flip); // fingers over the prop
    }
  }

  function tanukiFlat(ctx, opts = {}) {
    const e = EXPRESSIONS[opts.expr || 'confident'] || EXPRESSIONS.confident;
    const o = Object.assign({ bag: true, bagSide: 'L', tailSide: 'L', logo: true }, e, opts);
    o.look = opts.look || e.look;
    const pose = typeof o.pose === 'object' ? o.pose : POSES[o.pose || 'crossed'];
    const L = resolveArm('L', pose.L), R = resolveArm('R', pose.R);
    const s = (o.s ?? 1) * K;
    ctx.save();
    ctx.translate(o.x || 0, o.y || 0);
    ctx.rotate(o.rot || 0);
    ctx.scale(s * (o.sx || 1) * (o.mirror ? -1 : 1), s * (o.sy || 1));
    ctx.translate(-OX, -OY);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    drawTail(ctx, o.tailSide === 'R');
    drawLegs(ctx);
    drawTorso(ctx, o);
    if (o.bag) drawBag(ctx, Object.assign({}, o, { _part: 'strap' }));
    drawCollar(ctx);
    const back = [L, R].filter((a) => a.under), front = [L, R].filter((a) => !a.under);
    for (const a of back) { drawSleeve(ctx, a, o); if (!a.handOver) drawHand(ctx, a, o); }
    for (const a of front) { drawSleeve(ctx, a, o); if (!a.handOver) drawHand(ctx, a, o); }
    for (const a of [L, R]) if (a.handOver) drawHand(ctx, a, o);
    if (o.bag) drawBag(ctx, Object.assign({}, o, { _part: 'body' }));
    ctx.save();
    // head bob / tilt around the neck
    ctx.translate(575, 440); ctx.rotate(o.headTilt || 0); ctx.translate(-575, -440);
    drawHead(ctx, o);
    ctx.restore();
    ctx.restore();
  }
  tanukiFlat.POSES = POSES;
  tanukiFlat.EXPRESSIONS = EXPRESSIONS;
  tanukiFlat.COLORS = C;

  root.tanukiFlat = tanukiFlat;
  if (root.Ch) root.Ch.tanukiFlat = tanukiFlat;
})(globalThis);
