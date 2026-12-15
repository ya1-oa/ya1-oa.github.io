// The journey: one page, one field, one terminal.
//
//  * The contour field fills the viewport and re-forms as you scroll (scroll position
//    drives the field's time and level count) and as the pointer moves (a well follows it).
//  * Every stop on the page is a path in the virtual filesystem. Scrolling changes the
//    terminal's working directory; `cd`, `cat`, `next` and `prev` move the page.
//  * Output is written with textContent only. Nothing typed is parsed as HTML or evaluated.

import * as M from '../data/manifest.mjs';
import { renderFrame } from './art/field.mjs';
import { createCommands } from './kernel/commands.mjs';
import { buildTree, HOME, LAUNCHERS } from './kernel/tree.mjs';
import { createShell } from './kernel/shell.mjs';

const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SAFE_HREF = /^(https?:\/\/|mailto:|[\w./#-]+$)/;
const stops = [...document.querySelectorAll('.stop[id], .exhibit[id]')];
if (!reduce) document.documentElement.classList.add('js-motion');

// ── field ────────────────────────────────────────────────────────────────────
const field = document.querySelector('.field');
const [layerA, layerB] = field ? field.querySelectorAll('.field-l') : [];
const view = { cols: 160, rows: 52, cw: 7.2, ch: 14.4 };
const pointer = { x: 0, y: 0, amp: 0, target: 0 };
let clock = 0, lastFrame = 0, dirty = true;

function measure() {
  const probe = document.createElement('span');
  probe.textContent = 'M'.repeat(40);
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
  layerA.append(probe);
  const r = probe.getBoundingClientRect();
  probe.remove();
  view.cw = r.width / 40 || 7.2;
  view.ch = r.height || 14.4;
  view.cols = Math.min(320, Math.ceil(innerWidth / view.cw) + 1);
  view.rows = Math.min(110, Math.ceil(innerHeight / view.ch) + 1);
  dirty = true;
}

function progress() {
  const max = document.documentElement.scrollHeight - innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
}

function draw() {
  const p = reduce ? 0 : progress();
  const t = 40 + p * 70 + clock;
  const levels = 5 + 2 * Math.sin(p * Math.PI * 5);
  const aspect = (view.cols * 0.6) / view.rows;
  const extra = pointer.amp > 0.01 ? [{ x: pointer.x * aspect, y: pointer.y, amp: 0.6 * pointer.amp, sigma: 0.16 }] : [];
  const f = renderFrame(view.cols, view.rows, t, { levels, extraWells: extra });
  layerA.textContent = f.lines;
  layerB.textContent = f.index;
  dirty = false;
}

function tick(now) {
  requestAnimationFrame(tick);
  if (document.hidden || now - lastFrame < 90) return;   // ~11 fps is plenty for text
  const dt = lastFrame ? Math.min(0.2, (now - lastFrame) / 1000) : 0;
  lastFrame = now;
  clock += dt * 0.25;
  pointer.amp += (pointer.target - pointer.amp) * 0.2;
  draw();
}

// Prefer the 3D terrain; keep the text field when WebGL2 is unavailable.
let terrain = null;
let replay = null;
if (field && document.body.dataset.scene === 'psx') {
  const canvas = document.createElement('canvas');
  canvas.className = 'terrain psx';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const secs = [...document.querySelectorAll('[data-chapter]')];
  const hud = document.getElementById('hud');
  // Continuous position from scroll, measured between section centres: a stop's index is
  // reached exactly when its panel sits in the middle of the screen.
  // On phones, where a stop counts from is its top meeting the window's lower edge.
  const replayT = () => {
    const phone = matchMedia('(max-width: 640px)').matches;
    const mid = phone ? canvas.getBoundingClientRect().bottom + 24 : innerHeight * 0.5;
    const centres = secs.map(el => { const r = el.getBoundingClientRect(); return phone ? r.top + (el.id === 'syn-top' ? r.height / 2 : 0) : r.top + r.height / 2; });
    if (!centres.length || mid <= centres[0]) return 0;
    for (let i = 0; i < centres.length - 1; i++) {
      if (mid <= centres[i + 1]) return i + (mid - centres[i]) / Math.max(1, centres[i + 1] - centres[i]);
    }
    return centres.length - 1;
  };
  try {
    const [{ mountRun, STOPS: RS }, { RUN, SYNTARA, SKILL_SOURCES, PROVIDERS }, { STARS, CONSTELLATIONS }] = await Promise.all([import('./art/runscene.mjs'), import('../data/syntara.mjs'), import('../data/stars.mjs')]);
    let lastHud = '';
    const setHud = (tot, t) => {
      if (!hud) return;
      const i = Math.max(0, Math.min(RS.length - 1, Math.round(t)));
      const txt = `run ${RUN.id} ▸ ${RS[i]}   calls ${tot.modelCalls}/6   tools ${tot.toolCalls}/4   checks ${tot.checks}/12${tot.done ? '   ✓ completed' : ''}   [test model]`;
      if (txt !== lastHud) { hud.textContent = txt; lastHud = txt; }
    };
    replay = mountRun(canvas, { t: replayT, labels: document.getElementById('psx-labels'), hud: setHud, reducedMotion: reduce, stars: STARS, constellations: CONSTELLATIONS, run: RUN, chapters: SYNTARA.chapters, sources: SKILL_SOURCES, providers: PROVIDERS });
  } catch (err) { console.warn('[meridian] replay failed', err); }
  if (replay) { field.hidden = true; document.body.classList.add('has-terrain', 'has-psx'); }
  else canvas.remove();
}
if (field && !replay && document.body.dataset.scene !== 'psx') {
  const canvas = document.createElement('canvas');
  canvas.className = 'terrain';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  try {
    const { mountTerrain } = await import('./art/terrain.mjs');
    const seed = Number(document.body.dataset.theme || 0);
    const { THEMES } = await import('./art/terrain.mjs');
    const themes = seed ? [...THEMES.slice(seed), ...THEMES.slice(0, seed)] : THEMES;
    terrain = mountTerrain(canvas, { progress, reducedMotion: reduce, themes });
  } catch (err) { console.warn('[meridian] terrain failed', err); }
  if (terrain) { field.hidden = true; document.body.classList.add('has-terrain'); }
  else canvas.remove();
}

if (field && !terrain && !replay) {
  measure();
  draw();
  addEventListener('resize', () => { measure(); if (reduce) draw(); });
  if (!reduce) {
    requestAnimationFrame(tick);
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = (e.clientY / innerHeight) * 2 - 1;
      pointer.target = 1;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { pointer.target = 0; });
  }
}

// ── terminal ─────────────────────────────────────────────────────────────────
const dock = $('dock');
const out = $('dock-out');
const form = $('dock-form');
const input = $('cmd');
const ps1 = $('ps1');
const toggle = $('dock-toggle');
const commands = createCommands(M);
const shell = createShell({ root: buildTree(M, commands.map(c => c.name)), home: HOME, commands });
let cursor = 0, draft = '';

function segment(seg) {
  let el;
  if (seg.href && SAFE_HREF.test(seg.href)) {
    el = document.createElement('a');
    el.href = seg.href;
    if (/^https?:/.test(seg.href)) el.rel = 'noopener';
  } else if (seg.cmd) {
    el = document.createElement('button');
    el.type = 'button';
    el.className = 'cmd';
    el.dataset.cmd = seg.cmd;
  } else el = document.createElement('span');
  if (seg.tone) el.classList.add(`t-${seg.tone}`);
  el.textContent = seg.text;
  return el;
}

function line(segments, cls) {
  const div = document.createElement('div');
  div.className = cls ? `k-line ${cls}` : 'k-line';
  if (!segments.length || (segments.length === 1 && segments[0].text === '')) div.append(' ');
  else div.append(...segments.map(segment));
  out.append(div);
  while (out.childElementCount > 800) out.firstElementChild.remove();
}

function showOutput(on) {
  out.hidden = !on;
  toggle.setAttribute('aria-expanded', String(on));
  if (on) out.scrollTop = out.scrollHeight;
}

function syncPrompt() {
  ps1.textContent = shell.prompt();
}

function columns() {
  const probe = document.createElement('span');
  probe.textContent = 'M'.repeat(20);
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
  out.append(probe);
  const cw = probe.getBoundingClientRect().width / 20;
  probe.remove();
  if (cw > 0) shell.state.columns = Math.floor((out.clientWidth || innerWidth) / cw) - 6;
}

function goTo(id, page) {
  const el = document.getElementById(id);
  if (!el) { if (/^[\w-]+$/.test(id)) location.href = `/${page || 'index.html'}#${id}`; return; }
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', `#${id}`);
}

function currentIndex() {
  const mid = innerHeight * 0.45;
  let best = 0;
  stops.forEach((s, i) => { if (s.getBoundingClientRect().top <= mid) best = i; });
  return best;
}

function run(cmdLine) {
  columns();
  line([{ text: shell.prompt() + ' ', tone: 'prompt' }, { text: cmdLine }], 'k-echo');
  const { lines, effects } = shell.exec(cmdLine);
  lines.forEach(l => line(l));
  if (lines.length && out.hidden) showOutput(true);
  cursor = shell.state.history.length;
  draft = '';
  for (const e of effects) {
    if (e.type === 'clear') out.replaceChildren();
    else if (e.type === 'goto') goTo(e.anchor, e.page);
    else if (e.type === 'step') {
      const next = stops[Math.max(0, Math.min(stops.length - 1, currentIndex() + e.by))];
      goTo(next.id);
    } else if (e.type === 'launch') openStage(e.target);
    else if (e.type === 'navigate' && SAFE_HREF.test(e.href)) location.href = e.href;
    else if (e.type === 'descend') descend();
    else if (e.type === 'close') { showOutput(false); input.blur(); }
  }
  syncPrompt();
  out.scrollTop = out.scrollHeight;
}

if (dock) {
  dock.hidden = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value;
    input.value = '';
    if (v.trim()) run(v);
  });

  input.addEventListener('keydown', e => {
    const h = shell.state.history;
    if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && h.length) {
      e.preventDefault();
      if (cursor === h.length) draft = input.value;
      cursor = Math.max(0, Math.min(h.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = cursor === h.length ? draft : h[cursor];
    } else if (e.key === 'Tab' && input.value.trim() && !e.shiftKey) {
      e.preventDefault();
      const { line: completed, options } = shell.complete(input.value);
      input.value = completed;
      if (options.length) { showOutput(true); line([{ text: options.slice(0, 40).join('  '), tone: 'dim' }]); out.scrollTop = out.scrollHeight; }
    } else if (e.key === 'Escape') {
      if (input.value) input.value = '';
      else { showOutput(false); input.blur(); }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      out.replaceChildren();
    }
  });

  toggle.addEventListener('click', () => showOutput(out.hidden));

  // Any element with data-cmd runs that command: path labels, lab entries, dock arrows.
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cmd]');
    if (!b) return;
    e.preventDefault();
    run(b.dataset.cmd);
  });

  // `/` focuses the terminal from anywhere.
  addEventListener('keydown', e => {
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) {
      e.preventDefault();
      input.focus();
    }
  });
}

