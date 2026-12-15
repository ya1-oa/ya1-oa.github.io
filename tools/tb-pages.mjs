// TRIPLE BLACK page generator. Called from tools/build.mjs; returns [path, html] pairs for
// everything under /3blak/. Every page is complete as HTML: the map, the archive, the
// transmissions (as ciphertext) and the essays read without JavaScript.

import { TB, LINES, STATIONS, ARCHIVE, TRANSMISSIONS, SUBLEVEL_KEY, POSTERS, TREATMENTS, RESOURCES, CONTACT } from '../data/tripleblack.mjs';
import { asciiInsignia, VIEW, CORE, FRAME } from '../js/tb/insignia.mjs';
import { encode } from '../js/tb/cipher.mjs';
import { renderSubway } from '../js/tb/subway.mjs';

const ORIGIN = 'https://ya1-oa.github.io';
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const prose = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const S = Object.fromEntries(STATIONS.map(s => [s.id, s]));
const A = Object.fromEntries(ARCHIVE.map(a => [a.slug, a]));
const href = id => id === 'central' ? '/3blak/' : `/3blak/${id}.html`;
const lineOf = id => LINES.find(l => l.stops.includes(id) && l.stops[0] !== id) ?? LINES[0];
const ride = (id, text = S[id].name, cls = '') => `<a href="${href(id)}" data-ride="${esc(S[id].name)}"${cls ? ` class="${cls}"` : ''}>${text}</a>`;
const refHref = slug => A[slug] ? `/3blak/archive.html#${slug}` : href(slug);
const refName = slug => A[slug]?.title ?? S[slug]?.name ?? slug;
const ext = u => /^https?:/.test(u);

export const SUBLEVEL_PATH = `3blak/x/${SUBLEVEL_KEY}.html`;

// The insignia as an inline SVG, for headers and fallbacks.
export function insigniaSvg(cls = '', label = 'TRIPLE BLACK insignia') {
  return `<svg class="${cls}" viewBox="0 0 ${VIEW.w} ${VIEW.h}" role="img" aria-label="${esc(label)}"><path fill-rule="evenodd" d="${CORE}"/><path fill-rule="evenodd" d="${FRAME}"/></svg>`;
}

