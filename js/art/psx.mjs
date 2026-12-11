// PSX: a tiny renderer that behaves like 1995 hardware, plus a CRT.
//
//   low-res target   the scene renders at about a quarter of screen resolution, then is
//                    upscaled with nearest filtering, like a 320×240 framebuffer
//   vertex snapping  clip-space positions snap to that grid, so geometry jitters as it moves
//   affine textures  UVs interpolate in screen space (uv·w / w trick), so textures swim
//   Gouraud          lighting per vertex on flat-shaded, low-poly meshes; distance fog
//   15-bit colour    5 bits per channel with a 4×4 Bayer dither, applied per low-res pixel
//   CRT              scanlines, an aperture-grille mask, a little bloom and a vignette
//
// No libraries. Returns null without WebGL2 so callers can fall back.

const MESH_VS = `#version 300 es
in vec3 aPos; in vec3 aNor; in vec3 aCol; in vec2 aUv;
uniform mat4 uVP; uniform mat4 uModel; uniform vec2 uLow; uniform vec3 uSun; uniform float uEmit; uniform float uFogFar;
out vec3 vCol; out vec3 vUvw; out float vFog;
void main() {
  vec4 world = uModel * vec4(aPos, 1.0);
  vec3 n = normalize(mat3(uModel) * aNor);
  vec4 clip = uVP * world;
  vec2 grid = uLow * 0.5;
  clip.xy = floor(clip.xy / clip.w * grid + 0.5) / grid * clip.w;   // PS1 vertex snapping
  gl_Position = clip;
  float lambert = max(dot(n, uSun), 0.0);
  vCol = aCol * mix(0.14 + 0.86 * lambert, 1.0, uEmit);
  vUvw = vec3(aUv * clip.w, clip.w);                                // affine texture mapping
  vFog = clamp(clip.w / uFogFar, 0.0, 1.0);
}`;

const MESH_FS = `#version 300 es
precision highp float;
in vec3 vCol; in vec3 vUvw; in float vFog;
uniform sampler2D uTex; uniform float uUseTex; uniform vec3 uFog; uniform float uAlpha;
out vec4 o;
void main() {
  vec3 c = vCol;
  if (uUseTex > 0.5) c *= texture(uTex, vUvw.xy / vUvw.z).rgb;
  o = vec4(mix(c, uFog, vFog * vFog) * uAlpha, uAlpha);
}`;

const POINT_VS = `#version 300 es
in vec3 aPos; in vec3 aCol; in float aSize;
uniform mat4 uVP; uniform vec2 uLow; uniform float uSky;
out vec3 vCol;
void main() {
  vec4 clip = uVP * vec4(aPos, uSky > 0.5 ? 0.0 : 1.0);
  if (uSky > 0.5) clip = clip.xyww;                                 // stars at infinity
  vec2 grid = uLow * 0.5;
  clip.xy = floor(clip.xy / clip.w * grid + 0.5) / grid * clip.w;
  gl_Position = clip;
  gl_PointSize = aSize;
  vCol = aCol;
}`;
const POINT_FS = `#version 300 es
precision highp float;
in vec3 vCol; out vec4 o;
void main() { o = vec4(vCol, 1.0); }`;

const FULL_VS = `#version 300 es
in vec2 aP; void main() { gl_Position = vec4(aP, 0.0, 1.0); }`;

const CRT_FS = `#version 300 es
precision highp float;
uniform sampler2D uScene; uniform vec2 uLow; uniform vec2 uOut; uniform float uTime; uniform float uMask;
out vec4 o;
float bayer(vec2 p) {
  int x = int(mod(p.x, 4.0)), y = int(mod(p.y, 4.0));
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return float(m[y * 4 + x]) / 16.0 - 0.5;
}
vec3 px(vec2 cell) { return texture(uScene, (cell + 0.5) / uLow).rgb; }
void main() {
  vec2 uv = gl_FragCoord.xy / uOut;
  vec2 p = uv * uLow;
  vec2 cell = floor(p);
  vec3 c = px(cell);
  // A little bloom from neighbouring low-res pixels.
  vec3 b = (px(cell + vec2(1, 0)) + px(cell - vec2(1, 0)) + px(cell + vec2(0, 1)) + px(cell - vec2(0, 1))) * 0.25;
  c += max(b - 0.45, 0.0) * 0.6;
  // 15-bit colour with ordered dithering, per low-res pixel.
  c = floor(c * 31.0 + 0.5 + bayer(cell)) / 31.0;
  // Scanlines on low-res rows, aperture grille on output columns.
  float row = fract(p.y);
  c *= 0.72 + 0.28 * sin(row * 3.14159);
  float m = mod(gl_FragCoord.x, 3.0);
  vec3 mask = m < 1.0 ? vec3(1.0, 0.82, 0.82) : m < 2.0 ? vec3(0.82, 1.0, 0.82) : vec3(0.82, 0.82, 1.0);
  c *= mix(vec3(1.0), mask, uMask);
  vec2 v = uv * 2.0 - 1.0;
  c *= 1.0 - 0.28 * dot(v * 0.8, v * 0.8);
  c *= 0.985 + 0.015 * sin(uTime * 60.0);
  o = vec4(c * 1.12, 1.0);
}`;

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