// ── scroll ↔ filesystem ──────────────────────────────────────────────────────
const routeLinks = new Map([...document.querySelectorAll('.route a[data-stop]')].map(a => [a.dataset.stop, a]));

function setStop(stop) {
  for (const a of routeLinks.values()) a.removeAttribute('aria-current');
  routeLinks.get(stop.id)?.setAttribute('aria-current', 'step');
  const p = stop.dataset.path || '~';
  const dirPath = /\/[^/]+\.[a-z0-9]+$/i.test(p) ? p.slice(0, p.lastIndexOf("/")) || "~" : p;   // a file stop puts you in its folder
  const abs = dirPath.replace(/^~/, HOME);
  if (shell.state.cwd !== abs) { shell.state.prev = shell.state.cwd; shell.state.cwd = abs; }
  syncPrompt();
}

const io = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      if (e.intersectionRect.top <= innerHeight * 0.55) setStop(e.target);
    }
  }
}, { rootMargin: '-40% 0px -45% 0px' });
stops.forEach(s => io.observe(s));

// Reveal anything already on screen at load (and everything when motion is reduced).
const reveal = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: 0, rootMargin: '0px 0px -10% 0px' });
stops.forEach(s => reveal.observe(s));

// Lifecycle diagram: the state for the step in view lights up.
const states = [...document.querySelectorAll('.lifecycle .st')];
const steps = [...document.querySelectorAll('[data-step-state]')];
if (steps.length) {
  const so = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      steps.forEach(s => s.classList.toggle('on', s === e.target));
      const n = Number(e.target.dataset.stepState);
      states.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('done', i < n); });
    }
  }, { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(s => so.observe(s));
}

