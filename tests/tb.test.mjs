// TRIPLE BLACK: the network, the scenes, the venues, the archive, the transmissions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TB, LINES, STATIONS, VENUES, SIGNAL, CALLS, ARCHIVE, TRANSMISSIONS, SUBLEVEL_KEY, POSTERS, TREATMENTS, RESOURCES } from '../data/tripleblack.mjs';
import { encode, decode } from '../js/tb/cipher.mjs';
import { renderSubway } from '../js/tb/subway.mjs';
import { generate } from '../tools/build.mjs';
import { findPrivate } from './deny.mjs';

const ids = new Set(STATIONS.map(s => s.id));
const vids = new Set(VENUES.map(v => v.id));
const slugs = new Set(ARCHIVE.map(a => a.slug));
const out = generate();
const pageOf = id => out.get(id === 'central' ? '3blak/index.html' : `3blak/${id}.html`);
const scenes = Object.fromEntries(await Promise.all([...ids, ...vids].map(async id => [id, (await import(`../js/tb/scenes/${id}.mjs`)).default])));

test('every station is on a line, every line starts at Central, every stop exists', () => {
  for (const l of LINES) {
    assert.equal(l.stops[0], 'central', l.id);
    for (const s of l.stops) assert.ok(ids.has(s), `${l.id}: ${s}`);
  }
  for (const s of STATIONS) assert.ok(LINES.some(l => l.stops.includes(s.id)), `${s.id} is on a line`);
});

test('every station and venue page opens on its scene and carries the map and a way back up', () => {
  for (const id of [...ids, ...vids]) {
    const h = pageOf(id);
    assert.ok(h, id);
    assert.match(h, new RegExp(`class="tb-scene" id="scene" data-scene="${id}"`), `${id}: scene`);
    assert.match(h, /aria-label="[^"]+Use the left and right arrow keys/, `${id}: scene is described for screen readers`);
    assert.match(h, /class="tb-map is-land"/, `${id}: map`);
    assert.match(h, /href="\/index\.html"/, `${id}: the surface`);
    assert.match(h, /<canvas class="tb-transit"/, `${id}: the train`);
  }
  assert.ok(out.get(`3blak/x/${SUBLEVEL_KEY}.html`));
});

test('every hotspot in every scene goes somewhere real', () => {
  for (const [id, sc] of Object.entries(scenes)) {
    const h = pageOf(id);
    assert.ok(sc.spots.length >= 3, `${id} has hotspots`);
    for (const s of sc.spots) {
      if (s.go.startsWith('#')) assert.match(h, new RegExp(`id="${s.go.slice(1)}"`), `${id} → ${s.go}`);
      else if (s.go.startsWith('ride:')) assert.ok(ids.has(s.go.slice(5)), `${id} → ${s.go}`);
      else if (s.go.startsWith('venue:')) assert.ok(vids.has(s.go.slice(6)), `${id} → ${s.go}`);
      else assert.fail(`${id}: unknown hotspot target ${s.go}`);
      assert.ok(s.x >= 0 && s.x < sc.cols && s.y >= 0 && s.y < sc.rows, `${id}: ${s.label} is inside the scene`);
    }
  }
});

test('scene data is well formed: every row has every cell, every colour is in the palette', () => {
  for (const [id, sc] of Object.entries(scenes)) {
    assert.equal(sc.rows, 90, id);
    for (const layer of [sc.back, sc.front].filter(Boolean)) {
      assert.equal(layer.chars.length, sc.rows, id);
      assert.ok(layer.palette.length <= 89, `${id} palette`);
      layer.chars.forEach((r, y) => assert.equal(r.length, sc.cols, `${id} row ${y}`));
      layer.colors.forEach((r, y) => {
        const n = r.split('|').reduce((a, run) => a + parseInt(run.slice(1), 36), 0);
        assert.equal(n, sc.cols, `${id} colour row ${y}`);
      });
    }
    for (const L of sc.life) assert.equal(L.box.length, 4, `${id} ${L.kind}`);
  }
});

