// The train. One continuous ride across two pages:
//
//   depart   doors close over the platform, the platform slides away in the windows,
//            the tunnel takes the whole screen and the train accelerates. Then we navigate.
//   arrive   the next page opens already inside the tunnel, at speed. The train brakes,
//            the new platform slides into the windows and stops, the doors open.
//
// The ride is drawn on one fixed canvas that covers the screen. A small note in
// sessionStorage carries the speed, the line colour and the destination across pages.

import { renderSubway } from './subway.mjs';

const KEY = 'tb-ride';
const RAMP = ' .:-=+*#%@';
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = { io: p => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, out: p => 1 - Math.pow(1 - p, 3), in: p => p * p * p };
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const wait = ms => new Promise(r => setTimeout(r, ms));

function surface() {
  let c = document.querySelector('canvas.tb-transit');
  if (!c) { c = document.createElement('canvas'); c.className = 'tb-transit'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c); }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = Math.round(innerWidth * dpr); c.height = Math.round(innerHeight * dpr);
  const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.classList.add('on');
  return { c, x, w: innerWidth, h: innerHeight };
}

// ── the tunnel, full screen, in ASCII pixel art ─────────────────────────────────
function tunnel(S, z, { light = 0, sway = 0, color = '#3dff9a', alpha = 1 } = {}) {
  const { x, w, h } = S;
  const ch = w < 700 ? 11 : 13, cw = ch * 0.56;
  const cols = Math.ceil(w / cw), rows = Math.ceil(h / ch);
  const f = renderSubway(cols, rows, z, { light, sway });
  const L = [f.dim.split('\n'), f.lit.split('\n'), f.neon.split('\n')];
  const C = [[150, 146, 136], [242, 238, 226], hex(color)];
  // pixel blocks first, from the brightest layer in each cell
  S.px ??= document.createElement('canvas');
  if (S.px.width !== cols || S.px.height !== rows) { S.px.width = cols; S.px.height = rows; }
  const px = S.px.getContext('2d'), img = px.createImageData(cols, rows);
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    let best = 0, col = C[0];
    for (let l = 0; l < 3; l++) { const v = RAMP.indexOf(L[l][r][k]) / 9; if (v > best) { best = v; col = C[l]; } }
    const i = (r * cols + k) * 4, s = best * 0.5;
    img.data[i] = col[0] * s; img.data[i + 1] = col[1] * s; img.data[i + 2] = col[2] * s; img.data[i + 3] = 255;
  }
  px.putImageData(img, 0, 0);
  x.save(); x.globalAlpha = alpha;
  x.imageSmoothingEnabled = false; x.drawImage(S.px, 0, 0, cols * cw, rows * ch); x.imageSmoothingEnabled = true;
  x.font = `${Math.round(ch * 0.94)}px "Geist Mono", ui-monospace, monospace`; x.textBaseline = 'top';
  const adv = x.measureText('M').width;
  for (let l = 0; l < 3; l++) {
    x.fillStyle = `rgb(${C[l].map(v => Math.min(255, v * (l === 0 ? 0.9 : 1.2))).join(',')})`;
    for (let r = 0; r < rows; r++) { const s = L[l][r]; if (s.trim()) { x.save(); x.translate(0, r * ch); x.scale(cw / adv, 1); x.fillText(s, 0, 0); x.restore(); } }
  }
  x.restore();
}

