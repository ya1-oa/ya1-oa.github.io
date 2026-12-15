// TRIPLE BLACK runtime. Every page under /3blak/ is complete without JavaScript; this adds
// the ride between stations, the terminal, the transmissions, the transit pass, sound (only
// when asked for), and the live artifacts. Nothing is sent anywhere: the pass lives in this
// browser's storage and is cleared by clearing site data.

import { TB, LINES, STATIONS, ARCHIVE, TRANSMISSIONS, SUBLEVEL_KEY, POSTERS, TREATMENTS } from '../../data/tripleblack.mjs';
import { renderSubway } from './subway.mjs';
import { treatment, poster, compose, NEON, FONTS } from './art.mjs';
import { decode } from './cipher.mjs';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const here = document.body.dataset.station;
const BASE = '/3blak/';
const stationHref = id => id === 'central' ? BASE : `${BASE}${id}.html`;
const lineOf = id => LINES.find(l => l.stops.includes(id) && l.stops[0] !== id) ?? LINES[0];

// ── the transit pass (local only) ───────────────────────────────────────────
const PASS_KEY = 'tb-pass-v1';
function readPass() { try { return { visited: [], decoded: [], downloads: 0, ...JSON.parse(localStorage.getItem(PASS_KEY) || '{}') }; } catch { return { visited: [], decoded: [], downloads: 0 }; } }
function writePass(p) { try { localStorage.setItem(PASS_KEY, JSON.stringify(p)); } catch {} renderPass(); }
function mark(field, value) { const p = readPass(); if (Array.isArray(p[field])) { if (!p[field].includes(value)) p[field].push(value); } else p[field] = (p[field] || 0) + 1; writePass(p); }
if (here) mark('visited', here);

const haptic = ms => { try { navigator.vibrate?.(ms); } catch {} };

