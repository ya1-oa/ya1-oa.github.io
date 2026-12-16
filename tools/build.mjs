#!/usr/bin/env node
// Static generator for Meridian. Zero dependencies; Node 20+.
//
//   node tools/build.mjs           write every generated file
//   node tools/build.mjs --check   exit 1 if any generated file differs from disk (CI)
//   node tools/build.mjs --list    print the generated file list
//
// The homepage (index.html) is an exhibition read by ordinary scrolling: introduction,
// selected work, products, research, capabilities, people, experience, lab and contact.
// Each project with a case study gets its own page under work/. The terminal and the field
// are optional layers on top. Old URLs are kept as small redirect pages.

import { ver } from './ver.mjs';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from '../data/manifest.mjs';
import * as A from '../data/articles.mjs';
import { SYNTARA, RUN } from '../data/syntara.mjs';
import { STOPS as RUN_STOPS } from '../js/art/runscene.mjs';
import { CASES } from '../data/cases.mjs';
import { DESIGNS } from '../data/designs.mjs';
import { tbPages, TB_SITEMAP, insigniaSvg } from './tb-pages.mjs';
import { renderFrame } from '../js/art/field.mjs';
import { renderTunnel } from '../js/art/tunnel.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { SITE, PROJECTS, EXPERIENCE, SKILLS, SERVICES, WRITING, DISCIPLINES, LIFECYCLE, CAPABILITIES, PEOPLE, RESIDENCY, FOUNDATIONS } = M;
const BY = Object.fromEntries(PROJECTS.map(p => [p.slug, p]));
const FLAGSHIP = PROJECTS.filter(p => p.tier === 'flagship');
const PRODUCTS = PROJECTS.filter(p => p.tier === 'product');
const RESEARCH = PROJECTS.filter(p => p.tier === 'research');
const CASE_PROJECTS = PROJECTS.filter(p => CASES[p.slug]);

