// Title sequences and posters for the venues in the network.
//
// Each venue gets an original sequence built only from its title, its colour and a mood:
// no characters, no story, no world details. `draw(ctx, W, H, t)` is a pure function of time,
// so the same code renders the playing sequence and, at its last frame, the poster.

import { VENUES } from '../../data/tripleblack.mjs';

const V = Object.fromEntries(VENUES.map(v => [v.id, v]));
export const DURATION = 8;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = p => 1 - Math.pow(1 - clamp(p), 3);
const io = p => { p = clamp(p); return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };
const rnd = seed => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const MONO = '"Geist Mono", ui-monospace, monospace';
const SANS = '"Inter Tight", system-ui, sans-serif';

function fit(ctx, text, font, maxW, size) {
  ctx.font = font.replace('$', size);
  const w = ctx.measureText(text).width;
  return w > maxW ? size * maxW / w : size;
}
function tracked(ctx, text, x, y, track, align = 'center') {
  const ws = [...text].map(c => ctx.measureText(c).width);
  const total = ws.reduce((a, b) => a + b, 0) + track * (text.length - 1);
  let cx = align === 'center' ? x - total / 2 : x;
  [...text].forEach((c, i) => { ctx.fillText(c, cx, y); cx += ws[i] + track; });
  return total;
}
function caption(ctx, W, H, v, t, color, start = 5.2) {
  const a = clamp((t - start) / 0.8);
  if (a <= 0) return;
  const s = Math.min(W, H);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `${Math.max(12, s * 0.032)}px ${MONO}`;
  ctx.fillText(v.question.toUpperCase(), W / 2, H * 0.7);
  ctx.globalAlpha = a * 0.6; ctx.font = `${Math.max(10, s * 0.022)}px ${MONO}`;
  ctx.fillText(`${v.status} · TRIPLE BLACK /// ${v.place.toUpperCase()}`, W / 2, H * 0.92);
  ctx.restore();
}

