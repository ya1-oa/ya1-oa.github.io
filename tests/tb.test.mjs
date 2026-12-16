// TRIPLE BLACK: the console, the places, the characters, the content.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { TB, LINES, STATIONS, VENUES, SIGNAL, CALLS, ARCHIVE, TRANSMISSIONS, SUBLEVEL_KEY, POSTERS, TREATMENTS, RESOURCES } from '../data/tripleblack.mjs';
import { PLACES, OBJECTS } from '../data/tb-world.mjs';
import { encode, decode } from '../js/tb/cipher.mjs';
import { renderSubway } from '../js/tb/subway.mjs';
import { generate } from '../tools/build.mjs';
import { findPrivate } from './deny.mjs';
import { WALK } from '../tools/tb-pages.mjs';

const ids = new Set(STATIONS.map(s => s.id));
const vids = new Set(VENUES.map(v => v.id));
const slugs = new Set(ARCHIVE.map(a => a.slug));
const out = generate();
const pageOf = id => out.get(id === 'central' ? '3blak/index.html' : `3blak/${id}.html`);
import WALLS from '../js/tb/walls.mjs';
const placesSrc = readFileSync(new URL('../js/tb/places.mjs', import.meta.url), 'utf8');

test('every station is on a line, every line starts at Central, every stop exists', () => {
  for (const l of LINES) { assert.equal(l.stops[0], 'central', l.id); for (const s of l.stops) assert.ok(ids.has(s), `${l.id}: ${s}`); }
  for (const s of STATIONS) assert.ok(LINES.some(l => l.stops.includes(s.id)), `${s.id} is on a line`);
});

test('the built places are 3D; every other place is a flat page', () => {
  for (const id of [...ids, ...vids]) {
    const h = pageOf(id);
    assert.ok(h, id);
    assert.match(h, /href="\/index\.html"/, `${id}: the surface`);
    if (WALK.includes(id)) {
      assert.match(h, new RegExp(`<body class="tbc" data-place="${id}">`), `${id}: console`);
      assert.match(h, /class="con-canvas"/, `${id}: view`);
      assert.match(h, /<article class="tv" id="text"/, `${id}: text version`);
      assert.ok(PLACES[id]?.look, `${id}: look`);
      assert.match(placesSrc, new RegExp(`(^|\\s)'?${id}'?(\\(E|: \\(E)`, 'm'), `${id}: a 3D build`);
    } else {
      assert.match(h, /<link rel="stylesheet" href="\/assets\/tb-flat\.css(\?v=[0-9a-f]+)?">/, `${id}: flat styles`);
      assert.match(h, /<script type="module" src="\/js\/tb\/world\.mjs(\?v=[0-9a-f]+)?">/, `${id}: flat runtime`);
      assert.match(h, /<main id="main">/, `${id}: main`);
      assert.match(h, /id="here"/, `${id}: content`);
      assert.doesNotMatch(h, /con-canvas/, `${id}: not a console`);
    }
  }
  assert.ok(out.get(`3blak/x/${SUBLEVEL_KEY}.html`));
});