// Pixel size of a WebP file (lossy, lossless or extended), so every <img> carries its real
// width and height and the page does not shift as screenshots load.
export function webpSize(buf) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') throw new Error('not a WebP file');
  const kind = buf.toString('ascii', 12, 16);
  if (kind === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
  if (kind === 'VP8L') { const b = buf.readUInt32LE(21); return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 }; }
  if (kind === 'VP8X') return { w: buf.readUIntLE(24, 3) + 1, h: buf.readUIntLE(27, 3) + 1 };
  throw new Error(`unknown WebP chunk ${kind}`);
}
const shotPath = (slug, s) => s.src.includes('/') ? `images/work/${s.src}.webp` : `images/work/${slug}/${s.src}.webp`;
function shotImg(slug, s, { lazy = true } = {}) {
  const { w, h } = webpSize(readFileSync(join(ROOT, shotPath(slug, s))));
  return `<img src="/${shotPath(slug, s)}" width="${w}" height="${h}" alt="${esc(s.alt)}"${lazy ? ' loading="lazy"' : ''} decoding="async">`;
}
const casePath = slug => `work/${slug}.html`;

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
<link rel="stylesheet" href="${ver('/assets/meridian.css')}">
</head>`;
}

// A full-viewport frame of the contour field, pre-rendered so the page has its
// environment before any script runs. JS takes it over and makes it move.
function fieldBackdrop() {
  const { lines, index } = renderFrame(160, 52, 40, { levels: 5 });
  return `<div class="field" aria-hidden="true"><pre class="field-l">${esc(lines)}</pre><pre class="field-l field-i">${esc(index)}</pre></div>`;
}

// ── the exhibition ──────────────────────────────────────────────────────────
export const STOPS = [
  { id: 'top', path: '~', label: '~' },
  { id: 'work', path: '~/work', label: 'work' },
  { id: 'products', path: '~/work', label: 'products' },
  { id: 'research', path: '~/research', label: 'research' },
  { id: 'capabilities', path: '~/capabilities.txt', label: 'capabilities' },
  { id: 'people', path: '~/people.txt', label: 'people' },
  { id: 'experience', path: '~/experience.txt', label: 'experience' },
  { id: 'lab', path: '~/lab', label: 'lab' },
  { id: 'contact', path: '~/contact.txt', label: 'contact' }
];
const NAV = [['work', 'Work'], ['research', 'Research'], ['capabilities', 'Capabilities'], ['people', 'People'], ['experience', 'Experience'], ['lab', 'Lab'], ['contact', 'Contact']];

function route(stops = STOPS) {
  const items = stops.map((s, i) => `<li><a href="#${s.id}" data-stop="${s.id}"><span class="r-n">${String(i).padStart(2, '0')}</span> ${esc(s.label)}</a></li>`).join('');
  return `<nav class="route" aria-label="Sections"><ol>${items}</ol></nav>`;
}

function pathLabel(path, cmd) {
  return `<p class="path"><button type="button" class="cmd" data-cmd="${esc(cmd)}" title="${esc(cmd)}">${esc(path)}</button></p>`;
}

// The way into Syntara's replay: one large target drawn in the site's ASCII. The tunnel
// frame is pre-rendered so it reads the same without JavaScript.
const TUNNEL = renderTunnel(96, 25, 0);
function portal(p) {
  return `<a class="portal" href="${p.deep}" data-portal aria-label="Enter ${esc(p.title)}: fly through one real run, step by step">
    <span class="portal-screen" aria-hidden="true"><pre class="tl">${esc(TUNNEL.dim)}</pre><pre class="tl tl-lit">${esc(TUNNEL.lit)}</pre></span>
    <span class="portal-copy"><span class="portal-cmd">cd ~/work/${esc(p.slug)}/architecture<span class="caret" aria-hidden="true">_</span></span><span class="portal-t">▸ enter the run</span><span class="portal-h">one real task, contract to checkpoint</span></span>
  </a>`;
}

const media = m => typeof m === 'string' ? { src: m } : m;
function figure(p, m, { lazy = true, cls = '' } = {}) {
  return `<figure class="ex-fig${m.phone ? ' is-phone' : ''}${m.span ? ` span-${m.span}` : ''}${cls ? ` ${cls}` : ''}">${shotImg(p.slug, m, { lazy })}${m.caption ? `<figcaption>${prose(m.caption)}</figcaption>` : ''}</figure>`;
}
function diagramFig(d) {
  if (!d) return '';
  return `<figure class="diagram"><div class="diagram-scroll" role="region" tabindex="0" aria-label="Diagram: ${esc(d.label)}"><pre aria-hidden="true">${esc(d.text.join('\n'))}</pre></div><figcaption>${esc(d.label)}</figcaption></figure>`;
}
function linkRow(p) {
  const items = [];
  if (CASES[p.slug]) items.push(link(casePath(p.slug), 'read the case study →', 'ex-case'));
  for (const l of p.links ?? []) items.push(link(l.href, l.label));
  return items.length ? `<p class="links">${items.join('')}</p>` : '';
}
const workLinks = slugs => slugs.map(s => BY[s] ? `<a href="#${s}">${esc(BY[s].title)}</a>` : s === 'residency' ? '<a href="#residency">Residency</a>' : '').filter(Boolean).join(', ');

function flagship(p, i) {
  const ms = (p.media ?? []).map(media);
  const gallery = ms.length ? `<div class="ex-media ex-media-${Math.min(ms.length, 6)}">${ms.map((m, n) => figure(p, m, { lazy: !(i === 0 && n === 0), cls: n === 0 ? 'is-lead' : '' })).join('')}</div>` : '';
  const stat = p.stat ? `<p class="ex-stat"><strong>${esc(p.stat.value)}</strong> <span>${esc(p.stat.label)}</span></p>` : '';
  return `<article class="exhibit theme-${p.theme}" id="${p.slug}" data-path="~/work/${p.slug}" aria-labelledby="${p.slug}-h">
  <header class="ex-head">
    <p class="meta"><span class="n">${String(i + 1).padStart(2, '0')}</span> ${esc(p.domain)}</p>
    <h3 id="${p.slug}-h">${esc(p.title)}</h3>
    <p class="ex-headline">${prose(p.headline)}</p>
  </header>
  <p class="ex-lede">${prose(p.lede)}</p>
  ${stat}
  ${gallery}
  <div class="ex-points">${p.points.map(x => `<section><h4>${esc(x.h)}</h4><p>${prose(x.p)}</p></section>`).join('')}</div>
  <div class="ex-eng">
    <p class="ex-k">Under the hood</p>
    <p>${prose(p.engineering)}</p>
    ${diagramFig(p.diagram)}
    <p class="ex-role"><span class="ex-k">My part</span> ${prose(p.role)}</p>
    <p class="stack">${p.stack.map(esc).join(' · ')}</p>
  </div>
  ${p.attribution ? `<p class="ex-attr">${esc(p.attribution)}</p>` : ''}
  ${p.deep ? portal(p) : ''}
  ${linkRow(p)}
