// TRIPLE BLACK: the network, the archive, the transmissions and the renderers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TB, LINES, STATIONS, ARCHIVE, TRANSMISSIONS, SUBLEVEL_KEY, POSTERS, TREATMENTS, RESOURCES } from '../data/tripleblack.mjs';
import { encode, decode } from '../js/tb/cipher.mjs';
import { renderSubway } from '../js/tb/subway.mjs';
import { asciiInsignia, MASKS, coverage } from '../js/tb/insignia.mjs';
import { generate } from '../tools/build.mjs';
import { findPrivate } from './deny.mjs';

const ids = new Set(STATIONS.map(s => s.id));
const slugs = new Set(ARCHIVE.map(a => a.slug));
const out = generate();

test('every station is on a line, every line starts at Central, every stop exists', () => {
  for (const l of LINES) {
    assert.equal(l.stops[0], 'central', l.id);
    for (const s of l.stops) assert.ok(ids.has(s), `${l.id}: ${s}`);
  }
  for (const s of STATIONS) assert.ok(LINES.some(l => l.stops.includes(s.id)), `${s.id} is on a line`);
});

test('every station has a page, a sign, doors and the map; the sublevel exists', () => {
  for (const s of STATIONS) {
    const path = s.id === 'central' ? '3blak/index.html' : `3blak/${s.id}.html`;
    const h = out.get(path);
    assert.ok(h, path);
    assert.match(h, /class="tb-map is-land"/, `${path}: map`);
    assert.match(h, /class="tb-strips"/, `${path}: phone line diagrams`);
    assert.match(h, /href="\/index\.html"/, `${path}: a way back to the surface`);
  }
  assert.ok(out.get(`3blak/x/${SUBLEVEL_KEY}.html`));
});

test('the archive is a closed web: every reference resolves to an entry or a station', () => {
  for (const a of ARCHIVE) {
    assert.ok(a.refs.length >= 2, `${a.slug} links onward`);
    for (const r of a.refs) assert.ok(slugs.has(r) || ids.has(r), `${a.slug} -> ${r}`);
  }
  for (const s of STATIONS) for (const b of s.blocks) {
    if (b.kind === 'refs' && b.slugs !== 'all') for (const r of b.slugs) assert.ok(slugs.has(r), `${s.id} refs ${r}`);
    if (b.kind === 'resources') for (const k of b.keys) assert.ok(RESOURCES[k]?.u.startsWith('https://'), `${s.id} resource ${k}`);
  }
});

test('every transmission round-trips, lives at a real station, and the keys spell the sublevel', () => {
  for (const t of TRANSMISSIONS) {
    const steps = decode(t.scheme, encode(t.scheme, t.text));
    assert.equal(steps.at(-1), t.text, `${t.n} ${t.scheme}`);
    assert.ok(steps.length > 3, `${t.n} decodes in steps`);
    assert.ok(ids.has(t.at), `${t.n} at ${t.at}`);
    assert.match(out.get(t.at === 'central' ? '3blak/index.html' : `3blak/${t.at}.html`), new RegExp(`data-tx="${t.n}"`));
  }
  assert.equal(TRANSMISSIONS.map(t => t.text.slice(-1)).join('').toLowerCase(), SUBLEVEL_KEY);
});

test('the tunnel is deterministic, fills the frame, and moves', () => {
  const a = renderSubway(80, 24, 3), b = renderSubway(80, 24, 3), c = renderSubway(80, 24, 4.1);
  assert.deepEqual(a, b);
  assert.notEqual(a.dim + a.lit, c.dim + c.lit);
  for (const layer of ['dim', 'lit', 'neon']) {
    const rows = a[layer].split('\n');
    assert.equal(rows.length, 24); assert.ok(rows.every(r => r.length === 80), layer);
  }
  assert.match(a.lit, /[#%@]/, 'rails or lamps are lit');
  assert.match(a.neon, /\S/, 'the line strip glows');
});

test('the insignia renders as text and covers its own centre', () => {
  for (const k of ['s', 'm', 'l']) assert.equal(MASKS[k].core.length, MASKS[k].rows);
  const art = asciiInsignia('m');
  assert.ok(art.split('\n').length === MASKS.m.rows && /[@#%]/.test(art));
  assert.ok(coverage(0.5, 0.4) > 0.5, 'the profile is solid near the middle');
  assert.equal(coverage(0.01, 0.99), 0, 'the corner is empty');
});

test('the identity system is complete: 14 treatments, 12 posters, three foundations', () => {
  assert.equal(TREATMENTS.length, 14);
  assert.equal(POSTERS.length, 12);
  assert.equal(new Set(POSTERS.map(p => p.kind)).size, 12, 'every poster has its own composition');
  assert.deepEqual(TB.foundations.map(f => f.name), ['ORIGIN', 'MIND', 'BODY']);
});

test('the underground stays clear of private material and invented members', () => {
  const text = [...out].filter(([k]) => k.startsWith('3blak/')).map(([, v]) => v).join('\n');
  assert.deepEqual(findPrivate(text), []);
  assert.deepEqual(findPrivate(JSON.stringify({ STATIONS, ARCHIVE, TRANSMISSIONS })), []);
  assert.doesNotMatch(text, /member since|chapter president|joined in 20/i);
});
