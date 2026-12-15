// TRIPLE BLACK, the console. One screen, like the old detective games: the place you are in,
// a short list of things to do, and a panel where whatever you find is shown. You look,
// talk to people, investigate what's on the walls, and take the train somewhere else.
// Nothing here scrolls away into a web page; everything happens inside the console.

import { TB, LINES, STATIONS, VENUES, SIGNAL, CALLS, ANNOUNCEMENTS, ARCHIVE, TRANSMISSIONS, SUBLEVEL_KEY, POSTERS, TREATMENTS, RESOURCES, CONTACT } from '../../data/tripleblack.mjs';
import { PLACES, OBJECTS, THESES, ESSAYS } from '../../data/tb-world.mjs';
import { Engine } from './engine3d.mjs';
import { build, TEXTURES } from './places.mjs';
import { riding, depart as leavePage } from './transit.mjs';
import { remember } from './ride3d.mjs';
import { decode, encode } from './cipher.mjs';
import * as SEQ from './sequences.mjs';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const S = Object.fromEntries(STATIONS.map(s => [s.id, s]));
const V = Object.fromEntries(VENUES.map(v => [v.id, v]));
const A = Object.fromEntries(ARCHIVE.map(a => [a.slug, a]));
const lineOf = id => LINES.find(l => l.stops.includes(id) && l.stops[0] !== id) ?? LINES[0];
const nameOf = id => V[id]?.name ?? S[id]?.name ?? id.toUpperCase();
const hrefOf = id => id === 'central' ? '/3blak/' : `/3blak/${id}.html`;
const mail = subj => `mailto:${CONTACT}?subject=${encodeURIComponent(`TRIPLE BLACK · ${subj}`)}`;
const haptic = ms => { try { navigator.vibrate?.(ms); } catch {} };

// ── pass and prefs (this browser only) ─────────────────────────────────────────
const PASS = 'tb-pass-v1', PREF = 'tb-prefs-v1';
const readPass = () => { try { return { visited: [], decoded: [], downloads: 0, met: [], ...JSON.parse(localStorage.getItem(PASS) || '{}') }; } catch { return { visited: [], decoded: [], downloads: 0, met: [] }; } };
const writePass = p => { try { localStorage.setItem(PASS, JSON.stringify(p)); } catch {} };
const mark = (f, v) => { const p = readPass(); if (Array.isArray(p[f])) { if (!p[f].includes(v)) p[f].push(v); } else p[f] = (p[f] || 0) + 1; writePass(p); };
const prefs = (() => { try { return { sound: false, ...JSON.parse(localStorage.getItem(PREF) || '{}') }; } catch { return { sound: false }; } })();
const savePrefs = () => { try { localStorage.setItem(PREF, JSON.stringify(prefs)); } catch {} };

// ── sound: chimes and the train, plus the radio and venue rooms ────────────────
let audio = null;
const ac = () => (audio ??= new (window.AudioContext || window.webkitAudioContext)());
function chime(n = 1) {
  if (!prefs.sound) return;
  const a = ac(), t = a.currentTime, root = 220 * Math.pow(2, (n % 5) / 12);
  [1, 1.189, 1.498, 1.782].forEach((m, i) => { const o = a.createOscillator(), g = a.createGain(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = root * m; g.gain.setValueAtTime(0, t + i * 0.07); g.gain.linearRampToValueAtTime(0.05, t + i * 0.07 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2); o.connect(g).connect(a.destination); o.start(t + i * 0.07); o.stop(t + 2.3); });
}
function rumble(sec) {
  if (!prefs.sound) return;
  const a = ac(), n = a.sampleRate * sec, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  let last = 0; for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 170;
  g.gain.setValueAtTime(0.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(0.5, a.currentTime + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + sec);
  s.connect(f).connect(g).connect(a.destination); s.start();
}
function blip(f = 660) { if (!prefs.sound) return; const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.025, a.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.1); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + 0.11); }
const sound = { chime: () => chime(+lineOf(here).n), rumble };
let playing = null;
function stopPlaying() { if (!playing) return; playing.node.stop(); playing.btn?.setAttribute('aria-pressed', 'false'); if (playing.btn) playing.btn.textContent = playing.off; playing = null; }
async function play(btn, make, on) {
  if (playing?.btn === btn) { stopPlaying(); return null; }
  stopPlaying();
  const m = await import('./sound.mjs'); const a = ac(); await a.resume?.();
  playing = { btn, off: btn.textContent, node: make(m, a) }; btn.textContent = on; btn.setAttribute('aria-pressed', 'true');
  return playing.node;
}

// ── the view ───────────────────────────────────────────────────────────────────
// One full-screen world. You walk it, look around it, and use what is in front of you:
// boards light up when you step up to them, people answer when you speak to them.
const root = $('#main');
const transitCv = $('canvas.tb-transit');
let here = document.body.dataset.place;
let station = V[here] ? V[here].at : here;      // the platform a venue opens onto
const viewBox = $('.con-view'), view = $('.con-canvas'), label = $('.con-label'), where = $('[data-where]'), tags = $('.con-tags');
const board = $('[data-board]'), dialog = $('[data-dialog]'), prompt = $('[data-prompt]'), bubble = $('[data-say]'), hint = $('[data-hint]'), stick = $('[data-stick]');
const panel = board;          // every view below draws into the board you are standing at
let canvases = [];
function stopCanvases() { for (const c of canvases.splice(0)) c.stop?.(); }
const E = new Engine(view, { reduce });
const coarse = matchMedia('(pointer: coarse)').matches;
let world = null;
const fade = Object.assign(document.createElement('div'), { className: 'fade' }); viewBox.append(fade);
const card = Object.assign(document.createElement('div'), { className: 'con-look' }); viewBox.append(card);

const fonts = Promise.all(['VT323', 'Geist Mono', 'Inter Tight', 'Instrument Serif'].map(f => document.fonts?.load(`32px "${f}"`))).catch(() => {});
const textures = fonts.then(() => Promise.all(TEXTURES.map(n => E.load(n, `/3blak/tex/${n}.jpg`).catch(() => null))));

async function loadPlace(id, how = {}) {
  await textures;
  closeBoard(true); closeDialog();
  world = await build(E, id, SEQ, how);
  for (const b of world.boxes) b.solid ??= !b.dyn && !b.ghost && b.max[1] > 0.4 && b.min[1] < 1.7 && (b.max[0] - b.min[0]) < 30 && (b.max[2] - b.min[2]) < 30;
  E.setWorld(world);
  E.resize();
  if (id === 'car') return;
  here = id; station = V[id] ? V[id].at : id;
  document.body.dataset.place = id;
  root.style.setProperty('--line', V[id]?.color ?? lineOf(id).color);
  const line = lineOf(station);
  where.innerHTML = `<span class="w-line" style="--c:${V[id]?.color ?? line.color}">${V[id] ? 'VENUE' : `L${line.n}`}</span><strong>${esc(nameOf(id))}</strong>${V[id] ? `<em>${esc(V[id].place)} · ${esc(S[V[id].at].name)}</em>` : `<em>${esc(S[id].motto)}</em>`}`;
  document.title = `${nameOf(id)} · TRIPLE BLACK`;
  // a name tag over everyone you can talk to
  const P = PLACES[id]?.people ?? [];
  tags.replaceChildren();
  for (const q of world.people) {
    const who = q.npc && P.find(p => p.npc === q.id); if (!who) continue;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tag'; b.dataset.talk = q.id; b.textContent = who.name; b.hidden = true;
    tags.append(b); q.tag = b;
  }
  mark('visited', id);
  placeCard();
}
// On arrival: the name of the place and what you see, for a few seconds.
let cardTimer = 0;
function placeCard() {
  const P = PLACES[here]; if (!P) return;
  card.innerHTML = `<strong>${esc(nameOf(here))}</strong><p>${esc(P.look)}</p>`;
  card.classList.add('on'); clearTimeout(cardTimer); cardTimer = setTimeout(() => card.classList.remove('on'), coarse ? 4500 : 7000);
}