// ── preferences: mode and sound ─────────────────────────────────────────────
const PREF = 'tb-prefs-v1';
const prefs = (() => { try { return { mode: 'neon', sound: false, ...JSON.parse(localStorage.getItem(PREF) || '{}') }; } catch { return { mode: 'neon', sound: false }; } })();
const savePrefs = () => { try { localStorage.setItem(PREF, JSON.stringify(prefs)); } catch {} };
function setMode(m) { prefs.mode = m; document.documentElement.dataset.mode = m; savePrefs(); $$('[data-mode-btn]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modeBtn === m))); }
setMode(prefs.mode);
$$('[data-mode-btn]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.modeBtn)));

// Sound is synthesised here, original and silent until switched on.
let audio = null;
function ac() { audio ??= new (window.AudioContext || window.webkitAudioContext)(); return audio; }
function setSound(on) {
  prefs.sound = on; savePrefs();
  const b = $('#tb-sound'); if (b) { b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'sound: on' : 'sound: off'; }
  if (on) { ac().resume?.(); chime(lineOf(here || 'central').n); }
}
$('#tb-sound')?.addEventListener('click', () => setSound(!prefs.sound));
if ($('#tb-sound')) { $('#tb-sound').setAttribute('aria-pressed', String(prefs.sound)); $('#tb-sound').textContent = prefs.sound ? 'sound: on' : 'sound: off'; }

function chime(seed = '01') {
  if (!prefs.sound) return;
  const a = ac(), t = a.currentTime, root = 110 * Math.pow(2, (+seed % 5) / 12);
  // A minor ninth voicing, struck like a vibraphone: the station's signature.
  [1, 1.189, 1.498, 1.782, 2.245].forEach((m, i) => {
    const o = a.createOscillator(), g = a.createGain();
    o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = root * m * 2;
    g.gain.setValueAtTime(0, t + i * 0.06); g.gain.linearRampToValueAtTime(0.06, t + i * 0.06 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    o.connect(g).connect(a.destination); o.start(t + i * 0.06); o.stop(t + 2.5);
  });
}
function rumble(seconds) {
  if (!prefs.sound) return;
  const a = ac(), n = a.sampleRate * seconds, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  let last = 0; for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5 * (1 + 0.3 * Math.sin(i / a.sampleRate * 2 * Math.PI * 7)); }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = buf; f.type = 'lowpass'; f.frequency.value = 180; g.gain.value = 0.5;
  g.gain.setValueAtTime(0.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(0.5, a.currentTime + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + seconds);
  s.connect(f).connect(g).connect(a.destination); s.start();
}
function blip(freq = 660) {
  if (!prefs.sound) return;
  const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.03, a.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.12);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + 0.13);
}

// ── the ride: tunnel between stations ───────────────────────────────────────
// Clicking a station link plays the departure; the next page plays the arrival.
function tunnelOverlay(label, sub, color) {
  const o = document.createElement('div');
  o.className = 'tb-ride'; o.setAttribute('aria-hidden', 'true'); o.style.setProperty('--line', color);
  o.innerHTML = '<pre class="r-dim"></pre><pre class="r-lit"></pre><pre class="r-neon"></pre><div class="r-sign"><span class="r-sub"></span><span class="r-name"></span></div><div class="r-door r-l"></div><div class="r-door r-r"></div>';
  o.querySelector('.r-sub').textContent = sub; o.querySelector('.r-name').textContent = label;
  document.body.append(o);
  return o;
}
function runTunnel(o, ms, { arriving = false, onDone } = {}) {
  const [d, l, n] = o.querySelectorAll('pre');
  const probe = () => { const cw = 7.2, ch = 12; return { cols: Math.min(220, Math.ceil(innerWidth / cw)), rows: Math.min(90, Math.ceil(innerHeight / ch)) }; };
  const { cols, rows } = probe(), t0 = performance.now();
  rumble(ms / 1000 + 0.3);
  const frame = now => {
    const p = Math.min(1, (now - t0) / ms);
    const speed = arriving ? (1 - p) * (1 - p) : p * p;           // slow into a station, speed out of one
    const z = (arriving ? 30 * (1 - Math.pow(1 - p, 3)) : 30 * p * p * p) + 2;
    const f = renderSubway(cols, rows, z, { light: arriving ? Math.max(0, p * 1.2 - 0.2) : 0, sway: Math.sin(now / 140) * 0.02 * (0.3 + speed) });
    d.textContent = f.dim; l.textContent = f.lit; n.textContent = f.neon;
    o.classList.toggle('r-show-sign', arriving && p > 0.55);
    if (p < 1) requestAnimationFrame(frame); else onDone?.();
  };
  requestAnimationFrame(frame);
}
function depart(href, label) {
  if (reduce) { location.href = href; return; }
  const target = STATIONS.find(s => stationHref(s.id) === new URL(href, location.href).pathname);
  const color = lineOf(target?.id || 'central').color;
  const o = tunnelOverlay(label, 'NEXT STOP', color); o.classList.add('r-depart');
  requestAnimationFrame(() => o.classList.add('r-in'));
  try { sessionStorage.setItem('tb-arrive', '1'); } catch {}
  runTunnel(o, 1100, { onDone: () => { location.href = href; } });
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-ride]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault(); depart(a.href, a.dataset.ride);
});
addEventListener('pageshow', e => { if (e.persisted) $$('.tb-ride').forEach(x => x.remove()); });

(function arrive() {
  let arriving = false; try { arriving = sessionStorage.getItem('tb-arrive') === '1'; sessionStorage.removeItem('tb-arrive'); } catch {}
  const st = STATIONS.find(s => s.id === here);
  if (!arriving || reduce || !st) { if (st) setTimeout(() => chime(lineOf(st.id).n), 300); return; }
  const o = tunnelOverlay(st.name, 'NOW ARRIVING AT', lineOf(st.id).color); o.classList.add('r-in');
  runTunnel(o, 1500, { arriving: true, onDone: () => { chime(lineOf(st.id).n); o.classList.add('r-open'); setTimeout(() => o.remove(), 700); } });
})();

