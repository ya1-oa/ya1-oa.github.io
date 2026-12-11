// Animates the pre-rendered contour figure on the home page.
//
// Progressive enhancement: the build already wrote a still frame into the HTML, so
// without this script the figure is complete. With it, the field drifts slowly.
//   * reduced motion  → keeps a single re-fitted still frame, no animation;
//   * off-screen or hidden tab → no frames are computed;
//   * a Pause button satisfies WCAG 2.2.2 for motion lasting more than five seconds.

import { renderFrame } from './field.mjs';

const FPS = 8;            // the field is slow on purpose; 8 fps is enough
const SPEED = 0.9;        // field-time units per second
const START_T = 40;       // matches the build's still frame

const fig = document.querySelector('[data-field]');
if (fig) mount(fig);

function mount(fig) {
  const plate = fig.querySelector('.field-plate');
  const [layerA, layerB] = fig.querySelectorAll('.field-layer');
  const toggle = fig.querySelector('[data-field-toggle]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let cols = 64, rows = 24;
  let t = START_T;
  let running = !reduce.matches;
  let visible = true;
  let last = 0;
  let raf = 0;

  function measure() {
    const probe = document.createElement('span');
    probe.textContent = 'M'.repeat(20);
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
    layerA.append(probe);
    const cw = probe.getBoundingClientRect().width / 20;
    probe.remove();
    if (!cw) return;
    const width = plate.clientWidth;
    cols = Math.max(24, Math.min(110, Math.floor(width / cw)));
    rows = Math.max(14, Math.min(28, Math.round(cols * 0.38)));
  }

  function draw() {
    const f = renderFrame(cols, rows, t);
    layerA.textContent = f.lines;
    layerB.textContent = f.index;
  }

  function frame(now) {
    raf = 0;
    if (!running || !visible || document.hidden) return;
    if (now - last >= 1000 / FPS) {
      t += last ? Math.min(0.25, (now - last) / 1000) * SPEED : 0;
      last = now;
      draw();
    }
    raf = requestAnimationFrame(frame);
  }

  function schedule() {
    if (!raf && running && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); }
  }

  function setRunning(on) {
    running = on;
    toggle.textContent = on ? 'Pause' : 'Play';
    toggle.setAttribute('aria-pressed', String(!on));
    if (on) schedule();
  }

  measure();
  draw();
  if (!reduce.matches) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => setRunning(!running));
    setRunning(true);
  }

  new IntersectionObserver(entries => {
    visible = entries.some(e => e.isIntersecting);
    schedule();
  }).observe(fig);
  document.addEventListener('visibilitychange', schedule);
  reduce.addEventListener?.('change', () => { setRunning(!reduce.matches); toggle.hidden = reduce.matches; draw(); });

  let resizeTimer = 0;
  new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { measure(); draw(); }, 120);
  }).observe(plate);
}