// ── the doors: two panels with windows; the scene shows through the glass ───────
function doors(S, open, { color = '#3dff9a', alpha = 1 } = {}) {
  const { x, w, h } = S;
  const half = w / 2, slide = open * half * 1.02;
  x.save(); x.globalAlpha = alpha;
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -slide : half + slide;
    x.fillStyle = '#121213'; x.fillRect(x0, 0, half, h);
    // ASCII grain on the steel
    x.fillStyle = 'rgba(232,230,223,0.05)'; x.font = '12px "Geist Mono", monospace'; x.textBaseline = 'top';
    for (let yy = 0; yy < h; yy += 14) x.fillText(':'.repeat(Math.ceil(half / 7.2)).replace(/:/g, (m, i) => ((i * 7 + yy) % 5 ? ' ' : ':')), x0, yy);
    // window
    const wx = x0 + half * 0.14, wy = h * 0.14, ww = half * 0.72, wh = h * 0.46;
    x.clearRect(wx, wy, ww, wh);
    x.strokeStyle = '#2c2c2e'; x.lineWidth = 10; x.strokeRect(wx - 5, wy - 5, ww + 10, wh + 10);
    x.strokeStyle = 'rgba(232,230,223,0.25)'; x.lineWidth = 1; x.strokeRect(wx, wy, ww, wh);
    // rubber seal and the line's stripe
    x.fillStyle = '#050505'; x.fillRect(side < 0 ? x0 + half - 8 : x0, 0, 8, h);
    x.fillStyle = color; x.fillRect(x0, h * 0.68, half, 5);
    x.fillStyle = 'rgba(232,230,223,0.6)'; x.font = '14px "Geist Mono", monospace';
    x.fillText(side < 0 ? 'TBT ///' : 'PLEASE STAND CLEAR', side < 0 ? x0 + half * 0.14 : x0 + half * 0.14, h * 0.72);
  }
  x.restore();
}

function sign(S, top, name, color, alpha) {
  const { x, w, h } = S;
  if (alpha <= 0) return;
  x.save(); x.globalAlpha = alpha;
  const bw = Math.min(w * 0.86, 620), bh = 92, bx = (w - bw) / 2, by = h * 0.1;
  x.fillStyle = 'rgba(5,5,5,0.92)'; x.fillRect(bx, by, bw, bh);
  x.strokeStyle = color; x.lineWidth = 3; x.strokeRect(bx, by, bw, bh);
  x.fillStyle = color; x.font = '15px "Geist Mono", monospace'; x.textBaseline = 'top'; x.fillText(top, bx + 18, by + 14);
  x.fillStyle = '#f1eee6'; x.font = `${Math.min(46, bw / (name.length * 0.62))}px "VT323", monospace`; x.fillText(name, bx + 18, by + 36);
  x.restore();
}

