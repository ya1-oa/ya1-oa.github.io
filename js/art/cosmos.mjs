// Cosmos: the Syntara deep dive as a flight through a 3D universe in Syntara's own
// Constellation language. One WebGL2 context, no libraries.
//
//   sky pass     fullscreen: three star layers, a nebula (fbm), a galactic band, a lit planet
//                with atmosphere, night-side lights and clouds, and a moon on its orbit
//   star pass    every component as a point sprite with a glow and diffraction spikes
//   link pass    the infrastructure between them, additive lines
//   ascii pass   optional: the whole frame re-drawn as glyphs (the terminal's `ascii` command)
//
// Each chapter's constellation sits at its own place in space. Scroll moves the camera along
// a spline between chapter viewpoints; arriving at a chapter makes its stars converge into
// formation (Syntara's "Formation" primitive), leaving one makes them drift apart.

// ── constellation geometry (pure, testable) ───────────────────────────────────

const COLORS = {
  white: [0.91, 0.95, 1.0], cyan: [0.5, 0.85, 1.0], violet: [0.66, 0.6, 1.0],
  green: [0.56, 0.89, 0.71], warm: [1.0, 0.93, 0.8], dim: [0.45, 0.5, 0.62]
};

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function chapterCenter(i) {
  return [Math.sin(i * 1.3) * 14, Math.cos(i * 0.9) * 4, -i * 48];
}

export function chapterView(i) {
  const c = chapterCenter(i);
  return { eye: [c[0] - 8.5, c[1] + 1.6, c[2] + 21], target: [c[0] - 6.2, c[1] + 0.2, c[2]] };
}

const fib = (n, r) => Array.from({ length: n }, (_, k) => {
  const y = 1 - (2 * (k + 0.5)) / n, rad = Math.sqrt(1 - y * y), th = k * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(th) * rad * r, y * r, Math.sin(th) * rad * r];
});

/**
 * Turn chapter data into stars and links in world space.
 * Returns { nodes: [{ chapter, home, scatter, size, color, label, spike }], edges: [[a, b, alpha]] }.
 */