// ── tweens: the camera glides, it never cuts ───────────────────────────────────
let tween = null;
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const angle = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
function glide(to, ms = 700) {
  const c = E.cam, from = { x: c.x, y: c.y, z: c.z, yaw: c.yaw, pitch: c.pitch };
  if (reduce) ms = 1;
  return new Promise(res => { tween?.res(); tween = { from, to: { ...from, ...to }, t0: performance.now(), ms, res }; });
}
function stepTween(now) {
  const T = tween, k = Math.min(1, (now - T.t0) / T.ms), e = ease(k), c = E.cam;
  for (const f of ['x', 'y', 'z', 'pitch']) c[f] = T.from[f] + (T.to[f] - T.from[f]) * e;
  c.yaw = T.from.yaw + angle(T.from.yaw, T.to.yaw) * e;
  if (k >= 1) { tween = null; T.res(); }
}
const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
const fadeTo = (on, ms = 350) => { fade.style.transitionDuration = `${reduce ? 0 : ms}ms`; fade.classList.toggle('on', on); return wait(ms); };

// ── the frame loop ─────────────────────────────────────────────────────────────
let last = performance.now(), keys = new Set(), vel = { walk: 0, side: 0, turn: 0 }, stickV = { x: 0, y: 0 }, t0 = performance.now();
let mode = 'walk', lastProbe = 0, target = null;     // walk | focus | talk | cut
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden || !world || document.documentElement.classList.contains('text-mode')) return;
  if (transitCv.classList.contains('on') && !transitCv.classList.contains('clear')) return;
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (tween) stepTween(now);
  else if (mode === 'walk') move(dt, now);
  E.render(reduce ? 1 : (now - t0) / 1000);
  for (const q of world.people) {
    if (!q.npc || !q.tag) continue;
    const s = E.project(q.x, q.h + 0.25, q.z);
    const off = mode !== 'walk' || !s || s.d > 12 || s.x < 0 || s.x > E.vw;
    q.tag.hidden = off;
    if (!off) q.tag.style.transform = `translate(${s.x.toFixed(0)}px,${s.y.toFixed(0)}px)`;
  }
  placeBoard(); placeBubble();
  if (mode === 'walk' && now - lastProbe > 120) { lastProbe = now; probe(); }
}
function blocked(x, z) {
  const r = 0.26;
  for (const b of world.boxes) if (b.solid && x > b.min[0] - r && x < b.max[0] + r && z > b.min[2] - r && z < b.max[2] + r) return true;
  return false;
}
function move(dt, now) {
  const has = k => keys.has(k);
  const f = (has('w') || has('ArrowUp') ? 1 : 0) - (has('s') || has('ArrowDown') ? 1 : 0) - stickV.y;
  const s = (has('d') ? 1 : 0) - (has('a') ? 1 : 0) + stickV.x;
  const tr = (has('ArrowRight') ? 1 : 0) - (has('ArrowLeft') ? 1 : 0);
  vel.walk += (f * 2.4 - vel.walk) * Math.min(1, dt * 9); vel.side += (s * 2.0 - vel.side) * Math.min(1, dt * 9); vel.turn += (tr * 1.9 - vel.turn) * Math.min(1, dt * 10);
  const c = E.cam, B = world.bounds;
  c.yaw += vel.turn * dt;
  const sy = Math.sin(c.yaw), cy = Math.cos(c.yaw);
  const nx = Math.max(B.x0, Math.min(B.x1, c.x + (sy * vel.walk + cy * vel.side) * dt));
  const nz = Math.max(B.z0, Math.min(B.z1, c.z + (cy * vel.walk - sy * vel.side) * dt));
  const stuck = blocked(c.x, c.z);
  if (stuck || !blocked(nx, c.z)) c.x = nx;
  if (stuck || !blocked(c.x, nz)) c.z = nz;
  const moving = Math.abs(vel.walk) + Math.abs(vel.side) > 0.2;
  c.y = 1.62 + (moving && !reduce ? Math.sin(now / 150) * 0.022 : 0);
  if (moving) hint.classList.add('gone');
}
// What is in front of you, within reach: shown as a prompt you can press E for or tap.
function probe() {
  const h = resolve(E.pick(E.vw / 2, E.vh * 0.52));
  const near = h && h.t < (h.person != null ? 5 : 4.2);
  target = near ? h : null;
  const name = target && (target.person != null ? (PLACES[here]?.people ?? []).find(p => p.npc === target.person)?.name : target.label);
  if (!name) { prompt.hidden = true; return; }
  prompt.hidden = false;
  prompt.innerHTML = `<kbd>${coarse ? 'TAP' : 'E'}</kbd>${target.person != null ? 'TALK TO ' : ''}${esc(name)}`;
}
prompt.addEventListener('click', () => target && use(target));

// ── looking and touching ───────────────────────────────────────────────────────
// Drag looks around (it never walks). A click or tap uses what is under it.
let drag = null;
view.addEventListener('pointerdown', e => { if (mode === 'cut') return; drag = { x: e.clientX, y: e.clientY, yaw: E.cam.yaw, pitch: E.cam.pitch, moved: false }; view.setPointerCapture(e.pointerId); view.focus({ preventScroll: true }); });
view.addEventListener('pointermove', e => {
  const r = view.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
    if (drag.moved && mode === 'walk') { const k = coarse ? 0.006 : 0.0045; E.cam.yaw = drag.yaw + dx * k; E.cam.pitch = Math.max(-0.55, Math.min(0.55, drag.pitch - dy * k * 0.7)); hint.classList.add('gone'); }
    return;
  }
  if (mode !== 'walk' || coarse) { label.hidden = true; return; }
  const hit = resolve(E.pick(x, y));
  const info = hit?.person != null ? (PLACES[here]?.people ?? []).find(p => p.npc === hit.person)?.name : hit?.label;
  view.style.cursor = info ? 'pointer' : 'grab';
  label.hidden = !info;
  if (info) { label.textContent = info; label.style.transform = `translate(${x + 14}px,${y + 10}px)`; }
});
view.addEventListener('pointerup', e => {
  const d = drag; drag = null;
  if (!d || d.moved) return;
  if (mode === 'focus') return closeBoard();
  if (mode === 'talk') return closeDialog();
  if (mode !== 'walk') return;
  const r = view.getBoundingClientRect(), hit = resolve(E.pick(e.clientX - r.left, e.clientY - r.top));
  if (hit) use(hit);
});
view.addEventListener('pointerleave', () => { label.hidden = true; });
view.addEventListener('wheel', e => { e.preventDefault(); if (mode !== 'walk') return; vel.walk = -Math.sign(e.deltaY) * 2.4; }, { passive: false });
// the thumb stick, on touch screens
let stickId = null;
const stickMove = e => { const r = stick.getBoundingClientRect(), R = r.width / 2, dx = e.clientX - r.left - R, dy = e.clientY - r.top - R, l = Math.hypot(dx, dy), k = Math.min(1, l / R) / (l || 1); stickV.x = dx * k; stickV.y = dy * k; stick.firstElementChild.style.transform = `translate(${stickV.x * R * 0.6}px,${stickV.y * R * 0.6}px)`; };
stick.addEventListener('pointerdown', e => { if (mode === 'focus') closeBoard(); if (mode === 'talk') closeDialog(); stickId = e.pointerId; stick.setPointerCapture(e.pointerId); stickMove(e); });
stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) stickMove(e); });
const stickEnd = () => { stickId = null; stickV.x = stickV.y = 0; stick.firstElementChild.style.transform = ''; };
stick.addEventListener('pointerup', stickEnd); stick.addEventListener('pointercancel', stickEnd);

