// A station you can stand in: the scene renderer for TRIPLE BLACK.
//
// Scenes are ASCII pixel art: every cell is a block of colour with a character on top.
// Two layers (the wall and what stands in front of it) are pre-rendered once per size;
// each frame only composes them with a pan offset, then draws the living parts on top:
// boards that flip, screens that type, sparks, rain, people walking the platform.
//
// Drag, swipe, scroll sideways or use the arrow keys to walk along the platform.

import { figure, kinds } from './people.mjs';

const ALPHA = [...Array(92)].map((_, i) => String.fromCharCode(35 + i)).filter(c => !'\\`|'.includes(c)).join('');
const RAMP = " .:-=+*#%@";
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = seed => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

function decode(L, cols, rows) {
  const idx = new Int16Array(cols * rows).fill(-1);
  L.colors.forEach((r, y) => {
    let x = 0;
    for (const run of r.split('|')) {
      const n = parseInt(run.slice(1), 36);
      idx.fill(run[0] === ' ' ? -1 : ALPHA.indexOf(run[0]), y * cols + x, y * cols + x + n);
      x += n;
    }
  });
  return { idx, pal: L.palette.map(h => hex('#' + h)), chars: L.chars };
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return c;
}

// The pixel layer: one pixel per cell, scaled up without smoothing.
function pixels(D, cols, rows) {
  const c = canvas(cols, rows), x = c.getContext('2d');
  const img = x.createImageData(cols, rows);
  for (let i = 0; i < D.idx.length; i++) {
    const k = D.idx[i]; if (k < 0) continue;
    const p = D.pal[k];
    img.data[i * 4] = p[0] * 0.62; img.data[i * 4 + 1] = p[1] * 0.62; img.data[i * 4 + 2] = p[2] * 0.62; img.data[i * 4 + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return c;
}

let advance = 0;
function glyphFont(ch) { return `${Math.round(ch * 0.94)}px "Geist Mono", ui-monospace, monospace`; }

// The glyph layer: one string per row and colour, drawn once at the current cell size.
function glyphs(D, cols, rows, cw, ch, dpr) {
  const c = canvas(cols * cw * dpr, rows * ch * dpr), x = c.getContext('2d');
  x.scale(dpr, dpr);
  x.font = glyphFont(ch); x.textBaseline = 'top';
  const adv = x.measureText('M').width;
  const sx = cw / adv;
  const fg = D.pal.map(p => `rgb(${Math.min(255, p[0] * 1.55 + 18) | 0},${Math.min(255, p[1] * 1.55 + 18) | 0},${Math.min(255, p[2] * 1.55 + 18) | 0})`);
  const row = new Array(cols);
  for (let y = 0; y < rows; y++) {
    const chars = D.chars[y];
    const by = new Map();
    for (let i = 0; i < cols; i++) { const k = D.idx[y * cols + i]; if (k >= 0 && chars[i] !== ' ') { if (!by.has(k)) by.set(k, []); by.get(k).push(i); } }
    for (const [k, xs] of by) {
      row.fill(' ');
      for (const i of xs) row[i] = chars[i];
      x.save(); x.translate(0, y * ch + ch * 0.02); x.scale(sx, 1);
      x.fillStyle = fg[k]; x.fillText(row.join('').trimEnd(), 0, 0);
      x.restore();
    }
  }
  return c;
}

export class Scene {
  constructor(host, data, { feed = {}, reduce = false } = {}) {
    this.host = host; this.d = data; this.feed = feed; this.reduce = reduce;
    this.cv = host.querySelector('canvas.sc-canvas');
    this.ctx = this.cv.getContext('2d');
    this.back = decode(data.back, data.cols, data.rows);
    this.front = data.front ? decode(data.front, data.cols, data.rows) : null;
    this.pixB = pixels(this.back, data.cols, data.rows);
    this.pixF = this.front ? pixels(this.front, data.cols, data.rows) : null;
    this.pan = 0; this.vel = 0; this.mx = 0; this.my = 0;
    this.shift = 0; this.zoom = 1; this.dim = 0;          // driven by the transit
    this.t0 = performance.now();
    this.spots = [...host.querySelectorAll('.sc-spot')];
    this.state = {};
    this.walkers = this.makeWalkers();
    this.resize();
    this.pan = clamp(data.focus * this.cw - this.vw / 2, 0, this.maxPan);
    this.bind();
    new ResizeObserver(() => this.resize()).observe(host);
    this.visible = true;
    new IntersectionObserver(es => { this.visible = es[0].isIntersecting; }).observe(host);
    const loop = now => { requestAnimationFrame(loop); if (this.visible && !document.hidden) this.frame(now); };
    requestAnimationFrame(loop);
  }

  resize() {
    const r = this.host.getBoundingClientRect();
    const vw = Math.max(1, r.width), vh = Math.max(1, r.height);
    if (vw === this.vw && vh === this.vh) return;
    this.vw = vw; this.vh = vh;
    const { cols, rows } = this.d;
    // On a tall phone screen the platform takes the middle of the screen, so more of it shows.
    const tall = vw / vh < 0.8;
    let ch = vh * (tall ? 0.6 : 1) / rows, cw = ch * 6 / 11;
    if (cols * cw < vw) { const k = vw / (cols * cw); cw *= k; ch *= k; }
    this.cw = cw; this.ch = ch;
    this.sw = cols * cw; this.sh = rows * ch;
    this.yo = tall ? vh * 0.17 : (vh - this.sh) / 2;
    this.maxPan = Math.max(0, this.sw - vw);
    const dprMax = Math.min(window.devicePixelRatio || 1, 2);
    let gd = dprMax; while (this.sw * this.sh * gd * gd > 12e6 && gd > 0.6) gd *= 0.85;
    this.gB = glyphs(this.back, cols, rows, cw, ch, gd);
    this.gF = this.front ? glyphs(this.front, cols, rows, cw, ch, gd) : null;
    this.dpr = dprMax;
    this.cv.width = Math.round(vw * this.dpr); this.cv.height = Math.round(vh * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.font = glyphFont(ch);
    this.adv = this.ctx.measureText('M').width;
    this.pan = clamp(this.pan, 0, this.maxPan);
    this.host.style.setProperty('--sc-cw', `${cw}px`);
    this.host.classList.toggle('sc-pans', this.maxPan > 4);
  }

  bind() {
    const h = this.host;
    let down = null, last = 0, lt = 0;
    h.addEventListener('pointerdown', e => {
      if (e.target.closest('a,button')) return;
      down = { x: e.clientX, y: e.clientY, pan: this.pan, moved: false }; last = e.clientX; lt = performance.now(); this.vel = 0;
    });
    addEventListener('pointermove', e => {
      if (h.contains(e.target) || down) {
        const r = h.getBoundingClientRect();
        this.mx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1);
        this.my = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1);
      }
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!down.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) { down.moved = true; h.setPointerCapture?.(e.pointerId); h.classList.add('sc-drag'); }
      if (down.moved) {
        this.pan = clamp(down.pan - dx, 0, this.maxPan);
        const now = performance.now(); this.vel = (last - e.clientX) / Math.max(8, now - lt) * 16; last = e.clientX; lt = now;
      }
    });
    const up = () => { if (down?.moved) h.classList.remove('sc-drag'); down = null; };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    h.addEventListener('wheel', e => {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!dx || this.maxPan < 4) return;
      const next = clamp(this.pan + dx, 0, this.maxPan);
      if (next !== this.pan) { e.preventDefault(); this.pan = next; this.vel = 0; }
    }, { passive: false });
    h.addEventListener('keydown', e => {
      if (e.target !== h) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); this.walk(e.key === 'ArrowRight' ? 1 : -1); }
    });
    h.querySelectorAll('[data-walk]').forEach(b => b.addEventListener('click', () => this.walk(+b.dataset.walk)));
  }

  walk(dir) { this.vel = dir * Math.max(14, this.vw / 40); }

  frame(now) {
    const t = Math.max(0, (now - this.t0) / 1000);
    if (Math.abs(this.vel) > 0.1 && !this.reduce) { this.pan = clamp(this.pan + this.vel, 0, this.maxPan); this.vel *= 0.92; }
    else if (this.reduce && Math.abs(this.vel) > 0.1) { this.pan = clamp(this.pan + this.vel * 12, 0, this.maxPan); this.vel = 0; }
    const x = this.ctx, { vw, vh } = this;
    const px = this.reduce ? 0 : this.mx, py = this.reduce ? 0 : this.my;
    this.ox = -this.pan + this.shift - px * 8;
    this.oy = this.yo - py * 4;
    x.save();
    x.fillStyle = '#030303'; x.fillRect(0, 0, vw, vh);
    if (this.zoom !== 1) { x.translate(vw / 2, vh / 2); x.scale(this.zoom, this.zoom); x.translate(-vw / 2, -vh / 2); }
    x.imageSmoothingEnabled = false;
    x.drawImage(this.pixB, this.ox, this.oy, this.sw, this.sh);
    x.imageSmoothingEnabled = true;
    x.drawImage(this.gB, this.ox, this.oy, this.sw, this.sh);
    this.life(t);
    this.people(t);
    if (this.pixF) {
      const fo = -this.pan * 1.18 + this.shift * 1.18 - px * 22;
      x.imageSmoothingEnabled = false;
      x.drawImage(this.pixF, fo, this.oy, this.sw, this.sh);
      x.imageSmoothingEnabled = true;
      x.drawImage(this.gF, fo, this.oy, this.sw, this.sh);
    }
    x.restore();
    if (this.dim > 0) { x.fillStyle = `rgba(0,0,0,${this.dim})`; x.fillRect(0, 0, vw, vh); }
    for (const s of this.spots) {
      const sx = (+s.dataset.x) * this.cw + this.ox, sy = (+s.dataset.y) * this.ch + this.oy;
      const flip = sx > vw * 0.62;
      s.classList.toggle('flip', flip);
      s.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)${flip ? ' translateX(-100%)' : ''}`;
      s.classList.toggle('off', sx < -40 || sx > vw + 40 || this.shift !== 0);
    }
    // labels that would land on top of each other: the later one keeps its dot, drops its words
    const shown = [];
    for (const s of this.spots) {
      if (s.classList.contains('off')) { s.classList.remove('quiet'); continue; }
      s._w ??= (s.querySelector('span')?.offsetWidth ?? 80) + 26;
      const sx = (+s.dataset.x) * this.cw + this.ox, sy = (+s.dataset.y) * this.ch + this.oy, flip = s.classList.contains('flip');
      const b = [flip ? sx - s._w : sx - 12, sy - 18, flip ? sx + 12 : sx + s._w, sy + 18];
      const hit = shown.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) || b[0] < 4 || b[2] > vw - 4;
      s.classList.toggle('quiet', hit);
      if (!hit) shown.push(b);
    }
    this.host.style.setProperty('--sc-p', this.maxPan ? (this.pan / this.maxPan).toFixed(3) : '0.5');
  }

  // ── drawing helpers in scene cells ────────────────────────────────────────────
  put(cx, cy, chr, col, a = 1, bg = 0.4) {
    const x = this.ctx, sx = cx * this.cw + this.ox, sy = cy * this.ch + this.oy;
    if (sx < -this.cw || sx > this.vw || sy < -this.ch || sy > this.vh) return;
    if (bg) { x.fillStyle = rgba(col, a * bg); x.fillRect(sx, sy, this.cw + 0.5, this.ch + 0.5); }
    if (chr !== ' ') {
      x.fillStyle = rgba(col.map(v => Math.min(255, v * 1.3 + 30)), a);
      x.save(); x.translate(sx, sy + this.ch * 0.02); x.scale(this.cw / this.adv, 1); x.fillText(chr, 0, 0); x.restore();
    }
  }
  text(cx, cy, s, col, a = 1, bg = 0.25) { for (let i = 0; i < s.length; i++) this.put(cx + i, cy, s[i], col, a, s[i] === ' ' ? 0 : bg); }
  fill(b, col, a) { const x = this.ctx; x.fillStyle = rgba(col, a); x.fillRect(b[0] * this.cw + this.ox, b[1] * this.ch + this.oy, b[2] * this.cw, b[3] * this.ch); }

  // ── the living parts ──────────────────────────────────────────────────────────
  life(t) {
    const x = this.ctx;
    x.font = glyphFont(this.ch); x.textBaseline = 'top';
    for (const [i, L] of this.d.life.entries()) {
      const fn = LIFE[L.kind]; if (!fn) continue;
      const st = this.state[i] ??= {};
      fn.call(this, L.box.map(Math.round), hex(L.color || '#e8e6df'), this.reduce ? 0.5 : t, st, L);
    }
  }

  makeWalkers() {
    const P = this.d.people || {}, r = rnd(this.d.cols * 7 + 3), out = [];
    for (let i = 0; i < (P.walk || 0); i++) {
      out.push({ kind: kinds[Math.floor(r() * kinds.length)], x: r() * this.d.cols, dir: r() < 0.5 ? -1 : 1, speed: 3 + r() * 4,
                 y: P.band[0] + r() * (P.band[1] - P.band[0]), phase: r(), pose: 'walk' });
    }
    for (const s of P.stand || []) out.push({ kind: kinds[Math.floor(r() * kinds.length)], x: s.x, dir: r() < 0.5 ? -1 : 1, speed: 0, y: P.band ? P.band[1] : 82, phase: 0, pose: s.kind === 'look' ? 'stand' : s.kind });
    out.sort((a, b) => a.y - b.y);
    return out;
  }

  people(t) {
    const P = this.d.people || {}; if (!this.walkers.length) return;
    const col = hex(P.color || '#e8e6df');
    const bandSpan = Math.max(1, (P.band?.[1] ?? 82) - (P.band?.[0] ?? 82));
    for (const w of this.walkers) {
      const depth = P.band && P.band[1] > P.band[0] ? 0.55 + 0.45 * (w.y - P.band[0]) / bandSpan : 1;
      const rows = Math.round(30 * (P.scale || 1) * depth);
      const px = this.reduce ? w.x : (w.x + w.dir * w.speed * t) % (this.d.cols + 40);
      const xx = px < -20 ? px + this.d.cols + 40 : px;
      const f = figure(w.kind, rows, w.pose === 'walk' ? (w.phase + t * w.speed * 0.18) % 1 : 0, w.pose);
      const x0 = Math.round(xx - f.w / 2), y0 = Math.round(w.y - f.h);
      for (const [cx, cy, chr0, v, edge] of f.cells) {
        const gx = w.dir < 0 ? f.w - 1 - cx : cx;
        const chr = w.dir < 0 ? (chr0 === '/' ? '\\' : chr0 === '\\' ? '/' : chr0) : chr0;
        const sx = (x0 + gx) * this.cw + this.ox, sy = (y0 + cy) * this.ch + this.oy;
        if (sx < -this.cw || sx > this.vw) continue;
        this.ctx.fillStyle = `rgba(8,8,9,${0.96 * Math.min(1, v * 1.5)})`;
        this.ctx.fillRect(sx, sy, this.cw + 0.6, this.ch + 0.6);
        this.put(x0 + gx, y0 + cy, chr, col, edge ? 0.55 * depth + 0.2 : 0.1, 0);
      }
    }
  }
}

// Each living part draws into its box (in cells) at time t. `this` is the Scene.
const LIFE = {
  board([x, y, w, h], c, t, st) {
    const lines = this.feed.board || [];
    if (!lines.length) return;
    const per = Math.max(1, Math.floor(h / 2));
    const page = Math.floor(t / 4) % Math.ceil(lines.length / per);
    const flip = (t % 4) < 0.35;
    for (let i = 0; i < per; i++) {
      const s = (lines[page * per + i] || '').padEnd(w).slice(0, w);
      const out = flip ? s.replace(/[^ ]/g, () => '#-=+'[Math.random() * 4 | 0]) : s;
      this.text(x, y + i * 2, out, c, 0.95, 0.5);
    }
  },
  flicker(b, c, t, st) { if ((Math.sin(t * 13.1) + Math.sin(t * 7.3)) > 1.75) this.fill(b, [0, 0, 0], 0.55); },
  drip([x, y, w, h], c, t) {
    for (let i = 0; i < 6; i++) { const p = (t * 0.6 + i * 0.37) % 1; const dx = x + ((i * 97) % w); if (p < 0.8) this.put(dx, y + Math.floor(p * h * 0.9), '|', [150, 170, 190], 0.4, 0); else this.text(dx - 1, y + Math.floor(h * 0.72), '.:.', [150, 170, 190], 0.4, 0); }
  },
  chalk([x, y, w, h], c, t) {
    const L = ['f(x) = x^2 + 1', 'a^2 + b^2 = c^2', 'e^(i*pi) + 1 = 0', 'O(n log n)', 'P(A|B) = P(B|A)P(A)/P(B)', 'NAND -> NOT, AND, OR'];
    const k = Math.floor(t / 5) % L.length, s = L[k], n = Math.min(s.length, Math.floor((t % 5) * 10));
    this.fill([x + 2, y + h - 6, w - 4, 4], [14, 26, 18], 0.95);
    this.text(x + 4, y + h - 5, s.slice(0, n) + ((t * 2 | 0) % 2 ? '_' : ' '), c, 0.9, 0);
  },
  calendar([x, y, w, h], c, t) {
    const d = Math.floor(t / 0.5) % 30, cx = x + (d % 6) * (w / 6), cy = y + Math.floor(d / 6) * (h / 5);
    this.fill([cx, cy, w / 6 - 1.5, h / 5 - 1], c, 0.28 + 0.12 * Math.sin(t * 6));
  },
  term([x, y, w, h], c, t, st) {
    const S = ['$ cc -O2 -o vm vm.c', '$ ./vm prog.tb', 'PUSH 6  PUSH 7  MUL', 'PUSH 3  SUB  PRINT', '39', '$ xxd -l 32 prog.tb', '00000000: 0106 0107 0302 0103', '$ git log --oneline | wc -l', '214', '$ make test', 'ok 72 passed', '$ _'];
    const cps = 22, total = S.join('').length, p = (t * cps) % (total + 60);
    let left = p, out = [];
    for (const s of S) { if (left <= 0) break; out.push(s.slice(0, Math.max(0, left))); left -= s.length; }
    out = out.slice(-Math.floor(h / 2));
    out.forEach((s, i) => this.text(x + 2, y + 1 + i * 2, s.slice(0, w - 4), c, 0.95, 0.2));
  },
  pulse([x, y, w, h], c, t) {
    const cx = x + w / 2, cy = y + h / 2, r = ((t * 0.6) % 1) * w * 0.6;
    for (let a = 0; a < Math.PI * 2; a += 0.12) this.put(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.55), '.', c, 0.7 * (1 - r / (w * 0.6)), 0.3);
  },
  life([x, y, w, h], c, t, st) {
    if (!st.g || st.gen > 260) { const r = rnd(Date.now()); st.g = Array.from({ length: h }, () => Array.from({ length: w }, () => r() < 0.28)); st.gen = 0; st.last = t; st.age = new Float32Array(w * h); }
    if (t - st.last > 0.12 && !this.reduce) {
      st.last = t; st.gen++;
      const g = st.g, n = g.map((row, j) => row.map((v, i) => { let k = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && g[(j + dy + h) % h][(i + dx + w) % w]) k++; return k === 3 || (v && k === 2); }));
      st.g = n;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (st.g[j][i]) this.put(x + i, y + j, '#', c, 0.85, 0.45);
  },
  sparks([x, y, w, h], c, t) {
    for (let i = 0; i < 14; i++) {
      const p = (t * 1.6 + i * 0.071) % 1, a = (i * 2.39) % (Math.PI), v = 9 + (i % 5) * 3;
      const px = x + w / 2 + Math.cos(a) * v * p * (i % 2 ? 1 : -1), py = y + h / 2 - Math.sin(a) * v * p * 0.6 + p * p * 14;
      if (p < 0.85) this.put(Math.round(px), Math.round(py), p < 0.3 ? '*' : '.', c, 1 - p, 0.5);
    }
  },
  dust([x, y, w, h], c, t) {
    for (let i = 0; i < 40; i++) {
      const px = x + ((i * 53.7 + Math.sin(t * 0.3 + i) * 3) % w + w) % w, py = y + ((i * 31.3 + t * (0.6 + (i % 3) * 0.3)) % h);
      this.put(Math.round(px), Math.round(py), '.', c, 0.25 + 0.25 * Math.sin(t * 2 + i), 0);
    }
  },
  warm(b, c, t) { this.fill(b, c, 0.05 + 0.04 * Math.sin(t * 1.3) + (Math.sin(t * 17) > 0.97 ? 0.05 : 0)); },
  onair(b, c, t) { if ((t % 2) < 1.2) this.fill(b, c, 0.22); },
  waves([x, y], c, t) {
    for (let k = 0; k < 3; k++) { const r = ((t * 0.5 + k / 3) % 1) * 46; for (let a = -1.3; a <= 1.3; a += 0.09) this.put(Math.round(x + Math.sin(a) * r), Math.round(y - Math.cos(a) * r * 0.55), '.', c, 0.9 * (1 - r / 46), 0.35); }
  },
  scope([x, y, w, h], c, t) {
    for (let i = 2; i < w - 2; i++) { const v = Math.sin(i * 0.31 + t * 6) * Math.sin(i * 0.07 - t * 1.7) + 0.3 * Math.sin(i * 1.3 + t * 11); this.put(x + i, Math.round(y + h * 0.35 + v * h * 0.18), '-', c, 0.85, 0.3); }
  },
  ticker([x, y, w, h], c, t) {
    const s = this.feed.ticker || '';
    if (!s) return;
    const off = Math.floor(t * 9) % s.length, line = (s + '   ' + s).slice(off, off + w);
    this.text(x, y + Math.floor(h / 2) - 1, line, c, 0.95, 0.3);
  },
  netmap([x, y, w, h], c, t) {
    const lines = this.feed.lines || [];
    lines.forEach((L, k) => {
      const col = hex(L.color), ly = y + 3 + k * Math.floor((h - 6) / Math.max(1, lines.length - 1));
      for (let i = 0; i < w; i += 1) this.put(x + i, ly, '-', col, 0.5, 0.15);
      L.stops.forEach((s, j) => { const sx = x + Math.round(j * (w - 1) / Math.max(1, L.stops.length - 1)); this.put(sx, ly, 'O', col, 1, 0.5); this.text(sx - Math.min(sx - x, 0), ly + 1, s.slice(0, 10).toUpperCase(), col, 0.75, 0); });
      const p = ((t * 0.12 + k * 0.21) % 1); this.put(x + Math.round(p * (w - 1)), ly, '@', [255, 255, 255], 1, 0.6);
    });
  },
  sweep([x, y, w, h], c, t) { const p = (t * 0.25) % 1.6; this.fill([x + (p - 0.3) * w, y, w * 0.08, h], c, 0.12); },
  chase([x, y, w, h], c, t) {
    for (let i = 0; i < w; i += 4) { const on = ((i / 4 + Math.floor(t * 8)) % 3) === 0; this.put(x + i + 1, y, on ? '@' : '.', c, on ? 1 : 0.3, on ? 0.5 : 0); this.put(x + i + 1, y + h - 1, on ? '@' : '.', c, on ? 1 : 0.3, on ? 0.5 : 0); }
  },
  static([x, y, w, h], c, t, st, L) {
    const r = rnd(((t * 24) | 0) * 131 + (L.seed || 0) * 977 + x);
    const roll = ((t * 0.7 + (L.seed || 0) * 0.13) % 1) * h;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = r(); if (v > 0.55) this.put(x + i, y + j, ':.-=+*#'[(v * 7) | 0] || '.', c, 0.15 + v * 0.45 + (Math.abs(j - roll) < 1 ? 0.4 : 0), 0.25); }
  },
  roll([x, y, w, h], c, t) { const p = ((t * 0.18) % 1) * h; this.fill([x, y + p, w, 3], c, 0.06); this.fill([x, y + p + 3, w, 0.4], c, 0.18); },
  game([x, y, w, h], c, t, st, L) {
    const k = (L.seed || 0) % 3;
    if (k === 0) {                                     // pong
      const bx = x + Math.round(Math.abs(((t * 8) % (2 * (w - 3))) - (w - 3))) + 1, by = y + Math.round(Math.abs(((t * 5) % (2 * (h - 1))) - (h - 1)));
      for (let j = -1; j <= 1; j++) { this.put(x, clamp(by + j, y, y + h - 1), '|', c, 1, 0.4); this.put(x + w - 1, clamp(by + j + (t % 1 > 0.5 ? 1 : 0), y, y + h - 1), '|', c, 1, 0.4); }
      this.put(bx, by, 'o', c, 1, 0.6);
    } else if (k === 1) {                              // snake
      const n = 8, len = 2 * (w + h - 2);
      for (let i = 0; i < n; i++) { const p = Math.floor(t * 9 - i) % len, q = (p + len) % len; const pos = q < w ? [q, 0] : q < w + h - 1 ? [w - 1, q - w + 1] : q < 2 * w + h - 2 ? [w - 1 - (q - w - h + 2), h - 1] : [0, h - 1 - (q - 2 * w - h + 3)]; this.put(x + pos[0], y + pos[1], i ? '#' : '@', c, 1 - i / n, 0.4); }
    } else {                                           // invaders
      const dx = Math.round(Math.sin(t) * 2);
      for (let j = 0; j < Math.min(3, h - 3); j++) for (let i = 0; i < Math.floor((w - 6) / 3); i++) this.put(x + 3 + i * 3 + dx, y + 1 + j, (t * 2 | 0) % 2 ? 'W' : 'M', c, 0.9, 0.3);
      this.put(x + Math.round(w / 2 + Math.sin(t * 1.7) * (w / 3)), y + h - 1, 'A', c, 1, 0.5);
    }
  },
  prism([x, y, w, h], c, t) {
    const cx = x + w / 2, cy = y + h * 0.55, spec = ['#ff4d4d', '#ffb000', '#fff15a', '#3dff9a', '#3ad7ff'].map(hex);
    for (let k = 0; k < 10; k++) { const a = t * 0.6 + k * Math.PI / 5; for (let r = 4; r < 26; r += 2) this.put(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.5), r > 18 ? '.' : '*', spec[k % 5], 0.55 * (1 - r / 26), 0.25); }
  },
  petals([x, y, w, h], c, t) {
    for (let i = 0; i < 26; i++) { const p = ((t * (0.06 + (i % 4) * 0.015)) + i * 0.137) % 1; this.put(Math.round(x + ((i * 61.7) % w) + Math.sin(t * 1.4 + i) * 4), Math.round(y + p * h), i % 3 ? '*' : "'", c, 0.85 * (1 - p * 0.5), 0.3); }
  },
  gears([x, y, w, h], c, t) {
    const hubs = [[0.12, 0.3, 9], [0.88, 0.32, 10], [0.25, 0.7, 6], [0.75, 0.75, 6]];
    for (const [u, v, r] of hubs) { const cx = x + u * w, cy = y + v * h; for (let k = 0; k < 6; k++) { const a = t * (r > 7 ? 0.7 : -1.1) + k * Math.PI / 3; for (let s = 1; s < r; s++) this.put(Math.round(cx + Math.cos(a) * s), Math.round(cy + Math.sin(a) * s * 0.55), '=', c, 0.6, 0.2); } }
  },
  glyphs([x, y, w, h], c, t) {
    const G = ['(+)', '/\\', '[=]', '<o>', '|||', '{ }'];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const k = (i * 7 + j * 3) % G.length, on = ((t * 1.5 | 0) % 24) === j * 6 + i; this.text(x + 4 + i * Math.floor((w - 8) / 6), y + 3 + j * Math.floor((h - 4) / 4), G[k], c, on ? 1 : 0.35, on ? 0.5 : 0); }
  },
  sun(b, c, t) { this.fill(b, c, 0.04 + 0.04 * Math.sin(t * 0.8)); },
  rain([x, y, w, h], c, t) {
    for (let i = 0; i < 40; i++) { const p = ((t * (0.5 + (i % 5) * 0.08)) + i * 0.173) % 1; this.put(Math.round(x + ((i * 37.3) % w) - p * 3), Math.round(y + p * h), '/', c, 0.45, 0); }
  },
  neon(b, c, t) { if (Math.sin(t * 9.7) + Math.sin(t * 3.1) > 1.8) this.fill(b, [0, 0, 0], 0.5); },
  title([x, y, w, h], c, t, st, L) {
    // The venue's own title sequence, playing on the screen in the room, one pixel per cell.
    if (!st.mod) { st.mod = 1; import('./sequences.mjs').then(m => { st.mod = m; st.cv = Object.assign(document.createElement('canvas'), { width: w * 4, height: h * 4 }); st.px = Object.assign(document.createElement('canvas'), { width: w, height: h }); }); return; }
    if (st.mod === 1) return;
    const o = st.cv.getContext('2d'), p = st.px.getContext('2d');
    st.mod.drawSequence(L.venue, o, st.cv.width, st.cv.height, this.reduce ? 8 : (t % 11));
    p.imageSmoothingEnabled = true; p.drawImage(st.cv, 0, 0, w, h);
    const X = this.ctx, sx = x * this.cw + this.ox, sy = y * this.ch + this.oy;
    X.imageSmoothingEnabled = false; X.globalAlpha = 0.92; X.drawImage(st.px, sx, sy, w * this.cw, h * this.ch); X.globalAlpha = 1; X.imageSmoothingEnabled = true;
    X.fillStyle = 'rgba(0,0,0,0.22)';
    for (let j = 0; j < h; j++) X.fillRect(sx, sy + j * this.ch + this.ch * 0.8, w * this.cw, this.ch * 0.2);
  },
};
