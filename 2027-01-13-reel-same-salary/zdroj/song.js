// Own soundtrack for "Same salary": plucky space groove, no noise beds. Every hit comes from score.js.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock, buys, ticks } = sc;
const N = Math.ceil(DURATION * SR), bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), fx = bus(), hits = bus(), verb = bus(), dly = bus();
const K = I.kick({ tail: 0.24 }), kicks = [], quiet = (t) => t >= 8.5 && t < 9;

// groove: kick + woodblock only (hats would be hiss)
clock.eachStep(0, 9, 8, (t, b, s) => {
  if (quiet(t) || (t >= 9 && t < 11.5) || t >= DURATION) return;
  if (s % 4 === 0 || (b >= 2 && s === 3)) { drums.addMono(K, t, 0.8); kicks.push(t); }
  if (s % 4 === 2) drums.addMono(I.woodTick(1), t, 0.42, 0.2); else if (s % 2) drums.addMono(I.woodTick(1.5), t, 0.16, -0.3);
});
// bass + chords
clock.eachStep(0, 9, 8, (t, b, s) => {
  if (quiet(t) || (t >= 9 && t < 11.5) || t >= DURATION) return; const c = sc.chordAt(t); if (!c) return;
  if ([0, 3, 4, 6].includes(s)) bass.addMono(I.bass(c.bass + 12 + (s === 6 ? 7 : 0), BEAT * 0.42, { bright: 0.55, sub: 0.8 }), t, 0.55);
});
for (const c of sc.chords) { const t1 = c.t1; for (const n of c.notes) { const { L, R } = I.padNote(n, t1 - c.t0, { cutoff: 1100, attack: 0.12, release: 0.5 }); pad.addStereo(L, R, c.t0, 0.07); } }
// melody (marimba + music box): a hopeful hook, a nervous descending line while the money goes, the hook again after the point
const tune = (t0, list, inst, g, pan = 0) => list.forEach(([n, at, d]) => { const x = inst(m(n), d), t = t0 + at * BEAT / 2; keys.addMono(x, t, g, pan); verb.addMono(x, t, g * 0.3); dly.addMono(x, t, g * 0.14); });
const mar = (n) => I.marimba(n, { thock: 0.2 }), box = (n) => I.musicBox(n);
const HOOK = [['D5', 0.5], ['G5', 2], ['B5', 3], ['A5', 4], ['G5', 6], ['D5', 7]], HOOK2 = [['E5', 0], ['G5', 2], ['B5', 3], ['D6', 4], ['B5', 6]];
tune(0, [['G5', 0], ['D5', 1], ...HOOK.slice(1), ['E5', 8], ['G5', 9]], mar, 0.5); tune(2.5, [['B4', 0], ['E5', 1], ['F#5', 2], ['G5', 3], ['E5', 5], ['G5', 6]], mar, 0.42);
tune(4, [['G5', 0], ['F#5', 1], ['E5', 2], ['D5', 3], ['G5', 4], ['F#5', 5], ['E5', 6], ['B4', 7], ['E5', 8], ['D5', 9], ['C5', 10], ['B4', 11], ['C5', 12], ['D5', 13], ['E5', 14], ['A5', 15], ['A5', 16], ['A5', 17]], mar, 0.36);
tune(10, [['Eb5', 0], ['D5', 1], ['C5', 2]], mar, 0.34); tune(11.5, HOOK, box, 0.24); tune(11.5, HOOK, mar, 0.5); tune(13.5, HOOK2, box, 0.22); tune(13.5, HOOK2, mar, 0.46); tune(15.5, [['F#5', 0], ['A5', 1], ['D6', 2], ['A5', 3], ['F#5', 4], ['A5', 5]], mar, 0.44);

