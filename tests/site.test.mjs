// Checks on the generated HTML: up to date, structurally accessible, links resolve,
// no third-party scripts, and no private material.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate } from '../tools/build.mjs';
import * as M from '../data/manifest.mjs';
import { findPrivate } from './deny.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = generate();
const pages = [...out].filter(([p]) => p.endsWith('.html'));

test('committed pages match the generator (run node tools/build.mjs if this fails)', () => {
  for (const [rel, content] of out) {
    assert.ok(existsSync(join(ROOT, rel)), `${rel} missing`);
    assert.equal(readFileSync(join(ROOT, rel), 'utf8'), content, `${rel} is stale`);
  }
});

test('every page has lang, title, description, one h1, a main landmark and a skip link', () => {
  for (const [rel, html] of pages) {
    assert.match(html, /<html lang="en">/, rel);
    assert.match(html, /<title>[^<]+<\/title>/, rel);
    assert.match(html, /<meta name="description" content="[^"]+">/, rel);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${rel}: exactly one h1`);
    assert.match(html, /<main id="main"/, rel);
    assert.match(html, /class="skip"/, rel);
    assert.match(html, /<meta name="viewport"/, rel);
  }
});

test('no external scripts, stylesheets or fonts', () => {
  for (const [rel, html] of pages) {
    for (const m of html.matchAll(/<(script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)) {
      if (m[1] === 'link' && /rel="canonical"/.test(m[0])) continue;
      assert.doesNotMatch(m[2], /^(https?:)?\/\//, `${rel}: external ${m[1]} ${m[2]}`);
    }
  }
});

test('images and diagrams have text alternatives; buttons have names', () => {
  for (const [rel, html] of pages) {
    for (const img of html.matchAll(/<img\b[^>]*>/g)) assert.match(img[0], /\balt="/, rel);
    for (const d of html.matchAll(/<div class="diagram-scroll"[^>]*>/g)) assert.match(d[0], /tabindex="0"[^>]*aria-label="Diagram: [^"]+"/, rel);
    for (const b of html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)) assert.ok(b[1].replace(/<[^>]+>/g, '').trim(), `${rel}: empty button`);
  }
});

test('internal links and anchors resolve', () => {
  const ids = new Map();
  for (const [rel, html] of pages) ids.set(rel, new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])));
  for (const [rel, html] of pages) {
    for (const m of html.matchAll(/\bhref="([^"]+)"/g)) {
      const href = m[1].replace(/&amp;/g, '&');
      if (/^(https?:|mailto:)/.test(href)) continue;
      const [pathPart, hash] = href.replace(/^\//, '').split('#');
      const path = pathPart.split('?')[0];
      const target = path === '' ? rel : path;
      assert.ok(existsSync(join(ROOT, target)), `${rel}: broken link ${href}`);
      if (hash && target.endsWith('.html') && ids.has(target)) assert.ok(ids.get(target).has(hash), `${rel}: missing anchor ${href}`);
    }
  }
});

test('every project and archive entry is reachable from the plain site', () => {
  const html = pages.map(([, h]) => h).join('\n');
  for (const p of M.PROJECTS) assert.ok(html.includes(p.page ? `href="${p.slug}.html"` : `id="${p.slug}"`), p.slug);
  for (const a of M.ARCHIVE) assert.ok(html.includes(`id="${a.slug}"`), a.slug);
});

test('the home page puts résumé, proofs and contact up front, and works without JS', () => {
  const html = out.get('index.html');
  assert.match(html, /href="Yakir-Yaacov-Resume\.pdf"/);
  assert.match(html, /id="proofs"/);
  assert.match(html, /id="contact"/);
  assert.match(html, /mailto:galaxielsaga@gmail\.com/);
  // the artwork is pre-rendered, so it exists before any script runs
  assert.match(html, /<pre class="field-layer">[^<]*[|/\\-][^<]*<\/pre>/);
  // the kernel is opt-in, never a redirect
  assert.doesNotMatch(html, /http-equiv="refresh"/);
});

test('preserved assets and legacy URLs still exist', () => {
  for (const f of ['Yakir-Yaacov-Resume.pdf', 'claimetapp.html', 'selah.html', 'bluewayve.html', 'systems.html', 'hall.html', 'console.html', 'console.mjs', 'simulation.mjs', 'journal.html', 'archive.html', 'courier-evidence.html', 'writing/index.html', 's-8c877a32ae39/index.html']) {
    assert.ok(existsSync(join(ROOT, f)), f);
  }
});

test('privacy tripwire: generated pages contain no private planning details', () => {
  for (const [rel, html] of out) assert.deepEqual(findPrivate(html), [], rel);
});

test('privacy tripwire: documentation and source contain no private planning details', async () => {
  const { readdirSync } = await import('node:fs');
  const files = ['README.md', ...readdirSync(join(ROOT, 'docs')).filter(f => f.endsWith('.md')).map(f => `docs/${f}`),
    'data/manifest.mjs', 'data/articles.mjs', ...readdirSync(join(ROOT, 'js/kernel')).map(f => `js/kernel/${f}`)];
  for (const f of files) assert.deepEqual(findPrivate(readFileSync(join(ROOT, f), 'utf8')), [], f);
});