const SEQ = {
  // A line of light opens into a screen; the title resolves out of glare.
  lucid(ctx, W, H, t, v) {
    const s = Math.min(W, H), c = v.color;
    ctx.fillStyle = '#040508'; ctx.fillRect(0, 0, W, H);
    const open = io((t - 0.4) / 2.2), lw = W * 0.8 * ease(t / 1.4);
    const bh = H * 0.42 * open;
    const g = ctx.createLinearGradient(0, H / 2 - bh / 2, 0, H / 2 + bh / 2);
    g.addColorStop(0, 'rgba(214,230,255,0)'); g.addColorStop(0.5, `rgba(214,230,255,${0.16 * open})`); g.addColorStop(1, 'rgba(214,230,255,0)');
    ctx.fillStyle = g; ctx.fillRect(W / 2 - lw / 2, H / 2 - bh / 2, lw, bh);
    ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 18; ctx.fillRect(W / 2 - lw / 2, H / 2 - 1, lw, 2); ctx.shadowBlur = 0;
    const r = rnd(7);
    for (let i = 0; i < 90; i++) { const px = W / 2 + (r() - 0.5) * lw, py = H / 2 + (r() - 0.5) * bh, tw = 0.4 + 0.6 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(214,230,255,${0.35 * tw * open})`; ctx.fillRect(px + Math.sin(t * 0.3 + i) * 6, py - ((t * 4 + i) % 20), 1.5, 1.5); }
    const ta = clamp((t - 2.6) / 1.6), size = fit(ctx, 'L U C I D', `$px ${SANS}`, W * 0.8, s * 0.2);
    ctx.save(); ctx.globalAlpha = ta; ctx.fillStyle = '#eef4ff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 ${size}px ${SANS}`; ctx.shadowColor = c; ctx.shadowBlur = 60 * (1 - ta) + 14;
    tracked(ctx, v.name, W / 2, H / 2 - s * 0.02, size * 0.5 * (1.4 - ta * 0.4));
    ctx.restore();
    caption(ctx, W, H, v, t, c);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H * 0.07); ctx.fillRect(0, H * 0.93, W, H * 0.07);
  },
  // A videotape playing in a room of televisions: tracking errors, a title that won't hold still.
  wilted(ctx, W, H, t, v) {
    const s = Math.min(W, H), c = v.color, r = rnd((t * 30) | 0);
    ctx.fillStyle = '#060806'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 1400; i++) { const v2 = r(); ctx.fillStyle = `rgba(166,255,178,${v2 * 0.08})`; ctx.fillRect(r() * W, r() * H, 2, 2); }
    const roll = ((t * 0.13) % 1) * H;
    ctx.fillStyle = 'rgba(166,255,178,0.06)'; ctx.fillRect(0, roll, W, H * 0.08);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, roll + H * 0.08, W, 3);
    ctx.font = `${Math.max(14, s * 0.045)}px "VT323", monospace`; ctx.fillStyle = '#e8ffe9'; ctx.textBaseline = 'top';
    ctx.fillText(t % 1 < 0.6 || t > 6 ? 'PLAY ▶' : '', W * 0.06, H * 0.08);
    const tc = Math.floor(t * 30), ts = `00:00:${String(Math.floor(tc / 30)).padStart(2, '0')}:${String(tc % 30).padStart(2, '0')}`;
    ctx.textAlign = 'right'; ctx.fillText(ts, W * 0.94, H * 0.08); ctx.textAlign = 'left';
    const ta = clamp((t - 1.6) / 1.2);
    if (ta > 0) {
      const size = fit(ctx, v.name, `$px "VT323", monospace`, W * 0.8, s * 0.26);
      ctx.font = `${size}px "VT323", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const jit = (t < 6 && r() < 0.15) ? (r() - 0.5) * s * 0.06 : 0;
      const split = 4 + Math.sin(t * 9) * 3 + (jit ? 10 : 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = ta * 0.85;
      ctx.fillStyle = '#ff3b3b'; ctx.fillText(v.name, W / 2 - split + jit, H * 0.46);
      ctx.fillStyle = '#3ad7ff'; ctx.fillText(v.name, W / 2 + split + jit, H * 0.46);
      ctx.fillStyle = '#ecf5ea'; ctx.fillText(v.name, W / 2 + jit, H * 0.46);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { const y = H * 0.46 + (r() - 0.5) * size; ctx.drawImage(ctx.canvas, 0, y * (ctx.canvas.height / H), ctx.canvas.width, 3, (r() - 0.5) * 20, y, W, 3); }
    }
    for (let y = 0; y < H; y += 3) { ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(0, y, W, 1); }
    caption(ctx, W, H, v, t, c);
  },
  // Rain on a shop window at night; a name set in type, one letter at a time.
  audrey(ctx, W, H, t, v) {
    const s = Math.min(W, H), c = v.color;
    const g = ctx.createRadialGradient(W * 0.68, H * 0.38, 0, W * 0.68, H * 0.38, s * 0.9);
    g.addColorStop(0, '#3a2410'); g.addColorStop(0.5, '#160d06'); g.addColorStop(1, '#070403');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const r = rnd(11);
    for (let i = 0; i < 16; i++) { const x = r() * W, y = r() * H * 0.8, rr = s * (0.02 + r() * 0.05); ctx.fillStyle = `rgba(255,190,110,${0.05 + r() * 0.08})`; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(190,210,235,0.22)'; ctx.lineWidth = 1;
    for (let i = 0; i < 120; i++) { const x = (r() * W * 1.2 + t * 30) % (W * 1.1), y = ((r() * H + t * (180 + r() * 120)) % (H * 1.1)) - 20; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 16); ctx.stroke(); }
    const n = Math.floor(clamp((t - 1) / 2.4) * v.name.length);
    const size = fit(ctx, v.name, `$px "Instrument Serif", serif`, W * 0.75, s * 0.24);
    ctx.font = `${size}px "Instrument Serif", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f6e7c8'; ctx.shadowColor = 'rgba(255,190,110,0.6)'; ctx.shadowBlur = 24;
    const shown = v.name.slice(0, n), full = ctx.measureText(v.name).width;
    ctx.textAlign = 'left'; ctx.fillText(shown, W / 2 - full / 2, H * 0.44); ctx.shadowBlur = 0;
    if (t > 3.6) { ctx.fillStyle = c; ctx.fillRect(W / 2 - full / 2, H * 0.44 + size * 0.42, full * ease((t - 3.6) / 1.2), 2); }
    if (t > 4.6) { ctx.globalAlpha = clamp((t - 4.6) / 0.8); ctx.font = `italic ${s * 0.04}px "Instrument Serif", serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#e8d6b4'; ctx.fillText('an independent bookshop', W / 2, H * 0.58); ctx.globalAlpha = 1; }
    caption(ctx, W, H, v, t, c, 5.6);
  },
  // A crystal turning in the dark, splitting white light into a spectrum; the title in its light.
  crystal(ctx, W, H, t, v) {
    const s = Math.min(W, H), c = v.color;
    ctx.fillStyle = '#020305'; ctx.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.42, R = s * 0.2, a = t * 0.5;
    const pts = []; for (let i = 0; i < 6; i++) { const ang = a + i * Math.PI / 3; pts.push([Math.cos(ang), Math.sin(ang)]); }
    const top = [cx, cy - R * 1.5], bot = [cx, cy + R * 1.2];
    const ring = pts.map(([x, z]) => [cx + x * R, cy + z * R * 0.25]);
    const spec = ['#ff4d4d', '#ffb000', '#fff15a', '#3dff9a', '#3ad7ff'];
    const reveal = clamp(t / 2);
    spec.forEach((col, i) => { ctx.strokeStyle = col; ctx.globalAlpha = 0.5 * reveal; ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(W * (0.15 + i * 0.17) + Math.sin(t + i) * 10, H); ctx.stroke(); });
    ctx.globalAlpha = reveal; ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.shadowColor = c; ctx.shadowBlur = 16;
    for (const p of ring) { ctx.beginPath(); ctx.moveTo(...top); ctx.lineTo(...p); ctx.lineTo(...bot); ctx.stroke(); }
    ctx.beginPath(); ring.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = 'rgba(191,246,255,0.08)'; ctx.beginPath(); ctx.moveTo(...top); ring.forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    const ta = clamp((t - 2.8) / 1.4), size = fit(ctx, v.name, `800 $px ${SANS}`, W * 0.8, s * 0.13);
    ctx.font = `800 ${size}px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    spec.forEach((col, i) => { ctx.globalAlpha = ta * 0.35; ctx.fillStyle = col; tracked(ctx, v.name, W / 2 + (i - 2) * 3 * (1 - ta + 0.2), H * 0.78 - s * 0.1, size * 0.35); });
    ctx.globalAlpha = ta; ctx.fillStyle = '#f2fdff'; tracked(ctx, v.name, W / 2, H * 0.78 - s * 0.1, size * 0.35); ctx.globalAlpha = 1;
    caption(ctx, W, H, v, t, c, 5.4);
  },
  // Petals fall and gather into the title, under lanterns.
  petals(ctx, W, H, t, v) {
    const s = Math.min(W, H), c = v.color;
    ctx.fillStyle = '#0d0608'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) { const lx = W * (0.1 + i * 0.2), ly = H * 0.1; const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, s * 0.12); g.addColorStop(0, 'rgba(255,176,0,0.5)'); g.addColorStop(1, 'rgba(255,176,0,0)'); ctx.fillStyle = g; ctx.fillRect(lx - s * 0.12, ly - s * 0.12, s * 0.24, s * 0.24); ctx.fillStyle = '#ffb000'; ctx.beginPath(); ctx.ellipse(lx, ly, s * 0.012, s * 0.018, 0, 0, 7); ctx.fill(); }
    const key = `${W}x${H}`;
    SEQ.petals.cache ??= {};
    let T = SEQ.petals.cache[key];
    if (!T) {
      const off = document.createElement('canvas'); off.width = W; off.height = H; const o = off.getContext('2d');
      const size = fit(o, v.name, `800 $px ${SANS}`, W * 0.86, s * 0.15);
      o.font = `800 ${size}px ${SANS}`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff'; o.fillText(v.name, W / 2, H * 0.45);
      const d = o.getImageData(0, 0, W, H).data, pts = [], step = Math.max(3, Math.round(s / 140));
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
      const r = rnd(5); T = SEQ.petals.cache[key] = pts.map(p => ({ p, x0: r() * W, y0: -r() * H * 0.6, d: r() * 1.2, rot: r() * 6 }));
    }
    for (const q of T) {
      const p = io((t - 0.6 - q.d) / 2.6), sway = Math.sin(t * 1.3 + q.rot) * 30 * (1 - p);
      const x = q.x0 + (q.p[0] - q.x0) * p + sway, y = q.y0 + (q.p[1] - q.y0) * p + (1 - p) * t * 40;
      ctx.fillStyle = p > 0.98 ? '#ffe3e7' : c; ctx.save(); ctx.translate(x, y); ctx.rotate(q.rot + t * (1 - p)); ctx.beginPath(); ctx.ellipse(0, 0, s * 0.006, s * 0.0035, 0, 0, 7); ctx.fill(); ctx.restore();
    }
    caption(ctx, W, H, v, t, c, 5.4);
  },
  // Gears turn; a row of symbols cycles until each one locks into a letter.
  steamweaver(ctx, W, H, t, v) {
    const s = Math.min(W, H), c = v.color;
    ctx.fillStyle = '#100a04'; ctx.fillRect(0, 0, W, H);
    const gear = (x, y, r, teeth, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); for (let i = 0; i < teeth * 2; i++) { const ang = i * Math.PI / teeth, rr = i % 2 ? r : r * 1.14; ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); } ctx.closePath(); ctx.fillStyle = 'rgba(216,165,74,0.22)'; ctx.fill(); ctx.strokeStyle = 'rgba(216,165,74,0.55)'; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, 7); ctx.fillStyle = '#100a04'; ctx.fill(); ctx.restore(); };
    gear(W * 0.12, H * 0.2, s * 0.16, 14, t * 0.4); gear(W * 0.3, H * 0.08, s * 0.09, 9, -t * 0.62); gear(W * 0.88, H * 0.82, s * 0.2, 16, -t * 0.3); gear(W * 0.7, H * 0.95, s * 0.1, 10, t * 0.48);
    const G = '◇△○□⊕⌖⋈⌘✦⊗', name = v.name;
    const size = fit(ctx, name, `$px ${MONO}`, W * 0.84, s * 0.1);
    ctx.font = `${size}px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const cw = ctx.measureText('M').width * 1.15, x0 = W / 2 - (name.length - 1) * cw / 2;
    [...name].forEach((ch, i) => {
      const lock = 1.2 + i * 0.35, locked = t > lock;
      ctx.fillStyle = locked ? '#f5d9a0' : c; ctx.shadowColor = c; ctx.shadowBlur = locked ? 14 : 4;
      ctx.fillText(locked ? ch : G[Math.floor(t * 12 + i * 3) % G.length], x0 + i * cw, H * 0.45);
    });
    ctx.shadowBlur = 0;
    caption(ctx, W, H, v, t, c, 5.4);
  },
  // Speed lines, racing stripes, a name that arrives at full throttle.
  agency(ctx, W, H, t, v) {
    const s = Math.min(W, H), pink = v.color, yel = '#ffe11a';
    ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, W, H);
    const r = rnd(3);
    for (let i = 0; i < 60; i++) { const y = r() * H, len = W * (0.1 + r() * 0.4), sp = 1.5 + r() * 3, x = ((r() * W - t * W * sp * 0.4) % (W + len) + W + len) % (W + len) - len; ctx.fillStyle = `rgba(232,230,223,${0.04 + r() * 0.1})`; ctx.fillRect(x, y, len, 1 + r() * 2); }
    const sw = ease((t - 0.5) / 0.8);
    ctx.fillStyle = yel; ctx.fillRect(0, H * 0.66, W * sw, s * 0.02); ctx.fillRect(W * (1 - sw), H * 0.69, W * sw, s * 0.008);
    const p = clamp((t - 1.4) / 0.5), size = fit(ctx, v.name, `800 italic $px ${SANS}`, W * 0.86, s * 0.2);
    ctx.font = `800 italic ${size}px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const x = W / 2 + (1 - ease(p)) * W;
    for (let k = 5; k >= 0; k--) { ctx.globalAlpha = (k ? 0.12 : 1) * (p > 0 ? 1 : 0); ctx.fillStyle = pink; ctx.shadowColor = pink; ctx.shadowBlur = k ? 0 : 30; tracked(ctx, v.name, x + k * 40 * (1 - p + 0.05), H * 0.46, size * 0.08); }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    const sq = s * 0.025;
    for (let i = 0; i < W / sq; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { ctx.fillStyle = 'rgba(232,230,223,0.6)'; ctx.fillRect(i * sq, H * 0.86 + j * sq, sq, sq); }
    caption(ctx, W, H, v, t, yel, 4);
  }
};