export function buildConstellations(chapters, seed = 11) {
  const R = rng(seed);
  const nodes = [], edges = [];
  const add = (chapter, local, o = {}) => {
    const c = chapterCenter(chapter);
    const home = [c[0] + local[0], c[1] + local[1], c[2] + local[2]];
    const d = [R() - 0.5, R() - 0.5, R() - 0.5], len = Math.hypot(...d) || 1, k = 9 + R() * 9;
    nodes.push({ chapter, home, scatter: home.map((v, j) => v + (d[j] / len) * k), size: o.size ?? 1, color: o.color ?? COLORS.white, label: o.label ?? null, spike: o.spike ?? 0 });
    return nodes.length - 1;
  };
  const link = (a, b, alpha = 0.55) => edges.push([a, b, alpha]);
  const arc = (ch, a, b, lift, alpha) => {           // curved link: a chain of short segments
    const pa = nodes[a].home, pb = nodes[b].home;
    let prev = a;
    for (let s = 1; s <= 8; s++) {
      const t = s / 8, h = Math.sin(Math.PI * t) * lift;
      if (s === 8) { link(prev, b, alpha); break; }
      const c = chapterCenter(ch);
      const p = [0, 1, 2].map(j => pa[j] + (pb[j] - pa[j]) * t - c[j]);
      p[1] += h;
      const n = add(ch, p, { size: 0.001 });
      link(prev, n, alpha);
      prev = n;
    }
  };

  chapters.forEach((ch, i) => {
    const k = ch.constellation?.kind;
    if (k === 'ascent') {
      const pts = [[12, 68, 'A'], [23, 33, 'B'], [43, 46, 'C'], [63, 11, 'D'], [75, 27, 'E']]
        .map(([x, y, id]) => add(i, [(x - 43) / 7.5, -(y - 40) / 7.5, 0], id === 'D' ? { size: 3.2, color: COLORS.warm, spike: 1, label: 'objective' } : { size: id === 'B' ? 1.5 : 1.25 }));
      for (let j = 0; j < 4; j++) link(pts[j], pts[j + 1], 0.8);
      link(pts[1], pts[3], 0.14);
    } else if (k === 'system') {
      const center = add(i, [0, 0, 0], { size: 2.6, color: COLORS.warm, spike: 1, label: ch.constellation.center });
      const n = ch.constellation.nodes.length;
      ch.constellation.nodes.forEach((name, j) => {
        const a = (j / n) * Math.PI * 2;
        const id = add(i, [Math.cos(a) * 6.2, Math.sin(a) * 2.4, Math.sin(a) * 3.2], { size: 1.3, color: j % 2 ? COLORS.cyan : COLORS.violet, label: name });
        link(center, id, 0.32);
      });
      let prev = null, first = null;           // the orbit itself, faint
      for (let s = 0; s <= 48; s++) {
        const a = (s / 48) * Math.PI * 2;
        const id = add(i, [Math.cos(a) * 6.2, Math.sin(a) * 2.4, Math.sin(a) * 3.2], { size: 0.001 });
        if (prev !== null) link(prev, id, 0.12); else first = id;
        prev = id;
      }
      link(prev, first, 0.12);
    } else if (k === 'faculties') {
      const pos = { Quill: [-7, -1.2, 0], Axiom: [-3.6, 1.6, 0.5], Weaver: [-0.2, -1, 0], Verity: [3.2, 1.6, 0.4], Checkpoint: [6.8, -0.6, 0], Mend: [1.6, -4.2, -1], Gwen: [-2, 4.6, -2],
        Morrow: [5, 5, -4], Tinker: [-6.5, 4.2, -4], Cadence: [7.5, -4.6, -4], Warden: [-6.4, -5, -4] };
      const ids = {};
      for (const [name, role, active] of ch.constellation.faculties) {
        ids[name] = add(i, pos[name], { size: active ? 1.6 : 0.8, color: active ? COLORS.cyan : COLORS.dim, label: `${name} · ${role}` });
      }
      ids.Checkpoint = add(i, pos.Checkpoint, { size: 3, color: COLORS.green, spike: 1, label: 'Checkpoint' });
      const p = ch.constellation.path;
      for (let j = 0; j < p.length - 1; j++) arc(i, ids[p[j]], ids[p[j + 1]], 1.6, 0.6);
      arc(i, ids.Weaver, ids.Mend, -0.8, 0.18);
      arc(i, ids.Mend, ids.Checkpoint, -0.8, 0.18);
    } else if (k === 'orbit') {
      const n = ch.constellation.count, ring = [];
      const names = ch.states ?? [];
      for (let j = 0; j < n; j++) {
        const a = -Math.PI / 2 + (j / n) * Math.PI * 2;
        ring.push(add(i, [Math.cos(a) * 6, Math.sin(a) * 4.2, Math.sin(a) * 2], { size: j === n - 1 ? 2.6 : 1.2, color: j === n - 1 ? COLORS.green : COLORS.cyan, spike: j === n - 1 ? 1 : 0, label: names[j] ?? null }));
      }
      for (let j = 0; j < n - 1; j++) arc(i, ring[j], ring[j + 1], 0.6, 0.5);
    } else if (k === 'galaxies') {
      const spots = [[0, 0, 0], [6.4, 2.6, -1], [6, -2.8, 0], [-5.8, 2.8, -1], [-5.4, -3.2, 0], [0.6, 5, -2]];
      ch.constellation.clusters.forEach(([name, count], j) => {
        const r = Math.max(0.35, Math.cbrt(count) * 0.42);
        const pts = count === 1 ? [[0, 0, 0]] : fib(count, r);
        pts.forEach((p, q) => add(i, [spots[j][0] + p[0], spots[j][1] + p[1], spots[j][2] + p[2]],
          { size: count > 100 ? 0.42 : 0.9, color: j === 0 ? (q % 3 ? COLORS.white : COLORS.violet) : COLORS.cyan, label: q === 0 ? `${name} · ${count}` : null }));
      });
    } else if (k === 'layers') {
      ch.constellation.layers.forEach((name, j) => {
        const y = 4.2 - j * 2.8, r = 3.2 + j * 1.3, n = 18 + j * 8, ring = [];
        for (let s = 0; s < n; s++) {
          const a = (s / n) * Math.PI * 2;
          ring.push(add(i, [Math.cos(a) * r, y, Math.sin(a) * r * 0.45], { size: s === 0 ? 1.4 : 0.7, color: [COLORS.violet, COLORS.cyan, COLORS.white, COLORS.green][j], label: s === 0 ? name : null }));
        }
        ring.forEach((id, s) => link(id, ring[(s + 1) % ring.length], 0.22));
        if (j > 0) link(ring[0] - (18 + (j - 1) * 8), ring[0], 0.4);
      });
    } else if (k === 'ledger') {
      const n = ch.constellation.count, side = Math.round(Math.sqrt(n));
      const ids = [];
      for (let q = 0; q < n; q++) {
        const gx = q % side, gy = Math.floor(q / side);
        const stale = R() < 0.18;
        ids.push(add(i, [(gx - side / 2) * 1.25, (gy - side / 2) * 0.95, (gy - side / 2) * -0.6], { size: stale ? 0.7 : 1.05, color: stale ? COLORS.violet : COLORS.green, label: q === 0 ? 'requirements · verified / stale' : null }));
      }
      for (let q = 0; q < n / 3; q++) link(ids[Math.floor(R() * n)], ids[Math.floor(R() * n)], 0.12);
    } else if (k === 'dispersal') {
      for (let q = 0; q < ch.constellation.count; q++) {
        const d = [R() - 0.5, (R() - 0.5) * 0.6, R() - 0.5];
        add(i, d.map(v => v * 16), { size: 0.4 + R() * 0.9, color: R() < 0.2 ? COLORS.cyan : COLORS.white });
      }
    }
  });
  return { nodes, edges };
}

