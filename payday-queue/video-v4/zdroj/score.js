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

  const START = 2048.1;
  // each beat is a little scene: lines in order (o = the expense, t = the tanuki); the money leaves after line `payAfter`
  const BEATS = [
    { id: 'rent', kind: 'house', amt: 890, payAfter: 0, seq: [['o', 'p20', 'Rent. I never wait.'], ['t', 't21', 'Forty percent of payday. Gone.']] },
    { id: 'car', kind: 'car', amt: 310, payAfter: 0, seq: [['o', 'p21', 'Car payment. Three more years.']] },
    { id: 'umbrella', kind: 'umbrella', amt: 96, payAfter: 0, seq: [['o', 'p22', 'Insurance. Just in case.'], ['t', 't22', '€406 a month. To sit in traffic.']] },
    { id: 'bag', kind: 'bag', amt: 268, payAfter: 0, seq: [['o', 'p23', '€268.'], ['t', 't23', 'You went in for bread.']] },
    { id: 'tv', kind: 'tv', amt: 14.99, payAfter: 2, seq: [['o', 'p27', 'Still here!'], ['t', 't25', 'You watched one show. In March.'], ['o', 'p28', 'I never forget a card.']] },
    { id: 'swarm', kind: 'swarm', amt: 412, swarm: true, payAfter: 2, seq: [['j', ['p30a', 'p30b', 'p30c'], ['Just a coffee!', 'Just a snack!', 'Just delivery!']], ['t', 't27', 'Twenty-two of you. No receipts.'], ['o', 'p31', 'We’re small! Nobody counts us!'], ['t', 't28b', '€412. More than the car.']] },
    { id: 'fee', kind: 'fee', amt: 5, payAfter: 1, seq: [['o', 'p32', 'Account fee. For keeping your money.'], ['t', 't29', 'There’s €57 left.']] },
    { id: 'low', kind: 'low', amt: 15, payAfter: 2, slip: true, seq: [['o', 'p33', 'Low balance? That’s €15.'], ['t', 't08', 'Not you.'], ['o', 'p34', 'I’m automatic. Being broke costs extra.']] },
  ];

  // ---------- the timeline ----------
  const voice = []; // { key, at, who, text }
  const ev = {};
  ev.introLine = 0.1;
  voice.push({ key: 't20', at: ev.introLine, who: 'tanuki', text: 'Payday’s in. So is the line.' });
  ev.doorOpen = ev.introLine + dur('t20') - 0.25;
  let cur = ev.doorOpen + 0.1;
  let bal = START;
  const SWARM_LEN = 2.0, SWARM_N = 22;
  const GAPL = 0.08; // breath between lines
  BEATS.forEach((b, i) => {
    b.i = i; b.lines = [];
    b.seq.forEach((ln, n) => {
      const [w, key, text] = ln;
      if (w === 'j') { // overlapping "just" chorus
        key.forEach((k, m) => { const at = cur + m * 0.55; voice.push({ key: k, at, who: b.id, text: text[m] }); b.lines.push({ at, end: at + dur(k), who: 'o' }); });
        cur = cur + 0.55 * (key.length - 1) + dur(key[key.length - 1]) + GAPL;
      } else {
        voice.push({ key, at: cur, who: w === 't' ? 'tanuki' : b.id, text });
        b.lines.push({ at: cur, end: cur + dur(key), who: w, key });
        cur += dur(key) + GAPL;
      }
      if (n === 0) { b.say0 = b.lines[0].at; }
      if (n === b.payAfter) {
        b.pay = cur - GAPL + (b.slip ? 0.25 : 0.06) + (b.swarm ? 0.3 : 0);
        b.payEnd = b.pay + (b.swarm ? SWARM_LEN : 0.4);
        if (b.swarm || b.slip) cur = b.payEnd + (b.swarm ? 0.4 : 0.1);
      }
    });
    const tl = b.lines.find((l) => l.who === 't'); if (tl) { b.tan0 = tl.at; b.tan1 = tl.end; }
    b.end = cur;
    b.before = bal; bal = +(bal - b.amt).toFixed(2); b.after = bal;
    const lastObj = b.lines[b.lines.length - 1];
    b.go = b.swarm ? b.pay : Math.max(b.pay, lastObj.end + 0.05); b.goEnd = b.go + 0.4; // the expense leaves only after its last word
    b.shift = Math.max(b.goEnd, cur - GAPL) - 0.1;
    cur = Math.max(cur, b.payEnd, b.goEnd - 0.2) + 0.1;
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

  ev.notYou = low.tan0;
  ev.slam = low.payEnd + 0.35;
  ev.title = ev.slam + 0.45;
  ev.ask = ev.title + 0.2;
  voice.push({ key: 't10', at: ev.ask, who: 'tanuki', text: 'Which one would you bounce?' });
  ev.card = ev.ask + dur('t10') + 0.5;
  ev.logo = ev.card;
  const DURATION = +(ev.card + 2.5).toFixed(2);

  const minutes = BEATS.map((b, i) => ({ t: b.pay + 0.05, v: Math.round(1 + i * 8 / (BEATS.length - 1)) }));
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