// ── the departures board ────────────────────────────────────────────────────
const board = $('#tb-board');
if (board && !reduce) {
  let i = 0; const rows = $$('#tb-board li');
  setInterval(() => { rows.forEach((r, k) => r.classList.toggle('on', k === i % rows.length)); i++; }, 1800);
}

// ── transmissions ───────────────────────────────────────────────────────────
function revealAll() {
  const p = readPass();
  const keys = TRANSMISSIONS.map(t => p.decoded.includes(t.n) ? t.text.slice(-1) : '·').join('');
  $$('[data-keys]').forEach(el => { el.textContent = keys; });
  if (p.decoded.length >= TRANSMISSIONS.length) $$('[data-sublevel]').forEach(el => { el.hidden = false; });
}
function decodeInto(el, tx, done) {
  const out = el.querySelector('.tx-plain'), steps = decode(tx.scheme, el.dataset.cipher);
  el.classList.add('decoding'); out.hidden = false;
  if (reduce) { out.textContent = steps.at(-1); finish(); return; }
  let k = 0; const tick = () => { out.textContent = steps[k]; blip(440 + (k % 8) * 55); if (++k < steps.length) setTimeout(tick, 1100 / steps.length); else finish(); };
  tick();
  function finish() { el.classList.remove('decoding'); el.classList.add('decoded'); haptic([20, 40, 20]); mark('decoded', tx.n); revealAll(); done?.(steps.at(-1)); }
}
$$('[data-tx]').forEach(el => {
  const tx = TRANSMISSIONS.find(t => t.n === el.dataset.tx);
  el.querySelector('button')?.addEventListener('click', () => decodeInto(el, tx));
  if (readPass().decoded.includes(tx.n)) { el.classList.add('decoded'); const o = el.querySelector('.tx-plain'); o.hidden = false; o.textContent = tx.text; }
});
revealAll();

// ── the transit pass, rendered ──────────────────────────────────────────────
function renderPass() {
  const box = $('#tb-pass'); if (!box) return;
  const p = readPass();
  const row = (label, have, of) => `${label.padEnd(12)} ${'█'.repeat(have)}${'░'.repeat(Math.max(0, of - have))} ${have}/${of}`;
  const stations = STATIONS.length;
  const title = p.decoded.length >= TRANSMISSIONS.length ? 'THE DECODER' : p.visited.length >= stations ? 'THE CARTOGRAPHER' : p.downloads > 0 ? 'THE CARRIER' : p.visited.length > 3 ? 'THE TRAVELLER' : 'THE NEWCOMER';
  box.querySelector('.pass-title').textContent = title;
  box.querySelector('.pass-rows').textContent = [row('STATIONS', p.visited.length, stations), row('DECODED', p.decoded.length, TRANSMISSIONS.length), row('ARTIFACTS', Math.min(p.downloads, 12), 12)].join('\n');
}
renderPass();
$('#tb-pass-reset')?.addEventListener('click', () => { try { localStorage.removeItem(PASS_KEY); } catch {} renderPass(); revealAll(); });

// ── canvases: draw when visible, animate only what moves ────────────────────
const fontsReady = Promise.all(FONTS.map(f => document.fonts?.load(`32px "${f}"`))).catch(() => {});
function sizeCanvas(c) {
  const dpr = Math.min(2, devicePixelRatio || 1), r = c.getBoundingClientRect();
  c.width = Math.max(1, Math.round(r.width * dpr)); c.height = Math.max(1, Math.round(r.height * dpr));
  return c.getContext('2d');
}
const live = new Set();
const seen = new IntersectionObserver(es => es.forEach(e => {
  const c = e.target;
  if (e.isIntersecting) { if (!c.dataset.drawn) { c.dataset.drawn = '1'; fontsReady.then(() => c._draw?.(0)); } if (c._animate) live.add(c); }
  else live.delete(c);
}), { rootMargin: '200px' });
function loop(now) { requestAnimationFrame(loop); if (document.hidden) return; for (const c of live) c._draw?.(now / 1000); }
if (!reduce) requestAnimationFrame(loop);

