// Christmas-party house, 120 BPM: four-on-the-floor, offbeat open hats, sleigh bells, e-piano 7th chords.
// Every glass landing = a glass clink pitched up the scale; round = 5 rapid clinks; taxi = horn; reveal = silence then thud + stab.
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
const K = I.kick({ tail: 0.22 }), CL = I.clap(), HC = I.hat(false, 11), HO = I.hat(true, 12), CR = I.crash(18);
const kicks = [];
const quiet = (t) => t >= ev.breath[0] && t < ev.breath[1];
const ending = (t) => t >= ev.end; // softer under the end card
clock.eachStep(0, 9, 8, (t, b, s) => {
  if (t >= DURATION - 0.35 || quiet(t)) return;
  const soft = ending(t) ? 0.55 : 1;
  if (s % 2 === 0) { drums.addMono(K, t, 0.85 * soft); kicks.push(t); }
  if (s % 2 === 1) drums.addMono(HO, t, 0.13 * soft, 0.25);
  else drums.addMono(HC, t, 0.07 * soft, -0.25);
  if (s % 4 === 2) { drums.addMono(CL, t, 0.32 * soft); verb.addMono(CL, t, 0.1); }
  if (t < ev.reveal || t >= ev.end) drums.addMono(I.ghungroo(s + b * 8, { size: 0.6 }), t, (s % 2 ? 0.16 : 0.09) * soft, 0.4); // sleigh bells
});
drums.addMono(CR, 0, 0.25); drums.addMono(CR, ev.reveal, 0.35, -0.2); drums.addMono(CR, ev.end, 0.22, 0.2);
// offbeat house bass
clock.eachStep(0, 9, 8, (t, b, s) => { if (quiet(t) || t >= DURATION - 0.4) return; const c = sc.chordAt(t); if (c && s % 2 === 1) bass.addMono(I.bass(c.bass + 12, BEAT * 0.4), t, 0.55); });
// e-piano chord stabs (off-beat 8ths) + soft pad
clock.eachStep(0, 9, 8, (t, b, s) => {
  if (quiet(t) || t >= DURATION - 0.4) return; const c = sc.chordAt(t); if (!c) return;
  if (s === 3 || s === 6) for (const n of c.notes) keys.addMono(I.epiano(n + 12, 0.3, { decay: 0.4 }), t, 0.05);
});
for (const c of sc.chords) for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0, { cutoff: 1300, attack: 0.2, release: 0.6 }); pad.addStereo(L, R, c.t0, 0.05); }
// glass clinks: tanuki & owl share the first five
const scale = ['E6', 'G6', 'A6', 'C7', 'D7', 'E7', 'G7'];
const clinkAt = (t, i, g = 0.35, pan = 0) => { const b = I.bell(mtof(m(scale[i % scale.length])), 0.35, 1.6, 2.76); lead.addMono(b, t, g, pan); verb.addMono(b, t, g * 0.25); fx.addMono(I.thud(180, 0.03, 30 + i), t, 0.18); };
const seen = new Set();
sc.tanukiItems.forEach((it, i) => { if (['bus', 'taxi'].includes(it.kind)) return; clinkAt(it.t, i, it.kind === 'water' ? 0.2 : 0.35, -0.2); seen.add(it.t); });
let k = 0;
for (const it of sc.owlItems) {
  if (it.kind === 'taxi') continue;
  const n = it.n || 1;
  for (let j = 0; j < n; j++) { const t = it.t + j * 0.07; if (!seen.has(t)) clinkAt(t, k, 0.3, 0.2); k++; }
}
// bus: soft air-brake whoosh; taxi: two-tone horn
for (const it of sc.tanukiItems.filter((x) => x.kind === 'bus')) fx.addMono(I.noiseSweep(0.35, 3000, 600, { q: 0.7 }), it.t - 0.1, 0.25);
for (const it of sc.owlItems.filter((x) => x.kind === 'taxi')) for (const [d, f] of [[0, 'D5'], [0.12, 'F5']]) { const a = I.brassNote(m(f), 0.12, { stab: true }); fx.addStereo(a.L, a.R, it.t + d, 0.35); }
// notification ting + logged pop
fx.addMono(I.ting(88), ev.notif, 0.45); fx.addMono(I.pop(1500, 40), ev.phone, 0.25);
fx.addMono(I.noiseSweep(0.25, 500, 3500, { q: 1, pink: true }), ev.phone - 0.12, 0.15);
// reveal: thud + low brass stab; bubble + ask pops; end bells
fx.addMono(I.thud(60, 0.12), ev.reveal, 0.8); fx.addMono(I.subBoom(0.6), ev.reveal, 0.4);
for (const f of ['A2', 'D#3']) { const a = I.brassNote(m(f), 0.4, { stab: true }); keys.addStereo(a.L, a.R, ev.reveal, 0.35); }
fx.addMono(I.pop(900, 33), ev.bubble, 0.25); fx.addMono(I.pop(1200, 34), ev.ask, 0.2);
for (const [i, f] of ['C5', 'E5', 'G5', 'C6'].entries()) keys.addMono(I.bell(mtof(m(f)), 1.4, 1.6, 3.5), ev.end + i * 0.06, 0.08);
{ const mb = I.musicBox(m('G5')); keys.addMono(mb, ev.cta, 0.16); verb.addMono(mb, ev.cta, 0.12); }
MIX.sidechain([pad, bass, keys], kicks);
const stems = { drums, bass, pad, keys, lead, fx, verb: reverb(verb, { room: 0.75, damp: 0.4 }) };
const GAIN = { drums: 0.45, bass: 0.75, pad: 2.0, keys: 1.2, lead: 1.6, fx: 0.9, verb: 1 };
if (process.env.STEMS) for (const [k2, b] of Object.entries(stems)) { const one = MIX.mixdown({ [k2]: b }, { [k2]: GAIN[k2] }, {}); MIX.writeWav(path.join(__dirname, 'out', `stem-${k2}.wav`), one); }
const mix = MIX.mixdown(stems, GAIN, {});
MIX.highpass(mix, 22); MIX.gate(mix, ev.breath[0] + 0.12, ev.breath[1]); MIX.fadeOut(mix, DURATION - 0.4, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log('music', M.lufs);
