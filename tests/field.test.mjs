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

test('replay: run data is self-consistent and the scene follows it', async () => {
  const { RUN } = await import('../data/syntara.mjs');
  const { nodeState, totalsAt, weaverCall, runAt, LAYOUT, EDGES, STOPS } = await import('../js/art/runscene.mjs');
  const { SKILL_SOURCES, PROVIDERS } = await import('../data/syntara.mjs');
  assert.equal(LAYOUT.verify, LAYOUT.review, 'Verity is one station: its two passes share it');
  assert.equal(SKILL_SOURCES.builtin.length + SKILL_SOURCES.upstream.reduce((s, [, n]) => s + n, 0), RUN.skills.total, 'sources add up to 568');
  assert.ok(SKILL_SOURCES.builtin.includes(RUN.skills.activated), 'the activated skill is a built-in one');
  assert.equal(PROVIDERS.cloud.length + PROVIDERS.local.length + 1, 9, 'nine provider kinds');
  assert.deepEqual([4.4, 4.55, 4.7, 4.85, 5.0, 5.2].map(weaverCall), [-1, 0, 1, 2, 3, -1], "Weaver's 4 calls in order");
  const c = RUN.checks;
  assert.equal(c.passed + c.failed + c.skipped + c.unsupported + c.notApplicable, 12, '12 checks');
  for (const ph of RUN.phases) assert.ok(STOPS.includes(ph.id), `${ph.id} is a stop`);
  assert.deepEqual(STOPS.filter(id => RUN.phases.some(ph => ph.id === id)), RUN.phases.map(ph => ph.id), 'the run reads in order');
  // Each part is explained before the run uses it, and explaining it never moves the run.
  for (const [part, user] of [['confluence', 'contract'], ['skills', 'quill'], ['skillvm', 'quill'], ['models', 'axiom']]) assert.ok(STOPS.indexOf(part) < STOPS.indexOf(user), `${part} before ${user}`);
  assert.equal(runAt(STOPS.indexOf('skills')), runAt(STOPS.indexOf('dispatch')), 'the run holds while skills are explained');
  assert.equal(runAt(STOPS.indexOf('models')), runAt(STOPS.indexOf('quill')), 'the run holds while the gateway is explained');
  assert.equal(runAt(STOPS.indexOf('checkpoint')), 8);
  for (let p = 0; p < STOPS.length - 1; p += 0.25) assert.ok(runAt(p + 0.25) >= runAt(p), 'the run never goes backwards');
  for (const n of RUN.nodes) assert.ok(LAYOUT[n.id], n.id);
  for (const [a, b] of EDGES) assert.ok(LAYOUT[a] && LAYOUT[b]);
  // Calls in the graph captions add up to the run's total of 6.
  const calls = RUN.nodes.reduce((s, n) => s + Number((n.result.match(/(\d+) call/) || [0, 0])[1]), 0);
  assert.equal(calls, 6);
  const end = totalsAt(99);
  assert.deepEqual(end, { modelCalls: 6, toolCalls: 4, checks: 12, done: true });
  assert.deepEqual(totalsAt(0), { modelCalls: 0, toolCalls: 0, checks: 0, done: false });
  assert.equal(nodeState('mend', 99), 'skipped');
  assert.equal(nodeState('mend', 0), 'planned');
  assert.equal(nodeState('weaver', 4.7), 'running');
  assert.equal(nodeState('weaver', 5), 'done');
  assert.equal(totalsAt(5).modelCalls, 5, 'at the Weaver stop, Axiom 1 + Weaver 4');
  assert.equal(totalsAt(6).checks, 12, 'at the Verify stop, all 12 checks are in');
  assert.equal(nodeState('quill', 5), 'done');
  // Every timestamped row is inside the run's one second of logging.
  for (const ph of RUN.phases) for (const [t] of ph.log) if (t) assert.match(t, /^03:01:4[56] PM$/);
});

test('portal tunnel is deterministic, uses the terrain ramp, and floods when warping', async () => {
  const { renderTunnel, RAMP } = await import('../js/art/tunnel.mjs');
  const a = renderTunnel(80, 24, 1.5), b = renderTunnel(80, 24, 1.5);
  assert.deepEqual(a, b);
  const rows = a.dim.split('\n');
  assert.equal(rows.length, 24);
  assert.ok(rows.every(r => r.length === 80));
  const glyphs = new Set((a.dim + a.lit).replace(/\n/g, ''));
  assert.ok([...glyphs].every(g => RAMP.includes(g)), 'only ramp characters');
  const full = renderTunnel(80, 24, 1.5, { fill: 0.6 });
  const ink = s => s.replace(/[\s.]/g, '').length;
  assert.ok(ink(full.dim + full.lit) > ink(a.dim + a.lit) * 1.1, 'warp fills the frame');
});