// ── the network map ─────────────────────────────────────────────────────────
// Hand-placed stations on a 1000 × 560 schematic; lines run horizontally and bend at 45°.
const POS = {
  central: [90, 290], academy: [320, 80], 'code-black': [560, 80], workshop: [840, 190],
  depot: [320, 200], arcade: [560, 200], manifesto: [320, 320], archive: [560, 320], renaissance: [840, 320],
  exchange: [320, 430], horizon: [560, 520], network: [840, 470]
};
// Lines leave an interchange on the diagonal and arrive at the next stop level, so they fan
// out from Central instead of running on top of each other.
function elbow([x1, y1], [x2, y2]) {
  const dy = y2 - y1, dx = x2 - x1, diag = Math.min(Math.abs(dx), Math.abs(dy));
  return `L${x1 + Math.sign(dx) * diag} ${y1 + Math.sign(dy) * diag}L${x2} ${y2}`;
}
// Where each label sits relative to its station: a = above, b = below, r = right.
const LABEL = { central: 'b', academy: 'a', 'code-black': 'a', workshop: 'r', depot: 'a', arcade: 'a', manifesto: 'b', archive: 'b', renaissance: 'b', exchange: 'b', horizon: 'b', network: 'r' };
function mapSvg({ portrait = false, current = null } = {}) {
  const p = id => portrait ? [POS[id][1] * 0.95 + 20, POS[id][0] * 1.15 + 10] : POS[id];
  const [W, H] = portrait ? [560, 1080] : [1120, 600];
  const lines = LINES.map(l => {
    const pts = l.stops.map(p);
    const d = `M${pts[0][0]} ${pts[0][1]}` + pts.slice(1).map((pt, i) => portrait ? elbowV(pts[i], pt) : elbow(pts[i], pt)).join('');
    return `<path class="m-line${l.uncharted ? ' m-uncharted' : ''}" d="${d}" style="--c:${l.color}"/>`;
  }).join('');
  const nodes = STATIONS.map(s => {
    const [x, y] = p(s.id), inter = LINES.filter(l => l.stops.includes(s.id)).length > 1;
    const pl = portrait ? 'r' : LABEL[s.id];
    const [lx, ly, anchor] = pl === 'r' ? [x + 22, y + 8, 'start'] : pl === 'b' ? [x, y + 42, 'middle'] : [x, y - 24, 'middle'];
    return `<a href="${href(s.id)}" data-ride="${esc(s.name)}" class="m-node${s.id === current ? ' here' : ''}${inter ? ' inter' : ''}" aria-label="${esc(s.name)}${s.id === current ? ' (you are here)' : ''}">
      <circle cx="${x}" cy="${y}" r="${inter ? 13 : 9}"/>${inter ? `<circle class="m-in" cx="${x}" cy="${y}" r="5"/>` : ''}
      <text x="${lx}" y="${ly}" text-anchor="${anchor}">${esc(s.name)}</text></a>`;
  }).join('');
  return `<svg class="tb-map ${portrait ? 'is-portrait' : 'is-land'}" viewBox="0 0 ${W} ${H}" role="group" aria-label="TRIPLE BLACK transit map">${lines}${nodes}</svg>`;
}
function elbowV(a, b) { return elbow(a, b); }
function mapBlock(current) {
  const legend = LINES.map(l => `<li style="--c:${l.color}"><span class="lg-n">L${l.n}</span> ${esc(l.name)}<span class="lg-stops">${l.stops.map(id => ride(id, esc(S[id].name))).join('<span aria-hidden="true"> ─ </span>')}</span></li>`).join('');
  return `<section class="tb-block tb-mapblock" id="map" aria-labelledby="map-h">
  <h2 id="map-h" class="tb-h">THE NETWORK · SYSTEM 01</h2>
  <div class="tb-mapframe">${mapSvg({ current })}</div>
  <ul class="tb-legend">${legend}</ul>
  <div class="tb-strips">${LINES.map(l => `<ol class="strip${l.uncharted ? ' uncharted' : ''}" style="--c:${l.color}" aria-label="Line ${l.n}: ${esc(l.name)}"><li class="strip-h"><span>L${l.n}</span>${esc(l.name)}</li>${l.stops.map(id => `<li class="${id === current ? 'here' : ''}">${ride(id, esc(S[id].name))}${id === current ? '<em>you are here</em>' : ''}</li>`).join('')}</ol>`).join('')}</div>
</section>`;
}

// ── the knowledge graph (archive) ───────────────────────────────────────────
function graphSvg() {
  const W = 900, H = 900, cx = W / 2, cy = H / 2, R = 330;
  const order = [...ARCHIVE].sort((a, b) => a.tag.localeCompare(b.tag));
  const pos = Object.fromEntries(order.map((a, i) => { const t = (i / order.length) * Math.PI * 2 - Math.PI / 2; return [a.slug, [cx + Math.cos(t) * R, cy + Math.sin(t) * R, t]]; }));
  const col = { ORIGIN: '#ffb000', MIND: '#3dff9a', BODY: '#ff6a4d' };
  const edges = [];
  for (const a of order) for (const r of a.refs) if (pos[r] && a.slug < r) {
    const [x1, y1] = pos[a.slug], [x2, y2] = pos[r];
    edges.push(`<path d="M${x1.toFixed(0)} ${y1.toFixed(0)}Q${cx} ${cy} ${x2.toFixed(0)} ${y2.toFixed(0)}" style="--c:${col[a.tag]}"/>`);
  }
  const nodes = order.map(a => {
    const [x, y, t] = pos[a.slug], right = Math.cos(t) >= 0;
    const lx = x + Math.cos(t) * 18, ly = y + Math.sin(t) * 18 + 5;
    return `<a href="#${a.slug}" class="g-node" style="--c:${col[a.tag]}"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="7"/><text x="${lx.toFixed(0)}" y="${ly.toFixed(0)}" text-anchor="${right ? 'start' : 'end'}">${esc(a.title.replace(/^The /, ''))}</text></a>`;
  }).join('');
  return `<section class="tb-block tb-graph" aria-labelledby="graph-h"><h2 id="graph-h" class="tb-h">KNOWLEDGE GRAPH · ${ARCHIVE.length} ENTRIES</h2>
  <svg viewBox="-160 -40 ${W + 320} ${H + 80}" role="group" aria-label="Archive entries and the links between them"><g class="g-edges">${edges.join('')}</g>${nodes}<g class="g-key"><text x="${cx}" y="${cy - 14}" text-anchor="middle" fill="#ffb000">I ORIGIN</text><text x="${cx}" y="${cy + 10}" text-anchor="middle" fill="#3dff9a">II MIND</text><text x="${cx}" y="${cy + 34}" text-anchor="middle" fill="#ff6a4d">III BODY</text></g></svg></section>`;
}

