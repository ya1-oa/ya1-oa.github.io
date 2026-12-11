#!/usr/bin/env node
// Static site generator for Meridian. Zero dependencies; Node 20+.
//
//   node tools/build.mjs           write every generated page
//   node tools/build.mjs --check   exit 1 if any generated page differs from disk (CI)
//   node tools/build.mjs --list    print the generated file list
//
// Every page is a pure function of data/manifest.mjs (+ data/articles.mjs). Output is
// committed, so GitHub Pages serves plain files and the site works with JavaScript off.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from '../data/manifest.mjs';
import * as A from '../data/articles.mjs';
import { renderFrame } from '../js/art/field.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { SITE, PROJECTS, ARCHIVE, EXPERIENCE, SKILLS, SERVICES, WRITING, STAGES, EVIDENCE } = M;

// ── escaping ────────────────────────────────────────────────────────────────
export const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// Inline `code` spans are the only formatting allowed in manifest prose.
const prose = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');

const isExternal = href => /^(https?:|mailto:)/.test(href);
const link = (href, text, cls = '') =>
  `<a href="${esc(href)}"${cls ? ` class="${cls}"` : ''}${isExternal(href) && !href.startsWith('mailto:') ? ' rel="noopener"' : ''}>${esc(text)}${isExternal(href) && !href.startsWith('mailto:') ? '<span class="ext" aria-hidden="true">↗</span>' : ''}</a>`;

// ── shared chrome ───────────────────────────────────────────────────────────
const MARK = '<svg class="brand-mark" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3.2 12.6c0-5 4-9.2 9.1-9.2 4.6 0 8.5 3.6 8.5 8.4 0 5.3-4.3 8.9-9.3 8.9-4.6 0-8.3-3.3-8.3-8.1Z"/><path d="M7.2 12.9c0-2.9 2.4-5.3 5.4-5.3 2.6 0 4.6 2 4.6 4.6 0 2.9-2.4 4.9-5.2 4.9-2.7 0-4.8-1.7-4.8-4.2Z"/><circle cx="13.1" cy="12.4" r="1.3" fill="var(--signal)" stroke="none"/></svg>';
const NAV = [
  ['index.html#work', 'Work', 'work'],
  ['archive.html', 'Archive', 'archive'],
  ['research.html', 'Research', 'research'],
  ['writing/index.html', 'Writing', 'writing'],
  ['resume.html', 'Résumé', 'resume'],
  ['kernel.html', 'Kernel', 'kernel']
];

function tag(kind, value) {
  const title = kind === 'stage' ? STAGES[value] : EVIDENCE[value];
  return `<span class="tag" data-${kind}="${esc(value)}"><span class="tag-k">${kind}</span> ${esc(value)}<span class="visually-hidden">: ${esc(title)}</span></span>`;
}

