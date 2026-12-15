// Sound for the network, synthesised live with WebAudio. Nothing is downloaded or streamed.
// Everything here starts only when the visitor presses a button.
//
//   broadcast(ctx)        BLACK FREQUENCY · SIGNAL 01: drums, bass and chords, generated bar by bar
//   soundscape(ctx, id)   the room tone of a venue
// Both return { stop(), analyser }.

const rnd = Math.random;

function bus(ac) {
  const out = ac.createGain(); out.gain.value = 0;
  const an = ac.createAnalyser(); an.fftSize = 1024;
  // a little space: two tapped delays fed back, low-passed
  const d1 = ac.createDelay(1), d2 = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter(), wet = ac.createGain();
  d1.delayTime.value = 0.23; d2.delayTime.value = 0.37; fb.gain.value = 0.35; lp.type = 'lowpass'; lp.frequency.value = 2400; wet.gain.value = 0.28;
  out.connect(d1); d1.connect(lp); lp.connect(d2); d2.connect(fb); fb.connect(d1); lp.connect(wet);
  out.connect(an); wet.connect(an); an.connect(ac.destination);
  out.gain.setTargetAtTime(0.9, ac.currentTime, 0.4);
  return { out, an };
}
function noiseBuf(ac, sec = 2) {
  const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
  return b;
}
function env(ac, node, t, a, d, peak = 1) {
  node.gain.setValueAtTime(0.0001, t);
  node.gain.exponentialRampToValueAtTime(peak, t + a);
  node.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}