// ── blocks ──────────────────────────────────────────────────────────────────
const foundations = () => `<section class="tb-block tb-found" aria-label="The three foundations"><ol>${TB.foundations.map(f => `<li class="f-${f.n.length}"><span class="f-n">${f.n}</span><h3>${f.name}</h3><p class="f-line">${esc(f.line)}</p><p class="f-words">${f.words.map(esc).join(' · ')}</p></li>`).join('')}</ol></section>`;
function resources(b) {
  return `<section class="tb-block"><h2 class="tb-h">${esc(b.h)}</h2><ul class="tb-res">${b.keys.map(k => { const r = RESOURCES[k]; return `<li><a href="${esc(r.u)}" rel="noopener">${esc(r.t)}<span aria-hidden="true"> ↗</span></a><span>${esc(r.d)}</span></li>`; }).join('')}</ul></section>`;
}
function refs(slugs) {
  const list = slugs === 'all' ? ARCHIVE : slugs.map(s => A[s]).filter(Boolean);
  const full = slugs === 'all';
  return `<section class="tb-block"><h2 class="tb-h">${full ? 'ENTRIES' : 'FROM THE ARCHIVE'}</h2><div class="tb-cards">${list.map(a => `<article class="tb-card"${full ? ` id="${a.slug}"` : ''}><p class="c-meta"><span class="c-tag t-${a.tag.toLowerCase()}">${a.tag}</span> ${esc(a.era)}</p><h3>${full ? esc(a.title) : `<a href="/3blak/archive.html#${a.slug}" data-ride="THE ARCHIVE">${esc(a.title)}</a>`}</h3><p>${prose(a.body)}</p>${full ? `<p class="c-see">see → ${a.refs.map(r => A[r] ? `<a href="#${r}">${esc(refName(r))}</a>` : ride(r, esc(refName(r)))).join(' · ')}</p>` : ''}</article>`).join('')}</div></section>`;
}
function block(b, st) {
  switch (b.kind) {
    case 'text': return `<section class="tb-block tb-text">${b.h ? `<h2 class="tb-h">${esc(b.h)}</h2>` : ''}${b.p.map(x => `<p>${prose(x)}</p>`).join('')}${b.link ? `<p><a class="tb-btn" href="${esc(b.link[1])}">${esc(b.link[0])} →</a></p>` : ''}${b.refs ? `<p class="c-see">see → ${b.refs.map(r => `<a href="${refHref(r)}">${esc(refName(r))}</a>`).join(' · ')}</p>` : ''}</section>`;
    case 'theses': return `<section class="tb-block tb-theses"><ol>${b.items.map(([h, p], i) => `<li><span class="th-n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(h)}</h3><p>${prose(p)}</p></li>`).join('')}</ol></section>`;
    case 'foundations': return foundations();
    case 'resources': return resources(b);
    case 'refs': return refs(b.slugs);
    case 'exhibits': return `<section class="tb-block"><h2 class="tb-h">${esc(b.h)}</h2><div class="tb-exhibits">${b.items.map(([h, p, u], i) => `<article><span class="ex-n">${String(i + 1).padStart(2, '0')}</span><h3>${u ? `<a href="${esc(u)}">${esc(h)}</a>` : esc(h)}</h3><p>${prose(p)}</p></article>`).join('')}</div></section>`;
    case 'code': return `<section class="tb-block tb-code"><h2 class="tb-h">${esc(b.h)}</h2><div class="code-scroll" role="region" tabindex="0" aria-label="${esc(b.h)}"><pre><code>${esc(b.src)}</code></pre></div><p class="code-note">${prose(b.note)}</p></section>`;
    case 'ladder': return `<section class="tb-block tb-ladder" aria-label="The method"><ol>${b.steps.map(([h, p], i) => `<li style="--i:${i}"><span>${String(i + 1).padStart(2, '0')}</span><h3>${h}</h3><p>${esc(p)}</p></li>`).join('')}</ol></section>`;
    case 'vm': return `<section class="tb-block tb-vm" id="tb-vm" aria-label="A stack machine"><div class="vm-grid"><pre class="vm-src" aria-label="Program">PUSH 6\nPUSH 7\nMUL\nPUSH 3\nSUB\nDUP\nPRINT\nHALT</pre><pre class="vm-state" aria-live="polite">pc 0 · stack [] · output —</pre></div><p class="tb-actions"><button type="button" data-step>step</button><button type="button" data-run>run</button><button type="button" data-reset>reset</button></p><p class="code-note">6 × 7 − 3 = 39. Eight instructions, one stack, one counter. That is a computer.</p></section>`;
    case 'insignia': return `<section class="tb-block" id="insignia"><h2 class="tb-h">THE INSIGNIA · 14 TREATMENTS</h2><p class="tb-sub">One mark, traced from the reference and rebuilt as vectors. Every treatment below is drawn live from the same paths. <button type="button" id="tb-tilt" class="tb-chip">tilt: off</button></p><p class="swipe-hint" aria-hidden="true">SWIPE →</p><div class="tb-treat">${TREATMENTS.map(([id, name], i) => `<figure><canvas data-treatment="${id}" data-color="${['green', 'amber', 'red', 'cyan'][i % 4]}" role="img" aria-label="Insignia, ${esc(name)}"></canvas><figcaption><span>${String(i + 1).padStart(2, '0')} ${esc(name)}</span><span class="dl"><button type="button" data-download="treatment:${id}:phone">phone</button><button type="button" data-download="treatment:${id}:desk">desktop</button></span></figcaption></figure>`).join('')}</div><p class="tb-sub"><a href="/3blak/insignia.svg" download>Download the vector (SVG)</a></p></section>`;
    case 'posters': return `<section class="tb-block" id="posters"><h2 class="tb-h">THE POSTER SYSTEM · 12 COMPOSITIONS</h2><p class="tb-sub">Each poster has its own layout for a wide screen and for a phone. You see the one that fits; download either.</p><p class="swipe-hint" aria-hidden="true">SWIPE →</p><div class="tb-posters">${POSTERS.map(p => `<figure><canvas data-poster="${p.n}" role="img" aria-label="Poster ${p.n}: ${esc(p.title)}"></canvas><figcaption><span>${p.n} ${esc(p.title)}<em>${esc(p.sub)}</em></span><span class="dl"><button type="button" data-download="poster:${p.n}:phone">phone</button><button type="button" data-download="poster:${p.n}:desk">desktop</button></span></figcaption></figure>`).join('')}</div></section>`;
    case 'wallpapers': return `<section class="tb-block"><h2 class="tb-h">WALLPAPERS</h2><p class="tb-sub">Lock screen at 1290 × 2796, desktop at 2560 × 1440. Every poster and treatment above downloads at both sizes; these are the two made for it.</p><p class="tb-actions"><button type="button" data-download="treatment:lockscreen:phone">lock screen · phone</button><button type="button" data-download="treatment:signal:desk">signal · desktop</button><button type="button" data-download="poster:10:phone">black on black · phone</button></p></section>`;
    case 'compose': return `<section class="tb-block tb-compose" data-compose><h2 class="tb-h">GENERATOR</h2><p class="tb-sub">A new composition from the identity rules for every seed: ground, foundation colour, a treatment, shards, traces, the three bars and a statement. Composition <span class="seed">0000</span>.</p><canvas role="img" aria-label="Generated composition"></canvas><p class="tb-actions"><button type="button" data-next>generate</button><button type="button" data-share>share</button><button type="button" data-download="compose:1:phone" data-size="phone">phone</button><button type="button" data-download="compose:1:desk" data-size="desk">desktop</button></p></section>`;
    case 'circuit': return `<section class="tb-block"><h2 class="tb-h">INTERACTIVE CIRCUIT</h2><p class="tb-sub">Tap anywhere on the board. A pulse runs the trace into the profile.</p><canvas class="tb-circuit" data-circuit role="img" aria-label="Interactive circuit insignia"></canvas></section>`;
    case 'graph': return graphSvg();
    case 'paths': return `<section class="tb-block"><h2 class="tb-h">PATHS IN</h2><div class="tb-paths">${b.items.map(([who, what, subj]) => `<article><h3>${esc(who)}</h3><p>${esc(what)}</p><a class="tb-btn" href="mailto:${CONTACT}?subject=${encodeURIComponent(`TRIPLE BLACK · ${subj}`)}">send it →</a></article>`).join('')}</div><p class="tb-sub">Contributions go to one inbox and are read by a person. Nothing is published without the contributor’s permission and credit.</p></section>`;
    case 'pass': return `<section class="tb-block tb-passblock"><h2 class="tb-h">YOUR TRANSIT PASS</h2><div class="tb-pass" id="tb-pass"><p class="pass-head">TRIPLE BLACK /// UNDERGROUND TRANSIT PASS</p><p class="pass-title">THE NEWCOMER</p><pre class="pass-rows">STATIONS     ░░░░░░░░░░░░ 0/12</pre><p class="pass-f"><span>I ORIGIN</span><span>II MIND</span><span>III BODY</span></p></div><p class="tb-sub">The pass records stations visited, transmissions decoded and artifacts carried out. It lives only in this browser. <button type="button" id="tb-pass-reset" class="tb-chip">reset pass</button></p></section>`;
  }
  return '';
}

