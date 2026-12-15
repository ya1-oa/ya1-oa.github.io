// People on the platforms, drawn as ASCII pixel-art silhouettes.
//
// A figure is painted with canvas paths into a small bitmap (head, hair, coat, arms, legs,
// sometimes a bag or a book), then sampled cell by cell: coverage picks a character and a
// shade. Walk cycles are eight frames; every frame is cached per kind and size.

const RAMP = " .:-=+*#%@";
const KINDS = ['coat', 'hood', 'locs', 'afro', 'wrap', 'bag', 'long', 'cap'];

function paint(ctx, w, h, kind, phase, pose) {
  const u = h / 100;                                   // 100 units tall
  const cx = w / 2;
  const s = Math.sin(phase * Math.PI * 2), c = Math.cos(phase * Math.PI * 2);
  const walking = pose === 'walk';
  const swing = walking ? s * 9 : 0;
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round';
  // legs
  ctx.lineWidth = 6.5 * u;
  const hip = 58 * u, foot = 98 * u;
  ctx.beginPath(); ctx.moveTo(cx - 3 * u, hip); ctx.lineTo(cx - 3 * u + swing * u, foot); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 3 * u, hip); ctx.lineTo(cx + 3 * u - swing * u, foot); ctx.stroke();
  // torso / coat
  const long = kind === 'long' || kind === 'wrap';
  ctx.beginPath();
  ctx.moveTo(cx - 10 * u, 22 * u); ctx.lineTo(cx + 10 * u, 22 * u);
  ctx.lineTo(cx + (long ? 13 : 11) * u, (long ? 78 : 62) * u); ctx.lineTo(cx - (long ? 13 : 11) * u, (long ? 78 : 62) * u);
  ctx.closePath(); ctx.fill();
  // arms
  ctx.lineWidth = 5 * u;
  if (pose === 'read' || pose === 'phone') {
    ctx.beginPath(); ctx.moveTo(cx - 8 * u, 26 * u); ctx.lineTo(cx - 2 * u, 44 * u); ctx.lineTo(cx + 9 * u, 38 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 8 * u, 26 * u); ctx.lineTo(cx + 12 * u, 40 * u); ctx.stroke();
    if (pose === 'read') ctx.fillRect(cx + 4 * u, 31 * u, 12 * u, 9 * u);
  } else if (pose === 'play') {
    ctx.beginPath(); ctx.moveTo(cx - 8 * u, 26 * u); ctx.lineTo(cx + 12 * u, 42 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 8 * u, 26 * u); ctx.lineTo(cx + 16 * u, 40 * u); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(cx - 9 * u, 25 * u); ctx.lineTo(cx - 10 * u - swing * 0.6 * u, 56 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 9 * u, 25 * u); ctx.lineTo(cx + 10 * u + swing * 0.6 * u, 56 * u); ctx.stroke();
  }
  if (kind === 'bag') ctx.fillRect(cx + 9 * u, 40 * u, 9 * u, 14 * u);
  // head and hair
  const bob = walking ? Math.abs(c) * 1.2 * u : 0;
  ctx.beginPath(); ctx.ellipse(cx + 1 * u, 13 * u - bob, 6 * u, 7.5 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  if (kind === 'afro') ctx.ellipse(cx, 9 * u - bob, 11 * u, 10 * u, 0, 0, Math.PI * 2);
  else if (kind === 'wrap') ctx.ellipse(cx - 1 * u, 3 * u - bob, 7 * u, 9 * u, -0.25, 0, Math.PI * 2);
  else if (kind === 'hood') { ctx.moveTo(cx - 9 * u, 24 * u); ctx.quadraticCurveTo(cx - 10 * u, 1 * u - bob, cx + 2 * u, 2 * u - bob); ctx.quadraticCurveTo(cx + 11 * u, 4 * u, cx + 9 * u, 24 * u); }
  else if (kind === 'locs') { for (let i = -2; i <= 2; i++) { ctx.moveTo(cx + i * 3 * u, 6 * u - bob); ctx.rect(cx + i * 3 * u - 1.2 * u, 6 * u - bob, 2.4 * u, (20 + Math.abs(i) * 2) * u); } ctx.ellipse(cx, 8 * u - bob, 7.5 * u, 6 * u, 0, 0, Math.PI * 2); }
  else if (kind === 'cap') { ctx.ellipse(cx, 8 * u - bob, 7 * u, 4 * u, 0, Math.PI, 0); ctx.rect(cx, 7 * u - bob, 10 * u, 2.5 * u); }
  else ctx.ellipse(cx, 9 * u - bob, 7 * u, 5 * u, 0, Math.PI, 0);
  ctx.fill();
}

const cache = new Map();
/** Cells of a figure: { w, h, cells: [ [x, y, char, shade] ] } */
export function figure(kind, rows, phase = 0, pose = 'walk') {
  const f = Math.round(phase * 8) % 8;
  const key = `${kind}|${rows}|${f}|${pose}`;
  if (cache.has(key)) return cache.get(key);
  const cols = Math.max(5, Math.round(rows * 0.78));        // a person is about 0.42 as wide as tall
  const S = 6;                                          // supersampling per cell side
  const cv = (globalThis.OffscreenCanvas ? new OffscreenCanvas(cols * S, Math.round(rows * S * 11 / 6)) : Object.assign(document.createElement('canvas'), { width: cols * S, height: Math.round(rows * S * 11 / 6) }));
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  paint(ctx, cv.width, cv.height, kind, f / 8, pose);
  const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
  const cw = cv.width / cols, chh = cv.height / rows;
  const V = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    let sum = 0, n = 0;
    for (let yy = Math.floor(y * chh); yy < Math.floor((y + 1) * chh); yy += 2) for (let xx = Math.floor(x * cw); xx < Math.floor((x + 1) * cw); xx += 2) { sum += img[(yy * cv.width + xx) * 4 + 3]; n++; }
    V[y * cols + x] = sum / (n * 255);
  }
  // Silhouettes: the inside is dark, the outline catches the light.
  const at = (x, y) => (x < 0 || y < 0 || x >= cols || y >= rows) ? 0 : V[y * cols + x];
  const cells = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = at(x, y); if (v <= 0.18) continue;
    const l = at(x - 1, y), r = at(x + 1, y), u = at(x, y - 1), d = at(x, y + 1);
    const edge = Math.min(l, r, u, d) <= 0.18 || v < 0.6;
    const ch = !edge ? ':' : (l <= 0.18 && r <= 0.18) ? '|' : (u <= 0.18 && d > 0.18) ? (l <= 0.18 ? '/' : r <= 0.18 ? '\\' : '-') : (l <= 0.18 || r <= 0.18) ? '|' : RAMP[Math.min(RAMP.length - 1, Math.round(v * (RAMP.length - 1)))];
    cells.push([x, y, ch, v, edge]);
  }
  const out = { w: cols, h: rows, cells };
  cache.set(key, out);
  return out;
}

export const kinds = KINDS;

// A figure as an alpha mask, for the 3D billboards: { w, h, a: Uint8Array }.
const sprites = new Map();
export function sprite(kind, phase = 0, pose = 'walk') {
  const f = Math.round(phase * 8) % 8, key = `${kind}|${f}|${pose}`;
  if (sprites.has(key)) return sprites.get(key);
  const w = 48, h = 112;
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  paint(ctx, w, h, kind, f / 8, pose);
  const d = ctx.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
  const out = { w, h, a };
  sprites.set(key, out);
  return out;
}
