// Own soundtrack: A = nervous pizzicato in D minor over a ticking clock, B = an unbothered little bossa once the phone comes up. No noise beds.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const { BEAT, DURATION, m, ev, clock, found, throwsA, cheers } = require('./score');
const N = Math.ceil(DURATION * SR), bus = () => new Bus(N);
const drums = bus(), bass = bus(), comp = bus(), keys = bus(), fx = bus(), hits = bus(), verb = bus(), dly = bus();
const K = I.kick({ tail: 0.18 });
const tense = (t) => t < ev.hush || t >= ev.resetEnd - 0.01, calm = (t) => t >= ev.point + 0.5 && t < ev.reset;
// the clock never stops until 23:59
for (let i = 0; i * 0.5 < DURATION - 0.01; i++) { const t = i * 0.5; if (t < ev.point || t >= ev.resetEnd) drums.addMono(I.woodTick(i % 2 ? 1.25 : 1.6), t, t >= ev.hush && t < ev.point ? 0.85 : 0.4, 0.15); }
const RIFF = [['D4', 'F4', 'A4', 'F4', 'D4', 'F4', 'Bb4', 'A4'], ['D4', 'F4', 'A4', 'D5', 'C5', 'A4', 'F4', 'E4'], ['Bb3', 'D4', 'G4', 'D4', 'Bb3', 'D4', 'A4', 'G4'], ['C#4', 'E4', 'A4', 'E4', 'G4', 'E4', 'Bb4', 'A4'], ['D4', 'A4', 'D5', 'A4', 'F5', 'D5', 'A4', 'F4']];
const ROOT = ['D2', 'D2', 'G1', 'A1', 'D2'];
clock.eachStep(0, 8, 8, (t, b, s) => {
  if (t >= DURATION - 0.01) return;
  if (tense(t)) {
    const r = t >= ev.resetEnd - 0.01 ? 0 : Math.min(4, b), n = RIFF[r][s], lift = t >= 5.5 && t < ev.hush ? 12 : 0;
    const x = I.pizz(m(n)); keys.addMono(x, t, s % 2 ? 0.36 : 0.5, s % 2 ? 0.25 : -0.2); verb.addMono(x, t, 0.12);
    if (lift) keys.addMono(I.pizz(m(n) + 12), t + 0.125, 0.22, 0.35);
    if (s % 4 === 0) drums.addMono(K, t, 0.5); if (s % 2 === 0) bass.addMono(I.bass(m(ROOT[r]) + 12, BEAT * 0.45, { bright: 0.5, sub: 0.8 }), t, 0.5);
  }
  if (calm(t)) {
    const c = [['F3', 'A3', 'C4', 'E4', 'F2'], ['G3', 'Bb3', 'D4', 'F4', 'G2'], ['E3', 'Bb3', 'C4', 'G4', 'C2']][Math.max(0, b - 5) % 3];
    if (s === 0 || s === 3 || s === 6) c.slice(0, 4).forEach((n, i) => comp.addMono(I.guitar(m(n), 0.45, { bright: 0.4 }), t + i * 0.008, 0.24, i % 2 ? 0.25 : -0.25));
    if (s === 0 || s === 4) { drums.addMono(K, t, 0.42); bass.addMono(I.bass(m(c[4]) + (s ? 7 : 0), BEAT * 1.3, { bright: 0.35, sub: 0.8 }), t, 0.52); }
    if ([1, 3, 6].includes(s)) drums.addMono(I.woodTick(0.9), t, 0.3, -0.3);
  }
});
[['C5', 10.25], ['A4', 10.5], ['C5', 10.75], ['E5', 11], ['D5', 11.75], ['F5', 12.25], ['D5', 12.75], ['Bb4', 13], ['C5', 13.75], ['E5', 14], ['G5', 14.25]].forEach(([n, t]) => { const x = I.epiano(m(n), 0.5); keys.addMono(x, t, 0.4, 0.1); verb.addMono(x, t, 0.14); dly.addMono(x, t, 0.08); });

