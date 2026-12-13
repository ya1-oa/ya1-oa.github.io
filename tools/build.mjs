#!/usr/bin/env node
// Static generator for Meridian. Zero dependencies; Node 20+.
//
//   node tools/build.mjs           write every generated file
//   node tools/build.mjs --check   exit 1 if any generated file differs from disk (CI)
//   node tools/build.mjs --list    print the generated file list
//
// The site is one page (index.html): a journey through stops that mirror the terminal's
// filesystem. Old URLs are kept as small redirect pages into the matching stop.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from '../data/manifest.mjs';
import * as A from '../data/articles.mjs';
import { SYNTARA, RUN } from '../data/syntara.mjs';
import { renderFrame } from '../js/art/field.mjs';
import { renderTunnel } from '../js/art/tunnel.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { SITE, PROJECTS, EXPERIENCE, SKILLS, SERVICES, WRITING } = M;
const FEATURED = PROJECTS.filter(p => p.featured).sort((a, b) => a.featured - b.featured);
const OTHERS = PROJECTS.filter(p => !p.featured);

export const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const prose = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const ext = href => /^https?:/.test(href);
const link = (href, text, cls = '') =>
  `<a href="${esc(href)}"${cls ? ` class="${cls}"` : ''}${ext(href) ? ' rel="noopener"' : ''}>${esc(text)}${ext(href) ? '<span aria-hidden="true"> ↗</span>' : ''}</a>`;

function head({ path, title, description }) {
  const canonical = `${SITE.origin}/${path === 'index.html' ? '' : path}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#07080c">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(canonical)}">
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/meridian.css">
</head>`;
}

// A full-viewport frame of the contour field, pre-rendered so the page has its
// environment before any script runs. JS takes it over and makes it move.
function fieldBackdrop() {
  const { lines, index } = renderFrame(160, 52, 40, { levels: 5 });
  return `<div class="field" aria-hidden="true"><pre class="field-l">${esc(lines)}</pre><pre class="field-l field-i">${esc(index)}</pre></div>`;
}

// ── the journey ─────────────────────────────────────────────────────────────
export const STOPS = [
  { id: 'top', path: '~', label: '~' },
  { id: 'about', path: '~/about.txt', label: 'about' },
  ...FEATURED.map(p => ({ id: p.slug, path: `~/work/${p.slug}`, label: p.slug })),
  { id: 'lab', path: '~/lab', label: 'lab' },
  { id: 'experience', path: '~/experience.txt', label: 'experience' },
  { id: 'contact', path: '~/contact.txt', label: 'contact' }
];

function route(stops = STOPS) {
  const items = stops.map((s, i) => `<li><a href="#${s.id}" data-stop="${s.id}"><span class="r-n">${String(i).padStart(2, '0')}</span> ${esc(s.label)}</a></li>`).join('');
  return `<nav class="route" aria-label="Journey"><ol>${items}</ol></nav>`;
}

function pathLabel(path, cmd) {
  return `<p class="path"><button type="button" class="cmd" data-cmd="${esc(cmd)}" title="${esc(cmd)}">${esc(path)}</button></p>`;
}

// The way into a project's own world: one large target drawn in the site's ASCII, not a
// footnote link. The tunnel frame is pre-rendered so it reads the same without JavaScript.
const TUNNEL = renderTunnel(96, 25, 0);
function portal(p) {
  return `<a class="portal" href="${p.deep}" data-portal aria-label="Enter ${esc(p.title)}: fly through one real run, step by step">
    <span class="portal-screen" aria-hidden="true"><pre class="tl">${esc(TUNNEL.dim)}</pre><pre class="tl tl-lit">${esc(TUNNEL.lit)}</pre></span>
    <span class="portal-copy"><span class="portal-cmd">cd ~/work/${esc(p.slug)}/architecture<span class="caret" aria-hidden="true">_</span></span><span class="portal-t">▸ enter the run</span><span class="portal-h">one real run, contract to checkpoint · tap to go in</span></span>
  </a>`;
}