function transmission(t) {
  const cipher = encode(t.scheme, t.text);
  return `<section class="tb-block tb-tx" data-tx="${t.n}" data-cipher="${esc(cipher)}" aria-label="Intercepted transmission ${t.n}">
  <p class="tx-head"><span>INTERCEPTED TRANSMISSION ${t.n}</span><span>ENCODING: ${t.scheme.toUpperCase()}</span></p>
  <p class="tx-cipher">${esc(cipher)}</p>
  <p class="tx-plain" hidden></p>
  <p class="tb-actions"><button type="button">tap to decode</button><span class="tx-keys">KEYS <span data-keys>······</span></span></p>
  <p class="tx-sub" data-sublevel hidden>Six keys. One word. The terminal knows what to do with it: <code>unlock ______</code></p>
</section>`;
}

// The doors: the next and previous stops on every line through this station.
function doors(st) {
  const out = [];
  for (const l of LINES) {
    const i = l.stops.indexOf(st.id); if (i < 0) continue;
    const prev = l.stops[i - 1], next = l.stops[i + 1];
    if (prev) out.push(`<li style="--c:${l.color}"><span>L${l.n} ←</span>${ride(prev)}</li>`);
    if (next) out.push(`<li style="--c:${l.color}"><span>L${l.n} →</span>${ride(next)}</li>`);
  }
  return `<nav class="tb-doors" aria-label="Next stations"><h2 class="tb-h">THE DOORS ARE CLOSING</h2><ul>${out.join('')}</ul></nav>`;
}