</article>`;
}

function product(p) {
  const ms = (p.media ?? []).map(media);
  const phone = ms[0]?.phone;
  const pics = ms.length ? `<div class="pr-media${phone ? ' is-phone' : ''}">${ms.map(m => figure(p, { ...m, caption: '' })).join('')}</div>` : '';
  return `<article class="product${ms.length ? ' has-media' : ''}${phone ? ' has-phone' : ''}" id="${p.slug}" aria-labelledby="${p.slug}-h">
  <div class="pr-text">
    <p class="meta">${esc(p.domain)}</p>
    <h3 id="${p.slug}-h">${esc(p.title)}</h3>
    <p class="pr-headline">${prose(p.headline)}</p>
    <p>${prose(p.lede)}</p>
    ${p.body ? `<p class="pr-body">${prose(p.body)}</p>` : ''}
    <p class="stack">${p.stack.map(esc).join(' · ')}</p>
    ${linkRow(p)}
  </div>
  ${pics}
</article>`;
}

function researchFeature(p) {
  return `<article class="research-item" id="${p.slug}" aria-labelledby="${p.slug}-h">
  <p class="meta">${esc(p.domain)}</p>
  <h3 id="${p.slug}-h">${esc(p.title)}</h3>
  <p class="ex-headline">${prose(p.headline)}</p>
  <p class="ex-lede">${prose(p.lede)}</p>
  <div class="ex-points">${p.points.map(x => `<section><h4>${esc(x.h)}</h4><p>${prose(x.p)}</p></section>`).join('')}</div>
  ${diagramFig(p.diagram)}
  <p class="ex-role"><span class="ex-k">My part</span> ${prose(p.role)}</p>
  ${linkRow(p)}
</article>`;
}

// Abstract artwork for the unnamed research: rings of points joined by threads. Seeded, so
// the page is the same on every build. It depicts the idea of a commons, not a design.
function foundationsArt() {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const W = 960, H = 620, cx = W / 2, cy = H / 2;
  const rings = [0, 70, 140, 215, 290];
  const pts = [];
  rings.forEach((r, k) => {
    const n = k === 0 ? 1 : 7 + k * 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + k * 0.37 + (rnd() - 0.5) * 0.18;
      const rr = r * (1 + (rnd() - 0.5) * 0.08);
      pts.push({ x: cx + Math.cos(a) * rr * 1.45, y: cy + Math.sin(a) * rr * 0.92, k });
    }
  });
  const lines = [];
  for (const p of pts) {
    const near = pts.filter(q => q !== p && Math.abs(q.k - p.k) <= 1)
      .map(q => [q, Math.hypot(q.x - p.x, q.y - p.y)]).sort((a, b) => a[1] - b[1]).slice(0, 3);
    for (const [q] of near) if (p.x < q.x || (p.x === q.x && p.y < q.y)) lines.push(`M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`);
  }
  const ringPaths = rings.slice(1).map(r => `<ellipse cx="${cx}" cy="${cy}" rx="${(r * 1.45).toFixed(1)}" ry="${(r * 0.92).toFixed(1)}"/>`).join('');
  const dots = pts.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.k === 0 ? 7 : 3.2 - p.k * 0.35}"/>`).join('');
  return `<svg class="fd-art" viewBox="0 0 ${W} ${H}" role="img" aria-label="Abstract artwork: rings of connected points around a shared centre">
  <g class="fd-rings">${ringPaths}</g><path class="fd-threads" d="${lines.join('')}"/><g class="fd-dots">${dots}</g></svg>`;
}

