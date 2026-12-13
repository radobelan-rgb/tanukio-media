// THE SONG — every sound comes from an event in score.js.   node song.js
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const { mtof } = require('./engine/music');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), lead = bus(), fx = bus(), verb = bus(), dly = bus();

// drums: tense tick in bar 0, groove from the shutter on
const K = I.kick({ tail: 0.24 }), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)], CR = I.crash(18);
const kicks = [];
clock.eachStep(0, 5, 8, (t, b, s) => {
  if (b === 0) { if (s % 2 === 0) drums.addMono(I.woodTick(1.2), t, 0.1, 0.2); return; }
  if (b === 1 && t < ev.shutter) { if (s === 0) { drums.addMono(K, t, 0.9); kicks.push(t); } return; }
  if (s % 2 === 0) { drums.addMono(K, t, 0.8); kicks.push(t); }
  if (s % 4 === 2) { drums.addMono(CL, t, 0.45); verb.addMono(CL, t, 0.15); }
  drums.addMono(HC[s % 2], t, s % 2 ? 0.18 : 0.1, -0.3);
});
drums.addMono(CR, ev.end, 0.3, 0.2);

// bass + pads
clock.eachStep(1, 5, 8, (t, b, s) => {
  if (t < ev.shutter) return;
  const c = sc.chordAt(t); if (!c) return;
  if (s % 2 === 0) bass.addMono(I.bass(c.bass + 12, BEAT * 0.45), t, 0.5);
});
for (const c of sc.chords) {
  for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0, { cutoff: c.t0 < ev.phoneIn ? 900 : 1800, attack: 0.2, release: 0.8 }); pad.addStereo(L, R, c.t0, 0.08); }
}

// bank form: a keyboard click per password dot
for (const k of sc.keys) fx.addMono(I.woodTick(1.6 + (k.i % 3) * 0.1), k.t, 0.3, 0.1);
// NOPE: low buzz + thud
fx.addMono(I.thud(60, 0.12), ev.nope, 0.8);
fx.addMono(I.subBoom(0.6), ev.nope, 0.4);
for (const f of ['A2', 'D#3']) { const a = I.brassNote(m(f), 0.35, { stab: true }); keys.addStereo(a.L, a.R, ev.nope, 0.35); }
fx.addMono(I.noiseSweep(0.4, 300, 3000, { q: 1, pink: true }), ev.receiptIn - 0.05, 0.18);
// shutter
fx.addMono(I.tvClick(), ev.shutter, 0.6);
fx.addMono(I.noiseSweep(0.12, 6000, 1500, { q: 0.8 }), ev.shutter, 0.4);
fx.addMono(I.thud(140, 0.05), ev.shutter, 0.35);
// fields found: rising plucks
for (const [i, t] of [ev.amount, ev.merchant, ev.category].entries()) {
  const g = I.guitar(m(['C5', 'E5', 'G5'][i]), 0.6, { bright: 0.6, seed: i + 1 }); lead.addMono(g, t, 0.55, -0.2 + i * 0.2); verb.addMono(g, t, 0.12);
  fx.addMono(I.pop(1600 + i * 300, 40 + i), t, 0.14);
}
// home: bell
for (const [i, f] of ['G5', 'B5', 'D6'].entries()) keys.addMono(I.bell(mtof(m(f)), 1.0, 1.4, 3.5), ev.home + 0.5 + i * 0.05, 0.07);
// end card
for (const [i, f] of ['C5', 'E5', 'G5', 'C6'].entries()) keys.addMono(I.bell(mtof(m(f)), 1.4, 1.6, 3.5), ev.end + i * 0.06, 0.08);
{ const mb = I.musicBox(m('G5')); keys.addMono(mb, ev.cta, 0.16); verb.addMono(mb, ev.cta, 0.12); }
fx.addMono(I.pop(1400, 90), ev.cta, 0.2);

MIX.sidechain([pad, bass], kicks);
const stems = { drums, bass, pad, keys, lead, fx, verb: reverb(verb, { room: 0.8, damp: 0.35 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3500) };
const GAIN = { drums: 0.42, bass: 0.7, pad: 2.2, keys: 1.0, lead: 3.2, fx: 0.9, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 22);
MIX.fadeOut(mix, DURATION - 0.6, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''})`);
