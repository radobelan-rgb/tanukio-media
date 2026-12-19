// PAYDAY QUEUE soundtrack: a light bouncy bed (ducked under the voices), the recorded voices placed by the
// score, a cash-register ding on every payment, ticks for the swarm, a door slam and a final sting.
const path = require('path');
const fs = require('fs');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { BEAT, DURATION, m, ev, clock, BEATS, swarmItems, voice } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), keys = bus(), fx = bus(), vo = bus(), verb = bus();

// ---------- bed: soft kick + shaker, pluck bass, marimba offbeats; stops dead at the slam ----------
const K = I.kick({ punch: 0.6, tail: 0.25 }), SH = [I.shaker(1, 15), I.shaker(0.7, 16)], RIM = I.rim(1.1, 3);
const bars = Math.ceil(ev.slam / (4 * BEAT));
clock.eachStep(0, bars, 8, (t, b, s) => {
  if (t >= ev.slam - 0.02) return;
  if (s % 4 === 0) drums.addMono(K, t, 0.5);
  if (s % 4 === 2) drums.addMono(RIM, t, 0.18, 0.2);
  drums.addMono(SH[s % 2], t, 0.12, -0.3);
  const c = sc.chords.find((c) => t >= c.t0 && t < c.t1);
  if (!c) return;
  if (s === 0 || s === 3 || s === 4 || s === 6) bass.addMono(I.bass(c.bass + 12, BEAT * 0.4, { bright: 0.5, sub: 0.7 }), t, 0.5);
  if (s % 2 === 1) { const n = c.notes[(s >> 1) % 3] + 12; const x = I.marimba(n, { thock: 0.1 }); keys.addMono(x, t, 0.25, (s % 4 === 1 ? -0.25 : 0.25)); verb.addMono(x, t, 0.1); }
});

// ---------- fx tied to the score ----------
const ding = (t, g = 0.5, p = 0) => { const a = I.bell(1568, 0.35, 1.4, 2.0), b = I.bell(2093, 0.5, 1.2, 2.0); fx.addMono(a, t, g, p); fx.addMono(b, t + 0.06, g * 0.8, p); verb.addMono(b, t + 0.06, 0.15); };
for (const b of BEATS) {
  if (b.swarm) continue;
  fx.addMono(I.paperFwip(1.1, b.i + 3), b.pay - 0.02, 0.18, 0.3); // the payer's whoosh into the door
  ding(b.pay, 0.45, 0.25);
}
for (const it of swarmItems) { fx.addMono(I.pop(1600 + (it.k % 5) * 220, 30 + it.k), it.t, 0.22, ((it.k % 3) - 1) * 0.4); fx.addMono(I.woodTick(1.2 + (it.k % 4) * 0.1), it.t, 0.15); }
ding(swarmItems[swarmItems.length - 1].t + 0.05, 0.5, 0.25);
fx.addMono(I.thud(70, 0.16), ev.slam, 0.9);
fx.addMono(I.thwack(), ev.slam, 0.35);
fx.addMono(I.pop(900, 7), ev.slam, 0.6);
fx.addMono(I.boing(), ev.notYou + 0.2, 0.18, -0.3);
// final sting under the question
for (const n of ['C4', 'E4', 'G4', 'C5']) { const x = I.marimba(m(n), { thock: 0.2, decay: 0.9 }); keys.addMono(x, ev.title, 0.3); verb.addMono(x, ev.title, 0.25); }
bass.addMono(I.bass(m('C2'), 1.2, { bright: 0.3, sub: 1 }), ev.title, 0.5);

// ---------- voices ----------
for (const v of voice) {
  const L = sc.LINES[v.key]; if (!L) continue;
  const b = MIX.loadAudio(path.join(__dirname, L.file), { at: v.at, length: DURATION });
  b.mixInto(vo, v.who === 'tanuki' ? 1.0 : 0.9);
  if (v.who === 'swarm') { // a crowd: the same line 3 more times, a beat apart, at other pitches
    [[1, 0.09], [2, 0.17], [3, 0.26]].forEach(([n, dt]) => {
      const c = MIX.loadAudio(path.join(__dirname, 'voices_crowd', `${v.key}_${n}.wav`), { at: v.at + dt, length: DURATION });
      c.mixInto(vo, 0.5);
    });
  }
}

MIX.duck([drums, bass, keys], vo, { depth: 0.55 });
const stems = { drums, bass, keys, fx, vo, verb: reverb(verb, { room: 0.7, damp: 0.4 }) };
const GAIN = { drums: 0.45, bass: 0.6, keys: 0.7, fx: 0.8, vo: 1.6, verb: 0.8 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 0.8, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''})`);