// Insignia treatments.
let tilt = { x: 0, y: 0 };
$$('canvas[data-treatment]').forEach(c => {
  const mode = c.dataset.treatment;
  const ctx = sizeCanvas(c);
  c._animate = ['signal', 'pixel', 'assemble'].includes(mode);
  c._draw = t => { ctx.save(); ctx.translate(tilt.x * 6, tilt.y * 6); treatment(ctx, c.width, c.height, mode, t, { color: NEON[c.dataset.color || 'green'] }); ctx.restore(); };
  seen.observe(c);
});

// Device motion: only after the visitor asks, and only for the artwork's parallax.
$('#tb-tilt')?.addEventListener('click', async () => {
  try { if (typeof DeviceOrientationEvent?.requestPermission === 'function' && (await DeviceOrientationEvent.requestPermission()) !== 'granted') return; } catch { return; }
  addEventListener('deviceorientation', e => { tilt = { x: Math.max(-1, Math.min(1, (e.gamma || 0) / 30)), y: Math.max(-1, Math.min(1, ((e.beta || 0) - 45) / 30)) }; $$('canvas[data-treatment]').forEach(c => c._draw?.(performance.now() / 1000)); });
  $('#tb-tilt').textContent = 'tilt: on';
});

// Posters, in the variant that fits the screen, with full-size downloads.
const portrait = () => innerWidth < 720;
$$('canvas[data-poster]').forEach(c => {
  const spec = POSTERS.find(p => p.n === c.dataset.poster);
  c._draw = () => { const ctx = sizeCanvas(c); poster(ctx, c.width, c.height, spec, 1); };
  seen.observe(c);
});
function download(drawFn, w, h, name) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fontsReady.then(() => { drawFn(c.getContext('2d'), w, h); c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); mark('downloads'); haptic(15); }, 'image/png'); });
}
const PHONE = [1290, 2796], DESK = [2560, 1440];
document.addEventListener('click', e => {
  const b = e.target.closest('[data-download]'); if (!b) return;
  const [kind, id, size] = b.dataset.download.split(':');
  const [w, h] = size === 'phone' ? PHONE : DESK;
  if (kind === 'poster') { const spec = POSTERS.find(p => p.n === id); download((ctx, W, H) => poster(ctx, W, H, spec, 1), w, h, `triple-black-${id}-${size}.png`); }
  if (kind === 'treatment') download((ctx, W, H) => treatment(ctx, W, H, id, 0, { color: NEON.green }), w, h, `triple-black-insignia-${id}-${size}.png`);
  if (kind === 'compose') download((ctx, W, H) => compose(ctx, W, H, +id), w, h, `triple-black-composition-${id}-${size}.png`);
});

// Procedural compositions, shareable by seed.
$$('[data-compose]').forEach(box => {
  const c = box.querySelector('canvas'), out = box.querySelector('.seed'), dl = box.querySelectorAll('[data-download]');
  let seed = +(location.hash.match(/seed=(\d+)/)?.[1] || 1 + Math.floor(Math.random() * 9999));
  const draw = () => { const ctx = sizeCanvas(c); compose(ctx, c.width, c.height, seed); out.textContent = String(seed).padStart(4, '0'); dl.forEach(d => { d.dataset.download = `compose:${seed}:${d.dataset.size}`; }); };
  c._draw = draw; seen.observe(c); out.textContent = String(seed).padStart(4, '0');
  box.querySelector('[data-next]')?.addEventListener('click', () => { seed = 1 + Math.floor(Math.random() * 9999); history.replaceState(null, '', `#seed=${seed}`); fontsReady.then(draw); blip(880); haptic(10); });
  box.querySelector('[data-share]')?.addEventListener('click', async () => {
    const url = `${location.origin}${location.pathname}#seed=${seed}`;
    try { if (navigator.share) await navigator.share({ title: 'TRIPLE BLACK composition', url }); else { await navigator.clipboard.writeText(url); box.querySelector('[data-share]').textContent = 'link copied'; } } catch {}
  });
});