test('nothing on the underground leads nowhere', () => {
  const idsIn = h => new Set([...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  const file = p => p.endsWith('/') ? `${p.slice(1)}index.html` : p.slice(1);
  for (const [path, h] of out) {
    if (!path.endsWith('.html')) continue;
    for (const m of h.matchAll(/\shref="(\/3blak\/[^"#]*)(?:#([^"]+))?"/g)) {
      const target = out.get(file(m[1]));
      assert.ok(target, `${path}: ${m[1]} exists`);
      if (m[2]) assert.ok(idsIn(target).has(m[2]), `${path}: ${m[1]}#${m[2]} exists`);
    }
  }
});

test('every textured surface has its texture file', () => {
  const names = [...placesSrc.matchAll(/poster\(W, '([a-z0-9]+)'/g)].map(m => m[1]);
  for (const n of new Set(names)) assert.ok(existsSync(new URL(`../3blak/tex/${n}.jpg`, import.meta.url)), n);
});

test('everything you can click or ask about leads somewhere real', () => {
  const objIds = [...placesSrc.matchAll(/obj\('([a-z0-9-]+)'/g)].map(m => m[1]);
  for (const o of objIds) assert.ok(OBJECTS[o], `object ${o} in a 3D place`);
  for (const [id, P] of Object.entries(PLACES)) {
    assert.ok(ids.has(id) || vids.has(id), `place ${id}`);
    for (const o of P.objects) assert.ok(OBJECTS[o] || /^tx-0[1-6]$/.test(o), `${id}: object ${o}`);
    for (const p of P.people) {
      assert.match(placesSrc, new RegExp(`(npc\\(W, |\\[)${p.npc}, '`), `${id}: ${p.name} stands somewhere`);
      for (const [q, a, then] of p.topics) {
        assert.ok(q.endsWith('?') || q.endsWith('.'), `${p.name}: ${q}`);
        assert.ok(a.length < 260, `${p.name} keeps it short`);
        if (then) assert.ok(then === 'travel' || OBJECTS[then] || (then.startsWith('venue:') && vids.has(then.slice(6))), `${p.name} → ${then}`);
      }
    }
  }
  for (const o of Object.values(OBJECTS)) {
    if (o.keys && o.keys !== 'all') for (const k of o.keys) assert.ok(RESOURCES[k] || CALLS[k], `${o.title}: ${k}`);
    if (o.slugs) for (const s of o.slugs) assert.ok(slugs.has(s), `${o.title}: ${s}`);
    if (o.to) assert.ok(ids.has(o.to), o.title);
  }
});

test('venues are teasers: staff say nothing beyond the title, the mood and the question', () => {
  const allowed = new Set(['id', 'name', 'at', 'place', 'color', 'sound', 'atmosphere', 'themes', 'question', 'status', 'describe']);
  for (const v of VENUES) {
    for (const k of Object.keys(v)) assert.ok(allowed.has(k), `${v.id}: unexpected field ${k}`);
    assert.ok(ids.has(v.at), `${v.id} lives at a real station`);
    assert.ok(v.question.endsWith('?'));
    assert.ok(WALLS[v.at].spots.some(sp => sp.go === `venue:${v.id}`), `${v.id} has a door on its platform`);
    for (const p of PLACES[v.id].people) for (const [, a] of p.topics) assert.ok(a.length < 120, `${v.id}: ${p.name} stays brief`);
  }
});

test('the signal links to real places; open calls are never dated', () => {
  for (const s of SIGNAL) {
    assert.match(s.date, /^2026-\d\d-\d\d$/);
    if (s.href.startsWith('/3blak/')) assert.ok(out.get(s.href === '/3blak/' ? '3blak/index.html' : s.href.split('#')[0].slice(1)), s.href);
  }
  for (const [k, c] of Object.entries(CALLS)) { assert.ok(ids.has(c.at), k); assert.doesNotMatch(JSON.stringify(c), /\b20\d\d\b|\bmembers?\b|\bjoined\b/i, k); }
});

test('the archive is a closed web', () => {
  for (const a of ARCHIVE) { assert.ok(a.refs.length >= 2, a.slug); for (const r of a.refs) assert.ok(slugs.has(r) || ids.has(r), `${a.slug} -> ${r}`); }
});

test('every transmission round-trips, sits in a place, and the keys spell the sublevel', () => {
  for (const t of TRANSMISSIONS) {
    assert.equal(decode(t.scheme, encode(t.scheme, t.text)).at(-1), t.text, t.n);
    assert.ok(PLACES[t.at].objects.includes(`tx-${t.n}`), `${t.n} at ${t.at}`);
  }
  assert.equal(TRANSMISSIONS.map(t => t.text.slice(-1)).join('').toLowerCase(), SUBLEVEL_KEY);
});

test('the tunnel is deterministic and moves', () => {
  const a = renderSubway(80, 24, 3), b = renderSubway(80, 24, 3), c = renderSubway(80, 24, 4.1);
  assert.deepEqual(a, b); assert.notEqual(a.dim + a.lit, c.dim + c.lit);
});

test('the identity system is complete', () => {
  assert.equal(TREATMENTS.length, 14); assert.equal(POSTERS.length, 12);
  assert.deepEqual(TB.foundations.map(f => f.name), ['ORIGIN', 'MIND', 'BODY']);
});

test('the underground stays clear of private material and invented people', () => {
  const text = [...out].filter(([k]) => k.startsWith('3blak/')).map(([, v]) => v).join('\n');
  assert.deepEqual(findPrivate(text, { underground: true }), []);
  for (const f of ['../data/tripleblack.mjs', '../data/tb-world.mjs', '../js/tb/app.mjs', '../js/tb/places.mjs', '../js/tb/engine3d.mjs', '../js/tb/sequences.mjs', '../js/tb/sound.mjs', '../js/tb/transit.mjs', '../js/tb/people.mjs', '../tools/tb-textures.py'])
    assert.deepEqual(findPrivate(readFileSync(new URL(f, import.meta.url), 'utf8'), { underground: true }), [], f);
  assert.doesNotMatch(text, /testimonial|member since|chapter president|joined in 20/i);
});

test('every place has its full wall composition, with hotspots that lead somewhere', () => {
  for (const id of [...ids, ...vids]) {
    const w = WALLS[id];
    assert.ok(w, `${id}: a wall`);
    assert.ok(existsSync(new URL(`../3blak/tex/wall-${id}.jpg`, import.meta.url)), `${id}: wall texture`);
    assert.ok(w.px > 1, `${id}: wall shape`);
    for (const sp of w.spots) {
      assert.ok(sp.u >= 0 && sp.u <= 1 && sp.v >= -0.2 && sp.v <= 1.2, `${id}: ${sp.label} on the wall`);
      const go = sp.go;
      if (go.startsWith('ride:')) assert.ok(ids.has(go.slice(5)), `${id}: ride ${go}`);
      else if (go.startsWith('venue:')) assert.ok(vids.has(go.slice(6)), `${id}: venue ${go}`);
    }
    for (const r of w.relief ?? []) assert.ok(r.d > 0 && r.r.every(Number.isFinite), `${id}: relief ${r.k}`);
  }
});

test('the console has no dossier', () => {
  for (const id of [...ids, ...vids]) assert.doesNotMatch(pageOf(id), /DOSSIER|data-act-btn="dossier"/, id);
});

test('every ride in the network is the 3D car', () => {
  const world = readFileSync(new URL('../js/tb/world.mjs', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../js/tb/app.mjs', import.meta.url), 'utf8');
  assert.match(world, /import\('\.\/ride3d\.mjs'\)/, 'flat pages board the 3D car');
  assert.match(app, /loadPlace\('car'/, '3D pages board the 3D car');
  assert.match(app, /remember\(/, 'a 3D trip to a flat stop tells the next page it already rode');
});
