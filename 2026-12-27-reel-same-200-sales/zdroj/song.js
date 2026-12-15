// Shopping disco, 120 BPM: four-on-the-floor, octave-jumping bass, string stabs, tambourine.
// Every bag = cash-register ding (tanuki: soft pluck; owl: brighter, rising); scan = shutter; reveal = record stop + thud.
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
const K = I.kick({ tail: 0.2 }), SN = I.snare ? I.snare() : I.clap(), HO = I.hat(true, 12), HC = I.hat(false, 11), CR = I.crash(18);
const kicks = [];
const quiet = (t) => t >= ev.breath[0] && t < ev.breath[1];
clock.eachStep(0, 9, 8, (t, b, s) => {
  if (t >= DURATION - 0.35 || quiet(t)) return;
  const soft = t >= ev.end ? 0.55 : 1;
  if (s % 2 === 0) { drums.addMono(K, t, 0.8 * soft); kicks.push(t); }
  if (s % 2 === 1) drums.addMono(HO, t, 0.12 * soft, 0.25); else drums.addMono(HC, t, 0.06 * soft, -0.25);
  if (s % 4 === 2) { drums.addMono(SN, t, 0.3 * soft); verb.addMono(SN, t, 0.08); }
  drums.addMono(I.shaker(s % 2 ? 0.6 : 1, 8 + s), t, 0.1 * soft, 0.35); // tambourine-ish
});
drums.addMono(CR, 0, 0.25); drums.addMono(CR, ev.reveal, 0.3, -0.2); drums.addMono(CR, ev.end, 0.2, 0.2);
// disco octave bass: root on 8ths, alternating octaves
clock.eachStep(0, 9, 8, (t, b, s) => { if (quiet(t) || t >= DURATION - 0.4) return; const c = sc.chordAt(t); if (c) bass.addMono(I.bass(c.bass + (s % 2 ? 24 : 12), BEAT * 0.22), t, 0.5); });
// string stabs on the "and" of 2 and 4
clock.eachStep(0, 9, 8, (t, b, s) => {
  if (quiet(t) || t >= DURATION - 0.4) return; const c = sc.chordAt(t); if (!c) return;
  if (s === 3 || s === 7) for (const n of c.notes) { const st = I.strings ? I.strings(n + 12, 0.16, { attack: 0.01, release: 0.15 }) : I.epiano(n + 12, 0.2); if (st.L) keys.addStereo(st.L, st.R, t, 0.05); else keys.addMono(st, t, 0.05); }
});
for (const c of sc.chords) for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0, { cutoff: 1200, attack: 0.25, release: 0.6 }); pad.addStereo(L, R, c.t0, 0.04); }
// purchases
const ding = (t, midi, g, pan) => { const b = I.bell(mtof(midi), 0.5, 1.8, 3.0); lead.addMono(b, t, g, pan); verb.addMono(b, t, g * 0.3); fx.addMono(I.thud(140, 0.04, 40), t, 0.2); };
sc.tanukiItems.forEach((it, i) => ding(it.t, m(['G5', 'A5', 'B5'][i]), 0.3, -0.2));
sc.owlItems.forEach((it, i) => { ding(it.t, m(['C6', 'D6', 'E6', 'F6', 'G6', 'A6', 'C7'][i]), 0.26, 0.25); fx.addMono(I.pop(1800 + i * 120, 60 + i), it.t + 0.08, 0.12, 0.25); });
// scan shutter + whoosh, nope pop, brag cheer bells
fx.addMono(I.tvClick(), ev.scanIn, 0.8); fx.addMono(I.noiseSweep(0.12, 6000, 1500, { q: 0.8 }), ev.scanIn, 0.3);
fx.addMono(I.pop(600, 70), ev.nope, 0.3); fx.addMono(I.noiseSweep(0.3, 3000, 400, { q: 1, pink: true }), ev.nopeOut, 0.15);
// reveal: record scratch right at the flip, then thud + low stab
fx.addMono(I.scratch ? I.scratch() : I.noiseSweep(0.25, 3000, 300, { q: 2 }), ev.reveal, 0.35);
fx.addMono(I.thud(60, 0.12), ev.reveal, 0.8); fx.addMono(I.subBoom(0.6), ev.reveal, 0.4);
for (const f of ['A2', 'D#3']) { const a = I.brassNote(m(f), 0.4, { stab: true }); keys.addStereo(a.L, a.R, ev.reveal, 0.35); }
fx.addMono(I.pop(900, 33), ev.bubble, 0.25);
for (const [i, f] of ['C5', 'E5', 'G5', 'C6'].entries()) keys.addMono(I.bell(mtof(m(f)), 1.4, 1.6, 3.5), ev.end + i * 0.06, 0.08);
MIX.sidechain([pad, bass, keys], kicks);
const stems = { drums, bass, pad, keys, lead, fx, verb: reverb(verb, { room: 0.7, damp: 0.4 }) };
const GAIN = { drums: 0.45, bass: 0.7, pad: 2.0, keys: 1.3, lead: 1.5, fx: 0.9, verb: 1 };
const mix = MIX.mixdown(stems, GAIN, {});
MIX.highpass(mix, 22); MIX.gate(mix, ev.breath[0] + 0.12, ev.breath[1]); MIX.fadeOut(mix, DURATION - 0.4, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log('music', M.lufs);
