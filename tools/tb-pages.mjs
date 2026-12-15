// TRIPLE BLACK page generator. Called from tools/build.mjs; returns [path, html] pairs for
// everything under /3blak/. Every page opens on its scene (a full-screen ASCII platform you
// can walk along) and continues as readable HTML that works without JavaScript.

import { TB, LINES, STATIONS, VENUES, SIGNAL, CALLS, ANNOUNCEMENTS, ARCHIVE, TRANSMISSIONS, SUBLEVEL_KEY, POSTERS, TREATMENTS, RESOURCES, CONTACT } from '../data/tripleblack.mjs';
import { VIEW, CORE, FRAME } from '../js/tb/insignia.mjs';
import { encode } from '../js/tb/cipher.mjs';

const ORIGIN = 'https://ya1-oa.github.io';
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const prose = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const S = Object.fromEntries(STATIONS.map(s => [s.id, s]));
const V = Object.fromEntries(VENUES.map(v => [v.id, v]));
const A = Object.fromEntries(ARCHIVE.map(a => [a.slug, a]));
const href = id => id === 'central' ? '/3blak/' : V[id] ? `/3blak/${id}.html` : `/3blak/${id}.html`;
const linesOf = id => LINES.filter(l => l.stops.includes(id));
const lineOf = id => LINES.find(l => l.stops.includes(id) && l.stops[0] !== id) ?? LINES[0];
const colorOf = id => V[id] ? V[id].color : lineOf(id).color;
const ride = (id, text = S[id].name, cls = '') => `<a href="${href(id)}" data-ride="${esc(S[id].name)}" data-color="${lineOf(id).color}"${cls ? ` class="${cls}"` : ''}>${text}</a>`;
const refHref = slug => A[slug] ? `/3blak/archive.html#${slug}` : href(slug);
const refName = slug => A[slug]?.title ?? S[slug]?.name ?? slug;
const mail = subj => `mailto:${CONTACT}?subject=${encodeURIComponent(`TRIPLE BLACK · ${subj}`)}`;

// Scene data (hotspots, size) is read at build time so the hotspots are real links in the HTML.
const SCENES = Object.fromEntries(await Promise.all([...STATIONS.map(s => s.id), ...VENUES.map(v => v.id)].map(async id =>
  [id, (await import(`../js/tb/scenes/${id}.mjs`)).default])));

export const SUBLEVEL_PATH = `3blak/x/${SUBLEVEL_KEY}.html`;

export function insigniaSvg(cls = '', label = 'TRIPLE BLACK insignia') {
  return `<svg class="${cls}" viewBox="0 0 ${VIEW.w} ${VIEW.h}" role="img" aria-label="${esc(label)}"><path fill-rule="evenodd" d="${CORE}"/><path fill-rule="evenodd" d="${FRAME}"/></svg>`;
}

// ── the network map ─────────────────────────────────────────────────────────────
const POS = {
  central: [90, 300],
  academy: [300, 90], 'code-black': [500, 90], hall: [700, 90], workshop: [1000, 205],
  depot: [300, 205], studio: [480, 205], arcade: [660, 205], district: [840, 205],
  manifesto: [300, 330], archive: [500, 330], renaissance: [700, 330], frequency: [900, 330],
  exchange: [300, 440], guild: [520, 440], network: [940, 470], horizon: [560, 560]
};
function elbow([x1, y1], [x2, y2]) {
  const dy = y2 - y1, dx = x2 - x1, diag = Math.min(Math.abs(dx), Math.abs(dy));
  return `L${x1 + Math.sign(dx) * diag} ${y1 + Math.sign(dy) * diag}L${x2} ${y2}`;
}
const LABEL = { central: 'b', workshop: 'r', network: 'r', manifesto: 'b', archive: 'b', renaissance: 'b', frequency: 'b', exchange: 'b', guild: 'b', horizon: 'b' };
function mapSvg(current) {
  const lines = LINES.map(l => {
    const pts = l.stops.map(id => POS[id]);
    return `<path class="m-line${l.uncharted ? ' m-uncharted' : ''}" d="M${pts[0][0]} ${pts[0][1]}${pts.slice(1).map((pt, i) => elbow(pts[i], pt)).join('')}" style="--c:${l.color}"/>`;
  }).join('');
  const nodes = STATIONS.map(s => {
    const [x, y] = POS[s.id], inter = linesOf(s.id).length > 1, pl = LABEL[s.id] || 'a';
    const [lx, ly, anchor] = pl === 'r' ? [x + 22, y + 8, 'start'] : pl === 'b' ? [x, y + 40, 'middle'] : [x, y - 22, 'middle'];
    return `<a href="${href(s.id)}" data-ride="${esc(s.name)}" data-color="${lineOf(s.id).color}" class="m-node${s.id === current ? ' here' : ''}${inter ? ' inter' : ''}" aria-label="${esc(s.name)}${s.id === current ? ' (you are here)' : ''}"><circle cx="${x}" cy="${y}" r="${inter ? 13 : 9}"/>${inter ? `<circle class="m-in" cx="${x}" cy="${y}" r="5"/>` : ''}<text x="${lx}" y="${ly}" text-anchor="${anchor}">${esc(s.name)}</text></a>`;
  }).join('');
  return `<svg class="tb-map is-land" viewBox="0 0 1160 610" role="group" aria-label="TRIPLE BLACK transit map">${lines}${nodes}</svg>`;
}
const strips = current => `<div class="tb-strips">${LINES.map(l => `<ol class="strip${l.uncharted ? ' uncharted' : ''}" style="--c:${l.color}" aria-label="Line ${l.n}: ${esc(l.name)}"><li class="strip-h"><span>L${l.n}</span>${esc(l.name)}</li>${l.stops.map(id => `<li class="${id === current ? 'here' : ''}">${ride(id, esc(S[id].name))}${id === current ? '<em>you are here</em>' : ''}</li>`).join('')}</ol>`).join('')}</div>`;
function mapBlock(current) {
  return `<section class="tb-block tb-mapblock" id="map" aria-labelledby="map-h">
  <h2 id="map-h" class="tb-h">THE NETWORK · SYSTEM 01</h2>
  <div class="tb-mapframe">${mapSvg(current)}</div>
  ${strips(current)}
</section>`;
}