function layout({ path, title, description, section, body, scripts = [], bodyClass = '', absolute = false }) {
  const base = absolute ? '/' : '';
  const nav = NAV.map(([href, label, key]) =>
    `<a href="${base}${href}"${key === section ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const canonical = `${SITE.origin}/${path === 'index.html' ? '' : path}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="light dark">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(canonical)}">
<link rel="icon" href="${base}assets/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="${base}assets/meridian.css">
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="masthead">
  <div class="frame masthead-row">
    <a class="brand" href="${base}index.html">${MARK}${esc(SITE.name)}</a>
    <nav class="nav" aria-label="Main">${nav}</nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="colophon">
  <div class="frame colophon-row">
    <p class="colophon-contact">${link(`mailto:${SITE.email}`, SITE.email)} · ${link(SITE.github, 'GitHub')} · <a href="${base}${SITE.resumePdf}">Résumé PDF</a></p>
    <p class="colophon-meta">Evidence reviewed <time datetime="${SITE.reviewed}">${SITE.reviewed}</time> · generated from <a href="https://github.com/ya1-oa/ya1-oa.github.io/blob/main/data/manifest.mjs">one manifest</a> · <a href="${base}kernel.html">enter the kernel</a></p>
  </div>
</footer>
${scripts.map(s => `<script type="module" src="${base}${s}"></script>`).join('\n')}
</body>
</html>
`;
}

// ── fragments ───────────────────────────────────────────────────────────────
function fieldFigure() {
  const { lines, index } = renderFrame(64, 24, 40);
  return `<figure class="field" data-field>
  <div class="field-plate" aria-hidden="true"><pre class="field-layer">${esc(lines)}</pre><pre class="field-layer field-index">${esc(index)}</pre></div>
  <figcaption><span>Fig. 0 — a contour field drawn in text. Glyphs follow the slope of each iso-line.</span> <button type="button" class="field-toggle" data-field-toggle hidden>Pause</button></figcaption>
</figure>`;
}

function legend() {
  const rows = (obj, kind) => Object.entries(obj).map(([k, v]) => `<div><dt>${tag(kind, k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  return `<details class="legend">
  <summary>How to read <em>stage</em> and <em>evidence</em></summary>
  <div class="legend-grid">
    <dl>${rows(STAGES, 'stage')}</dl>
    <dl>${rows(EVIDENCE, 'evidence')}</dl>
  </div>
</details>`;
}

function projectHref(p) { return p.page ? `${p.slug}.html` : `archive.html#${p.slug}`; }

function ledger(projects, caption) {
  const rows = projects.map(p => `<tr>
  <th scope="row"><a href="${projectHref(p)}">${esc(p.title)}</a></th>
  <td data-label="Stage">${tag('stage', p.stage)}</td>
  <td data-label="Evidence">${tag('evidence', p.evidence)}</td>
  <td data-label="Domain">${esc(p.domain)}</td>
</tr>`).join('\n');
  return `<div class="ledger-wrap"><table class="ledger">
<caption class="visually-hidden">${esc(caption)}</caption>
<thead><tr><th scope="col">Project</th><th scope="col">Stage</th><th scope="col">Evidence</th><th scope="col">Domain</th></tr></thead>
<tbody>
${rows}
</tbody></table></div>`;
}

function diagram(d) {
  return `<figure class="diagram">
  <div class="diagram-scroll" role="region" tabindex="0" aria-label="Diagram: ${esc(d.label)}"><pre aria-hidden="true">${esc(d.text.join('\n'))}</pre></div>
  <figcaption>${esc(d.label)}</figcaption>
</figure>`;
}

function sourceList(sources) {
  return `<ul class="sources">${sources.map(s => `<li><span class="source-kind">${esc(s.kind)}</span> ${link(s.href, s.label)}</li>`).join('')}</ul>`;
}

// ── pages ───────────────────────────────────────────────────────────────────
function indexPage() {
  const featured = PROJECTS.filter(p => p.featured).sort((a, b) => a.featured - b.featured);
  const proofs = featured.map((p, i) => {
    const repo = p.sources.find(s => s.kind === 'repo');
    return `<li class="proof">
  <p class="proof-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</p>
  <div>
    <p class="kicker">${esc(p.domain)}</p>
    <h3><a href="${p.slug}.html">${esc(p.title)}</a></h3>
    <p class="tags">${tag('stage', p.stage)} ${tag('evidence', p.evidence)}</p>
    <p>${prose(p.summary)}</p>
    <p class="proof-links"><a href="${p.slug}.html">Case study<span class="visually-hidden">: ${esc(p.title)}</span> →</a>${repo ? ` ${link(repo.href, 'Source')}` : ''}</p>
  </div>
</li>`;
  }).join('\n');

  const experience = EXPERIENCE.map(e => `<li><p class="when">${esc(e.period)}</p><div><h3>${esc(e.org)}</h3><p class="what">${esc(e.title)}</p><p>${esc(e.points[0])}</p></div></li>`).join('');
  const services = SERVICES.map(s => `<li><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></li>`).join('');
  const writing = WRITING.map(w => `<li><a href="${w.href}">${esc(w.title)}</a> <span class="dim">${esc(w.topic)}</span></li>`).join('');

  const body = `<section class="hero frame">
  <div class="hero-text">
    <p class="kicker">${esc(SITE.role)} · ${esc(SITE.location)}</p>
    <h1>${esc(SITE.name)}</h1>
    <p class="intro">${esc(SITE.intro)}</p>
    <p>${esc(SITE.lead)}</p>
    <p class="actions"><a class="button" href="${SITE.resumePdf}">Résumé (PDF)</a><a class="button button-quiet" href="#work">Selected work</a><a class="button button-quiet" href="#contact">Contact</a></p>
  </div>
  ${fieldFigure()}
</section>

<section class="frame band" id="proofs" aria-labelledby="proofs-h">
  <h2 id="proofs-h">Three proofs</h2>
  <p class="section-lede">Start here. Each one names what it is, how far it got, and how you can check it.</p>
  <ol class="proofs">
${proofs}
  </ol>
</section>

<section class="frame band" id="work" aria-labelledby="work-h">
  <h2 id="work-h">Engineering ledger</h2>
  <p class="section-lede">Production systems, prototypes and research, each labelled by stage and by the evidence behind it. Nothing here is a percentage or a projection.</p>
  ${legend()}
  ${ledger(PROJECTS, 'All engineering work with stage and evidence level')}
  <p><a href="archive.html">Full work archive with stacks and limits →</a> · <a href="research.html">Research and creative archive →</a></p>
</section>

<section class="frame band split" id="experience" aria-labelledby="exp-h">
  <div><h2 id="exp-h">Experience</h2><p class="section-lede">${esc(SITE.since)}</p><p><a href="resume.html">Full résumé →</a></p></div>
  <ol class="timeline">${experience}</ol>
</section>

<section class="frame band split" id="services" aria-labelledby="svc-h">
  <div><h2 id="svc-h">Contract services</h2><p class="section-lede">Scoped engagements for operations teams, especially field-service and restoration work where evidence turns into documents.</p></div>
  <ul class="services">${services}</ul>
</section>

<section class="frame band split" id="writing" aria-labelledby="wr-h">
  <div><h2 id="wr-h">Writing</h2><p class="section-lede">Notes from building the systems above.</p></div>
  <ul class="plain-list">${writing}</ul>
</section>

<section class="frame band contact" id="contact" aria-labelledby="ct-h">
  <h2 id="ct-h">Contact</h2>
  <p class="contact-line">${link(`mailto:${SITE.email}`, SITE.email, 'contact-email')}</p>
  <p>Open to senior engineering roles and scoped contract work, in ${esc(SITE.location)} or remote. Code lives at ${link(SITE.github, 'github.com/ya1-oa')}.</p>
  <aside class="kernel-invite" aria-label="Experimental interface">
    <p class="kicker">Experimental</p>
    <p>The same records are also a workstation: a virtual filesystem and a command interpreter, written from scratch and generated from this page’s manifest.</p>
    <p><a href="kernel.html">Enter the kernel →</a> <span class="dim">or try</span> <a href="kernel.html?run=projects"><code>projects</code></a> · <a href="kernel.html?run=tree"><code>tree</code></a> · <a href="kernel.html?run=launch%20field"><code>launch field</code></a></p>
  </aside>
</section>`;
  return layout({
    path: 'index.html', section: 'work', body,
    title: `${SITE.name} · ${SITE.role}`,
    description: `${SITE.name}, ${SITE.role.toLowerCase()} in ${SITE.location}. ${SITE.intro}`,
    scripts: ['js/art/hero.mjs'], bodyClass: 'home'
  });
}

function casePage(p, i, list) {
  const prev = list[(i - 1 + list.length) % list.length];
  const next = list[(i + 1) % list.length];
  const meta = [
    ['Stage', `${tag('stage', p.stage)} <span class="dim">${esc(STAGES[p.stage])}</span>`],
    ['Evidence', `${tag('evidence', p.evidence)} <span class="dim">${esc(p.evidenceNote ?? EVIDENCE[p.evidence])}</span>`],
    ['Role', esc(p.role)],
    ['Period', p.period ? esc(p.period) : ''],
    ['Stack', `<ul class="stack">${p.stack.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`]
  ].filter(([, v]) => v);
  const sections = (p.sections ?? []).map(s => `<section><h2>${esc(s.h)}</h2>${s.p.map(x => `<p>${prose(x)}</p>`).join('')}</section>`).join('\n');
  const body = `<article class="case frame">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html#work">Work</a> <span aria-hidden="true">/</span> <span aria-current="page">${esc(p.title)}</span></nav>
  <header class="case-head">
    <p class="kicker">${esc(p.domain)}</p>
    <h1>${esc(p.title)}</h1>
    <p class="intro">${prose(p.summary)}</p>
  </header>
  <dl class="facts">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
  <div class="case-body">
${sections}
${p.diagram ? diagram(p.diagram) : ''}
${p.sources.length ? `<section><h2>Sources</h2>${sourceList(p.sources)}</section>` : ''}
<section class="limits"><h2>What this does not claim</h2><ul>${p.limits.map(l => `<li>${esc(l)}</li>`).join('')}</ul></section>
  </div>
  <nav class="pager" aria-label="More case studies"><a href="${prev.slug}.html" rel="prev"><span class="dim">Previous</span> ${esc(prev.title)}</a><a href="${next.slug}.html" rel="next"><span class="dim">Next</span> ${esc(next.title)}</a></nav>
</article>`;
  return layout({ path: `${p.slug}.html`, section: 'work', body, title: `${p.title} · ${SITE.name}`, description: p.summary });
}

function archivePage() {
  const entry = p => `<article class="entry" id="${p.slug}">
  <h3>${p.page ? `<a href="${p.slug}.html">${esc(p.title)}</a>` : esc(p.title)}</h3>
  <p class="tags">${tag('stage', p.stage)} ${tag('evidence', p.evidence)} <span class="dim">${esc(p.domain)}</span></p>
  <p>${prose(p.summary)}</p>
  <p class="dim small">${esc(p.evidenceNote ?? EVIDENCE[p.evidence])}</p>
  <ul class="stack">${p.stack.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
  ${p.limits?.length ? `<p class="small"><strong>Limits.</strong> ${p.limits.map(esc).join(' ')}</p>` : ''}
</article>`;
  const exp = EXPERIENCE.map(e => `<li><p class="when">${esc(e.period)}</p><div><h3>${esc(e.org)}</h3><p class="what">${esc(e.title)}</p><ul>${e.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></li>`).join('');
  const groups = Object.keys(STAGES).map(stage => {
    const ps = PROJECTS.filter(p => p.stage === stage);
    if (!ps.length) return '';
    return `<section class="stage-group" aria-labelledby="g-${stage}"><h2 id="g-${stage}"><span class="cap">${esc(stage)}</span> <span class="dim small">${esc(STAGES[stage])}</span></h2>${ps.map(entry).join('\n')}</section>`;
  }).join('\n');
  const body = `<div class="frame page-head"><p class="kicker">Archive</p><h1>Engineering work archive</h1><p class="intro">Every engineering project on record, grouped by stage. Creative and speculative work lives in the <a href="research.html">research archive</a>.</p>${legend()}</div>
<section class="frame band split" aria-labelledby="pe-h"><div><h2 id="pe-h">Professional experience</h2></div><ol class="timeline">${exp}</ol></section>
<div class="frame">${groups}</div>`;
  return layout({ path: 'archive.html', section: 'archive', body, title: `Engineering work archive · ${SITE.name}`, description: 'Every engineering project on record, grouped by stage and labelled by evidence.' });
}

function researchPage() {
  const items = ARCHIVE.map(a => `<article class="entry" id="${a.slug}">
  <h2>${esc(a.title)}</h2>
  <p class="tags">${tag('stage', a.stage)} ${tag('evidence', a.evidence)} <span class="dim">${esc(a.domain)}</span></p>
  <p>${esc(a.summary)}</p>
</article>`).join('\n');
  const body = `<div class="frame page-head"><p class="kicker">Research &amp; creative archive</p><h1>Worlds, studies and names on the shelf</h1>
<p class="intro">Games, fiction and system concepts kept apart from the engineering record. Descriptions stay at the level of premise; unreleased canon stays private. An entry marked <em>unrecovered</em> holds a name whose notes have not yet been brought into this record. It is not a claim that anything was built.</p>${legend()}</div>
<div class="frame archive-grid">${items}</div>`;
  return layout({ path: 'research.html', section: 'research', body, title: `Research & creative archive · ${SITE.name}`, description: 'Games, fiction and system concepts, labelled by stage and evidence.' });
}

function resumePage() {
  const exp = EXPERIENCE.map(e => `<section class="job"><h3>${esc(e.org)} <span class="dim">· ${esc(e.title)}</span></h3><p class="when">${esc(e.period)}</p><ul>${e.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('');
  const delivery = PROJECTS.filter(p => ['trading-lab', 'bluewayve', 'courier-radar', 'aesthetify'].includes(p.slug))
    .map(p => `<li><strong>${esc(p.title)}</strong> — ${esc(p.summary)}</li>`).join('');
  const body = `<article class="frame resume">
  <header class="page-head"><p class="kicker">Résumé</p><h1>${esc(SITE.name)}</h1><p class="intro">${esc(SITE.role)} · Product engineering, integrations &amp; systems · ${esc(SITE.location)}</p>
  <p>${link(`mailto:${SITE.email}`, SITE.email)} · ${link(SITE.github, 'github.com/ya1-oa')} · <a href="${SITE.resumePdf}">Download PDF</a></p>
  <p>${esc(SITE.since)}</p></header>
  <section><h2>Experience</h2>${exp}</section>
  <section><h2>Selected product delivery</h2><ul>${delivery}</ul></section>
  <section><h2>Technical skills</h2><p>${SKILLS.map(esc).join(', ')}</p></section>
</article>`;
  return layout({ path: 'resume.html', section: 'resume', body, title: `Résumé · ${SITE.name}`, description: `${SITE.name}, ${SITE.role}. ${SITE.since}` });
}

function articlePage({ path, title, description, html, section = 'writing', scripts = [] }) {
  const body = `<article class="frame case article">${html}</article>`;
  return layout({ path, title, description, section, body, scripts });
}

function kernelPage() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Kernel · ${esc(SITE.name)}</title>
<meta name="description" content="An interactive workstation: a virtual filesystem and command interpreter over ${esc(SITE.name)}'s engineering records.">
<meta name="color-scheme" content="dark">
<link rel="canonical" href="${SITE.origin}/kernel.html">
<link rel="icon" href="assets/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/meridian.css">
<link rel="stylesheet" href="assets/kernel.css">
</head>
<body class="kernel">
<a class="skip" href="#cmd">Skip to command line</a>
<header class="k-bar">
  <a class="k-back" href="index.html">← Plain site</a>
  <p class="k-title"><span class="k-mark" aria-hidden="true">◐</span> meridian <span class="k-dim">/ kernel</span></p>
  <p class="k-path" id="k-path" aria-live="off">~</p>
</header>
<div class="k-main">
  <main id="main" class="k-term">
    <h1 class="visually-hidden">Meridian kernel</h1>
    <noscript><div class="k-noscript"><p>The kernel needs JavaScript. Everything in it is also on the <a href="index.html">plain site</a>, the <a href="archive.html">work archive</a> and the <a href="research.html">research archive</a>.</p></div></noscript>
    <div class="k-log" id="k-log" role="log" aria-live="polite" aria-label="Terminal output" tabindex="0"></div>
    <form class="k-prompt" id="k-form" autocomplete="off">
      <label for="cmd" class="k-ps1" id="k-ps1">yakir@meridian:~$</label>
      <input id="cmd" name="cmd" type="text" inputmode="text" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-describedby="k-hint" disabled>
    </form>
    <p class="k-hint" id="k-hint">Type <kbd>help</kbd> and press Enter. <kbd>Tab</kbd> completes, <kbd>↑</kbd>/<kbd>↓</kbd> recall history, <kbd>Ctrl</kbd>+<kbd>L</kbd> clears.</p>
  </main>
  <aside class="k-side" aria-label="Navigator">
    <h2 class="k-side-h">Here</h2>
    <ul class="k-entries" id="k-entries"></ul>
    <h2 class="k-side-h">Run</h2>
    <ul class="k-quick" id="k-quick"></ul>
  </aside>
</div>
<div class="k-stage" id="k-stage" role="dialog" aria-modal="true" aria-labelledby="k-stage-title" hidden>
  <div class="k-stage-bar"><p id="k-stage-title" class="k-stage-title"></p><button type="button" id="k-stage-close" class="k-btn">Close <kbd>Esc</kbd></button></div>
  <div class="k-stage-body" id="k-stage-body"></div>
</div>
<script type="module" src="js/kernel/ui.mjs"></script>
</body>
</html>
`;
}

function notFound() {
  const body = `<div class="frame page-head"><p class="kicker">404</p><h1>No such page</h1><p class="intro">That address is not part of this site. Try the <a href="/index.html">plain portfolio</a>, the <a href="/archive.html">work archive</a>, or <a href="/kernel.html?run=tree">look around in the kernel</a>.</p></div>`;
  return layout({ path: '404.html', section: '', body, title: `Not found · ${SITE.name}`, description: 'Page not found.', absolute: true });
}

function sitemap(paths) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(p => `  <url><loc>${SITE.origin}/${p === 'index.html' ? '' : p}</loc></url>`).join('\n')}
</urlset>
`;
}

// ── assemble ────────────────────────────────────────────────────────────────
export function generate() {
  const pages = PROJECTS.filter(p => p.page);
  const out = new Map();
  out.set('index.html', indexPage());
  pages.forEach((p, i) => out.set(`${p.slug}.html`, casePage(p, i, pages)));
  out.set('archive.html', archivePage());
  out.set('research.html', researchPage());
  out.set('resume.html', resumePage());
  out.set('journal.html', articlePage({ path: 'journal.html', title: `Engineering journal · ${SITE.name}`, description: 'Start with a simulation you can replay.', html: A.journal }));
  out.set('courier-evidence.html', articlePage({ path: 'courier-evidence.html', title: `An absent offer is not a decline · ${SITE.name}`, description: 'Courier Radar engineering note.', html: A.courierNote }));
  out.set('console.html', articlePage({ path: 'console.html', title: `ASI Console · ${SITE.name}`, description: 'A playable, deterministic five-turn simulation from The Hall.', html: A.asiConsole, section: 'work', scripts: ['console.mjs'] }));
  out.set('kernel.html', kernelPage());
  out.set('404.html', notFound());
  const listed = [...out.keys()].filter(p => p !== '404.html');
  out.set('sitemap.xml', sitemap([...listed, 'writing/index.html', ...WRITING.filter(w => w.href.startsWith('writing/')).map(w => w.href)]));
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
