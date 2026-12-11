// Kernel UI: binds the pure shell to the DOM.
//
// Safety: every piece of output is written with textContent or as an attribute value on
// an element created here. Nothing typed by a visitor is ever parsed as HTML or evaluated.
// Hrefs only come from the manifest (via the virtual filesystem), never from input.

import * as M from '../../data/manifest.mjs';
import { createCommands } from './commands.mjs';
import { buildTree, HOME, LAUNCHERS } from './tree.mjs';
import { createShell } from './shell.mjs';
import { list, join } from './vfs.mjs';
import { renderFrame } from '../art/field.mjs';

const MAX_LOG_LINES = 1500;
const HISTORY_KEY = 'meridian.history';
const SAFE_HREF = /^(https?:\/\/|mailto:|[\w./#-]+$)/;

const $ = id => document.getElementById(id);
const log = $('k-log'), form = $('k-form'), input = $('cmd'), ps1 = $('k-ps1');
const pathEl = $('k-path'), entries = $('k-entries'), quick = $('k-quick');
const stage = $('k-stage'), stageBody = $('k-stage-body'), stageTitle = $('k-stage-title'), stageClose = $('k-stage-close');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

const commands = createCommands(M);
const shell = createShell({ root: buildTree(M, commands.map(c => c.name)), home: HOME, commands });

// Restore history from this tab only. Storage can be unavailable; that is fine.
try {
  const saved = JSON.parse(sessionStorage.getItem(HISTORY_KEY) || '[]');
  if (Array.isArray(saved)) shell.state.history.push(...saved.filter(s => typeof s === 'string').slice(-200));
} catch { /* storage unavailable */ }
let cursor = shell.state.history.length;
let draft = '';

// ── rendering ────────────────────────────────────────────────────────────────
function segment(seg) {
  let el;
  if (seg.href && SAFE_HREF.test(seg.href)) {
    el = document.createElement('a');
    el.href = seg.href;
    if (/^https?:/.test(seg.href)) el.rel = 'noopener';
  } else if (seg.cmd) {
    el = document.createElement('button');
    el.type = 'button';
    el.className = 'k-cmd';
    el.dataset.cmd = seg.cmd;
    el.title = seg.cmd;
  } else {
    el = document.createElement('span');
  }
  if (seg.tone) el.classList.add(`t-${seg.tone}`);
  el.textContent = seg.text;
  return el;
}

function appendLine(segments, cls) {
  const div = document.createElement('div');
  div.className = cls ? `k-line ${cls}` : 'k-line';
  if (segments.length === 0 || (segments.length === 1 && segments[0].text === '')) div.append(' ');
  else for (const s of segments) div.append(segment(s));
  log.append(div);
}

function trim() {
  while (log.childElementCount > MAX_LOG_LINES) log.firstElementChild.remove();
}

function echo(line) {
  appendLine([{ text: shell.prompt() + ' ', tone: 'prompt' }, { text: line }], 'k-echo');
}

function syncChrome() {
  const p = shell.prompt();
  ps1.textContent = p;
  pathEl.textContent = shell.display(shell.state.cwd);
  document.title = `${shell.display(shell.state.cwd)} · Kernel · ${M.SITE.name}`;
  // Navigator: the current directory as buttons, so the kernel works without typing.
  const node = shell.root && resolveCwd();
  const items = [];
  if (shell.state.cwd !== '/') items.push({ label: '../', cmd: 'cd ..; ls' });
  for (const k of list(node)) {
    const p2 = join(shell.state.cwd, k.name);
    items.push(k.type === 'dir'
      ? { label: `${k.name}/`, cmd: `cd ${p2}; ls`, dir: true }
      : { label: k.name, cmd: k.meta?.launch ? `launch ${k.meta.launch}` : `cat ${p2}` });
  }
  entries.replaceChildren(...items.map(it => {
    const li = document.createElement('li');
    li.append(segment({ text: it.label, cmd: it.cmd, tone: it.dir ? 'dir' : undefined }));
    return li;
  }));
}

function resolveCwd() {
  let node = shell.root;
  for (const part of shell.state.cwd.split('/').filter(Boolean)) node = node.children[part];
  return node;
}

function scrollToEnd() {
  log.scrollTop = log.scrollHeight;
}

// ── execution ────────────────────────────────────────────────────────────────
// Approximate terminal width in characters, so table commands can choose a layout.
function measureColumns() {
  const probe = document.createElement('span');
  probe.textContent = 'M'.repeat(20);
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
  log.append(probe);
  const cw = probe.getBoundingClientRect().width / 20;
  probe.remove();
  const style = getComputedStyle(log);
  const inner = log.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  if (cw > 0) shell.state.columns = Math.floor(inner / cw);
}

function run(line, { silentEcho = false } = {}) {
  measureColumns();
  if (!silentEcho) echo(line);
  const { lines, effects } = shell.exec(line);
  for (const l of lines) appendLine(l);
  try { sessionStorage.setItem(HISTORY_KEY, JSON.stringify(shell.state.history.slice(-200))); } catch { /* ignore */ }
  cursor = shell.state.history.length;
  draft = '';
  for (const e of effects) {
    if (e.type === 'clear') log.replaceChildren();
    else if (e.type === 'navigate' && SAFE_HREF.test(e.href)) setTimeout(() => { location.href = e.href; }, 150);
    else if (e.type === 'launch') openStage(e.target);
  }
  trim();
  syncChrome();
  scrollToEnd();
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const line = input.value;
  input.value = '';
  run(line);
});

input.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    const h = shell.state.history;
    if (!h.length) return;
    e.preventDefault();
    if (cursor === h.length) draft = input.value;
    cursor = Math.max(0, Math.min(h.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
    input.value = cursor === h.length ? draft : h[cursor];
    requestAnimationFrame(() => input.setSelectionRange(input.value.length, input.value.length));
  } else if (e.key === 'Tab' && input.value.trim() !== '' && !e.shiftKey) {
    // Tab completes only when there is something to complete, so keyboard users can
    // still Tab out of an empty prompt.
    e.preventDefault();
    const { line, options } = shell.complete(input.value);
    input.value = line;
    if (options.length) {
      appendLine([{ text: options.length > 40 ? `${options.length} options` : '', tone: 'dim' },
        ...options.slice(0, 40).flatMap(o => [{ text: o, cmd: null, tone: 'dim' }, { text: '  ' }])]);
      scrollToEnd();
    }
  } else if (e.key === 'l' && e.ctrlKey) {
    e.preventDefault();
    log.replaceChildren();
  } else if (e.key === 'c' && e.ctrlKey && input.selectionStart === input.selectionEnd) {
    e.preventDefault();
    echo(input.value + '^C');
    input.value = '';
    scrollToEnd();
  } else if (e.key === 'Escape') {
    input.value = '';
  }
});