function projectStop(p, i) {
  const links = (p.sources ?? []).filter(s => ['repo', 'site', 'article'].includes(s.kind))
    .map(s => link(s.href, s.kind === 'repo' ? 'source' : s.kind === 'site' ? 'site' : 'write-up')).join('');
  const diagram = p.diagram ? `<figure class="diagram"><div class="diagram-scroll" role="region" tabindex="0" aria-label="Diagram: ${esc(p.diagram.label)}"><pre aria-hidden="true">${esc(p.diagram.text.join('\n'))}</pre></div><figcaption>${esc(p.diagram.label)}</figcaption></figure>` : '';
  return `<article class="stop project" id="${p.slug}" data-path="~/work/${p.slug}" aria-labelledby="${p.slug}-h">
  ${pathLabel(`~/work/${p.slug}`, `cat ~/work/${p.slug}/README.md`)}
  <p class="meta"><span class="n">${String(i + 1).padStart(2, '0')}</span> ${esc(p.domain)} <span class="status">${esc(p.status)}</span></p>
  <h2 id="${p.slug}-h">${esc(p.title)}</h2>
  <p class="summary">${prose(p.summary)}</p>
  <ul class="hl">${p.highlights.map(h => `<li>${prose(h)}</li>`).join('')}</ul>
  <p class="stack">${p.stack.map(esc).join(' · ')}</p>
  ${diagram}
  ${p.deep ? portal(p) : ''}
  <p class="links">${links}<button type="button" class="cmd" data-cmd="cat ~/work/${p.slug}/README.md">full notes in terminal</button></p>
</article>`;
}

function indexPage() {
  const lab = OTHERS.map(p => `<li id="${p.slug}"><button type="button" class="cmd lab-name" data-cmd="cat ~/lab/${p.slug}.md">${esc(p.title)}</button><span class="lab-line">${esc(p.line)}</span><span class="status">${esc(p.status)}</span></li>`).join('');
  const exp = EXPERIENCE.map(e => `<li><span class="when">${esc(e.period)}</span><span class="org">${esc(e.org)}</span><span class="role">${esc(e.title)}</span><p>${esc(e.points[0])}</p></li>`).join('');
  const services = SERVICES.map(s => `<li><strong>${esc(s.title)}.</strong> ${esc(s.body)}</li>`).join('');
  const writing = WRITING.map(w => `<li><a href="${w.href}">${esc(w.title)}</a></li>`).join('');

  const main = `
<section class="stop hero" id="top" data-path="~" aria-labelledby="top-h">
  <p class="path">~</p>
  <h1 id="top-h">${esc(SITE.name)}</h1>
  <p class="role">${esc(SITE.role)} · ${esc(SITE.location)}</p>
  <p class="intro">${esc(SITE.intro)}</p>
  <p class="actions"><a class="btn" href="${SITE.resumePdf}">résumé.pdf</a><a class="btn" href="#contact">contact</a><a class="btn" href="${SITE.github}" rel="noopener">github ↗</a></p>
  <p class="hint">Scroll to travel, or use the terminal below: <code>ls</code> <code>cd work</code> <code>next</code></p>
</section>

<section class="stop" id="about" data-path="~/about.txt" aria-label="About">
  ${pathLabel('~/about.txt', 'cat ~/about.txt')}
  <p class="lead">${esc(SITE.lead)}</p>
</section>

<div id="work" data-path="~/work"></div>
${FEATURED.map(projectStop).join('\n\n')}

<section class="stop" id="lab" data-path="~/lab" aria-labelledby="lab-h">
  ${pathLabel('~/lab', 'ls ~/lab')}
  <h2 id="lab-h">Also building</h2>
  <ul class="lab">${lab}</ul>
  <p class="links"><button type="button" class="cmd" data-cmd="launch field">launch field</button><a href="console.html">play ASI Console</a><button type="button" class="cmd" data-cmd="ls -a ~">look closer</button></p>
</section>

<section class="stop" id="experience" data-path="~/experience.txt" aria-labelledby="exp-h">
  ${pathLabel('~/experience.txt', 'cat ~/resume.txt')}
  <h2 id="exp-h">Experience</h2>
  <ol class="exp">${exp}</ol>
  <p class="stack">${SKILLS.map(esc).join(' · ')}</p>
</section>

<section class="stop" id="contact" data-path="~/contact.txt" aria-labelledby="ct-h">
  ${pathLabel('~/contact.txt', 'contact')}
  <h2 id="ct-h">Let’s build something.</h2>
  <p class="email">${link(`mailto:${SITE.email}`, SITE.email)}</p>
  <p class="actions"><a class="btn" href="${SITE.resumePdf}">résumé.pdf</a><a class="btn" href="${SITE.github}" rel="noopener">github ↗</a></p>
  <ul class="services">${services}</ul>
  <h3>Writing</h3>
  <ul class="writing">${writing}</ul>
</section>
`;
  return journeyPage({ path: 'index.html', title: `${SITE.name} · ${SITE.role}`, description: `${SITE.name}, ${SITE.role.toLowerCase()} in ${SITE.location}. ${SITE.intro}`, stops: STOPS, main });
}