export function drawSequence(id, ctx, W, H, t) { SEQ[id](ctx, W, H, Math.min(t, DURATION), V[id]); }
export function drawPoster(id, ctx, W, H) { SEQ[id](ctx, W, H, DURATION, V[id]); }

// ── the intro: what plays on a venue's screen ──────────────────────────────────
// A film leader counting down, a card, the title sequence, then the public teaser in words:
// atmosphere, themes, the question. Drawn as text characters, like everything down here.
// Uses only the venue's public fields.
export const INTRO = 38;
const RAMP = ' .\'`^",:;-~=+*cxoa#%@';
let SRC = null;
function asciify(ctx, W, H, cols, draw, tint) {
  const rows = Math.max(8, Math.round(cols * H / W * 0.55));
  if (!SRC || SRC.width !== cols || SRC.height !== rows) { SRC = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(cols, rows) : Object.assign(document.createElement('canvas'), { width: cols, height: rows }); }
  const x = SRC.getContext('2d', { willReadFrequently: true });
  draw(x, cols, rows);
  const d = x.getImageData(0, 0, cols, rows).data, cw = W / cols, ch = H / rows;
  ctx.font = `${Math.ceil(ch * 1.02)}px ${MONO}`; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const k = (j * cols + i) * 4, r = d[k], g = d[k + 1], b = d[k + 2], L = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
    if (L < 0.06) continue;
    const ch2 = RAMP[Math.min(RAMP.length - 1, Math.floor(L * RAMP.length))];
    ctx.fillStyle = tint ? `rgba(${tint},${Math.min(1, 0.35 + L)})` : `rgb(${Math.min(255, r * 1.3) | 0},${Math.min(255, g * 1.3) | 0},${Math.min(255, b * 1.3) | 0})`;
    ctx.fillText(ch2, i * cw, j * ch);
  }
}
function words(ctx, W, H, text, y, size, color, a = 1, font = MONO) {
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const s = fit(ctx, text, `$px ${font}`, W * 0.86, size); ctx.font = `${s}px ${font}`; ctx.shadowColor = color; ctx.shadowBlur = 10;
  ctx.fillText(text, W / 2, y); ctx.restore();
}
export function drawIntro(id, ctx, W, H, t) {
  const v = V[id], c = v.color, s = Math.min(W, H), cols = Math.max(48, Math.min(140, Math.round(W / 7)));
  t = ((t % INTRO) + INTRO) % INTRO;
  ctx.fillStyle = '#030303'; ctx.fillRect(0, 0, W, H);
  if (t < 4.5) {
    // the leader: a sweep round a circle and a number counting down
    const n = 5 - Math.floor(t / 0.9), k = (t % 0.9) / 0.9;
    asciify(ctx, W, H, cols, (x, w, h) => {
      x.fillStyle = '#111'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#5a5a5a'; x.beginPath(); x.moveTo(w / 2, h / 2); x.arc(w / 2, h / 2, w, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); x.fill();
      x.strokeStyle = '#ddd'; x.lineWidth = 1; x.beginPath(); x.arc(w / 2, h / 2, h * 0.42, 0, 7); x.stroke(); x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke();
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${h * 0.7}px ${SANS}`; if (n > 0) x.fillText(String(n), w / 2, h / 2 + 1);
    }, '232,226,214');
  } else if (t < 7.5) {
    const a = clamp((t - 4.6) / 0.6) * clamp((7.4 - t) / 0.5);
    asciify(ctx, W, H, cols, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.globalAlpha = a; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${h * 0.22}px ${SANS}`; x.fillText('TRIPLE BLACK', w / 2, h * 0.45); x.font = `${h * 0.1}px ${MONO}`; x.fillText('PRESENTS', w / 2, h * 0.66); x.globalAlpha = 1; }, '255,214,150');
  } else if (t < 16) {
    asciify(ctx, W, H, cols, (x, w, h) => SEQ[id](x, w, h, Math.min(DURATION, (t - 7.5) * 1.05), { ...v, question: '', status: '', place: '' }));
  } else {
    // the teaser, in words, over dust in the projector light
    asciify(ctx, W, H, cols, (x, w, h) => {
      x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const r = rnd(3);
      for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,255,255,${0.15 + 0.25 * Math.sin(t + i)})`; x.fillRect((r() * w + t * (2 + r() * 3)) % w, (r() * h + Math.sin(t * 0.5 + i) * 3 + h) % h, 1, 1); }
    }, '200,200,200');
    const lines = v.atmosphere.split(/(?<=\.)\s+/).filter(Boolean);
    const T = t - 16, per = 3.4;
    lines.forEach((l, i) => { const a = clamp((T - i * per) / 0.6) * clamp((lines.length * per + 0.5 - T) / 0.6); if (a > 0) words(ctx, W, H, l, H * (0.36 + i * 0.1), s * 0.05, '#f2ead8', a, '"Instrument Serif", serif'); });
    const T2 = T - lines.length * per - 0.6;
    if (T2 > 0 && T2 < 4.2) words(ctx, W, H, v.themes.map(x => x.toUpperCase()).join('   ·   '), H * 0.5, s * 0.055, c, clamp(T2 / 0.6) * clamp((4.2 - T2) / 0.5));
    const T3 = T2 - 4.4;
    if (T3 > 0) {
      words(ctx, W, H, v.name, H * 0.3, s * 0.12, c, clamp(T3 / 0.8), SANS);
      words(ctx, W, H, v.question.toUpperCase(), H * 0.55, s * 0.06, '#ffffff', clamp((T3 - 1) / 0.8));
      words(ctx, W, H, `${v.status} · ${v.place.toUpperCase()} · TRIPLE BLACK`, H * 0.8, s * 0.03, '#a89a80', clamp((T3 - 2) / 0.8));
    }
  }
  // the edge of the frame: a little gate weave and vignette
  const g = ctx.createRadialGradient(W / 2, H / 2, s * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
