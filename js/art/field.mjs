// Contour field — an original procedural piece rendered as text.
//
// A smooth scalar field (drifting Gaussian wells over a low-frequency interference
// pattern) is drawn as a topographic map. Each character cell lying on an iso-line gets
// a glyph chosen from the local gradient, so the glyphs follow the contour direction
// instead of encoding brightness. Every INDEX-th level is an index contour.
//
// This module is pure: no DOM, no globals, deterministic for a given (seed, t). It runs
// in Node (the build pre-renders a still frame into the HTML) and in the browser.

export const LEVELS = 7;        // iso-levels across the field's typical range
export const INDEX = 5;         // every 5th level is an index contour
export const CHAR_ASPECT = 0.6; // monospace cell width / height

// Mulberry32: small, fast, deterministic PRNG.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Well paths are Lissajous curves, so the motion is smooth, bounded and loops slowly.
export function createWells(seed = 7, count = 5) {
  const r = rng(seed);
  return Array.from({ length: count }, (_, i) => ({
    ax: 0.35 + r() * 0.75, ay: 0.25 + r() * 0.55,
    fx: 0.05 + r() * 0.07, fy: 0.04 + r() * 0.06,
    px: r() * Math.PI * 2, py: r() * Math.PI * 2,
    amp: (i % 2 ? -1 : 1) * (0.55 + r() * 0.5),
    sigma: 0.12 + r() * 0.16
  }));
}

// Positions of the wells at time t, in field units (y in [-1, 1]).
export function wellsAt(wells, t, aspect = 1.6) {
  return wells.map(w => ({
    x: Math.sin(t * w.fx + w.px) * w.ax * aspect * 0.8,
    y: Math.cos(t * w.fy + w.py) * w.ay,
    amp: w.amp,
    sigma: w.sigma
  }));
}

// The base pattern. Mirrored exactly in GLSL (js/art/shader.mjs).
export function base(x, y, t) {
  return 0.32 * Math.sin(1.7 * x + 0.11 * t) * Math.cos(1.3 * y - 0.07 * t)
       + 0.22 * Math.sin(0.9 * (x + y) + 0.05 * t + 1.3)
       + 0.12 * Math.cos(2.3 * x - 1.1 * y - 0.09 * t);
}

export function sample(x, y, t, placed) {
  let v = base(x, y, t);
  for (const w of placed) {
    const dx = x - w.x, dy = y - w.y;
    v += w.amp * Math.exp(-(dx * dx + dy * dy) / (2 * w.sigma * w.sigma));
  }
  return v;
}

// Map a tangent direction to a glyph. Angles are in screen space (y grows downward).
const NORMAL = ['-', '\\', '|', '/'];
const HEAVY = ['=', '\\', '|', '/'];
export function glyphFor(gx, gy, heavy) {
  let a = Math.atan2(gy, gx) + Math.PI / 2;          // tangent is perpendicular to gradient
  a = ((a % Math.PI) + Math.PI) % Math.PI;            // fold into [0, π)
  const bin = Math.floor((a + Math.PI / 8) / (Math.PI / 4)) % 4;
  return (heavy ? HEAVY : NORMAL)[bin];
}

// Cheap deterministic per-cell hash for the stipple shading.
function cellHash(c, r) {
  let h = Math.imul(c * 374761393 + r * 668265263, 1274126177);
  h ^= h >>> 13;
  return ((Math.imul(h, 1103515245) >>> 0) % 1000) / 1000;
}

/**
 * Render one frame.
 * @returns {{ lines: string, index: string }} two equally sized text layers: regular
 *   contours with stipple shading, and index contours. They are meant to be stacked.
 */
export function renderFrame(cols, rows, t, { seed = 7, extraWells = [], levels = LEVELS } = {}) {
  cols = Math.max(1, cols | 0);
  rows = Math.max(1, rows | 0);
  const aspect = (cols * CHAR_ASPECT) / rows;
  const placed = wellsAt(createWells(seed), t, aspect).concat(extraWells);
  const cell = 2 / rows;            // one cell, in field units (isotropic after aspect fix)
  const h = cell * 0.5;
  const lx = -0.6, ly = -0.7, lz = 0.4; // light direction for stipple shading
  const regular = [];
  const index = [];
  for (let r = 0; r < rows; r++) {
    let a = '', b = '';
    const y = ((r + 0.5) / rows) * 2 - 1;
    for (let c = 0; c < cols; c++) {
      const x = (((c + 0.5) / cols) * 2 - 1) * aspect;
      const f = sample(x, y, t, placed);
      const gx = (sample(x + h, y, t, placed) - sample(x - h, y, t, placed)) / (2 * h);
      const gy = (sample(x, y + h, t, placed) - sample(x, y - h, t, placed)) / (2 * h);
      const v = f * levels;
      const k = Math.round(v);
      const g2 = Math.hypot(gx, gy);
      // Distance (field units) from the cell centre to the nearest iso-line, compared with
      // half the cell's extent along the gradient. Cells are 0.6 as wide as they are tall,
      // so a fixed threshold would draw steep lines two glyphs thick.
      const dist = g2 > 1e-6 ? Math.abs(v - k) / (g2 * levels) : Infinity;
      const half = 0.5 * (Math.abs(gx / g2) * cell * CHAR_ASPECT + Math.abs(gy / g2) * cell);
      if (dist < half) {
        const heavy = ((k % INDEX) + INDEX) % INDEX === 0;
        const g = glyphFor(gx, gy, heavy);
        if (heavy) { a += ' '; b += g; } else { a += g; b += ' '; }
      } else {
        // Stipple: sparse dots on slopes facing away from the light.
        const shade = (-gx * lx - gy * ly + lz) / Math.hypot(gx, gy, 1);
        a += shade < 0.15 && cellHash(c, r) < 0.12 ? '.' : ' ';
        b += ' ';
      }
    }
    regular.push(a.replace(/\s+$/, ''));
    index.push(b.replace(/\s+$/, ''));
  }
  return { lines: regular.join('\n'), index: index.join('\n') };
}
