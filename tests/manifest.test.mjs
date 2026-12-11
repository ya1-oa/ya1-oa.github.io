// The manifest is the evidence policy in executable form.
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

test('every entry has a known stage and evidence level', () => {
  for (const p of all) {
    assert.ok(Object.hasOwn(M.STAGES, p.stage), `${p.slug}: stage ${p.stage}`);
    assert.ok(Object.hasOwn(M.EVIDENCE, p.evidence), `${p.slug}: evidence ${p.evidence}`);
    assert.ok(p.title && p.summary && p.domain, `${p.slug}: title/summary/domain`);
  }
});

test('engineering projects carry an evidence note, stack and limits', () => {
  for (const p of M.PROJECTS) {
    assert.ok(p.evidenceNote, `${p.slug}: evidenceNote`);
    assert.ok(Array.isArray(p.stack) && p.stack.length, `${p.slug}: stack`);
    assert.ok(Array.isArray(p.limits) && p.limits.length, `${p.slug}: limits — every claim states what it does not claim`);
    assert.ok(Array.isArray(p.sources), `${p.slug}: sources array`);
  }
});

test('"public" evidence means a public source is actually linked', () => {
  for (const p of M.PROJECTS.filter(p => p.evidence === 'public')) {
    assert.ok(p.sources.some(s => s.kind === 'repo' || s.kind === 'page'), `${p.slug}: public evidence needs a repo or playable page`);
  }
});

test('"inspected" evidence names the date it was inspected', () => {
  for (const p of M.PROJECTS.filter(p => p.evidence === 'inspected')) assert.match(p.evidenceNote, /\d{4}-\d{2}-\d{2}/, p.slug);
});

test('unrecovered entries do not describe invented detail', () => {
  for (const a of M.ARCHIVE.filter(a => a.evidence === 'unrecovered')) {
    assert.match(a.summary, /not (yet )?been recovered|No design record|holds the name/i, a.slug);
  }
});

test('archive covers every requested research entry', () => {
  const titles = M.ARCHIVE.map(a => a.title);
  for (const t of ['LUCID', 'WILTED', 'CRYSTAL', 'Audrey', 'Agency', 'MelaninOS', 'Akan-OS', 'TWI-λ']) assert.ok(titles.includes(t), t);
});

test('sources are absolute https URLs or site-relative pages', () => {
  for (const p of M.PROJECTS) for (const s of p.sources) {
    assert.match(s.href, /^(https:\/\/|[\w-]+(\/[\w-]+)*\.html(#[\w-]+)?$)/, `${p.slug}: ${s.href}`);
    assert.ok(['repo', 'site', 'article', 'page'].includes(s.kind), `${p.slug}: kind ${s.kind}`);
  }
});

test('no markup in manifest prose', () => {
  const strings = JSON.stringify([M.SITE, M.PROJECTS, M.ARCHIVE, M.SERVICES, M.EXPERIENCE]);
  assert.doesNotMatch(strings, /<[a-z/!]/i);
});


test('privacy tripwire: no private planning details in the manifest', () => {
  const strings = JSON.stringify(M);
  assert.deepEqual(findPrivate(strings), []);
});

