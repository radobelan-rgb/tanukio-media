// 52-WEEK CHALLENGE soundtrack: light bouncy bed ducked under the tanuki, coin clinks, stamp thuds,
// a ding on the reveal, gift thumps, a whoosh on the flip, a final sting. Voices placed by the score.
const path = require('path');
const fs = require('fs');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { BEAT, DURATION, m, ev, clock, voice, coins, gifts } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), keys = bus(), fx = bus(), vo = bus(), verb = bus();

const K = I.kick({ punch: 0.6, tail: 0.25 }), SH = [I.shaker(1, 15), I.shaker(0.7, 16)], RIM = I.rim(1.1, 3);
const bars = Math.ceil(ev.logo / (4 * BEAT));
clock.eachStep(0, bars, 8, (t, b, s) => {
  if (t >= ev.logo - 0.02) return;
  if (s % 4 === 0) drums.addMono(K, t, 0.5);
  if (s % 4 === 2) drums.addMono(RIM, t, 0.16, 0.2);
  drums.addMono(SH[s % 2], t, 0.1, -0.3);
  const c = sc.chords.find((c) => t >= c.t0 && t < c.t1);
  if (!c) return;
  if (s === 0 || s === 3 || s === 4 || s === 6) bass.addMono(I.bass(c.bass + 12, BEAT * 0.4, { bright: 0.5, sub: 0.7 }), t, 0.45);
  if (s % 2 === 1) { const n = c.notes[(s >> 1) % 3] + 12; const x = I.marimba(n, { thock: 0.1 }); keys.addMono(x, t, 0.22, (s % 4 === 1 ? -0.25 : 0.25)); verb.addMono(x, t, 0.1); }
});

const clink = (t, k, g = 0.3) => { fx.addMono(I.bell(2400 + (k % 5) * 180, 0.25, 1.5, 2.5), t, g, ((k % 3) - 1) * 0.3); };
const ding = (t, g = 0.5) => { const a = I.bell(1568, 0.35, 1.4, 2.0), b = I.bell(2093, 0.5, 1.2, 2.0); fx.addMono(a, t, g); fx.addMono(b, t + 0.06, g * 0.8); verb.addMono(b, t + 0.06, 0.15); };
coins.forEach((c, k) => { if (c.t + 0.45 < ev.s2) clink(c.t + 0.45, k, 0.16); });
fx.addMono(I.paperFwip(1.0, 2), ev.calFly, 0.3);
ev.stamps.forEach((t, i) => { fx.addMono(I.thud(90, 0.12), t, 0.7); fx.addMono(I.woodTick(1.0), t, 0.3); clink(t + 0.12, i, 0.25); });
fx.addMono(I.pop(1200, 3), ev.pickSmall, 0.35); fx.addMono(I.pop(1500, 4), ev.pickBig, 0.35); fx.addMono(I.pop(1000, 5), ev.pickMid, 0.25);
ding(ev.reveal, 0.55);
fx.addMono(I.thud(70, 0.16), ev.card260, 0.7);
gifts.forEach((g, k) => fx.addMono(I.thud(110 + k * 12, 0.1), g.t + 0.4, 0.45));
fx.addMono(I.pop(700, 9), ev.party, 0.5);
fx.addMono(I.boing(), ev.nobody + 0.1, 0.2);
fx.addMono(I.paperFwip(1.3, 7), ev.flip - 0.03, 0.45);
fx.addMono(I.thwack(), ev.flip + 0.5, 0.25);
fx.addMono(I.pop(1300, 11), ev.comment, 0.4);
fx.addMono(I.thud(90, 0.12), ev.stampIt, 0.8); fx.addMono(I.woodTick(1.0), ev.stampIt, 0.35);
for (const n of ['F4', 'A4', 'C5', 'F5']) { const x = I.marimba(m(n), { thock: 0.2, decay: 0.9 }); keys.addMono(x, ev.logo, 0.3); verb.addMono(x, ev.logo, 0.25); }
bass.addMono(I.bass(m('F2'), 1.2, { bright: 0.3, sub: 1 }), ev.logo, 0.5);

for (const v of voice) {
  const L = sc.LINES[v.key]; if (!L || !L.file || !fs.existsSync(path.join(__dirname, L.file))) continue;
  MIX.loadAudio(path.join(__dirname, L.file), { at: v.at, length: DURATION }).mixInto(vo, 1.0);
}
MIX.duck([drums, bass, keys], vo, { depth: 0.55 });
const stems = { drums, bass, keys, fx, vo, verb: reverb(verb, { room: 0.7, damp: 0.4 }) };
const GAIN = { drums: 0.45, bass: 0.6, keys: 0.7, fx: 0.8, vo: 1.6, verb: 0.8 };
const out = path.join(__dirname, 'out');
fs.mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 0.5, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''})`);
