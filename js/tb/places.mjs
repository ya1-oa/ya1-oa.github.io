// Every place in TRIPLE BLACK, as 3D geometry for js/tb/engine3d.mjs.
//
// A station is a platform seen from inside: the tiled back wall on the left, the platform
// edge and the track pit on the right, pillars, ceiling lamps, a wet floor, and a train that
// comes and goes. Installations hang on the wall: posters and windows cut from the reference
// boards, signs drawn from text, screens that run live, and the façades of the venues.
// A venue is a room. Coordinates are metres: x across (wall at −3.3, edge at 2.2),
// y up, z along the platform.

import { rgb } from './engine3d.mjs';
import { sprite, kinds } from './people.mjs';
import { LINES, SIGNAL, VENUES } from '../../data/tripleblack.mjs';

const ASPECT = { archbook: 0.68, atom: 1.41, begin: 0.64, bldg: 3.08, blueprint: 1.14, bookcity: 1.7, books: 0.95, case: 1.22, columns: 1.04, corridor: 1.75, crt: 0.72, culture: 1.51, dish: 0.73, equation: 1.12, futeng: 1.65, future: 0.78, globe: 0.81, heads: 2.08, headwrap: 0.75, hood: 1.15, keyhole: 1.05, knowledge: 1.68, mural: 1.38, pyramid: 2.02, renpost: 0.74, sax: 1.12, skyline: 2.56, solder: 0.8, tattoo: 0.85, tbpost2: 0.67, tbposter: 0.73, terminal: 1.44, tower: 0.68, treat: 8.53, tree: 0.95, visor: 0.55, winged: 2.84, workshop: 0.74, wrench: 1.12 };
const VEN = Object.fromEntries(VENUES.map(v => [v.id, v]));
const lineOf = id => LINES.find(l => l.stops.includes(id) && l.stops[0] !== id) ?? LINES[0];
const XW = -3.3, XE = 2.2, YC = 4.2, PIT = -1.25;
const M = (hex, o = {}) => ({ c: rgb(hex), ...o });
const mats = {
  wall: M('#3a3128', { proc: 'tile' }), floor: M('#171513', { proc: 'floor', wet: 0.5 }), ceil: M('#0c0b0a'),
  pit: M('#141210', { proc: 'gravel' }), sleepers: M('#2a241e', { proc: 'sleepers' }), rail: M('#a59a8a', { emit: 0.55 }),
  edge: M('#b8912a', { proc: 'tactile' }), pillar: M('#26221e'), dark: M('#0a0908'), steel: M('#3d3a36'), wood: M('#3b2614'),
  lamp: M('#fff2d8', { emit: 1.6, hue: 0.1 }), frame: M('#1a1715'), brass: M('#9a7434')
};

