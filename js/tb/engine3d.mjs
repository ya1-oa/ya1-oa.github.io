// The TRIPLE BLACK 3D engine: a small ray caster whose pixels are characters.
//
// Every character cell on screen casts one ray into the world. The world is a list of
// boxes (walls, floors, pillars, trains, benches, signs), each with a material that may
// carry a texture: a photograph cut from the reference boards, a sign drawn from text,
// or a live canvas (a departures board, a terminal, a title sequence). People are
// billboards that always face the camera and walk on the floor, so they get smaller with
// distance and pass behind pillars.
//
// Each cell ends up with a colour (drawn as a block) and a character chosen from its
// brightness, or a line character where one object's outline meets another's. The whole
// frame is graded towards warm amber phosphor; lit signs keep a little of their own hue.

const RAMP = ' .:-=+*#%@';
const AMBER = [1.0, 0.74, 0.42];
const TMP = [0, 0, 0], NN = [0, 0, 0];
const lum = (C, k) => 0.299 * C[k * 3] + 0.587 * C[k * 3 + 1] + 0.114 * C[k * 3 + 2];
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

export function rgb(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }

// Procedural surfaces, evaluated at the hit point in world units.
const PROC = {
  tile(px, py, pz, n, out) {          // subway tile with grout
    const u = Math.abs(n[0]) > 0.5 ? pz : px, v = py;
    const row = Math.floor(v / 0.15), uu = u + (row % 2) * 0.15;
    const grout = (v / 0.15 - row) < 0.08 || ((uu / 0.3) - Math.floor(uu / 0.3)) < 0.04;
    const k = grout ? 0.72 : 0.94 + 0.06 * hash(Math.floor(uu / 0.3), row);
    out[0] *= k; out[1] *= k; out[2] *= k;
  },
  floor(px, py, pz, n, out) {         // large concrete slabs
    const a = Math.floor(px / 0.9), b = Math.floor(pz / 0.9);
    const seam = (px / 0.9 - a) < 0.03 || (pz / 0.9 - b) < 0.03;
    const k = seam ? 0.75 : 0.9 + 0.1 * hash(a, b);
    out[0] *= k; out[1] *= k; out[2] *= k;
  },
  gravel(px, py, pz, n, out) { const k = 0.5 + 0.8 * hash(Math.floor(px * 9), Math.floor(pz * 9)); out[0] *= k; out[1] *= k; out[2] *= k; },
  sleepers(px, py, pz, n, out) { const k = ((pz * 1.6) - Math.floor(pz * 1.6)) < 0.3 ? 1.3 : 0.45; out[0] *= k; out[1] *= k; out[2] *= k; },
  tactile(px, py, pz, n, out) { const k = (((px * 12) - Math.floor(px * 12)) < 0.5) !== (((pz * 12) - Math.floor(pz * 12)) < 0.5) ? 1.2 : 0.7; out[0] *= k; out[1] *= k; out[2] *= k; },
  spines(px, py, pz, n, out) {        // shelves of books
    const u = Math.abs(n[0]) > 0.5 ? pz : px, shelf = Math.floor(py / 0.42), sp = Math.floor(u / 0.045 + hash(shelf, 3) * 7);
    const inShelf = (py / 0.42 - shelf) > 0.12;
    const h = hash(sp, shelf), c = [[0.55, 0.32, 0.2], [0.35, 0.22, 0.14], [0.75, 0.6, 0.38], [0.25, 0.3, 0.22], [0.5, 0.18, 0.14], [0.2, 0.24, 0.35]][Math.floor(h * 6)];
    const k = inShelf && (py / 0.42 - shelf) < 0.12 + 0.82 * (0.65 + 0.35 * hash(sp, shelf + 9)) ? 1 : 0.18;
    out[0] *= c[0] * k * 1.6; out[1] *= c[1] * k * 1.6; out[2] *= c[2] * k * 1.6;
  },
  checker(px, py, pz, n, out) { const k = ((Math.floor(px / 0.5) + Math.floor(pz / 0.5)) & 1) ? 1 : 0.25; out[0] *= k; out[1] *= k; out[2] *= k; },
  slats(px, py, pz, n, out) { const k = ((py * 5) - Math.floor(py * 5)) < 0.15 ? 0.4 : 1; out[0] *= k; out[1] *= k; out[2] *= k; }
};

