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

// drums: light tick until the card lands, groove from the check
const K = I.kick({ tail: 0.24 }), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)], CR = I.crash(18);
const kicks = [];
clock.eachStep(0, 6, 8, (t, b, s) => {
  if (t >= ev.reset) return;
  if (t < ev.check) { if (s % 2 === 0 && Math.abs(t - ev.pay) > 0.2) drums.addMono(I.woodTick(1.2), t, 0.1, 0.2); if (s === 0 && t > ev.cardIn) { drums.addMono(K, t, 0.7); kicks.push(t); } return; }
  if (s % 2 === 0 && Math.abs(t - ev.end) > 0.3) { drums.addMono(K, t, 0.8); kicks.push(t); }
  if (Math.abs(t - ev.end) < 0.3) return;
  if (s % 4 === 2) { drums.addMono(CL, t, 0.45); verb.addMono(CL, t, 0.15); }
  drums.addMono(HC[s % 2], t, s % 2 ? 0.18 : 0.1, -0.3);
});
drums.addMono(CR, ev.end, 0.3, 0.2);
fx.addMono(I.thud(140, 0.06), ev.end, 0.6); fx.addMono(I.pop(1200, 70), ev.end, 0.3); drums.addMono(K, ev.end, 1.0); kicks.push(ev.end);
clock.eachStep(1, 6, 8, (t, b, s) => {
  if (t < ev.check || t >= ev.reset) return;
  const c = sc.chordAt(t); if (!c) return;
  if (s % 2 === 0) bass.addMono(I.bass(c.bass + 12, BEAT * 0.45), t, 0.5);
});
for (const c of sc.chords) {
  for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0, { cutoff: c.t0 < ev.check ? 900 : 1800, attack: 0.2, release: 0.8 }); pad.addStereo(L, R, c.t0, 0.08); }
}
// card payment: terminal double beep
for (const [i, f] of ['E6', 'A6'].entries()) keys.addMono(I.bell(mtof(m(f)), 0.18, 1.0, 8), ev.pay + i * 0.11, 0.12);
fx.addMono(I.tvClick(), ev.pay, 0.5); fx.addMono(I.pop(1800, 60), ev.pay, 0.25);
// card appears in To check: pop + pluck
fx.addMono(I.pop(1500, 40), ev.cardIn, 0.2);
{ const g = I.guitar(m('E5'), 0.6, { bright: 0.6, seed: 1 }); lead.addMono(g, ev.cardIn, 0.5); verb.addMono(g, ev.cardIn, 0.12); }
// taps
for (const [i, t] of [ev.confirm, ev.cat, ev.save].entries()) {
  fx.addMono(I.tvClick(), t, 0.35); fx.addMono(I.pop(1600 + i * 300, 50 + i), t, 0.14);
  const g = I.guitar(m(['C5', 'E5', 'G5'][i]), 0.6, { bright: 0.6, seed: i + 2 }); lead.addMono(g, t + 0.02, 0.45, -0.2 + i * 0.2); verb.addMono(g, t, 0.1);
}
// home: bell on the updated amount
for (const [i, f] of ['G5', 'B5', 'D6'].entries()) keys.addMono(I.bell(mtof(m(f)), 1.0, 1.4, 3.5), ev.spend + i * 0.05, 0.07);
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