// The circuit: tap a node and a pulse runs the trace into the profile.
$$('canvas[data-circuit]').forEach(c => {
  let pulses = [];
  const ctx = sizeCanvas(c);
  c._animate = true;
  c._draw = t => {
    treatment(ctx, c.width, c.height, 'circuit', t, { color: NEON.green });
    const now = performance.now();
    pulses = pulses.filter(p => now - p.t0 < 900);
    for (const p of pulses) {
      const k = (now - p.t0) / 900;
      ctx.save(); ctx.fillStyle = NEON.amber; ctx.shadowColor = NEON.amber; ctx.shadowBlur = 24;
      ctx.beginPath(); ctx.arc(p.x + (c.width * 0.45 - p.x) * k, p.y + (c.height * 0.4 - p.y) * k, 6 * (1 - k) + 2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  };
  c.addEventListener('pointerdown', e => {
    const r = c.getBoundingClientRect(), s = c.width / r.width;
    pulses.push({ x: (e.clientX - r.left) * s, y: (e.clientY - r.top) * s, t0: performance.now() });
    blip(330 + Math.random() * 330); haptic(12); if (reduce) c._draw(0);
  });
  seen.observe(c);
});

// The hero insignia reacts to touch: the glow follows your finger.
const hero = $('.tb-hero-mark');
if (hero) {
  const set = (x, y) => { hero.style.setProperty('--mx', `${x}%`); hero.style.setProperty('--my', `${y}%`); };
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100); });
  hero.addEventListener('pointerdown', () => { hero.classList.remove('pulse'); void hero.offsetWidth; hero.classList.add('pulse'); haptic(18); chime('03'); });
}

// ── the stack machine (Code Black) ──────────────────────────────────────────
const vm = $('#tb-vm');
if (vm) {
  const prog = [['PUSH', 6], ['PUSH', 7], ['MUL'], ['PUSH', 3], ['SUB'], ['DUP'], ['PRINT'], ['HALT']];
  const src = vm.querySelector('.vm-src'), st = vm.querySelector('.vm-state');
  let pc = 0, stack = [], out = [], halted = false;
  const render = () => {
    src.textContent = prog.map((p, i) => `${i === pc && !halted ? '▶' : ' '} ${String(i).padStart(2, '0')}  ${p.join(' ')}`).join('\n');
    st.textContent = `pc     ${pc}\nstack  [${stack.join(', ')}]\noutput ${out.join(' ') || '—'}${halted ? '\nHALTED' : ''}`;
  };
  const step = () => {
    if (halted) return; const [op, arg] = prog[pc++];
    if (op === 'PUSH') stack.push(arg);
    else if (op === 'MUL') stack.push(stack.pop() * stack.pop());
    else if (op === 'SUB') { const b = stack.pop(), a = stack.pop(); stack.push(a - b); }
    else if (op === 'DUP') stack.push(stack.at(-1));
    else if (op === 'PRINT') out.push(stack.pop());
    else if (op === 'HALT') { halted = true; pc--; }
    blip(300 + pc * 60); render();
  };
  vm.querySelector('[data-step]').addEventListener('click', step);
  vm.querySelector('[data-run]').addEventListener('click', () => { const go = () => { if (!halted) { step(); setTimeout(go, reduce ? 0 : 350); } }; go(); });
  vm.querySelector('[data-reset]').addEventListener('click', () => { pc = 0; stack = []; out = []; halted = false; render(); });
  render();
}

