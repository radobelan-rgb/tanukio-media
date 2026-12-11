// THE SCORE: narration lines (vo.js, measured word times) drive every visual event.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const VO = node ? require('./vo.js') : globalThis.VO;
  const FPS = 30;
  const FORMAT = U.pickFormat('16:9');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = MU.makeClock({ bpm: 100, offset: 0 });

  // lay the lines on the timeline
  const GAP = { h0: 0.1, i0: 0.45, i3: 0.611563, n0: 1.6, n4: 0.6, n6: 0.7, n7: 0.6, n8: 0.6, p0: 1.2869, p1b: 0.5, p2: 0.5, p3: 0.5, p4: 0.7, p5: 0.6, p6: 0.6, q0: 1.6, q1: 2.6, q3: 0.5, q4: 0.6, q6: 0.5, q7: 0.7, q8: 0.7, r0: 1.6, r1: 0.4, r2: 0.5, r5: 0.5, r6: 0.7, r7: 0.9, r8: 0.6, r9: 0.5, s0: 1.6, s1: 0.5, s2: 0.5, s3: 0.5, s4: 0.4, s5: 0.7, s6: 0.6, s7: 0.6, s8: 0.6, s9: 0.8, s10: 0.7, t0: 1.6, t1: 0.5, t2: 0.5, t3: 0.6, t4: 0.6, t5: 0.6, t6: 0.8, t7: 0.8, t8: 0.6, u0: 1.6, u1: 0.6, u2: 0.5, u3: 0.6, u4: 0.6, u5: 0.6, u6: 0.6, u6b: 0.7, u7: 0.8, u8: 0.5, u9: 0.9, v0: 1.6, v1: 0.6, v2: 0.4, v3: 0.5, v4: 0.7, v5: 0.6, v6: 0.7, v7: 0.7, v8: 1.2, w0: 1.6, w1: 0.5, w2: 0.7, w3: 2.0, w4: 0.6, w5: 0.7, w6: 0.7, w7: 0.8, z0: 1.4, z1: 0.6, z2: 0.8, z3: 0.8, z4: 0.8 }; // pause BEFORE the line (default 0.35)
  const line = {}; let t = 0;
  for (const l of VO) {
    t += GAP[l.id] != null ? GAP[l.id] : 0.35;
    line[l.id] = { ...l, t, end: t + l.dur };
    t += l.dur;
  }
  const DURATION = Math.ceil((t + 1.2 + 0.6 + 12) * FPS) / FPS; // end screen ~12 s after z4
  const order = VO.map((l) => l.id);
  // scene k runs from its line's start (minus a hair) to the next line's start
  const seg = {};
  order.forEach((id, k) => { seg[id] = [k ? line[id].t - 0.12 : 0, k + 1 < order.length ? line[order[k + 1]].t - 0.12 : DURATION]; });
  seg.n0[0] = line.i6.end + 0.25; seg.i6[1] = seg.n0[0];
  seg.p0[0] = line.p0.t - 0.7;
  seg.q0[0] = line.q0.t - 0.7; seg.p6[1] = seg.q0[0];
  seg.r0[0] = line.r0.t - 0.7; seg.q8[1] = seg.r0[0]; seg.n8[1] = seg.p0[0];
  seg.s0[0] = line.s0.t - 0.7; seg.r9[1] = seg.s0[0];
  seg.t0[0] = line.t0.t - 0.7; seg.s10[1] = seg.t0[0];
  seg.u0[0] = line.u0.t - 0.7; seg.t8[1] = seg.u0[0];
  seg.v0[0] = line.v0.t - 0.7; seg.u9[1] = seg.v0[0];
  seg.w0[0] = line.w0.t - 0.7; seg.v8[1] = seg.w0[0];
  // time of a word in a line: by index, or by the first word starting with a string (nth match)
  const wt = (id, w, nth = 0) => {
    const l = line[id];
    if (typeof w === 'number') return l.t + l.words[w][1];
    const hits = l.words.filter((x) => x[0].toLowerCase().replace(/[^a-z0-9'-]/g, '').startsWith(w.toLowerCase()));
    if (!hits[nth]) throw new Error(`no word "${w}" #${nth} in ${id}`);
    return l.t + hits[nth][1];
  };
  const ev = {
    chapter: seg.n0[0],
    billUp: wt('i2', 'lose'),
    billReset: wt('i4', 'watch'),
    lock: wt('i5', 'number'),
    doorOpen: wt('i6', 'pays'),
    stamp: wt('n6', 'one'),
    chapter8: seg.p0[0],
    stamp8: wt('p4', 'two'),
    chapter7: line.q0.t - 0.7,
    stamp7: wt('q7', 'three'),
    chapter6: line.r0.t - 0.7,
    stamp6: wt('r6', 'four'),
    chapter5: line.s0.t - 0.7,
    stamp5: wt('s8', 'twelve'),
    chapter4: line.t0.t - 0.7,
    stamp4: wt('t5', 'eighteen'),
    chapter3: line.u0.t - 0.7,
    stamp3: wt('u6', 'twenty-eight'),
    chapter2: line.v0.t - 0.7,
    stamp2: wt('v7', 'thirty-four'),
    hundred: wt('v7', 'counter'),
    chapter1: line.w0.t - 0.7,
  };
  // sound effects, read by mix.py
  const sfx = [
    { t: 0, k: 'rise' }, { t: wt('h0', 'dollars'), k: 'hit' }, { t: wt('h0', 'careful'), k: 'pop' },
    { t: wt('i0', 'four'), k: 'pop' },
    { t: wt('i1', 'gambling') + 0.35, k: 'tick' }, { t: wt('i1', 'crypto') + 0.9, k: 'tick' }, { t: wt('i1', 'designer') + 0.7, k: 'tick' },
    { t: ev.billUp, k: 'rise' }, { t: ev.billUp + 1.3, k: 'hit' },
    { t: ev.billReset, k: 'whoosh' },
    { t: ev.lock, k: 'lock' },
    { t: ev.doorOpen - 0.5, k: 'door' }, { t: ev.doorOpen + 0.15, k: 'coin' },
    { t: ev.chapter, k: 'hit' },
    { t: wt('n0', 'one', 1), k: 'coins' },
    { t: wt('n2', 'fifteen'), k: 'pop' },
    { t: wt('n4', 'three'), k: 'chalk' }, { t: wt('n4', 'twenty-one'), k: 'chalk' },
    { t: wt('n5', 'one', 1), k: 'pop' },
    { t: ev.stamp, k: 'stamp' },
    { t: wt('n8', 'next'), k: 'door' },
    // trap #8
    { t: line.n8.end + 0.05, k: 'whoosh' }, { t: ev.chapter8, k: 'hit' },
    { t: wt('p0', 'new') , k: 'ding' },
    { t: wt('p0', 'monthly'), k: 'sign' },
    { t: wt('p0', 'new', 1), k: 'swap' }, { t: wt('p0', 'shows'), k: 'ding' },
    { t: wt('p0', 'why') , k: 'pop' },
    
    { t: wt('p1', 'five', 1), k: 'pop' },
    { t: wt('p2', 'two'), k: 'chalk' }, { t: wt('p2', 'two', 1), k: 'pop' },
    { t: wt('p3', 'camera'), k: 'shutter' }, { t: wt('p3', 'few'), k: 'shutter' },
    { t: ev.stamp8, k: 'stamp' },
    { t: wt('p5', 'monthly'), k: 'pop' },
    { t: wt('p5', 'remember'), k: 'whoosh' }, { t: wt('p5', 'comes') , k: 'lock' },
    { t: wt('p6', 'next'), k: 'door' }, { t: wt('p6', 'without'), k: 'tick' }, { t: wt('p6', 'deciding'), k: 'tick' }, { t: wt('p6', 'all'), k: 'tick' },
  ];
  for (let i = 0; i < 5; i++) sfx.push({ t: wt('p1', 'thousand-dollar') + i * 0.16, k: 'tap' });
  // trap #7
  sfx.push({ t: line.p6.end + 0.05, k: 'whoosh' }, { t: ev.chapter7, k: 'hit' });
  for (let i = 0; i < 3; i++) sfx.push({ t: line.q0.end + 0.4 + i * 0.7, k: 'tick' });
  sfx.push({ t: wt('q1', 'eighty-six'), k: 'pop' }, { t: wt('q2', 'two'), k: 'hit' }, { t: wt('q3', 'forty-two'), k: 'pop' });
  sfx.push({ t: wt('q4', 'thirty'), k: 'pop' }, { t: wt('q5', 'streaming'), k: 'tap' }, { t: wt('q5', 'second'), k: 'tap' }, { t: wt('q5', 'app'), k: 'tap' });
  sfx.push({ t: wt('q6', 'twelve'), k: 'chalk' }, { t: wt('q6', 'ten'), k: 'chalk' }, { t: line.q6.end + 0.1, k: 'pop' }, { t: ev.stamp7, k: 'stamp' }, { t: wt('q8', 'what'), k: 'whoosh' }, { t: wt('q8', 'small', 1), k: 'hit' });
  // trap #6
  sfx.push({ t: line.q8.end + 0.05, k: 'whoosh' }, { t: ev.chapter6, k: 'hit' }, { t: wt('r0', 'same'), k: 'tap' }, { t: wt('r0', 'where'), k: 'pop' });
  sfx.push({ t: wt('r1', 'head'), k: 'pop' }, { t: wt('r2', 'button'), k: 'ding' }, { t: wt('r3', 'nine'), k: 'pop' }, { t: wt('r3', 'ten'), k: 'pop' });
  for (let i = 0; i < 4; i++) sfx.push({ t: wt('r4', 'more') + i * 0.3, k: 'tap' });
  sfx.push({ t: wt('r5', 'half'), k: 'chalk' }, { t: wt('r5', 'twenty'), k: 'chalk' }, { t: wt('r5', 'four', 1), k: 'pop' }, { t: ev.stamp6, k: 'stamp' });
  sfx.push({ t: wt('r7', 'one'), k: 'pop' }, { t: wt('r8', 'eight'), k: 'hit' }, { t: wt('r8', 'congratulate'), k: 'coins' }, { t: wt('r9', 'careful') , k: 'door' });
  // trap #5
  sfx.push({ t: line.r9.end + 0.05, k: 'whoosh' }, { t: ev.chapter5, k: 'hit' });
  for (let i = 0; i < 6; i++) sfx.push({ t: wt('s0', 'three') + i * 0.55 + 0.5, k: 'coin' });
  sfx.push({ t: wt('s0', 'praises'), k: 'coins' }, { t: wt('s1', 'thirty'), k: 'pop' }, { t: wt('s2', 'zero'), k: 'pop' }, { t: wt('s2', 'seven'), k: 'sad' });
  sfx.push({ t: wt('s3', 'three'), k: 'chalk' }, { t: wt('s3', 'thirty-two'), k: 'chalk' }, { t: wt('s4', 'what'), k: 'hit' });
  sfx.push({ t: wt('s5', 'index'), k: 'ding' }, { t: wt('s5', 'forty-nine'), k: 'pop' }, { t: wt('s6', 'falls'), k: 'hit' }, { t: wt('s7', 'twelve'), k: 'hit' }, { t: ev.stamp5, k: 'stamp' });
  sfx.push({ t: wt('s9', 'but'), k: 'whoosh' }, { t: wt('s10', 'best'), k: 'door' });
  // trap #4
  sfx.push({ t: line.s10.end + 0.05, k: 'whoosh' }, { t: ev.chapter4, k: 'hit' }, { t: wt('t0', 'raise'), k: 'coins' }, { t: wt('t0', 'three'), k: 'ding' }, { t: wt('t0', 'where'), k: 'pop' });
  sfx.push({ t: wt('t1', 'three'), k: 'pop' }, { t: wt('t1', 'gym'), k: 'swap' }, { t: wt('t1', 'grocery'), k: 'swap' }, { t: wt('t2', 'exactly'), k: 'sad' });
  for (let i = 0; i < 40; i += 4) sfx.push({ t: wt('t3', 'forty') - 0.2 + 0.3 + i * 0.075, k: 'tap' });
  sfx.push({ t: wt('t4', 'half'), k: 'whoosh' }, { t: wt('t4', 'one'), k: 'pop' }, { t: ev.stamp4, k: 'stamp' });
  sfx.push({ t: wt('t6', 'automatic'), k: 'ding' }, { t: wt('t6', 'savings'), k: 'coin' }, { t: wt('t7', 'buy'), k: 'coins' }, { t: wt('t8', 'biggest'), k: 'door' });
  // trap #3
  sfx.push({ t: line.t8.end + 0.05, k: 'whoosh' }, { t: ev.chapter3, k: 'hit' }, { t: wt('u0', 'house'), k: 'pop' }, { t: wt('u0', 'rent'), k: 'tap' }, { t: wt('u0', 'house', 1), k: 'tap' }, { t: wt('u0', 'if'), k: 'tap' });
  sfx.push({ t: wt('u1', 'forty'), k: 'sign' }, { t: wt('u2', 'good'), k: 'ding' }, { t: wt('u2', 'extra'), k: 'whoosh' });
  sfx.push({ t: wt('u3', 'forty'), k: 'tap' }, { t: wt('u3', 'thirty'), k: 'tap' }, { t: wt('u3', 'six'), k: 'tap' }, { t: wt('u3', 'two'), k: 'pop' });
  sfx.push({ t: wt('u4', 'six'), k: 'chalk' }, { t: wt('u4', 'twenty-four'), k: 'chalk' }, { t: wt('u5', 'care'), k: 'tap' }, { t: wt('u5', 'rule'), k: 'tap' }, { t: wt('u5', 'four'), k: 'pop' });
  sfx.push({ t: ev.stamp3, k: 'stamp' }, { t: wt('u6b', 'counted'), k: 'pop' }, { t: wt('u7', 'more') + 0.3, k: 'swap' }, { t: wt('u8', 'only'), k: 'ding' }, { t: line.u8.end - 0.6, k: 'lock' }, { t: wt('u9', 'loses'), k: 'door' });
  // trap #2
  sfx.push({ t: line.u9.end + 0.05, k: 'whoosh' }, { t: ev.chapter2, k: 'hit' }, { t: wt('v0', 'six'), k: 'ding' }, { t: wt('v0', 'feels'), k: 'pop' });
  sfx.push({ t: wt('v1', 'forty'), k: 'pop' }, { t: wt('v2', 'twenty-one'), k: 'hit' }, { t: wt('v3', 'six'), k: 'chalk' }, { t: line.v3.end - 0.2, k: 'pop' });
  sfx.push({ t: wt('v4', 'dealer') - 0.2, k: 'ring' }, { t: wt('v4', 'trade'), k: 'whoosh' }, { t: wt('v4', 'same'), k: 'lock' }, { t: wt('v5', 'fifty'), k: 'hit' });
  sfx.push({ t: wt('v6', 'twenty-two'), k: 'chalk' }, { t: wt('v6', 'same', 1), k: 'chalk' }, { t: wt('v6', 'sell'), k: 'chalk' }, { t: wt('v6', 'twenty-one'), k: 'pop' });
  sfx.push({ t: ev.stamp2, k: 'stamp' }, { t: wt('v7', 'counter'), k: 'rise' }, { t: wt('v7', 'hundred'), k: 'hit' }, { t: wt('v8', 'five'), k: 'lock' }, { t: wt('v8', 'that'), k: 'hit' });
  // trap #1 + ending
  sfx.push({ t: line.v8.end + 0.05, k: 'whoosh' }, { t: ev.chapter1, k: 'hit' }, { t: wt('w0', 'phone'), k: 'ding' }, { t: wt('w0', 'subscriptions'), k: 'ding' }, { t: wt('w0', 'pay-later'), k: 'ding' }, { t: wt('w1', 'house'), k: 'ding' }, { t: wt('w1', 'car'), k: 'ding' });
  sfx.push({ t: line.w2.t + 0.2, k: 'whoosh' }, { t: wt('w2', 'can') - 0.15, k: 'stamp' }, { t: wt('w3', 'pennies-a-day') - 0.1, k: 'pop' }, { t: wt('w3', 'pennies-a-day') + 0.5, k: 'coins' });
  sfx.push({ t: wt('w4', 'cut') + 0.2, k: 'swap' }, { t: wt('w4', 'coffee') - 0.2, k: 'pop' }, { t: wt('w5', 'big') - 0.2, k: 'whoosh' }, { t: wt('w5', 'big') + 0.6, k: 'ding' });
  sfx.push({ t: wt('w6', 'seventy-two'), k: 'hit' }, { t: wt('w6', 'two') - 0.1, k: 'pop' }, { t: wt('w7', 'multiply'), k: 'tap' }, { t: wt('w7', 'twelve') - 0.1, k: 'tap' }, { t: wt('w7', 'years') - 0.1, k: 'tap' }, { t: wt('w7', 'years') + 0.6, k: 'stamp' }, { t: wt('w7', 'would') - 0.1, k: 'pop' });
  sfx.push({ t: seg.z0[0] + 0.1, k: 'rise' }, { t: wt('z0', 'about') + 0.4, k: 'coins' }, { t: line.z1.t, k: 'hit' }, { t: wt('z1', 'phones'), k: 'pop' }, { t: wt('z1', 'spare'), k: 'pop' }, { t: wt('z1', 'smell'), k: 'pop' });
  sfx.push({ t: wt('z2', 'none') - 0.1, k: 'sad' }, { t: wt('z3', 'pick') - 0.1, k: 'pop' }, { t: wt('z3', 'multiply') - 0.1, k: 'ding' }, { t: line.z4.t, k: 'pop' }, { t: wt('z4', 'seven') - 0.1, k: 'pop' }, { t: wt('z4', 'one') - 0.1, k: 'ding' });
  for (let i = 0; i < 9; i++) sfx.push({ t: wt('i3', 'nine') + i * 0.14, k: 'tap' });
  const markers = { billUp: ev.billUp, lock: ev.lock, chapter: ev.chapter, stamp: ev.stamp, chapter8: ev.chapter8, stamp8: ev.stamp8, chapter7: ev.chapter7, stamp7: ev.stamp7, chapter6: ev.chapter6, stamp6: ev.stamp6, chapter5: ev.chapter5, stamp5: ev.stamp5, chapter4: ev.chapter4, stamp4: ev.stamp4, chapter3: ev.chapter3, stamp3: ev.stamp3, chapter2: ev.chapter2, stamp2: ev.stamp2, chapter1: ev.chapter1 };
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T: clock.T, BEAT: clock.BEAT, STYLE: 'flat', line, seg, wt, ev, sfx, markers, order };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
