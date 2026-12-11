// Ch.tanuki — Tanukio mascot drawn only from G.* primitives, so he looks identical in every shot.
// Origin at the feet. Look follows the official Character Master Sheet (assets/Tanukio_character_reference.png,
// front view = assets/sheet-front.png): compact body with a big head (~40 % of the height), black hoodie with the hood
// around the neck, drawstrings and a white "T", green sling bag (strap over the shoulder at screen right, diamond
// buckle on the chest, bag at the hip at screen left), short fur legs with dark feet, big banded tail standing up at
// screen right. Colours are sampled from the sheet's palette swatches.
(function () {
  const G = globalThis.G, Ch = globalThis.Ch;
  // palette (sheet swatches): fur primary / fur dark / fur light / mask / hoodie / bag / bag dark / eye / nose
  const FUR = '#897362', FUR_D = '#392E24', CREAM = '#E4D6C9', MASK = '#352B23', HOOD = '#2B2825', BAG = '#02633E', BAG_D = '#0D3922',
    EYE = '#FBF6EE', NOSE = '#1F1E1E';
  const INK = '#1A1614', FUR_SH = '#76624F';
  const EAR = '#42322A', EAR_IN = '#33281F';
  const HOOD_L = '#4E4943', HOOD_P = '#282522', SEAM = '#1B1816', RED = '#D23B32', WHITE = '#FBF7EF';
  const PAW = FUR_D, TAIL_L = FUR, TAIL_D = '#463A2F', BAG_M = '#045732', METAL = '#DCD6CC', CORD = '#B5A797';
  // Proportions follow assets/sheet-front.png at 1.75 units per sheet pixel. Origin at the feet (y = 0); the head frame sits at
  // (HEAD_X, HEAD_Y). Total height at s = 1: ~700 units (ear tips at HEAD_Y - 146), ~740 with the santa hat.
  // Width: ~-180 (bag / cheek tuft) … +335 (tail). Hands hang at HANG_L / HANG_R with the elbows bowed slightly outward.
  const SHOULDER_L = [-99, -400], SHOULDER_R = [100, -400];
  const HANG_L = [-160, -192], HANG_R = [132, -186]; // default hand positions (arms hanging)
  const ARM_FRONT_Y = 126; // hands higher than HEAD_Y + ARM_FRONT_Y (about chin level) go in front of the head
  const HEAD_X = 3, HEAD_Y = -556;
  const TURN0 = -0.46;     // default head turn (sheet front view: face turned slightly to screen left); see `turn`
  const LINE = '#151210', SLEEVE = '#2E2A27', HAND = '#43362B', HAND_INK = '#16110E';
  // tail spine [x, y, half-width] from the base (hidden behind the hip) to the tip; dark bands as arc-length fractions
  const TAIL_SPINE = [[92, -166, 52], [156, -160, 68], [204, -198, 78], [220, -262, 74], [226, -322, 60], [237, -362, 33], [252, -386, 11], [262, -400, 2]];
  const TAIL_DROOP = [[92, -166, 52], [160, -118, 52], [225, -90, 62], [290, -76, 64], [345, -74, 54], [385, -84, 40], [410, -98, 22], [424, -110, 6]];
  const TAIL_BANDS = [[0, 0.12], [0.27, 0.44], [0.6, 0.76], [0.87, 1]], TAIL_BOW = 0.06;

  // smooth closed blob through control radii (cheap Catmull-ish via many samples)
  function blob(cx, cy, rx, ry, bumps = []) {
    const pts = [];
    const N = 72;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      let k = 1;
      for (const b of bumps) {
        let d = Math.abs(((a - b.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        k += b.k * Math.max(0, 1 - d / b.w) ** 2;
      }
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    return pts;
  }

  // closed Catmull-Rom curve through control points
  function smooth(cp, n = 8) {
    const out = [], L = cp.length;
    for (let i = 0; i < L; i++) {
      const p0 = cp[(i - 1 + L) % L], p1 = cp[i], p2 = cp[(i + 1) % L], p3 = cp[(i + 2) % L];
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    return out;
  }
  // quadratic curve a→b with control c, sampled (end point excluded)
  function quad(a, c, b, n = 6) {
    const o = [];
    for (let i = 0; i < n; i++) { const u = i / n, w = 1 - u; o.push([w * w * a[0] + 2 * w * u * c[0] + u * u * b[0], w * w * a[1] + 2 * w * u * c[1] + u * u * b[1]]); }
    return o;
  }
  // open Catmull-Rom through points of any dimension
  function spline(cp, n = 8) {
    const out = [], L = cp.length;
    for (let i = 0; i < L - 1; i++) {
      const p0 = cp[Math.max(0, i - 1)], p1 = cp[i], p2 = cp[i + 1], p3 = cp[Math.min(L - 1, i + 2)];
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push(p1.map((_, j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    out.push(cp[L - 1]);
    return out;
  }  const mir = (pts, sd) => pts.map(([a, b]) => [a * sd, b]);
  // mask: a dark teardrop lens around each eye (right side; mirrored for the left). The top edge follows the
  // brow (b = {i, m, o}: inner / middle / outer lift), the pointed outer end runs into the cheek tuft.
  const lensPts = (b) => [[21, -4 + b.i], [36, -17 + b.i * 0.6 + b.m * 0.4], [62, -25 + b.m], [90, -20 + b.m * 0.5 + b.o * 0.5], [114, -4 + b.o], [134, 15 + b.o * 0.4], [150, 33],
    [126, 41], [98, 47], [64, 51], [36, 47], [20, 28]];
  // cream brow: a THICK wedge sitting on the top edge of the lens - blunt, slightly hooked inner end (thickest there),
  // tapering along the lens down to the cheek tip; only a thin cream wedge under the outer end of the lens
  const rimPts = (b) => { const L = lensPts(b); return [[L[0][0] + 1, L[0][1] + 4], [L[0][0] - 5, L[0][1] - 9], [L[0][0] - 1, L[0][1] - 23], [L[1][0] - 4, L[1][1] - 27], [L[2][0] - 3, L[2][1] - 26], [L[3][0] + 5, L[3][1] - 22], [L[4][0] + 11, L[4][1] - 15], [L[5][0] + 14, L[5][1] - 10],
    [186, 38], [160, 49], [130, 47], [100, 41], [64, 34], [40, 10 + b.i]]; };
  // dark crease hugging the inner end of the cream wedge (the scowl line)
  const creasePts = (b) => { const L = lensPts(b); return [[L[0][0] + 6, L[0][1] + 2], [L[0][0] - 1, L[0][1] + 5], [L[0][0] - 7, L[0][1] - 5], [L[0][0] - 7, L[0][1] - 14]]; };
  // brow shapes; [left, right] when asymmetric (left = screen left). smug / confident: left brow pressed low, right brow cocked.
  const BROWS = {
    smug: [{ i: -3, m: 3, o: 2 }, { i: -4, m: -18, o: -5 }], up: { i: -9, m: -12, o: -6 }, worried: { i: -13, m: -5, o: 4 },
    angry: { i: 15, m: 4, o: -4 }, annoyed: { i: 9, m: 8, o: 4 }, flat: { i: 0, m: 0, o: 0 },
    sly: [{ i: 5, m: 6, o: 3 }, { i: -5, m: -17, o: -8 }], proud: [{ i: -6, m: -8, o: -2 }, { i: -4, m: -11, o: -4 }],
    deadpan: [{ i: 3, m: 3, o: 2 }, { i: 1, m: -7, o: -2 }], realization: [{ i: -10, m: -10, o: -2 }, { i: -12, m: -14, o: -4 }],
    disappointed: [{ i: 13, m: 5, o: 1 }, { i: 13, m: 0, o: -3 }],
  };
  BROWS.confident = BROWS.smug;
  // eye shapes: lid = upper-lid cover 0..1 (a STRAIGHT lid line), tilt = slant of the lid (+ = inner end lower), arch,
  // lift = lower lid pushed up, big = eye size, tall = height factor, pup = pupil size, dx / dy = resting pupil offset.
  // [left, right] when asymmetric. No lashes: the lid is only the flat top edge of the eye.
  const EYES = {
    smug: { lid: [0.37, 0.34], tilt: [3.5, 6.5], arch: 0, lift: 0, big: 1, pup: 1, dx: 9, dy: 0 },
    sly: { lid: [0.5, 0.38], tilt: [3, 7], arch: 0, lift: 2, big: 1, pup: 0.96, dx: 11, dy: 1 },
    normal: { lid: 0.12, tilt: 0, arch: 0, lift: 0, big: 1, pup: 1, dx: 0, dy: 1 },
    wide: { lid: 0, tilt: 0, arch: 0, lift: 0, big: 0.9, tall: 1.1, pup: 0.6, dx: 3, dy: -1 },
    worried: { lid: 0.2, tilt: -6, arch: 0, lift: 0, big: 1, pup: 0.9, dx: 0, dy: 2 },
    angry: { lid: 0.42, tilt: 9, arch: 0, lift: 2, big: 1, pup: 0.92, dx: 0, dy: 2 },
    annoyed: { lid: 0.48, tilt: 0, arch: 0, lift: 2, big: 1, pup: 0.95, dx: 0, dy: 2 },
    deadpan: { lid: [0.5, 0.48], tilt: [0, 1.5], arch: 0, lift: 1, big: 1, pup: 0.96, dx: 8, dy: 2 },
    disappointed: { lid: [0.56, 0.54], tilt: [7, 7], arch: 0, lift: 2, big: 1, pup: 0.92, dx: 8, dy: 4 },
  };
  EYES.confident = EYES.smug;
  // the six faces of the master sheet (option `expr`); explicit eyes / brows / mouth / look options override them
  const EXPRESSIONS = {
    confident: { eyes: 'smug', brows: 'smug', mouth: 'smirk' },
    sly: { eyes: 'sly', brows: 'sly', mouth: 'smirk', look: 1 },
    proud: { eyes: 'happy', brows: 'proud', mouth: 'smile' },
    deadpan: { eyes: 'deadpan', brows: 'deadpan', mouth: 'flat', look: 1.1 },
    realization: { eyes: 'wide', brows: 'realization', mouth: 'o', look: 0.9, lookY: -0.3 },
    disappointed: { eyes: 'disappointed', brows: 'disappointed', mouth: 'frown', look: 1 },
  };

  // ---- arms: two bones (upper arm + forearm) from the shoulder S to the hand P; sd = -1 left arm, 1 right arm.
  // Of the two possible elbows the lower / more outward one is used (bend < 0 picks the other one).
  const UPPER = 108, FORE = 118;
  function arm(S, P, sd, bend = 1) {
    const dx = P[0] - S[0], dy = P[1] - S[1], D = Math.hypot(dx, dy) || 1;
    const d = Math.min(D, (UPPER + FORE) * 0.985), ux = dx / D, uy = dy / D;
    const Pp = [S[0] + ux * d, S[1] + uy * d];
    const a = (UPPER * UPPER - FORE * FORE + d * d) / (2 * d), h = Math.sqrt(Math.max(0, UPPER * UPPER - a * a));
    const m = [S[0] + ux * a, S[1] + uy * a];
    const c1 = [m[0] - uy * h, m[1] + ux * h], c2 = [m[0] + uy * h, m[1] - ux * h];
    const sc = (c) => c[1] + sd * c[0] * 0.6;
    const low = sc(c1) >= sc(c2);
    return { E: (bend < 0 ? !low : low) ? c1 : c2, P: Pp };
  }
  // polygon around two circles (a tapered capsule)
  function capsule(a, ra, b, rb, n = 8) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), pts = [];
    for (let i = 0; i <= n; i++) { const t = ang + Math.PI / 2 + (Math.PI * i) / n; pts.push([a[0] + Math.cos(t) * ra, a[1] + Math.sin(t) * ra]); }
    for (let i = 0; i <= n; i++) { const t = ang - Math.PI / 2 + (Math.PI * i) / n; pts.push([b[0] + Math.cos(t) * rb, b[1] + Math.sin(t) * rb]); }
    return pts;
  }
  // ---- body poses. Every field is optional (defaults = NEUTRAL). Hands / elbows are [x, y] in feet-origin units.
  //   lean     torso rotation about the hips (rad, + = toward the tail)      squash  torso height factor (1 = normal)
  //   chest    0..1 chest puffed out                                          shL/shR shoulders raised (+) or dropped (-)
  //   headRot / headX / headY   added to the head frame                       tail / droop / bristle  tail lift (- = up), 0..1 droop, 0..1 bristle
  //   handL/handR  hand targets (null = hang)     elbowL/elbowR  explicit elbows (null = IK)     bendL/bendR  -1 flips the IK elbow
  //   gripL/gripR  hand shape: relaxed | fist | open | point | hold | none    rotL/rotR  extra wrist rotation (rad)
  //   top      which arm is drawn last (on top): 'L' | 'R'
  const NEUTRAL = { lean: 0, squash: 1, chest: 0, shL: 0, shR: 0, headRot: 0, headX: 0, headY: 0, tail: 0, droop: 0, bristle: 0,
    handL: null, handR: null, elbowL: null, elbowR: null, bendL: 1, bendR: 1, gripL: 'relaxed', gripR: 'relaxed', rotL: 0, rotR: 0, top: 'R' };
  const POSES = {
    neutral: {},
    proud: { lean: -0.015, squash: 1.03, chest: 1, shL: 6, shR: 6, headRot: -0.04, headY: -4, tail: -0.6, handL: [-120, -232], handR: [116, -232], gripL: 'fist', gripR: 'fist', rotL: 0.5, rotR: -0.5 },
    slump: { lean: 0.035, squash: 0.93, shL: -14, shR: -16, headRot: 0.07, headX: 6, headY: 20, droop: 1, handL: [-146, -176], handR: [140, -172], gripL: 'open', gripR: 'open' },
    tense: { squash: 1.01, shL: 18, shR: 18, headY: 8, tail: -0.5, bristle: 1, handL: [-192, -252], handR: [188, -252], gripL: 'fist', gripR: 'fist' },
    crossed: { lean: 0.02, chest: 0.4, shL: 6, shR: 6, headRot: 0.05, headY: 2, tail: 0.3, handL: [84, -318], elbowL: [-134, -298], handR: [-72, -346], elbowR: [128, -306], gripL: 'none', gripR: 'fist', top: 'R' },
    shrug: { shL: 20, shR: 20, headRot: 0.08, headY: 8, handL: [-204, -352], handR: [204, -352], gripL: 'open', gripR: 'open', rotL: -0.9, rotR: 0.9 },
    wave: { lean: -0.03, shR: 10, headRot: -0.05, tail: -0.5, handR: [236, -536], gripR: 'open', rotR: 0.2 },
    up: { squash: 1.02, shL: 10, shR: 10, headY: -6, tail: -0.7, bristle: 0.4, handL: [-206, -548], handR: [206, -548], gripL: 'open', gripR: 'open', rotL: -0.2, rotR: 0.2 },
    point: { lean: 0.03, shR: 6, headRot: 0.03, handL: [-120, -232], gripL: 'fist', rotL: 0.5, handR: [300, -420], gripR: 'point' },
    talk: { lean: 0.015, headRot: 0.03, handR: [204, -372], gripR: 'open', rotR: 0.5 },
    hold: { shL: 4, shR: 4, headRot: -0.03, handL: [-70, -298], handR: [74, -298], gripL: 'hold', gripR: 'hold' },
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  // pose option: a preset name, an object of fields, or a blend { from, to, t } between two of those
  function resolvePose(p) {
    if (p && typeof p === 'object' && 'from' in p && 'to' in p) {
      const A = resolvePose(p.from), B = resolvePose(p.to), t = Math.max(0, Math.min(1, p.t ?? 0)), R = {};
      for (const k in NEUTRAL) {
        const a = A[k], b = B[k];
        if (typeof NEUTRAL[k] === 'number') R[k] = lerp(a, b, t);
        else if (k.startsWith('hand')) { const h = k.endsWith('L') ? HANG_L : HANG_R, u = a || h, v = b || h; R[k] = a || b ? [lerp(u[0], v[0], t), lerp(u[1], v[1], t)] : null; }
        else if (k.startsWith('elbow')) R[k] = a && b ? [lerp(a[0], b[0], t), lerp(a[1], b[1], t)] : t < 0.5 ? a : b;
        else R[k] = t < 0.5 ? a : b;
      }
      return R;
    }
    return Object.assign({}, NEUTRAL, typeof p === 'string' ? POSES[p] : p);
  }
  Ch.tanuki = (ctx, o) => {
    const E = EXPRESSIONS[o.expr] || {};
    const {
      x, y, s = 1, sx = 1, sy = 1, rot = 0, seed = 900,
      expr = null,                 // sheet expression preset: confident | sly | proud | deadpan | realization | disappointed
      eyes = E.eyes || 'smug',     // smug | sly | normal | wide | happy | closed | wink | worried | angry | annoyed | deadpan | disappointed
      brows = E.brows || 'smug',   // smug | sly | proud | up | worried | angry | annoyed | flat | deadpan | realization | disappointed
      mouth = E.mouth || 'smirk',  // smirk | smile | grin | open | o | flat | frown | grit | {open, wide}
      look = E.look || 0, lookY = E.lookY || 0, blink = 0,
      turn = TURN0,                // head turn -1..1 (face features slide toward screen left / right inside the head outline)
      headRot = 0, headY = 0,      // added to the pose's head tilt / offset
      pose = 'neutral',            // body preset (see POSES), an object of pose fields, or { from, to, t }
      handL, handR,                // hand targets [x, y] (feet origin, s=1); override the pose
      gripL, gripR,                // hand shapes; override the pose
      prop = null,                 // (ctx, [x, y]) => draw a held prop between the hands (under the fingers), in character units
      tail = 0, santa = false, sweat = 0, blush = 0, shadow = true, legs = true,
      bag = true,                  // green sling bag (strap + buckle + flap bag at the hip)
      leg = 90,                    // v14: extra leg length (units) - the whole upper body sits this much higher
      neck = 44,                   // v14: a short furry neck between the hood roll and the head
    } = o;
    const DL = leg;
    void expr;
    const P = resolvePose(pose);
    if (handL) { P.handL = handL; P.elbowL = null; }
    if (handR) { P.handR = handR; P.elbowR = null; }
    if (gripL) P.gripL = gripL;
    if (gripR) P.gripR = gripR;
    const out = {};
    ctx.save();
    ctx.translate(x, y);
    if (shadow) { ctx.fillStyle = 'rgba(20,10,20,0.2)'; ctx.beginPath(); ctx.ellipse(6 * s, 3 * s, 172 * s, 17 * s, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.scale(s * sx, s * sy);
    ctx.rotate(rot);
    const local2world = (p) => {
      const c = Math.cos(rot), si = Math.sin(rot);
      const lx = p[0] * c - p[1] * si, ly = p[0] * si + p[1] * c;
      return [x + lx * s * sx, y + ly * s * sy];
    };
    // torso frame: everything above the hips leans and squashes about the hip pivot
    const PIV = [0, -190], cl = Math.cos(P.lean), sl = Math.sin(P.lean), qy = P.squash, qx = 1 + (1 - P.squash) * 0.6;
    const fwd = (p) => { const ax = (p[0] - PIV[0]) * qx, ay = (p[1] - PIV[1]) * qy; return [PIV[0] + ax * cl - ay * sl, PIV[1] + ax * sl + ay * cl - DL]; };
    const inv = (p) => { const ax = p[0] - PIV[0], ay = p[1] - PIV[1]; return [PIV[0] + (ax * cl + ay * sl) / qx, PIV[1] + (-ax * sl + ay * cl) / qy]; };

    // --- tail (behind): big bushy comma standing up beside the body, broad dark / light bands bowed across it, dark tip
    ctx.save();
    ctx.translate(TAIL_SPINE[0][0], TAIL_SPINE[0][1]);
    ctx.rotate((tail + P.tail) * 0.17);
    ctx.translate(-TAIL_SPINE[0][0], -TAIL_SPINE[0][1]);
    {
      const dr = Math.max(0, Math.min(1, P.droop)), br = Math.max(0, Math.min(1, P.bristle));
      const spine = TAIL_SPINE.map((p, i) => [lerp(p[0], TAIL_DROOP[i][0], dr), lerp(p[1], TAIL_DROOP[i][1], dr), lerp(p[2], TAIL_DROOP[i][2], dr) * (1 + 0.2 * br)]);
      const sp = spline(spine, 14), N = sp.length, nrm = [], cum = [0];
      for (let i = 0; i < N; i++) {
        const a = sp[Math.max(0, i - 1)], b = sp[Math.min(N - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        nrm.push([(b[1] - a[1]) / L, -(b[0] - a[0]) / L]);
        if (i) cum.push(cum[i - 1] + Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]));
      }
      const side = (i, k) => [sp[i][0] + nrm[i][0] * sp[i][2] * k, sp[i][1] + nrm[i][1] * sp[i][2] * k];
      // bristled: fur spikes along the outline
      const spike = (i) => (br > 0 && i > 10 ? 1 + br * (i % 4 === 0 ? 0.16 : i % 4 === 2 ? -0.03 : 0.05) : 1);
      const tl = [];
      for (let i = 0; i < N; i++) tl.push(side(i, spike(i)));
      for (let i = N - 1; i >= 0; i--) tl.push(side(i, -spike(i + 2)));
      G.shape(ctx, tl, { fill: TAIL_L, stroke: LINE, lw: 4.5, amp: br > 0 ? 0 : 0.5, seed: seed + 1 });
      ctx.save(); ctx.beginPath(); G.path(ctx, tl); ctx.clip();
      // point at arc-length fraction f (extrapolated past the tip), k across the tail (-1 … 1 = edge to edge)
      const at = (f, k) => {
        const T = cum[N - 1], d = f * T;
        if (d >= T) { const a = side(N - 2, k), b = side(N - 1, k), e = (d - T) / (T - cum[N - 2]); return [b[0] + (b[0] - a[0]) * e, b[1] + (b[1] - a[1]) * e]; }
        let i = 1; while (i < N - 1 && cum[i] < d) i++;
        const u = Math.max(0, (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)), a = side(i - 1, k), b = side(i, k);
        return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      };
      // each band edge bows toward the tip in the middle of the tail, so the bands follow the curve
      const edge = (f) => { const e = []; for (let j = -7; j <= 7; j++) { const k = j / 5; e.push(at(f + TAIL_BOW * (1 - Math.min(1, k * k)), k)); } return e; };
      ctx.fillStyle = TAIL_D;
      for (const [f0, f1] of TAIL_BANDS) {
        ctx.beginPath(); G.path(ctx, [...edge(f0 - (f0 <= 0 ? 0.2 : 0)), ...edge(f1 + (f1 >= 1 ? 0.3 : 0)).reverse()], true); ctx.fill();
      }
      ctx.restore();
      G.shape(ctx, tl, { stroke: LINE, lw: 4.5, amp: br > 0 ? 0 : 0.5, seed: seed + 1 });
    }
    ctx.restore();

    // --- legs: short grey-brown fur legs, dark-brown socks with a zigzag fur edge, big dark feet with toes
    if (legs) for (const sd of [-1, 1]) {
      const M = (pts) => mir(pts, sd);
      const leg = M(smooth([[4, -202 - DL], [112, -202 - DL], [116, -166 - DL * 0.75], [111, -122 - DL * 0.4], [101, -84], [97, -40], [45, -40], [42, -78], [34, -118 - DL * 0.35], [22, -150 - DL * 0.6], [8, -170 - DL * 0.85]]));
      G.shape(ctx, leg, { fill: FUR, stroke: LINE, lw: 4.5, seed: seed + 5 + sd, amp: 0.5 });
      ctx.save(); ctx.beginPath(); G.path(ctx, leg); ctx.clip();
      G.shape(ctx, M([[28, -62], [38, -74], [47, -60], [58, -80], [68, -60], [80, -78], [90, -60], [101, -73], [114, -62], [114, -20], [28, -20]]), { fill: PAW, lw: 0, amp: 0, seed: seed + 6, second: false });
      ctx.restore();
      G.shape(ctx, leg, { stroke: LINE, lw: 4.5, seed: seed + 5 + sd, amp: 0.5 });
      { const ky = -112 - DL * 0.42; G.line(ctx, M(quad([56, ky], [74, ky + 11], [92, ky - 2], 6)), { lw: 3, color: 'rgba(21,18,16,0.75)', seed: seed + 7 + sd, amp: 0.2 }); } // knee
      G.shape(ctx, smooth(M([[36, -20], [44, -42], [66, -55], [100, -55], [130, -45], [147, -25], [142, -7], [114, 1], [62, 1], [40, -5]])), { fill: PAW, stroke: LINE, lw: 4.5, seed: seed + 8 + sd, amp: 0.4 });
      for (const tx of [72, 97, 121]) G.line(ctx, M(quad([tx - 3, -1], [tx - 1, -11], [tx + 4, -17], 4)), { lw: 3, color: LINE, seed: seed + 9 + tx, amp: 0.3 });
    }

    // --- pelvis (v14): a little rounded fur bottom peeking out under the hoodie hem, crotch notch in the middle
    if (legs) {
      const pv = smooth([[-116, -214 - DL], [116, -214 - DL], [124, -180 - DL], [116, -150 - DL], [80, -132 - DL], [44, -126 - DL], [24, -132 - DL], [10, -140 - DL], [0, -142 - DL], [-10, -140 - DL], [-24, -132 - DL], [-44, -126 - DL], [-80, -132 - DL], [-116, -150 - DL], [-124, -180 - DL]]);
      G.shape(ctx, pv, { fill: FUR, stroke: LINE, lw: 4.5, seed: seed + 4, amp: 0.4 });
      ctx.save(); ctx.beginPath(); G.path(ctx, pv); ctx.clip();
      ctx.fillStyle = 'rgba(40,25,15,0.18)'; ctx.fillRect(-130, -214 - DL, 260, 26);
      ctx.restore();
      // outline: the hips on both sides and the rounded arch between the legs (the flat style drops strokes on filled shapes)
      for (const sd of [-1, 1]) G.line(ctx, mir(spline([[112, -214 - DL], [123, -184 - DL], [118, -156 - DL], [110, -146 - DL]], 6), sd), { lw: 4.5, color: LINE, seed: seed + 13 + sd, amp: 0.3 });
      G.line(ctx, spline([[30, -130 - DL], [12, -140 - DL], [0, -142 - DL], [-12, -140 - DL], [-30, -130 - DL]], 6), { lw: 4.5, color: LINE, seed: seed + 15, amp: 0.3 });
    }
    // ===== torso frame (leans / squashes about the hips): hoodie, bag, arms, head
    ctx.save();
    ctx.translate(0, -DL);
    ctx.translate(PIV[0], PIV[1]); ctx.rotate(P.lean); ctx.scale(qx, qy); ctx.translate(-PIV[0], -PIV[1]);
    const ch = P.chest, sL = P.shL, sR = P.shR, sM = (sL + sR) / 2;
    // --- hoodie: compact rounded torso, kangaroo pocket, ribbed hem; the hood roll is drawn later, over the sleeves
    const body = smooth([[-44, -452 - sM], [44, -452 - sM], [78 + ch * 5, -438 - sR * 0.9], [98 + ch * 7, -404 - sR], [114 + ch * 9, -346 - sR * 0.3], [121 + ch * 3, -282], [117, -222], [106, -192],
      [-106, -192], [-117, -222], [-121 - ch * 3, -282], [-114 - ch * 9, -346 - sL * 0.3], [-98 - ch * 7, -404 - sL], [-78 - ch * 5, -438 - sL * 0.9]]);
    G.shape(ctx, body, { fill: HOOD, stroke: LINE, lw: 4.5, seed: seed + 10, amp: 0.5 });
    // soft belly sheen so the dark torso reads as a round volume
    ctx.save(); ctx.beginPath(); G.path(ctx, body); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.beginPath(); ctx.ellipse(-8, -320, 78 + ch * 8, 84, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // kangaroo pocket
    G.shape(ctx, [...quad([-52, -284], [-72, -258], [-84, -216], 6), [-84, -216], [84, -216], ...quad([84, -216], [72, -258], [52, -284], 6), [52, -284]], { fill: HOOD_P, stroke: SEAM, lw: 3, seed: seed + 11, amp: 0.4 });
    // ribbed hem
    G.rrect(ctx, -113, -214, 226, 34, 12, { fill: HOOD, stroke: LINE, lw: 4.5, seed: seed + 12, amp: 0.4 });
    for (let rx = -100; rx <= 100; rx += 12.5) G.line(ctx, [[rx, -208], [rx, -186]], { lw: 1.8, color: HOOD_L, seed: seed + 12 + rx, amp: 0.3 });
    const hy = -sM * 0.8;
    // drawstrings hanging from under the hood (eyelet, cord, aglet)
    for (const [dx0, len] of [[-33, 62], [17, 70]]) {
      G.line(ctx, [[dx0, -410 + hy], [dx0 - 2, -410 + hy + len * 0.5], [dx0 - 1, -410 + hy + len]], { lw: 4.5, color: LINE, seed: seed + 70 + dx0, amp: 0.4 });
      G.line(ctx, [[dx0, -410 + hy], [dx0 - 2, -410 + hy + len * 0.5], [dx0 - 1, -410 + hy + len]], { lw: 2.6, color: CORD, seed: seed + 70 + dx0, amp: 0.4 });
      G.rrect(ctx, dx0 - 4.5, -410 + hy + len - 4, 7, 15, 3, { fill: CORD, stroke: LINE, lw: 2, seed: seed + 72 + dx0, amp: 0.2 });
    }
    // white "T" on the chest (screen right)
        ctx.fillStyle = WHITE; ctx.fillRect(49, -366, 22, 7.5); ctx.fillRect(56.5, -366, 7, 25);

    // --- sling bag: strap from the shoulder (screen right) across the chest to a flap bag at the hip (screen left)
    const A = [96, -432 - sR * 0.8], B = [-78, -262];
    const strap = (f0, f1, hw) => { const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; return [[A[0] + dx * f0 + nx * hw, A[1] + dy * f0 + ny * hw], [A[0] + dx * f1 + nx * hw, A[1] + dy * f1 + ny * hw], [A[0] + dx * f1 - nx * hw, A[1] + dy * f1 - ny * hw], [A[0] + dx * f0 - nx * hw, A[1] + dy * f0 - ny * hw]]; };
    const drawStrap = () => {
      const dx = B[0] - A[0], dy = B[1] - A[1];
      G.shape(ctx, strap(0, 1, 14), { fill: BAG, stroke: LINE, lw: 4, seed: seed + 80, amp: 0.4 });
      G.shape(ctx, strap(0.8, 1.02, 17), { fill: BAG, stroke: LINE, lw: 3.5, seed: seed + 81, amp: 0.4 });
      // diamond buckle on the chest
      ctx.save(); ctx.translate(A[0] + dx * 0.44, A[1] + dy * 0.44); ctx.rotate(Math.PI / 4 + 0.04);
      G.rrect(ctx, -14.5, -14.5, 29, 29, 3, { fill: WHITE, stroke: LINE, lw: 3.5, seed: seed + 82, amp: 0.2 });
      G.rrect(ctx, -8, -8, 16, 16, 2, { fill: BAG, stroke: LINE, lw: 2.5, seed: seed + 83, amp: 0.2, second: false });
      ctx.restore();
    };
    const drawBag = () => {
      // body, side panel, flap with a round stud
      const bb = smooth([[-154, -262], [-140, -271], [-70, -248], [-59, -237], [-64, -190], [-74, -128], [-86, -118], [-170, -126], [-182, -138], [-174, -200]], 5);
      G.shape(ctx, bb, { fill: BAG, stroke: LINE, lw: 4.5, seed: seed + 84, amp: 0.4 });
      ctx.save(); ctx.beginPath(); G.path(ctx, bb); ctx.clip();
      G.shape(ctx, [[-92, -262], [-50, -240], [-70, -110], [-102, -116]], { fill: BAG_M, lw: 0, amp: 0, seed: seed + 85, second: false });
      ctx.restore();
      G.line(ctx, [[-93, -255], [-102, -124]], { lw: 3, color: LINE, seed: seed + 85, amp: 0.3 });
      G.shape(ctx, [...quad([-156, -256], [-152, -272], [-138, -271], 5), [-138, -271], [-93, -256], ...quad([-93, -256], [-96, -226], [-100, -202], 4), ...quad([-100, -202], [-104, -184], [-124, -180], 5), ...quad([-124, -180], [-152, -170], [-170, -178], 5), ...quad([-170, -178], [-179, -184], [-177, -200], 4), ...quad([-177, -200], [-170, -230], [-158, -256], 5)], { fill: BAG, stroke: LINE, lw: 4, seed: seed + 86, amp: 0.4 });
      G.ellipse(ctx, -154, -199, 6.5, 7.5, { fill: METAL, stroke: LINE, lw: 2.5, seed: seed + 87, amp: 0.2, second: false });
    };
    // the bag hangs in front of a hanging arm; an active arm (hand moved away from the hang position) goes over it
    const bagOver = !P.handL || Math.hypot(P.handL[0] - HANG_L[0], P.handL[1] - HANG_L[1]) < 36;
    if (bag) { drawStrap(); if (!bagOver) drawBag(); }

    // --- arms: puffy two-segment sleeves (shoulder → elbow → cuff), ribbed cuffs, dark-brown hands with fingers
    const SH = { L: [SHOULDER_L[0], SHOULDER_L[1] - sL], R: [SHOULDER_R[0], SHOULDER_R[1] - sR] };
    const arms = {}, front = {};
    // outlined union of polygons: all outlines first, then all fills, so overlapping parts merge into one silhouette
    const union = (polys, fill, ol, ink) => {
      ctx.save(); ctx.lineJoin = 'round'; ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = ol * 2;
      for (const p of polys) { ctx.beginPath(); G.path(ctx, p, true); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = fill;
      for (const p of polys) { ctx.beginPath(); G.path(ctx, p, true); ctx.fill(); }
      ctx.restore();
    };
    const drawSleeve = (k) => {
      const a = arms[k], S = SH[k], E = a.E;
      const W = [a.P[0] - a.u[0] * 42, a.P[1] - a.u[1] * 42];
      union([capsule(S, 32, E, 35), capsule(E, 35, W, 32)], SLEEVE, 4.5, LINE);
      // cloth: crease on the inside of the elbow, soft light along the outside
      const v1 = [(S[0] - E[0]) / (Math.hypot(S[0] - E[0], S[1] - E[1]) || 1), (S[1] - E[1]) / (Math.hypot(S[0] - E[0], S[1] - E[1]) || 1)];
      const bx = v1[0] + a.u[0], by = v1[1] + a.u[1], bl = Math.hypot(bx, by);
      if (bl > 0.12) {
        const n = [bx / bl, by / bl], k2 = Math.min(1, bl / 0.9);
        if (bl > 0.3) G.line(ctx, quad([E[0] + n[0] * 34, E[1] + n[1] * 34], [E[0] + n[0] * 20 + v1[0] * 5, E[1] + n[1] * 20 + v1[1] * 5], [E[0] + n[0] * (25 - 18 * k2) - a.u[0] * 3, E[1] + n[1] * (25 - 18 * k2) - a.u[1] * 3], 5), { lw: 3, color: LINE, seed: seed + 91, amp: 0.2 });
        ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.045)'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath();
        G.path(ctx, [[(S[0] + E[0]) / 2 - n[0] * 21, (S[1] + E[1]) / 2 - n[1] * 21], [E[0] - n[0] * 24, E[1] - n[1] * 24], [(E[0] + W[0]) / 2 - n[0] * 20, (E[1] + W[1]) / 2 - n[1] * 20]], false); ctx.stroke(); ctx.restore();
      }
    };
    const drawHand = (k) => {
      const sd = k === 'L' ? -1 : 1, a = arms[k], grip = P['grip' + k];
      const ang = Math.atan2(a.u[1], a.u[0]) - Math.PI / 2;
      // hand frame: +y runs along the forearm toward the fingertips; the thumb points toward the body / upward
      const th = (-sd * a.u[1] + a.u[0] * 0.8) >= 0 ? 1 : -1;
      ctx.save(); ctx.translate(a.P[0], a.P[1]); ctx.rotate(ang);
      if (grip !== 'none') {
        ctx.save(); ctx.translate(0, -22); ctx.rotate(P['rot' + k]); ctx.translate(0, 22); 
        const X = (pts) => pts.map(([px, py]) => [px * th, py]);
        const fing = (x0, y0, deg, len, r = 10) => { const t = (deg * Math.PI) / 180; return X(capsule([x0, y0], r + 1, [x0 + Math.sin(t) * len, y0 + Math.cos(t) * len], r, 6)); };
        const palm = X(smooth([[-27, -26], [27, -26], [33, -6], [31, 14], [20, 26], [-20, 26], [-31, 14], [-33, -6]], 5));
        const HL = 4.5, crease = (pts) => G.line(ctx, X(pts), { lw: 3, color: HAND_INK, seed: seed + 18, amp: 0.2 });
        if (grip === 'open') {
          union([fing(-21, 8, -30, 33), fing(-8, 14, -9, 40), fing(8, 14, 11, 38), fing(22, -8, 68, 30, 9.5), palm], HAND, HL, HAND_INK);
          crease(quad([16, 6], [6, 2], [0, -8], 4));
        } else if (grip === 'hold') {
          union([fing(-19, 10, -5, 30), fing(-2, 12, 0, 34), fing(15, 10, 5, 30), fing(22, -12, 30, 26, 9.5), palm], HAND, HL, HAND_INK);
          for (const fx of [-10.5, 6.5]) crease([[fx, 22], [fx, 40]]);
        } else if (grip === 'point') {
          union([fing(11, 8, 3, 50), palm], HAND, HL, HAND_INK);
          for (const fx of [-17, -4]) crease(quad([fx, 25], [fx + 1, 14], [fx + 5, 8], 4));
          union([fing(27, -10, -62, 30, 9)], HAND, 4, HAND_INK);
        } else if (grip === 'fist') {
          union([X(smooth([[-27, -26], [27, -26], [34, -4], [32, 18], [22, 31], [8, 34], [-8, 34], [-22, 31], [-32, 18], [-34, -4]], 5))], HAND, HL, HAND_INK);
          for (const fx of [-15, 0, 15]) crease(quad([fx, 33], [fx + 1, 22], [fx + 4, 15], 4));
          union([fing(29, -12, -66, 34, 9)], HAND, 4, HAND_INK);
        } else { // relaxed: loosely curled fingers, thumb hanging on the body side
          union([fing(-21, 10, -4, 24), fing(-5, 12, 3, 28), fing(11, 10, 9, 24), fing(25, -12, 24, 30, 9.5), palm], HAND, HL, HAND_INK);
          for (const fx of [-13, 3]) crease(quad([fx, 34], [fx - 1, 24], [fx + 2, 14], 4));
        }
        ctx.restore();
      }
      G.rrect(ctx, -34, -58, 68, 30, 10, { fill: SLEEVE, stroke: LINE, lw: 4.5, seed: seed + 19 + sd, amp: 0.4 });
      for (let rx = -24; rx <= 24; rx += 9.6) G.line(ctx, [[rx, -53], [rx, -33]], { lw: 1.8, color: HOOD_L, seed: seed + 19 + rx, amp: 0.3 });
      ctx.restore();
    };
    for (const k of ['L', 'R']) {
      const sd = k === 'L' ? -1 : 1, tgt = inv(P['hand' + k] || (k === 'L' ? HANG_L : HANG_R));
      const a = P['elbow' + k] ? { E: inv(P['elbow' + k]), P: tgt } : arm(SH[k], tgt, sd, P['bend' + k]);
      const fl = Math.hypot(a.P[0] - a.E[0], a.P[1] - a.E[1]) || 1;
      a.u = [(a.P[0] - a.E[0]) / fl, (a.P[1] - a.E[1]) / fl];
      arms[k] = a;
      front[k] = a.P[1] < HEAD_Y + ARM_FRONT_Y;
      out['hand' + k] = local2world(fwd(a.P));
    }
    const propAt = [(arms.L.P[0] + arms.R.P[0]) / 2, (arms.L.P[1] + arms.R.P[1]) / 2];
    out.prop = local2world(fwd(propAt));
    out.scale = s;
    const order = P.top === 'L' ? ['R', 'L'] : ['L', 'R'];
    const drawArms = (ks) => {
      if (prop && ks.length === 2) { ks.forEach(drawSleeve); prop(ctx, propAt); ks.forEach(drawHand); }
      else for (const k of ks) { drawSleeve(k); drawHand(k); }
    };
    drawArms(order.filter((k) => !front[k]));
    // the strap lies over the shoulder cap (redrawn on top of the sleeve)
    if (bag && !front.R) {
      const q = strap(0, 0.2, 14);
      G.shape(ctx, q, { fill: BAG, lw: 0, amp: 0, seed: seed + 88, second: false });
      for (const e of [[q[0], q[1]], [q[3], q[2]]]) G.line(ctx, e, { lw: 4, color: LINE, seed: seed + 89, amp: 0.3 });
    }
    // hood: a soft roll lying around the neck (outlined on the outside only, so it reads as part of the hoodie), V fold at the front
    { const hp = [[-104, -424 + hy], [-114, -448 + hy], [-106, -476 + hy], [-54, -486 + hy], [54, -486 + hy], [108, -476 + hy], [116, -448 + hy], [104, -424 + hy]];
      const lower = [[104, -424 + hy], [58, -410 + hy], [-8, -396 + hy], [-70, -410 + hy], [-104, -424 + hy]];
      const top = spline(hp, 6);
      G.shape(ctx, [...top, ...spline(lower, 6)], { fill: HOOD, lw: 0, amp: 0, seed: seed + 20, second: false });
      G.line(ctx, top, { lw: 4.5, color: LINE, seed: seed + 20, amp: 0.4 });
      G.line(ctx, spline([[104, -424 + hy], [80, -418 + hy], [50, -424 + hy], [-8, -404 + hy]], 6), { lw: 3, color: SEAM, seed: seed + 21, amp: 0.3 });
      G.line(ctx, spline([[-104, -424 + hy], [-82, -418 + hy], [-58, -424 + hy], [-8, -404 + hy]], 6), { lw: 3, color: SEAM, seed: seed + 22, amp: 0.3 }); }
    for (const dx0 of [-33, 17]) G.ellipse(ctx, dx0, -411 + hy, 4.5, 4.5, { fill: SEAM, stroke: CORD, lw: 2.5, seed: seed + 69 + dx0, amp: 0.1, second: false });
    if (bag && bagOver) drawBag();

    // --- head
    const hdX = HEAD_X + P.headX, hdY = HEAD_Y - neck + headY + P.headY - sM * 0.5, hdRot = headRot + P.headRot;
    if (neck > 0) { // v14 neck: a short fur column from inside the hood roll up under the jaw
      const nb = -478 + hy, nt = hdY + 64;
      const nk = smooth([[-44, nb], [-40, (nb + nt) / 2], [-48, nt], [52, nt], [44, (nb + nt) / 2], [48, nb]]);
      G.shape(ctx, nk, { fill: FUR, stroke: LINE, lw: 4, seed: seed + 2, amp: 0.3 });
      G.line(ctx, [[-30, nt - 6], [-26, nb + 6]], { lw: 2.5, color: 'rgba(40,25,15,0.35)', seed: seed + 3, amp: 0.3 });
    }
    out.head = local2world(fwd([hdX, hdY]));
    ctx.save();
    ctx.translate(hdX, hdY);
    ctx.rotate(hdRot);
    // head turn: face features slide sideways inside the fixed head outline (most in the middle, nothing at the cheek tips)
    const T = Math.max(-1, Math.min(1, turn)) * 50;
    const wx = (px) => px + T * Math.max(0, 1 - (px / 180) * (px / 180));
    const W = (pts) => pts.map(([a, b]) => [wx(a), b]);
    // ears: rounded triangles; dark back, cream inner rim (wide on the crown side), dark hollow, cream fluff at the base
    for (const sd of [-1, 1]) {
      const M = (pts) => mir(pts, sd);
      const ear = [...quad([44, -99], [70, -138], [120, -147], 10), ...quad([120, -147], [137, -148], [136, -131], 4), ...quad([136, -131], [133, -85], [123, -28], 8), [123, -28], [78, -40]];
      G.shape(ctx, M(ear), { fill: EAR, stroke: LINE, lw: 4.5, seed: seed + 22 + sd });
      // inside (as on the sheet): cream rim - a broad stripe on the crown side, a thin edge on the outer side - around a
      // DARK hollow; the dark back of the ear stays visible toward the crown; cream fluff at the base of the stripe
      const rim = [[125, -140], [131, -129], [130, -86], [121, -34], [98, -40], [64, -70], [70, -86], [97, -113]];
      G.shape(ctx, M(rim), { fill: CREAM, lw: 0, amp: 0, seed: seed + 23 + sd, second: false });
      const hollow = [[126, -125], [126.5, -86], [117, -36], [100, -42], [84, -56], [80, -70], [104, -101]];
      G.shape(ctx, M(hollow), { fill: EAR_IN, lw: 0, amp: 0, seed: seed + 24 + sd, second: false });
      G.shape(ctx, M([[78, -90], [92, -90], [108, -85], [95, -80], [109, -72], [93, -69], [101, -58], [84, -60], [72, -74]]), { fill: CREAM, lw: 0, amp: 0, seed: seed + 25 + sd, second: false });
    }
    // head: rounded dome between the ears, flaring out to pointed cheek tufts at nose level (the widest point), then a
    // wide soft jaw. [x, y, outward bulge of the edge leading to this point]
    const halfHead = (v) => {
      const fl = [[0, -112, 0], [38, -108, 2], [72, -94, 3], [97, -73, 3], [117, -45, 3], [134, -19, 2], [151, 5, 0],
        [176 - v * 3, 34 + v * 2, -4], [152, 42, -3], [169 + v * 2, 54, 3], [141, 72, -3],
        [112, 97, 3], [76, 110, 3], [38, 115, 2], [0, 116, 1]];
      const h = [];
      for (let i = 1; i < fl.length; i++) {
        const p = fl[i - 1], q = fl[i], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
        h.push(...quad(p, [(p[0] + q[0]) / 2 + (dy / L) * q[2], (p[1] + q[1]) / 2 - (dx / L) * q[2]], q, 6));
      }
      h.push([0, 116]);
      return h;
    };
    const head = [...halfHead(0), ...mir(halfHead(1), -1).reverse().slice(1, -1)];
    G.shape(ctx, head, { fill: FUR, stroke: LINE, lw: 4.5, amp: 0.4, seed: seed + 26 });
    ctx.save(); ctx.beginPath(); G.path(ctx, head); ctx.clip();
    // wide cream muzzle wrapping the nose; grey cheeks stay outside it
    { const mz = [[0, 34], [22, 36], [46, 44], [64, 59], [70, 79], [60, 97], [32, 106], [0, 108]];
      ctx.save(); ctx.translate(T * 0.45, 0);
      G.shape(ctx, smooth([...mz, ...mir(mz.slice(1, -1), -1).reverse()]), { fill: CREAM, lw: 0, amp: 0.2, seed: seed + 29, second: false });
      ctx.restore(); }
    // mask: cream brow ridge / rim + dark lens around each eye, fur bridge between
    const bdef = BROWS[brows] || BROWS.flat;
    const lens = {}, crease = {};
    for (const sd of [-1, 1]) {
      const b = Array.isArray(bdef) ? bdef[sd < 0 ? 0 : 1] : bdef;
      G.shape(ctx, smooth(W(mir(rimPts(b), sd))), { fill: CREAM, lw: 0, amp: 0.3, seed: seed + 27 + sd, second: false });
      lens[sd] = smooth(W(mir(lensPts(b), sd)));
      G.shape(ctx, lens[sd], { fill: MASK, lw: 0, amp: 0.3, seed: seed + 28 + sd, second: false });
      crease[sd] = W(mir(spline(creasePts(b), 5), sd));
    }
    ctx.restore();
    G.shape(ctx, head, { stroke: LINE, lw: 4.5, amp: 0.4, seed: seed + 26 });
    // crown flick (as on the sheet): a pointed lock leaning to the left, small hair line beside it
    G.shape(ctx, [[16, -100], [6, -119], [-16, -129], [-8, -117], [-11, -100]], { fill: FUR, lw: 0, amp: 0, seed: seed + 39, second: false });
    G.line(ctx, [...quad([16, -108], [11, -124], [-16, -129], 6), ...quad([-16, -129], [-6, -121], [-10, -107], 5), [-10, -107]], { lw: 4.5, color: LINE, seed: seed + 39, amp: 0.5 });
    G.line(ctx, quad([-36, -74], [-30, -84], [-16, -86], 5), { lw: 2.5, color: FUR_SH, seed: seed + 38 });

    // eyes: cream-white with a big black pupil and one highlight; heavy upper lid (smug: slanted down toward the nose)
    const mode = (sd) => (eyes === 'happy' || (eyes === 'wink' && sd < 0) ? 'arc' : eyes === 'closed' ? 'shut' : 'open');
    const ecfg = EYES[eyes === 'wink' ? 'smug' : eyes === 'normal' && brows === 'annoyed' ? 'annoyed' : eyes] || EYES.normal;
    const pick = (v, sd) => (Array.isArray(v) ? v[sd < 0 ? 0 : 1] : v);
    for (const sd of [-1, 1]) {
      const ks = 1 - sd * T * 0.0015;          // the eye on the far side of a turned head is a little smaller
      const ex = sd * 58 + T * 0.6, ey = 20, m = mode(sd);
      const dark = (pts, lw) => { // dark stroke readable on the dark mask: faint light edge under it
        ctx.save(); ctx.translate(0, 2.5); G.line(ctx, pts, { lw: lw + 1, color: 'rgba(217,202,187,0.3)', seed: seed + 31 + sd, amp: 0.2 }); ctx.restore();
        G.line(ctx, pts, { lw, color: '#0B0908', seed: seed + 31 + sd, amp: 0.2 });
      };
      if (m === 'arc') { dark(quad([ex - 24 * ks, ey + 7], [ex, ey - 19], [ex + 24 * ks, ey + 7], 10).concat([[ex + 24 * ks, ey + 7]]), 6); continue; }
      if (m === 'shut' || blink >= 0.95) { dark(quad([ex - 23 * ks, ey + 1], [ex, ey + 13], [ex + 23 * ks, ey + 1], 10).concat([[ex + 23 * ks, ey + 1]]), 5.5); continue; }
      const big = ecfg.big * ks;
      const rx = 27.5 * big, ry = 25 * big * (ecfg.tall || 1);
      const cover = Math.max(pick(ecfg.lid, sd), blink);
      const tilt = pick(ecfg.tilt, sd), arch = ecfg.arch, lift = ecfg.lift;   // tilt: + = inner end of the lid lower
      const lidTop = (u) => cover > 0 ? ey - ry + ry * 2 * cover - sd * tilt * u - arch * (1 - u * u) : -1e9;
      const lidBot = (u) => ey + ry - lift * (1 - u * u);
      const open = [];
      for (let i = 0; i < 44; i++) {
        const a = (i / 44) * Math.PI * 2, u = Math.cos(a);
        const b = lidBot(u), tp = Math.min(lidTop(u), b - 1);
        open.push([ex + u * rx, Math.max(tp, Math.min(b, ey + Math.sin(a) * ry))]);
      }
      G.shape(ctx, open, { fill: EYE, lw: 0, amp: 0, seed: seed + 35 + sd, second: false });
      ctx.save(); ctx.beginPath(); G.path(ctx, open); ctx.clip();
      const pr = 16.5 * big * ecfg.pup;
      const px = ex + Math.max(-1, Math.min(1, (look * 8.5 + ecfg.dx) / (rx - pr + 2))) * (rx - pr + 2);
      const py = ey + ecfg.dy + lookY * 6;
      ctx.fillStyle = '#0E0C0B'; ctx.beginPath(); ctx.ellipse(px, py, pr * 0.97, pr * 1.03, 0, 0, Math.PI * 2); ctx.fill();
      // one small highlight, tucked under the lid
      const hr = Math.max(2.6, pr * 0.2), hx = px + pr * 0.42, hy = Math.max(py - pr * 0.42, lidTop((hx - ex) / rx) + hr + 2.5);
      ctx.fillStyle = '#FFFDF8'; ctx.beginPath(); ctx.ellipse(hx, hy, hr, hr * 0.92, -0.4, 0, Math.PI * 2); ctx.fill();
      // soft shadow of the lid on the eyeball
      if (cover > 0) { ctx.strokeStyle = 'rgba(40,30,25,0.22)'; ctx.lineWidth = 7; ctx.beginPath(); for (let k = -11; k <= 11; k++) { const u = k / 10; ctx.lineTo(ex + u * rx, lidTop(u) + 3); } ctx.stroke(); }
      ctx.restore();
      G.shape(ctx, open, { stroke: '#0B0908', lw: 2.6, seed: seed + 35 + sd, amp: 0.15 });
      if (cover > 0) {
        // heavy lid: a straight edge across the top of the eye only (no lashes, nothing past the corners)
        const lp = [];
        for (let k = -24; k <= 24; k++) { const u = k / 24, yl = lidTop(u); if (yl >= ey - ry * Math.sqrt(1 - u * u) - 0.5 && yl < lidBot(u)) lp.push([ex + u * rx, yl]); }
        if (lp.length > 1) G.line(ctx, lp, { lw: 4.2, color: '#0B0908', seed: seed + 37 + sd, amp: 0.1 });
      }
    }
    // brows: heavy dark edge where the cream wedge meets the lens (thickest toward the nose, tapering outward),
    // and the crease around the wedge's inner end
    for (const sd of [-1, 1]) {
      G.line(ctx, lens[sd].slice(0, 36), { lw: 4, color: '#0B0908', seed: seed + 40 + sd, amp: 0.3 });
      G.line(ctx, lens[sd].slice(0, 27), { lw: 6.5, color: '#0B0908', seed: seed + 41 + sd, amp: 0.3 });
      G.line(ctx, lens[sd].slice(0, 19), { lw: 9, color: '#0B0908', seed: seed + 42 + sd, amp: 0.3 });
      G.line(ctx, crease[sd], { lw: 3, color: '#0B0908', seed: seed + 57 + sd, amp: 0.2 });
    }
    // nose + mouth sit on the turned centre line of the face
    ctx.save(); ctx.translate(T, 0);
    // nose: small, near-black, soft highlight
    ctx.save(); ctx.translate(0, 54); ctx.scale(0.98, 0.96); ctx.translate(0, -54);
    G.shape(ctx, smooth([[-22, 44], [-12, 39], [0, 38], [12, 39], [22, 44], [21, 55], [11, 65], [0, 68], [-11, 65], [-21, 55]]), { fill: NOSE, stroke: '#0B0908', lw: 3.5, seed: seed + 43, amp: 0.3 });
    ctx.fillStyle = 'rgba(255,245,235,0.3)'; ctx.beginPath(); ctx.ellipse(-2, 45, 10, 2.8, -0.05, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // mouth
    const my = 82;
    if (typeof mouth === 'object') {
      const op = Math.max(0, Math.min(1, mouth.open || 0)), wd = mouth.wide || 0;
      if (op < 0.08) G.line(ctx, [[-18, my], [2, my + 4], [24, my - 2]], { lw: 4, color: INK, seed: seed + 44 });
      else {
        // talking: lopsided D-shaped mouth (flat top, right corner pulled up), tongue inside
        const w = 18 + wd * 10, d = 5 + 17 * op, xl = -w + 6, xr = w + 12, yl = my - 2, yr = my - 9;
        const mp = [...quad([xl, yl], [(xl + xr) / 2, (yl + yr) / 2 + 3], [xr, yr], 6), ...quad([xr, yr], [xr - 4, my + d * 0.9], [(xl + xr) / 2, my + d], 6), ...quad([(xl + xr) / 2, my + d], [xl + 3, my + d * 0.9], [xl, yl], 6)];
        G.shape(ctx, mp, { fill: '#4A1F1E', stroke: INK, lw: 4, seed: seed + 45, amp: 0.3 });
        ctx.save(); ctx.beginPath(); G.path(ctx, mp); ctx.clip();
        ctx.fillStyle = '#D9727A'; ctx.beginPath(); ctx.ellipse((xl + xr) / 2 + 2, my + d + 2, w * 0.6, d * 0.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        G.line(ctx, [[xr - 3, yr - 7], [xr + 4, yr - 1], [xr + 6, yr + 7]], { lw: 3, color: INK, seed: seed + 56 });
      }
    } else if (mouth === 'smirk') {
      G.line(ctx, spline([[-2, my - 4], [10, my + 3], [25, my + 5], [40, my - 3], [50, my - 15]], 6), { lw: 3.5, color: INK, seed: seed + 46, amp: 0.3 });
      G.line(ctx, [[46, my - 21], [53, my - 17], [55, my - 9]], { lw: 3, color: INK, seed: seed + 56 });
    }
    else if (mouth === 'smile') G.line(ctx, spline([[-24, my - 5], [-10, my + 4], [10, my + 5], [26, my - 4], [30, my - 8]], 5), { lw: 4, color: INK, seed: seed + 47 });
    else if (mouth === 'flat') G.line(ctx, [[-15, my + 3], [-5, my + 1], [8, my + 1], [16, my + 3]], { lw: 4, color: INK, seed: seed + 48 });
    else if (mouth === 'frown') G.line(ctx, spline([[-20, my + 8], [-9, my], [7, my - 1], [20, my + 7]], 5), { lw: 4, color: INK, seed: seed + 49 });
    else if (mouth === 'grit') {
      G.rrect(ctx, -26, my - 8, 52, 18, 6, { fill: WHITE, stroke: INK, lw: 4, seed: seed + 53 });
      G.line(ctx, [[-26, my + 1], [26, my + 1]], { lw: 2.5, color: INK, seed: seed + 54 });
      for (const gx of [-10, 6]) G.line(ctx, [[gx, my - 8], [gx, my + 10]], { lw: 2, color: INK, seed: seed + 55 + gx });
    }
    else if (mouth === 'o') {
      // small puzzled open mouth
      G.shape(ctx, smooth([[-9, my + 6], [-5, my - 2], [3, my - 4], [10, my + 1], [10, my + 9], [0, my + 11]], 5), { fill: '#4A1F1E', stroke: INK, lw: 3.5, seed: seed + 50, amp: 0.2 });
      ctx.fillStyle = '#C9656E'; ctx.beginPath(); ctx.ellipse(1, my + 7, 5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    else if (mouth === 'open' || mouth === 'grin') {
      const pts = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (i / 12); pts.push([Math.cos(a) * 28, my - 6 + Math.sin(a) * (mouth === 'grin' ? 19 : 24)]); }
      G.shape(ctx, pts, { fill: '#4A1F1E', stroke: INK, lw: 4, seed: seed + 51 });
      if (mouth === 'grin') { ctx.fillStyle = WHITE; ctx.fillRect(-22, my - 5, 44, 7); }
      else { ctx.fillStyle = '#D9727A'; ctx.beginPath(); ctx.ellipse(0, my + 11, 12, 5.5, 0, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
    if (blush > 0) { ctx.save(); ctx.globalAlpha *= blush; ctx.fillStyle = '#E58A8A'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(wx(sd * 86), 70, 14, 7, 0, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
    if (sweat > 0) { ctx.save(); ctx.globalAlpha *= sweat; G.shape(ctx, [[104, -40], [114, -16], [104, -6], [94, -16]], { fill: '#9ED3F0', lw: 3, seed: seed + 52 }); ctx.restore(); }

    // santa hat
    if (santa) {
      ctx.save(); ctx.translate(0, -90);
      G.shape(ctx, [[-90, 12], [-56, -60], [0, -100], [70, -84], [130, -20], [150, 34], [128, 40], [100, 0], [90, 14]], { fill: RED, lw: 4.5, seed: seed + 60, hatch: { color: 'rgba(0,0,0,0.1)', gap: 8 } });
      G.rrect(ctx, -100, -4, 200, 40, 20, { fill: WHITE, lw: 4.5, seed: seed + 61 });
      G.ellipse(ctx, 146, 44, 22, 22, { fill: WHITE, lw: 4, seed: seed + 62 });
      ctx.restore();
    }
    ctx.restore(); // head
    drawArms(order.filter((k) => front[k]));
    if (prop && front.L !== front.R) prop(ctx, propAt);
    ctx.restore(); // torso frame
    ctx.restore();
    return out;
  };
  Ch.tanuki.POSES = POSES;
  Ch.tanuki.EXPRESSIONS = EXPRESSIONS;
  Ch.tanuki.BROWS = BROWS;
  Ch.tanuki.HANG = { L: HANG_L, R: HANG_R };
  Ch.tanuki.HEAD = [HEAD_X, HEAD_Y];
})();