// Clickable commands anywhere in the page (log, navigator, quick list).
document.addEventListener('click', e => {
  const btn = e.target.closest('button.k-cmd');
  if (!btn || !btn.dataset.cmd) return;
  run(btn.dataset.cmd);
  if (stage.hidden) input.focus({ preventScroll: true });
});

// Clicking empty space in the log focuses the prompt, unless the visitor is selecting text.
log.addEventListener('mouseup', e => {
  if (e.target.closest('a, button')) return;
  if (String(getSelection())) return;
  input.focus({ preventScroll: true });
});

// ── launch stage ─────────────────────────────────────────────────────────────
let stopStage = null;
let returnFocus = null;

function textField(container) {
  const plate = document.createElement('div');
  plate.className = 'k-field';
  plate.setAttribute('aria-hidden', 'true');
  const a = document.createElement('pre');
  const b = document.createElement('pre');
  b.className = 'k-field-index';
  plate.append(a, b);
  container.append(plate);
  let t = 40, raf = 0, last = 0, stopped = false;
  let cols = 80, rows = 30;
  function measure() {
    const probe = document.createElement('span');
    probe.textContent = 'M'.repeat(20);
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
    a.append(probe);
    const r = probe.getBoundingClientRect();
    probe.remove();
    const cw = r.width / 20 || 7, ch = r.height || 14;
    cols = Math.max(20, Math.min(220, Math.floor(plate.clientWidth / cw)));
    rows = Math.max(10, Math.min(90, Math.floor(plate.clientHeight / ch)));
  }
  function draw() { const f = renderFrame(cols, rows, t); a.textContent = f.lines; b.textContent = f.index; }
  function loop(now) {
    if (stopped) return;
    if (now - last > 100) { t += last ? 0.09 : 0; last = now; draw(); }
    raf = requestAnimationFrame(loop);
  }
  measure(); draw();
  if (!reduce.matches) raf = requestAnimationFrame(loop);
  const ro = new ResizeObserver(() => { measure(); draw(); });
  ro.observe(plate);
  return () => { stopped = true; cancelAnimationFrame(raf); ro.disconnect(); };
}

