// TRIPLE BLACK runtime. Every page under /3blak/ is complete without JavaScript; this adds
// the ride between stations, the terminal, the transmissions, the transit pass, sound (only
// when asked for), and the live artifacts. Nothing is sent anywhere: the pass lives in this
// browser's storage and is cleared by clearing site data.

import { TB, LINES, STATIONS, VENUES, SIGNAL, ANNOUNCEMENTS, ARCHIVE, TRANSMISSIONS, SUBLEVEL_KEY, POSTERS, TREATMENTS } from '../../data/tripleblack.mjs';
import { depart as leave, arrive, riding, enter, entered } from './transit.mjs';
import { Scene } from './scene.mjs';
import { treatment, poster, compose, NEON, FONTS } from './art.mjs';
import { decode } from './cipher.mjs';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const here = document.body.dataset.station;
const BASE = '/3blak/';
const stationHref = id => id === 'central' ? BASE : `${BASE}${id}.html`;
const lineOf = id => LINES.find(l => l.stops.includes(id) && l.stops[0] !== id) ?? LINES[0];
const VEN = Object.fromEntries(VENUES.map(v => [v.id, v]));
const colorOf = id => VEN[id]?.color ?? lineOf(id || 'central').color;

// ── the transit pass (local only) ───────────────────────────────────────────
const fontsReady = Promise.all([...FONTS, 'Inter Tight'].map(f => document.fonts?.load(`32px "${f}"`))).catch(() => {});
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

// ── the scene and the train ─────────────────────────────────────────────────
// Every page opens on its platform. Arriving by train, the ride continues here: the tunnel
// slows, this platform slides into the door windows, the doors open.
const sceneHost = $('#scene');
let scene = null;
const sound = { rumble: s => rumble(s), chime: () => chime(lineOf(here || 'central').n) };
const feed = {
  board: [...SIGNAL.slice(0, 6).map(s => `${s.kind.padEnd(11)} ${s.title.toUpperCase()}`), ...LINES.map(l => `L${l.n} ${l.stops.at(-1).toUpperCase().replace('-', ' ').padEnd(12)} ${(+l.n * 3) % 9 + 2} MIN`)],
  ticker: SIGNAL.map(s => `${s.kind} · ${s.title.toUpperCase()}`).join('   ///   '),
  lines: LINES.map(l => ({ color: l.color, stops: l.stops })),
  title: VEN[here]?.name, question: VEN[here]?.question
};
const ride = riding();
const fromDoor = entered();
async function boot() {
  if (sceneHost) {
    const id = sceneHost.dataset.scene;
    const [data] = await Promise.all([import(`./scenes/${id}.mjs`).then(m => m.default), fontsReady]);
    scene = new Scene(sceneHost, data, { feed, reduce });
    sceneHost.classList.add('ready');
  }
  if (ride) await arrive(ride, { scene, name: VEN[here]?.name ?? STATIONS.find(s => s.id === here)?.name ?? '', color: colorOf(here), sound });
  else if (fromDoor && scene) { scene.zoom = 1.5; const t0 = performance.now(); const z = now => { const p = Math.min(1, (now - t0) / 700); scene.zoom = 1.5 - 0.5 * (1 - Math.pow(1 - p, 3)); if (p < 1) requestAnimationFrame(z); }; requestAnimationFrame(z); }
  else if (here) setTimeout(() => chime(lineOf(here).n), 300);
  document.documentElement.classList.add('tb-arrived');
}
// Every ride in the network is the 3D car (js/tb/ride3d.mjs).
function depart(href, name, color) {
  const u = new URL(href, location.href), to = u.pathname === '/3blak/' ? 'central' : u.pathname.replace(/^\/3blak\/|\.html$/g, '');
  if (!u.pathname.startsWith('/3blak/') || to.startsWith('x/')) { leave(href, { scene: scene && sceneHost.getBoundingClientRect().bottom > innerHeight * 0.5 ? scene : null, name, color: color || colorOf(here), sound }); return; }
  import('./ride3d.mjs').then(m => m.ride3d(href, { to, name, color: color || colorOf(here) })).catch(() => { location.href = href; });
}
document.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  const r = e.target.closest('a[data-ride]');
  if (r) { e.preventDefault(); depart(r.href, r.dataset.ride, r.dataset.color); return; }
  const d = e.target.closest('a[data-enter]');
  if (d) { e.preventDefault(); enter(d.href, { scene: scene && sceneHost.getBoundingClientRect().bottom > innerHeight * 0.5 ? scene : null }); }
});
addEventListener('pageshow', e => { if (e.persisted) { $$('canvas.tb-transit').forEach(c => c.classList.remove('on')); document.documentElement.classList.remove('tb-leaving', 'tb-arriving'); if (scene) { scene.shift = 0; scene.zoom = 1; } } });