const MOVE = ['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
addEventListener('keydown', e => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === 'Escape') { if (mode === 'focus') closeBoard(); else if (mode === 'talk') closeDialog(); return; }
  if (mode === 'talk' && /^[0-9]$/.test(k)) { $(`[data-n="${k}"]`, dialog)?.click(); e.preventDefault(); return; }
  if (MOVE.includes(k)) {
    if (mode === 'focus' && board.contains(document.activeElement) && k.startsWith('Arrow')) return;   // let boards (games, pagers) have the arrows
    if (mode === 'focus') closeBoard(); else if (mode === 'talk') closeDialog();
    keys.add(k); e.preventDefault(); return;
  }
  if ((k === 'e' || k === 'Enter' || k === ' ') && mode === 'walk' && target && (document.activeElement === view || document.activeElement === document.body)) { e.preventDefault(); use(target); return; }
  if (k === '`') { e.preventDefault(); open('terminal'); }
});
addEventListener('keyup', e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
addEventListener('blur', () => keys.clear());
addEventListener('resize', () => E.resize());

// What was hit: a person, a thing with its own action, or a spot on a wall composition.
function resolve(h) {
  if (!h) return null;
  if (h.person != null) return h;
  const b = h.box;
  if (b.spots?.length) {
    const len = Math.abs(b.max[2] - b.min[2]) > 0.2 ? Math.abs(b.max[2] - b.min[2]) : Math.abs(b.max[0] - b.min[0]), ht = b.max[1] - b.min[1];
    let best = null, bd = 1.0;
    for (const sp of b.spots) { const d = Math.hypot((sp.u - h.u) * len, (sp.v - h.v) * ht); if (d < bd) { bd = d; best = sp; } }
    return best ? { act: best.act, label: best.label, box: b, u: best.u, v: best.v, t: h.t } : null;
  }
  return b.act ? { act: b.act, label: b.label, box: b, t: h.t } : null;
}
function use(hit) {
  if (busy) return;
  if (hit.person != null) return talkTo(hit.person);
  act(hit.act, hit.box ? anchorAt(hit.box, hit.u, hit.v) : null);
}
function act(a, anchor) {
  if (!a) return;
  if (a.type === 'obj') open(a.id, anchor);
  else if (a.type === 'travel') { nextAnchor = anchor ?? findAnchor('travel'); show('travel'); }
  else if (a.type === 'enter') goVenue(a.venue, anchor);
  else if (a.type === 'leave') leaveVenue();
  else if (a.type === 'look') placeCard();
  else if (a.type === 'ride') travel(a.to);
}

// ── anchors: where in the world a board is ─────────────────────────────────────
const NORMAL = { '+x': [1, 0], '-x': [-1, 0], '+z': [0, 1], '-z': [0, -1] };
function faceOf(b) {
  if (b.board) return b.board;
  if (b.mat?.face && NORMAL[b.mat.face]) return b.mat.face;
  const c = E.cam, cx = (b.min[0] + b.max[0]) / 2, cz = (b.min[2] + b.max[2]) / 2, hx = Math.max(0.05, (b.max[0] - b.min[0]) / 2), hz = Math.max(0.05, (b.max[2] - b.min[2]) / 2);
  return Math.abs(c.x - cx) / hx > Math.abs(c.z - cz) / hz ? (c.x > cx ? '+x' : '-x') : (c.z > cz ? '+z' : '-z');
}
function anchorAt(b, u, v) {
  const f = faceOf(b), n = NORMAL[f], spot = u != null;
  const [x0, y0, z0] = b.min, [x1, y1, z1] = b.max;
  let x, z, width;
  if (f[1] === 'x') { x = f[0] === '+' ? x1 : x0; width = z1 - z0; z = !spot ? (z0 + z1) / 2 : f === '+x' ? z0 + u * width : z1 - u * width; }
  else { z = f[0] === '+' ? z1 : z0; width = x1 - x0; x = !spot ? (x0 + x1) / 2 : f === '-z' ? x0 + u * width : x1 - u * width; }
  let y = !spot ? (y0 + y1) / 2 : y1 - v * (y1 - y0);
  const w = spot ? 2.4 : Math.min(3.2, Math.max(1.5, width)), h = spot ? 1.6 : Math.min(2.2, Math.max(1.0, y1 - y0));
  y = Math.max(h / 2 + 0.2, Math.min(2.6, y));
  return { c: [x, y, z], n, w, h };
}
function findAnchor(id) {
  if (!world) return null;
  for (const b of world.boxes) if ((b.act?.type === 'obj' && b.act.id === id) || (id === 'travel' && b.act?.type === 'travel' && !b.dyn)) return anchorAt(b);
  for (const b of world.boxes) { const sp = b.spots?.find(q => q.act?.id === id); if (sp) return anchorAt(b, sp.u, sp.v); }
  return null;
}
// with nothing to stand at, the board is held up in front of you
function handheld() {
  const c = E.cam, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
  return { c: [c.x + fx * 1.6, 1.6, c.z + fz * 1.6], n: [-fx, -fz], w: 2.4, h: 1.6, held: true };
}
function framing(A) {
  const aspect = E.vw / Math.max(1, E.vh), tf = Math.max(Math.tan(E.fov / 2), Math.tan(aspect < 1 ? 0.5 : 0.74) / aspect);
  const d = Math.max(A.h / 2 / tf / 0.8, A.w / 2 / (tf * aspect) / 0.9, 0.8);
  const yaw = Math.atan2(-A.n[0], -A.n[1]);
  return { x: A.c[0] + A.n[0] * d, z: A.c[2] + A.n[1] * d, y: A.c[1], yaw, pitch: 0 };
}

// ── boards ─────────────────────────────────────────────────────────────────────
let nextAnchor = null, anchor = null, home = null;
function setPanel(title, html, after) {
  board.innerHTML = `<div class="p-head"><h2>${esc(title)}</h2><button type="button" class="p-back" data-close>step back ✕</button></div><div class="p-body">${html}</div>`;
  $('.p-body', board).scrollTop = 0;
  stopCanvases();
  after?.(board);
  if (mode !== 'focus') focusBoard(nextAnchor ?? handheld());
  nextAnchor = null;
}
async function focusBoard(A) {
  closeDialog();
  mode = 'focus'; anchor = A; viewBox.classList.add('focused');
  prompt.hidden = true; label.hidden = true; card.classList.remove('on');
  home ??= { x: E.cam.x, y: E.cam.y, z: E.cam.z, yaw: E.cam.yaw, pitch: E.cam.pitch };
  board.hidden = false; board.classList.remove('on');
  if (!A.held) await glide(framing(A), 750);
  if (anchor === A) { board.classList.add('on'); $('[data-close]', board)?.focus({ preventScroll: true }); }
}
function closeBoard(instant) {
  if (mode !== 'focus' && board.hidden) return;
  stopCanvases(); stopPlaying();
  board.classList.remove('on'); board.hidden = true; anchor = null;
  viewBox.classList.remove('focused');
  mode = 'walk';
  const h = home; home = null;
  if (h && !instant) glide(h, 500); else if (instant) { tween?.res(); tween = null; }
  view.focus({ preventScroll: true });
}
function placeBoard() {
  if (!anchor || board.hidden) return;
  const A = anchor, tx = -A.n[1], tz = A.n[0], hw = A.w / 2, hh = A.h / 2;
  const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => E.project(A.c[0] + tx * hw * a, A.c[1] + hh * b, A.c[2] + tz * hw * a));
  if (pts.some(p => !p)) return;
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  let l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys);
  const minW = Math.min(E.vw - 16, 340), minH = Math.min(E.vh - 16, 260);
  if (r - l < minW) { const m = (l + r) / 2; l = m - minW / 2; r = m + minW / 2; }
  if (b - t < minH) { const m = (t + b) / 2; t = m - minH / 2; b = m + minH / 2; }
  l = Math.max(8, l); t = Math.max(8, t); r = Math.min(E.vw - 8, r); b = Math.min(E.vh - 8, b);
  board.style.left = `${l}px`; board.style.top = `${t}px`; board.style.width = `${r - l}px`; board.style.height = `${b - t}px`;
}
function show(what) {
  if (what === 'look') return placeCard();
  if (what === 'travel') {
    setPanel('THE NETWORK', `<p class="p-sub">YOU ARE AT ${esc(nameOf(station))}. PICK A STOP AND BOARD.</p>${LINES.map(l => `<div class="t-line" style="--c:${l.color}"><span class="t-n">L${l.n}</span><span class="t-name">${esc(l.name)}</span><ol>${l.stops.map(s => `<li><button type="button" data-ride="${s}"${s === station ? ' aria-current="true"' : ''}>${esc(S[s].name)}</button></li>`).join('')}</ol></div>`).join('')}<p class="p-sub">VENUES</p><ul class="p-list two">${VENUES.map(v => `<li><button type="button" data-ride="${v.id}">${esc(v.name)} <em>· ${esc(S[v.at].name)}</em></button></li>`).join('')}</ul>`);
  }
}
function objTitle(id) { if (id.startsWith('tx-')) return `INTERCEPTED TRANSMISSION ${id.slice(3)}`; return OBJECTS[id]?.title ?? id; }

