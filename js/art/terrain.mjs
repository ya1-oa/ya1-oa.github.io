// A 3D terrain rendered as ASCII on the GPU.
//
// Pass 1 renders a heightfield (the contour field's interference pattern, layered into
// octaves) into a tiny framebuffer with one pixel per character cell. Contour bands are
// drawn on the surface with screen-space derivatives.
// Pass 2 draws the screen: each cell reads its pixel from pass 1 and picks a glyph from
// a runtime-generated font atlas by brightness, tinted with the cell's colour.
//
// The camera flies along a path driven by `progress` (0–1, usually scroll position), and
// the palette drifts between themes along the same path. Requires WebGL2; returns null
// otherwise so callers can fall back to the text renderer.

const RAMP = ' .·:-=+*%#@';
const MESH = 220;     // grid vertices per side
const SPAN = 40;      // world units covered by the mesh

const SCENE_VS = `#version 300 es
precision highp float;
in vec2 a_xz;
uniform mat4 u_viewProj;
uniform vec2 u_origin;
uniform float u_t;
out vec3 v_world;
out float v_h;

float base(vec2 q, float t) {
  return 0.32 * sin(1.7 * q.x + 0.11 * t) * cos(1.3 * q.y - 0.07 * t)
       + 0.22 * sin(0.9 * (q.x + q.y) + 0.05 * t + 1.3)
       + 0.12 * cos(2.3 * q.x - 1.1 * q.y - 0.09 * t);
}
float height(vec2 p, float t) {
  return 3.4 * base(p * 0.26, t) + 1.2 * base(p * 0.63 + 3.1, t * 1.3) + 0.35 * base(p * 1.6 - 7.0, t);
}
void main() {
  vec2 p = a_xz + u_origin;
  float h = height(p, u_t);
  v_world = vec3(p.x, h, p.y);
  v_h = h;
  gl_Position = u_viewProj * vec4(v_world, 1.0);
}`;

const SCENE_FS = `#version 300 es
precision highp float;
in vec3 v_world;
in float v_h;
uniform vec3 u_eye;
uniform vec3 u_low;
uniform vec3 u_mid;
uniform vec3 u_high;
uniform vec3 u_line;
uniform float u_levels;
out vec4 o;
void main() {
  vec3 n = normalize(cross(dFdx(v_world), dFdy(v_world)));
  if (n.y < 0.0) n = -n;
  float light = clamp(dot(n, normalize(vec3(-0.5, 0.8, 0.35))), 0.0, 1.0);
  float hn = clamp(v_h * 0.2 + 0.5, 0.0, 1.0);
  vec3 col = hn < 0.5 ? mix(u_low, u_mid, hn * 2.0) : mix(u_mid, u_high, hn * 2.0 - 1.0);
  float v = v_h * u_levels;
  float d = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 1e-4);
  float line = 1.0 - smoothstep(0.2, 1.1, d);
  float bright = 0.28 + 0.85 * light;
  vec3 c = mix(col * bright, u_line * 1.2, line);
  float dist = length(v_world - u_eye);
  float fog = exp(-dist * 0.045);
  o = vec4(c * fog, max(bright * 0.8, line) * fog);
}`;

const ASCII_VS = `#version 300 es
in vec2 a_p;
void main() { gl_Position = vec4(a_p, 0.0, 1.0); }`;

const ASCII_FS = `#version 300 es
precision highp float;
uniform sampler2D u_scene;
uniform sampler2D u_atlas;
uniform vec2 u_cell;      // cell size in device pixels
uniform vec2 u_grid;      // cells across, down
uniform float u_glyphs;
uniform vec3 u_ink;
uniform float u_time;
out vec4 o;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 frag = vec2(gl_FragCoord.x, gl_FragCoord.y);
  vec2 cell = floor(frag / u_cell);
  vec4 s = texture(u_scene, (cell + 0.5) / u_grid);
  float lum = clamp(pow(max(s.a, max(s.r, max(s.g, s.b))), 0.75) * 1.1, 0.0, 0.999);
  // Sky: a sparse, slowly twinkling star field.
  if (s.a <= 0.0) { float h = hash(cell); lum = h > 0.985 ? 0.12 + 0.12 * sin(u_time * (0.5 + h) + h * 40.0) : 0.0; s = vec4(0.8, 0.85, 1.0, 1.0); }
  float idx = floor(lum * u_glyphs);
  vec2 local = fract(frag / u_cell);
  vec2 auv = vec2((idx + local.x) / u_glyphs, 1.0 - local.y);
  float a = texture(u_atlas, auv).a;
  vec3 tint = s.rgb / max(max(s.r, max(s.g, s.b)), 0.08);
  o = vec4(mix(u_ink, tint * (0.45 + 0.75 * lum), a), 1.0);
}`;