// ── portal ───────────────────────────────────────────────────────────────────
// The portal is an ASCII tunnel in the field's own characters. It runs while on screen and
// speeds up as it reaches the middle. Tapping it floods the whole screen with the tunnel,
// then the browser cross-fades into the run.
const portal = document.querySelector('[data-portal]');
if (portal) {
  const { renderTunnel } = await import('./art/tunnel.mjs');
  const [pDim, pLit] = portal.querySelectorAll('.tl');
  let pt = 0, pLast = 0, pOn = false, pRaf = 0, approach = 0;
  const grid = (el, w, h) => {
    const probe = document.createElement('span');
    probe.textContent = 'M'.repeat(40);
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
    el.append(probe);
    const r = probe.getBoundingClientRect();
    probe.remove();
    return { cols: Math.min(260, Math.ceil(w / (r.width / 40 || 6.6)) + 1), rows: Math.min(110, Math.ceil(h / (r.height || 13.2)) + 1) };
  };
  let pg = grid(pDim, portal.clientWidth, portal.clientHeight);
  const paint = (a, b, g, t, o) => { const f = renderTunnel(g.cols, g.rows, t, o); a.textContent = f.dim; b.textContent = f.lit; };
  const loop = now => {
    if (!pOn) return;
    pRaf = requestAnimationFrame(loop);
    if (now - pLast < 50) return;
    const dt = pLast ? Math.min(0.1, (now - pLast) / 1000) : 0;
    pLast = now;
    pt += dt * (0.35 + approach * 0.65);
    paint(pDim, pLit, pg, pt);
  };
  addEventListener('resize', () => { pg = grid(pDim, portal.clientWidth, portal.clientHeight); if (reduce) paint(pDim, pLit, pg, 0); });
  if (reduce) paint(pDim, pLit, pg, 0);
  else new IntersectionObserver(es => es.forEach(e => {
    approach = e.intersectionRatio;
    portal.style.setProperty('--approach', approach.toFixed(3));
    const on = e.isIntersecting;
    if (on && !pOn) { pOn = true; pLast = 0; pRaf = requestAnimationFrame(loop); }
    else if (!on && pOn) { pOn = false; cancelAnimationFrame(pRaf); }
  }), { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(portal);

  portal.addEventListener('click', e => {
    if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    pOn = false; cancelAnimationFrame(pRaf);
    const veil = document.createElement('div');
    veil.className = 'warp-veil';
    veil.setAttribute('aria-hidden', 'true');
    const a = document.createElement('pre'); a.className = 'tl';
    const b = document.createElement('pre'); b.className = 'tl tl-lit';
    veil.append(a, b);
    document.body.append(veil);
    const g = grid(a, innerWidth, innerHeight), t0 = performance.now(), base = pt, D = 650;
    const step = now => {
      const k = Math.min(1, (now - t0) / D);
      paint(a, b, g, base + k * k * 5, { speed: 1 + k * 3, fill: Math.max(0, (k - 0.3) / 0.7) });
      veil.style.setProperty('--fade', String(1 - Math.max(0, (k - 0.82) / 0.18)));
      if (k < 1) requestAnimationFrame(step);
      else location.href = portal.href;
    };
    requestAnimationFrame(step);
  });
  // Coming back with the browser's back button restores this page from cache: clear the warp.
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    document.querySelectorAll('.warp-veil').forEach(v => v.remove());
  });
}