// ── math ───────────────────────────────────────────────────────────────────
export function perspective(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
}
export function lookAt(e, c, up = [0, 1, 0]) {
  let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2]; let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx; l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
}
export function mul(a, b) { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; }
export function model(t = [0, 0, 0], s = 1, ry = 0, rx = 0) {
  const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
  return [cy * s, 0, -sy * s, 0, sy * sx * s, cx * s, cy * sx * s, 0, sy * cx * s, -sx * s, cy * cx * s, 0, t[0], t[1], t[2], 1];
}
export function project(vp, p, w, h) {
  const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13], cw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
  if (cw <= 0.05) return null;
  return [((x / cw) * 0.5 + 0.5) * w, (1 - ((y / cw) * 0.5 + 0.5)) * h];
}

// ── geometry (flat-shaded: every triangle owns its vertices) ─────────────────
export function icosphere(subdiv = 1) {
  const t = (1 + Math.sqrt(5)) / 2;
  let v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(p => { const l = Math.hypot(...p); return p.map(c => c / l); });
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let s = 0; s < subdiv; s++) {
    const cache = new Map(), nf = [];
    const mid = (a, b) => { const k = a < b ? `${a},${b}` : `${b},${a}`; if (cache.has(k)) return cache.get(k); const m = v[a].map((c, i) => (c + v[b][i]) / 2); const l = Math.hypot(...m); v.push(m.map(c => c / l)); cache.set(k, v.length - 1); return v.length - 1; };
    for (const [a, b, c] of f) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); nf.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
    f = nf;
  }
  return { v, f };
}

/** Build flat-shaded triangle arrays. colour(faceCentre, i) → [r,g,b]; uv optional. */
export function flatMesh({ v, f }, colour = () => [1, 1, 1], uv = null) {
  const pos = [], nor = [], col = [], uvs = [];
  f.forEach((tri, i) => {
    const [a, b, c] = tri.map(k => v[k]);
    const e1 = b.map((x, j) => x - a[j]), e2 = c.map((x, j) => x - a[j]);
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
    const centre = [0, 1, 2].map(j => (a[j] + b[j] + c[j]) / 3);
    const k = colour(centre, i);
    for (const p of [a, b, c]) { pos.push(...p); nor.push(...n); col.push(...k); uvs.push(...(uv ? uv(p) : [0, 0])); }
  });
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col), uv: new Float32Array(uvs), count: pos.length / 3 };
}

export const OCTA = { v: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], f: [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]] };
export const CUBE = (() => {
  const v = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
  const q = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]];
  return { v, f: q.flatMap(([a, b, c, d]) => [[a, b, c], [a, c, d]]) };
})();

