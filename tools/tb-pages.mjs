// TRIPLE BLACK page generator. Called from tools/build.mjs; returns [path, html] pairs for
// everything under /3blak/. Every place gets the same console (js/tb/app.mjs), opening on
// that place. Each page also carries a text version of the place, for screen readers,
// search engines and anyone without JavaScript, behind the TEXT switch.

import { TB, LINES, STATIONS, VENUES, ARCHIVE, TRANSMISSIONS, SUBLEVEL_KEY, CALLS, SIGNAL, RESOURCES, CONTACT } from '../data/tripleblack.mjs';
import { PLACES, OBJECTS, THESES, ESSAYS } from '../data/tb-world.mjs';
import { VIEW, CORE, FRAME } from '../js/tb/insignia.mjs';
import { encode } from '../js/tb/cipher.mjs';

const ORIGIN = 'https://ya1-oa.github.io';
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const S = Object.fromEntries(STATIONS.map(s => [s.id, s]));
const V = Object.fromEntries(VENUES.map(v => [v.id, v]));
const A = Object.fromEntries(ARCHIVE.map(a => [a.slug, a]));
const href = id => id === 'central' ? '/3blak/' : `/3blak/${id}.html`;
const lineOf = id => LINES.find(l => l.stops.includes(id) && l.stops[0] !== id) ?? LINES[0];
const nameOf = id => V[id]?.name ?? S[id]?.name;
const mail = subj => `mailto:${CONTACT}?subject=${encodeURIComponent(`TRIPLE BLACK · ${subj}`)}`;

export const SUBLEVEL_PATH = `3blak/x/${SUBLEVEL_KEY}.html`;
export function insigniaSvg(cls = '', label = 'TRIPLE BLACK insignia') {
  return `<svg class="${cls}" viewBox="0 0 ${VIEW.w} ${VIEW.h}" role="img" aria-label="${esc(label)}"><path fill-rule="evenodd" d="${CORE}"/><path fill-rule="evenodd" d="${FRAME}"/></svg>`;
}