function board(st) {
  // Departures: for every line, the next stop from here (or from Central).
  const rows = LINES.map(l => { const i = l.stops.indexOf(st.id); const nx = l.stops[i >= 0 ? i + 1 : 1] ?? l.stops[1]; return { l, nx, min: (l.stops.indexOf(nx) + +l.n * 2) % 13 + 1 }; });
  return `<ol class="tb-board" id="tb-board" aria-label="Departures">${rows.map(({ l, nx, min }) => `<li style="--c:${l.color}"><span class="b-l">L${l.n}</span><span class="b-s">${esc(S[nx].name)}</span><span class="b-m">${min} min</span></li>`).join('')}</ol>`;
}

const FONTS = ['vt323-latin-400-normal', 'geist-mono-latin-wght-normal'];
function page({ path, title, description, st, body, extraClass = '' }) {
  const line = st ? lineOf(st.id) : LINES[0];
  return `<!doctype html>
<html lang="en" data-mode="neon">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#050505">
<link rel="canonical" href="${ORIGIN}/${path.replace(/index\.html$/, '')}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${ORIGIN}/3blak/og.png">
<link rel="icon" href="/3blak/insignia.svg" type="image/svg+xml">
${FONTS.map(f => `<link rel="preload" href="/assets/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="/assets/tb.css">
</head>
<body class="tb${extraClass ? ` ${extraClass}` : ''}"${st ? ` data-station="${st.id}"` : ''} style="--line:${line.color}">
<a class="skip" href="#main">Skip to content</a>
<div class="tb-scan" aria-hidden="true"></div>
<header class="tb-bar">
  <a class="tb-brand" href="/3blak/" data-ride="CENTRAL">${insigniaSvg('tb-brand-mark', 'TRIPLE BLACK')}<span>TRIPLE BLACK <b>///</b></span></a>
  <nav class="tb-nav" aria-label="Underground"><a href="#map">map</a><a href="/3blak/depot.html" data-ride="THE DEPOT">depot</a><a href="/index.html" class="tb-surface">surface ↑</a></nav>
  <div class="tb-controls" role="group" aria-label="Display"><button type="button" data-mode-btn="neon" aria-pressed="true">neon</button><button type="button" data-mode-btn="print" aria-pressed="false">print</button><button type="button" data-mode-btn="amber" aria-pressed="false">amber</button><button type="button" id="tb-sound" aria-pressed="false">sound: off</button></div>
</header>
<main id="main">
${body}
</main>
<footer class="tb-foot">
  <p class="tb-foot-axiom">${TB.axiom.map(esc).join(' ')}</p>
  <nav aria-label="Station directory"><ul>${STATIONS.map(s => `<li>${ride(s.id)}</li>`).join('')}</ul></nav>
  <p class="tb-foot-meta"><span>TRIPLE BLACK /// 3BLAK · SYSTEM 01</span><a href="/index.html">← back to the surface: Meridian</a></p>
</footer>
<section class="tb-term" id="tb-term" aria-label="Underground terminal">
  <button type="button" class="t-toggle" aria-controls="tb-term-body">terminal <kbd>\`</kbd></button>
  <div class="t-body" id="tb-term-body"><div class="t-log" role="log" aria-live="polite"><div class="dim">3BLAK UNDERGROUND TERMINAL · type help</div></div>
  <form autocomplete="off"><label for="tb-cmd" class="t-ps">3blak:${st ? st.id : 'x'}$</label><input id="tb-cmd" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"></form></div>
</section>
<script type="module" src="/js/tb/world.mjs"></script>
</body>
</html>
`;
}

