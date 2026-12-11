import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderFrame, glyphFor, rng, createWells, sample, wellsAt } from '../js/art/field.mjs';

test('rng is deterministic and in [0, 1)', () => {
  const a = rng(42), b = rng(42);
  for (let i = 0; i < 1000; i++) {
    const x = a();
    assert.equal(x, b());
    assert.ok(x >= 0 && x < 1);
  }
});

test('frames are deterministic for the same time and seed', () => {
  assert.deepEqual(renderFrame(60, 20, 12.5), renderFrame(60, 20, 12.5));
  assert.notDeepEqual(renderFrame(60, 20, 12.5), renderFrame(60, 20, 30));
  assert.notDeepEqual(renderFrame(60, 20, 12.5, { seed: 1 }), renderFrame(60, 20, 12.5, { seed: 2 }));
});

test('frames have the requested rows, never exceed the column count, and use only the glyph set', () => {
  for (const [c, r] of [[1, 1], [24, 14], [97, 31]]) {
    const { lines, index } = renderFrame(c, r, 7);
    for (const layer of [lines, index]) {
      const rows = layer.split('\n');
      assert.equal(rows.length, r);
      for (const row of rows) {
        assert.ok(row.length <= c);
        assert.match(row, /^[ \-\\|/=.]*$/);
      }
    }
  }
});

test('the two layers never draw in the same cell', () => {
  const { lines, index } = renderFrame(80, 26, 21);
  const L = lines.split('\n'), I = index.split('\n');
  for (let r = 0; r < L.length; r++) for (let c = 0; c < 80; c++) {
    assert.ok(!((L[r][c] ?? ' ') !== ' ' && (I[r][c] ?? ' ') !== ' '), `overlap at ${r},${c}`);
  }
});

test('a frame actually contains contours (not blank, not saturated)', () => {
  const { lines, index } = renderFrame(80, 26, 40);
  const ink = (lines + index).replace(/[\s.]/g, '').length;
  assert.ok(ink > 80 && ink < 80 * 26 * 0.6, `ink ${ink}`);
});

test('glyphFor draws the tangent, perpendicular to the gradient (screen y down)', () => {
  assert.equal(glyphFor(0, 1, false), '-');   // gradient down → horizontal line
  assert.equal(glyphFor(1, 0, false), '|');   // gradient right → vertical line
  assert.equal(glyphFor(1, 1, false), '/');   // gradient down-right → line rising to the right
  assert.equal(glyphFor(1, -1, false), '\\');
  assert.equal(glyphFor(0, 1, true), '=');
});

test('wells stay inside the frame and the field is finite', () => {
  const ws = wellsAt(createWells(7), 1234.5, 1.6);
  for (const w of ws) { assert.ok(Math.abs(w.y) <= 1); assert.ok(Math.abs(w.x) <= 1.6); }
  assert.ok(Number.isFinite(sample(0, 0, 3, ws)));
});

test('terrain camera path and palette are deterministic and well-formed', async () => {
  const { cameraAt, themeAt, THEMES } = await import('../js/art/terrain.mjs');
  for (const s of [0, 0.25, 0.5, 1]) {
    const { eye, target } = cameraAt(s);
    assert.ok(eye.every(Number.isFinite) && target.every(Number.isFinite));
    assert.ok(target[2] < eye[2], 'camera looks forward along -z');
    assert.ok(eye[1] > target[1], 'camera looks down at the terrain');
    const th = themeAt(s);
    for (const k of ['low', 'mid', 'high', 'line']) assert.ok(th[k].every(v => v >= 0 && v <= 1), k);
  }
  assert.deepEqual(themeAt(0).mid.map(v => Math.round(v * 255)), [0x2f, 0xb8, 0xff]);
  assert.ok(THEMES.length >= 3);
  assert.ok(cameraAt(1).eye[2] < cameraAt(0).eye[2], 'scrolling moves the camera forward');
});

test('cosmos: every chapter forms a constellation in its own region of space', async () => {
  const { buildConstellations, chapterCenter, cameraAlong } = await import('../js/art/cosmos.mjs');
  const { SYNTARA } = await import('../data/syntara.mjs');
  const { nodes, edges } = buildConstellations(SYNTARA.chapters);
  assert.deepEqual(buildConstellations(SYNTARA.chapters), { nodes, edges }, 'deterministic');
  for (let c = 0; c < SYNTARA.chapters.length; c++) {
    const own = nodes.filter(n => n.chapter === c && n.size > 0.01);
    assert.ok(own.length > 0, `chapter ${c} has stars`);
    const centre = chapterCenter(c);
    for (const n of own) assert.ok(Math.hypot(...n.home.map((v, j) => v - centre[j])) < 12, `chapter ${c} star stays near its centre`);
  }
  const skills = SYNTARA.chapters.findIndex(c => c.id === 'skills');
  assert.equal(nodes.filter(n => n.chapter === skills).length, 568, 'one star per skill');
  for (const [a, b, al] of edges) assert.ok(nodes[a] && nodes[b] && al > 0 && al <= 1);
  const labels = nodes.filter(n => n.label).map(n => n.label).join(' ');
  for (const f of ['Quill', 'Axiom', 'Weaver', 'Verity', 'Mend', 'Checkpoint', 'L3 archive', 'gateway']) assert.ok(labels.includes(f), f);
  const a = cameraAlong(0, SYNTARA.chapters.length), z = cameraAlong(SYNTARA.chapters.length - 1, SYNTARA.chapters.length);
  assert.ok(z.eye[2] < a.eye[2], 'the flight moves forward');
});