function tone(ac, dest, { type = 'sine', f = 440, t, a = 0.01, d = 0.4, peak = 0.2, f2 = null }) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
  env(ac, g, t, a, d, peak); o.connect(g).connect(dest); o.start(t); o.stop(t + a + d + 0.05);
}
function hiss(ac, dest, buf, { t, d = 0.05, peak = 0.2, type = 'highpass', f = 7000 }) {
  const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = buf; fl.type = type; fl.frequency.value = f; env(ac, g, t, 0.002, d, peak);
  s.connect(fl).connect(g).connect(dest); s.start(t, rnd()); s.stop(t + d + 0.05);
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

// A scheduler that calls `step(i, time)` on a grid of sixteenth notes.
function sequencer(ac, bpm, step) {
  const spb = 60 / bpm / 4;
  let next = ac.currentTime + 0.1, i = 0;
  const id = setInterval(() => { while (next < ac.currentTime + 0.12) { step(i++, next); next += spb; } }, 25);
  return () => clearInterval(id);
}

export function broadcast(ac) {
  const { out, an } = bus(ac);
  const nb = noiseBuf(ac);
  const progs = [[57, 53, 60, 55], [50, 46, 53, 48], [52, 48, 55, 50]];
  let prog = progs[0], bar = 0, hatOpen = 0.3, kickPat = [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0];
  const stop = sequencer(ac, 92, (i, t) => {
    const s = i % 16;
    if (s === 0) {
      bar++;
      if (bar % 8 === 0) { prog = progs[(rnd() * progs.length) | 0]; kickPat = kickPat.map((k, j) => j % 4 === 0 ? 1 : (rnd() < 0.18 ? 1 : 0)); hatOpen = 0.2 + rnd() * 0.3; }
      const root = prog[(bar >> 1) % 4];
      for (const iv of [0, 3, 7, 10]) tone(ac, out, { type: 'triangle', f: mtof(root + 12 + iv), t, a: 0.3, d: 2.2, peak: 0.035 });
    }
    const root = prog[(bar >> 1) % 4];
    if (kickPat[s]) tone(ac, out, { f: 120, f2: 42, t, a: 0.002, d: 0.32, peak: 0.9 });
    if (s === 4 || s === 12) hiss(ac, out, nb, { t, d: 0.18, peak: 0.35, type: 'bandpass', f: 1800 });
    if (s % 2 === 0 || rnd() < hatOpen) hiss(ac, out, nb, { t, d: s % 4 === 2 ? 0.12 : 0.03, peak: 0.12 });
    if ([0, 3, 6, 10, 11, 14].includes(s) && rnd() < 0.85) tone(ac, out, { type: 'sawtooth', f: mtof(root - 12 + (s === 14 ? 7 : 0)), t, a: 0.005, d: 0.2, peak: 0.12 });
    if (rnd() < 0.06) tone(ac, out, { type: 'sine', f: mtof(root + 24 + [0, 3, 7, 10, 12][(rnd() * 5) | 0]), t, a: 0.01, d: 0.6, peak: 0.05 });
  });
  return { analyser: an, stop() { stop(); out.gain.setTargetAtTime(0, ac.currentTime, 0.2); setTimeout(() => out.disconnect(), 1200); } };
}

// Room tones. Each is a few layers of synthesis and a scheduler for small events.
const SCAPES = {
  lucid(ac, out) {
    const drones = [57, 64, 69, 76].map((m, k) => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.frequency.value = mtof(m) * (1 + (k - 1.5) * 0.002); g.gain.value = 0.025; l.frequency.value = 0.07 + k * 0.03; lg.gain.value = 0.02; l.connect(lg).connect(g.gain); o.connect(g).connect(out); o.start(); l.start(); return [o, l]; });
    const stop = sequencer(ac, 40, (i, t) => { if (rnd() < 0.18) tone(ac, out, { f: mtof(81 + [0, 2, 4, 7, 9, 12][(rnd() * 6) | 0]), t, a: 0.01, d: 2.4, peak: 0.03 }); });
    return () => { stop(); drones.flat().forEach(o => o.stop()); };
  },
  wilted(ac, out) {
    const nb = noiseBuf(ac, 4), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = nb; s.loop = true; f.type = 'highpass'; f.frequency.value = 3000; g.gain.value = 0.05; s.connect(f).connect(g).connect(out); s.start();
    const o = ac.createOscillator(), og = ac.createGain(), w = ac.createOscillator(), wg = ac.createGain();
    o.frequency.value = 58; og.gain.value = 0.08; w.frequency.value = 0.3; wg.gain.value = 3; w.connect(wg).connect(o.frequency); o.connect(og).connect(out); o.start(); w.start();
    const stop = sequencer(ac, 60, (i, t) => { if (rnd() < 0.05) hiss(ac, out, nb, { t, d: 0.02, peak: 0.4, type: 'bandpass', f: 900 }); if (rnd() < 0.03) tone(ac, out, { type: 'square', f: 15734 / 64, t, a: 0.01, d: 0.3, peak: 0.01 }); });
    return () => { stop(); s.stop(); o.stop(); w.stop(); };
  },
  audrey(ac, out) {
    const nb = noiseBuf(ac, 4), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = nb; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 0.4; g.gain.value = 0.09; s.connect(f).connect(g).connect(out); s.start();
    const scale = [0, 2, 4, 7, 9];
    const stop = sequencer(ac, 52, (i, t) => {
      if (rnd() < 0.5) hiss(ac, out, nb, { t: t + rnd() * 0.1, d: 0.01, peak: 0.08, type: 'highpass', f: 4000 });
      if (i % 4 === 0 && rnd() < 0.5) tone(ac, out, { type: 'triangle', f: mtof(60 + scale[(rnd() * 5) | 0] + 12 * ((rnd() * 2) | 0)), t, a: 0.005, d: 1.6, peak: 0.05 });
    });
    return () => { stop(); s.stop(); };
  },
  crystal(ac, out) {
    const stop = sequencer(ac, 70, (i, t) => {
      if (rnd() < 0.22) {
        const f = mtof(84 + [0, 3, 5, 7, 10, 12, 15][(rnd() * 7) | 0]), o = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain();
        o.frequency.value = f; m.frequency.value = f * 3.5; mg.gain.value = f * 1.2; m.connect(mg).connect(o.frequency); env(ac, g, t, 0.002, 2.8, 0.05);
        o.connect(g).connect(out); o.start(t); m.start(t); o.stop(t + 3); m.stop(t + 3);
      }
    });
    return stop;
  },
  petals(ac, out) {
    const nb = noiseBuf(ac, 4), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
    s.buffer = nb; s.loop = true; f.type = 'bandpass'; f.frequency.value = 500; g.gain.value = 0.05; l.frequency.value = 0.1; lg.gain.value = 300; l.connect(lg).connect(f.frequency); s.connect(f).connect(g).connect(out); s.start(); l.start();
    const stop = sequencer(ac, 64, (i, t) => {
      if (i % 8 === 0) tone(ac, out, { f: 70, f2: 50, t, a: 0.005, d: 0.5, peak: 0.25 });
      if (rnd() < 0.12) tone(ac, out, { f: mtof(79 + [0, 2, 5, 7, 9][(rnd() * 5) | 0]), t, a: 0.002, d: 1.8, peak: 0.04 });
    });
    return () => { stop(); s.stop(); l.stop(); };
  },
  steamweaver(ac, out) {
    const nb = noiseBuf(ac, 2);
    const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = 55; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; g.gain.value = 0.05; o.connect(lp).connect(g).connect(out); o.start();
    const stop = sequencer(ac, 100, (i, t) => {
      if (i % 2 === 0) hiss(ac, out, nb, { t, d: 0.015, peak: 0.12, type: 'bandpass', f: i % 8 ? 3200 : 2100 });
      if (i % 32 === 16) hiss(ac, out, nb, { t, d: 0.8, peak: 0.08, type: 'highpass', f: 2500 });
    });
    return () => { stop(); o.stop(); };
  },
  agency(ac, out) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
    o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.value = 41; o2.frequency.value = 41.6; lp.type = 'lowpass'; lp.frequency.value = 300; l.frequency.value = 0.12; lg.gain.value = 250; l.connect(lg).connect(lp.frequency);
    g.gain.value = 0.09; o.connect(lp); o2.connect(lp); lp.connect(g).connect(out); o.start(); o2.start(); l.start();
    const nb = noiseBuf(ac, 2);
    const stop = sequencer(ac, 124, (i, t) => { if (i % 4 === 0) tone(ac, out, { f: 110, f2: 45, t, a: 0.002, d: 0.25, peak: 0.5 }); if (i % 2) hiss(ac, out, nb, { t, d: 0.03, peak: 0.08 }); });
    return () => { stop(); o.stop(); o2.stop(); l.stop(); };
  }
};

export function soundscape(ac, id) {
  const { out, an } = bus(ac);
  const end = SCAPES[id]?.(ac, out) || (() => {});
  return { analyser: an, stop() { out.gain.setTargetAtTime(0, ac.currentTime, 0.3); setTimeout(() => { end(); out.disconnect(); }, 1200); } };
}
