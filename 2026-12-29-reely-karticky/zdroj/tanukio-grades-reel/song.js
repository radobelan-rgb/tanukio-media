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
const { kicks } = Genre.play('lofi', { clock, from: 0, to: 5, chordAt: sc.chordAt, buses: { drums, bass, pad, keys } });
// school bell (two strikes)
for (const [i, f] of [[0, 1568], [1, 1318]]) { fx.addMono(I.bell(f, 0.35), ev.bell + i * 0.22, 0.35); verb.addMono(I.bell(f, 0.35), ev.bell + i * 0.22, 0.25); }
// a soft stamp for every graded row
const stamp = (t, g = 0.45) => { fx.addMono(I.thud(110, 0.07), t, g); fx.addMono(I.paperFwip(1.4, Math.round(t * 10)), t - 0.02, g * 0.35); };
stamp(REVEAL.A.loyal); stamp(REVEAL.B.pe); stamp(REVEAL.B.sprint);
// the two budget stamps: passed = bright, failed = heavy + bwomp
stamp(ev.passed, 0.7); fx.addMono(I.thud(80, 0.1), ev.passed, 0.5); fx.addMono(I.ting(91), ev.passed, 0.22);
fx.addMono(I.thud(70, 0.12), ev.failed, 0.7); fx.addMono(I.bwomp(), ev.failed, 0.3);
fx.addMono(I.paperFwip(0.8, 5), ev.notes - 0.05, 0.3);
fx.addMono(I.pop(), ev.bubble, 0.5); fx.addMono(I.ting(88), ev.bubble + 0.05, 0.25); verb.addMono(I.ting(88), ev.bubble + 0.05, 0.2);
fx.addMono(I.noiseSweep(0.35, 600, 5000, { q: 1, pink: true }), ev.app - 0.15, 0.35);
fx.addMono(I.tvClick(), ev.app, 0.4);
fx.addMono(I.pop(), ev.cta, 0.35);
const stems = { drums, bass, pad, keys, fx, verb: reverb(verb, { room: 0.7, damp: 0.4 }) };
const GAIN = { drums: 0.5, bass: 0.6, pad: 0.8, keys: 0.6, fx: 1.0, verb: 0.8 };
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? path.join(__dirname, 'out') : null });
Genre.fx('lofi', mix, { kicks, buses: [pad, keys] });
MIX.highpass(mix, 25);
MIX.fadeOut(mix, DURATION - 0.6, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log('wrote out/music.wav', M.lufs && M.lufs.toFixed(1));
