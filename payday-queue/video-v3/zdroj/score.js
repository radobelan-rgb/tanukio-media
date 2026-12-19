// PAYDAY QUEUE (9:16, ~30s). Single source of truth for sound AND picture.
// Expenses queue up at the door of YOUR ACCOUNT; a deadpan tanuki bouncer lets them in and roasts "you".
// The timeline is built from the real voice recordings (lines.js, made by prep.js), so lips, bubbles,
// dings and the balance can never drift from the voices.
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
  const dur = (k) => (LINES[k] ? LINES[k].dur : 1.2);

  const START = 2140.0;
  const BEATS = [
    { id: 'rent', kind: 'house', obj: 'p01', say: 'Rent.', amt: 890 },
    { id: 'car', kind: 'car', obj: 'p02', say: 'Car payment.', amt: 310 },
    { id: 'umbrella', kind: 'umbrella', obj: 'p03', say: "I'm with the car.", amt: 96, tan: 't11', tanSay: 'Plus one. Always.' },
    { id: 'bag', kind: 'bag', obj: 'p09', say: '€268. No bread.', amt: 268, tan: 't12', tanSay: 'You went for bread.' },
    { id: 'phone', kind: 'phone', obj: 'p05', say: '€59. Unlimited data.', amt: 59, tan: 't04', tanSay: 'You use Wi-Fi.' },
    { id: 'tv', kind: 'tv', obj: 'p10', say: 'Still subscribed.', amt: 14.99, tan: 't13', tanSay: 'I cancelled you.', obj2: 'p11', say2: 'You tried.', payAfterObj2: true },
    { id: 'gym', kind: 'gym', obj: 'p07', say: 'Remember me?', amt: 39.9, tan: 't06', tanSay: 'No.', payAfterTan: true },
    { id: 'swarm', kind: 'swarm', obj: 'p08', say: 'No receipts. No witnesses.', amt: 405, tan: 't07', tanSay: '€405. In snacks.', swarm: true },
    { id: 'fee', kind: 'fee', obj: 'p12', say: 'Fee. For having money.', amt: 5 },
    { id: 'low', kind: 'low', obj: 'p13', say: "You're low. €15.", amt: 15, tan: 't08', tanSay: 'Not you.', obj2: 'p14', say2: "I'm automatic.", payAfterObj2: true, slip: true },
  ];

  // ---------- the timeline ----------
  const voice = []; // { key, at, who, text }
  const ev = {};
  ev.introLine = 0.1;
  voice.push({ key: 't09', at: ev.introLine, who: 'tanuki', text: "Payday's in. So are they." });
  ev.doorOpen = ev.introLine + dur('t09') - 0.25;
  let cur = ev.doorOpen + 0.15;
  let bal = START;
  const SWARM_LEN = 2.0, SWARM_N = 22;
  BEATS.forEach((b, i) => {
    b.i = i;
    b.say0 = cur; b.say1 = cur + dur(b.obj);
    voice.push({ key: b.obj, at: b.say0, who: b.id, text: b.say });
    if (b.swarm) {
      b.pay = b.say0 + 0.7; b.payEnd = b.pay + SWARM_LEN;
      b.tan0 = Math.max(b.payEnd, b.say1) + 0.45; // a held breath before the punchline
    } else if (b.payAfterObj2) {
      b.tan0 = b.say1 + 0.2;
      b.o20 = b.tan0 + dur(b.tan) + 0.15; b.o21 = b.o20 + dur(b.obj2);
      b.pay = b.o21 + (b.slip ? 0.25 : 0.06); b.payEnd = b.pay + 0.4;
    } else if (b.payAfterTan) {
      b.tan0 = b.say1 + 0.25;
      b.pay = b.tan0 + dur(b.tan) + 0.12; b.payEnd = b.pay + 0.4;
    } else {
      b.pay = b.say1 + 0.06; b.payEnd = b.pay + 0.4;
      b.tan0 = b.tan ? b.pay + 0.12 : null;
    }
    if (b.tan) { b.tan1 = b.tan0 + dur(b.tan); voice.push({ key: b.tan, at: b.tan0, who: 'tanuki', text: b.tanSay }); }
    if (b.obj2) voice.push({ key: b.obj2, at: b.o20, who: b.id, text: b.say2 });
    b.before = bal; bal = +(bal - b.amt).toFixed(2); b.after = bal;
    b.shift = b.payEnd - 0.1;
    cur = Math.max(b.tan1 || 0, b.o21 || 0, b.payEnd) + (b.swarm ? 0.5 : 0.16);
  });
  const swarm = BEATS.find((b) => b.swarm);
  const low = BEATS[BEATS.length - 1];
  const rng = U.mulberry32(405);
  const SWARM_KINDS = ['coffee', 'chips', 'box', 'receipt', 'coffee', 'candy', 'receipt', 'box'];
  const swarmItems = [];
  let left = swarm.amt;
  for (let k = 0; k < SWARM_N; k++) {
    const share = k === SWARM_N - 1 ? left : +(swarm.amt / SWARM_N * (0.6 + 0.8 * rng())).toFixed(2);
    left = +(left - share).toFixed(2);
    const f = k / (SWARM_N - 1);
    swarmItems.push({ k, kind: SWARM_KINDS[k % SWARM_KINDS.length], t: swarm.pay + SWARM_LEN * (0.08 + 0.92 * Math.pow(f, 0.85)), share, y: rng(), s: 0.8 + 0.4 * rng(), seed: Math.floor(rng() * 1000) });
  }
  let run = swarm.before;
  for (const it of swarmItems) { run = +(run - it.share).toFixed(2); it.after = run; }

  // the low-balance fee slips in under his arm, then the door slams
  ev.notYou = low.tan0;
  ev.slam = low.payEnd + 0.35;
  ev.title = ev.slam + 0.45;
  ev.ask = ev.title + 0.2;
  voice.push({ key: 't10', at: ev.ask, who: 'tanuki', text: 'Which one would you bounce?' });
  ev.card = ev.ask + dur('t10') + 0.5;
  ev.logo = ev.card;
  const DURATION = +(ev.card + 2.5).toFixed(2);

  // the clock: one minute per payer, 9:09 at the last fee
  const minutes = BEATS.map((b, i) => ({ t: b.pay + 0.05, v: Math.min(9, i) }));
  minutes[0].v = 1;

  // ---------- music bed (C major, bouncy) ----------
  const CH = [['C', 'G3', 'C4', 'E4', 'C2'], ['Am', 'A3', 'C4', 'E4', 'A1'], ['F', 'A3', 'C4', 'F4', 'F1'], ['G', 'G3', 'B3', 'D4', 'G1']];
  const bars = Math.ceil(ev.slam / (4 * BEAT));
  const chords = [];
  for (let b = 0; b < bars; b++) {
    const c = CH[b % 4];
    chords.push({ t0: T(b), t1: Math.min(T(b + 1), ev.slam), name: c[0], notes: c.slice(1, 4).map(m), bass: m(c[4]) });
  }

  const S = { intro: [0, ev.doorOpen], queue: [ev.doorOpen, swarm.say0], swarm: [swarm.say0, swarm.tan1], fees: [swarm.tan1, ev.slam], end: [ev.slam, DURATION] };

  const markers = {
    hook: { t: 0 },
    doorOpen: { t: ev.doorOpen },
    slam: { t: ev.slam, sync: 'av' },
    title: { t: ev.title },
  };
  BEATS.forEach((b) => { markers[b.id] = { t: b.pay }; });

  const SCORE = { low, FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, S, m, ev, markers, START, BEATS, swarm, swarmItems, voice, minutes, chords, LINES };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