export const THEMES = [
  { low: '#1b1446', mid: '#2fb8ff', high: '#ffe08a', line: '#ff6b4a' },   // dusk: violet, cyan, gold
  { low: '#0f2a2a', mid: '#3ff0b2', high: '#f4ffd8', line: '#7ad7ff' },   // aurora
  { low: '#2a0f2e', mid: '#ff4fa3', high: '#ffd36b', line: '#7cf3ff' },   // neon
  { low: '#10161f', mid: '#8aa6ff', high: '#ffffff', line: '#ff9a3c' }    // night
];

const hex = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
function program(gl, vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}

// Column-major 4×4 helpers.
function perspective(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
}
function lookAt(e, c, up) {
  let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2];
  let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
  l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
    -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
}
function mul(a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}

/** Camera along the flight path. Pure, so it can be tested. */
export function cameraAt(s, look = { x: 0, y: 0 }) {
  const z = -s * 60;
  const x = Math.sin(s * 5.1) * 4 + Math.sin(s * 1.7) * 2;
  const y = 4.4 + Math.sin(s * 7.3) * 1.1;
  const eye = [x, y, z];
  const target = [x + Math.sin(s * 5.1 + 0.6) * 2 + look.x * 2.5, y - 1.7 - look.y * 1.2, z - 8];
  return { eye, target };
}

/** Palette at progress s: drifts through THEMES. */
export function themeAt(s, themes = THEMES) {
  const f = Math.max(0, Math.min(0.9999, s)) * (themes.length - 1);
  const i = Math.floor(f), t = f - i;
  const a = themes[i], b = themes[Math.min(themes.length - 1, i + 1)];
  const out = {};
  for (const k of ['low', 'mid', 'high', 'line']) out[k] = mixc(hex(a[k]), hex(b[k]), t * t * (3 - 2 * t));
  return out;
}

/**
 * Mount the terrain into `canvas`.
 * Options: { cellPx: [w, h] (CSS px), progress: () => 0..1, reducedMotion, ink, font, themes }
 * Returns { stop, render } or null without WebGL2.
 */