// ---- events
const coin = (t, g = 0.3, p = 0, up = 0) => { [m('B6') + up, m('E7') + up].forEach((n, i) => { const x = I.bell(440 * 2 ** ((n - 69) / 12), 0.14, 0.8, 2); fx.addMono(x, t + i * 0.055, g * (i ? 1 : 0.7), p); verb.addMono(x, t + i * 0.055, g * 0.12); }); };
fx.addMono(I.thud(95, 0.08), ev.land, 0.7); coin(ev.land + 0.02, 0.26);
fx.addMono(I.boing(), ev.pull + 0.1, 0.28, 0.3); fx.addMono(I.thud(120, 0.07), ev.bills, 0.8, 0.3); fx.addMono(I.pop(1400), ev.bills + 0.1, 0.5, 0.4);
for (let i = 0; i < 5; i++) fx.addMono(I.pizz(m('E5') + (i % 2 ? 3 : 0)), ev.laugh + i * 0.12, 0.35, -0.35); // giggle
for (const q of buys) { fx.addMono(I.pop(q.small ? 2200 : 1500), q.t, q.small ? 0.4 : 0.7, -0.3); coin(q.t + 0.03, q.small ? 0.14 : 0.27, -0.3, q.small ? 2 : 0); if (!q.small) fx.addMono(I.thud(140, 0.05), q.t, 0.5, -0.3); }
for (const k of ticks) fx.addMono(I.woodTick(2), k.t, 0.3, 0.4);
{ const L = Math.floor(0.62 * SR), x = new Float32Array(L); let ph = 0; for (let i = 0; i < L; i++) { const u = i / L; ph += (1500 - 1150 * u) / SR; x[i] = Math.sin(2 * Math.PI * ph) * (0.15 + 0.85 * u) * Math.min(1, (L - i) / 900); } fx.addMono(x, ev.meteor - 0.04, 0.24, -0.2); } // falling whistle (a pure tone)
hits.addMono(I.subBoom(1.3), ev.impact, 0.95); hits.addMono(I.timpani(m('C2'), { decay: 0.8 }), ev.impact, 0.9); hits.addMono(I.thud(70, 0.12), ev.impact, 1.1); hits.addMono(I.thwack(), ev.impact, 0.8);
for (const n of ['C3', 'Eb3', 'A3']) hits.addMono(I.pluck(m(n), { decay: 0.5, cutoff: 2600 }), ev.impact, 0.5);
for (let i = 0; i < 11; i++) coin(ev.impact + 0.15 + i * 0.085 + (i % 3) * 0.02, 0.17 * (1 - i / 14), i % 2 ? -0.5 : 0.2, -(i % 5) * 2);
fx.addMono(I.thud(85, 0.09), ev.impact + 0.62, 0.7, -0.3); fx.addMono(I.bwomp(), ev.impact + 0.72, 0.3, -0.3);
coin(ev.paid, 0.34, 0.4, 3); fx.addMono(I.pop(1800), ev.paid, 0.5, 0.4);
fx.addMono(I.woodTick(0.8), ev.line1, 0.6); fx.addMono(I.thud(170, 0.05), ev.line1 + 0.34, 0.6);
hits.addMono(I.kick({ punch: 1.4, tail: 0.4 }), ev.line2, 1.0); for (const n of ['G3', 'D4', 'G4', 'B4', 'D5']) { const x = I.epiano(m(n), 1.6); hits.addMono(x, ev.line2, 0.3); verb.addMono(x, ev.line2, 0.12); } hits.addMono(I.pluck(m('G5'), { decay: 0.4, cutoff: 6000 }), ev.line2, 0.6); coin(ev.line2, 0.3, 0, -4);
fx.addMono(I.pop(1200), ev.card + 0.1, 0.6); coin(ev.card + 0.14, 0.2);
for (let i = 0; i < 9; i++) fx.addMono(I.woodTick(1 + i * 0.11), ev.rewind + 0.08 + i * 0.106, 0.34); for (let i = 0; i < 7; i++) coin(ev.rewind + 0.3 + i * 0.13, 0.1, i % 2 ? 0.4 : -0.4, i);

MIX.sidechain([pad, bass], kicks);
const stems = { drums, bass, pad, keys, fx, hits, verb: reverb(verb, { room: 0.72, damp: 0.45 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 3000) };
const GAIN = { drums: 0.5, bass: 0.55, pad: 1.7, keys: 0.68, fx: 0.8, hits: 0.62, verb: 0.7, dly: 0.8 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 25); MIX.fadeOut(mix, DURATION - 0.12, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: parseFloat(process.env.LUFS || '-14') });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log('music', M.lufs, M.drive);
