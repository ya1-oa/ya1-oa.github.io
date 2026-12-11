// The contour field as a fragment shader. The base pattern is ported line-for-line from
// field.mjs; the moving wells are computed in JS by the same `wellsAt` and passed as
// uniforms, so the two renderers cannot drift apart in motion.
//
// Iso-lines are anti-aliased with screen-space derivatives (fwidth), which is why WebGL2
// (or WebGL1 + OES_standard_derivatives) is required. Without it, `mountShader` returns
// null and the caller falls back to the text renderer.

import { createWells, wellsAt, LEVELS, INDEX } from './field.mjs';

const MAX_WELLS = 8;

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = (webgl2) => `${webgl2 ? '' : '#extension GL_OES_standard_derivatives : enable\n'}precision highp float;
uniform vec2 u_res;
uniform float u_t;
uniform vec4 u_wells[${MAX_WELLS}];   // x, y, amp, sigma
uniform vec3 u_ink;
uniform vec3 u_line;
uniform vec3 u_index;
uniform vec3 u_signal;
uniform float u_pointer;               // 1 when the pointer well is active

float base(vec2 q, float t) {
  return 0.32 * sin(1.7 * q.x + 0.11 * t) * cos(1.3 * q.y - 0.07 * t)
       + 0.22 * sin(0.9 * (q.x + q.y) + 0.05 * t + 1.3)
       + 0.12 * cos(2.3 * q.x - 1.1 * q.y - 0.09 * t);
}

float field(vec2 q) {
  float v = base(q, u_t);
  for (int i = 0; i < ${MAX_WELLS}; i++) {
    vec4 w = u_wells[i];
    vec2 d = q - w.xy;
    v += w.z * exp(-dot(d, d) / (2.0 * w.w * w.w));
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 q = vec2((uv.x * 2.0 - 1.0) * aspect, 1.0 - uv.y * 2.0);   // y down, as in field.mjs
  float v = field(q) * ${LEVELS.toFixed(1)};
  float fw = max(fwidth(v), 1e-4);
  float d = abs(fract(v - 0.5) - 0.5) / fw;                        // distance to iso-line, px
  float k = floor(v + 0.5);
  float isIndex = 1.0 - step(0.5, abs(mod(k, ${INDEX.toFixed(1)})));
  float line = 1.0 - smoothstep(0.4, 1.3 + isIndex * 0.9, d);
  // Gentle hillshade so slopes read as relief.
  vec2 g = vec2(dFdx(v), -dFdy(v));
  float shade = clamp(0.5 + dot(normalize(vec3(-g, 1.0)), normalize(vec3(-0.6, 0.7, 0.4))) * 0.12, 0.0, 1.0);
  vec3 col = u_ink * (0.85 + shade * 0.3);
  vec3 lineCol = mix(u_line, u_index, isIndex);
  // Contours around the pointer well take the signal colour.
  vec4 pw = u_wells[${MAX_WELLS - 1}];
  float near = u_pointer * exp(-dot(q - pw.xy, q - pw.xy) / (2.0 * pw.w * pw.w * 2.2));
  lineCol = mix(lineCol, u_signal, near);
  col = mix(col, lineCol, line * (0.55 + 0.45 * isIndex));
  ${webgl2 ? 'o' : 'gl_FragColor'} = vec4(col, 1.0);
}`;

function hex(c) {
  const n = parseInt(c.replace('#', ''), 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader compile failed');
  return s;
}

/**
 * Mount the shader into `canvas`. Returns { stop } or null when WebGL is unavailable.
 * Options: { reducedMotion, seed, palette: { ink, line, index, signal } }
 */
export function mountShader(canvas, { reducedMotion = false, seed = 7, palette = {} } = {}) {
  let gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  const webgl2 = !!gl;
  if (!gl) {
    gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl || !gl.getExtension('OES_standard_derivatives')) return null;
  }
  const colors = { ink: '#0f110e', line: '#6f7a6c', index: '#e8e4d8', signal: '#ff8155', ...palette };
  let program;
  try {
    const fragSrc = webgl2
      ? `#version 300 es\nout highp vec4 o;\n${FRAG(true)}`
      : FRAG(false);
    const vertSrc = webgl2 ? `#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }` : VERT;
    program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertSrc));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragSrc));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'link failed');
  } catch (err) {
    console.warn('[meridian] shader unavailable, falling back to text:', err.message);
    return null;
  }
  gl.useProgram(program);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = name => gl.getUniformLocation(program, name);
  const u = { res: U('u_res'), t: U('u_t'), wells: U('u_wells'), ink: U('u_ink'), line: U('u_line'), index: U('u_index'), signal: U('u_signal'), pointer: U('u_pointer') };
  gl.uniform3fv(u.ink, hex(colors.ink));
  gl.uniform3fv(u.line, hex(colors.line));
  gl.uniform3fv(u.index, hex(colors.index));
  gl.uniform3fv(u.signal, hex(colors.signal));

  const wells = createWells(seed);
  const pointer = { x: 0, y: 0, active: 0, target: 0 };
  let t = 40, last = 0, raf = 0, stopped = false;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  }

  function render() {
    resize();
    const aspect = canvas.width / canvas.height;
    const placed = wellsAt(wells, t, aspect);
    const data = new Float32Array(MAX_WELLS * 4);
    for (let i = 0; i < MAX_WELLS; i++) data[i * 4 + 3] = 1; // unused wells: amp 0, sigma 1 (no 0/0)
    placed.slice(0, MAX_WELLS - 1).forEach((w, i) => data.set([w.x, w.y, w.amp, w.sigma], i * 4));
    pointer.active += (pointer.target - pointer.active) * 0.12;
    data.set([pointer.x * aspect, pointer.y, 0.9 * pointer.active, 0.16], (MAX_WELLS - 1) * 4);
    gl.uniform4fv(u.wells, data);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform1f(u.t, t);
    gl.uniform1f(u.pointer, Math.min(1, pointer.active));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(now) {
    if (stopped) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (!reducedMotion) t += dt * 0.9;
    render();
    raf = requestAnimationFrame(loop);
  }

  function onMove(e) {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    pointer.target = 1;
    if (reducedMotion) render();
  }
  function onLeave() { pointer.target = 0; if (reducedMotion) { pointer.active = 0; render(); } }
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  // Keyboard: arrows move the well, so the interaction is not pointer-only.
  function onKey(e) {
    const step = 0.06;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!moves[e.key]) return;
    e.preventDefault();
    pointer.x = Math.max(-1, Math.min(1, pointer.x + moves[e.key][0]));
    pointer.y = Math.max(-1, Math.min(1, pointer.y + moves[e.key][1]));
    pointer.target = 1;
    if (reducedMotion) { pointer.active = 1; render(); }
  }
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', onKey);

  if (reducedMotion) render(); else raf = requestAnimationFrame(loop);
  const ro = new ResizeObserver(() => { if (reducedMotion) render(); });
  ro.observe(canvas);

  return {
    webgl2,
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('keydown', onKey);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}
