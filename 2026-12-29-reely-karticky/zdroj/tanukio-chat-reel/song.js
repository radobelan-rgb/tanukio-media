const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const sc = require('./score');
const { DURATION, ev, clock } = sc;
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), fx = bus(), verb = bus();
const noisyKit = bus(); // lo-fi hats/snare are noise-based: Rado heard them as hiss, so they are dropped
const { kicks } = Genre.play('lofi', { clock, from: 0, to: 5, chordAt: sc.chordAt, buses: { drums: noisyKit, bass, pad, keys } });
const K = I.kick({ tail: 0.22, punch: 0.5 });
for (const k of kicks) drums.addMono(K, k, 0.7);
for (let b = 1; b < 20; b += 2) { const t = clock.T(Math.floor(b / 4), b % 4); if (t < DURATION - 0.6) drums.addMono(I.woodTick(1.2), t, 0.25); }
// a pop for every chat bubble; my bubbles lower, tanuki's higher
for (const k of ['b1', 'b2', 'b3', 'b4']) fx.addMono(I.pop(), ev[k], 0.5, k === 'b1' || k === 'b4' ? 0.25 : -0.25);
fx.addMono(I.pop(), ev.b5, 0.65, -0.2);
fx.addMono(I.ting ? I.ting(88) : I.pop(), ev.b5, 0.25);
fx.addMono(I.pop(), ev.share - 0.02, 0.5);
fx.addMono(I.thud(90, 0.06), ev.end, 0.5);
verb.addMono(I.pop(), ev.b5, 0.2);
const stems = { drums, bass, pad, keys, fx, verb: reverb(verb, { room: 0.7, damp: 0.4 }) };
const GAIN = { drums: 0.5, bass: 0.6, pad: 0.8, keys: 1.2, fx: 0.85, verb: 0.8 };
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? path.join(__dirname, 'out') : null });
// no lo-fi vinyl bed or tape (Rado: hiss)
MIX.highpass(mix, 25);
MIX.fadeOut(mix, DURATION - 0.6, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log('wrote out/music.wav', M.lufs && M.lufs.toFixed(1));