function anim(ms, fn) {
  return new Promise(res => {
    const t0 = performance.now();
    const step = now => { const p = Math.min(1, (now - t0) / ms); fn(p, now); if (p < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });
}

// ── public ──────────────────────────────────────────────────────────────────────
/**
 * Leave for `href`. `scene` (optional) is the Scene on this page, so the platform can
 * slide away through the door windows. `sound` gets {rumble, chime} if the visitor opted in.
 */
export async function depart(href, { scene = null, name = '', color = '#3dff9a', sound = {} } = {}) {
  if (reduce()) { location.href = href; return; }
  try { sessionStorage.setItem(KEY, JSON.stringify({ name, color, at: Date.now() })); } catch {}
  const pre = document.createElement('link'); pre.rel = 'prefetch'; pre.href = href; document.head.append(pre);
  document.documentElement.classList.add('tb-leaving');
  const S = surface();
  sound.chime?.();
  if (scene) {
    // doors close over the platform
    await anim(520, p => { S.x.clearRect(0, 0, S.w, S.h); doors(S, 1 - ease.io(p), { color }); });
    // the platform slides away in the windows; the tunnel comes up behind the glass
    sound.rumble?.(2.2);
    let z = 0;
    await anim(900, (p, now) => {
      scene.shift = -ease.in(p) * S.w * 1.6;
      S.x.clearRect(0, 0, S.w, S.h);
      if (p > 0.55) tunnel(S, (z = 2 + 10 * ease.in(p)), { color, alpha: (p - 0.55) / 0.45 * 0.6, sway: Math.sin(now / 150) * 0.02 });
      doors(S, 0, { color });
    });
    await anim(650, (p, now) => {
      S.x.clearRect(0, 0, S.w, S.h);
      tunnel(S, z + 4 + 26 * ease.in(p), { color, sway: Math.sin(now / 120) * 0.025 });
      doors(S, 0, { color, alpha: 1 - p });
      sign(S, 'NEXT STOP', name, color, p);
    });
  } else {
    // from the surface: the screen falls dark, then the tunnel opens and accelerates
    sound.rumble?.(2.4);
    await anim(1500, (p, now) => {
      S.x.fillStyle = '#000'; S.x.fillRect(0, 0, S.w, S.h);
      tunnel(S, 2 + 34 * ease.in(p), { color, alpha: Math.min(1, p * 2.2), sway: Math.sin(now / 130) * 0.02 });
      sign(S, 'NOW DESCENDING TO', name, color, Math.max(0, (p - 0.35) * 2));
    });
  }
  location.href = href;
}

/** True if this page was reached by train. Call early. */
export function riding() {
  if (reduce()) return null;
  try { const r = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); return r && Date.now() - r.at < 15000 ? r : null; } catch { return null; }
}

/** Finish the ride on this page: brake, platform slides in, doors open. */
export async function arrive(ride, { scene = null, name = '', color = '#3dff9a', sound = {} } = {}) {
  const S = surface();
  document.documentElement.classList.add('tb-arriving');
  let z = 40;
  // Off the 3D car: the train is already in, so the doors just open on the platform.
  if (!ride.car) await anim(1200, (p, now) => {
    S.x.fillStyle = '#000'; S.x.fillRect(0, 0, S.w, S.h);
    z = 40 + 30 * ease.out(p);
    tunnel(S, z, { color, light: Math.max(0, p * 1.3 - 0.4), sway: Math.sin(now / 130) * 0.02 * (1 - p) });
    sign(S, 'NOW ARRIVING AT', name, color, Math.min(1, p * 3));
  });
  if (scene) {
    S.c.classList.add('clear');
    // the platform slides into the windows and stops
    if (!ride.car) await anim(1000, (p, now) => {
      scene.shift = (1 - ease.out(p)) * S.w * 1.4;
      S.x.clearRect(0, 0, S.w, S.h);
      if (p < 0.4) tunnel(S, z + p * 3, { color, light: 1, alpha: 1 - p / 0.4 });
      doors(S, 0, { color, alpha: Math.min(1, p / 0.25) });
      sign(S, 'NOW ARRIVING AT', name, color, 1 - p);
    });
    scene.shift = 0;
    sound.chime?.();
    await anim(160, p => { const j = Math.sin(p * Math.PI * 3) * 3 * (1 - p); S.x.clearRect(0, 0, S.w, S.h); S.x.save(); S.x.translate(j, 0); doors(S, 0, { color }); S.x.restore(); });
    await wait(120);
    await anim(700, p => { S.x.clearRect(0, 0, S.w, S.h); doors(S, ease.io(p), { color }); scene.zoom = 1.04 - 0.04 * ease.out(p); });
    scene.zoom = 1;
  } else {
    await anim(500, p => { S.x.fillStyle = `rgba(0,0,0,${0.25})`; S.x.fillRect(0, 0, S.w, S.h); S.c.style.opacity = String(1 - p); });
  }
  S.c.classList.remove('on', 'clear'); S.c.style.opacity = '';
  document.documentElement.classList.remove('tb-arriving');
  document.documentElement.classList.add('tb-arrived');
}

/** Walk through a door into a venue: the camera pushes into the doorway and fades. */
export async function enter(href, { scene = null, at = null } = {}) {
  if (reduce() || !scene) { location.href = href; return; }
  try { sessionStorage.setItem('tb-enter', String(Date.now())); } catch {}
  const S = surface();
  await anim(700, p => {
    scene.zoom = 1 + ease.in(p) * 1.6;
    S.x.clearRect(0, 0, S.w, S.h);
    S.x.fillStyle = `rgba(0,0,0,${ease.in(p)})`; S.x.fillRect(0, 0, S.w, S.h);
  });
  location.href = href;
}

export function entered() {
  try { const v = +sessionStorage.getItem('tb-enter'); sessionStorage.removeItem('tb-enter'); return !reduce() && Date.now() - v < 15000; } catch { return false; }
}

/**
 * A ride inside one page: the console stays, the world changes. `swap()` loads the next
 * place while the tunnel is on screen. `scene` needs `shift` (px) and `zoom`.
 */
export async function ride({ scene, name = '', color = '#ffb000', sound = {}, swap }) {
  if (reduce()) { await swap(); return; }
  const S = surface();
  S.c.classList.add('clear');
  sound.chime?.();
  await anim(520, p => { S.x.clearRect(0, 0, S.w, S.h); doors(S, 1 - ease.io(p), { color }); });
  sound.rumble?.(4.2);
  let z = 0;
  await anim(900, (p, now) => {
    scene.shift = -ease.in(p) * S.w * 1.6;
    S.x.clearRect(0, 0, S.w, S.h);
    if (p > 0.55) tunnel(S, (z = 2 + 10 * ease.in(p)), { color, alpha: (p - 0.55) / 0.45 * 0.6, sway: Math.sin(now / 150) * 0.02 });
    doors(S, 0, { color });
  });
  const loading = swap();
  S.c.classList.remove('clear');
  await anim(700, (p, now) => {
    S.x.clearRect(0, 0, S.w, S.h);
    tunnel(S, z + 4 + 30 * ease.in(p), { color, sway: Math.sin(now / 120) * 0.025 });
    doors(S, 0, { color, alpha: 1 - p });
    sign(S, 'NEXT STOP', name, color, p);
  });
  await loading;
  z += 34;
  await anim(1300, (p, now) => {
    S.x.fillStyle = '#000'; S.x.fillRect(0, 0, S.w, S.h);
    tunnel(S, z + 30 * ease.out(p), { color, light: Math.max(0, p * 1.3 - 0.4), sway: Math.sin(now / 130) * 0.02 * (1 - p) });
    sign(S, 'NOW ARRIVING AT', name, color, 1);
  });
  scene.shift = S.w * 1.4;
  S.c.classList.add('clear');
  await anim(1000, (p) => {
    scene.shift = (1 - ease.out(p)) * S.w * 1.4;
    S.x.clearRect(0, 0, S.w, S.h);
    if (p < 0.4) tunnel(S, z + 30 + p * 3, { color, light: 1, alpha: 1 - p / 0.4 });
    doors(S, 0, { color, alpha: Math.min(1, p / 0.25) });
    sign(S, 'NOW ARRIVING AT', name, color, 1 - p);
  });
  scene.shift = 0;
  sound.chime?.();
  await anim(160, p => { const j = Math.sin(p * Math.PI * 3) * 3 * (1 - p); S.x.clearRect(0, 0, S.w, S.h); S.x.save(); S.x.translate(j, 0); doors(S, 0, { color }); S.x.restore(); });
  await wait(100);
  await anim(700, p => { S.x.clearRect(0, 0, S.w, S.h); doors(S, ease.io(p), { color }); });
  S.c.classList.remove('on', 'clear');
}

/** Walk through a door inside one page: push into the dark, swap, come up in the new room. */
export async function walkIn({ scene, swap }) {
  if (reduce()) { await swap(); return; }
  const S = surface(); S.c.classList.add('clear');
  await anim(650, p => { scene.zoom = 1 + p * 0.6; S.x.clearRect(0, 0, S.w, S.h); S.x.fillStyle = `rgba(0,0,0,${p})`; S.x.fillRect(0, 0, S.w, S.h); });
  await swap();
  scene.zoom = 1;
  await anim(650, p => { S.x.clearRect(0, 0, S.w, S.h); S.x.fillStyle = `rgba(0,0,0,${1 - p})`; S.x.fillRect(0, 0, S.w, S.h); });
  S.c.classList.remove('on', 'clear');
}
