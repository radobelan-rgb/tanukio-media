// Lo-fi boom-bap, half-time feel at 120 BPM (60 BPM pulse): dusty kick/snare, swung hats, e-piano 7ths, vinyl crackle.
// Every bag = soft marimba note (owl's top-ups climb); scan = shutter; reveal = tape stop into thud.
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
const K = I.kick({ tail: 0.3, punch: 0.8 }), SN = I.snare({ tone: 0.8, decay: 0.16 }), HC = I.hat(false, 11), CR = I.crash(18);
const kicks = [];
const quiet = (t) => t >= ev.breath[0] && t < ev.breath[1];
clock.eachStep(0, 9, 8, (t, b, s) => {
  if (t >= DURATION - 0.35 || quiet(t)) return;
  const soft = t >= ev.end ? 0.6 : 1;
  if (s === 0 || s === 5) { drums.addMono(K, t, 0.85 * soft); kicks.push(t); }
  if (s === 4) { drums.addMono(SN, t, 0.4 * soft); verb.addMono(SN, t, 0.1); }
  const sw = s % 2 ? 0.055 : 0; drums.addMono(HC, t + sw, (s % 2 ? 0.05 : 0.08) * soft, 0.2);
});
drums.addMono(CR, ev.reveal, 0.25, -0.2);
fx.addMono(I.vinyl ? I.vinyl(DURATION) : I.noiseSweep(DURATION, 3000, 3000, { q: 0.5 }), 0, 0.05);
clock.eachStep(0, 9, 8, (t, b, s) => { if (quiet(t) || t >= DURATION - 0.4) return; const c = sc.chordAt(t); if (c && (s === 0 || s === 3 || s === 5)) bass.addMono(I.bass(c.bass + 12, BEAT * 0.7), t, 0.55); });
for (const c of sc.chords) { if (c.t0 >= DURATION - 0.4) continue; for (const n of c.notes) { keys.addMono(I.epiano(n + 12, 1.6, { decay: 1.6 }), c.t0, 0.06); keys.addMono(I.epiano(n + 12, 0.8, { decay: 0.8 }), c.t0 + BEAT * 2.5, 0.04); } }
for (const c of sc.chords) for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0, { cutoff: 900, attack: 0.3, release: 0.6 }); pad.addStereo(L, R, c.t0, 0.04); }
const note = (t, midi, g, pan) => { const b = I.marimba ? I.marimba(midi, { decay: 0.6 }) : I.bell(mtof(midi), 0.4); lead.addMono(b, t, g, pan); verb.addMono(b, t, g * 0.25); fx.addMono(I.thud(120, 0.05, 50), t, 0.25); };
sc.tanukiItems.forEach((it, i) => note(it.t, m(['C5', 'E5'][i]), 0.45, -0.2));
sc.owlItems.forEach((it, i) => note(it.t, m(['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6'][i]), 0.4, 0.2));
fx.addMono(I.tvClick(), ev.scanIn, 0.8); fx.addMono(I.noiseSweep(0.12, 6000, 1500, { q: 0.8 }), ev.scanIn, 0.3);
fx.addMono(I.pop(600, 70), ev.nope, 0.3);
fx.addMono(I.noiseSweep(0.45, 1200, 80, { q: 1.5 }), ev.breath[0] - 0.05, 0.35); // tape stop into the silence
fx.addMono(I.thud(60, 0.12), ev.reveal, 0.8); fx.addMono(I.subBoom(0.6), ev.reveal, 0.4);
for (const f of ['A2', 'D#3']) { const a = I.brassNote(m(f), 0.4, { stab: true }); keys.addStereo(a.L, a.R, ev.reveal, 0.3); }
fx.addMono(I.pop(900, 33), ev.bubble, 0.25);
for (const [i, f] of ['C5', 'E5', 'G5', 'C6'].entries()) keys.addMono(I.bell(mtof(m(f)), 1.4, 1.6, 3.5), ev.end + i * 0.06, 0.08);
MIX.sidechain([pad, bass], kicks);
const stems = { drums, bass, pad, keys, lead, fx, verb: reverb(verb, { room: 0.8, damp: 0.5 }) };
const GAIN = { drums: 0.5, bass: 0.7, pad: 2.0, keys: 1.4, lead: 1.4, fx: 0.9, verb: 1 };
const mix = MIX.mixdown(stems, GAIN, {});
MIX.highpass(mix, 22); MIX.gate(mix, ev.breath[0] + 0.4, ev.breath[1]); MIX.fadeOut(mix, DURATION - 0.4, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log('music', M.lufs);
