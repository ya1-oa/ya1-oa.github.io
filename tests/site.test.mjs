// Checks on the generated site: up to date, accessible structure, links resolve, no
// third-party requests, old URLs forward, no private material.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate, REDIRECTS, STOPS } from '../tools/build.mjs';
import * as M from '../data/manifest.mjs';
import { findPrivate } from './deny.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = generate();
const html = [...out].filter(([p]) => p.endsWith('.html'));
const pages = html.filter(([, h]) => !h.includes('data-redirect'));
const index = out.get('index.html');

test('committed files match the generator (run node tools/build.mjs if this fails)', () => {
  for (const [rel, content] of out) {
    assert.ok(existsSync(join(ROOT, rel)), `${rel} missing`);
    assert.equal(readFileSync(join(ROOT, rel), 'utf8'), content, `${rel} is stale`);
  }
});

test('pages have lang, title, description, viewport, one h1, main and a skip link', () => {
  for (const [rel, h] of pages) {
    assert.match(h, /<html lang="en"[ >]/, rel);
    assert.match(h, /<title>[^<]+<\/title>/, rel);
    assert.match(h, /<meta name="description" content="[^"]+">/, rel);
    assert.match(h, /<meta name="viewport"/, rel);
    assert.equal((h.match(/<h1[\s>]/g) || []).length, 1, `${rel}: one h1`);
    assert.match(h, /<main id="main"/, rel);
    assert.match(h, /class="skip"/, rel);
  }
});

test('no external scripts, stylesheets or fonts', () => {
  for (const [rel, h] of pages) for (const m of h.matchAll(/<(script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)) {
    if (/rel="canonical"/.test(m[0])) continue;
    assert.doesNotMatch(m[2], /^(https?:)?\/\//, `${rel}: external ${m[2]}`);
  }
  assert.doesNotMatch(readFileSync(join(ROOT, 'assets/meridian.css'), 'utf8'), /url\((["']?)(https?:)?\/\//);
});

test('internal links and anchors resolve', () => {
  const ids = new Map(pages.map(([rel, h]) => [rel, new Set([...h.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]))]));
  for (const [rel, h] of html) {
    for (const m of h.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const href = m[1].replace(/&amp;/g, '&');
      if (/^(https?:|mailto:)/.test(href)) continue;
      const [pathPart, hash] = href.replace(/^\//, '').split('#');
      const target = pathPart.split('?')[0] || rel;
      assert.ok(existsSync(join(ROOT, target)), `${rel}: broken link ${href}`);
      if (hash && ids.has(target)) assert.ok(ids.get(target).has(hash), `${rel}: missing anchor ${href}`);
    }
  }
});

test('the journey: every stop exists in order with its filesystem path', () => {
  let last = -1;
  for (const s of STOPS) {
    const at = index.indexOf(`id="${s.id}" data-path="${s.path}"`);
    assert.ok(at > last, `${s.id} missing or out of order`);
    last = at;
  }
  for (const p of M.PROJECTS) assert.match(index, new RegExp(`id="${p.slug}"`), p.slug);
});

test('the home page leads with résumé and contact, and works without JS', () => {
  assert.match(index, /href="Yakir-Yaacov-Resume\.pdf"/);
  assert.match(index, /mailto:galaxielsaga@gmail\.com/);
  assert.match(index, /<pre class="field-l">[^<]*[|/\\-][^<]*<\/pre>/, 'field is pre-rendered');
  assert.match(index, /<section class="dock" id="dock" aria-label="Terminal" hidden>/, 'terminal only appears with JS');
  for (const p of M.PROJECTS.filter(p => p.featured)) {
    for (const h of p.highlights) assert.ok(index.includes(h.replace(/&/g, '&amp;')), `${p.slug} highlight in HTML`);
  }
});

test('every command button carries a command; every diagram is focusable and labelled', () => {
  for (const b of index.matchAll(/<button\b[^>]*class="cmd[^"]*"[^>]*>/g)) assert.match(b[0], /data-cmd="[^"]+"/);
  for (const d of index.matchAll(/<div class="diagram-scroll"[^>]*>/g)) assert.match(d[0], /tabindex="0"[^>]*aria-label="Diagram: [^"]+"/);
});

test('old URLs forward to the matching stop', () => {
  for (const [path, target] of REDIRECTS) {
    const h = out.get(path);
    assert.ok(h.includes(`http-equiv="refresh" content="0; url=${target}"`), path);
    const hash = target.split('#')[1];
    if (hash) assert.match(index, new RegExp(`id="${hash}"`), `${path} → #${hash}`);
  }
});

test('preserved files still exist', () => {
  for (const f of ['Yakir-Yaacov-Resume.pdf', 'console.mjs', 'simulation.mjs', 'writing/index.html', 's-8c877a32ae39/index.html']) assert.ok(existsSync(join(ROOT, f)), f);
});

test('privacy tripwire: generated pages, docs and source contain no private planning details', () => {
  for (const [rel, h] of out) assert.deepEqual(findPrivate(h, { underground: rel.startsWith('3blak/') || rel === 'sitemap.xml' }), [], rel);
  const files = ['README.md', ...readdirSync(join(ROOT, 'docs')).filter(f => f.endsWith('.md')).map(f => `docs/${f}`),
    'data/manifest.mjs', 'data/syntara.mjs', 'data/cases.mjs', 'js/art/runscene.mjs', 'js/journey.mjs', ...readdirSync(join(ROOT, 'js/kernel')).map(f => `js/kernel/${f}`)];
  for (const f of files) assert.deepEqual(findPrivate(readFileSync(join(ROOT, f), 'utf8')), [], f);
});

test('the Syntara page: every chapter is a stop in order and the home page links to it', async () => {
  const { SYN_STOPS } = await import('../tools/build.mjs');
  const syn = out.get('syntara.html');
  let last = -1;
  for (const s of SYN_STOPS) {
    const at = syn.indexOf(`id="${s.id}" data-path="${s.path}"`);
    assert.ok(at > last, `${s.id} missing or out of order`);
    last = at;
  }
  assert.match(index, /href="syntara\.html"/);
  assert.match(syn, /test model/, 'the replay says it ran against the test model');
  assert.match(syn, /Checkpoint commit 1d25210971/);
});

test('a project with its own world opens through a portal, not a footnote link', () => {
  const home = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(home, /<a class="portal" href="syntara\.html" data-portal aria-label="Enter Syntara[^"]*">/);
  assert.doesNotMatch(home, /read the architecture/);
  const css = readFileSync(new URL('../assets/meridian.css', import.meta.url), 'utf8');
  assert.match(css, /@view-transition \{ navigation: auto; \}/);
  assert.match(css, /#syntara-h, #syn-top-h \{ view-transition-name: syntara-title; \}/);
});

test('no page links to the retired ya1creative.com domain', () => {
  const dirs = ['.', 'projects', 'writing'];
  for (const d of dirs) for (const f of readdirSync(new URL(`../${d}/`, import.meta.url)).filter(f => f.endsWith('.html')))
    assert.doesNotMatch(readFileSync(new URL(`../${d}/${f}`, import.meta.url), 'utf8'), /ya1creative/i, `${d}/${f}`);
});
