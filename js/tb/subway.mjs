// An ASCII subway tunnel, seen from the front of a moving train. Pure and deterministic:
// the same (cols, rows, z) always gives the same frame.
//
// Each character cell casts a ray from the eye. The tunnel is a box: walls at x = ±1, a
// floor and a ceiling. The ray's depth where it first meets the box decides what it sees:
//   * the floor carries two rails and their sleepers, scrolling toward you,
//   * the walls carry a tile grid and a neon strip at shoulder height,
//   * the ceiling carries lamps every few metres, which flare as they pass overhead.
// Brightness falls off with depth. Three layers come back: `dim` (structure), `lit`
// (lamps and rails) and `neon` (the line's signal strip), so CSS can colour and glow
// each one separately.

const RAMP = ' .:-=+*#%@';
const CHAR_ASPECT = 0.5;            // a monospace cell is about half as wide as it is tall

const FLOOR = -0.62, CEIL = 0.78;   // box section, in wall half-widths
const RAIL = 0.34, RAIL_W = 0.024;  // rail offset from the centre line, and its width
const LAMP_EVERY = 6, TILE = 0.9;   // metres between lamps, tile size

function shade(v) { return RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.floor(v * RAMP.length)))]; }
const frac = x => x - Math.floor(x);

/**
 * @param cols, rows  frame size in character cells
 * @param z           distance travelled (metres); increase it to move forward
 * @param opts.light  0..1 extra light at the end of the tunnel (a station ahead)
 * @param opts.sway   small lateral offset of the eye, for the train's motion
 */
export function renderSubway(cols, rows, z, { light = 0, sway = 0 } = {}) {
  const dim = [], lit = [], neon = [];
  const aspect = (cols * CHAR_ASPECT) / rows;
  for (let y = 0; y < rows; y++) {
    let a = '', b = '', c = '';
    const sy = 1 - (2 * y + 1) / rows;                 // +1 top, -1 bottom
    for (let x = 0; x < cols; x++) {
      const sx = ((2 * x + 1) / cols - 1) * aspect;    // screen x, corrected for cell shape
      const ex = sway, ey = 0.12;                      // eye position in the section
      // Distance along the ray to each surface (focal length 1).
      const tWall = sx === 0 ? Infinity : ((sx > 0 ? 1 : -1) - ex) / sx;
      const tFloor = sy < 0 ? (FLOOR - ey) / sy : Infinity;
      const tCeil = sy > 0 ? (CEIL - ey) / sy : Infinity;
      const d = Math.min(tWall, tFloor, tCeil);
      const fog = Math.max(0, 1 - d / 26);            // fades into the dark
      const wz = z + d;                                // world depth of the hit
      let v = 0, l = 0, n = 0;
      if (d === tFloor) {
        const px = ex + sx * d;
        const onRail = Math.abs(Math.abs(px) - RAIL) < RAIL_W * (1 + d * 0.04);
        const sleeper = frac(wz * 1.6) < 0.22 && Math.abs(px) < RAIL + 0.12;
        if (onRail) l = 0.95 * fog;
        else v = (sleeper ? 0.6 : 0.1) * fog;
      } else if (d === tWall) {
        const py = ey + sy * d;
        const grid = frac(wz / TILE) < 0.07 || frac((py + 1) / (TILE * 0.5)) < 0.1;
        const strip = Math.abs(py - 0.18) < 0.035;                 // the line's neon strip
        const panel = frac((wz + 2) / 22) < 0.08 && py > -0.2 && py < 0.5;   // a station board
        if (strip) n = 0.9 * fog;
        else if (panel) l = 0.7 * fog;
        else v = (grid ? 0.62 : 0.16) * fog;
      } else {
        const lamp = frac(wz / LAMP_EVERY) < 0.06 && Math.abs(ex + sx * d) < 0.3;
        if (lamp) l = Math.min(1, 1.15 * fog + (d < 3 ? 0.4 : 0));
        else v = 0.1 * fog;
      }
      // The tunnel mouth: light from a station ahead fills the vanishing point.
      if (light > 0) {
        const r = Math.hypot(sx / aspect, sy);
        const glow = light * Math.max(0, 1 - r * (2.4 - light * 1.6));
        if (glow > v && glow > l && glow > 0.1) { l = glow; v = 0; n = 0; }
      }
      a += v > 0 ? shade(v) : ' ';
      b += l > 0 ? shade(l) : ' ';
      c += n > 0 ? shade(n) : ' ';
    }
    dim.push(a); lit.push(b); neon.push(c);
  }
  return { dim: dim.join('\n'), lit: lit.join('\n'), neon: neon.join('\n') };
}