function foundations() {
  const F = FOUNDATIONS;
  return `<article class="foundations" id="foundations" aria-labelledby="fd-h">
  <p class="meta">Flagship research</p>
  <h3 id="fd-h">${esc(F.title)}</h3>
  ${foundationsArt()}
  <p class="fd-q">${esc(F.question)}</p>
  ${F.body.map(x => `<p class="ex-lede">${prose(x)}</p>`).join('')}
  <ul class="fd-domains">${F.domains.map(d => `<li>${esc(d)}</li>`).join('')}</ul>
  <p class="fd-note">${esc(F.note)}</p>
</article>`;
}

function indexPage() {
  const groups = [...new Set(PRODUCTS.map(p => p.group))];
  const exp = EXPERIENCE.map(e => `<li><span class="when">${esc(e.period)}</span><span class="org">${esc(e.org)}</span><span class="role">${esc(e.title)}</span>${e.points.map(x => `<p>${esc(x)}</p>`).join('')}</li>`).join('');
  const writing = WRITING.map(w => `<li><a href="${w.href}">${esc(w.title)}</a> <span class="w-topic">${esc(w.topic)}</span></li>`).join('');

  const main = `
<section class="stop hero" id="top" data-path="~" aria-labelledby="top-h">
  <p class="path">~</p>
  <p class="hero-name" id="top-h">${esc(SITE.name)} <span>${esc(SITE.role)}</span></p>
  <h1>${esc(SITE.intro)}</h1>
  <p class="hero-lead">${esc(SITE.lead)}</p>
  <ul class="disciplines" aria-label="Disciplines">${DISCIPLINES.map(d => `<li><span>${esc(d.name)}</span> <em>${workLinks(d.work)}</em></li>`).join('')}</ul>
  <p class="actions"><a class="btn" href="#work">see the work</a><a class="btn" href="#contact">work with me</a><a class="btn" href="${SITE.resumePdf}">résumé.pdf</a></p>
  <a class="tb-door" href="/3blak/" data-descend aria-label="TRIPLE BLACK: take the train down">
    <span class="tb-door-mark" aria-hidden="true">${insigniaSvg('', '')}</span>
    <span class="tb-door-n">TRIPLE BLACK <b>///</b></span>
    <span class="tb-door-t">take the train down ↓</span>
  </a>
</section>

<section class="stop sect" id="work" data-path="~/work" aria-labelledby="work-h">
  ${pathLabel('~/work', 'ls ~/work')}
  <h2 id="work-h">Selected work</h2>
  <p class="sect-lede">Products and systems I have engineered, from a voice agent and an enterprise platform to an AI engineering environment and procedurally generated cities.</p>
</section>
${FLAGSHIP.map(flagship).join('\n\n')}

<section class="stop sect" id="products" data-path="~/work" aria-labelledby="products-h">
  ${pathLabel('~/work', 'ls ~/work')}
  <h2 id="products-h">Applications &amp; commercial products</h2>
  <p class="sect-lede">Mobile apps, AI tools, commerce, web3 and education: products built for clients, for customers and for problems I wanted solved. <a href="/designs.html">See the web designs →</a></p>
  ${groups.map(g => `<div class="pr-group"><h3 class="pr-group-h">${esc(g)}</h3>${PRODUCTS.filter(p => p.group === g).map(product).join('\n')}</div>`).join('\n')}
</section>

<section class="stop sect" id="research" data-path="~/research" aria-labelledby="research-h">
  ${pathLabel('~/research', 'ls ~/research')}
  <h2 id="research-h">Advanced systems &amp; research</h2>
  <p class="sect-lede">Distributed networks, AI infrastructure, persistent learning environments and the questions I work on beyond product deadlines.</p>
  ${foundations()}
  ${RESEARCH.map(researchFeature).join('\n')}
  <div class="residency" id="residency">
    <h3>Engineering residency</h3>
    <p class="sect-lede">Seven research projects, one question each.</p>
    <ol class="res-list">${RESIDENCY.map(r => `<li><h4>${r.href ? `<a href="${r.href}">${esc(r.title)}</a>` : esc(r.title)}</h4><p class="meta">${esc(r.field)}</p><p>${esc(r.q)}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="stop sect" id="capabilities" data-path="~/capabilities.txt" aria-labelledby="cap-h">
  ${pathLabel('~/capabilities.txt', 'cat ~/capabilities.txt')}
  <h2 id="cap-h">What I can build</h2>
  <p class="sect-lede">Every stage of a technology product, from the first idea to the version people pay for, and the work that shows each one.</p>
  <ol class="lifecycle-row">${LIFECYCLE.map((l, i) => `<li><span class="lc-n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(l.stage)}</h3><p>${esc(l.body)}</p><p class="lc-work">${workLinks(l.work)}</p></li>`).join('')}</ol>
  <div class="caps">${CAPABILITIES.map(c => `<section><h3>${esc(c.title)}</h3><p>${esc(c.body)}</p></section>`).join('')}</div>
  <h3 class="offer-h">Ways to work together</h3>
  <ul class="services">${SERVICES.map(s => `<li><strong>${esc(s.title)}.</strong> ${esc(s.body)}</li>`).join('')}</ul>
</section>

<section class="stop sect" id="people" data-path="~/people.txt" aria-labelledby="people-h">
  ${pathLabel('~/people.txt', 'cat ~/people.txt')}
  <h2 id="people-h">People &amp; collaborations</h2>
  <p class="sect-lede">Software gets built with people: founders with a vision, businesses with a problem, teams with a hard technical goal. These are some of them.</p>
  <div class="people">${PEOPLE.map(x => `<article><p class="meta">${esc(x.with)}</p><h3>${esc(x.title)}</h3><p>${prose(x.body)}</p><p class="links"><a href="#${x.work}">${esc(BY[x.work]?.title ?? x.work)} →</a></p></article>`).join('')}</div>
</section>

<section class="stop sect" id="experience" data-path="~/experience.txt" aria-labelledby="exp-h">
  ${pathLabel('~/experience.txt', 'cat ~/resume.txt')}
  <h2 id="exp-h">Experience</h2>
  <ol class="exp">${exp}</ol>
  <p class="stack">${SKILLS.map(esc).join(' · ')}</p>
</section>

<section class="stop sect" id="lab" data-path="~/lab" aria-labelledby="lab-h">
  ${pathLabel('~/lab', 'ls ~/lab')}
  <h2 id="lab-h">Laboratory &amp; writing</h2>
  <p class="sect-lede">Experiments you can run, and notes on how the work is engineered. All optional.</p>
  <ul class="lab-grid">
    <li><a href="syntara.html"><strong>Syntara replay</strong><span>Fly through one real task in a PS1-style 3D scene, step by step.</span></a></li>
    <li><a href="console.html"><strong>ASI Console</strong><span>A deterministic five-turn simulation from The Hall.</span></a></li>
    <li><button type="button" class="cmd" data-cmd="help"><strong>The terminal</strong><span>The whole site as a filesystem. Try <code>ls</code>, <code>cd work</code>, <code>next</code>.</span></button></li>
    <li><a href="/3blak/" data-descend><strong>TRIPLE BLACK ///</strong><span>The network underneath: a residency, labs, a studio, an archive and the worlds I am building. Take the train down.</span></a></li>
    <li><button type="button" class="cmd" data-cmd="launch field"><strong>The field</strong><span>The contour field behind this page, drawn one glyph per cell.</span></button></li>
  </ul>
  <h3>Writing</h3>
  <ul class="writing">${writing}</ul>
</section>

<section class="stop sect" id="contact" data-path="~/contact.txt" aria-labelledby="ct-h">
  ${pathLabel('~/contact.txt', 'contact')}
  <h2 id="ct-h">Let’s build something.</h2>
  <p class="sect-lede">Senior engineering roles, product builds and AI work, in ${esc(SITE.location)} or remote. Tell me what you are trying to make.</p>
  <p class="email">${link(`mailto:${SITE.email}`, SITE.email)}</p>
  <p class="actions"><a class="btn" href="${SITE.resumePdf}">résumé.pdf</a><a class="btn" href="${SITE.github}" rel="noopener">github ↗</a></p>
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
  ${path === 'index.html' ? `<nav class="bar-nav" aria-label="Main">${NAV.map(([id, l]) => `<a href="#${id}">${l}</a>`).join('')}</nav>` : ''}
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
<script type="module" src="${ver('/js/journey.mjs')}"></script>
</body>
</html>
`;
}

// ── Syntara: one real run, with each part explained just before the run uses it ──
// The order lives in js/art/runscene.mjs (STOPS): the scene and the page must agree.
const isPhase = id => RUN.phases.some(ph => ph.id === id);
const SYN_ORDER = RUN_STOPS.filter(id => id !== 'top');
const SYN_KEEP = SYN_ORDER.filter(id => !isPhase(id));
export const SYN_STOPS = [
  { id: 'syn-top', path: '~/work/syntara/architecture', label: 'syntara' },
  ...SYN_ORDER.map(id => isPhase(id)
    ? { id: `run-${id}`, path: `~/work/syntara/architecture/run-${RUN.id}.log`, label: id }
    : { id: `syn-${id}`, path: `~/work/syntara/architecture/${id}.md`, label: id })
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
    return `<section class="stop run-stop" id="run-${ph.id}" data-path="~/work/syntara/architecture/run-${R.id}.log" data-chapter="${SYN_ORDER.indexOf(ph.id) + 1}" aria-labelledby="run-${ph.id}-h">
  <div class="tty">
    <p class="tty-bar"><span>run ${R.id}</span><span>${String(i + 1).padStart(2, '0')}/${String(total).padStart(2, '0')}</span></p>
    <h2 id="run-${ph.id}-h">${esc(ph.title)}</h2>
    <ol class="log">${rows}</ol>
    ${extra}
    <p class="note">${esc(ph.note)}</p>
  </div>
</section>`;
  };
  const chapter = (c, i) => {
    const path = `~/work/syntara/architecture/${c.id}.md`;
    let extra = '';
    if (c.builtin) extra += `<p class="chips" aria-label="Built-in skills">${c.builtin.map(t => `<span>${esc(t)}</span>`).join('')}</p>`;
    if (c.adrs) extra += `<ol class="adrs">${c.adrs.map(([d, w]) => `<li><strong>${esc(d)}</strong><span>${esc(w)}</span></li>`).join('')}</ol>`;
    const diagram = c.diagram ? `<figure class="diagram"><div class="diagram-scroll" role="region" tabindex="0" aria-label="Diagram: ${esc(c.title)}"><pre aria-hidden="true">${esc(c.diagram.join('\n'))}</pre></div></figure>` : '';
    return `<section class="stop run-stop arch-stop" id="syn-${c.id}" data-path="${path}" data-chapter="${SYN_ORDER.indexOf(c.id) + 1}" aria-labelledby="syn-${c.id}-h">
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
  <p class="hint">Scroll to step through the run. Each part of Syntara is explained just before the run first uses it, and every number is from Syntara’s own log.</p>
</section>
${SYN_ORDER.map(id => isPhase(id) ? phase(R.phases.find(ph => ph.id === id), R.phases.findIndex(ph => ph.id === id)) : chapter(X.chapters.find(c => c.id === id))).join('\n')}
`;
  return journeyPage({ path: 'syntara.html', title: `Syntara · replay of a run · ${SITE.name}`, description: X.pitch, stops: SYN_STOPS, main, theme: 2, brandHref: '/index.html', scene: 'psx' });
}

// Secondary pages (articles, playable console, 404): same look, no journey.
function simplePage({ path, title, description, html, scripts = [], mainClass = 'article' }) {
  return head({ path, title, description }) + `
<body class="plain">
<a class="skip" href="#main">Skip to content</a>
${fieldBackdrop()}
<header class="bar"><a class="brand" href="/index.html">yakir yaacov</a><a class="bar-cv" href="/index.html">← back</a></header>
<main id="main" class="${mainClass}">
${html}
</main>
${scripts.map(s => `<script type="module" src="${ver('/' + s)}"></script>`).join('\n')}
</body>
</html>
`;
}

// One technical case study per major system: what it is, the screens, the numbers, the
// architecture, and for open-source work a short verbatim excerpt.
// Web designs: one clean column, one section per site, screenshots in order. A row of jump
// links at the top so nothing is more than one tap away.
function designsPage() {
  const sec = d => {
    const wide = d.shots.filter(s => !s.phone), phones = d.shots.filter(s => s.phone);
    const fig = s => `<figure class="dz-shot${s.phone ? ' phone' : ''}">${shotImg('', s)}<figcaption>${esc(s.caption)}</figcaption></figure>`;
    return `<section class="dz-site" id="${esc(d.id)}" aria-labelledby="${esc(d.id)}-h">
  <header class="dz-head"><p class="meta">${esc(d.kind)}</p><h2 id="${esc(d.id)}-h">${esc(d.name)}</h2><p class="dz-line">${esc(d.line)}</p>${d.href ? `<p class="dz-link">${link(d.href, d.label)}</p>` : ''}</header>
  ${wide.map(fig).join('\n  ')}
  ${phones.length ? `<div class="dz-phones">${phones.map(fig).join('')}</div>` : ''}
</section>`;
  };
  const html = `<p class="meta">$ ls ~/web</p>
<h1>Web designs</h1>
<p class="intro">Sites and web experiences I’ve designed and built. Scroll through, or jump to one.</p>
<nav class="dz-index" aria-label="Sites">${DESIGNS.map(d => `<a href="#${esc(d.id)}">${esc(d.name)}</a>`).join('')}</nav>
${DESIGNS.map(sec).join('\n')}
<p class="dz-end"><a href="/index.html#work">All work →</a></p>`;
  return simplePage({ path: 'designs.html', title: `Web designs · ${SITE.name}`, description: 'Sites and web experiences designed and built by Yakir Yaacov.', html, mainClass: 'article designs' });
}

function casePage(p, i) {
  const c = CASES[p.slug];
  const next = CASE_PROJECTS[(i + 1) % CASE_PROJECTS.length];
  const facts = c.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  const shots = c.shots.map((s, n) => `<figure class="cs-shot${s.phone ? ' is-phone' : ''}">
    <a href="/${shotPath(p.slug, s)}">${shotImg(p.slug, s, { lazy: n > 0 })}</a>
    <figcaption><span class="cs-n">${String(n + 1).padStart(2, '0')}</span> ${prose(s.caption)}</figcaption>
  </figure>`).join('\n');
  const sections = c.sections.map(s => `<section><h2>${esc(s.h)}</h2>${s.p.map(x => `<p>${prose(x)}</p>`).join('')}</section>`).join('\n');
  const diagram = typeof c.diagram === 'string' ? BY[c.diagram]?.diagram : c.diagram;
  const code = (c.code ?? []).map(k => {
    const href = `${c.repo}/blob/${c.commit}/${k.file}#L${k.from}-L${k.to}`;
    return `<figure class="cs-code">
    <figcaption><a href="${esc(href)}" rel="noopener">${esc(k.file)} · lines ${k.from}–${k.to}<span aria-hidden="true"> ↗</span></a></figcaption>
    <div class="cs-code-scroll" role="region" tabindex="0" aria-label="Code excerpt from ${esc(k.file)}"><pre><code>${esc(k.text)}</code></pre></div>
    <p>${prose(k.note)}</p>
  </figure>`;
  }).join('\n');
  const html = `
<p class="path">~/work/${esc(p.slug)}/case-study</p>
<p class="meta">${esc(p.domain)}</p>
<h1>${esc(p.title)}</h1>
<p class="intro">${prose(c.lede)}</p>
<dl class="cs-facts">${facts}</dl>
<div class="cs-shots${c.shots[0].phone ? ' cs-phone' : ''}">
${shots}
</div>
${c.capture ? `<p class="cs-capture">${prose(c.capture)}</p>` : ''}
<div class="cs-body">
${diagram ? `<section><h2>Architecture</h2>${diagramFig(diagram)}</section>` : ''}
${sections}
${code ? `<section><h2>In the code</h2>${code}</section>` : ''}
<p class="cs-measured">${esc(c.measured)}</p>
<p class="links">${link(`/index.html#${p.slug}`, `← ${p.title} on the homepage`)}${c.repo ? link(c.repo, 'source') : ''}${p.deep ? link(`/${p.deep}`, 'enter the run') : ''}${link(`/${casePath(next.slug)}`, `next: ${next.title} →`)}</p>
</div>`;
  return simplePage({ path: casePath(p.slug), title: `${p.title}: engineering case study · ${SITE.name}`, description: c.lede, html, mainClass: 'article case-study' });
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
  ['systems.html', 'index.html#layer-1', 'Blockchain & trading systems'],
  ['selah.html', 'index.html#selah', 'Selah'],
  ['hall.html', 'index.html#hall', 'The Hall'],
  ['archive.html', 'index.html#work', 'Work archive'],
  ['kernel.html', 'index.html', 'Kernel']
];

export function generate() {
  const out = new Map();
  out.set('index.html', indexPage());
  out.set('syntara.html', synPage());
  out.set('designs.html', designsPage());
  out.set('journal.html', simplePage({ path: 'journal.html', title: `Engineering journal · ${SITE.name}`, description: 'Start with a simulation you can replay.', html: A.journal }));
  out.set('courier-evidence.html', simplePage({ path: 'courier-evidence.html', title: `An absent offer is not a decline · ${SITE.name}`, description: 'Courier Radar engineering note.', html: A.courierNote }));
  out.set('console.html', simplePage({ path: 'console.html', title: `ASI Console · ${SITE.name}`, description: 'A playable, deterministic five-turn simulation from The Hall.', html: A.asiConsole, scripts: ['console.mjs'] }));
  CASE_PROJECTS.forEach((p, i) => out.set(casePath(p.slug), casePage(p, i)));
  for (const [k, v] of tbPages()) out.set(k, v);
  out.set('404.html', simplePage({ path: '404.html', title: `Not found · ${SITE.name}`, description: 'Page not found.', html: '<p class="meta">404</p><h1>Nothing here.</h1><p><a href="/index.html">Back to the journey →</a></p>' }));
  for (const [p, t, title] of REDIRECTS) out.set(p, redirect(t, title));
  out.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', 'designs.html', 'syntara.html', ...CASE_PROJECTS.map(p => casePath(p.slug)), ...TB_SITEMAP, 'journal.html', 'courier-evidence.html', 'console.html', 'writing/index.html', ...WRITING.filter(w => w.href.startsWith('writing/')).map(w => w.href)].map(p => `  <url><loc>${SITE.origin}/${p}</loc></url>`).join('\n')}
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