function stationSign(st) {
  const ls = LINES.filter(l => l.stops.includes(st.id));
  return `<header class="tb-sign">
  <p class="s-lines">${ls.map(l => `<span class="s-badge" style="--c:${l.color}">L${l.n}</span>`).join('')}<span class="s-found">${esc(st.foundation)}</span></p>
  <h1>${esc(st.name)}</h1>
  <p class="s-motto">${esc(st.motto)}</p>
</header>`;
}

function stationPage(st) {
  const tx = TRANSMISSIONS.filter(t => t.at === st.id);
  const body = `${stationSign(st)}
<p class="tb-lede">${prose(st.lede)}</p>
${st.blocks.map(b => block(b, st)).join('\n')}
${tx.map(transmission).join('\n')}
${doors(st)}
${mapBlock(st.id)}`;
  return page({ path: `3blak/${st.id}.html`, title: `${st.name} · TRIPLE BLACK`, description: `${st.motto} ${st.lede}`.slice(0, 300), st, body });
}

function centralPage() {
  const st = S.central;
  const tx = TRANSMISSIONS.filter(t => t.at === 'central');
  const frame = renderSubway(120, 34, 6);
  const body = `<section class="tb-hero" aria-labelledby="tb-h">
  <div class="tb-hero-tunnel" aria-hidden="true"><pre class="r-dim">${esc(frame.dim)}</pre><pre class="r-lit">${esc(frame.lit)}</pre><pre class="r-neon">${esc(frame.neon)}</pre></div>
  <p class="tb-kicker">TBT // TRAIN 001 · IN SERVICE · NOW ARRIVING AT CENTRAL</p>
  <div class="tb-hero-grid">
    <div class="tb-hero-mark" role="img" aria-label="The TRIPLE BLACK insignia drawn in characters: an upward-facing profile with circuitry at the ear"><pre class="mk-frame" aria-hidden="true">${esc(asciiInsignia('l', { layer: 'frame' }))}</pre><pre class="mk-core" aria-hidden="true">${esc(asciiInsignia('l', { layer: 'core' }))}</pre></div>
    <div class="tb-hero-copy">
      <h1 id="tb-h"><span>TRIPLE</span><span>BLACK.</span></h1>
      <p class="tb-hero-sub">TRIPLE BLACKNESS.</p>
      <p class="tb-hero-axiom">${TB.axiom.map(a => `<span>${esc(a)}</span>`).join('')}</p>
      <p class="tb-lede">${prose(st.lede)}</p>
      <p class="tb-actions"><a class="tb-btn hot" href="/3blak/manifesto.html" data-ride="THE MANIFESTO">read the manifesto</a><a class="tb-btn" href="#map">see the network</a><a class="tb-btn" href="/3blak/depot.html" data-ride="THE DEPOT">take an artifact</a></p>
    </div>
  </div>
  ${board(st)}
</section>
${foundations()}
<section class="tb-block tb-stations" aria-labelledby="st-h"><h2 id="st-h" class="tb-h">STATIONS</h2><div class="tb-stgrid">${STATIONS.filter(s => s.id !== 'central').map(s => { const l = lineOf(s.id); return `<a href="${href(s.id)}" data-ride="${esc(s.name)}" style="--c:${l.color}"><span class="sg-l">L${l.n} · ${esc(s.foundation)}</span><strong>${esc(s.name)}</strong><span>${esc(s.motto)}</span></a>`; }).join('')}</div></section>
${tx.map(transmission).join('\n')}
${mapBlock('central')}`;
  return page({ path: '3blak/index.html', title: 'TRIPLE BLACK · Begin a new era of reality', description: 'An underground network beneath Meridian: a Black technological renaissance of engineers, hackers, mathematicians, artists and builders. Origin, mind, body.', st, body, extraClass: 'is-central' });
}