test('venues are teasers: a title, a place, an atmosphere, a question, a status, and nothing more', () => {
  const allowed = new Set(['id', 'name', 'at', 'place', 'color', 'sound', 'atmosphere', 'themes', 'question', 'status', 'describe']);
  for (const v of VENUES) {
    for (const k of Object.keys(v)) assert.ok(allowed.has(k), `${v.id}: unexpected field ${k}`);
    assert.ok(ids.has(v.at), `${v.id} lives at a real station`);
    assert.ok(v.question.endsWith('?'), `${v.id} asks one question`);
    assert.ok(v.themes.length <= 3 && v.atmosphere.length < 160, `${v.id} stays short`);
    assert.match(pageOf(v.at), new RegExp(`href="/3blak/${v.id}\\.html" data-enter`), `${v.id} has a door on its platform`);
  }
});

test('the signal: dated entries link to real pages; calls are never dated', () => {
  for (const s of SIGNAL) {
    assert.match(s.date, /^2026-\d\d-\d\d$/);
    if (s.href.startsWith('/3blak/')) { const [path, hash] = s.href.split('#'); const h = out.get(path === '/3blak/' ? '3blak/index.html' : path.slice(1)); assert.ok(h, s.href); if (hash) assert.match(h, new RegExp(`id="${hash}"`), s.href); }
  }
  for (const [k, c] of Object.entries(CALLS)) { assert.ok(ids.has(c.at), k); assert.doesNotMatch(JSON.stringify(c), /\b20\d\d\b|\bmembers?\b|\bjoined\b/i, k); }
});

test('the archive is a closed web: every reference resolves to an entry or a station', () => {
  for (const a of ARCHIVE) {
    assert.ok(a.refs.length >= 2, `${a.slug} links onward`);
    for (const r of a.refs) assert.ok(slugs.has(r) || ids.has(r), `${a.slug} -> ${r}`);
  }
  for (const s of STATIONS) for (const b of s.blocks) {
    if (b.kind === 'refs' && b.slugs !== 'all') for (const r of b.slugs) assert.ok(slugs.has(r), `${s.id} refs ${r}`);
    if (b.kind === 'resources') for (const k of b.keys) assert.ok(RESOURCES[k]?.u.startsWith('https://'), `${s.id} resource ${k}`);
    if (b.kind === 'calls') for (const k of b.keys) assert.ok(CALLS[k], `${s.id} call ${k}`);
  }
});

test('every transmission round-trips, lives at a real station, and the keys spell the sublevel', () => {
  for (const t of TRANSMISSIONS) {
    const steps = decode(t.scheme, encode(t.scheme, t.text));
    assert.equal(steps.at(-1), t.text, `${t.n} ${t.scheme}`);
    assert.ok(ids.has(t.at), `${t.n} at ${t.at}`);
    assert.match(pageOf(t.at), new RegExp(`data-tx="${t.n}"`));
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
});

test('the identity system is complete: 14 treatments, 12 posters, three foundations', () => {
  assert.equal(TREATMENTS.length, 14);
  assert.equal(POSTERS.length, 12);
  assert.deepEqual(TB.foundations.map(f => f.name), ['ORIGIN', 'MIND', 'BODY']);
});

test('the underground stays clear of private material and invented people', () => {
  const text = [...out].filter(([k]) => k.startsWith('3blak/')).map(([, v]) => v).join('\n');
  assert.deepEqual(findPrivate(text, { underground: true }), []);
  assert.deepEqual(findPrivate(readFileSync(new URL('../data/tripleblack.mjs', import.meta.url), 'utf8'), { underground: true }), []);
  for (const f of ['sequences.mjs', 'sound.mjs', 'scene.mjs', 'transit.mjs', 'world.mjs', 'game.mjs', 'people.mjs'])
    assert.deepEqual(findPrivate(readFileSync(new URL(`../js/tb/${f}`, import.meta.url), 'utf8'), { underground: true }), [], f);
  assert.doesNotMatch(text, /testimonial|member since|chapter president|joined in 20/i);
});
