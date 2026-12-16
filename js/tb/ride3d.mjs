// The ride between pages: the 3D subway car, the tunnel past the windows, then the next page.
// Used by flat pages (js/tb/world.mjs) and by the 3D world when the stop is a flat page.
// The next page sees `car: true` in the ride record and skips straight to stepping off.
import { Engine } from './engine3d.mjs';
import { build } from './places.mjs';

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));

export function remember({ name = '', color = '#ffb000' } = {}) {
  try { sessionStorage.setItem('tb-ride', JSON.stringify({ name, color, at: Date.now(), car: true })); } catch {}
}

/** Board, ride ~4.5 s, and arrive at `href`. `to` is the destination's id (for the next-stop sign). */
export async function ride3d(href, { to, name = '', color = '#ffb000' } = {}) {
  remember({ name, color });
  if (reduce()) { location.href = href; return; }
  const box = Object.assign(document.createElement('div'), { className: 'tb-car' });
  box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000;opacity:0;transition:opacity .35s';
  const cv = document.createElement('canvas');
  cv.style.cssText = 'width:100%;height:100%;display:block';
  box.append(cv); document.body.append(box);
  requestAnimationFrame(() => { box.style.opacity = '1'; });
  let go = true;
  try {
    await document.fonts?.load('32px "VT323"').catch(() => {});
    const E = new Engine(cv, { reduce: false });
    const W = await build(E, 'car', null, { to });
    E.setWorld(W); E.resize();
    const t0 = performance.now();
    const loop = now => { if (!go) return; E.render((now - t0) / 1000); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    await wait(4200);
  } catch { await wait(600); }
  box.style.transition = 'none';
  const black = document.createElement('div'); black.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0;transition:opacity .4s';
  box.append(black); requestAnimationFrame(() => { black.style.opacity = '1'; });
  await wait(420);
  go = false;
  location.href = href;
}
