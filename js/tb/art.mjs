// TRIPLE BLACK art engine. Every artifact is drawn live from the traced insignia and a few
// identity rules, so the same code renders on screen and at full size for download.
//
//   treatment(ctx, W, H, mode, t)   the fourteen treatments of the insignia
//   poster(ctx, W, H, spec, seed)   twelve poster compositions, each with its own layout
//   compose(ctx, W, H, seed)        a procedural composition from the identity rules
//
// Identity rules: black ground; one neon per line; the profile always faces up and right;
// circuit traces end in rings; shards are cut at the angles of the hair; three bars (III)
// stand for the three foundations; type is VT323 (signal), Geist Mono (record) and
// Instrument Serif (thought).

import { VIEW, CORE, FRAME, MASKS } from './insignia.mjs';

export const INK = '#050505', BONE = '#e8e6df';
export const NEON = { green: '#3dff9a', amber: '#ffb000', red: '#ff6a4d', cyan: '#3ad7ff', bone: BONE };
const F = { sig: '"VT323", ui-monospace, monospace', rec: '"Geist Mono", ui-monospace, monospace', serif: '"Instrument Serif", Georgia, serif', sans: '"Inter Tight", system-ui, sans-serif' };

let P = null;
const paths = () => P ??= { core: new Path2D(CORE), frame: new Path2D(FRAME) };

/** Draw the insignia with its top-left at (x, y), `h` pixels tall. */
export function drawInsignia(ctx, x, y, h, { layer = 'all', fill = INK, stroke = null, lw = 2 } = {}) {
  const s = h / VIEW.h;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const ps = layer === 'core' ? [paths().core] : layer === 'frame' ? [paths().frame] : [paths().core, paths().frame];
  for (const p of ps) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(p, 'evenodd'); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw / s; ctx.stroke(p); }
  }
  ctx.restore();
}
export const insigniaWidth = h => h * VIEW.w / VIEW.h;

// A cached alpha mask of the insignia at a given height, for pixel effects.
const maskCache = new Map();
export function mask(h, layer = 'all') {
  const key = `${h}|${layer}`;
  if (maskCache.has(key)) return maskCache.get(key);
  const w = Math.ceil(insigniaWidth(h));
  const c = new OffscreenCanvasOr(w, h), x = c.getContext('2d');
  drawInsignia(x, 0, 0, h, { layer, fill: '#000' });
  const d = x.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
  const m = { w, h, a, at: (px, py) => (px < 0 || py < 0 || px >= w || py >= h) ? 0 : a[(py | 0) * w + (px | 0)] / 255 };
  maskCache.set(key, m);
  return m;
}
function OffscreenCanvasOr(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}

// Deterministic randomness, so every seed always draws the same picture.
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)) >>> 0) / 4294967296;
}

function glow(ctx, color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
function noGlow(ctx) { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }
function ground(ctx, W, H, c = INK) { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); }

// Print texture: speckle and scratches, like a photocopy that went through a few hands.
function grain(ctx, W, H, r, amt = 0.06, color = '#fff') {
  ctx.save(); ctx.fillStyle = color;
  const n = Math.floor(W * H * amt / 400);
  for (let i = 0; i < n; i++) { ctx.globalAlpha = r() * 0.25; ctx.fillRect(r() * W, r() * H, 1 + r() * 1.5, 1 + r() * 1.5); }
  ctx.globalAlpha = 0.08; ctx.strokeStyle = color; ctx.lineWidth = 0.6;
  for (let i = 0; i < 6; i++) { const y = r() * H; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + (r() - 0.5) * 40); ctx.stroke(); }
  ctx.restore();
}

function ascii(ctx, x, y, h, color, { layer = 'all', blur = 8, size = 'l' } = {}) {
  const m = MASKS[size], ch = h / m.rows, ramp = ' .:-=+*#%@';
  ctx.save(); ctx.font = `${ch * 1.05}px ${F.rec}`; ctx.textBaseline = 'top'; ctx.fillStyle = color; glow(ctx, color, blur);
  for (let r = 0; r < m.rows; r++) {
    let line = '';
    for (let c = 0; c < m.cols; c++) {
      const v = Math.max(layer === 'frame' ? 0 : +m.core[r][c], layer === 'core' ? 0 : +m.frame[r][c]);
      line += ramp[Math.round(v / 9 * (ramp.length - 1))];
    }
    ctx.fillText(line, x, y + r * ch, insigniaWidth(h) * 1.0);
  }
  ctx.restore();
}