function sublevelPage() {
  const body = `<header class="tb-sign"><p class="s-lines"><span class="s-badge" style="--c:#ffb000">L00</span><span class="s-found">I II III</span></p><h1>THE SUBLEVEL</h1><p class="s-motto">Transmission 000.</p></header>
<section class="tb-block tb-text tb-sub0">
<p>You decoded six messages and spelled a word. The word was <code>engine</code>, because that is what this is: not a brand, not a costume, an engine. Something that converts what we know into what we make.</p>
<p>Here is the part that is not on the surface. Every product, every system, every line of code under Meridian was built by someone who was told, in a hundred small ways, that the machine belonged to other people. The machine belongs to whoever reads it. The network belongs to whoever builds it. The future belongs to whoever ships it.</p>
<p>So read. Build. Ship. Teach what you learn. Leave the door open behind you, the way someone left it open for you.</p>
<p class="tb-hero-axiom"><span>WE INHERIT HISTORY.</span><span>WE ENGINEER WHAT COMES NEXT.</span></p>
</section>
<section class="tb-block"><h2 class="tb-h">THE DECODER’S MARK</h2><p class="tb-sub">Only visible down here: the signal treatment in amber, for the people who found the way in.</p><div class="tb-treat one"><figure><canvas data-treatment="signal" data-color="amber" role="img" aria-label="Insignia, animated signal in amber"></canvas><figcaption><span>THE DECODER’S MARK</span><span class="dl"><button type="button" data-download="treatment:signal:phone">phone</button><button type="button" data-download="treatment:signal:desk">desktop</button></span></figcaption></figure></div></section>
${mapBlock(null)}`;
  return page({ path: SUBLEVEL_PATH, title: 'THE SUBLEVEL · TRIPLE BLACK', description: 'Transmission 000.', st: null, body, extraClass: 'is-sub' });
}

export function tbPages() {
  const out = new Map();
  out.set('3blak/index.html', centralPage());
  for (const st of STATIONS) if (st.id !== 'central') out.set(`3blak/${st.id}.html`, stationPage(st));
  out.set(SUBLEVEL_PATH, sublevelPage());
  out.set('3blak/insignia.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW.w} ${VIEW.h}"><style>path{fill:#050505}@media (prefers-color-scheme:dark){path{fill:#3dff9a}}</style><path fill-rule="evenodd" d="${CORE}"/><path fill-rule="evenodd" d="${FRAME}"/></svg>\n`);
  return out;
}
export const TB_SITEMAP = ['3blak/', ...STATIONS.filter(s => s.id !== 'central').map(s => `3blak/${s.id}.html`)];
