// Own soundtrack for "They split 50/50": a little kitchen swing. Walking bass, nylon guitar, e-piano. No noise beds.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { BEAT, DURATION, m, ev, clock, bills, bumps } = sc;
const N = Math.ceil(DURATION * SR), bus = () => new Bus(N);
const drums = bus(), bass = bus(), comp = bus(), keys = bus(), fx = bus(), hits = bus(), verb = bus(), dly = bus();
const K = I.kick({ tail: 0.18 });
const hush = (t) => (t >= 7 && t < 8) || (t >= 10.5 && t < 11) || (t >= 14.4 && t < 16); // breath before the point, before the last cut, and under the owl's complaint
const sw = 0.085; // swing: every off-beat 8th is late

clock.eachStep(0, 10, 8, (t, b, s) => {
  if (t >= DURATION - 0.01) return; const at = t + (s % 2 ? sw : 0), c = sc.chordAt(t);
  if (!hush(t)) {
    if (s === 0 || s === 4) drums.addMono(K, t, 0.62);
    if (s === 2 || s === 6) drums.addMono(I.woodTick(1.1), t, 0.42, 0.25); if (s % 2) drums.addMono(I.woodTick(1.7), at, 0.13, -0.3);
    if (c && s % 2 === 0) { const w = [0, 4, 7, 9][s / 2]; bass.addMono(I.bass(c.bass + 12 + (c.name && /m/.test(c.name) && w === 4 ? 3 : w), BEAT * 0.8, { bright: 0.4, sub: 0.8 }), t, 0.5); }
    if (c && (s === 3 || s === 6)) c.notes.forEach((n, i) => comp.addMono(I.epiano(n, 0.28), at + i * 0.006, 0.16, i % 2 ? 0.25 : -0.25));
  }
});
const tune = (t0, list, g, pan = 0.1) => list.forEach(([n, at, d = 1]) => { const x = I.guitar(m(n), 0.25 + d * 0.22, { bright: 0.5 }), t = t0 + Math.floor(at) * BEAT / 2 + (at % 2 ? sw : 0); keys.addMono(x, t, g, pan); verb.addMono(x, t, g * 0.25); dly.addMono(x, t, g * 0.1); });
// a cheeky tune; it comes back a little sadder each month-step, and whole again when both keep half
tune(0, [['C5', 0], ['A4', 2], ['C5', 3], ['F5', 4, 2], ['E5', 7], ['D5', 8], ['A4', 10], ['C5', 11]], 0.5);
tune(4, [['D5', 0], ['Bb4', 1], ['D5', 2], ['F5', 3], ['E5', 5], ['D5', 6], ['Bb4', 7], ['A4', 8], ['G4', 9], ['F4', 10]], 0.44);
tune(8, [['Db5', 1], ['C5', 3], ['Ab4', 5, 2]], 0.4);
tune(11.5, [['C5', 1], ['F5', 2], ['A5', 3], ['G5', 4], ['F5', 5], ['C5', 6, 2]], 0.52);
tune(18, [['D5', 0], ['F5', 1], ['G5', 2], ['D5', 3], ['C5', 4]], 0.48);
tune(13, [['D5', 0], ['Bb4', 1], ['G4', 2, 2]], 0.4);
tune(16, [['A5', 0], ['F5', 1], ['G5', 2], ['D5', 3], ['E5', 4], ['G5', 5], ['A5', 6], ['E5', 7], ['F5', 8]], 0.48);

// ---- events
const coin = (t, g = 0.3, p = 0, up = 0) => { [m('B6') + up, m('E7') + up].forEach((n, i) => { const x = I.bell(440 * 2 ** ((n - 69) / 12), 0.12, 0.8, 2); fx.addMono(x, t + i * 0.055, g * (i ? 1 : 0.7), p); verb.addMono(x, t + i * 0.055, g * 0.1); }); };
bills.forEach((b, i) => {
  if (b.in > 0) fx.addMono(I.thud(180, 0.04), b.in + 0.3, 0.42); // the bill lands
  hits.addMono(I.thwack(), b.t, 1.0); hits.addMono(I.thud(100, 0.09), b.t, 1.1); hits.addMono(I.woodTick(0.6), b.t, 0.9); hits.addMono(I.bell(2300, 0.35, 0.5, 1.5), b.t + 0.012, 0.13); // blade on wood
  for (const [who, p] of [['o', -0.45], ['k', 0.45]]) { fx.addMono(I.pop(who === 'o' ? 1300 : 1700), b.hit, 0.5, p); const n = b[who] > 500 ? 6 : 3; for (let k = 0; k < n; k++) coin(b.hit + 0.03 + k * 0.07 + (who === 'k' ? 0.03 : 0), 0.15, p, (who === 'k' ? 3 - i : 0) - k); }
});
for (let i = 0; i < 4; i++) fx.addMono(I.pizz(m('A5') + (i % 2 ? 3 : 0)), ev.ask + i * 0.13, 0.34, -0.4); // the owl chirps
hits.addMono(I.kick({ punch: 1.3, tail: 0.4 }), ev.point2, 1.0); hits.addMono(I.timpani(m('Bb1') + 12, { decay: 0.8 }), ev.point2, 0.7); for (const n of ['Bb3', 'Db4', 'F4', 'Ab4', 'Db5']) { const x = I.epiano(m(n), 1.8); hits.addMono(x, ev.point2, 0.32); verb.addMono(x, ev.point2, 0.14); } coin(ev.point2, 0.24, -0.4); fx.addMono(I.bwomp(), ev.point2 + 0.5, 0.26, 0.4);
for (const [i, n] of ['F4', 'E4', 'Db4'].entries()) fx.addMono(I.pizz(m(n)), ev.fine + i * 0.15, 0.4, 0.4); // "I'm fine."
for (let i = 0; i < 9; i++) coin(ev.back + 0.04 + i * 0.07, 0.12, i % 2 ? 0.4 : -0.4, i - 3); // coins run back up
for (const n of ['F3', 'A3', 'C4', 'G4', 'C5']) { const x = I.epiano(m(n), 1.2); hits.addMono(x, ev.half, 0.24); verb.addMono(x, ev.half, 0.1); }
for (let i = 0; i < 6; i++) fx.addMono(I.pizz(m('E5') - i + (i % 2 ? 4 : 0)), ev.bubble + i * 0.16, 0.32, -0.4); fx.addMono(I.boing(), ev.bubble + 1.05, 0.2, 0.4);
fx.addMono(I.pop(900), ev.signs, 0.6, -0.4); fx.addMono(I.pop(1200), ev.signs + 0.04, 0.6, 0.4); fx.addMono(I.pop(1900), ev.cta, 0.4);
for (const t of bumps) { fx.addMono(I.woodTick(0.7), t, 0.7); fx.addMono(I.thud(150, 0.05), t, 0.5); }
for (let i = 0; i < 8; i++) coin(ev.reset + 0.04 + i * 0.075, 0.1, i % 2 ? 0.4 : -0.4, i - 3); fx.addMono(I.thud(180, 0.04), 0.005, 0.42);

const stems = { drums, bass, comp, keys, fx, hits, verb: reverb(verb, { room: 0.6, damp: 0.5 }), dly: pingpong(dly, BEAT * 0.75, 0.25, 3000) };
const GAIN = { drums: 0.55, bass: 0.6, comp: 0.75, keys: 0.8, fx: 0.75, hits: 0.62, verb: 0.6, dly: 0.7 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 28); MIX.fadeOut(mix, DURATION - 0.06, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: parseFloat(process.env.LUFS || '-14') });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log('music', M.lufs, M.drive);
