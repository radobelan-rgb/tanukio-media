const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const { mtof } = require('./engine/music');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), lead = bus(), fx = bus(), verb = bus();
const K = I.kick({ tail: 0.24 }), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)], CR = I.crash(18);
const kicks = [];
const quiet = (t) => t >= ev.breath[0] && t < ev.breath[1];
clock.eachStep(0, 7, 8, (t, b, s) => {
  if (quiet(t) || t >= DURATION - 0.3 || Math.abs(t - ev.snap) < 0.3) return;
  if (s % 2 === 0) { drums.addMono(K, t, b === 0 ? 0.6 : 0.8); kicks.push(t); }
  if (b >= 1 && s % 4 === 2) { drums.addMono(CL, t, 0.4); verb.addMono(CL, t, 0.12); }
  drums.addMono(HC[s % 2], t, s % 2 ? 0.16 : 0.09, -0.3);
});
drums.addMono(CR, ev.reveal, 0.35, -0.2); drums.addMono(CR, ev.end, 0.25, 0.2);
clock.eachStep(0, 7, 8, (t, b, s) => { if (quiet(t)) return; const c = sc.chordAt(t); if (c && s % 2 === 0) bass.addMono(I.bass(c.bass + 12, BEAT * 0.45), t, 0.5); });
for (const c of sc.chords) for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0, { cutoff: 1500, attack: 0.2, release: 0.8 }); pad.addStereo(L, R, c.t0, 0.08); }
// receipts land (paper), snap (shutter), ticks (plucks), pocket (fwip)
fx.addMono(I.paperFwip(1.0, 7), ev.land, 0.3);
fx.addMono(I.tvClick(), ev.snap, 0.9); fx.addMono(I.thud(140, 0.05), ev.snap, 0.4); fx.addMono(I.noiseSweep(0.12, 6000, 1500, { q: 0.8 }), ev.snap, 0.35);
for (const [i, t] of [ev.tick1, ev.tick2, ev.tick3].entries()) { const g = I.guitar(m(['E5', 'D5', 'C5'][i]), 0.5, { bright: 0.6, seed: i + 1 }); lead.addMono(g, t, 0.5); verb.addMono(g, t, 0.1); }
fx.addMono(I.paperFwip(1.3, 9), ev.pocket, 0.3, 0.2); fx.addMono(I.paperFwip(1.0, 8), ev.land2, 0.3); fx.addMono(I.paperFwip(1.3, 10), ev.pocket2, 0.3, 0.2);
fx.addMono(I.pop(700, 30), ev.owlQ, 0.2);
fx.addMono(I.noiseSweep(0.3, 500, 4000, { q: 1, pink: true }), ev.scanIn - 0.15, 0.2);
for (const [i, t] of [ev.amount, ev.merchant].entries()) { const g = I.guitar(m(['C5', 'E5', 'G5'][i]), 0.6, { bright: 0.6, seed: 5 + i }); lead.addMono(g, t, 0.55); fx.addMono(I.pop(1600 + i * 300, 40 + i), t, 0.12); }
fx.addMono(I.pop(1200, 50), ev.bakery, 0.25); fx.addMono(I.pop(1800, 51), ev.slice, 0.2); fx.addMono(I.noiseSweep(0.3, 400, 3000, { q: 1, pink: true }), ev.grab, 0.2);
// reveal: buzzer + thud
fx.addMono(I.thud(60, 0.12), ev.reveal, 0.8); fx.addMono(I.subBoom(0.6), ev.reveal, 0.4);
for (const f of ['A2', 'D#3']) { const a = I.brassNote(m(f), 0.4, { stab: true }); keys.addStereo(a.L, a.R, ev.reveal, 0.35); }
for (const [i, f] of ['C5', 'E5', 'G5', 'C6'].entries()) keys.addMono(I.bell(mtof(m(f)), 1.4, 1.6, 3.5), ev.end + i * 0.06, 0.08);
{ const mb = I.musicBox(m('G5')); keys.addMono(mb, ev.cta, 0.16); verb.addMono(mb, ev.cta, 0.12); }
MIX.sidechain([pad, bass], kicks);
const stems = { drums, bass, pad, keys, lead, fx, verb: reverb(verb, { room: 0.8, damp: 0.35 }) };
const GAIN = { drums: 0.42, bass: 0.7, pad: 2.2, keys: 1.0, lead: 3.2, fx: 0.9, verb: 1 };
const mix = MIX.mixdown(stems, GAIN, {});
MIX.highpass(mix, 22); MIX.gate(mix, ev.breath[0] + 0.15, ev.breath[1]); MIX.fadeOut(mix, DURATION - 0.4, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log('music', M.lufs);