// ── people ─────────────────────────────────────────────────────────────────────
let speaker = null, typing = 0;
async function talkTo(npc) {
  const p = (PLACES[here]?.people ?? []).find(x => x.npc === +npc); if (!p) return;
  const q = world.people.find(x => x.id === +npc);
  if (mode === 'focus') closeBoard(true);
  mark('met', `${here}:${p.npc}`);
  mode = 'talk'; viewBox.classList.add('talking'); prompt.hidden = true; label.hidden = true; card.classList.remove('on');
  speaker = q;
  if (q) {
    const c = E.cam, dx = q.x - c.x, dz = q.z - c.z, d = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz);
    const to = { yaw, pitch: Math.atan2(q.h * 0.85 - 1.62, Math.max(1, d)) * 0.5 };
    if (d > 2.6) { const k = (d - 2.2) / d; to.x = c.x + dx * k; to.z = c.z + dz * k; if (blocked(to.x, to.z)) { delete to.x; delete to.z; } }
    await glide(to, 600);
  }
  const say = (line, then) => {
    dialog.hidden = false;
    dialog.innerHTML = `<span class="d-who">${esc(p.name)}</span><span class="d-say" data-line></span><ol>${p.topics.map(([qq], i) => `<li><button type="button" data-n="${i + 1}" data-ask="${i}"><b>${i + 1}</b>“${esc(qq)}”</button></li>`).join('')}${then ? `<li><button type="button" class="hot" data-n="${p.topics.length + 1}" data-follow="${esc(then)}"><b>${p.topics.length + 1}</b>${followLabel(then)}</button></li>` : ''}<li><button type="button" data-n="0" data-bye><b>0</b>goodbye</button></li></ol>`;
    const el = $('[data-line]', dialog);
    bubble.hidden = false;
    clearTimeout(typing);
    if (reduce) { el.textContent = bubble.textContent = line; }
    else { let i = 0; const tick = () => { el.textContent = bubble.textContent = line.slice(0, ++i); if (i % 3 === 0) blip(500 + (i % 7) * 40); if (i < line.length && mode === 'talk') typing = setTimeout(tick, 18); }; tick(); }
    $$('[data-ask]', dialog).forEach(b => b.addEventListener('click', () => { const [, a, then2] = p.topics[+b.dataset.ask]; say(a, then2); }));
    $('[data-follow]', dialog)?.addEventListener('click', () => { closeDialog(); follow(then); });
    $('[data-bye]', dialog).addEventListener('click', () => closeDialog());
    $('button', dialog)?.focus({ preventScroll: true });
  };
  say(p.hello);
}
function closeDialog() {
  if (mode !== 'talk' && dialog.hidden) return;
  clearTimeout(typing);
  dialog.hidden = true; bubble.hidden = true; speaker = null;
  viewBox.classList.remove('talking');
  if (mode === 'talk') mode = 'walk';
  view.focus({ preventScroll: true });
}
function placeBubble() {
  if (!speaker || bubble.hidden) return;
  const s = E.project(speaker.x, speaker.h + 0.35, speaker.z);
  bubble.style.visibility = s ? '' : 'hidden';
  if (s) bubble.style.transform = `translate(${Math.max(140, Math.min(E.vw - 140, s.x)).toFixed(0)}px,${Math.max(80, s.y).toFixed(0)}px)`;
}
const followLabel = t => t === 'travel' ? 'show me the map →' : t.startsWith('venue:') ? `take me to ${esc(V[t.slice(6)].name)} →` : `show me →`;
function follow(t) { if (t === 'travel') act({ type: 'travel' }); else if (t.startsWith('venue:')) goVenue(t.slice(6)); else open(t); }

// ── what you can investigate ───────────────────────────────────────────────────
const DAYS = ['Shell, editor, Git', 'How a computer runs code', 'First programs', 'Data and types', 'Functions', 'Tests first', 'Arrays, maps, sets', 'Algorithms and cost', 'Recursion', 'Parsing text', 'A small interpreter', 'Review and rebuild', 'Memory and processes', 'Files and the OS', 'Networks and HTTP', 'Databases', 'Concurrency', 'Review and rebuild', 'Design an application', 'The data model', 'The API', 'The interface', 'Tests that matter', 'Deploy', 'Threat model', 'Break your own app', 'Fix and harden', 'Logs and monitoring', 'Present', 'Defend it in public'];
const METHOD = [['STUDY', 'Read a worked solution until you can explain every line.'], ['TYPE', 'Type it out by hand.'], ['ASSEMBLE', 'Rebuild it from the pieces without looking.'], ['GENERATE', 'Solve a new problem of the same shape from a blank page.'], ['EXTEND', 'Add something the original never did.'], ['DEFEND', 'Find how it breaks, then make it hold.']];
const NOW = [['ENGINEERING & EDUCATION', 'A 30-day residency, study groups, Code Black labs, engineering challenges.', 'academy'], ['RESEARCH & INVENTION', 'Agents, distributed systems, experimental hardware and software.', 'hall'], ['PROFESSIONAL EXCELLENCE', 'Engineering, medicine, law, science, architecture, business, the arts.', 'guild'], ['CREATIVE PRODUCTION', 'Original worlds, film, games, music, fashion, visual culture.', 'studio'], ['PUBLISHING & DROPS', 'Essays, manifestos, zines, posters, wallpapers, teasers.', 'depot'], ['THE CULTURE OF BUILDING', 'Build journals, demonstrations, challenges, collaborations.', 'workshop']];
const PATHS = [['ENGINEERS', 'A repository, a tool or a fix.', 'Engineering contribution'], ['HACKERS', 'A write-up of an authorised lab or a defence you built.', 'Code Black write-up'], ['RESEARCHERS', 'A question for the Hall, with the reading behind it.', 'Research question'], ['ARTISTS & DESIGNERS', 'A treatment of the insignia or a poster.', 'Artifact submission'], ['FILMMAKERS & MUSICIANS', 'Score a station. Cut a teaser. Send a track.', 'Sound or film'], ['FOUNDERS', 'A product you own, or a problem you want to own.', 'Enterprise exhibit'], ['PROFESSIONALS', 'Join a Guild circle in your discipline.', 'Guild circle'], ['WRITERS', 'An Archive entry with sources, or an essay.', 'Archive entry']];
const DISC = [['ENGINEERING', 'Code review, systems reading, design critique.'], ['MEDICINE', 'Case review, board preparation, research club.'], ['LAW', 'Brief writing, moot practice, reading groups.'], ['SCIENCE', 'Paper club, methods review, lab practice.'], ['ARCHITECTURE', 'Crits, drawing sets, site study.'], ['BUSINESS', 'Unit economics, pitch review, operations.'], ['THE ARTS', 'Crits, portfolios, performance.']];