// ── the archive graph ───────────────────────────────────────────────────────────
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
    return `<a href="#${a.slug}" class="g-node" style="--c:${col[a.tag]}"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="7"/><text x="${(x + Math.cos(t) * 18).toFixed(0)}" y="${(y + Math.sin(t) * 18 + 5).toFixed(0)}" text-anchor="${right ? 'start' : 'end'}">${esc(a.title.replace(/^The /, ''))}</text></a>`;
  }).join('');
  return `<section class="tb-block tb-graph" aria-labelledby="graph-h"><h2 id="graph-h" class="tb-h">KNOWLEDGE GRAPH · ${ARCHIVE.length} ENTRIES</h2>
  <svg viewBox="-160 -40 ${W + 320} ${H + 80}" role="group" aria-label="Archive entries and the links between them"><g class="g-edges">${edges.join('')}</g>${nodes}<g class="g-key"><text x="${cx}" y="${cy - 14}" text-anchor="middle" fill="#ffb000">I ORIGIN</text><text x="${cx}" y="${cy + 10}" text-anchor="middle" fill="#3dff9a">II MIND</text><text x="${cx}" y="${cy + 34}" text-anchor="middle" fill="#ff6a4d">III BODY</text></g></svg></section>`;
}

// ── blocks ──────────────────────────────────────────────────────────────────────
const foundations = () => `<section class="tb-block tb-found" aria-label="The three foundations"><ol>${TB.foundations.map(f => `<li class="f-${f.n.length}"><span class="f-n">${f.n}</span><h3>${f.name}</h3><p class="f-line">${esc(f.line)}</p><p class="f-words">${f.words.map(esc).join(' · ')}</p></li>`).join('')}</ol></section>`;
const resources = b => `<section class="tb-block"><h2 class="tb-h">${esc(b.h)}</h2><ul class="tb-res">${b.keys.map(k => { const r = RESOURCES[k]; return `<li><a href="${esc(r.u)}" rel="noopener">${esc(r.t)}<span aria-hidden="true"> ↗</span></a><span>${esc(r.d)}</span></li>`; }).join('')}</ul></section>`;
function refs(slugs) {
  const full = slugs === 'all', list = full ? ARCHIVE : slugs.map(s => A[s]).filter(Boolean);
  return `<section class="tb-block"><h2 class="tb-h">${full ? 'ENTRIES' : 'FROM THE ARCHIVE'}</h2><div class="tb-cards">${list.map(a => `<article class="tb-card"${full ? ` id="${a.slug}"` : ''}><p class="c-meta"><span class="c-tag t-${a.tag.toLowerCase()}">${a.tag}</span> ${esc(a.era)}</p><h3>${full ? esc(a.title) : `<a href="/3blak/archive.html#${a.slug}" data-ride="THE ARCHIVE" data-color="${lineOf('archive').color}">${esc(a.title)}</a>`}</h3><p>${prose(a.body)}</p>${full ? `<p class="c-see">see → ${a.refs.map(r => A[r] ? `<a href="#${r}">${esc(refName(r))}</a>` : ride(r, esc(refName(r)))).join(' · ')}</p>` : ''}</article>`).join('')}</div></section>`;
}
const DAYS = [
  'Shell, editor, Git', 'How a computer runs code', 'First programs', 'Data and types', 'Functions', 'Tests first',
  'Arrays, maps, sets', 'Algorithms and cost', 'Recursion', 'Parsing text', 'A small interpreter', 'Review and rebuild',
  'Memory and processes', 'Files and the OS', 'Networks and HTTP', 'Databases', 'Concurrency', 'Review and rebuild',
  'Design an application', 'The data model', 'The API', 'The interface', 'Tests that matter', 'Deploy',
  'Threat model', 'Break your own app', 'Fix and harden', 'Logs and monitoring', 'Present', 'Defend it in public'
];
const WEEKS = ['FOUNDATIONS', 'PROGRAMS', 'SYSTEMS', 'BUILD', 'DEFEND'];
function calls(keys) {
  return `<section class="tb-block tb-calls"><h2 class="tb-h">OPEN CALLS</h2><ul>${keys.map(k => { const c = CALLS[k]; return `<li><span class="call-st">FORMING</span><h3>${esc(c.h)}</h3><p>${esc(c.p)}</p><a class="tb-btn" href="${mail(c.h)}">write in →</a></li>`; }).join('')}</ul><p class="tb-sub">Each one starts when enough people write in. Nothing is listed as happening until it has happened.</p></section>`;
}
function signalBoard(limit = 0) {
  const kinds = [...new Set(SIGNAL.map(s => s.kind))];
  const rows = (limit ? SIGNAL.slice(0, limit) : SIGNAL);
  return `<section class="tb-block tb-signal" aria-labelledby="sig-h"><h2 id="sig-h" class="tb-h">THE SIGNAL</h2>
  <p class="tb-sub">What came out of the network, newest first. Every entry links to the thing itself.</p>
  <div class="sig-filter" role="group" aria-label="Filter the signal"><button type="button" aria-pressed="true" data-kind="">ALL</button>${kinds.map(k => `<button type="button" aria-pressed="false" data-kind="${k}">${k}</button>`).join('')}</div>
  <ol class="sig-list">${rows.map(s => `<li data-kind="${s.kind}"><time datetime="${s.date}">${s.date.slice(5).replace('-', '.')}</time><span class="sig-k k-${s.kind.toLowerCase()}">${s.kind}</span><a href="${esc(s.href)}"${s.href.startsWith('/3blak/') ? '' : ''}><strong>${esc(s.title)}</strong><span>${esc(s.body)}</span></a></li>`).join('')}</ol>
</section>`;
}
function venueCards(ids) {
  return `<section class="tb-block tb-venues"><h2 class="tb-h">${ids.length > 1 ? 'ON THIS PLATFORM' : 'ON THIS PLATFORM'}</h2><div class="vn-grid">${ids.map(id => { const v = V[id]; return `<a class="vn-card" href="${href(id)}" data-enter style="--c:${v.color}"><canvas data-venue-poster="${id}" role="img" aria-label="${esc(v.name)} poster"></canvas><span class="vn-place">${esc(v.place.toUpperCase())}</span><strong>${esc(v.name)}</strong><em>${esc(v.question)}</em><span class="vn-go">walk in →</span></a>`; }).join('')}</div></section>`;
}
const disciplines = () => {
  const D = [['ENGINEERING', 'Code review, systems reading, design critique.'], ['MEDICINE', 'Case review, board preparation, research club.'], ['LAW', 'Brief writing, moot practice, reading groups.'], ['SCIENCE', 'Paper club, methods review, lab practice.'], ['ARCHITECTURE', 'Crits, drawing sets, site study.'], ['BUSINESS', 'Unit economics, pitch review, operations.'], ['THE ARTS', 'Crits, portfolios, performance.']];
  return `<section class="tb-block"><h2 class="tb-h">THE DISCIPLINES</h2><ul class="tb-disc">${D.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p><a href="${mail(`Guild circle · ${h}`)}">join a circle →</a></li>`).join('')}</ul></section>`;
};

function block(b, st) {
  let html = '';
  switch (b.kind) {
    case 'text': html = `<section class="tb-block tb-text">${b.h ? `<h2 class="tb-h">${esc(b.h)}</h2>` : ''}${b.p.map(x => `<p>${prose(x)}</p>`).join('')}${b.link ? `<p><a class="tb-btn" href="${esc(b.link[1])}">${esc(b.link[0])} →</a></p>` : ''}${b.mail ? `<p><a class="tb-btn hot" href="${mail(b.mail)}">write in →</a></p>` : ''}${b.refs ? `<p class="c-see">see → ${b.refs.map(r => `<a href="${refHref(r)}">${esc(refName(r))}</a>`).join(' · ')}</p>` : ''}</section>`; break;
    case 'theses': html = `<section class="tb-block tb-theses"><ol>${b.items.map(([h, p], i) => `<li><span class="th-n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(h)}</h3><p>${prose(p)}</p></li>`).join('')}</ol></section>`; break;
    case 'foundations': html = foundations(); break;
    case 'resources': html = resources(b); break;
    case 'refs': html = refs(b.slugs); break;
    case 'exhibits': html = `<section class="tb-block"><h2 class="tb-h">${esc(b.h)}</h2><div class="tb-exhibits">${b.items.map(([h, p, u], i) => `<article><span class="ex-n">${String(i + 1).padStart(2, '0')}</span><h3>${u ? `<a href="${esc(u)}">${esc(h)}</a>` : esc(h)}</h3><p>${prose(p)}</p></article>`).join('')}</div></section>`; break;
    case 'code': html = `<section class="tb-block tb-code"><h2 class="tb-h">${esc(b.h)}</h2><div class="code-scroll" role="region" tabindex="0" aria-label="${esc(b.h)}"><pre><code>${esc(b.src)}</code></pre></div><p class="code-note">${prose(b.note)}</p></section>`; break;
    case 'ladder': html = `<section class="tb-block tb-ladder" aria-label="The method"><ol>${b.steps.map(([h, p], i) => `<li style="--i:${i}"><span>${String(i + 1).padStart(2, '0')}</span><h3>${h}</h3><p>${esc(p)}</p></li>`).join('')}</ol></section>`; break;
    case 'days': html = `<section class="tb-block tb-days"><h2 class="tb-h">DAY BY DAY</h2><div class="days">${WEEKS.map((w, k) => `<div class="wk"><h3>${String(k + 1).padStart(2, '0')} ${w}</h3><ol start="${k * 6 + 1}">${DAYS.slice(k * 6, k * 6 + 6).map((d, i) => `<li><span>${String(k * 6 + i + 1).padStart(2, '0')}</span>${esc(d)}</li>`).join('')}</ol></div>`).join('')}</div></section>`; break;
    case 'vm': html = `<section class="tb-block tb-vm" id="tb-vm" aria-label="A stack machine"><div class="vm-grid"><pre class="vm-src" aria-label="Program">PUSH 6\nPUSH 7\nMUL\nPUSH 3\nSUB\nDUP\nPRINT\nHALT</pre><pre class="vm-state" aria-live="polite">pc 0 · stack [] · output —</pre></div><p class="tb-actions"><button type="button" data-step>step</button><button type="button" data-run>run</button><button type="button" data-reset>reset</button></p><p class="code-note">6 × 7 − 3 = 39.</p></section>`; break;
    case 'insignia': html = `<section class="tb-block"><h2 class="tb-h">THE INSIGNIA · 14 TREATMENTS</h2><p class="tb-sub">One mark, traced from the reference and rebuilt as vectors. Every treatment is drawn live from the same paths. <button type="button" id="tb-tilt" class="tb-chip">tilt: off</button></p><p class="swipe-hint" aria-hidden="true">SWIPE →</p><div class="tb-treat">${TREATMENTS.map(([id, name], i) => `<figure><canvas data-treatment="${id}" data-color="${['green', 'amber', 'red', 'cyan'][i % 4]}" role="img" aria-label="Insignia, ${esc(name)}"></canvas><figcaption><span>${String(i + 1).padStart(2, '0')} ${esc(name)}</span><span class="dl"><button type="button" data-download="treatment:${id}:phone">phone</button><button type="button" data-download="treatment:${id}:desk">desktop</button></span></figcaption></figure>`).join('')}</div><p class="tb-sub"><a href="/3blak/insignia.svg" download>Download the vector (SVG)</a></p></section>`; break;
    case 'posters': html = `<section class="tb-block"><h2 class="tb-h">THE POSTER SYSTEM · 12 COMPOSITIONS</h2><p class="tb-sub">Each poster has a layout for a wide screen and one for a phone. Download either.</p><p class="swipe-hint" aria-hidden="true">SWIPE →</p><div class="tb-posters">${POSTERS.map(p => `<figure><canvas data-poster="${p.n}" role="img" aria-label="Poster ${p.n}: ${esc(p.title)}"></canvas><figcaption><span>${p.n} ${esc(p.title)}<em>${esc(p.sub)}</em></span><span class="dl"><button type="button" data-download="poster:${p.n}:phone">phone</button><button type="button" data-download="poster:${p.n}:desk">desktop</button></span></figcaption></figure>`).join('')}</div></section>`; break;
    case 'wallpapers': html = `<section class="tb-block"><h2 class="tb-h">WALLPAPERS</h2><p class="tb-sub">Lock screen at 1290 × 2796, desktop at 2560 × 1440.</p><p class="tb-actions"><button type="button" data-download="treatment:lockscreen:phone">lock screen · phone</button><button type="button" data-download="treatment:signal:desk">signal · desktop</button><button type="button" data-download="poster:10:phone">black on black · phone</button></p></section>`; break;
    case 'compose': html = `<section class="tb-block tb-compose" data-compose><h2 class="tb-h">GENERATOR</h2><p class="tb-sub">A new composition from the identity rules for every seed. Composition <span class="seed">0000</span>.</p><canvas role="img" aria-label="Generated composition"></canvas><p class="tb-actions"><button type="button" data-next>generate</button><button type="button" data-share>share</button><button type="button" data-download="compose:1:phone" data-size="phone">phone</button><button type="button" data-download="compose:1:desk" data-size="desk">desktop</button></p></section>`; break;
    case 'circuit': html = `<section class="tb-block"><h2 class="tb-h">ON THE BENCH · A LIVE CIRCUIT</h2><p class="tb-sub">Tap the board. A pulse runs the trace into the profile.</p><canvas class="tb-circuit" data-circuit role="img" aria-label="Interactive circuit insignia"></canvas></section>`; break;
    case 'graph': html = graphSvg(); break;
    case 'paths': html = `<section class="tb-block"><h2 class="tb-h">PATHS IN</h2><div class="tb-paths">${b.items.map(([who, what, subj]) => `<article><h3>${esc(who)}</h3><p>${esc(what)}</p><a class="tb-btn" href="${mail(subj)}">send it →</a></article>`).join('')}</div><p class="tb-sub">Everything goes to one inbox and is read by a person. Nothing is published without your permission and your name on it.</p></section>`; break;
    case 'pass': html = `<section class="tb-block tb-passblock"><h2 class="tb-h">YOUR TRANSIT PASS</h2><div class="tb-pass" id="tb-pass"><p class="pass-head">TRIPLE BLACK /// TRANSIT PASS</p><p class="pass-title">THE NEWCOMER</p><pre class="pass-rows">STATIONS     ░░░░░░░░░░░░ 0/${STATIONS.length}</pre><p class="pass-f"><span>I ORIGIN</span><span>II MIND</span><span>III BODY</span></p></div><p class="tb-sub">Stations visited, transmissions decoded, artifacts carried out. Kept only in this browser. <button type="button" id="tb-pass-reset" class="tb-chip">reset pass</button></p></section>`; break;
    case 'calls': html = calls(b.keys); break;
    case 'signal': html = signalBoard() + calls(Object.keys(CALLS)); break;
    case 'venues': html = venueCards(b.ids); break;
    case 'transmissions': html = `<section class="tb-block tb-txlist"><h2 class="tb-h">SIX TRANSMISSIONS</h2><p class="tb-sub">Six messages are hidden on six platforms, each in a different encoding. The last letter of each spells a word. Type <code>unlock</code> and the word in the terminal.</p><ol>${TRANSMISSIONS.map(t => `<li><span>${t.n}</span>${ride(t.at, esc(S[t.at].name))}<em>${t.scheme.toUpperCase()}</em><b data-txstate="${t.n}">sealed</b></li>`).join('')}</ol></section>`; break;
    case 'game': html = `<section class="tb-block tb-game"><h2 class="tb-h">PLAY · LINE RUNNER</h2><p class="tb-sub">Steer the signal down the line. Arrow keys or swipe. Eat the dots, don’t touch yourself or the walls.</p><div class="game-wrap"><canvas data-game role="img" aria-label="Line Runner game"></canvas><p class="game-hud"><span>SCORE <b data-score>0</b></span><span>BEST <b data-best>0</b></span><button type="button" data-start>start</button></p></div></section>`; break;
    case 'broadcast': html = `<section class="tb-block tb-broadcast"><h2 class="tb-h">ON AIR · SIGNAL 01</h2><p class="tb-sub">A broadcast generated live in your browser: a drum machine, a bass line and a chord progression, never the same twice. Nothing streams from anywhere.</p><div class="bc"><canvas data-scope role="img" aria-label="Broadcast oscilloscope"></canvas><p class="tb-actions"><button type="button" data-broadcast class="hot">tune in</button><span class="bc-now" data-now>off air</span></p></div></section>`; break;
    case 'disciplines': html = disciplines(); break;
  }
  return b.id ? html.replace(/^<(section|nav)( id="[^"]*")?/, `<$1 id="${b.id}"`) : html;
}