// ---- events
const ding = (t, g, up = 0, p = 0) => { const x = I.bell(440 * 2 ** ((m('E6') + up - 69) / 12), 0.12, 0.8, 2); fx.addMono(x, t, g, p); verb.addMono(x, t, g * 0.3); };
throwsA.filter((q) => !q.burst && q.t >= 0).forEach((q, i) => fx.addMono(I.pop(900 + (i % 5) * 140), q.t, 0.16, -0.2));
found.forEach(([t, v], i) => { if (t !== 4.5 && t > 0) ding(t, 0.12, i, -0.4); });
for (let i = 0; i < 13; i++) fx.addMono(I.woodTick(1.9 + i * 0.05), ev.roll + 0.1 + i * 0.09, 0.3, -0.4); // the endless receipt prints
fx.addMono(I.boing(), ev.rollEnd - 0.2, 0.16, -0.3);
fx.addMono(I.pop(1500), ev.blank, 0.35, 0.4); hits.addMono(I.bwomp(), 4.5, 0.55, 0.2); hits.addMono(I.thud(140, 0.08), 4.5, 0.7);
for (let i = 0; i < 4; i++) fx.addMono(I.pizz(m('D5') + i * 3), ev.flip + i * 0.09, 0.34, -0.1); // the box goes up
hits.addMono(I.thwack(), ev.boxHit, 1.0); hits.addMono(I.thud(95, 0.12), ev.boxHit, 1.3); hits.addMono(I.woodTick(0.5), ev.boxHit, 0.9);
for (let i = 0; i < 12; i++) fx.addMono(I.pop(700 + ((i * 7) % 12) * 90), ev.boxHit + 0.18 + i * 0.055, 0.17, (i % 3) * 0.4 - 0.4);
hits.addMono(I.kick({ punch: 1.4, tail: 0.4 }), ev.point, 1.1); hits.addMono(I.timpani(m('F2'), { decay: 0.8 }), ev.point, 0.8);
for (const n of ['F3', 'A3', 'C4', 'E4', 'G4', 'C5']) { const x = I.epiano(m(n), 1.4); hits.addMono(x, ev.point, 0.36); verb.addMono(x, ev.point, 0.16); }
[0, 4, 7, 12].forEach((u, i) => ding(ev.point + 0.02 + i * 0.12, 0.26, u, 0.3)); fx.addMono(I.pop(1900), ev.cta, 0.4, 0.3);
fx.addMono(I.pop(700), ev.peek, 0.5, 0.2); fx.addMono(I.pop(1300), ev.ask, 0.45); hits.addMono(I.thud(120, 0.09), ev.drop, 1.1); hits.addMono(I.woodTick(0.6), ev.drop, 0.8);
for (const [i, n] of ['A5', 'A5'].entries()) { const x = I.bell(440 * 2 ** ((m(n) - 81) / 12), 0.5, 0.8, 1.5); fx.addMono(x, ev.midnight + i * 0.25, 0.2); }
hits.addMono(I.thwack(), ev.drop, 0.9);
cheers.forEach((t) => ding(t, 0.22, 7, 0.4));
for (let i = 0; i < 8; i++) fx.addMono(I.pizz(m('A4') + i * 2), ev.reset + 0.04 + i * 0.07, 0.32, i % 2 ? 0.3 : -0.3); hits.addMono(I.thud(150, 0.06), ev.resetEnd, 0.7);

const stems = { drums, bass, comp, keys, fx, hits, verb: reverb(verb, { room: 0.55, damp: 0.5 }), dly: pingpong(dly, BEAT * 0.75, 0.25, 3000) };
const GAIN = { drums: 0.6, bass: 0.6, comp: 0.8, keys: 0.8, fx: 0.8, hits: 0.7, verb: 0.6, dly: 0.7 };
const mix = MIX.mixdown(stems, GAIN, { stemDir: null });
MIX.highpass(mix, 28); MIX.fadeOut(mix, DURATION - 0.05, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log('music', M.lufs, M.drive);