const notice = body => `<div class="notice">${body.map(p => `<p>${esc(p)}</p>`).join('')}</div>`;
const calls = keys => `<ul class="p-cards">${(keys === 'all' ? Object.keys(CALLS) : keys).map(k => { const c = CALLS[k]; return `<li><span class="tag-forming">FORMING</span><h3>${esc(c.h)}</h3><p>${esc(c.p)}</p><a class="btn" href="${mail(c.h)}">write in →</a></li>`; }).join('')}</ul><p class="p-hint">Each starts when enough people write in. Nothing is listed as happening until it has.</p>`;

function open(id, at) {
  nextAnchor = at ?? (mode === 'focus' ? null : findAnchor(id));
  stopPlaying();
  if (id.startsWith('tx-')) return openTx(id.slice(3));
  const o = OBJECTS[id]; if (!o) return;
  blip(440);
  const v = o.view;
  if (v === 'go') return travel(o.to);
  if (v === 'notice') return setPanel(o.title, notice(o.body));
  if (v === 'mail') return setPanel(o.title, `${notice(o.body)}<p><a class="btn hot" href="${mail(o.subject)}">write in →</a></p>`);
  if (v === 'link') return setPanel(o.title, `${notice(o.body)}<p><a class="btn hot" href="${o.href}">${esc(o.cta)} →</a></p>`);
  if (v === 'list') return setPanel(o.title, `<ul class="p-cards">${o.items.map(([h, p, u]) => `<li><h3>${u ? `<a href="${u}">${esc(h)} ↗</a>` : esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ul>`);
  if (v === 'links') return setPanel(o.title, `<ul class="p-cards">${o.keys.map(k => { const r = RESOURCES[k]; return `<li><h3><a href="${r.u}" rel="noopener" target="_blank">${esc(r.t)} ↗</a></h3><p>${esc(r.d)}</p></li>`; }).join('')}</ul>`);
  if (v === 'calls') return setPanel(o.title, calls(o.keys));
  if (v === 'foundations') return setPanel(o.title, `<ol class="found">${TB.foundations.map(f => `<li><span>${f.n}</span><h3>${f.name}</h3><p>${esc(f.line)}</p><em>${f.words.map(esc).join(' · ')}</em></li>`).join('')}</ol>`);
  if (v === 'now') return setPanel(o.title, `<ol class="p-cards">${NOW.map(([h, p, to]) => `<li style="--c:${lineOf(to).color}"><h3>${h}</h3><p>${p}</p><button type="button" class="btn" data-ride="${to}">ride to ${esc(S[to].name)} →</button></li>`).join('')}</ol>`);
  if (v === 'venues') return setPanel(o.title, `<ul class="p-venues">${VENUES.map(x => `<li style="--c:${x.color}"><canvas data-vposter="${x.id}" width="160" height="200"></canvas><div><strong>${esc(x.name)}</strong><em>${esc(x.place)} · ${esc(S[x.at].name)}</em><p>${esc(x.question)}</p><button type="button" class="btn" data-ride="${x.id}">go →</button></div></li>`).join('')}</ul>`, p => $$('canvas[data-vposter]', p).forEach(c => SEQ.drawPoster(c.dataset.vposter, c.getContext('2d'), c.width, c.height)));
  if (v === 'theses') return setPanel(o.title, `<ol class="theses">${THESES.map(([h, p], i) => `<li><span>${String(i + 1).padStart(2, '0')}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>`);
  if (v === 'ladder') return setPanel(o.title, `<ol class="theses">${METHOD.map(([h, p], i) => `<li><span>${String(i + 1).padStart(2, '0')}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`);
  if (v === 'days') return setPanel(o.title, `<div class="days">${['FOUNDATIONS', 'PROGRAMS', 'SYSTEMS', 'BUILD', 'DEFEND'].map((w, k) => `<div><h3>${String(k + 1).padStart(2, '0')} ${w}</h3><ol>${DAYS.slice(k * 6, k * 6 + 6).map((d, i) => `<li><span>${String(k * 6 + i + 1).padStart(2, '0')}</span>${esc(d)}</li>`).join('')}</ol></div>`).join('')}</div><p><a class="btn hot" href="${mail('Academy residency')}">apply for cohort 01 →</a></p>`);
  if (v === 'signal') return openSignal(o.title);
  if (v === 'code') return setPanel(o.title, `<pre class="code">${esc(o.src)}</pre><p class="p-hint">${esc(o.note)}</p>`);
  if (v === 'cards') return openCards(o.title, o.slugs ?? ARCHIVE.map(a => a.slug), 0);
  if (v === 'essays') return setPanel(o.title, `<ul class="p-cards">${ESSAYS.map(([h, p, slug]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p><button type="button" class="btn" data-card="${slug}">from the Archive →</button></li>`).join('')}</ul>`);
  if (v === 'disciplines') return setPanel(o.title, `<ul class="p-cards">${DISC.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p><a class="btn" href="${mail(`Guild circle · ${h}`)}">join a circle →</a></li>`).join('')}</ul>`);
  if (v === 'paths') return setPanel(o.title, `<ul class="p-cards">${PATHS.map(([h, p, s]) => `<li><h3>${h}</h3><p>${p}</p><a class="btn" href="${mail(s)}">send it →</a></li>`).join('')}</ul><p class="p-hint">One inbox, read by a person. Nothing goes up without your permission and your name.</p>`);
  if (v === 'question') return openQuestion();
  if (v === 'sequence') return openSequence();
  if (v === 'vm') return openVM(o.title);
  if (v === 'txlist') return setPanel(o.title, `<p class="notice-lite">Six messages on six platforms, six encodings. The last letter of each spells a word. Open the terminal and type <code>unlock</code> and the word.</p><ol class="p-list">${TRANSMISSIONS.map(t => `<li><button type="button" data-ride="${t.at}">${t.n} · ${esc(S[t.at].name)} · ${t.scheme.toUpperCase()} · ${readPass().decoded.includes(t.n) ? 'DECODED' : 'SEALED'}</button></li>`).join('')}</ol>`);
  if (v === 'terminal') return openTerminal();
  if (v === 'radio') return openRadio(o.title);
  if (v === 'game') return openGame(o.title);
  if (v === 'circuit' || v === 'treatments' || v === 'posters' || v === 'generator' || v === 'wallpapers') return openArt(v, o.title);
}

function openSignal(title) {
  const kinds = [...new Set(SIGNAL.map(s => s.kind))];
  setPanel(title, `<div class="chips" role="group" aria-label="Filter"><button type="button" aria-pressed="true" data-kind="">ALL</button>${kinds.map(k => `<button type="button" aria-pressed="false" data-kind="${k}">${k}</button>`).join('')}</div><ol class="sig">${SIGNAL.map(s => `<li data-kind="${s.kind}"><time>${s.date.slice(5).replace('-', '.')}</time><span class="k">${s.kind}</span><a href="${s.href}"${s.href.startsWith('/3blak/') ? ` data-inworld="${s.href}"` : ''}><strong>${esc(s.title)}</strong><span>${esc(s.body)}</span></a></li>`).join('')}</ol><p class="p-sub">OPEN CALLS</p>${calls('all')}`, p => {
    $$('[data-kind]', p).forEach(b => b.tagName === 'BUTTON' && b.addEventListener('click', () => { $$('button[data-kind]', p).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $$('li[data-kind]', p).forEach(li => { li.hidden = !!b.dataset.kind && li.dataset.kind !== b.dataset.kind; }); }));
  });
}
function openCards(title, slugs, i) {
  const a = A[slugs[i]]; if (!a) return;
  setPanel(title, `<article class="card"><p class="c-meta"><span>${a.tag}</span>${esc(a.era)}</p><h3>${esc(a.title)}</h3><p>${esc(a.body)}</p><p class="c-see">see: ${a.refs.map(r => A[r] ? `<button type="button" data-card="${r}">${esc(A[r].title)}</button>` : `<button type="button" data-ride="${r}">${esc(S[r]?.name ?? r)}</button>`).join(' ')}</p></article><p class="pager"><button type="button" data-pg="-1">← prev</button><span>${i + 1} / ${slugs.length}</span><button type="button" data-pg="1">next →</button></p>`, p => {
    $$('[data-pg]', p).forEach(b => b.addEventListener('click', () => openCards(title, slugs, (i + +b.dataset.pg + slugs.length) % slugs.length)));
  });
}
function openQuestion() {
  const v = V[here]; if (!v) return;
  setPanel('THE QUESTION', `<p class="q-place">${esc(v.place.toUpperCase())} · ${esc(S[v.at].name)}</p><p class="q-name" style="--c:${v.color}">${esc(v.name)}</p><p class="q-atmos">${esc(v.atmosphere)}</p><p class="q-themes">${v.themes.map(esc).join(' · ')}</p><p class="q-q">${esc(v.question)}</p><p class="q-status">${esc(v.status)}</p><p><a class="btn hot" href="${mail(`Tell me when ${v.name} arrives`)}">tell me when it arrives →</a></p>`);
}
function openSequence() {
  const v = V[here]; if (!v) return;
  setPanel(`${v.name} · NOW PLAYING`, `<canvas class="seq" data-seq width="960" height="540"></canvas><p class="row"><button type="button" class="btn" data-replay>from the top</button><button type="button" class="btn" data-scape>sound: off</button><button type="button" class="btn" data-dl="phone">poster · phone</button><button type="button" class="btn" data-dl="desk">poster · desktop</button></p>`, p => {
    const c = $('canvas[data-seq]', p), x = c.getContext('2d'); let s0 = performance.now(), live = true;
    const loop = now => { if (!live || !c.isConnected) return; requestAnimationFrame(loop); SEQ.drawIntro(v.id, x, c.width, c.height, reduce ? SEQ.INTRO - 2 : (now - s0) / 1000); };
    requestAnimationFrame(loop); canvases.push({ stop: () => { live = false; } });
    $('[data-replay]', p).addEventListener('click', () => { s0 = performance.now(); });
    $('[data-scape]', p).addEventListener('click', e => play(e.target, (m, a) => m.soundscape(a, v.sound), 'sound: on'));
    $$('[data-dl]', p).forEach(b => b.addEventListener('click', () => download((ctx, W, H) => SEQ.drawPoster(v.id, ctx, W, H), b.dataset.dl, `triple-black-${v.id}`)));
  });
}
function download(draw, size, name) {
  const [w, h] = size === 'phone' ? [1290, 2796] : [2560, 1440];
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${name}-${size}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); mark('downloads'); haptic(15); }, 'image/png');
}
function openVM(title) {
  const prog = [['PUSH', 6], ['PUSH', 7], ['MUL'], ['PUSH', 3], ['SUB'], ['DUP'], ['PRINT'], ['HALT']];
  setPanel(title, `<p class="notice-lite">A whole computer: a stack, a counter, eight instructions. Step through it.</p><div class="vm"><pre data-src></pre><pre data-state aria-live="polite"></pre></div><p class="row"><button type="button" class="btn" data-step>step</button><button type="button" class="btn" data-run>run</button><button type="button" class="btn" data-reset>reset</button></p><p class="p-hint">6 × 7 − 3 = 39.</p>`, p => {
    let pc = 0, st = [], out = [], halted = false;
    const r = () => { $('[data-src]', p).textContent = prog.map((x, i) => `${i === pc && !halted ? '▶' : ' '} ${String(i).padStart(2, '0')} ${x.join(' ')}`).join('\n'); $('[data-state]', p).textContent = `pc     ${pc}\nstack  [${st.join(', ')}]\noutput ${out.join(' ') || '—'}${halted ? '\nHALTED' : ''}`; };
    const step = () => { if (halted) return; const [op, a] = prog[pc++]; if (op === 'PUSH') st.push(a); else if (op === 'MUL') st.push(st.pop() * st.pop()); else if (op === 'SUB') { const b = st.pop(), x = st.pop(); st.push(x - b); } else if (op === 'DUP') st.push(st.at(-1)); else if (op === 'PRINT') out.push(st.pop()); else { halted = true; pc--; } blip(300 + pc * 60); r(); };
    $('[data-step]', p).addEventListener('click', step);
    $('[data-run]', p).addEventListener('click', () => { const go = () => { if (!halted && p.isConnected) { step(); setTimeout(go, reduce ? 0 : 300); } }; go(); });
    $('[data-reset]', p).addEventListener('click', () => { pc = 0; st = []; out = []; halted = false; r(); });
    r();
  });
}
function openTx(n) {
  const t = TRANSMISSIONS.find(x => x.n === n); if (!t) return;
  const cipher = encode(t.scheme, t.text), done = readPass().decoded.includes(n);
  setPanel(`TRANSMISSION ${n}`, `<p class="p-sub">ENCODING: ${t.scheme.toUpperCase()}</p><pre class="tx">${esc(cipher)}</pre><pre class="tx plain" data-plain>${done ? esc(t.text) : ''}</pre><p class="row"><button type="button" class="btn hot" data-decode>${done ? 'decoded' : 'decode'}</button><span class="keys">KEYS ${TRANSMISSIONS.map(x => readPass().decoded.includes(x.n) ? x.text.slice(-1) : '·').join('')}</span></p>`, p => {
    $('[data-decode]', p).addEventListener('click', () => {
      const steps = decode(t.scheme, cipher), out = $('[data-plain]', p); let k = 0;
      const tick = () => { out.textContent = steps[k]; blip(440 + (k % 8) * 55); if (++k < steps.length && !reduce) setTimeout(tick, 900 / steps.length); else { out.textContent = steps.at(-1); mark('decoded', n); haptic([20, 40, 20]); $('.keys', p).textContent = `KEYS ${TRANSMISSIONS.map(x => readPass().decoded.includes(x.n) ? x.text.slice(-1) : '·').join('')}`; if (readPass().decoded.length >= TRANSMISSIONS.length) $('.keys', p).textContent += '  · six keys, one word. open the terminal: unlock ______'; } };
      tick();
    });
  });
}
function openTerminal() {
  setPanel('TERMINAL', `<div class="term"><div class="t-log" role="log" aria-live="polite"><div class="dim">3BLAK TERMINAL · type help</div></div><form autocomplete="off"><label for="t-in">3blak:${here}$</label><input id="t-in" type="text" autocapitalize="off" spellcheck="false" enterkeyhint="go"></form></div>`, p => {
    const log = $('.t-log', p), input = $('input', p);
    const print = (s, cls = '') => { const d = document.createElement('div'); d.className = cls; d.textContent = s; log.append(d); log.scrollTop = log.scrollHeight; };
    const cmds = {
      help: () => print('ls · map · ride <stop> · cat <entry> · decode <01-06> · pass · unlock <word> · sound on|off · surface · clear'),
      ls: () => [...STATIONS, ...VENUES].forEach(s => print(`${s.id.padEnd(12)} ${s.name}`)),
      map: () => LINES.forEach(l => print(`L${l.n} ${l.stops.join(' ─ ')}`)),
      ride: ([id]) => S[id] || V[id] ? travel(id) : print('no such stop. try ls', 'err'),
      cat: ([s]) => { const a = A[s]; if (!a) return print(`entries: ${ARCHIVE.map(x => x.slug).join(' ')}`, 'err'); print(`${a.title.toUpperCase()} · ${a.era}`); print(a.body); },
      decode: ([n]) => openTx((n || '').padStart(2, '0')),
      pass: () => { const q = readPass(); print(`visited ${q.visited.length} · decoded ${q.decoded.length}/6 · met ${q.met.length}`); },
      unlock: ([w]) => { if ((w || '').toLowerCase() === SUBLEVEL_KEY) { print('ACCESS GRANTED. DESCENDING.', 'ok'); leavePage(`/3blak/x/${SUBLEVEL_KEY}.html`, { name: 'THE SUBLEVEL', color: '#ffb000', sound }); } else print('the door does not move.', 'err'); },
      sound: ([v]) => { setSound(v === 'on'); print(`sound ${prefs.sound ? 'on' : 'off'}`); },
      surface: () => { location.href = '/index.html'; }, exit: () => { location.href = '/index.html'; },
      clear: () => log.replaceChildren(), whoami: () => print('a visitor. the pass remembers you on this device only.')
    };
    $('form', p).addEventListener('submit', e => { e.preventDefault(); const line = input.value.trim().slice(0, 200); input.value = ''; if (!line) return; print(`$ ${line}`, 'echo'); const [c, ...a] = line.split(/\s+/); (cmds[c.toLowerCase()] ?? (() => print(`${c}: not found. type help`, 'err')))(a); });
    input.focus();
  });
}
function openRadio(title) {
  setPanel(title, `<p class="notice-lite">Drums, bass and chords made live in your browser. Never the same twice. Nothing streams from anywhere.</p><canvas class="scope" data-scope width="600" height="160"></canvas><p class="row"><button type="button" class="btn hot" data-air>tune in</button><span data-now>off air</span></p>`, p => {
    $('[data-air]', p).addEventListener('click', async e => {
      const node = await play(e.target, (m, a) => m.broadcast(a), 'off air');
      $('[data-now]', p).textContent = node ? 'ON AIR · SIGNAL 01' : 'off air';
      if (!node) return;
      const c = $('[data-scope]', p), x = c.getContext('2d'), buf = new Uint8Array(node.analyser.fftSize);
      const draw = () => { if (playing?.node !== node || !c.isConnected) return; requestAnimationFrame(draw); node.analyser.getByteTimeDomainData(buf); x.fillStyle = 'rgba(8,6,4,0.4)'; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = '#ffb000'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i < buf.length; i++) { const px = i / buf.length * c.width, py = buf[i] / 255 * c.height; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); };
      draw();
    });
  });
}
function openGame(title) {
  setPanel(title, `<div class="tb-game"><canvas data-game></canvas><p class="game-hud"><span>SCORE <b data-score>0</b></span><span>BEST <b data-best>0</b></span><button type="button" class="btn" data-start>start</button></p></div><p class="p-hint">Arrow keys or swipe on the board. Eat the packets. Don’t hit the walls or yourself.</p>`, async p => {
    const m = await import('./game.mjs'); m.lineRunner($('.tb-game', p), { color: '#ffb000', onScore: () => blip(660) });
  });
}
async function openArt(kind, title) {
  const art = await import('./art.mjs');
  if (kind === 'circuit') return setPanel(title, `<canvas class="art" data-art width="600" height="600"></canvas><p class="p-hint">Tap the board. A pulse runs the trace into the profile.</p>`, p => {
    const c = $('[data-art]', p), x = c.getContext('2d'); let live = true, pulses = [];
    const loop = now => { if (!live || !c.isConnected) return; requestAnimationFrame(loop); art.treatment(x, c.width, c.height, 'circuit', now / 1000, { color: '#ffb000' }); pulses = pulses.filter(q => now - q.t < 900); for (const q of pulses) { const k = (now - q.t) / 900; x.fillStyle = '#fff2d0'; x.beginPath(); x.arc(q.x + (c.width * 0.45 - q.x) * k, q.y + (c.height * 0.4 - q.y) * k, 6, 0, 7); x.fill(); } };
    requestAnimationFrame(loop); canvases.push({ stop: () => { live = false; } });
    c.addEventListener('pointerdown', e => { const r = c.getBoundingClientRect(); pulses.push({ x: (e.clientX - r.left) * c.width / r.width, y: (e.clientY - r.top) * c.height / r.height, t: performance.now() }); blip(400); });
  });
  if (kind === 'wallpapers') return setPanel(title, `<p class="notice-lite">Lock screen at 1290 × 2796. Desktop at 2560 × 1440.</p><p class="row"><button type="button" class="btn" data-w="lockscreen:phone">lock screen · phone</button><button type="button" class="btn" data-w="signal:desk">signal · desktop</button><button type="button" class="btn" data-w="emboss:phone">black on black · phone</button></p>`, p => $$('[data-w]', p).forEach(b => b.addEventListener('click', () => { const [m, s] = b.dataset.w.split(':'); download((x, W, H) => art.treatment(x, W, H, m, 0, { color: '#ffb000' }), s, `triple-black-${m}`); })));
  if (kind === 'generator') return setPanel(title, `<canvas class="art wide" data-art width="800" height="450"></canvas><p class="row"><button type="button" class="btn hot" data-next>generate</button><button type="button" class="btn" data-dl="phone">phone</button><button type="button" class="btn" data-dl="desk">desktop</button><span class="seed"></span></p>`, p => {
    const c = $('[data-art]', p), x = c.getContext('2d'); let seed = 1 + Math.floor(Math.random() * 9999);
    const draw = () => { art.compose(x, c.width, c.height, seed); $('.seed', p).textContent = `composition ${String(seed).padStart(4, '0')}`; };
    draw(); $('[data-next]', p).addEventListener('click', () => { seed = 1 + Math.floor(Math.random() * 9999); draw(); blip(880); });
    $$('[data-dl]', p).forEach(b => b.addEventListener('click', () => download((xx, W, H) => art.compose(xx, W, H, seed), b.dataset.dl, `triple-black-composition-${seed}`)));
  });
  const list = kind === 'treatments' ? TREATMENTS.map(([id, n]) => ({ id, n })) : POSTERS.map(q => ({ id: q.n, n: q.title, spec: q }));
  const drawOne = (x, W, H, it, t) => kind === 'treatments' ? art.treatment(x, W, H, it.id, t, { color: '#ffb000' }) : art.poster(x, W, H, it.spec, 1);
  let i = 0;
  const render = () => setPanel(title, `<canvas class="art${kind === 'posters' ? ' wide' : ''}" data-art width="${kind === 'posters' ? 800 : 480}" height="${kind === 'posters' ? 450 : 600}"></canvas><p class="pager"><button type="button" data-pg="-1">← prev</button><span>${String(i + 1).padStart(2, '0')} ${esc(list[i].n)}</span><button type="button" data-pg="1">next →</button></p><p class="row"><button type="button" class="btn" data-dl="phone">phone</button><button type="button" class="btn" data-dl="desk">desktop</button>${kind === 'treatments' ? '<a class="btn" href="/3blak/insignia.svg" download>vector (SVG)</a>' : ''}</p>`, p => {
    const c = $('[data-art]', p), x = c.getContext('2d'); let live = true;
    const loop = now => { if (!live || !c.isConnected) return; drawOne(x, c.width, c.height, list[i], now / 1000); if (kind === 'treatments' && !reduce) requestAnimationFrame(loop); };
    requestAnimationFrame(loop); canvases.push({ stop: () => { live = false; } });
    $$('[data-pg]', p).forEach(b => b.addEventListener('click', () => { i = (i + +b.dataset.pg + list.length) % list.length; render(); }));
    $$('[data-dl]', p).forEach(b => b.addEventListener('click', () => download((xx, W, H) => drawOne(xx, W, H, list[i], 0), b.dataset.dl, `triple-black-${kind}-${list[i].id}`)));
  });
  render();
}

// ── moving between places: you walk through doors and ride the train ───────────
let busy = false;
const doorOf = id => findVenueDoor(id);
function findVenueDoor(id) {
  for (const b of world.boxes) {
    if (b.act?.type === 'enter' && b.act.venue === id) return anchorAt(b);
    const sp = b.spots?.find(q => q.act?.type === 'enter' && q.act.venue === id);
    if (sp) return anchorAt(b, sp.u, sp.v);
  }
  return null;
}
// Walk up to a door and through it.
async function throughDoor(A) {
  if (!A) return fadeTo(true);
  const f = framing({ ...A, h: 1.4, w: 1.4 });
  await glide({ ...f, y: 1.62, pitch: 0 }, 650);
  const p = glide({ x: A.c[0] - A.n[0] * 0.3, z: A.c[2] - A.n[1] * 0.3, y: 1.62 }, 700);
  await wait(380); await fadeTo(true, 320); await p;
}
async function goVenue(id, A) {
  if (busy) return;
  if (V[id].at !== station) return travel(id);
  busy = true; closeBoard(true); closeDialog(); mode = 'cut';
  if (V[here]) { await fadeTo(true); await loadPlace(V[here].at); }
  await throughDoor(A ?? doorOf(id));
  history.pushState({ place: id }, '', hrefOf(id));
  await loadPlace(id, { from: 'door' });
  chime(3);
  await fadeTo(false, 450);
  mode = 'walk'; busy = false;
}
async function leaveVenue() {
  if (busy || !V[here]) return; busy = true; closeBoard(true); closeDialog(); mode = 'cut';
  const from = here, exit = world.boxes.find(b => b.act?.type === 'leave');
  await throughDoor(exit ? anchorAt(exit) : null);
  history.pushState({ place: V[from].at }, '', hrefOf(V[from].at));
  await loadPlace(V[from].at, { from: 'venue', venue: from });
  const A = doorOf(from);
  if (A) { const f = framing({ ...A, h: 1.4, w: 1.4 }); Object.assign(E.cam, { x: Math.max(world.bounds.x0, Math.min(world.bounds.x1, f.x)), z: f.z, yaw: f.yaw + Math.PI * 0.5, pitch: 0 }); }
  await fadeTo(false, 450);
  mode = 'walk'; busy = false;
}
// Places built in 3D. A trip anywhere else rides the tunnel to that place's own page.
const WALK = ['central', 'renaissance', 'studio', 'audrey', 'lucid', 'wilted'];
// The train: it pulls in, you step aboard, the tunnel runs past the windows, and you step off.
async function travel(to) {
  if (busy || !to || to === here) return;
  if (V[to] && V[to].at === station && !V[here]) return goVenue(to);
  const dest = V[to] ? V[to].at : to;
  busy = true; closeBoard(true); closeDialog(); mode = 'cut'; prompt.hidden = true; hint.classList.add('gone');
  if (V[here]) { await throughDoor(null); await loadPlace(station, { from: 'venue', venue: here }); await fadeTo(false, 300); }
  if (dest !== station) {
    world.callTrain?.(); rumble(6);
    const c = E.cam, door = world.doorAt?.(c.z) ?? { x: 2.0, z: c.z };
    await glide({ x: door.x - 0.55, z: door.z, yaw: Math.PI / 2, pitch: 0 }, 1800);
    for (let i = 0; i < 60 && !world.trainHere && !reduce; i++) await wait(100);
    await wait(500);
    const step = glide({ x: door.x + 0.2 }, 600); await wait(250); await fadeTo(true, 300); await step;
    await loadPlace('car', { to: dest });
    await fadeTo(false, 300);
    await wait(reduce ? 400 : 5200);
    await fadeTo(true, 380);
    // a stop that isn't built in 3D: step off onto its own page
    if (!WALK.includes(to) || !WALK.includes(dest)) { remember({ name: nameOf(to), color: V[to]?.color ?? lineOf(dest).color }); location.href = hrefOf(to); return; }
    history.pushState({ place: dest }, '', hrefOf(dest));
    await loadPlace(dest, { arrive: 'train' });
    chime(+lineOf(dest).n);
    await fadeTo(false, 380);
    const s = world.spawnFinal ?? world.spawn;
    await glide({ x: s.x, z: s.z }, 900); await glide({ yaw: s.yaw, pitch: s.pitch }, 700);
    world.leaveTrain?.();
  }
  mode = 'walk'; busy = false;
  if (V[to]) goVenue(to);
}
addEventListener('popstate', e => { const to = e.state?.place ?? document.body.dataset.home; if (!to || to === here) return; if (!WALK.includes(to)) { location.href = hrefOf(to); return; } busy = false; mode = 'walk'; loadPlace(to); });

// ── clicks on boards and dialogue ──────────────────────────────────────────────
document.addEventListener('click', e => {
  const b = e.target.closest('[data-show],[data-open],[data-talk],[data-ride],[data-act],[data-card],[data-inworld],[data-close]');
  if (!b || e.metaKey || e.ctrlKey) return;
  if (b.dataset.close != null) return closeBoard();
  if (b.dataset.show) return show(b.dataset.show);
  if (b.dataset.open) return open(b.dataset.open);
  if (b.dataset.talk) return talkTo(b.dataset.talk);
  if (b.dataset.ride) return travel(b.dataset.ride);
  if (b.dataset.act === 'leave') return leaveVenue();
  if (b.dataset.card) return openCards('THE ARCHIVE', ARCHIVE.map(a => a.slug), ARCHIVE.findIndex(a => a.slug === b.dataset.card));
  if (b.dataset.inworld) { e.preventDefault(); const [path, hash] = b.dataset.inworld.split('#'); const id = path === '/3blak/' ? 'central' : path.replace('/3blak/', '').replace('.html', ''); if (id !== here) travel(id).then(() => hash && OBJECTS[hash] && open(hash)); else if (hash && OBJECTS[hash]) open(hash); }
});

function setSound(on) { prefs.sound = on; savePrefs(); const b = $('#tb-sound'); if (b) { b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'sound on' : 'sound off'; } if (on) { ac().resume?.(); chime(1); } else stopPlaying(); }
$('#tb-sound')?.addEventListener('click', () => setSound(!prefs.sound));
setSound(prefs.sound);
$('#tb-text')?.addEventListener('click', () => { const on = document.documentElement.classList.toggle('text-mode'); $('#tb-text').setAttribute('aria-pressed', String(on)); if (!on) E.resize(); });

// the clock and the platform announcements
const clock = $('[data-clock]'), pa = $('[data-pa]');
setInterval(() => { if (clock) clock.textContent = `TBT ${new Date().toTimeString().slice(0, 8)}`; }, 1000);
if (pa) { let k = Math.floor(Math.random() * ANNOUNCEMENTS.length); const say = () => { const s = ANNOUNCEMENTS[k++ % ANNOUNCEMENTS.length]; if (reduce) { pa.textContent = s; return; } let i = 0; const t = () => { pa.textContent = s.slice(0, ++i); if (i < s.length) setTimeout(t, 26); }; t(); }; say(); setInterval(say, 10000); }

// ── start ──────────────────────────────────────────────────────────────────────
history.replaceState({ place: here }, '', location.href);
document.body.dataset.home = here;
const r = riding();
if (r) { fade.style.transitionDuration = '0ms'; fade.classList.add('on'); }
(async () => {
  // Coming down from the surface: the tunnel brought you here, the car brings you in.
  if (r && !r.car && !reduce) { mode = 'cut'; await loadPlace('car', { to: here }); transitCv.classList.remove('on', 'clear'); document.documentElement.classList.remove('tb-arriving', 'tb-leaving'); root.classList.add('ready'); requestAnimationFrame(frame); await wait(2600); await fadeTo(true, 380); }
  await loadPlace(here, r ? { arrive: 'train' } : {});
  transitCv.classList.remove('on', 'clear');
  document.documentElement.classList.remove('tb-arriving', 'tb-leaving');
  if (!root.classList.contains('ready')) { root.classList.add('ready'); requestAnimationFrame(frame); }
  if (r) { await fadeTo(false, 380); const s = world.spawnFinal ?? world.spawn; await glide({ x: s.x, z: s.z }, 900); await glide({ yaw: s.yaw, pitch: s.pitch }, 700); world.leaveTrain?.(); }
  mode = 'walk';
})();
console.log('%c TRIPLE BLACK ', 'background:#ffb000;color:#050505;font-weight:bold', 'Reading the source. Good. Press ` for the terminal.');
if (/[?&]debug\b/.test(location.search)) window.TB = { E, travel, open, talkTo, act, get world() { return world; }, get mode() { return mode; } };