// Circuit traces: orthogonal-then-diagonal runs that end in a ring, the insignia's own motif.
function traces(ctx, r, W, H, n, color, { lw = 2, from = null } = {}) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'square';
  for (let i = 0; i < n; i++) {
    let x = from ? from.x + (r() - 0.5) * from.spread : r() * W, y = from ? from.y : r() * H;
    ctx.beginPath(); ctx.moveTo(x, y);
    const steps = 2 + Math.floor(r() * 3);
    for (let s = 0; s < steps; s++) {
      const len = (0.05 + r() * 0.14) * Math.min(W, H);
      if (s % 2 === 0) y -= len; else { const d = r() < 0.5 ? -1 : 1; x += d * len * 0.7; y -= len * 0.7; }
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, lw * 2.6, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

// Shards cut at the angles of the insignia's hair.
function shards(ctx, r, W, H, n, color, alpha = 1) {
  ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = alpha;
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H, w = (0.08 + r() * 0.3) * W, h = (0.02 + r() * 0.06) * H, k = -0.35 - r() * 0.3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + w * k); ctx.lineTo(x + w * 0.92, y + w * k + h); ctx.lineTo(x - w * 0.06, y + h); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function bars(ctx, x, y, h, color, gap = 0.6) {   // III
  const w = h * 0.22; ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) ctx.fillRect(x + i * w * (1 + gap), y, w, h);
}

function text(ctx, s, x, y, { font, size, color, align = 'left', blur = 0, track = 0, max = null, base = 'alphabetic' }) {
  ctx.save(); ctx.font = `${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${track}px`;
  if (blur) glow(ctx, color, blur);
  ctx.fillText(s, x, y, max ?? undefined); ctx.restore();
}
function lines(ctx, arr, x, y, lh, opts) { arr.forEach((s, i) => text(ctx, s, x, y + i * lh, opts)); }
function wrap(ctx, s, maxW, font, size) {
  ctx.font = `${size}px ${font}`; const out = []; let cur = '';
  for (const w of s.split(' ')) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}
function barcode(ctx, r, x, y, w, h, color) {
  ctx.fillStyle = color; let cx = x;
  while (cx < x + w) { const bw = 1 + Math.floor(r() * 4); if (r() < 0.6) ctx.fillRect(cx, y, bw, h); cx += bw + 1; }
}

// ── the fourteen treatments ─────────────────────────────────────────────────
export function treatment(ctx, W, H, mode, t = 0, { color = NEON.green } = {}) {
  const h = Math.min(H * 0.82, W / (VIEW.w / VIEW.h) * 0.82), w = insigniaWidth(h);
  const x = (W - w) / 2, y = (H - h) / 2, r = rng(7);
  noGlow(ctx);
  switch (mode) {
    case 'solid': ground(ctx, W, H, BONE); drawInsignia(ctx, x, y, h, { fill: INK }); break;
    case 'reversed': ground(ctx, W, H); drawInsignia(ctx, x, y, h, { fill: BONE }); break;
    case 'outline': {
      ground(ctx, W, H); ctx.strokeStyle = 'rgba(232,230,223,0.18)'; ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += W / 12) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (let gy = 0; gy < H; gy += W / 12) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(x + w * 0.42, y + h * 0.36, h * 0.13, 0, Math.PI * 2); ctx.stroke();
      drawInsignia(ctx, x, y, h, { fill: null, stroke: BONE, lw: 1.2 }); break;
    }
    case 'circuit': {
      ground(ctx, W, H); glow(ctx, color, 14);
      drawInsignia(ctx, x, y, h, { fill: null, stroke: color, lw: 1.6 });
      traces(ctx, r, W, H, 10, color, { lw: 1.4, from: { x: W / 2, y: H, spread: W * 0.8 } }); break;
    }
    case 'pixel': {
      ground(ctx, W, H); const m = mask(Math.round(h)); const cell = Math.max(4, Math.round(h / 46));
      ctx.fillStyle = color; glow(ctx, color, 6);
      for (let py = 0; py < h; py += cell) for (let px = 0; px < w; px += cell) {
        const v = m.at(px + cell / 2, py + cell / 2); const scan = Math.sin((py / cell + t * 6)) > 0.92;
        if (v > 0.5) ctx.fillRect(x + px + (scan ? cell * 0.6 : 0), y + py, cell - 1, cell - 1);
      }
      break;
    }
    case 'ascii': ground(ctx, W, H); ascii(ctx, x, y, h, color, { blur: 10 }); break;
    case 'halftone': {
      ground(ctx, W, H, BONE); const m = mask(Math.round(h)); const cell = Math.max(5, Math.round(h / 60));
      ctx.fillStyle = INK;
      for (let py = 0; py < h; py += cell) for (let px = 0; px < w; px += cell) {
        const v = m.at(px, py) * (0.55 + 0.45 * (py / h)); if (v < 0.05) continue;
        ctx.beginPath(); ctx.arc(x + px, y + py, cell * 0.58 * Math.sqrt(v), 0, Math.PI * 2); ctx.fill();
      }
      grain(ctx, W, H, r, 0.05, INK); break;
    }
    case 'signal': {
      ground(ctx, W, H);
      for (let k = 0; k < 4; k++) {
        const ph = ((t * 0.6 + k / 4) % 1);
        ctx.save(); ctx.globalAlpha = 1 - ph; ctx.strokeStyle = color; ctx.lineWidth = 1.5; glow(ctx, color, 10);
        ctx.beginPath(); ctx.arc(x + w * 0.42, y + h * 0.36, h * (0.08 + ph * 0.7), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      glow(ctx, color, 18 + 10 * Math.sin(t * 4)); drawInsignia(ctx, x, y, h, { fill: color }); break;
    }
    case 'fragment': {
      ground(ctx, W, H); const m = mask(Math.round(h)); ctx.fillStyle = BONE;
      for (let i = 0; i < 900; i++) {
        const px = r() * w, py = r() * h; if (m.at(px, py) < 0.5) continue;
        const s = 3 + r() * h * 0.05, k = -0.5 - r() * 0.3;
        ctx.beginPath(); ctx.moveTo(x + px, y + py); ctx.lineTo(x + px + s, y + py + s * k); ctx.lineTo(x + px + s * 0.8, y + py + s * k + s * 0.4); ctx.closePath(); ctx.fill();
      }
      shards(ctx, r, W, H, 5, color, 0.85); break;
    }
    case 'emboss': {
      ground(ctx, W, H, '#0d0d0d');
      const e = Math.max(2, h / 220);
      drawInsignia(ctx, x - e, y - e, h, { fill: '#2a2a2a' });
      drawInsignia(ctx, x + e, y + e, h, { fill: '#000' });
      drawInsignia(ctx, x, y, h, { fill: '#121212' }); break;
    }
    case 'stencil': {
      ground(ctx, W, H, '#1a1916'); drawInsignia(ctx, x, y, h, { fill: BONE });
      ctx.fillStyle = '#1a1916';
      for (let k = 1; k < 6; k++) ctx.fillRect(0, y + h * k / 6 - 3, W, 6);          // stencil bridges
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = BONE;
      for (let i = 0; i < 60; i++) ctx.fillRect(x + r() * w, y + h * (0.6 + r() * 0.5), 2, 6 + r() * 30);  // overspray drips
      ctx.restore(); grain(ctx, W, H, r, 0.08); break;
    }
    case 'lockscreen': {
      ground(ctx, W, H);
      const lh = H * 0.5, lw2 = insigniaWidth(lh);
      glow(ctx, color, 20); drawInsignia(ctx, (W - lw2) / 2, H * 0.32, lh, { fill: null, stroke: color, lw: 1.5 }); noGlow(ctx);
      text(ctx, '04:20', W / 2, H * 0.2, { font: F.sig, size: H * 0.13, color: BONE, align: 'center' });
      text(ctx, 'ORIGIN · MIND · BODY', W / 2, H * 0.27, { font: F.rec, size: H * 0.022, color, align: 'center', track: 2 });
      break;
    }
    case 'projection': {
      ground(ctx, W, H, '#0a0a0a');
      // A wall in perspective; the insignia projected onto it, light spilling on the floor.
      ctx.fillStyle = '#121212'; ctx.beginPath(); ctx.moveTo(W * 0.15, H * 0.08); ctx.lineTo(W * 0.95, 0); ctx.lineTo(W * 0.95, H * 0.85); ctx.lineTo(W * 0.15, H * 0.7); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.setTransform(0.75, -0.08, 0, 1, W * 0.2, H * 0.12);
      glow(ctx, color, 30); drawInsignia(ctx, W * 0.15, 0, H * 0.62, { fill: color }); ctx.restore();
      const g = ctx.createRadialGradient(W * 0.55, H * 0.9, 0, W * 0.55, H * 0.9, W * 0.4);
      g.addColorStop(0, color + '55'); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.7, W, H * 0.3);
      ctx.fillStyle = '#000'; ctx.fillRect(W * 0.07, H * 0.74, W * 0.03, H * 0.2);   // a figure, for scale
      ctx.beginPath(); ctx.arc(W * 0.085, H * 0.72, W * 0.014, 0, Math.PI * 2); ctx.fill(); break;
    }
    case 'assemble': {
      ground(ctx, W, H); const p = t ? (t * 0.25) % 1.4 : 1.4; const m = mask(Math.round(h)); const cell = Math.max(4, Math.round(h / 54));
      ctx.fillStyle = color; glow(ctx, color, 8);
      const rr = rng(3);
      for (let py = 0; py < h; py += cell) for (let px = 0; px < w; px += cell) {
        if (m.at(px, py) < 0.5) { rr(); continue; }
        const k = rr(); const arrive = Math.min(1, Math.max(0, (p - k * 0.8) * 4));
        const sx = x + px + (1 - arrive) * (rr() - 0.5) * W, sy = y + py - (1 - arrive) * H * 0.6;
        ctx.globalAlpha = 0.2 + 0.8 * arrive; ctx.fillRect(sx, sy, cell - 1, cell - 1);
      }
      ctx.globalAlpha = 1; break;
    }
  }
  noGlow(ctx);
}

// ── posters ─────────────────────────────────────────────────────────────────
export function poster(ctx, W, H, spec, seed = 1) {
  const r = rng(seed * 7919 + +spec.n), port = H > W, u = Math.min(W, H) / 100;
  noGlow(ctx);
  const corner = c => { text(ctx, `TB/${spec.n}`, W - 4 * u, H - 4 * u, { font: F.rec, size: 2.2 * u, color: c, align: 'right' }); text(ctx, 'TRIPLE BLACK ///', 4 * u, H - 4 * u, { font: F.rec, size: 2.2 * u, color: c }); };
  switch (spec.kind) {
    case 'publication': {                     // industrial hacker publication
      ground(ctx, W, H, BONE);
      ctx.fillStyle = INK; ctx.fillRect(0, 0, W, port ? H * 0.12 : H * 0.16);
      text(ctx, 'ISSUE 01 · UNDERGROUND PRESS', 4 * u, (port ? H * 0.075 : H * 0.1), { font: F.rec, size: 3 * u, color: BONE, track: 2 });
      const tl = port ? ['INFORMATION', 'IS', 'POWER.'] : ['INFORMATION', 'IS POWER.'];
      lines(ctx, tl, 4 * u, (port ? H * 0.24 : H * 0.34), (port ? 13 : 15) * u, { font: F.sig, size: (port ? 15 : 17) * u, color: INK });
      const ih = port ? H * 0.42 : H * 0.78; drawInsignia(ctx, port ? W - insigniaWidth(ih) - 3 * u : W * 0.62, port ? H * 0.5 : H * 0.18, ih, { fill: INK });
      barcode(ctx, r, 4 * u, H - 12 * u, 28 * u, 5 * u, INK); grain(ctx, W, H, r, 0.1, INK); corner(INK); break;
    }
    case 'manifesto': {                       // futurist manifesto
      ground(ctx, W, H);
      const ih = H * (port ? 0.55 : 0.95); glow(ctx, NEON.red, 40);
      drawInsignia(ctx, port ? (W - insigniaWidth(ih)) / 2 : W * 0.52, port ? H * 0.38 : H * 0.05, ih, { fill: NEON.red }); noGlow(ctx);
      const tl = ['BEGIN', 'A NEW ERA', 'OF REALITY.'];
      lines(ctx, tl, 5 * u, port ? 16 * u : 26 * u, (port ? 11 : 13) * u, { font: F.sig, size: (port ? 12 : 14) * u, color: BONE });
      text(ctx, 'We are not waiting for the future. We are learning how to build it.', 5 * u, port ? 52 * u : 70 * u, { font: F.rec, size: 2.4 * u, color: NEON.red, max: port ? W - 10 * u : W * 0.45 });
      corner(BONE); break;
    }
    case 'editorial': {                       // editorial renaissance
      ground(ctx, W, H, '#f1ece0');
      ctx.strokeStyle = INK; ctx.lineWidth = 0.15 * u; ctx.strokeRect(3 * u, 3 * u, W - 6 * u, H - 6 * u);
      const tl = port ? ['Black', 'Intellectual', 'Excellence'] : ['Black Intellectual', 'Excellence'];
      lines(ctx, tl, 7 * u, port ? 20 * u : 26 * u, (port ? 13 : 15) * u, { font: F.serif, size: (port ? 14 : 15) * u, color: INK });
      text(ctx, 'THE RENAISSANCE · VOL. I', 7 * u, 11 * u, { font: F.rec, size: 2.2 * u, color: INK, track: 3 });
      const ih = port ? H * 0.42 : H * 0.7;
      ctx.save(); ctx.globalAlpha = 0.92; drawInsignia(ctx, W - insigniaWidth(ih) - 7 * u, H - ih - 7 * u, ih, { fill: INK }); ctx.restore();
      const body = wrap(ctx, 'Mathematics next to music, code next to cinema. A salon for the Information Age, published by the people it describes.', port ? W * 0.55 : W * 0.4, F.serif, 3 * u);
      lines(ctx, body, 7 * u, H - (port ? 30 : 22) * u, 4 * u, { font: F.serif, size: 3 * u, color: INK });
      break;
    }
    case 'computational': {                   // computational typography: letters drawn from the mask
      ground(ctx, W, H);
      const ih = H * 0.92, iw = insigniaWidth(ih), m = mask(Math.round(ih));
      const msg = 'WEENGINEERTHEFUTURE', cell = Math.max(6, Math.round(ih / 70));
      ctx.font = `${cell * 1.1}px ${F.rec}`; ctx.textBaseline = 'top'; let k = 0;
      const ox = port ? (W - iw) / 2 : W - iw - 4 * u, oy = (H - ih) / 2;
      for (let py = 0; py < ih; py += cell) for (let px = 0; px < iw; px += cell * 0.62) {
        const v = m.at(px, py); if (v < 0.4) continue;
        ctx.fillStyle = v > 0.8 ? NEON.green : '#1d6b44'; ctx.fillText(msg[k++ % msg.length], ox + px, oy + py);
      }
      const tl = port ? ['WE', 'ENGINEER', 'THE FUTURE'] : ['WE ENGINEER', 'THE FUTURE'];
      glow(ctx, NEON.green, 20);
      lines(ctx, tl, 5 * u, port ? H - 30 * u : 20 * u, 10 * u, { font: F.sig, size: 11 * u, color: BONE });
      noGlow(ctx); corner(NEON.green); break;
    }
    case 'triptych': {                        // origin / mind / body
      ground(ctx, W, H);
      const n = 3, gap = 1.5 * u;
      for (let i = 0; i < n; i++) {
        const pw = port ? W - 8 * u : (W - 8 * u - gap * 2) / 3, ph = port ? (H - 14 * u - gap * 2) / 3 : H - 14 * u;
        const px = port ? 4 * u : 4 * u + i * (pw + gap), py = port ? 4 * u + i * (ph + gap) : 4 * u;
        ctx.fillStyle = ['#0d0d0d', '#121212', '#171717'][i]; ctx.fillRect(px, py, pw, ph);
        const c = [NEON.amber, NEON.green, NEON.red][i];
        ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
        const ih = port ? ph * 1.1 : ph * 0.9;
        glow(ctx, c, 16);
        drawInsignia(ctx, px + pw * 0.5 - insigniaWidth(ih) * (0.2 + i * 0.3), py + (ph - ih) / 2, ih, { fill: null, stroke: c, lw: 1.4, layer: i === 1 ? 'all' : 'core' });
        noGlow(ctx); ctx.restore();
        text(ctx, ['I', 'II', 'III'][i], px + 2.5 * u, py + 8 * u, { font: F.sig, size: 7 * u, color: c });
        text(ctx, ['ORIGIN', 'MIND', 'BODY'][i], px + 2.5 * u, py + ph - 3 * u, { font: F.sig, size: 6 * u, color: BONE });
      }
      text(ctx, 'ORIGIN INFORMS THE MIND · THE MIND DIRECTS CREATION · CREATION TRANSFORMS REALITY', W / 2, H - 4 * u, { font: F.rec, size: (port ? 1.5 : 1.8) * u, color: BONE, align: 'center', max: W - 8 * u });
      break;
    }
    case 'bulletin': {                        // underground information bulletin
      ground(ctx, W, H, '#0a0d0a');
      const lh = 3.6 * u, c = NEON.green;
      const out = ['> TRANSMISSION 001 ........ RECEIVED', '> SOURCE ................. UNKNOWN', '> LINES .................. 05', '> STATIONS ............... 12', '', '> origin ........ [ok]', '> mind .......... [ok]', '> body .......... [ok]', '> build_future()', '', 'THERE IS ANOTHER', 'SIDE TO THIS.'];
      glow(ctx, c, 8);
      out.slice(0, 10).forEach((s, i) => text(ctx, s, 5 * u, 10 * u + i * lh, { font: F.rec, size: 2.6 * u, color: c, max: W - 10 * u }));
      out.slice(10).forEach((s, i) => text(ctx, s, 5 * u, 10 * u + 10 * lh + (i + 1) * 8.5 * u, { font: F.sig, size: 8.5 * u, color: c, max: port ? W - 10 * u : W * 0.5 }));
      noGlow(ctx);
      const ih = port ? H * 0.32 : H * 0.6; ascii(ctx, W - insigniaWidth(ih) - 5 * u, port ? H - ih - 8 * u : 8 * u, ih, c, { size: 'm', blur: 6 });
      for (let y = 0; y < H; y += 3) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, y, W, 1); }   // scanlines
      break;
    }
    case 'publishing': {                      // independent publishing: book-cover grid
      ground(ctx, W, H, '#151412');
      const cols = port ? 2 : 4, rows = port ? 3 : 2, cw = (W - 10 * u) / cols, chh = (H - 22 * u) / rows;
      for (let i = 0; i < cols * rows; i++) {
        const cx = 5 * u + (i % cols) * cw, cy = 16 * u + Math.floor(i / cols) * chh;
        ctx.fillStyle = i % 3 === 0 ? BONE : i % 3 === 1 ? '#262420' : INK; ctx.fillRect(cx + u, cy + u, cw - 2 * u, chh - 2 * u);
        const fc = i % 3 === 0 ? INK : BONE;
        drawInsignia(ctx, cx + cw * 0.25, cy + chh * 0.18, chh * 0.5, { fill: fc, layer: 'core' });
        text(ctx, ['MIND', 'ORIGIN', 'BODY', 'SIGNAL', 'ARCHIVE', 'WORKSHOP', 'EXCHANGE', 'HORIZON'][i], cx + 3 * u, cy + chh - 4 * u, { font: F.sig, size: 4 * u, color: fc });
      }
      lines(ctx, wrap(ctx, 'KNOWLEDGE BELONGS TO THOSE WHO MASTER IT.', W - 10 * u, F.sig, 6 * u), 5 * u, 10 * u, 6 * u, { font: F.sig, size: 6 * u, color: BONE });
      break;
    }
    case 'workshop': {                        // electronics and DIY engineering
      ground(ctx, W, H, '#0c1a14');
      ctx.strokeStyle = 'rgba(61,255,154,0.12)'; ctx.lineWidth = 1;
      for (let g = 0; g < W; g += 4 * u) { ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, H); ctx.stroke(); }
      for (let g = 0; g < H; g += 4 * u) { ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(W, g); ctx.stroke(); }
      traces(ctx, r, W, H, 22, 'rgba(61,255,154,0.5)', { lw: 0.5 * u, from: { x: W / 2, y: H, spread: W } });
      const ih = H * (port ? 0.5 : 0.8); glow(ctx, NEON.green, 12);
      drawInsignia(ctx, (W - insigniaWidth(ih)) / 2, port ? H * 0.24 : H * 0.1, ih, { fill: null, stroke: NEON.green, lw: 0.35 * u });
      noGlow(ctx);
      text(ctx, 'THE BLACK WORKSHOP', 5 * u, 9 * u, { font: F.sig, size: 8 * u, color: BONE });
      text(ctx, 'R1 10k · C2 100nF · U1 6502 · MAKE / UNDERSTAND / MODIFY / INVENT', 5 * u, 13 * u, { font: F.rec, size: 1.8 * u, color: NEON.green, max: W - 10 * u });
      corner(NEON.green); break;
    }
    case 'artistic': {                        // artistic manifesto: marks and fragments
      ground(ctx, W, H, BONE);
      ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = 'round';
      for (let i = 0; i < 26; i++) { ctx.lineWidth = (0.3 + r() * 2.5) * u; ctx.globalAlpha = 0.15 + r() * 0.6; ctx.beginPath(); const x0 = r() * W, y0 = r() * H; ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + (r() - 0.5) * W * 0.6, y0 + (r() - 0.5) * H * 0.4, x0 + (r() - 0.5) * W, y0 + (r() - 0.5) * H, x0 + (r() - 0.5) * W, y0 + (r() - 0.5) * H * 0.5); ctx.stroke(); }
      ctx.restore();
      const ih = H * (port ? 0.5 : 0.85); drawInsignia(ctx, port ? W * 0.1 : W * 0.06, port ? H * 0.42 : H * 0.08, ih, { fill: INK });
      shards(ctx, r, W, H, 4, NEON.red, 0.9);
      const tl = ['CULTURE', 'IS SOMETHING', 'WE CREATE.'];
      ctx.save(); ctx.translate(port ? 6 * u : W * 0.5, port ? 14 * u : 30 * u); ctx.rotate(-0.04);
      lines(ctx, tl, 0, 0, 10 * u, { font: F.sig, size: 11 * u, color: INK }); ctx.restore();
      grain(ctx, W, H, r, 0.12, INK); break;
    }
    case 'monument': {                        // black on black
      ground(ctx, W, H, '#070707');
      const ih = H * 0.9, iw = insigniaWidth(ih);
      drawInsignia(ctx, (W - iw) / 2 - 3, (H - ih) / 2 - 3, ih, { fill: '#151515' });
      drawInsignia(ctx, (W - iw) / 2 + 3, (H - ih) / 2 + 3, ih, { fill: '#000' });
      drawInsignia(ctx, (W - iw) / 2, (H - ih) / 2, ih, { fill: '#0b0b0b' });
      text(ctx, 'TRIPLE BLACKNESS.', W / 2, H * (port ? 0.93 : 0.92), { font: F.sig, size: (port ? 9 : 10) * u, color: '#1e1e1e', align: 'center' });
      break;
    }
    case 'machine': {                         // human / machine / imagination
      ground(ctx, W, H);
      const ih = H * (port ? 0.62 : 0.9), iw = insigniaWidth(ih), ox = (W - iw) / 2, oy = port ? H * 0.2 : (H - ih) / 2;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, ox + iw * 0.45, H); ctx.clip(); drawInsignia(ctx, ox, oy, ih, { fill: BONE }); ctx.restore();
      const m = mask(Math.round(ih)), cell = Math.max(5, Math.round(ih / 50)); ctx.fillStyle = NEON.cyan; glow(ctx, NEON.cyan, 6);
      for (let py = 0; py < ih; py += cell) for (let px = iw * 0.45; px < iw; px += cell) if (m.at(px, py) > 0.5) ctx.fillRect(ox + px + (r() < 0.04 ? cell * 2 : 0), oy + py, cell - 1, cell - 1);
      noGlow(ctx);
      ctx.strokeStyle = NEON.cyan; ctx.setLineDash([u, u]); ctx.beginPath(); ctx.moveTo(ox + iw * 0.45, 0); ctx.lineTo(ox + iw * 0.45, H); ctx.stroke(); ctx.setLineDash([]);
      const tl = port ? ['HUMAN /', 'MACHINE /', 'IMAGINATION'] : ['HUMAN / MACHINE /', 'IMAGINATION'];
      lines(ctx, tl, 4 * u, 10 * u, 7 * u, { font: F.sig, size: 7 * u, color: BONE });
      corner(NEON.cyan); break;
    }
    case 'invitation': {                      // a ticket into the network
      ground(ctx, W, H, '#0d0d0d');
      const tw = port ? W * 0.84 : W * 0.7, th = port ? H * 0.62 : H * 0.66, tx = (W - tw) / 2, ty = (H - th) / 2;
      ctx.fillStyle = BONE; ctx.fillRect(tx, ty, tw, th);
      ctx.fillStyle = '#0d0d0d'; for (let k = 0; k < 18; k++) { ctx.beginPath(); ctx.arc(port ? tx + (k + 0.5) * tw / 18 : tx + tw * 0.72, port ? ty + th * 0.72 : ty + (k + 0.5) * th / 18, u * 0.6, 0, Math.PI * 2); ctx.fill(); }
      text(ctx, 'TRIPLE BLACK TRANSIT · ADMIT ONE', tx + 3 * u, ty + 6 * u, { font: F.rec, size: 2.2 * u, color: INK, track: 2 });
      lines(ctx, ['JOIN THE', 'REVOLUTION.'], tx + 3 * u, ty + 18 * u, 9 * u, { font: F.sig, size: 10 * u, color: INK });
      text(ctx, 'Bring knowledge. Bring work. Leave with more of both.', tx + 3 * u, ty + 33 * u, { font: F.rec, size: 2 * u, color: INK, max: port ? tw - 6 * u : tw * 0.66 });
      const ih = port ? th * 0.22 : th * 0.7;
      drawInsignia(ctx, port ? tx + tw / 2 - insigniaWidth(ih) / 2 : tx + tw * 0.76, port ? ty + th * 0.76 : ty + th * 0.15, ih, { fill: INK });
      barcode(ctx, r, tx + 3 * u, ty + th - 8 * u, port ? tw * 0.4 : tw * 0.3, 4 * u, INK);
      break;
    }
  }
  noGlow(ctx);
}