// ── the text version of a place ────────────────────────────────────────────────
function objectText(id) {
  if (id.startsWith('tx-')) { const t = TRANSMISSIONS.find(x => x.n === id.slice(3)); return `<h3 id="${id}">Intercepted transmission ${t.n}</h3><p>Encoding: ${t.scheme}.</p><pre>${esc(encode(t.scheme, t.text))}</pre>`; }
  const o = OBJECTS[id]; if (!o) return '';
  const h = `<h3 id="${id}">${esc(o.title)}</h3>`;
  switch (o.view) {
    case 'notice': case 'mail': case 'link': return h + o.body.map(p => `<p>${esc(p)}</p>`).join('') + (o.subject ? `<p><a href="${mail(o.subject)}">Write in</a></p>` : '') + (o.href ? `<p><a href="${o.href}">${esc(o.cta)}</a></p>` : '');
    case 'list': return h + `<ul>${o.items.map(([a, b, u]) => `<li><strong>${u ? `<a href="${u}">${esc(a)}</a>` : esc(a)}</strong>: ${esc(b)}</li>`).join('')}</ul>`;
    case 'links': return h + `<ul>${o.keys.map(k => `<li><a href="${RESOURCES[k].u}">${esc(RESOURCES[k].t)}</a>: ${esc(RESOURCES[k].d)}</li>`).join('')}</ul>`;
    case 'calls': return h + `<ul>${(o.keys === 'all' ? Object.keys(CALLS) : o.keys).map(k => `<li><strong>${esc(CALLS[k].h)}</strong> (forming): ${esc(CALLS[k].p)} <a href="${mail(CALLS[k].h)}">Write in</a></li>`).join('')}</ul>`;
    case 'theses': return h + `<ol>${THESES.map(([a, b]) => `<li><strong>${esc(a)}</strong> ${esc(b)}</li>`).join('')}</ol>`;
    case 'foundations': return h + `<ul>${TB.foundations.map(f => `<li><strong>${f.name}</strong>: ${esc(f.line)} ${f.words.map(esc).join(', ')}.</li>`).join('')}</ul>`;
    case 'signal': return h + `<ul>${SIGNAL.map(s => `<li>${s.date} · ${s.kind}: <a href="${s.href}">${esc(s.title)}</a>. ${esc(s.body)}</li>`).join('')}</ul>`;
    case 'code': return h + `<pre>${esc(o.src)}</pre><p>${esc(o.note)}</p>`;
    case 'cards': return h + `<ul>${(o.slugs ?? ARCHIVE.map(a => a.slug)).map(s => `<li id="${s}"><strong>${esc(A[s].title)}</strong> (${esc(A[s].era)}): ${esc(A[s].body)}</li>`).join('')}</ul>`;
    case 'essays': return h + ESSAYS.map(([a, b]) => `<h4>${esc(a)}</h4><p>${esc(b)}</p>`).join('');
    case 'venues': return h + `<ul>${VENUES.map(v => `<li><a href="${href(v.id)}">${esc(v.name)}</a>, ${esc(v.place.toLowerCase())} at ${esc(S[v.at].name)}: ${esc(v.question)}</li>`).join('')}</ul>`;
    default: return h;
  }
}
function textVersion(id) {
  const P = PLACES[id], v = V[id];
  const people = P.people.map(p => `<section><h3>${esc(p.name)}</h3><p>“${esc(p.hello)}”</p><dl>${p.topics.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join('')}</dl></section>`).join('');
  const lines = LINES.map(l => `<li>Line ${l.n}, ${esc(l.name)}: ${l.stops.map(s => `<a href="${href(s)}">${esc(S[s].name)}</a>`).join(' · ')}</li>`).join('');
  return `<article class="tv" id="text" aria-labelledby="tv-h">
<h1 id="tv-h">${esc(nameOf(id))}</h1>
${v ? `<p>${esc(v.place)} on the ${esc(S[v.at].name)} platform. ${esc(v.atmosphere)}</p><p>Themes: ${v.themes.map(esc).join(', ')}. ${esc(v.question)} Status: ${esc(v.status.toLowerCase())}. <a href="${mail(`Tell me when ${v.name} arrives`)}">Tell me when it arrives</a>.</p>` : `<p>${esc(S[id].motto)}</p>`}
<p>${esc(P.look)}</p>
${people ? `<h2>People here</h2>${people}` : ''}
<h2>What you can find</h2>
${P.objects.map(objectText).join('\n')}
<h2>The network</h2>
<ul>${lines}</ul>
<p><a href="/index.html">Back to the surface: Meridian</a></p>
</article>`;
}