function transmission(t) {
  const cipher = encode(t.scheme, t.text);
  return `<section class="tb-block tb-tx" id="tx-${t.n}" data-tx="${t.n}" data-cipher="${esc(cipher)}" aria-label="Intercepted transmission ${t.n}">
  <p class="tx-head"><span>INTERCEPTED TRANSMISSION ${t.n}</span><span>ENCODING: ${t.scheme.toUpperCase()}</span></p>
  <p class="tx-cipher">${esc(cipher)}</p>
  <p class="tx-plain" hidden></p>
  <p class="tb-actions"><button type="button">tap to decode</button><span class="tx-keys">KEYS <span data-keys>······</span></span></p>
  <p class="tx-sub" data-sublevel hidden>Six keys, one word. Open the terminal and type <code>unlock</code> and the word.</p>
</section>`;
}

// ── the scene hero ──────────────────────────────────────────────────────────────
function exits(id) {
  const out = [];
  for (const l of linesOf(id)) {
    const i = l.stops.indexOf(id), prev = l.stops[i - 1], next = l.stops[i + 1];
    if (prev) out.push([-1, l, prev]);
    if (next) out.push([1, l, next]);
  }
  return out;
}
function sceneHero(id, { name, motto, badges, describe, back = null }) {
  const sc = SCENES[id];
  const goTo = g => g.startsWith('#') ? `href="${g}"` : g.startsWith('ride:') ? `href="${href(g.slice(5))}" data-ride="${esc(S[g.slice(5)].name)}" data-color="${lineOf(g.slice(5)).color}"` : g.startsWith('venue:') ? `href="${href(g.slice(6))}" data-enter` : `href="${esc(g)}"`;
  const ex = exits(id);
  const left = ex.filter(e => e[0] < 0), right = ex.filter(e => e[0] > 0);
  const exitList = (list, dir) => list.length ? `<ul class="sc-exit sc-exit-${dir < 0 ? 'l' : 'r'}">${list.map(([d, l, to]) => `<li style="--c:${l.color}">${ride(to, `<span>L${l.n} ${d < 0 ? '←' : '→'}</span>${esc(S[to].name)}`)}</li>`).join('')}</ul>` : '';
  return `<section class="tb-scene" id="scene" data-scene="${id}" tabindex="0" aria-roledescription="explorable scene" aria-label="${esc(`${name}. ${describe} Use the left and right arrow keys to walk along it.`)}">
  <canvas class="sc-canvas" aria-hidden="true"></canvas>
  <noscript><p class="sc-nojs">${esc(describe)}</p></noscript>
  <div class="sc-spots">${sc.spots.map(s => `<a class="sc-spot" ${goTo(s.go)} data-x="${s.x}" data-y="${s.y}"><i aria-hidden="true"></i><span>${esc(s.label)}</span></a>`).join('')}</div>
  <header class="sc-sign">
    <p class="s-lines">${badges}</p>
    <h1>${esc(name)}</h1>
    <p class="s-motto">${esc(motto)}</p>
  </header>
  ${back ? `<a class="sc-back" href="${href(back)}" data-ride="${esc(S[back].name)}" data-color="${lineOf(back).color}">← back to ${esc(S[back].name)}</a>` : ''}
  ${exitList(left, -1)}${exitList(right, 1)}
  <div class="sc-walk"><button type="button" data-walk="-1" aria-label="Walk left">◀</button><span class="sc-bar" aria-hidden="true"><i></i></span><button type="button" data-walk="1" aria-label="Walk right">▶</button></div>
  <p class="sc-pa" aria-hidden="true"><span>TBT</span><b data-pa></b></p>
  <a class="sc-down" href="#here">read the platform ↓</a>
</section>`;
}
const badgesFor = id => linesOf(id).map(l => `<span class="s-badge" style="--c:${l.color}">L${l.n}</span>`).join('') + `<span class="s-found">${esc(S[id].foundation)}</span>`;