function journeyPage({ path, title, description, stops, main, theme = 0, brandHref = '#top', scene = 'terrain' }) {
  return head({ path, title, description }) + `
<body class="journey scene-${scene}" data-theme="${theme}" data-scene="${scene}">
<a class="skip" href="#main">Skip to content</a>
${fieldBackdrop()}
<header class="bar">
  <a class="brand" href="${brandHref}">yakir yaacov</a>
  <a class="bar-cv" href="/${SITE.resumePdf}">résumé.pdf</a>
</header>
${route(stops)}
${scene === 'psx' ? '<div class="psx-labels" id="psx-labels" aria-hidden="true"></div><p class="hud" id="hud" aria-hidden="true"></p>' : ''}
<div class="crt" aria-hidden="true"></div>
<main id="main">${main}</main>

<footer class="foot"><span>${esc(SITE.name)} · ${esc(SITE.location)}</span><a href="https://github.com/ya1-oa/ya1-oa.github.io">source</a></footer>

<section class="dock" id="dock" aria-label="Terminal" hidden>
  <div class="dock-out" id="dock-out" role="log" aria-live="polite" aria-label="Terminal output" tabindex="-1" hidden></div>
  <form class="dock-in" id="dock-form" autocomplete="off">
    <label for="cmd" class="ps1" id="ps1">yakir@meridian:~$</label>
    <input id="cmd" name="cmd" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="type help, or cd work">
    <button type="button" class="dock-btn" data-cmd="prev" aria-label="Previous stop">↑</button>
    <button type="button" class="dock-btn" data-cmd="next" aria-label="Next stop">↓</button>
    <button type="button" class="dock-btn" id="dock-toggle" aria-expanded="false" aria-controls="dock-out">output</button>
  </form>
</section>

<div class="stage" id="stage" role="dialog" aria-modal="true" aria-labelledby="stage-title" hidden>
  <div class="stage-bar"><p id="stage-title"></p><button type="button" id="stage-close" class="dock-btn">close · esc</button></div>
  <div class="stage-body" id="stage-body"></div>
</div>
<script type="module" src="/js/journey.mjs"></script>
</body>
</html>
`;
}

// ── Syntara: a replay of one real run, then the architecture ────────────────
const SYN_KEEP = ['skills', 'skillvm', 'models', 'dch', 'decisions'];
export const SYN_STOPS = [
  { id: 'syn-top', path: '~/work/syntara/architecture', label: 'syntara' },
  ...RUN.phases.map(ph => ({ id: `run-${ph.id}`, path: `~/work/syntara/architecture/run-${RUN.id}.log`, label: ph.id })),
  ...SYNTARA.chapters.filter(c => SYN_KEEP.includes(c.id)).map(c => ({ id: `syn-${c.id}`, path: `~/work/syntara/architecture/${c.id}.md`, label: c.id }))
];