// ── the console shell ──────────────────────────────────────────────────────────
const FONTS = ['vt323-latin-400-normal', 'geist-mono-latin-wght-normal'];
function page(id) {
  const v = V[id], st = v ? S[v.at] : S[id];
  const title = id === 'central' ? 'TRIPLE BLACK · Central' : `${nameOf(id)} · TRIPLE BLACK`;
  const description = (v ? `${v.place} on the ${st.name} platform. ${v.atmosphere} ${v.question}` : `${S[id].motto} ${PLACES[id].look}`).slice(0, 300);
  const path = id === 'central' ? '3blak/index.html' : `3blak/${id}.html`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#070605">
<link rel="canonical" href="${ORIGIN}/${path.replace(/index\.html$/, '')}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${ORIGIN}/3blak/og.png">
<link rel="icon" href="/3blak/insignia.svg" type="image/svg+xml">
<script>try{var r=JSON.parse(sessionStorage.getItem('tb-ride')||'null');if(r&&Date.now()-r.at<15000&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('tb-arriving')}catch(e){}</script>
${FONTS.map(f => `<link rel="preload" href="/assets/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="modulepreload" href="/js/tb/app.mjs">
<link rel="stylesheet" href="/assets/tb.css">
</head>
<body class="tbc" data-place="${id}">
<canvas class="tb-transit" aria-hidden="true"></canvas>
<a class="skip" href="#text">Text version</a>
<main id="main" class="con" style="--line:${v ? v.color : lineOf(id).color}">
  <header class="con-top">
    <a class="con-brand" href="/3blak/">${insigniaSvg('con-mark', 'TRIPLE BLACK')}<span>TRIPLE BLACK <b>///</b></span></a>
    <p class="con-where" data-where aria-live="polite"><strong>${esc(nameOf(id))}</strong></p>
    <p class="con-clock" data-clock aria-hidden="true">TBT</p>
    <div class="con-sys"><button type="button" id="tb-sound" aria-pressed="false">sound off</button><button type="button" id="tb-text" aria-pressed="false">text</button><a href="/index.html">surface ↑</a></div>
  </header>
  <section class="con-view" aria-label="${esc(`${nameOf(id)}: ${PLACES[id].look}`)}">
    <canvas class="con-canvas" tabindex="0" aria-label="The view. Arrow keys or W A S D walk the platform; drag to look; click on people and things."></canvas>
    <div class="con-tags"></div>
    <div class="con-label" hidden></div>
  </section>
  <aside class="con-side">
    <nav class="con-acts" aria-label="Actions">
      <button type="button" data-act-btn="look">LOOK</button><button type="button" data-act-btn="talk">TALK</button><button type="button" data-act-btn="investigate">INVESTIGATE</button><button type="button" data-act-btn="travel">TRAVEL</button><button type="button" data-act-btn="dossier">DOSSIER</button><button type="button" data-act="leave" hidden>LEAVE</button>
    </nav>
    <div class="con-panel" aria-live="polite"><p class="p-look">${esc(PLACES[id].look)}</p></div>
  </aside>
  <footer class="con-pa" aria-hidden="true"><span>TBT</span><b data-pa></b></footer>
</main>
${textVersion(id)}
<script type="module" src="/js/tb/app.mjs"></script>
</body>
</html>
`;
}

function sublevelPage() {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>THE SUBLEVEL · TRIPLE BLACK</title><meta name="description" content="Transmission 000."><meta name="robots" content="noindex">
<link rel="icon" href="/3blak/insignia.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/tb.css"></head>
<body class="tbc sub"><a class="skip" href="#main">Skip to content</a><canvas class="tb-transit" aria-hidden="true"></canvas>
<main id="main" class="sublevel"><p class="sub-k">L00 · TRANSMISSION 000</p><h1>THE SUBLEVEL</h1>
<p>Six messages, one word: <code>engine</code>. That is what this network is for. It turns what we know into what we make.</p>
<p>Everything above you was built by people who were told, in small ways, that the machine belonged to someone else. It belongs to whoever reads it. The network belongs to whoever builds it.</p>
<p>Read. Build. Ship. Teach what you learn. Leave the door open behind you.</p>
<p><a href="/3blak/">← back to Central</a></p></main>
<script type="module">import { riding, arrive } from '/js/tb/transit.mjs'; const r = riding(); if (r) arrive(r, { name: 'THE SUBLEVEL', color: '#ffb000' });</script>
</body></html>
`;
}

export function tbPages() {
  const out = new Map();
  for (const s of STATIONS) out.set(s.id === 'central' ? '3blak/index.html' : `3blak/${s.id}.html`, page(s.id));
  for (const v of VENUES) out.set(`3blak/${v.id}.html`, page(v.id));
  out.set(SUBLEVEL_PATH, sublevelPage());
  out.set('3blak/insignia.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW.w} ${VIEW.h}"><style>path{fill:#050505}@media (prefers-color-scheme:dark){path{fill:#ffb000}}</style><path fill-rule="evenodd" d="${CORE}"/><path fill-rule="evenodd" d="${FRAME}"/></svg>\n`);
  return out;
}
export const TB_SITEMAP = ['3blak/', ...STATIONS.filter(s => s.id !== 'central').map(s => `3blak/${s.id}.html`), ...VENUES.map(v => `3blak/${v.id}.html`)];