// ── page shell ──────────────────────────────────────────────────────────────────
const FONTS = ['vt323-latin-400-normal', 'geist-mono-latin-wght-normal'];
function page({ path, title, description, id, body, color, extraClass = '' }) {
  const sc = id && SCENES[id];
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
<script>try{var r=JSON.parse(sessionStorage.getItem('tb-ride')||'null');if(r&&Date.now()-r.at<15000&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('tb-arriving')}catch(e){}</script>
${FONTS.map(f => `<link rel="preload" href="/assets/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
${sc ? `<link rel="modulepreload" href="/js/tb/scenes/${id}.mjs">` : ''}
<link rel="stylesheet" href="/assets/tb.css">
</head>
<body class="tb${extraClass ? ` ${extraClass}` : ''}"${id ? ` data-station="${id}"` : ''}${V[id] ? ' data-venue' : ''} style="--line:${color}">
<canvas class="tb-transit" aria-hidden="true"></canvas>
<a class="skip" href="#here">Skip to content</a>
<header class="tb-bar">
  <a class="tb-brand" href="/3blak/" data-ride="CENTRAL" data-color="#3dff9a">${insigniaSvg('tb-brand-mark', 'TRIPLE BLACK')}<span>TRIPLE BLACK <b>///</b></span></a>
  <nav class="tb-nav" aria-label="Underground"><a href="#map">map</a><a href="/3blak/network.html#signal" data-ride="THE NETWORK" data-color="#ff6a4d">signal</a><a href="/index.html" class="tb-surface">surface ↑</a></nav>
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
  <div class="t-body" id="tb-term-body"><div class="t-log" role="log" aria-live="polite"><div class="dim">3BLAK TERMINAL · type help</div></div>
  <form autocomplete="off"><label for="tb-cmd" class="t-ps">3blak:${id || 'x'}$</label><input id="tb-cmd" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"></form></div>
</section>
<script type="module" src="/js/tb/world.mjs"></script>
</body>
</html>
`;
}

// ── stations ────────────────────────────────────────────────────────────────────
function stationPage(st) {
  const tx = TRANSMISSIONS.filter(t => t.at === st.id);
  const body = `${sceneHero(st.id, { name: st.name, motto: st.motto, badges: badgesFor(st.id), describe: st.describe })}
<div class="tb-here" id="here">
<p class="tb-lede">${prose(st.lede)}</p>
${st.blocks.map(b => block(b, st)).join('\n')}
${tx.map(transmission).join('\n')}
${mapBlock(st.id)}
</div>`;
  return page({ path: `3blak/${st.id}.html`, title: `${st.name} · TRIPLE BLACK`, description: `${st.motto} ${st.lede}`.slice(0, 300), id: st.id, color: lineOf(st.id).color, body });
}

const NOW = [
  ['01', 'ENGINEERING & EDUCATION', 'A 30-day residency, study groups, Code Black labs and engineering challenges.', 'academy'],
  ['02', 'RESEARCH & INVENTION', 'Agents, distributed systems, experimental hardware and software, interface design.', 'hall'],
  ['03', 'PROFESSIONAL EXCELLENCE', 'Engineering, medicine, law, science, architecture, business and the arts.', 'guild'],
  ['04', 'CREATIVE PRODUCTION', 'Original worlds, film, games, music, fashion and visual culture.', 'studio'],
  ['05', 'PUBLISHING & DROPS', 'Essays, manifestos, zines, posters, wallpapers and teasers.', 'depot'],
  ['06', 'THE CULTURE OF BUILDING', 'Build journals, public demonstrations, challenges and collaborations.', 'workshop']
];
function centralPage() {
  const st = S.central;
  const tx = TRANSMISSIONS.filter(t => t.at === 'central');
  const body = `${sceneHero('central', { name: 'TRIPLE BLACK', motto: 'Central · all five lines', badges: LINES.map(l => `<span class="s-badge" style="--c:${l.color}">L${l.n}</span>`).join(''), describe: st.describe })}
<div class="tb-here" id="here">
<section class="tb-block tb-open" aria-label="Central">
  <h2 class="tb-display"><span>OUR CURRENCY IS KNOWLEDGE.</span><span>OUR DISCIPLINE IS MASTERY.</span><span>OUR OUTPUT IS CREATION.</span></h2>
  <p class="tb-lede">${prose(st.lede)}</p>
</section>
${signalBoard(8).replace('<section class="tb-block tb-signal"', '<section id="signal" class="tb-block tb-signal"')}
<section class="tb-block tb-now" id="now" aria-labelledby="now-h"><h2 id="now-h" class="tb-h">WHAT WE ARE DOING</h2><ol>${NOW.map(([n, h, p, to]) => `<li style="--c:${lineOf(to).color}"><span>${n}</span><h3>${h}</h3><p>${p}</p>${ride(to, `${esc(S[to].name)} →`)}</li>`).join('')}</ol></section>
<section class="tb-block tb-lines" id="lines" aria-labelledby="lines-h"><h2 id="lines-h" class="tb-h">BOARD A TRAIN</h2>${strips('central')}</section>
${venueCards(VENUES.map(v => v.id)).replace('ON THIS PLATFORM', 'NOW SHOWING IN THE NETWORK').replace('<section class="tb-block tb-venues"', '<section id="venues" class="tb-block tb-venues"')}
${foundations()}
${tx.map(transmission).join('\n')}
${mapBlock('central')}
</div>`;
  return page({ path: '3blak/index.html', title: 'TRIPLE BLACK · Central', description: 'A network of people who study, build, publish and sell what they make. Origin, mind, body.', id: 'central', color: '#3dff9a', body, extraClass: 'is-central' });
}

// ── venues ──────────────────────────────────────────────────────────────────────
function venuePage(v) {
  const host = S[v.at];
  const body = `${sceneHero(v.id, { name: v.name, motto: `${v.place} · ${host.name}`, badges: `<span class="s-status" style="--c:${v.color}">${esc(v.status)}</span>`, describe: v.describe, back: v.at })}
<div class="tb-here tb-venue" id="here" style="--v:${v.color}">
<section class="tb-block vn-intro">
  <p class="vn-place">${esc(v.place.toUpperCase())} · ${esc(host.name)}</p>
  <h2 class="vn-title">${esc(v.name)}</h2>
  <p class="vn-atmos">${esc(v.atmosphere)}</p>
  <ul class="vn-themes">${v.themes.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
</section>
<section class="tb-block vn-seq" id="sequence"><h2 class="tb-h">TITLE SEQUENCE</h2><div class="seq-wrap"><canvas data-sequence="${v.id}" role="img" aria-label="${esc(v.name)} title sequence"></canvas></div><p class="tb-actions"><button type="button" data-replay>play again</button><button type="button" data-soundscape="${v.sound}">sound: off</button><button type="button" data-download="venue:${v.id}:phone">poster · phone</button><button type="button" data-download="venue:${v.id}:desk">poster · desktop</button></p></section>
<section class="tb-block vn-q" id="question"><p class="vn-qk">ONE QUESTION</p><p class="vn-qq">${esc(v.question)}</p></section>
<section class="tb-block vn-notify" id="notify"><p class="vn-status">${esc(v.status)}</p><p>${esc(v.name)} will arrive when it is ready. Leave your address and you will hear first. One message, no list sold, nothing else.</p><p><a class="tb-btn hot" href="${mail(`Tell me when ${v.name} arrives`)}">tell me when it arrives →</a></p></section>
<nav class="tb-block vn-more" aria-label="Other venues"><h2 class="tb-h">ELSEWHERE IN THE NETWORK</h2><ul>${VENUES.filter(o => o.id !== v.id).map(o => `<li style="--c:${o.color}"><a href="${href(o.id)}" data-ride="${esc(o.name)}" data-color="${o.color}"><strong>${esc(o.name)}</strong><span>${esc(o.place)} · ${esc(S[o.at].name)}</span></a></li>`).join('')}</ul></nav>
${mapBlock(null)}
</div>`;
  return page({ path: `3blak/${v.id}.html`, title: `${v.name} · TRIPLE BLACK`, description: `${v.place} on the ${host.name} platform. ${v.atmosphere} ${v.question}`.slice(0, 300), id: v.id, color: v.color, body, extraClass: 'is-venue' });
}

function sublevelPage() {
  const body = `<div class="tb-here" id="here"><header class="tb-sign"><p class="s-lines"><span class="s-badge" style="--c:#ffb000">L00</span><span class="s-found">I II III</span></p><h1>THE SUBLEVEL</h1><p class="s-motto">Transmission 000.</p></header>
<section class="tb-block tb-text tb-sub0">
<p>Six messages, one word: <code>engine</code>. That is what this network is for. It turns what we know into what we make.</p>
<p>Everything above you was built by people who were told, in small ways, that the machine belonged to someone else. It belongs to whoever reads it. The network belongs to whoever builds it.</p>
<p>Read. Build. Ship. Teach what you learn. Leave the door open behind you.</p>
</section>
<section class="tb-block"><h2 class="tb-h">THE DECODER’S MARK</h2><p class="tb-sub">Only down here: the signal treatment in amber.</p><div class="tb-treat one"><figure><canvas data-treatment="signal" data-color="amber" role="img" aria-label="Insignia, animated signal in amber"></canvas><figcaption><span>THE DECODER’S MARK</span><span class="dl"><button type="button" data-download="treatment:signal:phone">phone</button><button type="button" data-download="treatment:signal:desk">desktop</button></span></figcaption></figure></div></section>
${mapBlock(null)}</div>`;
  return page({ path: SUBLEVEL_PATH, title: 'THE SUBLEVEL · TRIPLE BLACK', description: 'Transmission 000.', id: null, color: '#ffb000', body, extraClass: 'is-sub' });
}

export function tbPages() {
  const out = new Map();
  out.set('3blak/index.html', centralPage());
  for (const st of STATIONS) if (st.id !== 'central') out.set(`3blak/${st.id}.html`, stationPage(st));
  for (const v of VENUES) out.set(`3blak/${v.id}.html`, venuePage(v));
  out.set(SUBLEVEL_PATH, sublevelPage());
  out.set('3blak/insignia.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW.w} ${VIEW.h}"><style>path{fill:#050505}@media (prefers-color-scheme:dark){path{fill:#3dff9a}}</style><path fill-rule="evenodd" d="${CORE}"/><path fill-rule="evenodd" d="${FRAME}"/></svg>\n`);
  return out;
}
export const TB_SITEMAP = ['3blak/', ...STATIONS.filter(s => s.id !== 'central').map(s => `3blak/${s.id}.html`), ...VENUES.map(v => `3blak/${v.id}.html`)];
export { ANNOUNCEMENTS };
