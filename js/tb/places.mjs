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
import { LINES, SIGNAL, VENUES, STATIONS } from '../../data/tripleblack.mjs';
const STATION_NAME = id => STATIONS.find(x => x.id === id)?.name ?? id.toUpperCase();
import WALLS from './walls.mjs';
import { ESSAYS as ESSAYS_ } from '../../data/tb-world.mjs';
import { CALLS as CALLS_, ARCHIVE as ARCHIVE_ } from '../../data/tripleblack.mjs';

const ASPECT = { archbook: 0.68, atom: 1.41, begin: 0.64, bldg: 3.08, blueprint: 1.14, bookcity: 1.7, books: 0.95, case: 1.22, columns: 1.04, corridor: 1.75, crt: 0.72, culture: 1.51, dish: 0.73, equation: 1.12, futeng: 1.65, future: 0.78, globe: 0.81, heads: 2.08, headwrap: 0.75, hood: 1.15, keyhole: 1.05, knowledge: 1.68, mural: 1.38, pyramid: 2.02, renpost: 0.74, sax: 1.12, skyline: 2.56, solder: 0.8, tattoo: 0.85, tbpost2: 0.67, tbposter: 0.73, terminal: 1.44, tower: 0.68, treat: 8.53, tree: 0.95, visor: 0.55, winged: 2.84, workshop: 0.74, wrench: 1.12 };
const VEN = Object.fromEntries(VENUES.map(v => [v.id, v]));
const lineOf = id => LINES.find(l => l.stops.includes(id) && l.stops[0] !== id) ?? LINES[0];
const XW = -3.3, XE = 2.2, YC = 4.2, PIT = -1.25;
const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  intro: (E, id, mod) => E.live(`intro-${id}`, 480, 270, (x, w, h, t) => mod.drawIntro(id, x, w, h, t), 14),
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

