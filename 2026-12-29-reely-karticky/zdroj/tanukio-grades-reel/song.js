const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const sc = require('./score');
const { DURATION, ev, clock, REVEAL } = sc;
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), fx = bus(), verb = bus();
const noisyKit = bus(); // lo-fi hats/snare are noise-based: Rado heard them as hiss, so they are dropped
const { kicks } = Genre.play('lofi', { clock, from: 0, to: 5, chordAt: sc.chordAt, buses: { drums: noisyKit, bass, pad, keys } });
const K = I.kick({ tail: 0.22, punch: 0.5 });
for (const k of kicks) drums.addMono(K, k, 0.7);
for (let b = 1; b < 20; b += 2) { const t = clock.T(Math.floor(b / 4), b % 4); if (t < DURATION - 0.6) drums.addMono(I.woodTick(1.2), t, 0.25); }
// school bell (two strikes)
for (const [i, f] of [[0, 1568], [1, 1318]]) { fx.addMono(I.bell(f, 0.35), ev.bell + i * 0.22, 0.2); verb.addMono(I.bell(f, 0.35), ev.bell + i * 0.22, 0.25); }
// a soft stamp for every graded row
const stamp = (t, g = 0.45) => { fx.addMono(I.thud(110, 0.07), t, g); };
stamp(REVEAL.A.loyal); stamp(REVEAL.B.pe); stamp(REVEAL.B.sprint);
// the two budget stamps: passed = bright, failed = heavy + bwomp
stamp(ev.passed, 0.7); fx.addMono(I.thud(80, 0.1), ev.passed, 0.5); fx.addMono(I.ting(91), ev.passed, 0.22);
fx.addMono(I.thud(70, 0.12), ev.failed, 0.7); fx.addMono(I.bwomp(), ev.failed, 0.3);
fx.addMono(I.pop(), ev.bubble, 0.5); fx.addMono(I.ting(88), ev.bubble + 0.05, 0.25); verb.addMono(I.ting(88), ev.bubble + 0.05, 0.2);
fx.addMono(I.pop(), ev.app, 0.4);
fx.addMono(I.pop(), ev.cta, 0.35);
const stems = { drums, bass, pad, keys, fx, verb: reverb(verb, { room: 0.7, damp: 0.4 }) };
const GAIN = { drums: 0.5, bass: 0.6, pad: 0.8, keys: 1.2, fx: 0.85, verb: 0.8 };
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? path.join(__dirname, 'out') : null });
// no lo-fi vinyl bed or tape (Rado: hiss)
MIX.highpass(mix, 25);
MIX.fadeOut(mix, DURATION - 0.6, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log('wrote out/music.wav', M.lufs && M.lufs.toFixed(1));
