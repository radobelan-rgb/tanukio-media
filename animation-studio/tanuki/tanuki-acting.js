// Acting layer for the code tanuki (v13): extra poses + keyframed performance with anticipation, overshoot,
// settle, idle motion and animated gestures. Pure function of t. Load after tanuki.js.
(function () {
  const Ch = globalThis.Ch, U = globalThis.U;
  const P = Ch.tanuki.POSES;
  const EXTRA = {
    facepalm: { lean: 0.03, shR: 14, headRot: 0.14, headY: 14, headX: 4, tail: 0.2, droop: 0.6, handR: [34, -585], gripR: 'open', rotR: -0.3, handL: [-146, -190], gripL: 'open', top: 'R' },
    think: { lean: 0.01, headRot: -0.07, headY: 2, handR: [44, -462], gripR: 'fist', rotR: -0.6, handL: [26, -330], elbowL: [-120, -300], gripL: 'fist', top: 'R' },
    akimbo: { chest: 0.8, shL: 6, shR: 6, headRot: -0.04, headY: -4, tail: -0.6, handL: [-104, -236], elbowL: [-214, -322], handR: [100, -236], elbowR: [212, -322], gripL: 'fist', gripR: 'fist' },
    thumbs: { lean: -0.02, chest: 0.6, headRot: -0.05, tail: -0.6, handR: [196, -440], gripR: 'fist', rotR: -1.4, handL: [-146, -190] },
    shock: { lean: -0.05, squash: 1.04, shL: 22, shR: 22, headY: -10, tail: -0.8, bristle: 1, handL: [-210, -470], handR: [210, -470], gripL: 'open', gripR: 'open', rotL: -0.5, rotR: 0.5 },
    sad: { lean: 0.03, squash: 0.985, shL: -8, shR: -9, headRot: 0.11, headX: 4, headY: 24, droop: 0.6, gripL: 'relaxed', gripR: 'relaxed' },
    present: { lean: 0.02, headRot: 0.04, handR: [250, -330], gripR: 'open', rotR: 0.9, handL: [-146, -190] },
  };
  Ch.tanuki.ACT_POSES = EXTRA;
  const pose = (name) => (typeof name === 'object' ? name : EXTRA[name] || P[name] || P.neutral);
  const easeBack = (u) => { const c = 1.9; u = Math.max(0, Math.min(1, u)); return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };

  // keys: [{ t, pose, expr, x (offset), anim: 'wave'|'clap'|'shake'|'nod'|'bounce', dur }]
  Ch.tanukiAct = (ctx, t, keys, base = {}) => {
    let i = -1;
    for (let k = 0; k < keys.length; k++) if (t >= keys[k].t) i = k;
    const cur = keys[Math.max(0, i)], prev = keys[Math.max(0, i - 1)];
    const TR = cur.dur || 0.32;
    const u = i <= 0 ? 1 : (t - cur.t) / TR;
    const k = i <= 0 ? 1 : easeBack(u);                       // overshoot then settle
    const antic = i > 0 && u < 0 ? 0 : (i > 0 && u < 0.35 ? Math.sin(Math.PI * u / 0.35) : 0); // squash at the start of a move
    const from = pose(prev.pose), to = pose(cur.pose);
    const o = { ...base };
    const P0 = Object.assign({}, P.neutral, from), P1 = Object.assign({}, P.neutral, to);
    o.pose = u >= 1 ? P1 : { from: P0, to: P1, t: Math.min(1.08, k) };
    o.expr = u < 0.4 && prev.expr ? prev.expr : cur.expr;
    const x0 = prev.x || 0, x1 = cur.x || 0;
    o.x = (base.x || 0) + x0 + (x1 - x0) * Math.min(1, k);
    const a = t - cur.t;
    // idle: breathing, weight shift, tail, blinks (more blinks right after a move)
    o.sy = (base.sy || 1) * (1 + 0.006 * Math.sin(t * 2.4)) * (1 - 0.05 * antic);
    o.sx = (base.sx || 1) * (1 + 0.03 * antic);
    o.rot = (base.rot || 0) + 0.012 * Math.sin(t * 1.3) + (cur.lean || 0);
    o.tail = (to.tail != null ? to.tail : -0.3) + 0.18 * Math.sin(t * 2.6);
    const bl = (t % 3.3) < 0.11 || (a > 0.05 && a < 0.16);
    o.blink = bl ? 1 : 0;
    // animated gestures on top of the pose
    if (cur.anim === 'wave' && a >= 0) { o.handR = [230 + 34 * Math.sin(a * 11), -540 + 10 * Math.cos(a * 11)]; o.gripR = 'open'; }
    if (cur.anim === 'shake' && a >= 0) o.turn = 0.35 * Math.sin(a * 13) * Math.exp(-a * 1.6);
    if (cur.anim === 'nod' && a >= 0) o.sy *= 1 - 0.02 * Math.abs(Math.sin(a * 9)) * Math.exp(-a * 2);
    if (cur.anim === 'bounce' && a >= 0) o.y = (base.y || 0) - 26 * Math.abs(Math.sin(a * 8)) * Math.exp(-a * 1.5);
    if (cur.anim === 'stagger' && a >= 0) { o.x += -60 * (1 - Math.exp(-a * 6)); o.rot += -0.08 * Math.exp(-a * 3) * Math.sin(a * 10); }
    if (cur.sweat) o.sweat = 1;
    if (cur.droop != null) o.droop = cur.droop;
    if (cur.look != null) o.look = cur.look;
    return Ch.tanuki(ctx, o);
  };
})();
