// 52-WEEK CHALLENGE v2 (9:16). Single source of truth for sound AND picture.
// The timeline is built from the real voice recordings (lines.js from prep.js): every stamp, pop and caption
// word is placed on a word of the tanuki's voice, so nothing can drift.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const LINES = node ? require('./lines') : globalThis.LINES;
  const { m, makeClock } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 112, offset: 0 });
  const { T, BEAT } = clock;

  const TEXT = {
    w1: "Start this January first. By December, you'll have saved more than all of this year.",
    w2: 'Week one, you save five euros. Week two, ten. Week three, fifteen.',
    w3: 'Broke? Two-euro steps. Brave? Ten.',
    w4: 'Five-euro steps? Almost seven grand. No raise needed.',
    w5: "Here's the catch. Week fifty-two: two hundred and sixty euros. In one week. In December.",
    w6: 'Gifts. Parties. Nobody survives that.',
    w7: 'So flip it. Start at two hundred and sixty, while the New Year energy lasts. Finish December on five.',
    w8: "Comment FLIP. I'll send you the stamp card. Print it. Stamp it. Every Friday.",
  };
  // ---------- word times from the loudness envelope (energy-proportional), so pauses are respected ----------
  function wordsOf(key, at) {
    const L = LINES[key] || { dur: 3 };
    const words = TEXT[key].split(/\s+/);
    const wgt = words.map((w) => w.replace(/[^A-Za-z0-9€]/g, '').length + 1.5);
    const tot = wgt.reduce((a, b) => a + b, 0);
    let cumE = null;
    if (L.env) { cumE = [0]; for (const e of L.env) cumE.push(cumE[cumE.length - 1] + (e > 0.08 ? e : 0)); }
    const timeAtFrac = (f) => {
      if (!cumE) return f * L.dur;
      const target = f * cumE[cumE.length - 1];
      for (let i = 1; i < cumE.length; i++) if (cumE[i] >= target) { const a = cumE[i - 1], b = cumE[i]; return Math.min(L.dur, (i - 1 + (b > a ? (target - a) / (b - a) : 0)) / 30); }
      return L.dur;
    };
    let acc = 0;
    return words.map((w, i) => { const t0 = at + timeAtFrac(acc / tot); acc += wgt[i]; const t1 = at + timeAtFrac(acc / tot); return { w, t: t0, end: t1, i }; });
  }

  // ---------- the timeline ----------
  const voice = [];
  const GAP = { w1: 0.35, w2: 0.3, w3: 0.3, w4: 0.45, w5: 0.15, w6: 0.45, w7: 0.35, w8: 0 };
  let cur = 0.25;
  for (const k of ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8']) {
    const d = (LINES[k] || { dur: 3 }).dur;
    const words = wordsOf(k, cur);
    voice.push({ key: k, at: cur, end: cur + d, text: TEXT[k], words });
    cur += d + GAP[k];
  }
  const V = Object.fromEntries(voice.map((v) => [v.key, v]));
  const word = (k, re, n = 0) => { const ws = V[k].words.filter((w) => re.test(w.w)); return (ws[n] || ws[0] || V[k].words[0]); };

  const ev = {};
  // scenes (cuts sit a hair before each new line)
  ev.s1 = 0; ev.s2 = V.w2.at - 0.12; ev.s3 = V.w3.at - 0.12; ev.s4 = V.w4.at - 0.12; ev.s5 = V.w5.at - 0.12; ev.s6 = V.w7.at - 0.12; ev.s7 = V.w8.at - 0.12;
  // 1: jar + calendar flight
  ev.calFly = word('w1', /December/).t - 0.15;
  ev.jarFull = V.w1.end;
  // 2: three stamps on the amounts
  ev.stamps = [word('w2', /^five/).t, word('w2', /^ten/).t, word('w2', /^fifteen/).t];
  // 3: pick your step
  ev.pickSmall = word('w3', /Broke/).t; ev.pickBig = word('w3', /^Ten/).t; ev.pickMid = V.w3.end + 0.05;
  // 4: reveal
  ev.fill0 = V.w4.at; ev.reveal = word('w4', /seven/).t; ev.revealSmall = word('w4', /raise/).t;
  // 5: the problem
  ev.week52 = word('w5', /fifty/).t; ev.card260 = word('w5', /hundred/).t; ev.inDec = word('w5', /December/).t;
  ev.gifts = word('w6', /Gifts/).t; ev.party = word('w6', /Parties/).t; ev.nobody = word('w6', /Nobody/).t;
  // 6: flip
  ev.flip = word('w7', /flip/).t; ev.big = word('w7', /hundred/).t; ev.small = word('w7', /^five/).t; ev.same = word('w7', /Finish/).t;
  // 7: comment + card
  ev.comment = word('w8', /FLIP/).t; ev.card = word('w8', /stamp/).t; ev.stampIt = word('w8', /Stamp/, 0).t; ev.friday = word('w8', /Friday/).t;
  ev.logo = V.w8.end + 0.1;
  ev.loop = V.w8.end + 1.3; // back to the opening jar (loop)
  const DURATION = +(ev.loop + 0.6).toFixed(2);

  // ---------- coins for scene 1 (seeded) ----------
  const rng = U.mulberry32(52);
  const coins = [];
  for (let k = 0; k < 26; k++) coins.push({ t: 0.25 + k * ((ev.jarFull - 0.6) / 26) + rng() * 0.06, x: (rng() - 0.5) * 140, spin: rng() * 6, s: 0.85 + rng() * 0.3 });
  const gifts = [];
  for (let k = 0; k < 7; k++) gifts.push({ t: ev.gifts + k * 0.11, x: (rng() - 0.5) * 760, w: 90 + rng() * 60, h: 80 + rng() * 50, c: k % 4, rot: (rng() - 0.5) * 0.5 });

  // ---------- music bed (F major, light bouncy) ----------
  const CH = [['F', 'A3', 'C4', 'F4', 'F1'], ['Dm', 'A3', 'D4', 'F4', 'D2'], ['Bb', 'Bb3', 'D4', 'F4', 'Bb1'], ['C', 'G3', 'C4', 'E4', 'C2']];
  const nb = Math.ceil(ev.logo / (4 * BEAT));
  const chords = [];
  for (let b = 0; b < nb; b++) { const c = CH[b % 4]; chords.push({ t0: T(b), t1: Math.min(T(b + 1), ev.logo), name: c[0], notes: c.slice(1, 4).map(m), bass: m(c[4]) }); }

  const S = { jar: [ev.s1, ev.s2], weeks: [ev.s2, ev.s3], pick: [ev.s3, ev.s4], reveal: [ev.s4, ev.s5], problem: [ev.s5, ev.s6], flip: [ev.s6, ev.s7], comment: [ev.s7, DURATION] };
  const markers = {
    hook: { t: 0 }, weeks: { t: ev.s2 }, stamp1: { t: ev.stamps[0], sync: 'av' }, pick: { t: ev.s3 }, reveal: { t: ev.reveal },
    problem: { t: ev.s5 }, gifts: { t: ev.gifts }, flip: { t: ev.flip }, comment: { t: ev.comment }, stampIt: { t: ev.stampIt, sync: 'av' }, end: { t: ev.logo },
  };
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, S, m, ev, markers, voice, V, chords, coins, gifts, LINES, STYLE: 'flat' };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
