// An ASCII tunnel, drawn with the terrain's own character ramp. Pure and deterministic:
// the same (cols, rows, t, speed) always gives the same frame, so it is testable and
// works as text when WebGL is unavailable.
//
//  * Each cell's depth is 1 / distance-from-centre: rings rush outward as `t` grows.
//  * Near rings (outer edge) go to the bright layer, far ones to the dim layer, the same
//    two-layer split the contour field uses.
//  * `fill` (0..1) floods the frame from the centre out: the warp when you go in.

import { CHAR_ASPECT } from './field.mjs';

export const RAMP = ' .·:-=+*%#@';

export function renderTunnel(cols, rows, t, { speed = 1, fill = 0 } = {}) {
  const dim = [], lit = [];
  const cx = (cols - 1) / 2, cy = (rows - 1) / 2;
  const sx = 1 / Math.max(1, cx), sy = 1 / Math.max(1, cy);
  const aspect = (cols * CHAR_ASPECT) / rows;
  for (let y = 0; y < rows; y++) {
    let a = '', b = '';
    for (let x = 0; x < cols; x++) {
      const dx = (x - cx) * sx * aspect, dy = (y - cy) * sy;
      const r = Math.max(Math.abs(dx) / aspect, Math.abs(dy)) * 0.75 + Math.hypot(dx / aspect, dy) * 0.25;
      if (r < 0.035 && fill === 0) { a += ' '; b += ' '; continue; }
      // Rings sit at equal steps of log-depth, so they stay evenly spaced on screen and
      // drift outward as t grows: the feeling of moving forward down the tunnel.
      const depth = Math.log(1 / Math.max(r, 0.02));
      const band = 0.5 + 0.5 * Math.sin(depth * 9 + t * 4 * speed);
      const spoke = 0.5 + 0.5 * Math.cos(Math.atan2(dy, dx / aspect) * 8 + depth * 3);
      let v = Math.pow(band, 1.6) * (0.3 + 0.7 * Math.min(1, r * 1.3)) * (0.7 + 0.3 * spoke);
      // Warp: brighten from the centre outward, keeping the ring structure visible.
      if (fill > 0) v = Math.min(1, v * (1 + fill * 0.6) + fill * Math.max(0, 1 - Math.abs(r - fill * 1.2) * 2.5) * 0.8);
      const g = RAMP[Math.min(RAMP.length - 1, Math.max(0, Math.floor(v * RAMP.length)))];
      if (r > 0.5 || v > 0.75) { a += ' '; b += g; } else { a += g; b += ' '; }
    }
    dim.push(a); lit.push(b);
  }
  return { dim: dim.join('\n'), lit: lit.join('\n') };
}