// ── the underground terminal ────────────────────────────────────────────────
const term = $('#tb-term');
if (term) {
  const log = term.querySelector('.t-log'), input = term.querySelector('input');
  const print = (s, cls = '') => { const p = document.createElement('div'); p.className = cls; p.textContent = s; log.append(p); log.scrollTop = log.scrollHeight; };
  const S = Object.fromEntries(STATIONS.map(s => [s.id, s]));
  const cmds = {
    help: () => print('ls · map · ride <station> · cat <entry> · decode <01-06> · pass · unlock <word> · mode neon|print|amber · sound on|off · surface · clear'),
    ls: () => STATIONS.forEach(s => print(`${s.id.padEnd(12)} ${s.name}`)),
    map: () => LINES.forEach(l => print(`L${l.n} ${l.name.padEnd(24)} ${l.stops.join(' ─ ')}`)),
    ride: ([id]) => { if (!S[id]) return print(`no such station: ${id ?? ''}. try ls`, 'err'); depart(stationHref(id), S[id].name); },
    cat: ([slug]) => { const a = ARCHIVE.find(x => x.slug === slug); if (!a) return print(`no entry: ${slug ?? ''}. entries: ${ARCHIVE.map(x => x.slug).join(' ')}`, 'err'); print(`${a.title.toUpperCase()} · ${a.era}`); print(a.body); print(`see: ${a.refs.join(', ')}`, 'dim'); },
    decode: ([n]) => {
      const tx = TRANSMISSIONS.find(t => t.n === (n || '').padStart(2, '0')); if (!tx) return print('decode 01 … 06', 'err');
      const el = $(`[data-tx="${tx.n}"]`);
      if (el) decodeInto(el, tx, s => print(s, 'ok'));
      else print(`transmission ${tx.n} (${tx.scheme}) is intercepted at ${S[tx.at].name}. ride ${tx.at}`, 'dim');
    },
    pass: () => { const p = readPass(); print(`stations ${p.visited.length}/${STATIONS.length} · decoded ${p.decoded.length}/${TRANSMISSIONS.length} · artifacts ${p.downloads}`); },
    unlock: ([w]) => { if ((w || '').toLowerCase() === SUBLEVEL_KEY) { print('ACCESS GRANTED. DESCENDING.', 'ok'); haptic([30, 60, 30]); depart(`${BASE}x/${SUBLEVEL_KEY}.html`, 'THE SUBLEVEL'); } else print('the door does not move.', 'err'); },
    mode: ([m]) => { if (!['neon', 'print', 'amber'].includes(m)) return print('mode neon|print|amber', 'err'); setMode(m); print(`mode ${m}`); },
    sound: ([v]) => { setSound(v === 'on'); print(`sound ${prefs.sound ? 'on' : 'off'}`); },
    surface: () => { print('returning to the surface…'); location.href = '/index.html'; },
    whoami: () => print('a visitor. the pass remembers what you do here, on this device only.'),
    clear: () => { log.replaceChildren(); }
  };
  cmds.exit = cmds.surface; cmds.stations = cmds.ls;
  term.querySelector('form').addEventListener('submit', e => {
    e.preventDefault(); const line = input.value.trim().slice(0, 200); input.value = ''; if (!line) return;
    print(`3blak:${here}$ ${line}`, 'echo');
    const [c, ...args] = line.split(/\s+/); (cmds[c.toLowerCase()] ?? (() => print(`${c}: not found. type help`, 'err')))(args);
  });
  term.querySelector('.t-toggle')?.addEventListener('click', () => { term.classList.toggle('open'); if (term.classList.contains('open')) input.focus(); });
  addEventListener('keydown', e => { if (e.key === '`' && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) { e.preventDefault(); term.classList.add('open'); input.focus(); } });
}

// Expose nothing global; the console gets one line for the curious.
console.log('%c TRIPLE BLACK ', 'background:#3dff9a;color:#050505;font-weight:bold', 'You are reading the source. Good. Try the terminal: press ` and type help.');