// The bar is see-through over the platform and solid over the reading.
if (sceneHost) {
  const bar = $('.tb-bar');
  const solid = () => bar?.classList.toggle('solid', scrollY > sceneHost.offsetHeight - 80);
  addEventListener('scroll', solid, { passive: true }); solid();
}

// Platform announcements, typed out one at a time.
const pa = $('[data-pa]');
if (pa) {
  let k = Math.floor(Math.random() * ANNOUNCEMENTS.length);
  const say = () => {
    const s = ANNOUNCEMENTS[k++ % ANNOUNCEMENTS.length];
    if (reduce) { pa.textContent = s; return; }
    let i = 0; const type = () => { pa.textContent = s.slice(0, ++i); if (i < s.length) setTimeout(type, 28); };
    type();
  };
  say(); setInterval(say, 9000);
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
  const title = p.decoded.length >= TRANSMISSIONS.length ? 'THE DECODER' : p.visited.length >= stations ? 'THE MAPMAKER' : p.downloads > 0 ? 'THE CARRIER' : p.visited.length > 3 ? 'THE TRAVELLER' : 'THE NEWCOMER';
  box.querySelector('.pass-title').textContent = title;
  box.querySelector('.pass-rows').textContent = [row('STATIONS', p.visited.length, stations), row('DECODED', p.decoded.length, TRANSMISSIONS.length), row('ARTIFACTS', Math.min(p.downloads, 12), 12)].join('\n');
}
renderPass();
$('#tb-pass-reset')?.addEventListener('click', () => { try { localStorage.removeItem(PASS_KEY); } catch {} renderPass(); revealAll(); });

// ── canvases: draw when visible, animate only what moves ────────────────────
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
  if (kind === 'venue') import('./sequences.mjs').then(m => download((ctx, W, H) => m.drawPoster(id, ctx, W, H), w, h, `triple-black-${id}-${size}.png`));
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
    ride: ([id]) => { if (!S[id]) return print(`no such station: ${id ?? ''}. try ls`, 'err'); depart(stationHref(id), S[id].name, colorOf(id)); },
    cat: ([slug]) => { const a = ARCHIVE.find(x => x.slug === slug); if (!a) return print(`no entry: ${slug ?? ''}. entries: ${ARCHIVE.map(x => x.slug).join(' ')}`, 'err'); print(`${a.title.toUpperCase()} · ${a.era}`); print(a.body); print(`see: ${a.refs.join(', ')}`, 'dim'); },
    decode: ([n]) => {
      const tx = TRANSMISSIONS.find(t => t.n === (n || '').padStart(2, '0')); if (!tx) return print('decode 01 … 06', 'err');
      const el = $(`[data-tx="${tx.n}"]`);
      if (el) decodeInto(el, tx, s => print(s, 'ok'));
      else print(`transmission ${tx.n} (${tx.scheme}) is intercepted at ${S[tx.at].name}. ride ${tx.at}`, 'dim');
    },
    pass: () => { const p = readPass(); print(`stations ${p.visited.length}/${STATIONS.length} · decoded ${p.decoded.length}/${TRANSMISSIONS.length} · artifacts ${p.downloads}`); },
    unlock: ([w]) => { if ((w || '').toLowerCase() === SUBLEVEL_KEY) { print('ACCESS GRANTED. DESCENDING.', 'ok'); haptic([30, 60, 30]); depart(`${BASE}x/${SUBLEVEL_KEY}.html`, 'THE SUBLEVEL', '#ffb000'); } else print('the door does not move.', 'err'); },
    mode: ([m]) => { if (!['neon', 'print', 'amber'].includes(m)) return print('mode neon|print|amber', 'err'); setMode(m); print(`mode ${m}`); },
    sound: ([v]) => { setSound(v === 'on'); print(`sound ${prefs.sound ? 'on' : 'off'}`); },
    surface: () => { print('returning to the surface…'); location.href = '/index.html'; },
    whoami: () => print('a visitor. the pass remembers what you do here, on this device only.'),
    clear: () => { log.replaceChildren(); }
  };
  cmds.exit = cmds.surface; cmds.stations = cmds.ls;
  term.querySelector('form').addEventListener('submit', e => {
    e.preventDefault(); const line = input.value.trim().slice(0, 200); input.value = ''; if (!line) return;
    print(`3blak:${here || 'x'}$ ${line}`, 'echo');
    const [c, ...args] = line.split(/\s+/); (cmds[c.toLowerCase()] ?? (() => print(`${c}: not found. type help`, 'err')))(args);
  });
  term.querySelector('.t-toggle')?.addEventListener('click', () => { term.classList.toggle('open'); if (term.classList.contains('open')) input.focus(); });
  addEventListener('keydown', e => { if (e.key === '`' && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) { e.preventDefault(); term.classList.add('open'); input.focus(); } });
}


