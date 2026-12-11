// The manifest's shape, enforced.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findPrivate } from './deny.mjs';
import * as M from '../data/manifest.mjs';

const all = [...M.PROJECTS, ...M.ARCHIVE];

test('slugs are unique and URL-safe', () => {
  const slugs = all.map(p => p.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const s of slugs) assert.match(s, /^[a-z0-9-]+$/);
});

test('every project has a status, domain, summary and stack; provenance is recorded', () => {
  for (const p of M.PROJECTS) {
    assert.ok(p.title && p.status && p.domain && p.summary, p.slug);
    assert.ok(Array.isArray(p.stack) && p.stack.length, `${p.slug}: stack`);
    assert.ok(p.provenance, `${p.slug}: provenance (where the description was verified)`);
  }
});

test('featured projects are ordered 1..n with three highlights; the rest have a one-liner', () => {
  const featured = M.PROJECTS.filter(p => p.featured).map(p => p.featured).sort((a, b) => a - b);
  assert.deepEqual(featured, featured.map((_, i) => i + 1));
  for (const p of M.PROJECTS) {
    if (p.featured) assert.equal(p.highlights?.length, 3, p.slug);
    else assert.ok(p.line && p.line.length < 110, `${p.slug}: line`);
  }
});

test('archive covers every requested entry; unpublished ones are hidden, not invented', () => {
  const titles = M.ARCHIVE.map(a => a.title);
  for (const t of ['LUCID', 'WILTED', 'CRYSTAL', 'Audrey', 'Agency', 'MelaninOS', 'Akan-OS', 'TWI-λ']) assert.ok(titles.includes(t), t);
  for (const a of M.ARCHIVE) assert.ok(a.hidden ? !a.summary : a.summary, a.slug);
});

test('sources are https URLs or site-relative pages', () => {
  for (const p of M.PROJECTS) for (const s of p.sources ?? []) {
    assert.match(s.href, /^(https:\/\/|[\w-]+(\/[\w-]+)*\.html(#[\w-]+)?$)/, `${p.slug}: ${s.href}`);
    assert.ok(['repo', 'site', 'article', 'page'].includes(s.kind), `${p.slug}: kind ${s.kind}`);
  }
});

test('no markup in manifest prose', () => {
  assert.doesNotMatch(JSON.stringify([M.SITE, M.PROJECTS, M.ARCHIVE, M.SERVICES, M.EXPERIENCE]), /<[a-z/!]/i);
});

test('privacy tripwire: no private planning details in the manifest', () => {
  assert.deepEqual(findPrivate(JSON.stringify(M)), []);
});