/** Camera along the chapter spline at continuous chapter position t (pure). */
export function cameraAlong(t, count) {
  const clamp = v => Math.max(0, Math.min(count - 1, v));
  const i = Math.floor(clamp(t)), f = clamp(t) - i;
  const P = k => chapterView(clamp(k));
  const cr = (a, b, c, d, u) => a.map((_, j) => 0.5 * ((2 * b[j]) + (-a[j] + c[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * u * u * u));
  const s = f * f * (3 - 2 * f);
  return {
    eye: cr(P(i - 1).eye, P(i).eye, P(i + 1).eye, P(i + 2).eye, s),
    target: cr(P(i - 1).target, P(i).target, P(i + 1).target, P(i + 2).target, s)
  };
}

// ── GPU ───────────────────────────────────────────────────────────────────────

const SKY_FS = `#version 300 es
precision highp float;
uniform mat4 uInvVP;
uniform vec3 uCam;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uPlanetDir;
uniform float uMoonPhase;
out vec4 o;

float h31(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

vec3 stars(vec3 d, float scale, float thresh, float t) {
  vec3 p = d * scale, i = floor(p), f = fract(p) - 0.5;
  float h = h31(i);
  if (h < thresh) return vec3(0);
  vec3 off = vec3(h31(i + 3.1), h31(i + 7.7), h31(i + 1.3)) - 0.5;
  float r = length(f - off * 0.7);
  float tw = 0.75 + 0.25 * sin(t * (1.0 + h * 3.0) + h * 50.0);
  float b = smoothstep(0.08, 0.0, r) * tw * (h - thresh) / (1.0 - thresh) * 3.0;
  vec3 tint = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.9, 0.78), h31(i + 9.0));
  return tint * b;
}

bool sphere(vec3 ro, vec3 rd, vec3 c, float r, out float t) {
  vec3 oc = ro - c; float b = dot(oc, rd), q = dot(oc, oc) - r * r, h = b * b - q;
  if (h < 0.0) { t = -1.0; return false; }
  t = -b - sqrt(h); return t > 0.0;
}

vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main() {
  vec2 ndc = gl_FragCoord.xy / uRes * 2.0 - 1.0;
  vec4 w = uInvVP * vec4(ndc, 1.0, 1.0);
  vec3 rd = normalize(w.xyz / w.w - uCam);

  // Deep space: cold base, nebula, galactic band.
  vec3 col = vec3(0.006, 0.009, 0.02);
  float band = exp(-pow(dot(rd, normalize(vec3(0.25, 0.9, 0.35))) * 3.2, 2.0));
  float neb = fbm(rd * 2.4 + vec3(0.0, 0.0, uTime * 0.004));
  float neb2 = fbm(rd * 5.0 - 3.0);
  col += vec3(0.05, 0.08, 0.2) * pow(neb, 2.6) * 2.4;
  col += vec3(0.13, 0.06, 0.22) * pow(neb2, 4.0) * 2.0 * (0.4 + band);
  col += vec3(0.08, 0.1, 0.16) * band * (0.35 + 0.65 * neb2);
  col += stars(rd, 160.0, 0.93, uTime) + stars(rd, 320.0, 0.955, uTime) * 0.8 + stars(rd, 640.0, 0.975, uTime) * 0.6;

  // The planet: distant, so it lives in direction space and keeps its place in the sky.
  vec3 sun = normalize(vec3(-0.55, 0.45, 0.35));
  vec3 pc = uCam + uPlanetDir * 120.0;
  float pr = 34.0, t;
  // Atmospheric halo outside the disc.
  vec3 toC = pc - uCam; float along = dot(toC, rd); float closest = length(toC - rd * along);
  float halo = exp(-max(closest - pr, 0.0) * 0.18) * step(0.0, along);
  vec3 ldir = normalize(cross(cross(rd, toC), toC));
  float lit = clamp(dot(-ldir, sun) * 0.5 + 0.5, 0.0, 1.0);
  col += vec3(0.25, 0.5, 1.0) * halo * 0.55 * lit;
  if (sphere(uCam, rd, pc, pr, t)) {
    vec3 p = uCam + rd * t, n = normalize(p - pc);
    float rot = uTime * 0.01;
    vec3 q = vec3(n.x * cos(rot) - n.z * sin(rot), n.y, n.x * sin(rot) + n.z * cos(rot));
    float land = smoothstep(0.52, 0.6, fbm(q * 3.2));
    float cloud = smoothstep(0.55, 0.75, fbm(q * 6.0 + vec3(uTime * 0.006, 0, 0)));
    float diff = clamp(dot(n, sun), 0.0, 1.0);
    vec3 ocean = vec3(0.02, 0.07, 0.17), ground = vec3(0.09, 0.12, 0.15);
    vec3 surf = mix(ocean, ground, land) * (0.05 + 1.2 * diff);
    surf += vec3(0.04, 0.1, 0.18) * pow(max(dot(reflect(-sun, n), -rd), 0.0), 40.0) * (1.0 - land) * diff * 6.0;
    surf = mix(surf, vec3(0.85, 0.9, 1.0) * (0.04 + diff), cloud * 0.85);
    float night = smoothstep(0.05, -0.2, dot(n, sun));
    surf += vec3(1.0, 0.7, 0.35) * step(0.985, h31(floor(q * 180.0))) * land * night * 0.9;
    float rim = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
    surf += vec3(0.3, 0.55, 1.0) * rim * (0.25 + diff) * 1.4;
    col = surf;
  }

  // The moon, on its orbit around the planet.
  vec3 mc = pc + vec3(cos(uMoonPhase) * 58.0, sin(uMoonPhase * 0.7) * 14.0, sin(uMoonPhase) * 58.0);
  if (sphere(uCam, rd, mc, 5.0, t)) {
    vec3 n = normalize(uCam + rd * t - mc);
    float crater = fbm(n * 9.0);
    col = vec3(0.62, 0.64, 0.68) * (0.4 + 0.6 * crater) * (0.02 + clamp(dot(n, sun), 0.0, 1.0));
  }

  col = aces(col * 1.25);
  col *= 1.0 - 0.35 * dot(ndc * 0.7, ndc * 0.7);
  col += (h31(vec3(gl_FragCoord.xy, uTime)) - 0.5) * 0.012;
  o = vec4(col, 1.0);
}`;

const FULL_VS = `#version 300 es
in vec2 aP; void main() { gl_Position = vec4(aP, 0.0, 1.0); }`;

const STAR_VS = `#version 300 es
in vec3 aPos; in float aSize; in vec3 aColor; in float aAlpha; in float aSpike;
uniform mat4 uVP; uniform float uScale;
out vec3 vColor; out float vAlpha; out float vSpike;
void main() {
  gl_Position = uVP * vec4(aPos, 1.0);
  gl_PointSize = clamp(aSize * uScale / max(gl_Position.w, 0.1), 0.0, 220.0);
  vColor = aColor; vAlpha = aAlpha; vSpike = aSpike;
}`;
const STAR_FS = `#version 300 es
precision highp float;
in vec3 vColor; in float vAlpha; in float vSpike;
out vec4 o;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = length(p);
  float core = exp(-r * r * 26.0) * 1.4;
  float halo = exp(-r * r * 6.0) * 0.55 + exp(-r * 3.0) * 0.18;
  float spikes = vSpike * (exp(-abs(p.x) * 30.0) + exp(-abs(p.y) * 30.0)) * (1.0 - smoothstep(0.0, 1.0, r)) * 1.2;
  float a = (core + halo + spikes) * vAlpha;
  o = vec4(mix(vColor, vec3(1.0), core * 0.6) * a, a);
}`;

const LINE_VS = `#version 300 es
in vec3 aPos; in float aAlpha;
uniform mat4 uVP; out float vA;
void main() { gl_Position = uVP * vec4(aPos, 1.0); vA = aAlpha; }`;
const LINE_FS = `#version 300 es
precision highp float;
in float vA; uniform vec3 uColor; out vec4 o;
void main() { o = vec4(uColor * vA, vA); }`;

const ASCII_FS = `#version 300 es
precision highp float;
uniform sampler2D uScene; uniform sampler2D uAtlas;
uniform vec2 uCell; uniform vec2 uRes; uniform float uGlyphs;
out vec4 o;
void main() {
  vec2 cell = floor(gl_FragCoord.xy / uCell);
  vec3 s = texture(uScene, (cell + 0.5) * uCell / uRes).rgb;
  float lum = clamp(pow(max(s.r, max(s.g, s.b)), 0.6) * 1.2, 0.0, 0.999);
  float idx = floor(lum * uGlyphs);
  vec2 local = fract(gl_FragCoord.xy / uCell);
  float a = texture(uAtlas, vec2((idx + local.x) / uGlyphs, 1.0 - local.y)).a;
  vec3 tint = s / max(max(s.r, max(s.g, s.b)), 0.06);
  o = vec4(mix(vec3(0.01, 0.012, 0.02), tint * (0.5 + 0.7 * lum), a), 1.0);
}`;

const RAMP = ' .·:-=+*%#@';

function compile(gl, type, src) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
function program(gl, vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}
function perspective(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
}
function lookAt(e, c, up) {
  let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2]; let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx; l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
}
function mul(a, b) { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; }
function invert(m) {
  const inv = new Array(16), a = m;
  inv[0] = a[5] * a[10] * a[15] - a[5] * a[11] * a[14] - a[9] * a[6] * a[15] + a[9] * a[7] * a[14] + a[13] * a[6] * a[11] - a[13] * a[7] * a[10];
  inv[4] = -a[4] * a[10] * a[15] + a[4] * a[11] * a[14] + a[8] * a[6] * a[15] - a[8] * a[7] * a[14] - a[12] * a[6] * a[11] + a[12] * a[7] * a[10];
  inv[8] = a[4] * a[9] * a[15] - a[4] * a[11] * a[13] - a[8] * a[5] * a[15] + a[8] * a[7] * a[13] + a[12] * a[5] * a[11] - a[12] * a[7] * a[9];
  inv[12] = -a[4] * a[9] * a[14] + a[4] * a[10] * a[13] + a[8] * a[5] * a[14] - a[8] * a[6] * a[13] - a[12] * a[5] * a[10] + a[12] * a[6] * a[9];
  inv[1] = -a[1] * a[10] * a[15] + a[1] * a[11] * a[14] + a[9] * a[2] * a[15] - a[9] * a[3] * a[14] - a[13] * a[2] * a[11] + a[13] * a[3] * a[10];
  inv[5] = a[0] * a[10] * a[15] - a[0] * a[11] * a[14] - a[8] * a[2] * a[15] + a[8] * a[3] * a[14] + a[12] * a[2] * a[11] - a[12] * a[3] * a[10];
  inv[9] = -a[0] * a[9] * a[15] + a[0] * a[11] * a[13] + a[8] * a[1] * a[15] - a[8] * a[3] * a[13] - a[12] * a[1] * a[11] + a[12] * a[3] * a[9];
  inv[13] = a[0] * a[9] * a[14] - a[0] * a[10] * a[13] - a[8] * a[1] * a[14] + a[8] * a[2] * a[13] + a[12] * a[1] * a[10] - a[12] * a[2] * a[9];
  inv[2] = a[1] * a[6] * a[15] - a[1] * a[7] * a[14] - a[5] * a[2] * a[15] + a[5] * a[3] * a[14] + a[13] * a[2] * a[7] - a[13] * a[3] * a[6];
  inv[6] = -a[0] * a[6] * a[15] + a[0] * a[7] * a[14] + a[4] * a[2] * a[15] - a[4] * a[3] * a[14] - a[12] * a[2] * a[7] + a[12] * a[3] * a[6];
  inv[10] = a[0] * a[5] * a[15] - a[0] * a[7] * a[13] - a[4] * a[1] * a[15] + a[4] * a[3] * a[13] + a[12] * a[1] * a[7] - a[12] * a[3] * a[5];
  inv[14] = -a[0] * a[5] * a[14] + a[0] * a[6] * a[13] + a[4] * a[1] * a[14] - a[4] * a[2] * a[13] - a[12] * a[1] * a[6] + a[12] * a[2] * a[5];
  inv[3] = -a[1] * a[6] * a[11] + a[1] * a[7] * a[10] + a[5] * a[2] * a[11] - a[5] * a[3] * a[10] - a[9] * a[2] * a[7] + a[9] * a[3] * a[6];
  inv[7] = a[0] * a[6] * a[11] - a[0] * a[7] * a[10] - a[4] * a[2] * a[11] + a[4] * a[3] * a[10] + a[8] * a[2] * a[7] - a[8] * a[3] * a[6];
  inv[11] = -a[0] * a[5] * a[11] + a[0] * a[7] * a[9] + a[4] * a[1] * a[11] - a[4] * a[3] * a[9] - a[8] * a[1] * a[7] + a[8] * a[3] * a[5];
  inv[15] = a[0] * a[5] * a[10] - a[0] * a[6] * a[9] - a[4] * a[1] * a[10] + a[4] * a[2] * a[9] + a[8] * a[1] * a[6] - a[8] * a[2] * a[5];
  const det = a[0] * inv[0] + a[1] * inv[4] + a[2] * inv[8] + a[3] * inv[12];
  return inv.map(v => v / det);
}

/**
 * Mount the cosmos.
 * opts: { chapters, chapterT: () => continuous chapter index, reducedMotion, labels: HTMLElement }
 * Returns { stop, setAscii(on), ascii } or null without WebGL2.
 */
export function mountCosmos(canvas, { chapters, chapterT, reducedMotion = false, labels = null }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  let sky, star, line, ascii;
  try {
    sky = program(gl, FULL_VS, SKY_FS); star = program(gl, STAR_VS, STAR_FS);
    line = program(gl, LINE_VS, LINE_FS); ascii = program(gl, FULL_VS, ASCII_FS);
  } catch (err) { console.warn('[meridian] cosmos unavailable:', err.message); return null; }

  const { nodes, edges } = buildConstellations(chapters);
  const N = nodes.length;
  const pos = new Float32Array(N * 3), size = new Float32Array(N), color = new Float32Array(N * 3), alpha = new Float32Array(N), spike = new Float32Array(N);
  nodes.forEach((n, i) => { size[i] = n.size; color.set(n.color, i * 3); spike[i] = n.spike; });
  const linePos = new Float32Array(edges.length * 6), lineAlpha = new Float32Array(edges.length * 2);

  const buf = (data, loc, n, usage = gl.DYNAMIC_DRAW) => {
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    if (loc >= 0) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); }
    return b;
  };
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad);
  buf(new Float32Array([-1, -1, 3, -1, -1, 3]), gl.getAttribLocation(sky, 'aP'), 2, gl.STATIC_DRAW);

  const starVao = gl.createVertexArray(); gl.bindVertexArray(starVao);
  const L = n => gl.getAttribLocation(star, n);
  const bPos = buf(pos, L('aPos'), 3); buf(size, L('aSize'), 1, gl.STATIC_DRAW); buf(color, L('aColor'), 3, gl.STATIC_DRAW);
  const bAlpha = buf(alpha, L('aAlpha'), 1); buf(spike, L('aSpike'), 1, gl.STATIC_DRAW);

  const lineVao = gl.createVertexArray(); gl.bindVertexArray(lineVao);
  const bLine = buf(linePos, gl.getAttribLocation(line, 'aPos'), 3);
  const bLineA = buf(lineAlpha, gl.getAttribLocation(line, 'aAlpha'), 1);
  gl.bindVertexArray(null);

  const U = (p, n) => gl.getUniformLocation(p, n);
  const su = { inv: U(sky, 'uInvVP'), cam: U(sky, 'uCam'), res: U(sky, 'uRes'), time: U(sky, 'uTime'), pdir: U(sky, 'uPlanetDir'), moon: U(sky, 'uMoonPhase') };

  // Offscreen target + glyph atlas for ASCII mode.
  let asciiOn = false, fbo = null, fboTex = null, atlas = null, atlasCell = [0, 0];
  function ensureAscii(cw, ch) {
    if (!fbo) { fbo = gl.createFramebuffer(); fboTex = gl.createTexture(); atlas = gl.createTexture(); }
    gl.bindTexture(gl.TEXTURE_2D, fboTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (atlasCell[0] !== cw || atlasCell[1] !== ch) {
      const c = document.createElement('canvas'); c.width = cw * RAMP.length; c.height = ch;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = `600 ${Math.round(ch * 0.82)}px "Geist Mono", ui-monospace, monospace`;
      x.textAlign = 'center'; x.textBaseline = 'middle';
      [...RAMP].forEach((g, i) => x.fillText(g, i * cw + cw / 2, ch / 2 + 1));
      gl.bindTexture(gl.TEXTURE_2D, atlas); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      atlasCell = [cw, ch];
    }
  }

  // Labels: a pool of absolutely positioned spans.
  const labelled = nodes.map((n, i) => (n.label ? i : -1)).filter(i => i >= 0);
  const spans = labels ? labelled.map(i => { const s = document.createElement('span'); s.textContent = nodes[i].label; labels.append(s); return s; }) : [];

  const form = new Float32Array(chapters.length).fill(0);
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let time = 0, last = 0, raf = 0, stopped = false, camT = chapterT();
  let dirty = true;
  const onMove = e => { if (e.pointerType === 'touch') return; look.tx = (e.clientX / innerWidth) * 2 - 1; look.ty = (e.clientY / innerHeight) * 2 - 1; dirty = true; };
  addEventListener('pointermove', onMove, { passive: true });

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 2);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; if (asciiOn) ensureAscii(atlasCell[0], atlasCell[1]); return true; }
    return false;
  }

  function frame(dt) {
    const resized = resize();
    const target = chapterT();
    if (!reducedMotion) { time += dt; camT += (target - camT) * Math.min(1, dt * 2.6); } else camT = target;
    look.x += (look.tx - look.x) * 0.05; look.y += (look.ty - look.y) * 0.05;

    // Formation: stars converge at the chapter in view, drift apart when it is left.
    for (let c = 0; c < chapters.length; c++) {
      const want = Math.abs(target - c) < 0.5 ? 1 : 0.12;
      form[c] = reducedMotion ? want : form[c] + (want - form[c]) * Math.min(1, dt * 2.2);
    }
    for (let i = 0; i < N; i++) {
      const n = nodes[i], f = form[n.chapter], e = f * f * (3 - 2 * f);
      const wob = reducedMotion ? 0 : Math.sin(time * 0.6 + i * 1.7) * 0.06 * (1 - e * 0.5);
      for (let j = 0; j < 3; j++) pos[i * 3 + j] = n.scatter[j] + (n.home[j] - n.scatter[j]) * e + wob;
      alpha[i] = n.size < 0.01 ? 0 : 0.2 + 0.8 * e;
    }
    edges.forEach(([a, b, al], k) => {
      linePos.set(pos.subarray(a * 3, a * 3 + 3), k * 6); linePos.set(pos.subarray(b * 3, b * 3 + 3), k * 6 + 3);
      const f = form[nodes[a].chapter]; const v = al * Math.max(0, (f - 0.5) * 2);
      lineAlpha[k * 2] = v; lineAlpha[k * 2 + 1] = v;
    });

    const cam = cameraAlong(camT, chapters.length);
    const eye = [cam.eye[0] + look.x * 1.2, cam.eye[1] - look.y * 0.8, cam.eye[2]];
    const aspect = canvas.width / canvas.height;
    const narrow = aspect < 0.9;
    const tgt = narrow ? [cam.target[0] + 6.2, cam.target[1] + 2.5, cam.target[2]] : cam.target;
    const eyeN = narrow ? [eye[0] + 6.2, eye[1] + 2.5, eye[2] + 10] : eye;
    const proj = perspective(narrow ? 1.05 : 0.82, aspect, 0.1, 400);
    const vp = mul(proj, lookAt(eyeN, tgt, [0, 1, 0]));

    const toTarget = asciiOn && fbo;
    gl.bindFramebuffer(gl.FRAMEBUFFER, toTarget ? fbo : null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    gl.useProgram(sky); gl.bindVertexArray(quad);
    gl.uniformMatrix4fv(su.inv, false, invert(vp)); gl.uniform3fv(su.cam, eyeN);
    gl.uniform2f(su.res, canvas.width, canvas.height); gl.uniform1f(su.time, time);
    const pa = 0.4 - camT * 0.11;
    const pd = [Math.sin(pa) * 0.85, -0.42 + camT * 0.012, -Math.cos(pa)]; const pl = Math.hypot(...pd);
    gl.uniform3f(su.pdir, pd[0] / pl, pd[1] / pl, pd[2] / pl);
    gl.uniform1f(su.moon, 1.2 + camT * 0.35 + time * 0.01);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(line); gl.bindVertexArray(lineVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, bLine); gl.bufferSubData(gl.ARRAY_BUFFER, 0, linePos);
    gl.bindBuffer(gl.ARRAY_BUFFER, bLineA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, lineAlpha);
    gl.uniformMatrix4fv(U(line, 'uVP'), false, vp); gl.uniform3f(U(line, 'uColor'), 0.55, 0.75, 1.0);
    gl.drawArrays(gl.LINES, 0, edges.length * 2);

    gl.useProgram(star); gl.bindVertexArray(starVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, bPos); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
    gl.bindBuffer(gl.ARRAY_BUFFER, bAlpha); gl.bufferSubData(gl.ARRAY_BUFFER, 0, alpha);
    gl.uniformMatrix4fv(U(star, 'uVP'), false, vp); gl.uniform1f(U(star, 'uScale'), canvas.height * 0.24);
    gl.drawArrays(gl.POINTS, 0, N);
    gl.disable(gl.BLEND);

    if (toTarget) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(ascii); gl.bindVertexArray(quad);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fboTex); gl.uniform1i(U(ascii, 'uScene'), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(U(ascii, 'uAtlas'), 1);
      gl.uniform2f(U(ascii, 'uCell'), atlasCell[0], atlasCell[1]); gl.uniform2f(U(ascii, 'uRes'), canvas.width, canvas.height);
      gl.uniform1f(U(ascii, 'uGlyphs'), RAMP.length);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // Labels follow their stars.
    if (spans.length) {
      const W = canvas.clientWidth, H = canvas.clientHeight;
      labelled.forEach((i, k) => {
        const f = form[nodes[i].chapter];
        const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
        const cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12], cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13], cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
        const show = f > 0.6 && cw > 0.1;
        const s = spans[k];
        s.style.opacity = show ? String(Math.min(1, (f - 0.6) * 3)) : '0';
        if (show) s.style.transform = `translate(${((cx / cw) * 0.5 + 0.5) * W + 10}px, ${(1 - ((cy / cw) * 0.5 + 0.5)) * H - 7}px)`;
      });
    }
    dirty = false;
    return resized;
  }

  function loop(now) {
    if (stopped) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (!document.hidden && (!reducedMotion || dirty)) frame(dt);
    raf = requestAnimationFrame(loop);
  }
  const onScroll = () => { dirty = true; };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame(0);
  raf = requestAnimationFrame(loop);

  return {
    get ascii() { return asciiOn; },
    setAscii(on) {
      asciiOn = !!on;
      if (asciiOn) { const dpr = Math.min(devicePixelRatio || 1, 2); ensureAscii(Math.round(8 * dpr), Math.round(15 * dpr)); }
      dirty = true;
    },
    stop() { stopped = true; cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); spans.forEach(s => s.remove()); }
  };
}