export class Engine {
  constructor(canvas, { reduce = false } = {}) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.reduce = reduce;
    this.tex = new Map();               // name -> {w, h, d: Uint8ClampedArray}
    this.dyn = [];                      // live canvas textures
    this.cam = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0 };
    this.fov = 1.3;
    this.scale = 1;                     // cell size multiplier (adapts to keep the frame rate)
    this.ms = 16;
    this.world = null;
    this.shiftX = 0;                    // extra camera slide (rides)
    this.slideZ = 0; this.zoom = 1;
    this.dimAll = 0;
    this.pix = document.createElement('canvas');
  }

  async load(name, url) {
    if (this.tex.has(name)) return this.tex.get(name);
    const img = new Image(); img.src = url; await img.decode();
    return this.fromImage(name, img);
  }
  fromImage(name, src) {
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0);
    const t = { w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data };
    this.tex.set(name, t);
    return t;
  }
  // A live texture: `draw(ctx, w, h, t)` paints it; the engine reads it a few times a second.
  live(name, w, h, draw, fps = 8) {
    this.dyn = this.dyn.filter(d => d.name !== name);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    const t = { w, h, d: new Uint8ClampedArray(w * h * 4) };
    this.tex.set(name, t);
    this.dyn.push({ name, c, x, t, draw, fps, last: -1 });
    return t;
  }
  // A static texture painted once from a drawing function (signs, posters made from text).
  paint(name, w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    return this.fromImage(name, c);
  }

  setWorld(W) {
    this.world = W;
    const n = W.boxes.length;
    this.B = new Float32Array(n * 6);
    W.boxes.forEach((b, i) => this.B.set([...b.min, ...b.max], i * 6));
    this.dynBoxes = W.boxes.map((b, i) => b.dyn ? i : -1).filter(i => i >= 0);
    this.cam = { ...this.cam, ...W.spawn };
    this.dyn = this.dyn.filter(d => W.live?.includes(d.name));
  }

  resize() {
    const r = this.cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.vw = r.width; this.vh = r.height;
    this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.layout();
  }
  layout() {
    const base = this.vw < 600 ? 6.2 : this.vw < 1100 ? 8 : 9;
    this.ch = base * this.scale; this.cw = this.ch * 0.6;
    this.cols = Math.max(20, Math.ceil(this.vw / this.cw)); this.rows = Math.max(12, Math.ceil(this.vh / this.ch));
    const n = this.cols * this.rows;
    this.C = new Float32Array(n * 3); this.Z = new Float32Array(n); this.I = new Int32Array(n);
    this.pix.width = this.cols; this.pix.height = this.rows;
    this.img = this.pix.getContext('2d').createImageData(this.cols, this.rows);
    this.ctx.font = `${Math.round(this.ch * 0.92)}px "Geist Mono", ui-monospace, monospace`;
    this.adv = this.ctx.measureText('M').width;
  }

  // ── ray casting ───────────────────────────────────────────────────────────────
  // Returns the nearest hit: t, box index (or -1 for people), the face normal, u, v.
  cast(ox, oy, oz, dx, dy, dz, H, skipPeople = false) {
    const B = this.B, n = B.length / 6;
    const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    let best = 1e9, bi = -1, ax = 0;
    for (let i = 0; i < n; i++) {
      const o = i * 6;
      let t1 = (B[o] - ox) * ix, t2 = (B[o + 3] - ox) * ix;
      let tmin = t1 < t2 ? t1 : t2, tmax = t1 < t2 ? t2 : t1, axis = 0;
      t1 = (B[o + 1] - oy) * iy; t2 = (B[o + 4] - oy) * iy;
      let a = t1 < t2 ? t1 : t2, b = t1 < t2 ? t2 : t1;
      if (a > tmin) { tmin = a; axis = 1; } if (b < tmax) tmax = b;
      t1 = (B[o + 2] - oz) * iz; t2 = (B[o + 5] - oz) * iz;
      a = t1 < t2 ? t1 : t2; b = t1 < t2 ? t2 : t1;
      if (a > tmin) { tmin = a; axis = 2; } if (b < tmax) tmax = b;
      if (tmax >= tmin && tmax > 0.001 && tmin < best && tmin > 0.001) { best = tmin; bi = i; ax = axis; }
    }
    H.t = best; H.i = bi; H.axis = ax; H.p = -1;
    if (!skipPeople && this.P) {
      for (let k = 0; k < this.P.length; k++) {
        const q = this.P[k];
        const den = dx * q.nx + dz * q.nz; if (den > -1e-4) continue;
        const t = ((q.x - ox) * q.nx + (q.z - oz) * q.nz) / den;
        if (t <= 0.05 || t >= H.t) continue;
        const hx = ox + dx * t, hy = oy + dy * t, hz = oz + dz * t;
        const s = (hx - q.x) * q.nz - (hz - q.z) * q.nx;
        const u = s / q.w + 0.5, v = 1 - (hy - q.y) / q.h;
        if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
        const sp = q.spr, su = Math.floor((q.flip ? 1 - u : u) * sp.w), sv = Math.floor(v * sp.h);
        if (sp.a[sv * sp.w + su] < 128) continue;
        H.t = t; H.i = -1; H.p = k; H.u = u; H.v = v;
      }
    }
    return H;
  }

  shade(ox, oy, oz, dx, dy, dz, H, out, depth = 0) {
    const W = this.world;
    if (H.t >= 1e8) { out[0] = W.fog[0]; out[1] = W.fog[1]; out[2] = W.fog[2]; return; }
    const px = ox + dx * H.t, py = oy + dy * H.t, pz = oz + dz * H.t;
    let nx = 0, ny = 0, nz = 0, m, u = 0, v = 0;
    if (H.p >= 0) {
      const q = this.P[H.p]; m = q.mat; nx = q.nx; nz = q.nz; u = H.u; v = H.v;
    } else {
      const b = W.boxes[H.i], B = this.B, o = H.i * 6; m = b.mat;
      if (H.axis === 0) { nx = dx > 0 ? -1 : 1; u = (pz - B[o + 2]) / (B[o + 5] - B[o + 2]); v = 1 - (py - B[o + 1]) / (B[o + 4] - B[o + 1]); if (nx < 0) u = 1 - u; }
      else if (H.axis === 1) { ny = dy > 0 ? -1 : 1; u = (px - B[o]) / (B[o + 3] - B[o]); v = (pz - B[o + 2]) / (B[o + 5] - B[o + 2]); }
      else { nz = dz > 0 ? -1 : 1; u = (px - B[o]) / (B[o + 3] - B[o]); v = 1 - (py - B[o + 1]) / (B[o + 4] - B[o + 1]); if (nz > 0) u = 1 - u; }
    }
    const face = H.axis === 0 ? (nx > 0 ? '+x' : '-x') : H.axis === 1 ? (ny > 0 ? '+y' : '-y') : (nz > 0 ? '+z' : '-z');
    if (H.p < 0 && m.face && face !== m.face) { const sd = this.world.boxes[H.i].side; if (sd) m = sd; }
    let r = m.c[0], g = m.c[1], bl = m.c[2];
    let lit = true;
    if (m.tex && (H.p >= 0 || !m.face || m.face === face)) {
      const T = this.tex.get(m.tex);
      if (T) {
        let tu = u, tv = v;
        if (m.rep) { tu = (tu * m.rep[0]) % 1; tv = (tv * m.rep[1]) % 1; }
        if (m.sub) { tu = m.sub[0] + tu * m.sub[2]; tv = m.sub[1] + tv * m.sub[3]; }
        const k = (Math.min(T.h - 1, Math.floor(tv * T.h)) * T.w + Math.min(T.w - 1, Math.floor(tu * T.w))) * 4;
        r = T.d[k] / 255 * (m.tint?.[0] ?? 1); g = T.d[k + 1] / 255 * (m.tint?.[1] ?? 1); bl = T.d[k + 2] / 255 * (m.tint?.[2] ?? 1);
        if (m.glow) lit = false;
      }
    }
    if (m.proc) { TMP[0] = r; TMP[1] = g; TMP[2] = bl; NN[0] = nx; NN[1] = ny; NN[2] = nz; PROC[m.proc](px, py, pz, NN, TMP); r = TMP[0]; g = TMP[1]; bl = TMP[2]; }
    let lr = W.amb[0], lg = W.amb[1], lb = W.amb[2];
    if (lit && !m.emit) {
      for (const L of this.L) {
        const lx = L.x - px, ly = L.y - py, lz = L.z - pz, d2 = lx * lx + ly * ly + lz * lz, d = Math.sqrt(d2);
        const ndl = (nx * lx + ny * ly + nz * lz) / d;
        if (ndl <= 0) continue;
        const q = 1 + d2 / (L.r * L.r), f = L.i * ndl / (q * q);
        lr += L.c[0] * f; lg += L.c[1] * f; lb += L.c[2] * f;
      }
      r *= lr; g *= lg; bl *= lb;
    } else if (m.emit) { r *= m.emit; g *= m.emit; bl *= m.emit; }
    else { r *= 1.05; g *= 1.05; bl *= 1.05; }
    // A wet floor mirrors the lamps and signs above it.
    if (m.wet && depth === 0 && !this.low) {
      const R = { t: 0, i: 0, axis: 0, p: -1 }, rc = [0, 0, 0];
      this.cast(px, py + 0.002, pz, dx, -dy, dz, R, true);
      this.shade(px, py + 0.002, pz, dx, -dy, dz, R, rc, 1);
      r += rc[0] * m.wet; g += rc[1] * m.wet; bl += rc[2] * m.wet;
    }
    const f = 1 - Math.exp(-H.t * W.fogK);
    r = r + (W.fog[0] - r) * f; g = g + (W.fog[1] - g) * f; bl = bl + (W.fog[2] - bl) * f;
    // haze: light scattered by the air along the ray, closest to each light
    if (depth === 0 && W.haze) {
      for (const L of this.L) {
        const lx = L.x - ox, ly = L.y - oy, lz = L.z - oz;
        let s = lx * dx + ly * dy + lz * dz; if (s < 0) continue; if (s > H.t) s = H.t;
        const qx = lx - dx * s, qy = ly - dy * s, qz = lz - dz * s, d2 = qx * qx + qy * qy + qz * qz;
        const k = W.haze * L.i / (1 + d2 * 9);
        r += L.c[0] * k; g += L.c[1] * k; bl += L.c[2] * k;
      }
    }
    out[0] = r; out[1] = g; out[2] = bl;
    out[3] = m.hue ?? 0; out[4] = m.tex && H.p < 0 ? 1 : 0; out[5] = u; out[6] = v;
  }

  // ── a frame ───────────────────────────────────────────────────────────────────
  render(t) {
    const W = this.world; if (!W) return;
    const t0 = performance.now();
    for (const D of this.dyn) {
      if (t - D.last < 1 / D.fps && D.last >= 0) continue;
      D.last = t; D.draw(D.x, D.t.w, D.t.h, t);
      D.t.d = D.x.getImageData(0, 0, D.t.w, D.t.h).data;
    }
    W.update?.(t, this);
    for (const i of this.dynBoxes) { const b = W.boxes[i]; this.B.set([...b.min, ...b.max], i * 6); }
    const cam = this.cam, cx = cam.x + this.shiftX, cy = cam.y, cz = cam.z + this.slideZ;
    const sy = Math.sin(cam.yaw), cyw = Math.cos(cam.yaw), sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch);
    const fx = sy * cp, fy = sp, fz = cyw * cp;            // forward
    const rx = cyw, rz = -sy;                                // right (horizontal)
    const ux = -sy * sp, uy = cp, uz = -cyw * sp;            // up
    // lights near the camera only
    this.L = W.lights.filter(L => Math.hypot(L.x - cx, L.z - cz) < 26);
    // people as billboards facing the camera
    this.P = (W.people || []).map(q => { const nx = cx - q.x, nz = cz - q.z, l = Math.hypot(nx, nz) || 1; return { ...q, nx: nx / l, nz: nz / l }; });
    const { cols, rows, C, Z, I } = this;
    const aspect = (cols * this.cw) / (rows * this.ch), tf = Math.max(Math.tan(this.fov / 2), Math.tan(aspect < 1 ? 0.5 : 0.74) / aspect) / this.zoom;
    const H = { t: 0, i: 0, axis: 0, p: -1 }, out = [0, 0, 0, 0, 0, 0, 0];
    this.low = this.scale > 1.15 || this.vw < 600;
    if (!this.hue || this.hue.length !== cols * rows) { this.hue = new Float32Array(cols * rows); this.flat = new Uint8Array(cols * rows); this.U = new Float32Array(cols * rows); this.V = new Float32Array(cols * rows); }
    for (let j = 0; j < rows; j++) {
      const sy2 = (1 - 2 * (j + 0.5) / rows) * tf;
      for (let i = 0; i < cols; i++) {
        const sx2 = (2 * (i + 0.5) / cols - 1) * tf * aspect;
        let dx = fx + rx * sx2 + ux * sy2, dy = fy + uy * sy2, dz = fz + rz * sx2 + uz * sy2;
        const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
        this.cast(cx, cy, cz, dx, dy, dz, H);
        this.shade(cx, cy, cz, dx, dy, dz, H, out);
        const k = j * cols + i;
        C[k * 3] = out[0]; C[k * 3 + 1] = out[1]; C[k * 3 + 2] = out[2];
        Z[k] = H.t; I[k] = H.p >= 0 ? 100000 + (W.people[H.p].id ?? H.p) : H.i; this.hue[k] = out[3]; this.flat[k] = out[4]; this.U[k] = out[5]; this.V[k] = out[6];
      }
    }
    this.draw();
    // keep the frame rate: coarser cells when slow, finer when there is room
    const ms = performance.now() - t0;
    this.ms = this.ms * 0.9 + ms * 0.1;
    if (this.ms > 38 && this.scale < 1.6) { this.scale += 0.1; this.layout(); }
    else if (this.ms < 14 && this.scale > 1) { this.scale = Math.max(1, this.scale - 0.05); this.layout(); }
  }

  draw() {
    const { cols, rows, C, Z, I, img, ctx } = this;
    const d = img.data, glyph = new Array(cols), bands = [[], [], [], []];
    const dim = 1 - this.dimAll;
    for (let j = 0; j < rows; j++) {
      for (const b of bands) b.length = 0;
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i;
        let r = C[k * 3], g = C[k * 3 + 1], b = C[k * 3 + 2];
        const L = 0.299 * r + 0.587 * g + 0.114 * b;
        // grade towards amber phosphor; lit signs keep some of their colour
        const keep = this.hue[k] || 0.18;
        r = (r * keep + L * AMBER[0] * (1 - keep)) * dim; g = (g * keep + L * AMBER[1] * (1 - keep)) * dim; b = (b * keep + L * AMBER[2] * (1 - keep)) * dim;
        d[k * 4] = Math.min(255, r * 235); d[k * 4 + 1] = Math.min(255, g * 235); d[k * 4 + 2] = Math.min(255, b * 235); d[k * 4 + 3] = 255;
        // character: an outline where objects meet, otherwise by brightness
        const id = I[k], idR = i < cols - 1 ? I[k + 1] : id, idD = j < rows - 1 ? I[k + cols] : id, idL = i > 0 ? I[k - 1] : id, idU = j > 0 ? I[k - cols] : id;
        let ch;
        const nearR = idR !== id && Z[k] < Z[k + 1] * 0.97, nearL = idL !== id && Z[k] < Z[k - 1] * 0.97;
        const nearD = idD !== id && Z[k] < Z[k + cols] * 0.97, nearU = idU !== id && Z[k] < Z[k - cols] * 0.97;
        if ((nearR || nearL) && (nearD || nearU)) ch = '+';
        else if (nearR || nearL) ch = '|';
        else if (nearD) ch = '_';
        else if (nearU) ch = '-';
        else if (this.flat[k]) {
          // on pictures, mark strong edges with line characters and leave the rest to the colour
          const Lr = i < cols - 1 ? lum(C, k + 1) : L, Ld = j < rows - 1 ? lum(C, k + cols) : L;
          const gx = Lr - L, gy = Ld - L, gm = Math.abs(gx) + Math.abs(gy);
          ch = gm > 0.22 ? (Math.abs(gx) > Math.abs(gy) * 2 ? '|' : Math.abs(gy) > Math.abs(gx) * 2 ? '-' : (gx * gy > 0 ? '\\' : '/')) : ' ';
        }
        else { const v = Math.min(1, L * dim * 1.25); ch = v < 0.05 ? ' ' : RAMP[Math.min(9, Math.floor(Math.pow(v, 1.1) * 9.99))]; }
        glyph[i] = ch;
        const band = Math.max(0, Math.min(3, Math.floor(Math.min(1, L * dim * 1.2) * 4) || 0));
        bands[band].push(i);
      }
      for (let b = 0; b < 4; b++) {
        if (!bands[b].length) { this.rowText[j * 4 + b] = ''; continue; }
        const row = new Array(cols).fill(' ');
        for (const i of bands[b]) row[i] = glyph[i];
        this.rowText[j * 4 + b] = row.join('');
      }
    }
    this.pix.getContext('2d').putImageData(img, 0, 0);
    // bloom source: only what is bright, at the same cell resolution
    this.bl ??= document.createElement('canvas');
    if (this.bl.width !== cols || this.bl.height !== rows) { this.bl.width = cols; this.bl.height = rows; this.blImg = this.bl.getContext('2d').createImageData(cols, rows); }
    const bd = this.blImg.data;
    for (let k = 0; k < cols * rows; k++) { const r = d[k * 4], g = d[k * 4 + 1], b = d[k * 4 + 2], m = Math.max(r, g, b), x = m > 150 ? (m - 150) / 105 : 0; bd[k * 4] = r * x; bd[k * 4 + 1] = g * x; bd[k * 4 + 2] = b * x; bd[k * 4 + 3] = 255; }
    this.bl.getContext('2d').putImageData(this.blImg, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const dpr = this.cv.width / this.vw;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, this.cv.width, this.cv.height);
    ctx.drawImage(this.pix, 0, 0, cols * this.cw * dpr, rows * this.ch * dpr);
    // the glow: the bright cells drawn small and soft, then stretched and added
    this.bl2 ??= document.createElement('canvas');
    const bw = Math.max(1, Math.round(cols / 4)), bh = Math.max(1, Math.round(rows / 4));
    if (this.bl2.width !== bw) { this.bl2.width = bw; this.bl2.height = bh; }
    const b2 = this.bl2.getContext('2d'); b2.imageSmoothingEnabled = true; b2.clearRect(0, 0, bw, bh); b2.drawImage(this.bl, 0, 0, bw, bh);
    ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.85;
    ctx.drawImage(this.bl2, 0, 0, cols * this.cw * dpr, rows * this.ch * dpr);
    ctx.globalAlpha = 0.5; ctx.drawImage(this.bl, 0, 0, cols * this.cw * dpr, rows * this.ch * dpr);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.restore();
    ctx.textBaseline = 'top';
    for (let j = 0; j < rows; j++) {
      ctx.save(); ctx.translate(0, j * this.ch + this.ch * 0.04); ctx.scale(this.cw / this.adv, 1);
      for (let b = 0; b < 4; b++) {
        const s = this.rowText[j * 4 + b]; if (!s || !s.trim()) continue;
        ctx.fillStyle = ['rgba(255,214,160,0.2)', 'rgba(255,214,160,0.42)', 'rgba(255,226,186,0.7)', 'rgba(255,240,215,0.95)'][b];
        ctx.fillText(s, 0, 0);
      }
      ctx.restore();
    }
  }
  get rowText() { return this._rt && this._rt.length === this.rows * 4 ? this._rt : (this._rt = new Array(this.rows * 4)); }

  // What is under a point on the canvas (CSS pixels): a box index, a person id, or null.
  pick(x, y) {
    const i = Math.floor(x / this.cw), j = Math.floor(y / this.ch);
    if (i < 0 || j < 0 || i >= this.cols || j >= this.rows) return null;
    const id = this.I[j * this.cols + i];
    const k = j * this.cols + i;
    if (id >= 100000) return { person: id - 100000, t: this.Z[k] };
    const b = this.world?.boxes[id];
    return b?.act || b?.spots ? { box: b, u: this.U[k], v: this.V[k], t: this.Z[k] } : null;
  }
  // Where a world point lands on screen (for labels), or null when behind the camera.
  project(px, py, pz) {
    const c = this.cam, cx = c.x + this.shiftX;
    const dx = px - cx, dy = py - c.y, dz = pz - (c.z + this.slideZ);
    const s = Math.sin(c.yaw), co = Math.cos(c.yaw);
    const zf = dx * s + dz * co, xr = dx * co - dz * s;
    if (zf < 0.3) return null;
    const aspect = (this.cols * this.cw) / (this.rows * this.ch), tf = Math.max(Math.tan(this.fov / 2), Math.tan(aspect < 1 ? 0.5 : 0.74) / aspect) / this.zoom;
    const sx = xr / zf / (tf * aspect), sy = (dy - zf * Math.sin(c.pitch)) / zf / tf;
    return { x: (sx + 1) / 2 * this.cols * this.cw, y: (1 - sy) / 2 * this.rows * this.ch, d: zf };
  }
}