function synPage() {
  const X = SYNTARA, R = RUN;
  const total = R.phases.length;
  const phase = (ph, i) => {
    const rows = ph.log.map(([time, kind, text]) => `<li><time>${esc(time || '—')}</time><code>${esc(kind)}</code><span>${esc(text)}</span></li>`).join('');
    let extra = '';
    if (ph.id === 'contract') extra = `<dl class="kv"><div><dt>project</dt><dd>${esc(R.project)}</dd></div><div><dt>objective</dt><dd>${esc(R.objective)}</dd></div><div><dt>model</dt><dd class="warn">${esc(R.mode)}</dd></div></dl>`;
    if (ph.id === 'dispatch') extra = `<p class="chips">${R.topologies.map(t => `<span${R.chosen.includes(t) ? ' class="on"' : ''}>${esc(t)}</span>`).join('')}</p>`;
    if (ph.id === 'checkpoint') extra = `<dl class="kv totals">${R.totals.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
    return `<section class="stop run-stop" id="run-${ph.id}" data-path="~/work/syntara/architecture/run-${R.id}.log" data-chapter="${i + 1}" aria-labelledby="run-${ph.id}-h">
  <div class="tty">
    <p class="tty-bar"><span>run ${R.id}</span><span>${String(i + 1).padStart(2, '0')}/${String(total).padStart(2, '0')}</span></p>
    <h2 id="run-${ph.id}-h">${esc(ph.title)}</h2>
    <ol class="log">${rows}</ol>
    ${extra}
    <p class="note">${esc(ph.note)}</p>
  </div>
</section>`;
  };
  const kept = X.chapters.filter(c => SYN_KEEP.includes(c.id));
  const chapter = (c, i) => {
    const path = `~/work/syntara/architecture/${c.id}.md`;
    let extra = '';
    if (c.builtin) extra += `<p class="chips" aria-label="Built-in skills">${c.builtin.map(t => `<span>${esc(t)}</span>`).join('')}</p>`;
    if (c.adrs) extra += `<ol class="adrs">${c.adrs.map(([d, w]) => `<li><strong>${esc(d)}</strong><span>${esc(w)}</span></li>`).join('')}</ol>`;
    const diagram = c.diagram ? `<figure class="diagram"><div class="diagram-scroll" role="region" tabindex="0" aria-label="Diagram: ${esc(c.title)}"><pre aria-hidden="true">${esc(c.diagram.join('\n'))}</pre></div></figure>` : '';
    return `<section class="stop run-stop arch-stop" id="syn-${c.id}" data-path="${path}" data-chapter="${total + 1 + i}" aria-labelledby="syn-${c.id}-h">
  <div class="tty">
    <p class="tty-bar">${pathLabel(path, `cat ${path}`)}</p>
    <h2 id="syn-${c.id}-h">${esc(c.title)}</h2>
    ${(c.body ?? []).map(p => `<p>${prose(p)}</p>`).join('\n    ')}
    ${diagram}
    ${extra}
  </div>
</section>`;
  };
  const main = `
<section class="stop hero syn-hero" id="syn-top" data-path="~/work/syntara/architecture" data-chapter="0" aria-labelledby="syn-top-h">
  <p class="path">~/work/syntara/architecture</p>
  <h1 id="syn-top-h">${esc(X.title)}</h1>
  <p class="intro">${esc(X.tagline)}</p>
  <p class="syn-pitch">${esc(X.pitch)}</p>
  <dl class="facts">${X.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <p class="replay-tag">▸ replay · run ${R.id} · ${esc(R.project)} · ${esc(R.mode)}</p>
  <p class="actions"><a class="btn" href="/index.html#syntara">← back</a><button type="button" class="btn cmd-btn" data-cmd="cat ~/work/syntara/architecture/run-${R.id}.log">cat run log</button></p>
  <p class="hint">Scroll to step through the run. Every number below is from Syntara’s own log of it.</p>
</section>
${R.phases.map(phase).join('\n')}
${kept.map(chapter).join('\n')}
`;
  return journeyPage({ path: 'syntara.html', title: `Syntara · replay of a run · ${SITE.name}`, description: X.pitch, stops: SYN_STOPS, main, theme: 2, brandHref: '/index.html', scene: 'psx' });
}

// Secondary pages (articles, playable console, 404): same look, no journey.
function simplePage({ path, title, description, html, scripts = [] }) {
  return head({ path, title, description }) + `
<body class="plain">
<a class="skip" href="#main">Skip to content</a>
${fieldBackdrop()}
<header class="bar"><a class="brand" href="/index.html">yakir yaacov</a><a class="bar-cv" href="/index.html">← back</a></header>
<main id="main" class="article">
${html}
</main>
${scripts.map(s => `<script type="module" src="/${s}"></script>`).join('\n')}
</body>
</html>
`;
}

// Old URLs forward into the matching stop.
function redirect(target, title) {
  return `<!doctype html>
<html lang="en" data-redirect>
<head>
<meta charset="utf-8">
<title>${esc(title)} · ${esc(SITE.name)}</title>
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${esc(target)}">
<link rel="canonical" href="${SITE.origin}/${esc(target)}">
</head>
<body><p><a href="${esc(target)}">${esc(title)} has moved →</a></p></body>
</html>
`;
}

export const REDIRECTS = [
  ['claimetapp.html', 'index.html#claimetapp', 'ClaimetApp'],
  ['bluewayve.html', 'index.html#bluewayve', 'BlueWayve'],
  ['systems.html', 'index.html#systems', 'Blockchain & trading systems'],
  ['selah.html', 'index.html#selah', 'Selah'],
  ['hall.html', 'index.html#hall', 'The Hall'],
  ['archive.html', 'index.html#work', 'Work archive'],
  ['kernel.html', 'index.html', 'Kernel']
];

export function generate() {
  const out = new Map();
  out.set('index.html', indexPage());
  out.set('syntara.html', synPage());
  out.set('journal.html', simplePage({ path: 'journal.html', title: `Engineering journal · ${SITE.name}`, description: 'Start with a simulation you can replay.', html: A.journal }));
  out.set('courier-evidence.html', simplePage({ path: 'courier-evidence.html', title: `An absent offer is not a decline · ${SITE.name}`, description: 'Courier Radar engineering note.', html: A.courierNote }));
  out.set('console.html', simplePage({ path: 'console.html', title: `ASI Console · ${SITE.name}`, description: 'A playable, deterministic five-turn simulation from The Hall.', html: A.asiConsole, scripts: ['console.mjs'] }));
  out.set('404.html', simplePage({ path: '404.html', title: `Not found · ${SITE.name}`, description: 'Page not found.', html: '<p class="meta">404</p><h1>Nothing here.</h1><p><a href="/index.html">Back to the journey →</a></p>' }));
  for (const [p, t, title] of REDIRECTS) out.set(p, redirect(t, title));
  out.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', 'syntara.html', 'journal.html', 'courier-evidence.html', 'console.html', 'writing/index.html', ...WRITING.filter(w => w.href.startsWith('writing/')).map(w => w.href)].map(p => `  <url><loc>${SITE.origin}/${p}</loc></url>`).join('\n')}
</urlset>
`);
  out.set('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE.origin}/sitemap.xml\n`);
  return out;
}

function main() {
  const mode = process.argv[2];
  const out = generate();
  if (mode === '--list') { for (const k of out.keys()) console.log(k); return; }
  const stale = [];
  for (const [rel, content] of out) {
    const abs = join(ROOT, rel);
    const current = existsSync(abs) ? readFileSync(abs, 'utf8') : null;
    if (current === content) continue;
    if (mode === '--check') { stale.push(rel); continue; }
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, content);
    console.log(`wrote ${rel}`);
  }
  if (mode === '--check') {
    if (stale.length) { console.error(`Generated files are out of date: ${stale.join(', ')}\nRun: node tools/build.mjs`); process.exit(1); }
    console.log(`${out.size} generated files are up to date.`);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