// ── the signal: filter by kind ──────────────────────────────────────────────
$$('.tb-signal').forEach(box => {
  box.querySelectorAll('[data-kind]').forEach(b => b.tagName === 'BUTTON' && b.addEventListener('click', () => {
    box.querySelectorAll('button[data-kind]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    box.querySelectorAll('li[data-kind]').forEach(li => { li.hidden = !!b.dataset.kind && li.dataset.kind !== b.dataset.kind; });
  }));
});

// Transmission states on the Code Black list.
$$('[data-txstate]').forEach(el => { if (readPass().decoded.includes(el.dataset.txstate)) { el.textContent = 'decoded'; el.classList.add('ok'); } });

// ── venues: posters, title sequences, soundscapes ───────────────────────────
const seqMod = () => import('./sequences.mjs');
$$('canvas[data-venue-poster]').forEach(c => {
  c._draw = () => seqMod().then(m => { const ctx = sizeCanvas(c); m.drawPoster(c.dataset.venuePoster, ctx, c.width, c.height); });
  seen.observe(c);
});
$$('canvas[data-sequence]').forEach(c => {
  const id = c.dataset.sequence;
  let t0 = null;
  seqMod().then(m => {
    const ctx = sizeCanvas(c);
    c._animate = true;
    c._draw = t => {
      if (c.width !== Math.round(c.getBoundingClientRect().width * Math.min(2, devicePixelRatio || 1))) sizeCanvas(c);
      if (reduce) { m.drawPoster(id, ctx, c.width, c.height); return; }
      t0 ??= t; m.drawSequence(id, ctx, c.width, c.height, t - t0);
    };
    seen.observe(c);
    c.closest('section').querySelector('[data-replay]')?.addEventListener('click', () => { t0 = null; });
  });
});
let playing = null;
function stopPlaying() { playing?.node.stop(); playing?.btn && (playing.btn.textContent = playing.btn.dataset.off, playing.btn.setAttribute('aria-pressed', 'false')); playing = null; }
async function play(btn, make, label) {
  if (playing?.btn === btn) { stopPlaying(); return; }
  stopPlaying();
  const m = await import('./sound.mjs');
  const a = ac(); await a.resume?.();
  btn.dataset.off ??= btn.textContent;
  playing = { btn, node: make(m, a) };
  btn.textContent = label; btn.setAttribute('aria-pressed', 'true');
  return playing.node;
}
$$('[data-soundscape]').forEach(b => b.addEventListener('click', () => play(b, (m, a) => m.soundscape(a, b.dataset.soundscape), 'sound: on')));
$$('[data-broadcast]').forEach(b => b.addEventListener('click', async () => {
  const node = await play(b, (m, a) => m.broadcast(a), 'off air');
  const now = $('[data-now]'), c = $('canvas[data-scope]');
  if (now) now.textContent = node ? 'ON AIR · SIGNAL 01 · generated live' : 'off air';
  if (node && c) {
    const ctx = sizeCanvas(c), buf = new Uint8Array(node.analyser.fftSize);
    const draw = () => { if (playing?.node !== node) { ctx.clearRect(0, 0, c.width, c.height); return; } requestAnimationFrame(draw); node.analyser.getByteTimeDomainData(buf); ctx.fillStyle = 'rgba(5,5,5,0.35)'; ctx.fillRect(0, 0, c.width, c.height); ctx.strokeStyle = '#ffb000'; ctx.lineWidth = 2; ctx.shadowColor = '#ffb000'; ctx.shadowBlur = 10; ctx.beginPath(); for (let i = 0; i < buf.length; i++) { const x = i / buf.length * c.width, y = buf[i] / 255 * c.height; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); };
    draw();
  }
}));

// ── Arcade Black: Line Runner ───────────────────────────────────────────────
$$('.tb-game').forEach(box => import('./game.mjs').then(m => m.lineRunner(box, { onScore: () => blip(660) })));

boot();

// Expose nothing global; the console gets one line for the curious.
console.log('%c TRIPLE BLACK ', 'background:#3dff9a;color:#050505;font-weight:bold', 'You are reading the source. Good. Try the terminal: press ` and type help.');