function station(E, id, name, { len = Math.max(48, 3.6 * WALLS[id].px + 12), tile = '#4a443c', train = 'cycle' } = {}) {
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
  // lamps
  for (let z = z0 + 3; z < z1; z += 5) { box(W, [-1.4, YC - 0.08, z - 0.9], [0.2, YC, z + 0.9], mats.lamp); light(W, -0.6, YC - 0.4, z, '#ffe6c2', 4.5, 2.6); }
  // pillars, standing off the wall so the wall reads behind them
  for (let z = z0 + 10; z < z1 - 2; z += 9) box(W, [0.35, 0, z], [0.75, YC, z + 0.4], mats.pillar);
  // trains: a standing train at Central, a train that comes and goes everywhere else
  P.train(E, `train-${id}`, line.color);
  const tr = box(W, [XE + 0.3, PIT + 0.35, z0 + 6], [XE + 3.6, 2.95, z1 - 6], M('#ffffff', { tex: `train-${id}`, face: '-x', rep: [7, 1], emit: 0.75, glow: true, hue: 0.2 }), { dyn: true, act: { type: 'travel' }, label: 'BOARD A TRAIN' });
  const tl = { x: XE + 1.2, y: 1.4, z: 0, c: rgb('#f0d29a'), i: 0, r: 4 }; W.lights.push(tl);
  const base = { min: [...tr.min], max: [...tr.max] };
  W.trainCycle = train;
  // the train: comes and goes on its own, or comes when you call it and waits while you board
  let tm = train === 'stand' ? 'stand' : 'cycle', mark = 0, now = 0;
  W.callTrain = () => { if (tm !== 'stand' && !(tm === 'cycle' && W.trainHere)) { tm = reduceMotion ? 'stand' : 'called'; mark = now; } else tm = 'stand'; };
  W.leaveTrain = () => { if (W.trainCycle !== 'stand') { tm = 'leaving'; mark = now; } };
  W.doorAt = z => ({ x: XE, z: Math.max(base.min[2] + 2, Math.min(base.max[2] - 2, z)) });
  W.update = (t) => {
    now = t;
    let off;
    if (tm === 'stand') off = 0;
    else if (tm === 'called') { const c = t - mark; off = c < 3.5 ? Math.pow(1 - c / 3.5, 2) * -60 : 0; }
    else if (tm === 'leaving') { const c = t - mark; off = c < 1.5 ? 0 : c < 5.5 ? Math.pow((c - 1.5) / 4, 2) * 60 : 999; if (c > 8) { tm = 'cycle'; mark = t - 14; } }
    else { const c = (t - mark) % 34; off = c < 14 ? 999 : c < 18 ? Math.pow(1 - (c - 14) / 4, 2) * -60 : c < 26 ? 0 : c < 30 ? Math.pow((c - 26) / 4, 2) * 60 : 999; }
    tr.min[2] = base.min[2] + off; tr.max[2] = base.max[2] + off;
    tl.i = Math.abs(off) < 40 ? 1.6 : 0; tl.z = (tr.min[2] + tr.max[2]) / 2;
    W.trainHere = Math.abs(off) < 0.5;
    moveWalkers(W, t);
  };
  W.arrived = () => { tm = 'stand'; };
  // the network map, lit, on the end wall
  P.map(E, 'netmap');
  box(W, [XW + 0.3, 0.7, z0], [XW + 3.0, 2.2, z0 + 0.06], M('#ffffff', { tex: 'netmap', face: '+z', emit: 0.9, hue: 0.6, glow: true }), { act: { type: 'travel' }, label: 'THE NETWORK MAP', board: '+z' });
  light(W, XW + 1.6, 2.8, z0 + 1.2, '#ffe2b8', 1.2, 2.2);
  W.spawn = { x: 1.8, y: 1.62, z: z0 + 0.8 + Math.min(7, 1.8 * WALLS[id].px), yaw: -1.42, pitch: 0.06 };
  W.bounds = { x0: XW + 1.0, x1: 1.85, z0: z0 + 1, z1: z1 - 2 };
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

// ── inside the train ───────────────────────────────────────────────────────────
// A car of the line you are riding: seats, poles, straps, the strip lights, other riders,
// the next stop on the sign, and the tunnel running past every window.
const TUNNEL = (E, color) => E.live('tunnel', 384, 160, (x, w, h, t) => {
  const s = t * 900;
  x.fillStyle = '#050403'; x.fillRect(0, 0, w, h);
  // the tunnel wall: ribs rushing past, cables along it, a lamp every so often
  for (let i = 0; i < 14; i++) { const px = ((i * 37 - s * 0.5) % w + w) % w; x.fillStyle = 'rgba(70,58,44,0.55)'; x.fillRect(px, 0, 6, h); }
  for (const [y, a] of [[28, 0.5], [36, 0.35], [124, 0.4]]) { x.fillStyle = `rgba(120,100,70,${a})`; x.fillRect(0, y + Math.sin(t * 3 + y) * 1.5, w, 2); }
  const lamp = ((-s * 0.8) % (w * 2.4) + w * 2.4) % (w * 2.4) - w * 0.4;
  const g = x.createRadialGradient(lamp, 70, 2, lamp, 70, 140); g.addColorStop(0, 'rgba(255,214,150,0.95)'); g.addColorStop(0.15, 'rgba(255,190,110,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#fff1cf'; x.fillRect(lamp - 26, 66, 52, 6);
  // the line's own signal lights, now and then
  const sig = ((-s * 0.6 + 200) % (w * 3.1) + w * 3.1) % (w * 3.1) - w * 0.5;
  x.fillStyle = color; x.shadowColor = color; x.shadowBlur = 14; x.fillRect(sig, 100, 10, 10); x.shadowBlur = 0;
  // motion blur
  x.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < h; y += 3) x.fillRect(0, y, w, 1);
}, 30);
function car(E, how) {
  const W = world(); W.id = 'car';
  const dest = how.to ?? 'central', line = lineOf(dest), Lz = 16, X0 = -1.35, X1 = 1.35, H = 2.35;
  W.amb = [0.07, 0.06, 0.05]; W.fog = [0.01, 0.008, 0.006]; W.fogK = 0.03; W.haze = 0.05;
  TUNNEL(E, line.color); W.live.push('tunnel');
  LIVE.ticker(E, 'nextstop', `NEXT STOP · ${STATION_NAME(dest)} · LINE ${String(line.n).padStart(2, '0')} · ${line.name.toUpperCase()} · `, line.color); W.live.push('nextstop');
  box(W, [X0 - 0.2, -0.2, 0], [X1 + 0.2, 0, Lz], M('#2a2420', { proc: 'floor' }));
  box(W, [X0 - 0.2, H, 0], [X1 + 0.2, H + 0.2, Lz], M('#d8d0c0'));
  box(W, [X0, 0, -0.2], [X1, H, 0], M('#3a342c'));
  box(W, [X0, 0, Lz], [X1, H, Lz + 0.2], M('#3a342c'));
  box(W, [X0 + 0.3, 1.85, Lz - 0.05], [X1 - 0.3, 2.12, Lz], M('#ffffff', { tex: 'nextstop', face: '-z', emit: 1.3, hue: 0.7, glow: true }));
  box(W, [X0 + 0.3, 1.85, 0], [X1 - 0.3, 2.12, 0.05], M('#ffffff', { tex: 'nextstop', face: '+z', emit: 1.3, hue: 0.7, glow: true }));
  for (const [x, f, xi] of [[X0, '+x', X0 - 0.2], [X1, '-x', X1 + 0.2]]) {
    const lo = Math.min(x, xi), hi = Math.max(x, xi);
    box(W, [lo, 0, 0], [hi, 0.95, Lz], M('#4a4036'));
    box(W, [lo, 1.85, 0], [hi, H, Lz], M('#4a4036'));
    for (let z = 0; z < Lz; z += 2.6) {
      box(W, [lo, 0.95, z], [hi, 1.85, z + 0.25], M('#2e2822'));
      box(W, [lo + (f === '+x' ? 0.12 : 0), 0.95, z + 0.25], [hi - (f === '-x' ? 0.12 : 0), 1.85, z + 2.6], M('#ffffff', { tex: 'tunnel', face: f, emit: 1.0, hue: 0.6, glow: true }));
    }
    box(W, [x < 0 ? x : x - 0.03, 0.9, 0], [x < 0 ? x + 0.03 : x, 0.96, Lz], M(line.color, { emit: 1, hue: 0.7 }));
    // seats along the wall
    for (let z = 0.6; z < Lz - 1; z += 3.4) box(W, [x < 0 ? x : x - 0.5, 0, z], [x < 0 ? x + 0.5 : x, 0.46, z + 2.2], M(line.color, { hue: 0.35, tint: [0.6, 0.6, 0.6] }));
  }
  for (let z = 2; z < Lz; z += 3.4) { box(W, [-0.03, 0, z], [0.03, H, z + 0.06], mats.steel, { ghost: true }); }
  box(W, [-0.6, 1.95, 0], [-0.56, 1.99, Lz], mats.steel, { ghost: true }); box(W, [0.56, 1.95, 0], [0.6, 1.99, Lz], mats.steel, { ghost: true });
  for (let z = 1; z < Lz; z += 1.1) for (const x of [-0.58, 0.58]) box(W, [x - 0.04, 1.72, z], [x + 0.04, 1.95, z + 0.05], M('#cfc6b4'), { ghost: true });
  for (let z = 1.5; z < Lz; z += 2.5) { box(W, [-0.5, H - 0.04, z], [0.5, H, z + 1.2], M('#fff2d8', { emit: 1.5 })); light(W, 0, H - 0.2, z + 0.6, '#ffefd2', 1.6, 2.4); }
  const out = { x: 2.2, y: 1.4, z: 0, c: rgb('#ffcf8a'), i: 2.2, r: 2.6 }; W.lights.push(out);
  W.people.push({ id: 980, kind: 'wrap', x: X0 + 0.32, y: 0.0, z: 4.2, h: 1.3, w: 0.62, mat: M('#3a2a24', { hue: 0.25 }), spr: sprite('wrap', 0, 'read') });
  W.people.push({ id: 981, kind: 'cap', x: X1 - 0.32, y: 0.0, z: 11.3, h: 1.3, w: 0.62, mat: M('#2a2a2e', { hue: 0.25 }), spr: sprite('cap', 0, 'phone') });
  W.people.push({ id: 982, kind: 'coat', x: 0.35, y: 0, z: 9.6, h: 1.78, w: 0.64, mat: M('#2e2622', { hue: 0.25 }), spr: sprite('coat', 0, 'stand') });
  W.spawn = { x: -0.25, y: 1.62, z: 6.8, yaw: -Math.PI / 2 + 0.35, pitch: 0.02 };
  W.bounds = { x0: -0.7, x1: 0.7, z0: 1, z1: Lz - 1 };
  W.update = (t, En) => {
    out.z = ((t * 26) % 30) - 7; out.i = 2.2 * Math.max(0, 1 - Math.abs(out.z - 7) / 9);
    if (En && !reduceMotion) { En.cam.x = -0.25 + Math.sin(t * 1.7) * 0.025; En.cam.y = 1.62 + Math.sin(t * 9.1) * 0.006 + Math.sin(t * 2.3) * 0.01; }
  };
  return W;
}

// ── the wall compositions ──────────────────────────────────────────────────────
// Each place's wall is its full composition (tools/tb-walls), with the living parts laid
// over it as live textures and its hotspots kept as clickable spots.
const GO = { '#tb-vm': 'vm', '#challenges': 'labs', '#programme': 'groups', '#seminars': 'seminar', '#call': 'disciplines', '#graph': 'entries', '#pass': 'paths', '#notify': 'question', '#here': 'shelves', '#scores': 'play', '#map': 'travel', '#lines': 'travel', '#now': 'now', '#signal': 'signal', '#write': 'write', '#symbols': 'symbols' };
function goOf(g) {
  if (g.startsWith('ride:')) return { type: 'ride', to: g.slice(5) };
  if (g.startsWith('venue:')) return { type: 'enter', venue: g.slice(6) };
  const id = GO[g] ?? g.slice(1);
  return id === 'travel' ? { type: 'travel' } : { type: 'obj', id };
}
const LIFE_TEX = { board: 'board', calendar: 'calendar', term: 'cbterm', life: 'life', scope: 'scope', ticker: 'ticker', static: 'static', game: 'cab', title: 'seq', gears: 'gears', glyphs: 'glyphs', rain: 'rain', netmap: 'netmap' };
const LIFE_LIGHT = { warm: '#ffb347', sparks: '#ffb000', onair: '#ff4d4d', prism: '#bff6ff', sun: '#ff6a4d', neon: '#ff2e88', flicker: '#ffe6c2', chase: '#ffe7b0', petals: '#ff7a8a', sweep: '#3ad7ff', dust: '#d6e6ff', pulse: '#3dff9a' };
function liveFor(E, W, L, venue, seqMod) {
  const k = LIFE_TEX[L.kind]; if (!k) return null;
  if (k === 'board') { LIVE.board(E); W.live.push('board'); return 'board'; }
  if (k === 'calendar') { LIVE.calendar(E, 'calendar'); W.live.push('calendar'); return 'calendar'; }
  if (k === 'cbterm') { LIVE.term(E, 'cbterm', ['$ cc -O2 -o vm vm.c', '$ ./vm prog.tb', 'PUSH 6  PUSH 7  MUL', 'PUSH 3  SUB  PRINT', '39', '$ xxd -l 16 prog.tb', '0106 0107 0302 0103', '$ make test', 'ok 75 passed']); W.live.push('cbterm'); return 'cbterm'; }
  if (k === 'life') { LIVE.life(E, 'life'); W.live.push('life'); return 'life'; }
  if (k === 'scope') { LIVE.scope(E, 'scope'); W.live.push('scope'); return 'scope'; }
  if (k === 'ticker') { LIVE.ticker(E, 'ticker', SIGNAL.map(s => `${s.kind} · ${s.title.toUpperCase()}`).join('   ///   ')); W.live.push('ticker'); return 'ticker'; }
  if (k === 'static') { LIVE.static(E, 'static'); W.live.push('static'); return 'static'; }
  if (k === 'cab') { const n = (L.seed ?? 0) % 2 ? 'cab-term' : 'cab-life'; if (n === 'cab-life') LIVE.life(E, n, '#7fd0e0'); else LIVE.term(E, n, ['LINE RUNNER', 'INSERT COIN', 'PRESS START', '1P  0000']); W.live.push(n); return n; }
  if (k === 'seq') { const v = L.venue ?? venue; if (!v) return null; if (venue && !L.venue) { LIVE.intro(E, v, seqMod); W.live.push(`intro-${v}`); return `intro-${v}`; } LIVE.seq(E, v, seqMod); W.live.push(`seq-${v}`); return `seq-${v}`; }
  if (k === 'gears') { LIVE.gears(E, 'gears'); W.live.push('gears'); return 'gears'; }
  if (k === 'glyphs') { LIVE.glyphs(E, 'glyphs'); W.live.push('glyphs'); return 'glyphs'; }
  if (k === 'rain') { LIVE.rain(E, 'rain'); W.live.push('rain'); return 'rain'; }
  if (k === 'netmap') { P.map(E, 'netmap'); return 'netmap'; }
  return null;
}
// Hang a composition on a wall. `place(u, v, w, h)` maps a rectangle of the wall to a box.
function hangWall(E, W, id, place, venue, seqMod) {
  const meta = WALLS[id];
  const wall = place(0, 0, 1, 1, 0);
  const face = wall.mat.face, tex = `wall-${id}`;
  wall.mat = M('#ffffff', { tex, face, hue: 0.85, emit: 1.2, tint: [1.08, 1.04, 1.0] });
  wall.spots = meta.spots.map(sp => ({ u: sp.u, v: sp.v, label: sp.label, act: goOf(sp.go) }));
  wall.label = null;
  // Everything built on the wall stands out of it: façades, cases, screens, posters, cabinets,
  // each a block whose front is cut from the same picture and whose sides are its shadowed edge.
  const reliefs = (meta.relief ?? []).filter(r => r.r[2] < 0.9);
  const side = M('#100d0b');
  for (const R of reliefs) {
    const [u, v, w, h] = R.r, b = place(u, v, w, h, Math.max(0.03, R.d * 1.4));
    b.mat = M('#ffffff', { tex, face, sub: [u, v, w, h], hue: 0.85, emit: 1.3, tint: [1.1, 1.05, 1.0] });
    b.side = side;
    const sp = wall.spots.find(q => q.u >= u && q.u <= u + w && q.v >= v && q.v <= v + h);
    if (sp) { b.act = sp.act; b.label = sp.label; }
  }
  const depthAt = (u, v) => Math.max(0, ...reliefs.filter(R => u >= R.r[0] && u <= R.r[0] + R.r[2] && v >= R.r[1] && v <= R.r[1] + R.r[3]).map(R => Math.max(0.03, R.d * 1.4)));
  for (const L of meta.life) {
    const [u, v, w, h] = L.box;
    const lt = liveFor(E, W, L, venue, seqMod);
    if (lt) {
      const b = place(u, v, w, h, depthAt(u + w / 2, v + h / 2) + 0.02);
      b.mat = M('#ffffff', { tex: lt, face, emit: 1.15, hue: 0.55, glow: true });
      const sp = wall.spots.find(q => Math.abs(q.u - (u + w / 2)) < w / 2 + 0.03 && Math.abs(q.v - (v + h / 2)) < h / 2 + 0.1);
      if (sp) { b.act = sp.act; b.label = sp.label; }
    }
    const lc = LIFE_LIGHT[L.kind];
    if (lc) { const c = place(u, v, w, h, 0, true); W.lights.push({ ...c, c: rgb(lc), i: L.kind === 'flicker' ? 0.6 : 1.2, r: 1.8, flick: ['flicker', 'neon', 'onair', 'sparks'].includes(L.kind) }); }
  }
  return wall;
}

function stationOf(E, id, name, { tile, people: P = [], walk = 4, seed = 1, extra } = {}, seqMod) {
  const W = station(E, id, name, { tile });
  const meta = WALLS[id], H = 3.6, len = H * meta.px, z0 = -8 + 0.8;
  // the composition, set on the back wall, from the floor up
  hangWall(E, W, id, (u, v, w, h, d, center) => {
    const zA = z0 + u * len, zB = zA + w * len, yT = H - v * H, yB = yT - h * H;
    if (center) return { x: XW + 0.7, y: (yT + yB) / 2, z: (zA + zB) / 2 };
    return box(W, [XW, yB, zA], [XW + 0.03 + (d || 0), yT, zB], M('#000', { face: '+x' }));
  }, null, seqMod);
  for (const [nid, kind, x, z, pose, color] of P) npc(W, nid, kind, x, z, pose, color);
  walkers(W, walk, seed);
  extra?.(W);
  return W;
}

// ── sets: the old page's sections, built down the platform ─────────────────────
// Every station arrives on its composition. Walk on and each section of the old page is a
// place of its own: a kiosk, a stage, a bookcase, a board, with a sign hanging over it.
function wrapText(x, text, maxW) {
  const out = []; let line = '';
  for (const w of String(text).split(/\s+/)) { const t = line ? `${line} ${w}` : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out;
}
// A painted board: a title, some lines, a footer. Used for chalkboards, notices, cards.
function card(E, name, w, h, { title = '', lines = [], foot = '', color = '#ffb000', bg = '#0b0907', ink = '#f2e3c4', font = FONT_REC, frame = true, chalk = false } = {}) {
  return E.paint(name, w, h, (x) => {
    x.fillStyle = bg; x.fillRect(0, 0, w, h);
    if (chalk) { for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`; x.fillRect(Math.random() * w, Math.random() * h, 3, 1); } }
    if (frame) { x.strokeStyle = color; x.lineWidth = Math.max(3, w / 140); x.strokeRect(8, 8, w - 16, h - 16); }
    const pad = w * 0.07; let y = h * 0.08;
    x.textBaseline = 'top'; x.fillStyle = color;
    if (title) { const ts = fitText(x, title, `$px ${FONT_SIG}`, w - pad * 2, h * 0.15); x.font = `${ts}px ${FONT_SIG}`; x.fillText(title, pad, y); y += ts * 1.15; }
    const fs = Math.max(12, Math.min(h * 0.06, w * 0.042)); x.font = `${fs}px ${font}`; x.fillStyle = ink;
    for (const l of lines) {
      if (l === '') { y += fs * 0.6; continue; }
      for (const row of wrapText(x, l, w - pad * 2)) { if (y > h - fs * 2.6) break; x.fillText(row, pad, y); y += fs * 1.35; }
    }
    if (foot) { x.fillStyle = color; x.font = `${fs * 0.9}px ${FONT_REC}`; x.fillText(foot, pad, h - fs * 2.2); }
  });
}
// A sign hung from the ceiling across the walkway, readable from both directions.
function hanging(E, W, name, text, z, color, x0 = XW + 0.2, x1 = XW + 2.6) {
  P.sign(E, name, text, color);
  box(W, [x0, 2.72, z], [x1, 3.18, z + 0.04], M('#ffffff', { tex: name, face: '-z', emit: 1.0, hue: 0.4, glow: true }), { ghost: true });
  box(W, [x0, 2.72, z + 0.04], [x1, 3.18, z + 0.08], M('#ffffff', { tex: name, face: '+z', emit: 1.0, hue: 0.4, glow: true }), { ghost: true });
  for (const x of [x0 + 0.2, x1 - 0.2]) box(W, [x - 0.01, 3.18, z + 0.03], [x + 0.01, YC, z + 0.05], mats.steel, { ghost: true });
}
const onWallAt = (W, z0, z1, y0, y1, mat, extra = {}, d = 0.06) => box(W, [XW, y0, z0], [XW + d, y1, z1], { face: '+x', ...mat }, extra);
const textured = (tex, o = {}) => M('#ffffff', { tex, face: '+x', emit: 0.95, hue: 0.6, glow: true, ...o });
// The wall's own colour under the bays: a darker tiled run with its own lamps.
function bayLight(W, z, c = '#ffd9a0', i = 2.2) { light(W, XW + 1.2, 2.7, z, c, i, 2.4); box(W, [XW, 2.9, z - 0.5], [XW + 0.4, 3.0, z + 0.5], mats.lamp, { ghost: true }); }

function renaissanceSet(E, W, m) {
  const C = '#ffcf8a', Z = u => -7.2 + u * 3.6 * WALLS.renaissance.px;
  // the busker in front of the saxophone poster: an open case, a small amplifier
  box(W, [-1.95, 0, Z(0.1)], [-1.25, 0.13, Z(0.1) + 0.75], M('#1e0c0a'), { ghost: true });
  box(W, [-1.9, 0.13, Z(0.1) + 0.05], [-1.3, 0.15, Z(0.1) + 0.7], M('#8a2a20', { emit: 0.35, hue: 0.6 }), { ghost: true });
  box(W, [-2.75, 0, Z(0.17)], [-2.3, 0.55, Z(0.17) + 0.45], M('#1a1816'));
  light(W, -2.0, 2.4, Z(0.13), '#ffb070', 1.6, 2.2);
  // AUDREY's shopfront: an awning, light spilling onto the platform, a cart of books, a board
  const a0 = Z(0.41), a1 = Z(0.70);
  box(W, [XW, 2.92, a0], [XW + 1.25, 3.0, a1], M('#5a1e14'), { ghost: true });
  for (let z = a0; z < a1 - 0.1; z += 0.44) box(W, [XW + 1.2, 2.74, z], [XW + 1.25, 2.95, z + 0.22], M('#8a3020'), { ghost: true });
  light(W, XW + 1.3, 1.5, Z(0.53), '#ffb347', 3.0, 3.4);
  light(W, XW + 1.0, 0.4, Z(0.55), '#ffb347', 1.2, 2.0);
  box(W, [-2.35, 0, a0 + 0.2], [-1.55, 0.6, a0 + 1.5], mats.wood, obj('reading', 'A CART OF BOOKS'));
  box(W, [-2.3, 0.6, a0 + 0.25], [-1.6, 0.92, a0 + 1.45], M('#7a6a54', { proc: 'spines', face: '+x' }), obj('reading', 'A CART OF BOOKS'));
  card(E, 'audrey-aboard', 256, 384, { title: 'AUDREY', lines: ['BOOKS', '', 'Not open yet.', 'Come in anyway.'], color: C, bg: '#1a1410', chalk: true, foot: 'THE RENAISSANCE' });
  box(W, [-1.25, 0, a1 - 0.6], [-1.17, 1.15, a1 + 0.05], textured('audrey-aboard', { emit: 0.7 }), { act: { type: 'enter', venue: 'audrey' }, label: 'AUDREY · THE BOOKSHOP' });

  // ── down the platform: the sections of the page ──
  const z = 12;
  // THE NEWSSTAND: essays, as magazines on a rack
  hanging(E, W, 'hs-news', 'THE NEWSSTAND  ›  ESSAYS', z - 1.2, C);
  E.paint('rack', 768, 384, (x, w, h) => {
    x.fillStyle = '#120d08'; x.fillRect(0, 0, w, h);
    ESSAYS_.slice(0, 8).forEach(([t], i) => {
      const cx = 18 + (i % 4) * 187, cy = 16 + Math.floor(i / 4) * 184, cw = 170, ch = 168;
      x.fillStyle = ['#e9dcc0', '#c9452e', '#1d1b19', '#d9a441', '#2e4a5a', '#efe6d2', '#5a1e2e', '#ffb000'][i]; x.fillRect(cx, cy, cw, ch);
      x.fillStyle = [1, 2, 4, 6].includes(i) ? '#f2e3c4' : '#120d08'; x.font = `22px ${FONT_SIG}`; x.textBaseline = 'top';
      x.fillText('THE RENAISSANCE', cx + 10, cy + 8);
      x.font = `italic 26px ${FONT_SERIF}`; wrapText(x, t, cw - 20).slice(0, 4).forEach((row, k) => x.fillText(row, cx + 10, cy + 44 + k * 28));
    });
  });
  onWallAt(W, z, z + 4, 0.95, 2.6, textured('rack'), obj('essays', 'THE ESSAYS'));
  box(W, [XW, 2.6, z - 0.2], [XW + 1.7, 2.7, z + 4.2], M('#7a2a1a'), { ghost: true });
  box(W, [XW + 1.0, 0, z + 0.3], [XW + 1.55, 1.05, z + 3.7], mats.wood, obj('essays', 'THE NEWSSTAND'));
  box(W, [XW + 1.0, 1.05, z + 0.3], [XW + 1.6, 1.1, z + 3.7], M('#d8c8a8'), { ghost: true });
  for (let k = 0; k < 4; k++) box(W, [XW + 1.15, 1.1, z + 0.5 + k * 0.8], [XW + 1.45, 1.13, z + 1.0 + k * 0.8], M(['#e9dcc0', '#c9452e', '#d9a441', '#2e4a5a'][k]), { ghost: true });
  bayLight(W, z + 2);
  // SALONS: a small stage, a microphone, two chairs, the call on a chalkboard
  const s = z + 6;
  hanging(E, W, 'hs-salon', 'SALONS  ›  THE STAGE', s - 1.2, C);
  box(W, [XW, 0, s], [XW + 1.9, 0.28, s + 4], M('#2a1a10', { proc: 'slats' }), { ghost: true });
  box(W, [XW, 0.28, s], [XW + 0.1, 2.7, s + 4], M('#5a1414'), { ghost: true });
  box(W, [XW + 1.0, 0.28, s + 1.96], [XW + 1.03, 1.65, s + 1.99], mats.steel, { ghost: true });
  box(W, [XW + 0.96, 1.6, s + 1.93], [XW + 1.07, 1.72, s + 2.02], M('#222'), { ghost: true });
  for (const zz of [s + 0.8, s + 3.0]) { box(W, [XW + 0.6, 0.28, zz], [XW + 1.0, 0.72, zz + 0.4], M('#3a2416')); box(W, [XW + 0.6, 0.72, zz], [XW + 0.66, 1.2, zz + 0.4], M('#3a2416'), { ghost: true }); }
  light(W, XW + 1.0, 2.6, s + 2, '#ffd9a0', 3.0, 2.2);
  card(E, 'salon-chalk', 384, 512, { title: 'SALONS', lines: [CALLS_.salon?.p ?? '', '', 'FORMING', 'Write in to read, or to argue.'], color: '#f2e3c4', bg: '#18221a', chalk: true, foot: 'READ ALOUD · ARGUED OVER' });
  box(W, [-1.0, 0, s + 2.9], [-0.92, 1.4, s + 3.9], textured('salon-chalk', { emit: 0.75 }), obj('salons', 'SALONS'));
  // THE READING LIST: a bookcase to the ceiling and a lectern with the list open on it
  const r = s + 6;
  hanging(E, W, 'hs-read', 'READING LIST  ›', r - 1.2, C);
  onWallAt(W, r, r + 4, 0, 2.7, M('#6a5a44', { proc: 'spines', face: '+x' }), obj('reading', 'THE READING LIST'), 0.45);
  card(E, 'read-page', 320, 420, { title: 'READING', lines: ['The Schomburg Center', '3Blue1Brown', 'MIT OpenCourseWare', '', 'Free. Start anywhere.'], color: '#5a1e14', bg: '#efe3c8', ink: '#2a1a10', font: FONT_SERIF, frame: false });
  box(W, [-1.75, 0, r + 1.8], [-1.45, 1.0, r + 2.2], mats.wood, obj('reading', 'THE LECTERN'));
  box(W, [-1.62, 1.0, r + 1.6], [-1.56, 1.6, r + 2.4], textured('read-page', { emit: 0.8, hue: 0.4 }), obj('reading', 'THE LECTERN'));
  light(W, -1.2, 2.2, r + 2, '#ffd9a0', 1.8, 2.0);
  bayLight(W, r + 2);
  // ADD TO THE RECORD: a pin board of index cards and a stool
  const q = r + 6;
  hanging(E, W, 'hs-rec', 'ADD TO THE RECORD  ›', q - 1.2, C);
  E.paint('pins', 640, 360, (x, w, h) => {
    x.fillStyle = '#6a4a2a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2000; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    ARCHIVE_.slice(0, 9).forEach((a, i) => { const cx = 24 + (i % 3) * 205 + (i * 13 % 17), cy = 18 + Math.floor(i / 3) * 112 + (i * 7 % 11); x.save(); x.translate(cx + 90, cy + 45); x.rotate(((i * 37) % 9 - 4) * 0.012); x.fillStyle = '#f4ecd8'; x.fillRect(-90, -45, 180, 92); x.fillStyle = '#c9452e'; x.beginPath(); x.arc(0, -36, 5, 0, 7); x.fill(); x.fillStyle = '#2a1a10'; x.font = `18px ${FONT_SIG}`; x.textBaseline = 'top'; wrapText(x, a.title.toUpperCase(), 160).slice(0, 2).forEach((row, k) => x.fillText(row, -80, -26 + k * 18)); x.font = `13px ${FONT_REC}`; x.fillText(a.era, -80, 22); x.restore(); });
  });
  onWallAt(W, q + 0.3, q + 3.7, 0.9, 2.5, textured('pins', { emit: 0.75 }), obj('record', 'ADD TO THE RECORD'));
  box(W, [-2.1, 0, q + 2.2], [-1.75, 0.62, q + 2.55], mats.wood);
  bayLight(W, q + 2);
}

function studioSet(E, W, m) {
  const Z = u => -7.2 + u * 3.6 * WALLS.studio.px, LC = '#d6e6ff', WC = '#a6ffb2';
  // LUCID: a canopy with chasing bulbs out over the platform, a ticket booth, rope lines
  const c0 = Z(0.05), c1 = Z(0.36);
  box(W, [XW, 2.62, c0], [XW + 1.5, 2.86, c1], M('#08080c'), { ghost: true });
  for (let z = c0 + 0.1; z < c1; z += 0.22) box(W, [XW + 1.47, 2.6, z], [XW + 1.53, 2.66, z + 0.06], M('#ffe2a6', { emit: 1.8, hue: 0.4 }), { ghost: true, chase: true });
  for (let z = c0 + 0.6; z < c1; z += 1.4) light(W, XW + 1.6, 2.3, z, '#ffe2a6', 1.3, 2.0);
  box(W, [-2.25, 0, Z(0.27)], [-1.45, 2.2, Z(0.27) + 0.9], M('#1a0e10'), { act: { type: 'enter', venue: 'lucid' }, label: 'LUCID · THE BOX OFFICE' });
  box(W, [-1.46, 1.0, Z(0.27) + 0.12], [-1.44, 1.8, Z(0.27) + 0.78], M('#ffe2a6', { emit: 0.6, hue: 0.4 }), { ghost: true });
  for (const z of [Z(0.12), Z(0.16), Z(0.24)]) box(W, [-1.32, 0, z], [-1.26, 0.95, z + 0.06], mats.brass, { ghost: true });
  box(W, [-1.3, 0.85, Z(0.12)], [-1.28, 0.9, Z(0.16)], M('#8a1a20'), { ghost: true });
  // WILTED: televisions stacked on the platform in front of the screening room
  const w0 = Z(0.45);
  LIVE.static(E, 'tv-a', '#cfe8c8'); LIVE.static(E, 'tv-b', '#a6ffb2'); W.live.push('tv-a', 'tv-b');
  for (let k = 0; k < 6; k++) { const zz = w0 + (k % 3) * 0.66, y = k < 3 ? 0 : 0.55; box(W, [-2.6, y, zz], [-2.0, y + 0.52, zz + 0.6], M('#1c1c1a')); box(W, [-2.0, y + 0.08, zz + 0.08], [-1.98, y + 0.44, zz + 0.52], M('#ffffff', { tex: k % 2 ? 'tv-a' : 'tv-b', face: '+x', emit: 1.1, hue: 0.7, glow: true }), { act: { type: 'enter', venue: 'wilted' }, label: 'WILTED · THE SCREENING ROOM', ghost: true }); }
  light(W, -1.6, 0.9, w0 + 1, WC, 1.4, 2.0);
  // ── down the platform ──
  const z = 12;
  hanging(E, W, 'hs-slate', 'ON THE SLATE  ›', z - 1.2, '#ffb000');
  // an editing bay: a desk, two monitors cutting the title sequences, a clapperboard
  LIVE.seq(E, 'lucid', m); LIVE.seq(E, 'wilted', m); W.live.push('seq-lucid', 'seq-wilted');
  box(W, [XW + 0.4, 0, z + 0.4], [XW + 1.3, 0.78, z + 3.6], mats.wood, obj('slate', 'ON THE SLATE'));
  box(W, [XW + 0.45, 0.78, z + 0.6], [XW + 0.55, 1.45, z + 1.8], M('#ffffff', { tex: 'seq-lucid', face: '+x', emit: 1.2, hue: 0.7, glow: true }), obj('slate', 'ON THE SLATE'));
  box(W, [XW + 0.45, 0.78, z + 2.2], [XW + 0.55, 1.45, z + 3.4], M('#ffffff', { tex: 'seq-wilted', face: '+x', emit: 1.2, hue: 0.7, glow: true }), obj('slate', 'ON THE SLATE'));
  card(E, 'slate-card', 512, 384, { title: 'ON THE SLATE', lines: ['Every venue gets a title sequence, a poster and a sound, made here.', '', 'Animators · editors · composers · sound designers'], color: '#f2e3c4', bg: '#121212', foot: 'SCENE 01 · TAKE 01' });
  onWallAt(W, z + 0.6, z + 3.4, 1.6, 2.7, textured('slate-card', { emit: 0.85 }), obj('slate', 'ON THE SLATE'));
  box(W, [-1.8, 0, z + 2], [-1.6, 1.62, z + 2.2], M('#1a1a1a'), { ghost: true });
  bayLight(W, z + 2, '#d6e6ff', 1.8);
  // NOW SHOWING: light boxes, one poster for every venue in the network
  const n = z + 6;
  hanging(E, W, 'hs-now', 'NOW SHOWING  ›', n - 1.2, '#ffb000');
  VENUES.forEach((v, i) => {
    E.paint(`vposter-${v.id}`, 200, 280, (x, w, h) => m.drawPoster(v.id, x, w, h));
    const zz = n + 0.1 + i * 0.68;
    onWallAt(W, zz, zz + 0.58, 1.0, 1.85, M('#ffffff', { tex: `vposter-${v.id}`, face: '+x', emit: 1.15, hue: 0.8, glow: true }), v.at === 'studio' ? { act: { type: 'enter', venue: v.id }, label: `${v.name} · ${v.place.toUpperCase()}` } : obj('venues', `${v.name} · ${v.place.toUpperCase()}`), 0.1);
  });
  light(W, XW + 1.2, 2.4, n + 2.4, '#ffffff', 1.4, 3.2);
  // OPEN CALLS: a notice board
  const o = n + 6;
  hanging(E, W, 'hs-calls', 'OPEN CALLS  ›', o - 1.2, '#ffb000');
  card(E, 'calls-card', 512, 384, { title: 'OPEN CALLS', lines: Object.values(CALLS_).slice(0, 6).map(c => `▸ ${c.h}`), color: '#ffb000', foot: 'FORMING · WRITE IN' });
  onWallAt(W, o + 0.4, o + 3.4, 0.9, 2.5, textured('calls-card', { emit: 0.85 }), obj('calls', 'OPEN CALLS'));
  bayLight(W, o + 2);
}

// ── the stations ───────────────────────────────────────────────────────────────
const obj = (id, label) => ({ act: { type: 'obj', id }, label });
const BUILD = {
  central(E, seqMod) {
    const W = stationOf(E, 'central', 'CENTRAL', { people: [[1, 'coat', 0.0, 4.8, 'stand', '#3a2c20'], [2, 'wrap', XW + 0.5, 10.4, 'read', '#4a2a20']], walk: 7, seed: 11 }, seqMod);
    W.trainCycle = 'stand';
    const after = -7.2 + 3.6 * WALLS.central.px + 0.6;
    poster(W, 'tbpost2', after, 0.6, 2.4, obj('foundations', 'ORIGIN / MIND / BODY'));
    poster(W, 'knowledge', after + 1.9, 1.1, 1.4, obj('about', 'KNOWLEDGE IS A FORM OF INDEPENDENCE'));
    poster(W, 'begin', after + 4.6, 0.6, 2.4, obj('about', 'BEGIN A NEW ERA OF REALITY'));
    poster(W, 'culture', after + 6.4, 1.2, 1.1, obj('now', 'WHAT WE ARE DOING'));
    poster(W, 'tbposter', after + 8.6, 0.6, 2.4, obj('venues', 'NOW SHOWING'));
    poster(W, 'tattoo', after + 10.6, 0.6, 2.1, obj('symbols', 'THE SYMBOLS'));
    box(W, [XW, 0, 9.2], [XW + 0.5, 0.45, 11.8], mats.wood);
    return W;
  },
  manifesto: (E, m) => stationOf(E, 'manifesto', 'THE MANIFESTO', { people: [[10, 'cap', XW + 0.8, 3.4, 'stand', '#3b2e22'], [11, 'afro', -0.6, 9.6, 'read', '#2a2a2e']], walk: 4, seed: 12 }, m),
  academy: (E, m) => stationOf(E, 'academy', 'THE ACADEMY', { people: [[20, 'locs', XW + 0.9, 13.2, 'stand', '#2e3326'], [21, 'bag', -0.4, 4.2, 'read', '#2a2a2e']], walk: 4, seed: 13 }, m),
  'code-black': (E, m) => stationOf(E, 'code-black', 'CODE BLACK', { tile: '#2a2a26', people: [[30, 'hood', XW + 0.8, 8.6, 'stand', '#1e221c'], [31, 'cap', -0.3, 2.6, 'phone', '#22262a']], walk: 3, seed: 14 }, m),
  hall: (E, m) => stationOf(E, 'hall', 'THE HALL', { tile: '#33302c', people: [[40, 'long', XW + 1.0, 6.4, 'stand', '#2d2a33'], [41, 'wrap', -0.5, 11.2, 'stand', '#33262a']], walk: 3, seed: 15 }, m),
  workshop: (E, m) => stationOf(E, 'workshop', 'THE WORKSHOP', { tile: '#3b3024', people: [[50, 'cap', XW + 1.1, 9.0, 'stand', '#3a2a1a'], [51, 'locs', -0.4, 3.8, 'stand', '#2e2a20']], walk: 3, seed: 16 }, m),
  archive: (E, m) => stationOf(E, 'archive', 'THE ARCHIVE', { tile: '#3a3024', people: [[60, 'wrap', XW + 0.9, 4.6, 'read', '#3a2e24'], [61, 'long', -0.5, 10.6, 'read', '#2a2a2e']], walk: 2, seed: 17 }, m),
  renaissance: (E, m) => stationOf(E, 'renaissance', 'THE RENAISSANCE', { tile: '#3a3024', people: [[70, 'afro', -1.6, -4.6, 'play', '#2e2418'], [71, 'wrap', XW + 0.55, 14, 'stand', '#3a2420']], walk: 4, seed: 18, extra: W => renaissanceSet(E, W, m) }, m),
  frequency: (E, m) => stationOf(E, 'frequency', 'BLACK FREQUENCY', { tile: '#2e2924', people: [[80, 'locs', XW + 1.2, 5.6, 'stand', '#2e241c'], [81, 'cap', -0.3, 10.4, 'phone', '#22262a']], walk: 3, seed: 19 }, m),
  exchange: (E, m) => stationOf(E, 'exchange', 'THE EXCHANGE', { tile: '#3a2c26', people: [[90, 'coat', XW + 1.2, 4.0, 'phone', '#2a2422'], [91, 'bag', -0.4, 9.2, 'stand', '#2a2a2e']], walk: 5, seed: 20 }, m),
  guild: (E, m) => stationOf(E, 'guild', 'THE GUILD', { tile: '#3a3026', people: [[100, 'long', XW + 1.1, 7.0, 'stand', '#2f2a24'], [101, 'wrap', -0.3, 3.0, 'read', '#33262a']], walk: 3, seed: 21 }, m),
  network: (E, m) => stationOf(E, 'network', 'THE NETWORK', { tile: '#33302a', people: [[110, 'bag', XW + 1.0, 6.2, 'stand', '#2a2a2e'], [111, 'cap', -0.4, 11.4, 'phone', '#22262a']], walk: 4, seed: 22 }, m),
  depot: (E, m) => stationOf(E, 'depot', 'THE DEPOT', { tile: '#2f3030', people: [[120, 'cap', XW + 1.2, 5.4, 'stand', '#2a2c2c'], [121, 'afro', -0.2, 10.0, 'stand', '#2e2a26']], walk: 3, seed: 23 }, m),
  studio: (E, m) => stationOf(E, 'studio', 'THE STUDIO', { tile: '#2c2826', people: [[130, 'coat', -1.2, -2.6, 'stand', '#2a2228'], [131, 'long', -1.4, 14.2, 'stand', '#2a2a2e']], walk: 4, seed: 24, extra: W => studioSet(E, W, m) }, m),
  arcade: (E, m) => stationOf(E, 'arcade', 'ARCADE BLACK', { tile: '#2a2826', people: [[140, 'cap', XW + 1.2, 3.0, 'play', '#22262a'], [141, 'afro', -0.2, 9.4, 'stand', '#2e2a26']], walk: 3, seed: 25 }, m),
  district: (E, m) => stationOf(E, 'district', 'THE DISTRICT', { tile: '#33282a', people: [[150, 'afro', XW + 1.1, 6.6, 'stand', '#3a2226'], [151, 'wrap', -0.3, 11.4, 'stand', '#2e2230']], walk: 5, seed: 26 }, m),
  horizon: (E, m) => stationOf(E, 'horizon', 'HORIZON', { tile: '#2a2626', people: [[160, 'wrap', XW + 1.2, 6.8, 'stand', '#2a2020'], [161, 'long', -0.4, 2.8, 'stand', '#26262a']], walk: 1, seed: 27 }, m)
};

// ── the venues, inside ─────────────────────────────────────────────────────────
// A room, with the venue's composition across the back wall and furniture in front.
function roomOf(E, id, { w = 12, d = 14, wall = '#1a1416', floor = '#1c1814', floorProc = 'floor' } = {}, seqMod) {
  const meta = WALLS[id], H = w / meta.px;
  const W = room(E, id, { w, d, h: Math.max(4.4, H + 0.6), wall, floor, floorProc });
  hangWall(E, W, id, (u, v, ww, hh, dd, center) => {
    const xA = -w / 2 + u * w, xB = xA + ww * w, yT = H - v * H, yB = yT - hh * H, z = d - 0.3;
    if (center) return { x: (xA + xB) / 2, y: (yT + yB) / 2, z: z - 0.8 };
    return box(W, [xA, yB, z - 0.03 - (dd || 0)], [xB, yT, z], M('#000', { face: '-z' }));
  }, id, seqMod);
  light(W, 0, H * 0.8, d - 2.5, '#ffe2b8', 1.6, 3);
  return W;
}
// An exit door on the wall you came in through.
function exitDoor(E, W, to) {
  card(E, `exit-${W.id}`, 256, 96, { title: `EXIT › ${to}`, color: '#ffb000', bg: '#120d08', frame: false });
  box(W, [-0.7, 0, -1.0], [0.7, 2.3, -0.92], M('#1a120c'), { act: { type: 'leave' }, label: `BACK TO ${to}`, board: '+z' });
  box(W, [-0.6, 2.4, -0.98], [0.6, 2.75, -0.9], M('#ffffff', { tex: `exit-${W.id}`, face: '+z', emit: 1.2, hue: 0.6, glow: true }), { ghost: true });
  light(W, 0, 2.6, -0.4, '#ffb000', 0.6, 1.4);
}
const VENUE_BUILD = {
  lucid(E, m) {
    const W = roomOf(E, 'lucid', { w: 12, d: 16, wall: '#120c0e', floor: '#1a0c0e', floorProc: 'slats' }, m);
    W.ownLight = true;
    W.amb = [0.04, 0.035, 0.04]; W.haze = 0.16;
    // the screen, wide, playing the intro
    LIVE.intro(E, 'lucid', m); W.live.push('intro-lucid');
    box(W, [-4.6, 0.7, 15.0], [4.6, 0.8, 15.2], M('#0a0a0a'), { ghost: true });
    box(W, [-4.3, 0.85, 15.0], [4.3, 3.65, 15.08], M('#ffffff', { tex: 'intro-lucid', face: '-z', emit: 1.7, hue: 0.85, glow: true }), { act: { type: 'obj', id: 'sequence' }, label: 'THE SCREEN · WATCH', board: '-z' });
    light(W, 0, 2.2, 12.5, '#d6e6ff', 2.6, 7);
    // curtains either side of the screen, a valance over it
    for (const [x0, x1] of [[-6, -4.3], [4.3, 6]]) box(W, [x0, 0, 15.2], [x1, 4.4, 15.7], M('#6a0e16', { proc: 'slats' }));
    box(W, [-6, 3.75, 15.3], [6, 4.4, 15.7], M('#5a0c12', { proc: 'slats' }), { ghost: true });
    // the seats: five rows, an aisle down the middle, each seat a seat
    for (let r = 0; r < 5; r++) for (const side of [-1, 1]) for (let k = 0; k < 6; k++) {
      const x = side * (0.9 + k * 0.62), z = 5 + r * 1.5;
      box(W, [x - 0.27, 0, z], [x + 0.27, 0.46, z + 0.5], M('#8a1a26'), { act: { type: 'obj', id: 'sequence' }, label: 'TAKE A SEAT · WATCH' });
      box(W, [x - 0.27, 0.46, z - 0.05], [x + 0.27, 1.02, z + 0.06], M('#9a2030'), { ghost: true });
    }
    for (let r = 0; r < 5; r++) for (const x of [-0.55, 0.55]) box(W, [x - 0.03, 0.05, 5.6 + r * 1.5], [x + 0.03, 0.08, 5.9 + r * 1.5], M('#ffcf8a', { emit: 1.5, hue: 0.5 }), { ghost: true });
    // the projector beam, made of light in the dust
    box(W, [-0.4, 3.0, -1.0], [0.4, 3.4, -0.94], M('#e6efff', { emit: 2.2, hue: 0.4 }), { ghost: true });
    for (let k = 0; k < 7; k++) { const f = k / 6; light(W, 0, 3.2 - f * 1.0, -0.6 + f * 15, '#d6e6ff', 0.55, 0.9 + f * 0.8); }
    light(W, 0, 2, 13.5, '#d6e6ff', 2.0, 6);
    npc(W, 500, 'long', 0.0, 3.2, 'stand', '#2a2830');
    exitDoor(E, W, 'THE STUDIO');
    W.spawn = { x: 0, y: 1.62, z: 0.6, yaw: 0, pitch: 0.06 };
    W.bounds = { x0: -5.2, x1: 5.2, z0: -0.4, z1: 13.4 };
    return W;
  },
  wilted(E, m) {
    const W = roomOf(E, 'wilted', { w: 12, d: 12, wall: '#0c100c', floor: '#101410', floorProc: 'floor' }, m);
    W.ownLight = true;
    W.amb = [0.035, 0.045, 0.035]; W.haze = 0.1;
    ['a', 'b', 'c'].forEach((n, i) => { LIVE.static(E, `wtv-${n}`, ['#cfe8c8', '#a6ffb2', '#e8f0e0'][i]); W.live.push(`wtv-${n}`); });
    // televisions stacked along both walls, every one tuned slightly wrong
    for (const side of [-1, 1]) for (let k = 0; k < 7; k++) for (let row = 0; row < 3; row++) {
      if ((k * 3 + row) % 5 === 4) continue;
      const z = 1.6 + k * 1.15, y = row * 0.72, x = side * 5.4, w = 0.66 + (k + row) % 2 * 0.1;
      box(W, [Math.min(x, x - side * 0.6), y, z], [Math.max(x, x - side * 0.6), y + 0.66, z + w], M('#1a1c18'));
      box(W, [side < 0 ? x + 0.6 : x - 0.62, y + 0.1, z + 0.08], [side < 0 ? x + 0.62 : x - 0.6, y + 0.56, z + w - 0.08], M('#ffffff', { tex: `wtv-${'abc'[(k + row) % 3]}`, face: side < 0 ? '+x' : '-x', emit: 1.5, hue: 0.75, glow: true }), { ghost: true });
    }
    // the chair, and one set on a stand in front of it playing the tape
    LIVE.intro(E, 'wilted', m); W.live.push('intro-wilted');
    box(W, [-0.35, 0, 5.2], [0.35, 0.48, 5.8], M('#1c1c1c'), { act: { type: 'obj', id: 'sequence' }, label: 'THE CHAIR · SIT AND WATCH' });
    box(W, [-0.35, 0.48, 5.72], [0.35, 1.25, 5.82], M('#1c1c1c'), { ghost: true });
    box(W, [-0.15, 0, 7.6], [0.15, 0.7, 7.9], M('#202020'), { ghost: true });
    box(W, [-0.6, 0.7, 7.5], [0.6, 1.55, 8.2], M('#181a16'), { act: { type: 'obj', id: 'sequence' }, label: 'THE TAPE' });
    box(W, [-0.5, 0.8, 7.48], [0.5, 1.45, 7.5], M('#ffffff', { tex: 'intro-wilted', face: '-z', emit: 1.3, hue: 0.8, glow: true }), { act: { type: 'obj', id: 'sequence' }, label: 'THE TAPE', ghost: true });
    for (let k = 0; k < 6; k++) box(W, [-4 + k * 1.4, 0, 2 + (k * 1.7) % 7], [-4 + k * 1.4 + 1.2, 0.03, 2.05 + (k * 1.7) % 7], M('#0a0a0a'), { ghost: true });
    light(W, 0, 1.2, 7.2, '#a6ffb2', 1.6, 2.6); light(W, -4.6, 1.4, 5, '#cfe8c8', 1.0, 2.4); light(W, 4.6, 1.4, 5, '#cfe8c8', 1.0, 2.4);
    exitDoor(E, W, 'THE STUDIO');
    W.spawn = { x: 0, y: 1.62, z: 1.2, yaw: 0, pitch: 0.02 };
    W.bounds = { x0: -4.4, x1: 4.4, z0: -0.4, z1: 10 };
    return W;
  },
  audrey(E, m) {
    const W = roomOf(E, 'audrey', { w: 10, d: 12, wall: '#3a2416', floor: '#2a1a10', floorProc: 'slats' }, m);
    W.ownLight = true;
    W.amb = [0.05, 0.035, 0.025]; W.haze = 0.06;
    const spines = f => M('#7a6650', { proc: 'spines', face: f });
    // shelves to the ceiling on both walls, and two free-standing cases to walk between
    for (const sx of [-5, 4.55]) box(W, [sx, 0, 0.6], [sx + 0.45, 4.2, 10.8], spines(sx < 0 ? '+x' : '-x'), obj('shelves', 'THE SHELVES'));
    const labels = [['FICTION', 'POETRY'], ['ESSAYS', 'HISTORY']];
    [-2.3, 2.3].forEach((x, i) => {
      box(W, [x - 0.25, 0, 2.6], [x, 2.3, 7.6], spines('-x'), obj('shelves', 'THE SHELVES'));
      box(W, [x, 0, 2.6], [x + 0.25, 2.3, 7.6], spines('+x'), obj('shelves', 'THE SHELVES'));
      labels[i].forEach((t, k) => { card(E, `shelf-${t}`, 256, 64, { title: t, color: '#ffcf8a', bg: '#1a100a', frame: false }); box(W, [k ? x + 0.25 : x - 0.27, 2.3, 4.4], [k ? x + 0.27 : x - 0.25, 2.55, 5.8], M('#ffffff', { tex: `shelf-${t}`, face: k ? '+x' : '-x', emit: 0.9, hue: 0.6, glow: true }), { ghost: true }); });
    });
    // a rug, the reading table under the lamp, the one book, an armchair, a window seat
    box(W, [-1.6, 0, 7.6], [1.6, 0.012, 10.4], M('#5a1e14', { proc: 'checker' }), { ghost: true });
    box(W, [-0.9, 0, 8.4], [0.9, 0.78, 9.3], mats.wood, obj('question', 'THE BOOK ON THE TABLE'));
    box(W, [-0.24, 0.78, 8.7], [0.24, 0.84, 9.05], M('#f2e3c4', { emit: 0.9 }), obj('question', 'THE BOOK ON THE TABLE'));
    box(W, [0.5, 0.78, 8.6], [0.55, 1.4, 8.65], mats.brass, { ghost: true }); box(W, [0.3, 1.4, 8.4], [0.75, 1.62, 8.85], M('#ffb347', { emit: 1.6, hue: 0.5 }), { ghost: true });
    light(W, 0.5, 1.3, 8.7, '#ffb347', 2.8, 3.0);
    box(W, [1.7, 0, 8.6], [2.6, 0.5, 9.6], M('#5a2418')); box(W, [1.7, 0.5, 9.45], [2.6, 1.2, 9.65], M('#5a2418'), { ghost: true });
    box(W, [-1.1, 0, 11.05], [1.1, 0.5, 11.7], M('#4a2418'), obj('sequence', 'THE WINDOW'));
    // the counter by the door, where the bookseller stands
    box(W, [-4.4, 0, 1.4], [-2.9, 1.0, 2.2], mats.wood, { label: 'THE COUNTER' });
    box(W, [-4.2, 1.0, 1.6], [-3.9, 1.25, 1.95], M('#2a2a2a'), { ghost: true });
    npc(W, 510, 'wrap', -3.8, 2.8, 'read', '#3a2a20');
    // pendants
    for (const [x, z] of [[-3.4, 4], [3.4, 4], [-3.4, 9], [3.4, 9], [0, 4.6]]) { box(W, [x - 0.12, 3.3, z - 0.12], [x + 0.12, 3.5, z + 0.12], M('#ffcf8a', { emit: 1.6, hue: 0.4 }), { ghost: true }); light(W, x, 3.0, z, '#ffcf8a', 1.4, 2.6); }
    card(E, 'audrey-notice', 256, 320, { title: 'NOW SHOWING', lines: ['in the network:', '', 'LUCID · WILTED', 'CRYSTAL · AGENCY', 'PETALS & PERIL', 'STEAMWEAVER'], color: '#ffcf8a', bg: '#1a100a' });
    box(W, [3.6, 1.0, -0.98], [4.6, 2.25, -0.9], M('#ffffff', { tex: 'audrey-notice', face: '+z', emit: 0.8, hue: 0.5 }), { ...obj('venues', 'NOW SHOWING'), board: '+z' });
    exitDoor(E, W, 'THE RENAISSANCE');
    W.spawn = { x: 0, y: 1.62, z: 0.4, yaw: 0, pitch: 0.02 };
    W.bounds = { x0: -4.3, x1: 3.9, z0: -0.4, z1: 10.6 };
    return W;
  },
  crystal(E, m) {
    const W = roomOf(E, 'crystal', { w: 12, d: 12, wall: '#0c0e10' }, m);
    LIVE.seq(E, 'crystal', m); W.live.push('seq-crystal');
    box(W, [-0.5, 0, 5.6], [0.5, 1.0, 6.6], mats.steel, obj('sequence', 'THE CRYSTAL'));
    W.people.push({ id: 801, kind: 'holo', x: 0, y: 1.0, z: 6.1, h: 2.4, w: 3.2, mat: M('#ffffff', { tex: 'seq-crystal', emit: 1.4, hue: 0.8, glow: true }), spr: { w: 1, h: 1, a: new Uint8Array([255]) }, holo: true });
    light(W, 0, 2.2, 5.4, '#bff6ff', 2.4, 4.5);
    npc(W, 520, 'long', -2.6, 4, 'stand', '#22282c'); npc(W, 521, 'afro', 2.8, 7.4, 'stand', '#2a2a30');
    return W;
  },
  agency(E, m) {
    const W = roomOf(E, 'agency', { w: 12, d: 12, wall: '#0e0e0e', floor: '#e8e6df', floorProc: 'checker' }, m);
    box(W, [-2.2, 1.9, 6.9], [2.2, 1.95, 7.0], mats.steel);
    for (let i = 0; i < 8; i++) box(W, [-2.0 + i * 0.52, 0.9, 6.8], [-1.62 + i * 0.52, 1.9, 7.1], M(i % 2 ? '#1a1a1a' : '#262626'), obj('sequence', 'THE RAIL'));
    for (const [x, z, c] of [[-3.4, 4, '#ff2e88'], [3.4, 4, '#ffe11a'], [-3.6, 8.5, '#ffe11a'], [3.6, 8.5, '#ff2e88']]) W.people.push({ id: 530 + z, kind: 'coat', x, y: 0, z, h: 1.8, w: 0.62, mat: M(c, { hue: 0.4 }), spr: sprite('coat', 0, 'stand') });
    light(W, 0, 3.5, 8, '#ff6aa8', 1.8, 5); light(W, 0, 3.5, 3, '#fff0d0', 1.4, 5);
    npc(W, 540, 'cap', 1.6, 3.2, 'stand', '#1c1c1c');
    return W;
  },
  petals(E, m) {
    const W = roomOf(E, 'petals', { w: 12, d: 16, wall: '#2a1216' }, m);
    LIVE.life(E, 'stall-life', '#ff9aa6'); W.live.push('stall-life');
    for (let i = 0; i < 3; i++) for (const side of [-1, 1]) {
      const z = 3 + i * 3.4, x0 = side < 0 ? -6 : 4.4;
      box(W, [x0, 0, z], [x0 + 1.6, 2.2, z + 2.4], M('#3a1a20'), obj('sequence', 'A STALL'));
      box(W, [side < 0 ? x0 + 1.6 : x0 - 0.02, 1.0, z + 0.3], [side < 0 ? x0 + 1.62 : x0, 1.9, z + 2.1], M('#ffffff', { tex: 'stall-life', face: side < 0 ? '+x' : '-x', emit: 1, hue: 0.5, glow: true }), obj('sequence', 'A STALL'));
      box(W, [x0, 2.2, z], [x0 + 1.6, 2.35, z + 2.4], M('#ff7a8a', { emit: 0.8, hue: 0.6 }));
    }
    for (let i = 0; i < 5; i++) { const z = 2 + i * 2.6; box(W, [-0.12, 3.6, z], [0.12, 3.95, z + 0.24], M('#ffb000', { emit: 1.8, hue: 0.7 })); light(W, 0, 3.4, z, '#ffb000', 1.4, 3); }
    npc(W, 550, 'wrap', 0.6, 3.6, 'stand', '#3a2024');
    walkers(W, 5, 31, [-2.5, 2.5], [1, 12]);
    return W;
  },
  steamweaver(E, m) {
    const W = roomOf(E, 'steamweaver', { w: 12, d: 12, wall: '#2a1c0c' }, m);
    LIVE.gears(E, 'gears'); W.live.push('gears');
    for (const sx of [-6, 5.98]) box(W, [sx, 0.6, 3], [sx + 0.02, 3.4, 8], M('#ffffff', { tex: 'gears', face: sx < 0 ? '+x' : '-x', emit: 1, hue: 0.5, glow: true }), obj('sequence', 'THE GEARS'));
    for (const y of [0.6, 4.0]) box(W, [-6, y, 1], [6, y + 0.14, 1.14], mats.brass);
    light(W, 0, 3, 8, '#e0a84a', 2.0, 5);
    npc(W, 560, 'cap', -1.4, 4, 'stand', '#3a2a14');
    return W;
  }
};

export const TEXTURES = [...Object.keys(ASPECT), ...Object.keys(WALLS).map(id => `wall-${id}`)];
export async function build(E, id, seqMod, how = {}) {
  const W = id === 'car' ? car(E, how) : BUILD[id] ? BUILD[id](E, seqMod) : VENUE_BUILD[id] ? VENUE_BUILD[id](E, seqMod) : null;
  if (!W) throw new Error(`no place ${id}`);
  if (VENUE_BUILD[id] && !W.ownLight) { for (const L of W.lights) { L.i *= 2.0; L.r *= 1.4; } W.amb = W.amb.map(v => Math.max(v * 2.2, 0.07)); }
  W.haze ??= VENUE_BUILD[id] ? 0.05 : 0.07;
  if (how.arrive === 'train' && W.arrived) { W.arrived(); const d = W.doorAt(W.spawn.z); W.spawnFinal = W.spawn; W.spawn = { x: XE - 0.45, y: 1.62, z: d.z, yaw: -Math.PI / 2, pitch: 0 }; }
  // lights that flicker (neon, sparks, the on-air lamp)
  const base = W.update;
  W.update = (t, E2) => { base?.(t, E2); for (const L of W.lights) if (L.flick) { L.i0 ??= L.i; L.i = L.i0 * (Math.sin(t * 13 + L.z) + Math.sin(t * 7.1 + L.x) > 1.6 ? 0.2 : 1); } };
  return W;
}