// ── launch stage ─────────────────────────────────────────────────────────────
const stage = $('stage'), stageBody = $('stage-body'), stageTitle = $('stage-title'), stageClose = $('stage-close');
let stopStage = null, returnFocus = null;

function textStage() {
  const wrap = document.createElement('div');
  wrap.className = 'field';
  wrap.style.position = 'absolute';
  const a = document.createElement('pre'); a.className = 'field-l';
  const b = document.createElement('pre'); b.className = 'field-l field-i';
  wrap.append(a, b);
  stageBody.append(wrap);
  let t = 40, raf = 0, last = 0, stopped = false;
  const cols = Math.ceil(innerWidth / view.cw), rows = Math.ceil(innerHeight / view.ch);
  const frame = now => {
    if (stopped) return;
    if (now - last > 90) { t += reduce ? 0 : 0.09; last = now; const f = renderFrame(cols, rows, t); a.textContent = f.lines; b.textContent = f.index; }
    if (!reduce) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => { stopped = true; cancelAnimationFrame(raf); };
}

async function openStage(target) {
  const meta = LAUNCHERS.find(l => l.name === target);
  if (!meta) return;
  closeStage(false);
  returnFocus = document.activeElement;
  stage.hidden = false;
  stageTitle.textContent = `${target} — ${meta.label}`;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Animated contour map. Pointer or arrow keys press a well into the field.');
  stageBody.append(canvas);
  let handle = null;
  try {
    const { mountShader } = await import('./art/shader.mjs');
    handle = mountShader(canvas, { reducedMotion: reduce, palette: { ink: '#0b0c0b', line: '#3a413b', index: '#ecebe4', signal: '#ff7a45' } });
  } catch (err) { console.warn('[meridian] shader failed to load', err); }
  if (handle) { stopStage = () => handle.stop(); canvas.focus({ preventScroll: true }); return; }
  canvas.remove();
  const note = document.createElement('p');
  note.className = 'stage-note';
  note.textContent = 'WebGL is not available here, so this is the text version of the same field.';
  stageBody.append(note);
  stopStage = textStage();
  stageClose.focus();
}

function closeStage(restore = true) {
  if (stopStage) { stopStage(); stopStage = null; }
  stageBody.replaceChildren();
  if (!stage.hidden) {
    stage.hidden = true;
    if (restore) (returnFocus && document.contains(returnFocus) ? returnFocus : input).focus({ preventScroll: true });
  }
}

stageClose?.addEventListener('click', () => closeStage());
addEventListener('keydown', e => {
  if (stage.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); closeStage(); }
  else if (e.key === 'Tab') {
    const f = [...stage.querySelectorAll('button, canvas[tabindex]')];
    e.preventDefault();
    f[(f.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus();
  }
});

// ── boot ─────────────────────────────────────────────────────────────────────
syncPrompt();
const initial = new URLSearchParams(location.search).get('run');
if (initial) run(initial.slice(0, 200));

// ── the door down: TRIPLE BLACK ──────────────────────────────────────────────
// The glowing insignia (and the `descend` command) take the train: an ASCII subway tunnel
// rushes past, the sign for Central appears, and the underground opens. Reduced motion
// goes straight there.
async function descend(href = '/3blak/') {
  if (reduce) { location.href = href; return; }
  const { renderSubway } = await import('./tb/subway.mjs');
  const o = document.createElement('div');
  o.className = 'descend'; o.setAttribute('aria-hidden', 'true');
  o.innerHTML = '<pre class="d-dim"></pre><pre class="d-lit"></pre><pre class="d-neon"></pre><p><span>NOW ARRIVING AT</span>CENTRAL</p>';
  document.body.append(o);
  requestAnimationFrame(() => o.classList.add('on'));
  const [d, l, n] = o.querySelectorAll('pre');
  const cols = Math.min(220, Math.ceil(innerWidth / 7.2)), rows = Math.min(90, Math.ceil(innerHeight / 12));
  const t0 = performance.now(), ms = 2300;
  try { sessionStorage.setItem('tb-arrive', '1'); } catch {}
  const frame = now => {
    const p = Math.min(1, (now - t0) / ms);
    const z = 2 + 46 * p * p;                                  // accelerate into the dark
    const f = renderSubway(cols, rows, z, { light: Math.max(0, p * 1.6 - 0.75), sway: Math.sin(now / 120) * 0.02 });
    d.textContent = f.dim; l.textContent = f.lit; n.textContent = f.neon;
    o.classList.toggle('sign', p > 0.6);
    if (p < 1) requestAnimationFrame(frame); else location.href = href;
  };
  requestAnimationFrame(frame);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-descend]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault(); descend(a.getAttribute('href'));
});
addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.descend').forEach(x => x.remove()); });