// ── renderer ─────────────────────────────────────────────────────────────────
export function createPSX(canvas, { pixel = 3.5 } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  let meshP, pointP, crtP;
  try { meshP = program(gl, MESH_VS, MESH_FS); pointP = program(gl, POINT_VS, POINT_FS); crtP = program(gl, FULL_VS, CRT_FS); }
  catch (err) { console.warn('[meridian] psx unavailable:', err.message); return null; }
  const U = (p, n) => gl.getUniformLocation(p, n);

  const quad = gl.createVertexArray(); gl.bindVertexArray(quad);
  const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const qa = gl.getAttribLocation(crtP, 'aP'); gl.enableVertexAttribArray(qa); gl.vertexAttribPointer(qa, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const low = { w: 320, h: 240 };
  const blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
  const tex = gl.createTexture(), depth = gl.createRenderbuffer(), fbo = gl.createFramebuffer();

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    const lw = Math.max(80, Math.round(canvas.clientWidth / pixel)), lh = Math.max(60, Math.round(canvas.clientHeight / pixel));
    if (canvas.width === w && canvas.height === h && low.w === lw && low.h === lh) return false;
    canvas.width = w; canvas.height = h; low.w = lw; low.h = lh;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, lw, lh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, lw, lh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return true;
  }

  function vao(prog, attrs) {
    const a = gl.createVertexArray(); gl.bindVertexArray(a);
    const bufs = {};
    for (const [name, data, n, dyn] of attrs) {
      const loc = gl.getAttribLocation(prog, name);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      if (loc >= 0) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); }
      bufs[name] = b;
    }
    gl.bindVertexArray(null);
    return { vao: a, bufs };
  }

  /** A static mesh. */
  function mesh(m) { return { ...vao(meshP, [['aPos', m.pos, 3], ['aNor', m.nor, 3], ['aCol', m.col, 3], ['aUv', m.uv, 2]]), count: m.count }; }
  /** Dynamic lines: positions and colours can be rewritten each frame. */
  function lines(max) {
    const pos = new Float32Array(max * 6), col = new Float32Array(max * 6), nor = new Float32Array(max * 6), uv = new Float32Array(max * 4);
    return { ...vao(meshP, [['aPos', pos, 3, true], ['aNor', nor, 3], ['aCol', col, 3, true], ['aUv', uv, 2]]), pos, col, count: 0 };
  }
  function points(pos, col, size, dyn = false) { return { ...vao(pointP, [['aPos', pos, 3, dyn], ['aCol', col, 3, dyn], ['aSize', size, 1, dyn]]), pos, col, size, count: pos.length / 3 }; }
  function texture(canvasOrImage) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvasOrImage);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }

  let frame = null;
  function begin({ vp, sun = [0.5, 0.6, 0.4], fog = [0, 0, 0], fogFar = 200, clear = [0.01, 0.012, 0.025] }) {
    resize();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, blank);   // never sample the target we draw into
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, low.w, low.h);
    gl.clearColor(...clear, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const l = Math.hypot(...sun);
    frame = { vp, sun: sun.map(x => x / l), fog, fogFar };
  }
  /** Swap camera and fog without clearing (e.g. after a sky pass). */
  function setView(vp, fogFar = frame.fogFar) { frame = { ...frame, vp, fogFar }; gl.clear(gl.DEPTH_BUFFER_BIT); }
  function draw(m, { modelM = model(), emit = 0, tex: tx = null, alpha = 1, mode = 'tris', depthTest = true, additive = false } = {}) {
    gl.useProgram(meshP); gl.bindVertexArray(m.vao);
    if (depthTest) gl.enable(gl.DEPTH_TEST); else gl.disable(gl.DEPTH_TEST);
    if (additive || alpha < 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); } else { gl.disable(gl.BLEND); gl.depthMask(true); }
    gl.uniformMatrix4fv(U(meshP, 'uVP'), false, frame.vp); gl.uniformMatrix4fv(U(meshP, 'uModel'), false, modelM);
    gl.uniform2f(U(meshP, 'uLow'), low.w, low.h); gl.uniform3fv(U(meshP, 'uSun'), frame.sun); gl.uniform1f(U(meshP, 'uEmit'), emit);
    gl.uniform1f(U(meshP, 'uFogFar'), frame.fogFar); gl.uniform3fv(U(meshP, 'uFog'), frame.fog); gl.uniform1f(U(meshP, 'uAlpha'), alpha);
    gl.uniform1f(U(meshP, 'uUseTex'), tx ? 1 : 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx || blank); gl.uniform1i(U(meshP, 'uTex'), 0);
    if (mode === 'lines') {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.bufs.aPos); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.pos.subarray(0, m.count * 6));
      gl.bindBuffer(gl.ARRAY_BUFFER, m.bufs.aCol); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.col.subarray(0, m.count * 6));
      gl.drawArrays(gl.LINES, 0, m.count * 2);
    } else gl.drawArrays(gl.TRIANGLES, 0, m.count);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  function drawPoints(p, { sky = false, update = false } = {}) {
    gl.useProgram(pointP); gl.bindVertexArray(p.vao);
    if (update) {
      gl.bindBuffer(gl.ARRAY_BUFFER, p.bufs.aPos); gl.bufferSubData(gl.ARRAY_BUFFER, 0, p.pos);
      gl.bindBuffer(gl.ARRAY_BUFFER, p.bufs.aCol); gl.bufferSubData(gl.ARRAY_BUFFER, 0, p.col);
      gl.bindBuffer(gl.ARRAY_BUFFER, p.bufs.aSize); gl.bufferSubData(gl.ARRAY_BUFFER, 0, p.size);
    }
    gl.enable(gl.DEPTH_TEST); gl.depthMask(!sky); gl.depthFunc(sky ? gl.LEQUAL : gl.LESS);
    gl.uniformMatrix4fv(U(pointP, 'uVP'), false, frame.vp); gl.uniform2f(U(pointP, 'uLow'), low.w, low.h); gl.uniform1f(U(pointP, 'uSky'), sky ? 1 : 0);
    gl.drawArrays(gl.POINTS, 0, p.count);
    gl.depthMask(true); gl.depthFunc(gl.LESS);
  }
  function end(time = 0) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(crtP); gl.bindVertexArray(quad);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U(crtP, 'uScene'), 0);
    gl.uniform2f(U(crtP, 'uLow'), low.w, low.h); gl.uniform2f(U(crtP, 'uOut'), canvas.width, canvas.height);
    gl.uniform1f(U(crtP, 'uTime'), time); gl.uniform1f(U(crtP, 'uMask'), canvas.width > 900 ? 1 : 0.4);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { gl, low, resize, mesh, lines, points, texture, begin, setView, draw, drawPoints, end };
}