// ── procedural composition ──────────────────────────────────────────────────
// A new picture from the identity rules for any seed: a ground, a foundation colour, the
// insignia in one of its treatments, shards, traces, bars and a statement.
export const STATEMENTS = [
  'KNOWLEDGE IS A FORM OF INDEPENDENCE.', 'THE MACHINE IS NOT A MYSTERY.', 'WE INHERIT HISTORY. WE ENGINEER WHAT COMES NEXT.',
  'MEMORY IS INFRASTRUCTURE.', 'READ THE SYSTEM.', 'OWN THE RAILS.', 'CULTURE IS SOMETHING WE CREATE.', 'MAKE IT HOLD.',
  'BLACKNESS IS AN ORIGIN OF THOUGHT.', 'THE FUTURE IS NOT INHERITED. IT IS ENGINEERED.'
];
export function compose(ctx, W, H, seed) {
  const r = rng(seed), u = Math.min(W, H) / 100;
  const colors = [NEON.green, NEON.amber, NEON.red, NEON.cyan];
  const c = colors[Math.floor(r() * colors.length)];
  const light = r() < 0.3;
  ground(ctx, W, H, light ? BONE : INK);
  const fg = light ? INK : BONE;
  shards(ctx, r, W, H, 3 + Math.floor(r() * 5), light ? '#d6d2c6' : '#141414');
  const ih = H * (0.5 + r() * 0.45), iw = insigniaWidth(ih), ix = r() * Math.max(1, W - iw), iy = H - ih * (0.85 + r() * 0.15);
  const style = Math.floor(r() * 4);
  if (style === 0) drawInsignia(ctx, ix, iy, ih, { fill: fg });
  else if (style === 1) { glow(ctx, c, 18); drawInsignia(ctx, ix, iy, ih, { fill: null, stroke: c, lw: 1.5 }); noGlow(ctx); }
  else if (style === 2) ascii(ctx, ix, iy, ih, c, { size: 'm', blur: light ? 0 : 8 });
  else { const m = mask(Math.round(ih)), cell = Math.max(5, Math.round(ih / 40)); ctx.fillStyle = c; for (let py = 0; py < ih; py += cell) for (let px = 0; px < iw; px += cell) if (m.at(px, py) > 0.5) ctx.fillRect(ix + px, iy + py, cell - 1, cell - 1); }
  traces(ctx, r, W, H, 3 + Math.floor(r() * 6), c, { lw: Math.max(1, 0.35 * u), from: { x: ix + iw / 2, y: H, spread: W * 0.6 } });
  bars(ctx, 4 * u, 4 * u, 6 * u, c);
  const s = STATEMENTS[Math.floor(r() * STATEMENTS.length)];
  const size = (W > H ? 6 : 7) * u;
  lines(ctx, wrap(ctx, s, W * 0.6, F.sig, size), 4 * u, 18 * u, size * 0.95, { font: F.sig, size, color: fg });
  text(ctx, `COMPOSITION ${String(seed).padStart(4, '0')}`, W - 4 * u, H - 4 * u, { font: F.rec, size: 2 * u, color: c, align: 'right' });
  if (!light) for (let y = 0; y < H; y += 3) { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, y, W, 1); }
}

export const FONTS = ['VT323', 'Geist Mono', 'Instrument Serif'];