// ── painted textures ───────────────────────────────────────────────────────────
const FONT_SIG = '"VT323", monospace', FONT_REC = '"Geist Mono", monospace', FONT_SANS = '"Inter Tight", sans-serif', FONT_SERIF = '"Instrument Serif", serif';
function fitText(x, s, font, max, size) { x.font = font.replace('$', size); const w = x.measureText(s).width; return w > max ? size * max / w : size; }
const P = {
  sign(E, name, text, color, badge = '') {
    return E.paint(name, 640, 96, (x, w, h) => {
      x.fillStyle = '#080706'; x.fillRect(0, 0, w, h);
      x.fillStyle = color; x.fillRect(0, 4, w, 4); x.fillRect(0, h - 8, w, 4);
      if (badge) { x.strokeStyle = color; x.lineWidth = 5; x.beginPath(); x.arc(52, h / 2, 30, 0, 7); x.stroke(); x.fillStyle = color; x.font = `24px ${FONT_SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(badge, 52, h / 2 + 1); }
      x.fillStyle = '#efe6d2'; x.textAlign = 'left'; x.textBaseline = 'middle';
      const s = fitText(x, text, `$px ${FONT_SIG}`, w - 130, 76); x.font = `${s}px ${FONT_SIG}`; x.fillText(text, badge ? 100 : 24, h / 2 + 3);
    });
  },
  marquee(E, name, title, color) {
    return E.paint(name, 512, 128, (x, w, h) => {
      x.fillStyle = '#07070a'; x.fillRect(0, 0, w, h);
      for (let i = 10; i < w; i += 18) for (const yy of [8, h - 8]) { x.fillStyle = '#ffe2a6'; x.beginPath(); x.arc(i, yy, 4, 0, 7); x.fill(); }
      x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = color; x.shadowBlur = 16;
      const s = fitText(x, title, `800 $px ${FONT_SANS}`, w - 60, 70); x.font = `800 ${s}px ${FONT_SANS}`; x.fillText(title.split('').join(' '), w / 2, h / 2 - 6);
      x.shadowBlur = 0; x.fillStyle = '#ffe2a6'; x.font = `14px ${FONT_REC}`; x.fillText('COMING SOON', w / 2, h - 26);
    });
  },
  doors(E, name, tint = '#2a2622') {
    return E.paint(name, 128, 192, (x, w, h) => {
      x.fillStyle = '#0b0a09'; x.fillRect(0, 0, w, h);
      for (const dx of [6, w / 2 + 3]) { x.fillStyle = tint; x.fillRect(dx, 6, w / 2 - 9, h - 6); x.fillStyle = '#16191c'; x.fillRect(dx + 8, 20, w / 2 - 25, h * 0.42); x.fillStyle = '#8a8070'; x.fillRect(dx + (dx < 20 ? w / 2 - 22 : 4), h * 0.58, 4, 26); }
    });
  },
  train(E, name, color) {
    return E.paint(name, 512, 160, (x, w, h) => {
      x.fillStyle = '#2c2a27'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#1a1917'; x.fillRect(0, h - 26, w, 26);
      for (let i = 0; i < 3; i++) { const wx = 30 + i * 160; x.fillStyle = '#e8c98a'; x.fillRect(wx, 30, 110, 54); x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(wx + 20 + (i * 23) % 60, 44, 14, 40); x.fillRect(wx + 70 - (i * 17) % 40, 40, 16, 44); }
      x.fillStyle = '#1d1c1a'; x.fillRect(470, 20, 36, h - 46);
      x.fillStyle = color; x.fillRect(0, 100, w, 6);
      x.fillStyle = '#d9cfbc'; x.font = `16px ${FONT_REC}`; x.fillText('TRIPLE BLACK ///  TBT', 30, 128);
    });
  },
  plaque(E, name, lines, color = '#e7d7b8', bg = '#0c0a08') {
    return E.paint(name, 256, 256, (x, w, h) => {
      x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = color; x.lineWidth = 4; x.strokeRect(6, 6, w - 12, h - 12);
      x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
      lines.forEach((s, i) => { const sz = i === 0 ? 40 : 18; x.font = i === 0 ? `${sz}px ${FONT_SIG}` : `${sz}px ${FONT_REC}`; x.fillText(s, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 44); });
    });
  },
  map(E, name) {
    return E.paint(name, 512, 288, (x, w, h) => {
      x.fillStyle = '#0d0b09'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6b5a40'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6);
      x.fillStyle = '#e7d7b8'; x.font = `22px ${FONT_SIG}`; x.fillText('THE NETWORK · SYSTEM 01', 20, 32);
      LINES.forEach((l, k) => {
        const y = 70 + k * 44; x.strokeStyle = l.color; x.globalAlpha = 0.75; x.lineWidth = 6; x.beginPath(); x.moveTo(30, y); x.lineTo(w - 30, y); x.stroke(); x.globalAlpha = 1;
        l.stops.forEach((s, i) => { const sx = 30 + i * (w - 60) / (l.stops.length - 1); x.fillStyle = '#efe6d2'; x.beginPath(); x.arc(sx, y, 7, 0, 7); x.fill(); x.font = `11px ${FONT_REC}`; x.fillText(s.toUpperCase().slice(0, 11), sx - 20, y + 20); });
      });
    });
  },
  window(E, name, kind, color) {
    return E.paint(name, 384, 256, (x, w, h) => {
      const g = x.createRadialGradient(w * 0.7, h * 0.3, 10, w * 0.7, h * 0.3, w * 0.8);
      if (kind === 'shop') {
        g.addColorStop(0, '#6a4520'); g.addColorStop(1, '#1d1209'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        for (let r = 0; r < 3; r++) { let cx = 8; while (cx < w - 10) { const bw = 6 + (cx * 7 % 11); x.fillStyle = ['#7a4f2b', '#3d2a1c', '#a8874f', '#2f3b2a', '#6b2b22', '#c9b48a'][(cx + r) % 6]; x.fillRect(cx, 20 + r * 78 + (cx % 13), bw, 60 - (cx % 13)); cx += bw + 1; } x.fillStyle = '#2a1a0d'; x.fillRect(0, 80 + r * 78, w, 6); }
        x.fillStyle = 'rgba(255,190,110,0.35)'; x.beginPath(); x.arc(w * 0.72, 50, 60, 0, 7); x.fill();
      } else if (kind === 'store') {
        x.fillStyle = '#050505'; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 3; i++) { const cx = 70 + i * 120; x.fillStyle = '#2a2a2a'; x.beginPath(); x.arc(cx, 50, 16, 0, 7); x.fill(); x.fillStyle = '#161616'; x.fillRect(cx - 32, 68, 64, 110); x.fillStyle = i === 1 ? '#ffe11a' : '#ff2e88'; x.fillRect(cx - 30, 72, 5, 100); x.fillRect(cx + 25, 72, 5, 100); x.fillStyle = '#222'; x.fillRect(cx - 22, 178, 16, 70); x.fillRect(cx + 6, 178, 16, 70); }
        x.fillStyle = '#ffe11a'; x.fillRect(0, h - 20, w, 6);
      } else if (kind === 'gate') {
        g.addColorStop(0, '#7a2a34'); g.addColorStop(1, '#160709'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 6; i++) { x.fillStyle = '#ffb000'; x.beginPath(); x.ellipse(30 + i * 66, 40 + (i % 2) * 14, 9, 13, 0, 0, 7); x.fill(); }
        for (let i = 0; i < 4; i++) { x.fillStyle = '#1a0a0d'; x.fillRect(10 + i * 95, 120, 80, 120); x.fillStyle = color; x.globalAlpha = 0.6; x.fillRect(20 + i * 95, 140, 60, 40); x.globalAlpha = 1; }
      }
    });
  }
};

// Live textures shared by every place. `t` is seconds.
const rnd = s => { let v = s >>> 0 || 1; return () => ((v = (v * 1664525 + 1013904223) >>> 0) / 4294967296); };
const LIVE = {
  board: (E) => E.live('board', 320, 120, (x, w, h, t) => {
    x.fillStyle = '#0b0805'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffb000'; x.font = `13px ${FONT_REC}`; x.fillText('THE SIGNAL', 10, 18);
    t = Math.max(0, t); const rows = SIGNAL.slice(0, 12), page = Math.floor(t / 4) % 3, flip = (t % 4) < 0.3;
    for (let i = 0; i < 4; i++) { const s = rows[(page * 4 + i) % rows.length]; const line = `${s.kind.padEnd(11)} ${s.title.toUpperCase()}`.slice(0, 40); x.fillStyle = flip ? '#6b4a10' : '#ffc84a'; x.font = `17px ${FONT_SIG}`; x.fillText(flip ? line.replace(/[^ ]/g, () => '#=-+'[Math.random() * 4 | 0]) : line, 10, 44 + i * 21); }
  }, 6),
  term: (E, name, lines, color = '#ffc84a') => E.live(name, 256, 160, (x, w, h, t) => {
    x.fillStyle = '#060503'; x.fillRect(0, 0, w, h);
    const all = lines.join('\n'), n = Math.floor((t * 24) % (all.length + 80));
    const shown = all.slice(0, n).split('\n').slice(-8);
    x.fillStyle = color; x.font = `14px ${FONT_REC}`;
    shown.forEach((s, i) => x.fillText(s + (i === shown.length - 1 && (t * 2 | 0) % 2 ? '_' : ''), 8, 20 + i * 18));
  }, 10),
  life: (E, name, color = '#ffc84a') => {
    const W = 64, H = 32; let g = Array.from({ length: H }, () => Array.from({ length: W }, () => Math.random() < 0.3)), gen = 0;
    return E.live(name, W * 4, H * 4, (x, w, h) => {
      gen++; if (gen > 300) { g = g.map(r => r.map(() => Math.random() < 0.3)); gen = 0; }
      g = g.map((row, j) => row.map((v, i) => { let k = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && g[(j + dy + H) % H][(i + dx + W) % W]) k++; return k === 3 || (v && k === 2); }));
      x.fillStyle = '#060503'; x.fillRect(0, 0, w, h); x.fillStyle = color;
      g.forEach((row, j) => row.forEach((v, i) => v && x.fillRect(i * 4, j * 4, 3, 3)));
    }, 8);
  },
  static: (E, name, color = '#cfe8c8') => E.live(name, 64, 48, (x, w, h, t) => {
    const r = rnd(((t * 20) | 0) * 7 + 1), img = x.createImageData(w, h), roll = ((t * 0.4) % 1) * h;
    for (let i = 0; i < w * h; i++) { const v = r() * 200 * (Math.abs(Math.floor(i / w) - roll) < 3 ? 1.4 : 0.8); img.data[i * 4] = v * 0.8; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v * 0.8; img.data[i * 4 + 3] = 255; }
    x.putImageData(img, 0, 0);
  }, 12),
  scope: (E, name, color = '#ffb000') => E.live(name, 256, 96, (x, w, h, t) => {
    x.fillStyle = '#060503'; x.fillRect(0, 0, w, h); x.strokeStyle = color; x.lineWidth = 3; x.beginPath();
    for (let i = 0; i < w; i += 2) { const v = Math.sin(i * 0.08 + t * 6) * Math.sin(i * 0.02 - t * 1.7) + 0.3 * Math.sin(i * 0.4 + t * 11); i ? x.lineTo(i, h / 2 + v * h * 0.32) : x.moveTo(i, h / 2); }
    x.stroke(); x.fillStyle = (t % 2) < 1.2 ? '#ff4d4d' : '#3a0d0d'; x.font = `16px ${FONT_REC}`; x.fillText('● ON AIR', 8, 18);
  }, 12),
  seq: (E, id, mod) => E.live(`seq-${id}`, 320, 180, (x, w, h, t) => mod.drawSequence(id, x, w, h, t % 11), 12),
  gears: (E, name, color = '#d8a54a') => E.live(name, 192, 192, (x, w, h, t) => {
    x.fillStyle = '#120c05'; x.fillRect(0, 0, w, h);
    const gear = (cx, cy, r, n, a) => { x.save(); x.translate(cx, cy); x.rotate(a); x.beginPath(); for (let i = 0; i < n * 2; i++) { const ang = i * Math.PI / n, rr = i % 2 ? r : r * 1.18; x.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); } x.closePath(); x.fillStyle = color; x.fill(); x.beginPath(); x.arc(0, 0, r * 0.4, 0, 7); x.fillStyle = '#120c05'; x.fill(); x.restore(); };
    gear(60, 70, 40, 12, t * 0.8); gear(130, 120, 28, 9, -t * 1.15); gear(70, 150, 20, 7, t * 1.6);
  }, 12),
  calendar: (E, name, color = '#ffc84a') => E.live(name, 240, 200, (x, w, h, t) => {
    x.fillStyle = '#0a0805'; x.fillRect(0, 0, w, h); x.fillStyle = color; x.font = `20px ${FONT_SIG}`; x.fillText('RESIDENCY · 30 DAYS', 12, 24);
    const d = Math.floor(t / 0.6) % 30;
    for (let i = 0; i < 30; i++) { const cx = 12 + (i % 6) * 37, cy = 40 + Math.floor(i / 6) * 31; x.strokeStyle = color; x.globalAlpha = 0.5; x.strokeRect(cx, cy, 32, 26); x.globalAlpha = 1; if (i === d) { x.fillStyle = color; x.fillRect(cx, cy, 32, 26); } x.fillStyle = i === d ? '#0a0805' : color; x.font = `13px ${FONT_REC}`; x.fillText(String(i + 1).padStart(2, '0'), cx + 7, cy + 18); }
  }, 6),
  glyphs: (E, name, color = '#d8a54a') => E.live(name, 256, 160, (x, w, h, t) => {
    x.fillStyle = '#070502'; x.fillRect(0, 0, w, h); const G = '◇△○□⊕⌖⋈✦';
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const on = (Math.floor(t * 1.5) % 18) === j * 6 + i; x.fillStyle = color; x.globalAlpha = on ? 1 : 0.3; x.font = `30px ${FONT_REC}`; x.fillText(G[(i * 3 + j * 5) % G.length], 16 + i * 40, 46 + j * 46); }
    x.globalAlpha = 1;
  }, 6),
  rain: (E, name) => E.live(name, 192, 128, (x, w, h, t) => {
    const g = x.createRadialGradient(w * 0.6, h * 0.4, 5, w * 0.6, h * 0.4, w); g.addColorStop(0, '#2d3a4a'); g.addColorStop(1, '#0a0d12'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(200,215,235,0.5)'; const r = rnd(3);
    for (let i = 0; i < 60; i++) { const px = (r() * w + t * 10) % w, py = (r() * h + t * (60 + r() * 50)) % h; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 2, py + 9); x.stroke(); }
  }, 12),
  ticker: (E, name, text, color = '#ff8a6a') => E.live(name, 512, 48, (x, w, h, t) => {
    x.fillStyle = '#0a0605'; x.fillRect(0, 0, w, h); x.fillStyle = color; x.font = `26px ${FONT_SIG}`;
    const tw = x.measureText(text).width + 60, off = (t * 70) % tw; x.fillText(text, -off, 33); x.fillText(text, tw - off, 33);
  }, 15),
  neon: (E, name, text, color, font = `800 $px ${FONT_SANS}`) => E.live(name, 512, 128, (x, w, h, t) => {
    x.fillStyle = '#050405'; x.fillRect(0, 0, w, h);
    const on = !(Math.sin(t * 9.7) + Math.sin(t * 3.1) > 1.8);
    x.fillStyle = on ? color : '#2a1a20'; x.shadowColor = color; x.shadowBlur = on ? 22 : 0; x.textAlign = 'center'; x.textBaseline = 'middle';
    const s = fitText(x, text, font, w - 40, 90); x.font = font.replace('$', s); x.fillText(text, w / 2, h / 2); x.shadowBlur = 0;
  }, 10)
};

// ── builders ───────────────────────────────────────────────────────────────────
function world() {
  return { boxes: [], lights: [], people: [], live: [], amb: [0.03, 0.026, 0.022], fog: [0.008, 0.006, 0.005], fogK: 0.06, labels: [] };
}
const box = (W, min, max, mat, extra = {}) => { const b = { min, max, mat, ...extra }; W.boxes.push(b); return b; };
const light = (W, x, y, z, c = '#ffe9c8', i = 2.2, r = 5) => W.lights.push({ x, y, z, c: rgb(c), i, r });
// A flat panel on the back wall (facing the platform): posters, signs, screens.
const onWall = (W, z, y, w, h, mat, extra = {}, depth = 0.04) => box(W, [XW, y, z], [XW + depth, y + h, z + w], { face: '+x', ...mat }, extra);
const poster = (W, tex, z, y, h, extra = {}) => onWall(W, z, y, h * ASPECT[tex], h, M('#ffffff', { tex, tint: [0.95, 0.9, 0.82] }), extra);

function walkers(W, n, seed, lane = [-2.2, 1.4], span = [-6, 38]) {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) {
    const kind = kinds[Math.floor(r() * kinds.length)];
    W.people.push({ id: 900 + i, kind, x: lane[0] + r() * (lane[1] - lane[0]), y: 0, z: span[0] + r() * (span[1] - span[0]), dir: r() < 0.5 ? 1 : -1, speed: 0.9 + r() * 0.6, phase: r(), w: 0.62, h: 1.74, mat: M(['#2b2622', '#1f1d1b', '#3a2f26', '#2a2a2e'][i % 4]), span, walk: true, spr: sprite(kind, 0) });
  }
}
// A character you can talk to. Stands still, faces the room.
export function npc(W, id, kind, x, z, pose = 'stand', color = '#3a3028', h = 1.76) {
  W.people.push({ id, kind, x, y: 0, z, h, w: 0.64, mat: M(color, { hue: 0.25 }), spr: sprite(kind, 0, pose), npc: true });
}

function station(E, id, name, { len = 48, tile = '#4a443c', train = 'cycle' } = {}) {
  const W = world(), line = lineOf(id), z0 = -8, z1 = len - 8;
  W.id = id; W.line = line.color;
  box(W, [-6, -2, z0 - 1], [8, PIT, z1 + 1], mats.pit);
  box(W, [XW - 0.3, -0.3, z0], [XE, 0, z1], mats.floor);
  box(W, [XE - 0.35, 0, z0], [XE, 0.005, z1], mats.edge);
  box(W, [XE + 0.6, PIT, z0], [XE + 3.4, PIT + 0.06, z1], mats.sleepers);
  for (const rx of [XE + 1.15, XE + 2.65]) box(W, [rx, PIT, z0 - 1], [rx + 0.07, PIT + 0.14, z1 + 1], mats.rail);
  box(W, [XW - 0.3, -0.3, z0], [XW, YC, z1], M(tile, { proc: 'tile' }));
  box(W, [6.4, -2, z0], [6.7, YC, z1], M('#221d18', { proc: 'tile' }));
  box(W, [XW - 0.3, YC, z0 - 1], [6.7, YC + 0.3, z1 + 1], mats.ceil);
  box(W, [XW - 0.3, -2, z1], [XE, YC, z1 + 0.3], M(tile, { proc: 'tile' }));
  box(W, [XW - 0.3, -2, z0 - 0.3], [6.7, YC, z0], M('#1a1612', { proc: 'tile' }));
  // the line's neon strip along the wall
  box(W, [XW, 2.32, z0], [XW + 0.03, 2.38, z1], M(line.color, { emit: 1.1, hue: 0.55 }));
  // lamps
  for (let z = z0 + 3; z < z1; z += 5) { box(W, [-1.4, YC - 0.08, z - 0.9], [0.2, YC, z + 0.9], mats.lamp); light(W, -0.6, YC - 0.4, z, '#ffe6c2', 4.5, 2.6); }
  // gallery lights washing the wall, so what hangs there can be read
  for (let z = z0 + 1; z < z1; z += 3.2) light(W, XW + 1.1, 3.3, z, '#ffe2b8', 2.2, 1.9);
  // name signs on the wall
  P.sign(E, `sign-${id}`, name, line.color, `L${line.n}`);
  for (let z = z0 + 6; z < z1 - 4; z += 14) onWall(W, z, 2.75, 4.6, 0.7, M('#ffffff', { tex: `sign-${id}`, emit: 0.95, hue: 0.3, glow: true }), { act: { type: 'look' }, label: name });
  // pillars with a name plate
  for (let z = z0 + 10; z < z1 - 2; z += 9) box(W, [0.35, 0, z], [0.85, YC, z + 0.5], mats.pillar);
  // the departures board, on the wall where you come in
  LIVE.board(E); W.live.push('board');
  box(W, [XW, 1.55, z0 + 3.6], [XW + 0.14, 2.65, z0 + 6.6], mats.frame);
  box(W, [XW + 0.14, 1.62, z0 + 3.68], [XW + 0.16, 2.58, z0 + 6.52], M('#ffffff', { tex: 'board', face: '+x', emit: 1.25, hue: 0.45, glow: true }), { act: { type: 'obj', id: 'signal' }, label: 'THE SIGNAL' });
  light(W, XW + 0.8, 2.1, z0 + 5.1, '#ffc060', 0.8, 1.6);
  // the network map near the start of the platform
  P.map(E, 'netmap');
  onWall(W, z0 + 0.4, 0.7, 2.6, 1.46, M('#ffffff', { tex: 'netmap', emit: 0.8, hue: 0.4, glow: true }), { act: { type: 'travel' }, label: 'THE NETWORK MAP' });
  // trains: a standing train at Central, a train that comes and goes everywhere else
  P.train(E, `train-${id}`, line.color);
  const tr = box(W, [XE + 0.3, PIT + 0.35, z0 + 6], [XE + 3.6, 2.95, z1 - 6], M('#ffffff', { tex: `train-${id}`, face: '-x', rep: [7, 1], emit: 0.75, glow: true, hue: 0.2 }), { dyn: true, act: { type: 'travel' }, label: 'BOARD A TRAIN' });
  const tl = { x: XE + 1.2, y: 1.4, z: 0, c: rgb('#f0d29a'), i: 0, r: 4 }; W.lights.push(tl);
  const base = { min: [...tr.min], max: [...tr.max] };
  W.trainCycle = train;
  W.update = (t) => {
    let off;
    if (train === 'stand') off = 0;
    else { const c = t % 34; off = c < 14 ? 999 : c < 18 ? Math.pow(1 - (c - 14) / 4, 2) * -60 : c < 26 ? 0 : c < 30 ? Math.pow((c - 26) / 4, 2) * 60 : 999; }
    tr.min[2] = base.min[2] + off; tr.max[2] = base.max[2] + off;
    tl.i = Math.abs(off) < 40 ? 1.6 : 0; tl.z = (tr.min[2] + tr.max[2]) / 2;
    W.trainHere = Math.abs(off) < 0.5;
    moveWalkers(W, t);
  };
  W.spawn = { x: 0.1, y: 1.62, z: z0 + 6, yaw: -0.92, pitch: 0.03 };
  W.bounds = { x0: XW + 1.0, x1: 0.15, z0: z0 + 1, z1: z1 - 2 };
  return W;
}

function moveWalkers(W, t) {
  const dt = W.lastT == null ? 0 : Math.min(0.1, t - W.lastT); W.lastT = t;
  for (const q of W.people) {
    if (!q.walk) continue;
    q.z += q.dir * q.speed * dt;
    if (q.z > q.span[1]) { q.z = q.span[1]; q.dir = -1; }
    if (q.z < q.span[0]) { q.z = q.span[0]; q.dir = 1; }
    q.phase = (q.phase + q.speed * dt * 0.9) % 1;
    q.spr = sprite(q.kind, q.phase, 'walk');
    q.flip = q.dir < 0;
  }
}

function room(E, id, { w = 10, d = 14, h = 4.5, wall = '#2a221b', floor = '#1c1814', proc = null, floorProc = 'floor' } = {}) {
  const W = world(); W.id = id; W.venue = true;
  box(W, [-w / 2 - 0.3, -0.3, -1], [w / 2 + 0.3, 0, d], M(floor, { proc: floorProc, wet: floorProc === 'floor' ? 0.12 : 0 }));
  box(W, [-w / 2 - 0.3, h, -1], [w / 2 + 0.3, h + 0.3, d], mats.ceil);
  box(W, [-w / 2 - 0.3, 0, -1], [-w / 2, h, d], M(wall, { proc }));
  box(W, [w / 2, 0, -1], [w / 2 + 0.3, h, d], M(wall, { proc }));
  box(W, [-w / 2, 0, d - 0.3], [w / 2, h, d], M(wall, { proc }));
  box(W, [-w / 2, 0, -1.3], [w / 2, h, -1], M(wall, { proc }), { act: { type: 'leave' }, label: 'BACK TO THE PLATFORM' });
  W.spawn = { x: 0, y: 1.62, z: 0, yaw: 0, pitch: 0 };
  W.bounds = { x0: -w / 2 + 0.8, x1: w / 2 - 0.8, z0: -0.4, z1: d - 2 };
  W.update = (t) => moveWalkers(W, t);
  W.amb = [0.06, 0.05, 0.045];
  return W;
}

// ── venue façades on a station wall ────────────────────────────────────────────
const enter = (venue) => ({ act: { type: 'enter', venue }, label: `ENTER ${VEN[venue].name}` });
function cinema(E, W, z, len, venue, seqMod) {
  const v = VEN[venue];
  P.marquee(E, `marquee-${venue}`, v.name, v.color);
  box(W, [XW, 2.7, z], [XW + 1.1, 3.4, z + len], M('#ffffff', { tex: `marquee-${venue}`, face: '+x', emit: 1.2, hue: 0.4, glow: true }), enter(venue));
  P.doors(E, `doors-${venue}`, '#1d1a22');
  onWall(W, z + len * 0.3, 0, len * 0.4, 2.4, M('#ffffff', { tex: `doors-${venue}` }), enter(venue));
  E.paint(`key-${venue}`, 160, 240, (x, w, h) => seqMod.drawPoster(venue, x, w, h));
  for (const pz of [z + 0.3, z + len - 1.5]) { onWall(W, pz, 0.7, 1.2, 1.8, M('#ffffff', { tex: `key-${venue}`, emit: 1, hue: 0.6, glow: true }), enter(venue)); }
  light(W, XW + 1.2, 2.4, z + len / 2, '#ffd9a0', 2.4, 3.2);
}
function screening(E, W, z, len, venue) {
  const v = VEN[venue];
  LIVE.neon(E, `neon-${venue}`, v.name, v.color); W.live.push(`neon-${venue}`);
  onWall(W, z, 2.8, len, 0.62, M('#ffffff', { tex: `neon-${venue}`, emit: 1.1, hue: 0.6, glow: true }), enter(venue));
  LIVE.static(E, 'static'); W.live.push('static');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const tz = z + 0.2 + c * (len - 0.4) / 4, ty = 0.45 + r * 0.75;
    box(W, [XW, ty, tz], [XW + 0.45, ty + 0.66, tz + (len - 0.4) / 4 - 0.1], mats.frame);
    box(W, [XW + 0.45, ty + 0.08, tz + 0.08], [XW + 0.47, ty + 0.58, tz + (len - 0.4) / 4 - 0.18], M('#ffffff', { tex: 'static', face: '+x', emit: 0.9, hue: 0.35, glow: true }), enter(venue));
  }
  light(W, XW + 1.2, 1.4, z + len / 2, '#bfe8c0', 1.4, 3);
}
function bookshop(E, W, z, len, venue) {
  const v = VEN[venue];
  E.paint(`shopsign-${venue}`, 512, 96, (x, w, h) => { x.fillStyle = '#140c06'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9a24a'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = '#f2e3c4'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `64px ${FONT_SERIF}`; x.fillText(v.name.split('').join(' '), w / 2, h / 2 + 4); });
  box(W, [XW, 2.65, z], [XW + 0.5, 3.35, z + len], M('#ffffff', { tex: `shopsign-${venue}`, face: '+x', emit: 1, hue: 0.3, glow: true }), enter(venue));
  box(W, [XW, 0, z], [XW + 0.3, 2.65, z + len], mats.wood);
  P.window(E, 'shopwin', 'shop');
  box(W, [XW + 0.3, 0.6, z + 0.25], [XW + 0.32, 2.4, z + len * 0.62], M('#ffffff', { tex: 'shopwin', face: '+x', emit: 1, hue: 0.45, glow: true }), enter(venue));
  P.doors(E, 'doors-shop', '#3b2614');
  box(W, [XW + 0.3, 0, z + len * 0.68], [XW + 0.32, 2.4, z + len - 0.2], M('#ffffff', { tex: 'doors-shop', face: '+x' }), enter(venue));
  light(W, XW + 1.0, 1.6, z + len * 0.35, '#ffb347', 2.2, 3);
}
function crystalAlcove(E, W, z, len, venue, seqMod) {
  const v = VEN[venue];
  onWall(W, z, 0, len, 3.4, M('#050607'));
  LIVE.seq(E, venue, seqMod); W.live.push(`seq-${venue}`);
  box(W, [XW + 0.8, 0, z + len / 2 - 0.35], [XW + 1.5, 0.9, z + len / 2 + 0.35], mats.steel, enter(venue));
  W.people.push({ id: 800, kind: 'holo', x: XW + 1.15, y: 0.9, z: z + len / 2, h: 1.9, w: 2.4, mat: M('#ffffff', { tex: `seq-${venue}`, emit: 1.3, hue: 0.7, glow: true }), spr: { w: 1, h: 1, a: new Uint8Array([255]) }, holo: true });
  light(W, XW + 1.2, 1.5, z + len / 2, v.color, 2.2, 3.5);
}
function storefront(E, W, z, len, venue) {
  const v = VEN[venue];
  LIVE.neon(E, `neon-${venue}`, v.name, v.color); W.live.push(`neon-${venue}`);
  onWall(W, z, 2.75, len, 0.7, M('#ffffff', { tex: `neon-${venue}`, emit: 1.2, hue: 0.7, glow: true }), enter(venue));
  box(W, [XW, 2.5, z], [XW + 0.05, 2.6, z + len], M('#ffe11a', { emit: 1, hue: 0.6 }));
  P.window(E, 'storewin', 'store');
  onWall(W, z + 0.2, 0.2, len - 0.4, 2.2, M('#ffffff', { tex: 'storewin', emit: 0.9, hue: 0.5, glow: true }), enter(venue));
  light(W, XW + 1.0, 1.8, z + len / 2, '#ff6aa8', 1.6, 3);
}
function gateway(E, W, z, len, venue) {
  const v = VEN[venue];
  box(W, [XW, 0, z], [XW + 0.6, 3.2, z + 0.4], M('#2a0f14'), enter(venue));
  box(W, [XW, 0, z + len - 0.4], [XW + 0.6, 3.2, z + len], M('#2a0f14'), enter(venue));
  P.sign(E, `gate-${venue}`, v.name, v.color);
  box(W, [XW, 3.0, z], [XW + 0.7, 3.6, z + len], M('#ffffff', { tex: `gate-${venue}`, face: '+x', emit: 1, hue: 0.5, glow: true }), enter(venue));
  P.window(E, 'gatein', 'gate', v.color);
  onWall(W, z + 0.4, 0, len - 0.8, 3.0, M('#ffffff', { tex: 'gatein', emit: 1, hue: 0.55, glow: true }), enter(venue));
  for (let i = 0; i < 3; i++) { const lz = z + 0.6 + i * (len - 1.2) / 2; box(W, [XW + 0.9, 2.5, lz - 0.12], [XW + 1.1, 2.8, lz + 0.12], M('#ffb000', { emit: 1.6, hue: 0.6 })); light(W, XW + 1, 2.4, lz, '#ffb000', 1.2, 2.2); }
}
function boothF(E, W, z, len, venue) {
  const v = VEN[venue];
  box(W, [XW, 0, z], [XW + 1.2, 2.8, z + len], M('#3a2810'), enter(venue));
  LIVE.gears(E, 'gears'); W.live.push('gears');
  box(W, [XW + 1.2, 0.9, z + 0.3], [XW + 1.22, 2.3, z + len * 0.45], M('#ffffff', { tex: 'gears', face: '+x', emit: 0.9, hue: 0.5, glow: true }), enter(venue));
  LIVE.glyphs(E, 'glyphs'); W.live.push('glyphs');
  box(W, [XW + 1.2, 0.9, z + len * 0.5], [XW + 1.22, 2.3, z + len - 0.3], M('#ffffff', { tex: 'glyphs', face: '+x', emit: 0.9, hue: 0.5, glow: true }), enter(venue));
  P.sign(E, `booth-${venue}`, v.name, v.color);
  box(W, [XW, 2.8, z], [XW + 1.25, 3.3, z + len], M('#ffffff', { tex: `booth-${venue}`, face: '+x', emit: 1, hue: 0.5, glow: true }), enter(venue));
  light(W, XW + 1.6, 2, z + len / 2, '#e0a84a', 1.6, 3);
}

// ── the stations ───────────────────────────────────────────────────────────────
const obj = (id, label) => ({ act: { type: 'obj', id }, label });
const screenOn = (W, name, z, y, w, h, extra) => { box(W, [XW, y - 0.08, z - 0.08], [XW + 0.12, y + h + 0.08, z + w + 0.08], mats.frame); return box(W, [XW + 0.12, y, z], [XW + 0.14, y + h, z + w], M('#ffffff', { tex: name, face: '+x', emit: 1, hue: 0.4, glow: true }), extra); };

const BUILD = {
  central(E, seqMod) {
    const W = station(E, 'central', 'CENTRAL', { train: 'stand' });
    poster(W, 'tbpost2', 2, 0.7, 2.2, obj('foundations', 'ORIGIN / MIND / BODY'));
    poster(W, 'knowledge', 4, 1.0, 1.3, obj('about', 'KNOWLEDGE IS A FORM OF INDEPENDENCE'));
    poster(W, 'begin', 9, 0.6, 2.2, obj('about', 'BEGIN A NEW ERA OF REALITY'));
    poster(W, 'culture', 11.2, 1.1, 1.0, obj('now', 'WHAT WE ARE DOING'));
    poster(W, 'tbposter', 16, 0.6, 2.2, obj('venues', 'NOW SHOWING'));
    poster(W, 'futeng', 18, 1.0, 1.1);
    poster(W, 'corridor', 24, 0.7, 1.6);
    poster(W, 'tattoo', 28, 0.6, 2.0, obj('depot', 'THE SYMBOLS'));
    box(W, [XW, 0, 6], [XW + 0.5, 0.45, 8.6], mats.wood);
    npc(W, 1, 'coat', 0.2, 5, 'stand', '#3a2c20');
    npc(W, 2, 'wrap', XW + 0.45, 7.2, 'read', '#4a2a20', 1.3);
    walkers(W, 7, 11);
    return W;
  },
  manifesto(E) {
    const W = station(E, 'manifesto', 'THE MANIFESTO');
    poster(W, 'mural', 1.5, 0.5, 2.2); poster(W, 'tbposter', 5, 0.5, 2.3, obj('theses', 'TWELVE COMMITMENTS'));
    poster(W, 'culture', 7, 1.3, 1.1); poster(W, 'futeng', 7, 0.2, 1.0);
    poster(W, 'tattoo', 10, 0.5, 2.3, obj('symbols', 'THE SYMBOL SHEET')); poster(W, 'knowledge', 12.3, 1.2, 1.1);
    poster(W, 'begin', 16, 0.5, 2.3); poster(W, 'tbpost2', 18, 0.5, 2.3); poster(W, 'culture', 20, 0.9, 1.4, obj('write', 'WRITE ON THE WALL'));
    npc(W, 10, 'cap', XW + 0.7, 9.5, 'stand', '#3b2e22');
    walkers(W, 4, 12);
    return W;
  },
  academy(E) {
    const W = station(E, 'academy', 'THE ACADEMY');
    onWall(W, 1, 0.8, 3.4, 1.9, M('#16241b')); poster(W, 'equation', 1.4, 1.0, 1.5, obj('method', 'THE METHOD'));
    poster(W, 'bookcity', 6, 1.0, 1.4, obj('curriculum', 'THE READING'));
    poster(W, 'headwrap', 9.5, 0.4, 2.3); poster(W, 'heads', 12, 1.2, 1.0);
    LIVE.calendar(E, 'calendar'); W.live.push('calendar');
    screenOn(W, 'calendar', 16, 0.9, 2.4, 2.0, obj('residency', 'THE 30-DAY RESIDENCY'));
    npc(W, 20, 'locs', XW + 0.9, 15.2, 'stand', '#2e3326');
    walkers(W, 4, 13);
    return W;
  },
  'code-black'(E) {
    const W = station(E, 'code-black', 'CODE BLACK', { tile: '#2a2a26' });
    poster(W, 'hood', 1.5, 0.9, 1.9, obj('practice', 'THE PRACTICE'));
    poster(W, 'keyhole', 5.5, 1.0, 1.6, obj('intercepts', 'INTERCEPTS'));
    LIVE.term(E, 'cbterm', ['$ cc -O2 -o vm vm.c', '$ ./vm prog.tb', 'PUSH 6  PUSH 7  MUL', 'PUSH 3  SUB  PRINT', '39', '$ xxd -l 16 prog.tb', '0106 0107 0302 0103', '$ make test', 'ok 75 passed', '$ ssh lab@bandit']); W.live.push('cbterm');
    screenOn(W, 'cbterm', 9, 0.9, 2.6, 1.6, obj('vm', 'THE MACHINE'));
    poster(W, 'crt', 13.5, 0.6, 2.1, obj('labs', 'LABS BUILT TO BE BROKEN'));
    poster(W, 'terminal', 16.5, 1.0, 1.3, obj('terminal', 'THE TERMINAL'));
    npc(W, 30, 'hood', XW + 0.8, 10.2, 'stand', '#1e221c');
    walkers(W, 3, 14);
    return W;
  },
  hall(E) {
    const W = station(E, 'hall', 'THE HALL', { tile: '#33302c' });
    poster(W, 'columns', 1.2, 0.4, 2.6);
    LIVE.life(E, 'life'); W.live.push('life');
    screenOn(W, 'life', 5, 0.7, 5.2, 2.1, obj('simulation', 'THE SIMULATION'));
    poster(W, 'columns', 11, 0.4, 2.6); poster(W, 'atom', 14.5, 1.0, 1.3, obj('questions', 'OPEN QUESTIONS'));
    poster(W, 'heads', 17.5, 1.1, 1.0, obj('console', 'THE FIRST EXPERIMENT'));
    npc(W, 40, 'long', XW + 1.0, 8, 'stand', '#2d2a33');
    walkers(W, 3, 15);
    return W;
  },
  workshop(E) {
    const W = station(E, 'workshop', 'THE WORKSHOP', { tile: '#3b3024' });
    for (const [tex, z, h] of [['solder', 1.4, 2.2], ['workshop', 5.4, 2.8]]) { const w = h * ASPECT[tex]; box(W, [XW, 0.35, z - 0.15], [XW + 0.15, 0.6 + h, z + w + 0.15], mats.wood); onWall(W, z, 0.5, w, h, M('#ffffff', { tex, emit: 1.15, hue: 0.4, glow: true }), obj(tex === 'solder' ? 'bench' : 'journal', tex === 'solder' ? 'ON THE BENCH' : 'BUILD JOURNAL'), 0.17); light(W, XW + 1, 1.8, z + w / 2, '#ffcf8a', 1.6, 3); }
    poster(W, 'wrench', 10.5, 1.0, 1.3, obj('tools', 'TOOLS')); poster(W, 'blueprint', 13, 0.9, 1.5, obj('tunnel', 'THE TUNNEL, ON PAPER'));
    poster(W, 'futeng', 16, 1.0, 1.1, obj('bring', 'BRING A BUILD'));
    box(W, [XW, 0, 10], [XW + 0.9, 0.95, 12.6], mats.wood);
    npc(W, 50, 'cap', XW + 1.1, 11.2, 'stand', '#3a2a1a');
    walkers(W, 3, 16);
    return W;
  },
  archive(E) {
    const W = station(E, 'archive', 'THE ARCHIVE', { tile: '#3a3024' });
    box(W, [XW, 0, 0.8], [XW + 0.45, 2.6, 5.2], M('#6a5a44', { proc: 'spines', face: '+x' }), obj('entries', 'THE STACKS'));
    poster(W, 'archbook', 6.2, 0.5, 2.2, obj('entries', 'THE ARCHIVE'));
    poster(W, 'books', 8.5, 1.0, 1.3); poster(W, 'tree', 10.5, 0.8, 1.6, obj('entries', 'THE TREE OF REFERENCES'));
    poster(W, 'winged', 13, 1.3, 0.8, obj('record', 'ADD TO THE RECORD'));
    box(W, [XW, 0, 16], [XW + 0.45, 2.6, 20], M('#6a5a44', { proc: 'spines', face: '+x' }), obj('entries', 'THE STACKS'));
    npc(W, 60, 'wrap', XW + 0.9, 6.5, 'read', '#3a2e24');
    walkers(W, 2, 17);
    return W;
  },
  renaissance(E) {
    const W = station(E, 'renaissance', 'THE RENAISSANCE', { tile: '#3a3024' });
    poster(W, 'sax', 1.2, 0.9, 1.6, obj('essays', 'THE ESSAYS')); poster(W, 'renpost', 4.2, 0.6, 2.0, obj('salons', 'SALONS'));
    bookshop(E, W, 7.5, 5.4, 'audrey');
    poster(W, 'books', 14.2, 1.0, 1.2, obj('reading', 'READING LIST'));
    npc(W, 70, 'afro', 0.6, 6.8, 'play', '#2e2418');
    walkers(W, 4, 18);
    return W;
  },
  frequency(E) {
    const W = station(E, 'frequency', 'BLACK FREQUENCY', { tile: '#2e2924' });
    const tw = 2.4 * ASPECT.tower; onWall(W, 1.2, 0.6, tw, 2.4, M('#ffffff', { tex: 'tower', emit: 1, hue: 0.3, glow: true }), obj('broadcast', 'THE TOWER'), 0.1);
    LIVE.scope(E, 'scope'); W.live.push('scope');
    box(W, [XW, 0, 4.4], [XW + 1.0, 2.7, 8.4], M('#1a1714'), obj('broadcast', 'ON AIR'));
    box(W, [XW + 1.0, 0.9, 4.8], [XW + 1.02, 2.2, 8.0], M('#ffffff', { tex: 'scope', face: '+x', emit: 1, hue: 0.5, glow: true }), obj('broadcast', 'ON AIR'));
    poster(W, 'dish', 10, 0.8, 1.7, obj('programmes', 'PROGRAMMES')); poster(W, 'globe', 12.4, 0.9, 1.5, obj('send', 'SEND A TRACK'));
    for (const sz of [15, 16.3]) box(W, [XW, 0, sz], [XW + 0.9, 1.9, sz + 1.0], mats.dark);
    npc(W, 80, 'locs', XW + 1.5, 6.2, 'stand', '#2e241c');
    walkers(W, 3, 19);
    return W;
  },
  exchange(E) {
    const W = station(E, 'exchange', 'THE EXCHANGE', { tile: '#3a2c26' });
    poster(W, 'bldg', 1.2, 1.4, 1.0, obj('owned', 'WHAT WE BUILD AND OWN'));
    LIVE.ticker(E, 'ticker', SIGNAL.map(s => `${s.kind} · ${s.title.toUpperCase()}`).join('   ///   ')); W.live.push('ticker');
    screenOn(W, 'ticker', 1.2, 0.85, 3.1, 0.32, obj('owned', 'THE TICKER'));
    storefront(E, W, 6, 5.2, 'agency');
    poster(W, 'skyline', 13, 1.2, 0.8, obj('ledger', 'BUILDERS BEFORE US'));
    npc(W, 90, 'coat', 0.4, 5, 'phone', '#2a2422');
    walkers(W, 5, 20);
    return W;
  },
  guild(E) {
    const W = station(E, 'guild', 'THE GUILD', { tile: '#3a3026' });
    const D = [['ENGINEERING', '#7fae8f'], ['MEDICINE', '#b56a5a'], ['LAW', '#c49a4a'], ['SCIENCE', '#6a9ab0'], ['ARCHITECTURE', '#a8a090'], ['BUSINESS', '#b07a5a'], ['THE ARTS', '#c4a060']];
    D.forEach(([n, c], i) => {
      E.paint(`banner-${i}`, 128, 320, (x, w, h) => { x.fillStyle = c; x.globalAlpha = 0.85; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, h); x.lineTo(w / 2, h - 40); x.lineTo(0, h); x.fill(); x.globalAlpha = 1; x.fillStyle = '#0c0a08'; x.textAlign = 'center'; x.font = `20px ${FONT_REC}`; n.split(' ').forEach((s, k) => x.fillText(s, w / 2, 150 + k * 26)); x.beginPath(); x.arc(w / 2, 80, 26, 0, 7); x.lineWidth = 6; x.strokeStyle = '#0c0a08'; x.stroke(); });
      onWall(W, 1 + i * 2.4, 0.9, 1.2, 2.6, M('#ffffff', { tex: `banner-${i}`, tint: [0.95, 0.9, 0.85] }), obj('disciplines', n), 0.08);
    });
    npc(W, 100, 'long', 0.0, 8.4, 'stand', '#2f2a24');
    walkers(W, 3, 21);
    return W;
  },
  network(E) {
    const W = station(E, 'network', 'THE NETWORK', { tile: '#33302a' });
    poster(W, 'globe', 1.2, 0.8, 1.8, obj('paths', 'PATHS IN'));
    onWall(W, 4.5, 0.7, 6.2, 3.5 * 0.0 + 2.2, M('#ffffff', { tex: 'netmap', emit: 0.9, hue: 0.5, glow: true }), { act: { type: 'travel' }, label: 'THE NETWORK MAP' });
    poster(W, 'dish', 12, 0.8, 1.7, obj('signal', 'THE SIGNAL'));
    poster(W, 'winged', 15, 1.4, 0.8, obj('pass', 'YOUR PASS'));
    npc(W, 110, 'bag', 0.3, 7.5, 'stand', '#2a2a2e');
    walkers(W, 4, 22);
    return W;
  },
  depot(E) {
    const W = station(E, 'depot', 'THE DEPOT', { tile: '#2f3030' });
    onWall(W, 1, 2.0, 6.0, 6.0 / ASPECT.treat, M('#ffffff', { tex: 'treat', tint: [0.95, 0.92, 0.85] }), obj('insignia', 'THE INSIGNIA'));
    poster(W, 'case', 1.2, 0.3, 1.3, obj('wallpapers', 'WALLPAPERS')); poster(W, 'tattoo', 3.4, 0.3, 1.5, obj('insignia', 'THE SYMBOLS'));
    poster(W, 'mural', 8.5, 0.5, 2.0, obj('generator', 'THE GENERATOR')); poster(W, 'tbposter', 12, 0.5, 2.2, obj('posters', 'POSTERS'));
    poster(W, 'begin', 14, 0.5, 2.2, obj('posters', 'POSTERS'));
    box(W, [XW, 0, 5.4], [XW + 1.0, 0.9, 7.6], mats.steel, obj('wallpapers', 'THE COUNTER'));
    npc(W, 120, 'cap', XW + 1.5, 6.4, 'stand', '#2a2c2c');
    walkers(W, 3, 23);
    return W;
  },
  studio(E, seqMod) {
    const W = station(E, 'studio', 'THE STUDIO', { tile: '#2c2826' });
    cinema(E, W, 1, 6, 'lucid', seqMod);
    screening(E, W, 8.4, 5.2, 'wilted');
    poster(W, 'future', 15, 0.6, 2.0, obj('slate', 'ON THE SLATE'));
    npc(W, 130, 'coat', 0.4, 6.5, 'stand', '#2a2228');
    walkers(W, 4, 24);
    return W;
  },
  arcade(E, seqMod) {
    const W = station(E, 'arcade', 'ARCADE BLACK', { tile: '#2a2826' });
    LIVE.life(E, 'cab-life', '#7fd0e0'); LIVE.term(E, 'cab-term', ['LINE RUNNER', 'INSERT COIN', 'PRESS START', '1P  0000', 'HI  ----'], '#ffc84a'); W.live.push('cab-life', 'cab-term');
    for (let i = 0; i < 4; i++) { const z = 1 + i * 1.2; box(W, [XW, 0, z], [XW + 0.8, 1.9, z + 0.9], M('#151412'), obj('play', 'PLAY')); box(W, [XW + 0.8, 1.05, z + 0.1], [XW + 0.82, 1.65, z + 0.8], M('#ffffff', { tex: i % 2 ? 'cab-term' : 'cab-life', face: '+x', emit: 1.1, hue: 0.5, glow: true }), obj('play', 'PLAY')); }
    poster(W, 'crt', 6.4, 0.6, 2.0, obj('machines', 'THE MACHINES'));
    crystalAlcove(E, W, 9, 4.2, 'crystal', seqMod);
    for (let i = 0; i < 3; i++) { const z = 14.4 + i * 1.2; box(W, [XW, 0, z], [XW + 0.8, 1.9, z + 0.9], M('#151412'), obj('play', 'PLAY')); box(W, [XW + 0.8, 1.05, z + 0.1], [XW + 0.82, 1.65, z + 0.8], M('#ffffff', { tex: i % 2 ? 'cab-life' : 'cab-term', face: '+x', emit: 1.1, hue: 0.5, glow: true }), obj('play', 'PLAY')); }
    npc(W, 140, 'cap', XW + 1.3, 3.0, 'play', '#22262a');
    walkers(W, 3, 25);
    return W;
  },
  district(E) {
    const W = station(E, 'district', 'THE DISTRICT', { tile: '#33282a' });
    gateway(E, W, 1, 5.6, 'petals');
    boothF(E, W, 9, 4.4, 'steamweaver');
    LIVE.life(E, 'stall-life', '#ff9aa6'); W.live.push('stall-life');
    for (let i = 0; i < 2; i++) { const z = 14.6 + i * 1.2; box(W, [XW, 0, z], [XW + 0.8, 1.9, z + 0.9], M('#1a1214'), obj('nights', 'GAME NIGHTS')); box(W, [XW + 0.8, 1.05, z + 0.1], [XW + 0.82, 1.65, z + 0.8], M('#ffffff', { tex: 'stall-life', face: '+x', emit: 1.1, hue: 0.5, glow: true }), obj('nights', 'GAME NIGHTS')); }
    npc(W, 150, 'afro', 0.2, 7.6, 'stand', '#3a2226');
    walkers(W, 5, 26);
    return W;
  },
  horizon(E) {
    const W = station(E, 'horizon', 'HORIZON', { tile: '#2a2626' });
    E.paint('sun', 256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); g.addColorStop(0, '#ffb070'); g.addColorStop(0.6, '#ff6a4d'); g.addColorStop(1, '#1a0a08'); x.fillStyle = '#0a0606'; x.fillRect(0, 0, w, h); x.fillStyle = g; x.beginPath(); x.arc(w / 2, h / 2, w * 0.42, 0, 7); x.fill(); x.fillStyle = '#050303'; for (let i = 0; i < 14; i++) { const bw = 10 + (i * 37 % 20), bh = 30 + (i * 53 % 90); x.fillRect(i * 19, h - bh, bw, bh); } });
    onWall(W, 6, 0.5, 4.2, 3.0, M('#ffffff', { tex: 'sun', emit: 1.2, hue: 0.7, glow: true }), obj('question', 'THE QUESTION'));
    poster(W, 'visor', 1.5, 0.5, 2.4, obj('study', 'WHAT WE STUDY')); poster(W, 'future', 12, 0.6, 2.0, obj('long', 'THE LONG BUILD'));
    poster(W, 'pyramid', 15, 1.2, 0.8);
    light(W, XW + 1.5, 1.8, 8, '#ff7a50', 1.8, 4);
    npc(W, 160, 'wrap', 0.6, 9, 'stand', '#2a2020');
    walkers(W, 1, 27);
    return W;
  }
};

// ── the venues, inside ─────────────────────────────────────────────────────────
const VENUE_BUILD = {
  lucid(E, seqMod) {
    const W = room(E, 'lucid', { w: 12, d: 16, h: 6, wall: '#1a1416' });
    LIVE.seq(E, 'lucid', seqMod); W.live.push('seq-lucid');
    box(W, [-4.8, 1.2, 15.6], [4.8, 5.2, 15.7], M('#ffffff', { tex: 'seq-lucid', face: '-z', emit: 1.3, hue: 0.4, glow: true }), obj('sequence', 'THE SCREEN'));
    for (const sx of [-6, 4.9]) box(W, [sx, 0, 14.6], [sx + 1.1, 5.8, 15.6], M('#4a1018', { proc: 'slats' }));
    for (let r = 0; r < 4; r++) for (const side of [-1, 1]) box(W, [side < 0 ? -5 : 0.8, 0, 5 + r * 2], [side < 0 ? -0.8 : 5, 0.9, 5.7 + r * 2], M('#3a1016'));
    light(W, 0, 3.5, 13, '#d6e6ff', 2.4, 6);
    npc(W, 500, 'long', 1.4, 2.4, 'stand', '#2a2830');
    W.amb = [0.04, 0.04, 0.05];
    return W;
  },
  wilted(E, seqMod) {
    const W = room(E, 'wilted', { w: 10, d: 12, h: 4.5, wall: '#161a16' });
    LIVE.static(E, 'static'); LIVE.seq(E, 'wilted', seqMod); W.live.push('static', 'seq-wilted');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const x0 = -4.6 + c * 1.55, y0 = 0.3 + r * 1.0, mid = r >= 1 && r <= 2 && c >= 2 && c <= 3;
      box(W, [x0, y0, 11.0], [x0 + 1.45, y0 + 0.92, 11.7], mats.frame);
      if (!mid) box(W, [x0 + 0.08, y0 + 0.08, 10.98], [x0 + 1.37, y0 + 0.84, 11.0], M('#ffffff', { tex: 'static', face: '-z', emit: 1, hue: 0.4, glow: true }), obj('sequence', 'THE TAPE'));
    }
    box(W, [-1.5 + 0.08, 1.38, 10.97], [1.6 - 0.08, 3.22, 10.99], M('#ffffff', { tex: 'seq-wilted', face: '-z', emit: 1.2, hue: 0.5, glow: true }), obj('sequence', 'THE TAPE'));
    box(W, [-0.5, 0, 5.4], [0.5, 0.5, 6.2], M('#1c1c1c')); box(W, [-0.5, 0.5, 6.0], [0.5, 1.4, 6.2], M('#1c1c1c'), obj('question', 'THE CHAIR'));
    light(W, 0, 2, 9.5, '#bfe8c0', 2.0, 5);
    W.amb = [0.035, 0.045, 0.035];
    return W;
  },
  audrey(E) {
    const W = room(E, 'audrey', { w: 9, d: 12, h: 4.2, wall: '#3a2416' });
    for (const sx of [-4.5, 4.05]) box(W, [sx, 0, 1], [sx + 0.45, 4.0, 11.6], M('#6a5a44', { proc: 'spines', face: sx < 0 ? '+x' : '-x' }), obj('shelves', 'THE SHELVES'));
    LIVE.rain(E, 'rain'); W.live.push('rain');
    box(W, [-1.6, 1.0, 11.68], [1.6, 3.2, 11.7], M('#ffffff', { tex: 'rain', face: '-z', emit: 1, hue: 0.5, glow: true }), obj('window', 'THE WINDOW'));
    box(W, [-0.9, 0, 6.6], [0.9, 0.8, 7.6], mats.wood, obj('question', 'THE BOOK ON THE TABLE'));
    box(W, [-0.25, 0.8, 6.95], [0.25, 0.86, 7.3], M('#f2e3c4', { emit: 0.8 }), obj('question', 'THE BOOK ON THE TABLE'));
    box(W, [0.5, 0.8, 6.8], [0.56, 1.4, 6.86], mats.steel); box(W, [0.3, 1.4, 6.6], [0.8, 1.65, 7.1], M('#ffb347', { emit: 1.4, hue: 0.5 }));
    light(W, 0.5, 1.3, 7, '#ffb347', 2.6, 3.5);
    box(W, [1.8, 0, 8.4], [3.0, 1.0, 9.6], M('#4a2418'));
    npc(W, 510, 'wrap', -1.8, 4.6, 'read', '#3a2a20');
    W.amb = [0.07, 0.05, 0.035];
    return W;
  },
  crystal(E, seqMod) {
    const W = room(E, 'crystal', { w: 10, d: 12, h: 5, wall: '#0c0e10' });
    LIVE.seq(E, 'crystal', seqMod); W.live.push('seq-crystal');
    box(W, [-0.5, 0, 6.6], [0.5, 1.0, 7.6], mats.steel, obj('sequence', 'THE CRYSTAL'));
    W.people.push({ id: 801, kind: 'holo', x: 0, y: 1.0, z: 7.1, h: 2.6, w: 3.4, mat: M('#ffffff', { tex: 'seq-crystal', emit: 1.4, hue: 0.8, glow: true }), spr: { w: 1, h: 1, a: new Uint8Array([255]) }, holo: true });
    light(W, 0, 2.2, 6.4, '#bff6ff', 2.4, 4.5);
    npc(W, 520, 'long', -2.6, 5, 'stand', '#22282c'); npc(W, 521, 'afro', 2.8, 8.4, 'stand', '#2a2a30');
    W.amb = [0.03, 0.035, 0.04];
    return W;
  },
  agency(E) {
    const W = room(E, 'agency', { w: 10, d: 12, h: 4.4, wall: '#0e0e0e', floor: '#e8e6df', floorProc: 'checker' });
    LIVE.neon(E, 'neon-agency', 'AGENCY', '#ff2e88'); W.live.push('neon-agency');
    box(W, [-3.5, 2.9, 11.68], [3.5, 3.9, 11.7], M('#ffffff', { tex: 'neon-agency', face: '-z', emit: 1.3, hue: 0.8, glow: true }), obj('sequence', 'THE FIRST DROP'));
    box(W, [-5, 2.55, 11.6], [5, 2.68, 11.7], M('#ffe11a', { emit: 1.1, hue: 0.7 }));
    box(W, [-2.2, 1.9, 7.9], [2.2, 1.95, 8.0], mats.steel);
    for (let i = 0; i < 8; i++) box(W, [-2.0 + i * 0.52, 0.9, 7.8], [-1.62 + i * 0.52, 1.9, 8.1], M(i % 2 ? '#1a1a1a' : '#262626'), obj('sequence', 'THE RAIL'));
    for (const [x, z, c] of [[-3.4, 5, '#ff2e88'], [3.4, 5, '#ffe11a'], [-3.6, 9.5, '#ffe11a'], [3.6, 9.5, '#ff2e88']]) W.people.push({ id: 530 + z, kind: 'coat', x, y: 0, z, h: 1.8, w: 0.62, mat: M(c, { hue: 0.4 }), spr: sprite('coat', 0, 'stand') });
    light(W, 0, 3.5, 9, '#ff6aa8', 1.8, 5); light(W, 0, 3.5, 3, '#fff0d0', 1.4, 5);
    npc(W, 540, 'cap', 1.6, 3.2, 'stand', '#1c1c1c');
    return W;
  },
  petals(E) {
    const W = room(E, 'petals', { w: 12, d: 18, h: 5, wall: '#2a1216' });
    LIVE.life(E, 'stall-life', '#ff9aa6'); W.live.push('stall-life');
    for (let i = 0; i < 4; i++) for (const side of [-1, 1]) {
      const z = 3 + i * 3.4, x0 = side < 0 ? -6 : 4.4;
      box(W, [x0, 0, z], [x0 + 1.6, 2.2, z + 2.4], M('#3a1a20'), obj('sequence', 'A STALL'));
      box(W, [side < 0 ? x0 + 1.6 : x0 - 0.02, 1.0, z + 0.3], [side < 0 ? x0 + 1.62 : x0, 1.9, z + 2.1], M('#ffffff', { tex: 'stall-life', face: side < 0 ? '+x' : '-x', emit: 1, hue: 0.5, glow: true }), obj('sequence', 'A STALL'));
      box(W, [x0, 2.2, z], [x0 + 1.6, 2.35, z + 2.4], M('#ff7a8a', { emit: 0.8, hue: 0.6 }));
    }
    for (let i = 0; i < 6; i++) { const z = 2 + i * 2.6; box(W, [-0.12, 3.6, z], [0.12, 3.95, z + 0.24], M('#ffb000', { emit: 1.8, hue: 0.7 })); light(W, 0, 3.4, z, '#ffb000', 1.4, 3); }
    npc(W, 550, 'wrap', 0.6, 3.6, 'stand', '#3a2024');
    walkers(W, 5, 31, [-2.5, 2.5], [1, 15]);
    return W;
  },
  steamweaver(E) {
    const W = room(E, 'steamweaver', { w: 10, d: 12, h: 4.6, wall: '#2a1c0c' });
    LIVE.gears(E, 'gears'); LIVE.glyphs(E, 'glyphs'); W.live.push('gears', 'glyphs');
    box(W, [-3, 0.9, 11.68], [3, 3.6, 11.7], M('#ffffff', { tex: 'glyphs', face: '-z', emit: 1.1, hue: 0.6, glow: true }), obj('sequence', 'THE BOARD'));
    for (const sx of [-5, 4.98]) box(W, [sx, 0.6, 3], [sx + 0.02, 3.4, 8], M('#ffffff', { tex: 'gears', face: sx < 0 ? '+x' : '-x', emit: 1, hue: 0.5, glow: true }), obj('sequence', 'THE GEARS'));
    for (const y of [0.6, 4.0]) box(W, [-5, y, 1], [5, y + 0.14, 1.14], mats.brass);
    light(W, 0, 3, 9, '#e0a84a', 2.2, 5);
    npc(W, 560, 'cap', -1.4, 5, 'stand', '#3a2a14');
    return W;
  }
};

export const TEXTURES = Object.keys(ASPECT);
export async function build(E, id, seqMod) {
  if (BUILD[id]) return BUILD[id](E, seqMod);
  if (VENUE_BUILD[id]) {
    // rooms are small and dark: lift the light so the visitor can see where they are
    const W = VENUE_BUILD[id](E, seqMod);
    for (const L of W.lights) { L.i *= 2.2; L.r *= 1.5; }
    W.amb = W.amb.map(v => Math.max(v * 2.2, 0.07));
    return W;
  }
  throw new Error(`no place ${id}`);
}
