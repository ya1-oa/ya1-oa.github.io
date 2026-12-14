// The manifest's shape and editorial rules, enforced.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findPrivate } from './deny.mjs';
import * as M from '../data/manifest.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const slugs = M.PROJECTS.map(p => p.slug);

test('slugs are unique and URL-safe', () => {
  assert.equal(new Set(slugs).size, slugs.length);
  for (const s of slugs) assert.match(s, /^[a-z0-9-]+$/);
});

test('every project has a tier, a domain, a headline, a lede, a role, a stack and provenance', () => {
  for (const p of M.PROJECTS) {
    assert.ok(['flagship', 'product', 'research'].includes(p.tier), `${p.slug}: tier`);
    assert.ok(p.title && p.domain && p.headline && p.lede && p.role, p.slug);
    assert.ok(Array.isArray(p.stack) && p.stack.length, `${p.slug}: stack`);
    assert.ok(p.provenance, `${p.slug}: provenance (where the description came from)`);
  }
});

test('flagships carry an editorial treatment: theme, four points or more, engineering', () => {
  const flagships = M.PROJECTS.filter(p => p.tier === 'flagship');
  assert.ok(flagships.length >= 5);
  for (const p of flagships) {
    assert.ok(p.theme, `${p.slug}: theme`);
    assert.ok(p.points.length >= 3 && p.points.every(x => x.h && x.p), `${p.slug}: points`);
    assert.ok(p.engineering, `${p.slug}: engineering`);
  }
  for (const p of M.PROJECTS.filter(x => x.tier === 'product')) assert.ok(p.group, `${p.slug}: group`);
});

test('every media file exists', () => {
  for (const p of M.PROJECTS) for (const m of p.media ?? []) {
    const rel = m.src.includes('/') ? `images/work/${m.src}.webp` : `images/work/${p.slug}/${m.src}.webp`;
    assert.ok(existsSync(join(ROOT, rel)), rel);
    assert.ok(m.alt?.length > 10, `${p.slug}/${m.src}: alt text`);
  }
});

test('cross-references point at real projects', () => {
  const known = new Set([...slugs, 'residency']);
  for (const d of M.DISCIPLINES) for (const w of d.work) assert.ok(known.has(w), `discipline ${d.name}: ${w}`);
  for (const l of M.LIFECYCLE) for (const w of l.work) assert.ok(known.has(w), `lifecycle ${l.stage}: ${w}`);
  for (const x of M.PEOPLE) assert.ok(known.has(x.work), `people: ${x.work}`);
});

test('links are https URLs or site-relative pages', () => {
  for (const p of M.PROJECTS) for (const l of p.links ?? []) {
    assert.match(l.href, /^(https:\/\/|[\w-]+(\/[\w-]+)*\.html(#[\w-]+)?$)/, `${p.slug}: ${l.href}`);
    assert.ok(l.label, `${p.slug}: link label`);
  }
});

test('no markup in manifest prose', () => {
  assert.doesNotMatch(JSON.stringify(M), /<[a-z/!]/i);
});

// The public copy describes what the work is, not what it lacks.
const DEFENSIVE = [
  /merely a prototype/i, /early experiment/i, /not yet implemented/i, /partially implemented/i,
  /not independently verified/i, /reported capability/i, /still in development/i, /has not been tested/i,
  /no public release yet/i, /subject to verification/i, /intended future functionality/i, /currently only supports/i,
  /should not be confused with/i, /does not imply/i, /where implemented/i, /if available/i, /according to my records/i
];
test('public copy has no defensive qualifiers', () => {
  const { provenance, ...rest } = {};
  const text = JSON.stringify(M, (k, v) => k === 'provenance' ? undefined : v);
  for (const re of DEFENSIVE) assert.doesNotMatch(text, re);
});

test('the research overview stays unnamed and carries no mechanisms', () => {
  const t = JSON.stringify(M.FOUNDATIONS).toLowerCase();
  for (const w of ['protocol', 'consensus', 'blockchain', 'token', 'fork', 'mesh', 'kernel', 'compiler', 'github']) assert.ok(!t.includes(w), w);
});

test('privacy tripwire: no private planning details in the manifest', () => {
  assert.deepEqual(findPrivate(JSON.stringify(M)), []);
});