export function mountTerrain(canvas, opts = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const { cellPx = [8, 15], progress = () => 0, reducedMotion = false, ink = '#07080c', font = '600 15px "Geist Mono", ui-monospace, monospace', themes = THEMES } = opts;
  let sceneProg, asciiProg;
  try {
    sceneProg = program(gl, SCENE_VS, SCENE_FS);
    asciiProg = program(gl, ASCII_VS, ASCII_FS);
  } catch (err) {
    console.warn('[meridian] terrain unavailable:', err.message);
    return null;
  }

  // Terrain mesh (indices into a regular grid).
  const verts = new Float32Array(MESH * MESH * 2);
  for (let j = 0; j < MESH; j++) for (let i = 0; i < MESH; i++) {
    verts[(j * MESH + i) * 2] = (i / (MESH - 1) - 0.5) * SPAN;
    verts[(j * MESH + i) * 2 + 1] = (j / (MESH - 1) - 0.5) * SPAN;
  }
  const idx = new Uint32Array((MESH - 1) * (MESH - 1) * 6);
  let k = 0;
  for (let j = 0; j < MESH - 1; j++) for (let i = 0; i < MESH - 1; i++) {
    const a = j * MESH + i, b = a + 1, c = a + MESH, d = c + 1;
    idx.set([a, c, b, b, c, d], k); k += 6;
  }
  const sceneVao = gl.createVertexArray();
  gl.bindVertexArray(sceneVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  const aXz = gl.getAttribLocation(sceneProg, 'a_xz');
  gl.enableVertexAttribArray(aXz);
  gl.vertexAttribPointer(aXz, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

  const quadVao = gl.createVertexArray();
  gl.bindVertexArray(quadVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aP = gl.getAttribLocation(asciiProg, 'a_p');
  gl.enableVertexAttribArray(aP);
  gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  // Glyph atlas, drawn once with the page's monospace font.
  const atlasTex = gl.createTexture();
  let atlasCell = [0, 0];
  function buildAtlas(cw, ch) {
    const c = document.createElement('canvas');
    c.width = cw * RAMP.length; c.height = ch;
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.font = font.replace(/\d+px/, `${Math.round(ch * 0.82)}px`);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    [...RAMP].forEach((g, i) => x.fillText(g, i * cw + cw / 2, ch / 2 + 1));
    gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    atlasCell = [cw, ch];
  }

  // Low-resolution scene target: one pixel per character cell.
  const sceneTex = gl.createTexture();
  const depth = gl.createRenderbuffer();
  const fbo = gl.createFramebuffer();
  let grid = [0, 0], cell = [0, 0];

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    const cw = Math.round(cellPx[0] * dpr), ch = Math.round(cellPx[1] * dpr);
    if (atlasCell[0] !== cw || atlasCell[1] !== ch) buildAtlas(cw, ch);
    if (canvas.width === w && canvas.height === h && cell[0] === cw) return;
    canvas.width = w; canvas.height = h;
    cell = [cw, ch];
    grid = [Math.ceil(w / cw), Math.ceil(h / ch)];
    gl.bindTexture(gl.TEXTURE_2D, sceneTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, grid[0], grid[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, grid[0], grid[1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  const U = (p, n) => gl.getUniformLocation(p, n);
  const su = { vp: U(sceneProg, 'u_viewProj'), origin: U(sceneProg, 'u_origin'), t: U(sceneProg, 'u_t'), eye: U(sceneProg, 'u_eye'), low: U(sceneProg, 'u_low'), mid: U(sceneProg, 'u_mid'), high: U(sceneProg, 'u_high'), line: U(sceneProg, 'u_line'), levels: U(sceneProg, 'u_levels') };
  const au = { time: U(asciiProg, 'u_time'), scene: U(asciiProg, 'u_scene'), atlas: U(asciiProg, 'u_atlas'), cell: U(asciiProg, 'u_cell'), grid: U(asciiProg, 'u_grid'), glyphs: U(asciiProg, 'u_glyphs'), ink: U(asciiProg, 'u_ink') };
  const inkRgb = hex(ink);

  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let clock = 0, smooth = progress(), last = 0, raf = 0, stopped = false;

  function render(dt = 0) {
    resize();
    if (!reducedMotion) clock += dt;
    const target = reducedMotion ? 0 : progress();
    smooth += (target - smooth) * (reducedMotion ? 1 : Math.min(1, dt * 3.5));
    look.x += (look.tx - look.x) * 0.06; look.y += (look.ty - look.y) * 0.06;
    const s = smooth + clock * 0.0015;
    const { eye, target: tgt } = cameraAt(s, look);
    const vp = mul(perspective(0.95, grid[0] * cell[0] / (grid[1] * cell[1]), 0.1, 60), lookAt(eye, tgt, [0, 1, 0]));
    const step = SPAN / (MESH - 1);
    const origin = [Math.round(eye[0] / step) * step, Math.round((eye[2] - SPAN * 0.42) / step) * step];
    const th = themeAt(smooth, themes);

    // Pass 1: scene into the cell-sized target.
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, grid[0], grid[1]);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(sceneProg);
    gl.bindVertexArray(sceneVao);
    gl.uniformMatrix4fv(su.vp, false, vp);
    gl.uniform2f(su.origin, origin[0], origin[1]);
    gl.uniform1f(su.t, 40 + clock * 0.6);
    gl.uniform3fv(su.eye, eye);
    gl.uniform3fv(su.low, th.low); gl.uniform3fv(su.mid, th.mid); gl.uniform3fv(su.high, th.high); gl.uniform3fv(su.line, th.line);
    gl.uniform1f(su.levels, 1.4);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);
    gl.disable(gl.DEPTH_TEST);

    // Pass 2: glyphs.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(asciiProg);
    gl.bindVertexArray(quadVao);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sceneTex); gl.uniform1i(au.scene, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, atlasTex); gl.uniform1i(au.atlas, 1);
    gl.uniform2f(au.cell, cell[0], cell[1]);
    gl.uniform2f(au.grid, grid[0], grid[1]);
    gl.uniform1f(au.glyphs, RAMP.length);
    gl.uniform3fv(au.ink, inkRgb);
    gl.uniform1f(au.time, clock);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(now) {
    if (stopped) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (!document.hidden) render(dt);
    raf = requestAnimationFrame(loop);
  }

  const onMove = e => {
    if (e.pointerType === 'touch') return;
    look.tx = (e.clientX / innerWidth) * 2 - 1;
    look.ty = (e.clientY / innerHeight) * 2 - 1;
  };
  addEventListener('pointermove', onMove, { passive: true });
  const ro = new ResizeObserver(() => render(0));
  ro.observe(canvas);

  const start = () => { if (reducedMotion) render(0); else raf = requestAnimationFrame(loop); };
  if (document.fonts?.ready) document.fonts.ready.then(() => { atlasCell = [0, 0]; start(); }); else start();

  return {
    render,
    stop() { stopped = true; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', onMove); }
  };
}