async function openStage(target) {
  const meta = LAUNCHERS.find(l => l.name === target);
  if (!meta) return;
  closeStage(false);
  returnFocus = document.activeElement;
  stage.hidden = false;
  document.body.classList.add('k-staged');
  stageTitle.textContent = `${target} — ${meta.label}`;
  if (target === 'field') {
    const canvas = document.createElement('canvas');
    canvas.className = 'k-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Animated contour map. Pointer or arrow keys press a well into the field.');
    stageBody.append(canvas);
    let handle = null;
    try {
      const { mountShader } = await import('../art/shader.mjs');
      handle = mountShader(canvas, { reducedMotion: reduce.matches });
    } catch (err) { console.warn('[meridian] shader failed to load', err); }
    if (handle) {
      stopStage = () => handle.stop();
      canvas.focus({ preventScroll: true });
    } else {
      canvas.remove();
      const note = document.createElement('p');
      note.className = 'k-stage-note';
      note.textContent = 'WebGL with derivatives is not available here, so this is the text renderer of the same field.';
      stageBody.append(note);
      stopStage = textField(stageBody);
      stageClose.focus();
    }
  } else {
    stopStage = textField(stageBody);
    stageClose.focus();
  }
}

function closeStage(restore = true) {
  if (stopStage) { stopStage(); stopStage = null; }
  stageBody.replaceChildren();
  if (!stage.hidden) {
    stage.hidden = true;
    document.body.classList.remove('k-staged');
    if (restore) (returnFocus && document.contains(returnFocus) ? returnFocus : input).focus({ preventScroll: true });
  }
}

stageClose.addEventListener('click', () => closeStage());
document.addEventListener('keydown', e => {
  if (stage.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); closeStage(); }
  else if (e.key === 'Tab') {
    // Keep focus inside the dialog: cycle between the canvas (if any) and Close.
    const focusables = [...stage.querySelectorAll('button, canvas[tabindex]')];
    const i = focusables.indexOf(document.activeElement);
    e.preventDefault();
    focusables[(i + (e.shiftKey ? -1 : 1) + focusables.length) % focusables.length]?.focus();
  }
});

// ── boot (no sequence: everything is immediate) ─────────────────────────────
const QUICK = ['help', 'projects', 'research', 'resume', 'contact', 'tree', 'launch field', 'clear'];
quick.replaceChildren(...QUICK.map(c => { const li = document.createElement('li'); li.append(segment({ text: c, cmd: c })); return li; }));

appendLine([{ text: `Meridian ${M.SITE.version}`, tone: 'accent' }, { text: ` — ${M.SITE.name}, ${M.SITE.role.toLowerCase()}, ${M.SITE.location}.`, tone: 'dim' }]);
appendLine([{ text: 'A virtual filesystem over the same records as the plain site. Nothing here runs on a server.', tone: 'dim' }]);
appendLine([{ text: 'Try ' }, { text: 'help', cmd: 'help' }, { text: ' · ' }, { text: 'projects', cmd: 'projects' }, { text: ' · ' }, { text: 'tree', cmd: 'tree' }, { text: ' · ' }, { text: 'cat README', cmd: 'cat README' }, { text: ' · ' }, { text: 'launch field', cmd: 'launch field' }]);
appendLine([]);

input.disabled = false;
syncChrome();

const initial = new URLSearchParams(location.search).get('run');
if (initial) run(initial.slice(0, 200));
input.focus({ preventScroll: true });
