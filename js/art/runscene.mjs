// The Syntara replay scene, rendered with PSX (js/art/psx.mjs).
//
// Each Syntara component is drawn as what it does:
//   Quill (knowledge)   a stack of pages it compiles from skills and project files
//   Axiom (structure)   a lattice: the plan's shape
//   Weaver (synthesis)  four threads, one per recorded model call, weaving the patch
//   Verity (evidence)   one station, two passes: the 12 checks, then the independent review
//   Mend (repair)       dashed and dim: skipped, because nothing failed
//   Checkpoint          a commit block
// The architecture chapters get their own stations: the skill library by source, SkillVM's
// memory layers, the model gateway's providers, the forge-dch ledger, the six decisions.
//
// Numbers and names come from data (RUN, SYNTARA, SKILL_SOURCES, PROVIDERS). Where the log does
// not say WHICH items were involved (158 skills were considered, not named), the scene shows the
// count, never a made-up selection. The sky is the real sky (HYG stars, IAU figures).

import { createPSX, perspective, lookAt, mul, model, project, flatMesh, OCTA, CUBE } from './psx.mjs';

// The page's order. Each part of Syntara is explained just before the run first uses it: the
// shape and the kernel first, skills before Quill compiles them, the model gateway before the
// first model call. The scene keeps two clocks from one scroll position:
//   run time  where the run is (1 contract … 8 checkpoint); explainer stops hold it still
//   page time which stop the camera is at, for the camera path and the chapter stations
export const STOPS = ['top', 'shape', 'confluence', 'contract', 'dispatch', 'skills', 'skillvm', 'quill', 'models', 'axiom', 'weaver', 'verify', 'review', 'checkpoint', 'dch', 'decisions'];
const RUN_AT = { top: 0, shape: 0, confluence: 0.5, contract: 1, dispatch: 2, skills: 2, skillvm: 2, quill: 3, models: 3, axiom: 4, weaver: 5, verify: 6, review: 7, checkpoint: 8, dch: 8, decisions: 8 };
const stopAt = id => STOPS.indexOf(id);

/** Run time at page time p (pure): interpolated between the stops either side. */
export function runAt(p) {
  const n = STOPS.length - 1, c = Math.max(0, Math.min(n, p)), i = Math.min(n - 1, Math.floor(c)), f = c - i;
  return RUN_AT[STOPS[i]] + (RUN_AT[STOPS[i + 1]] - RUN_AT[STOPS[i]]) * f;
}
const AT = { quill: 3, axiom: 4, weaver: 5, verify: 6, mend: 6, review: 7, checkpoint: 8 };

// Verity is one faculty that ran twice in this run, so verify and review share one station.
const VERITY = [2.6, 1.8, 0];
export const LAYOUT = {
  quill: [-10, -0.6, 0], axiom: [-6, 2.0, 0], weaver: [-2, -0.6, 0],
  verify: VERITY, review: VERITY, mend: [4.4, -3.6, -0.5], checkpoint: [8.6, -0.2, 0]
};
export const EDGES = [['quill', 'axiom'], ['axiom', 'weaver'], ['weaver', 'verify'], ['review', 'checkpoint'], ['verify', 'mend', 'skip'], ['mend', 'checkpoint', 'skip']];
const CONTRACT = [-14.5, 1.2, 0];
const TOPO_Y = 6.4;
export const STATIONS = { skills: [20, 4, -16], skillvm: [36, 3, -22], models: [52, 2, -16], dch: [66, 0, -8], decisions: [80, 0, -12] };

/** Node state at replay time t: planned, running, done or skipped (pure). */
export function nodeState(id, t) {
  const at = AT[id];
  if (t < at - 0.5) return 'planned';
  if (id === 'mend') return 'skipped';
  if (t < at - 0.15) return 'running';
  return 'done';
}

/** Running totals at replay time t, from the run's recorded numbers (pure). */
export function totalsAt(t) {
  const at = k => t >= k - 0.15;
  const calls = (at(4) ? 1 : 0) + (at(5) ? 4 : 0) + (at(7) ? 1 : 0);
  return { modelCalls: calls, toolCalls: at(5) ? 4 : 0, checks: at(6) ? 12 : 0, done: at(8) };
}

/** Which of Weaver's 4 recorded model calls is in flight at time t (0..3), or -1 (pure). */
export function weaverCall(t) {
  const u = (t - 4.5) / 0.6;
  return u < 0 || u >= 1 ? -1 : Math.floor(u * 4);
}

const P = { cyan: [0.45, 0.86, 1], violet: [0.68, 0.6, 1], green: [0.5, 0.95, 0.66], amber: [1, 0.78, 0.38], grey: [0.36, 0.4, 0.5], white: [0.92, 0.95, 1], red: [1, 0.45, 0.42] };
const dim = (c, k) => c.map(v => v * k);

// `wide`: a desktop layout, where the text panel covers the left of the canvas and the
// projection is lens-shifted right. Without it (phones), every stop is framed centred.
function camAt(t, wide = true) {
  const k = (eye, target) => ({ eye, target });
  const add = (a, b) => a.map((v, i) => v + b[i]);
  const focus = (p, off = [-2.5, 1.4, 9.5]) => k(add(p, off), add(p, [wide ? 1.2 : 0, 0, 0]));
  const aim = (p, d) => wide ? add(p, d) : p;
  const S = STATIONS;
  const KEY = {
    top: k([-4, 5, 36], [2, 0, 0]),
    shape: k([-1, 10, 46], [0, 1.5, 0]),                       // the whole map, from far out
    confluence: k([-13, 6.5, 19], [-7, 4.2, 0]),               // the kernel: contract and topologies
    contract: focus(CONTRACT, [-2, 1.2, 8.5]),
    dispatch: k([1, 7.4, 19], [1, 5.6, 0]),                    // the topology arc
    quill: focus(LAYOUT.quill), axiom: focus(LAYOUT.axiom), weaver: focus(LAYOUT.weaver),
    verify: focus(VERITY), review: focus(VERITY, [1.5, 3.4, 8.5]),   // verify, then review from above
    checkpoint: focus(LAYOUT.checkpoint),
    skills: k(add(S.skills, [-6, 2, 15]), aim(S.skills, [0.8, 0, 0])), skillvm: k(add(S.skillvm, [-7, 3, 12]), add(S.skillvm, [0, 1, 0])),
    models: k(add(S.models, [-6, 2, 14]), S.models), dch: k(add(S.dch, wide ? [-6, 3, 11] : [-3, 3, 13]), aim(S.dch, [-2, 0, 0])),
    decisions: k(add(S.decisions, wide ? [-8, 4, 19] : [-2, 4, 19]), aim(S.decisions, [-1.6, 0.6, 0]).map((v, i) => i === 2 && !wide ? v - 1.5 : v))
  };
  const keys = STOPS.map(id => KEY[id]);
  const n = keys.length - 1, c = Math.max(0, Math.min(n, t)), i = Math.min(n - 1, Math.floor(c)), f = c - i, s = f * f * (3 - 2 * f);
  const lerp = (a, b) => a.map((v, j) => v + (b[j] - v) * s);
  return { eye: lerp(keys[i].eye, keys[i + 1].eye), target: lerp(keys[i].target, keys[i + 1].target) };
}

function radec(ra, dec) {
  const a = (ra * Math.PI) / 180, d = (dec * Math.PI) / 180;
  return [Math.cos(d) * Math.cos(a), Math.sin(d), -Math.cos(d) * Math.sin(a)];
}
function bvColour(bv) {
  if (bv < 0) return [0.7, 0.8, 1];
  if (bv < 0.4) return [0.88, 0.92, 1];
  if (bv < 0.8) return [1, 0.97, 0.88];
  if (bv < 1.3) return [1, 0.85, 0.62];
  return [1, 0.7, 0.5];
}
function hash(i) { let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; return ((Math.imul(h, 0xc2b2ae35) >>> 0) % 10000) / 10000; }
const slab = (hx, hy, hz) => ({ v: CUBE.v.map(p => [p[0] * hx, p[1] * hy, p[2] * hz]), f: CUBE.f });
const near = (t, i, w = 0.55) => Math.abs(t - i) < w;

/**
 * Mount the replay. opts: { t: () => continuous stop index, labels, hud(totals, t), reducedMotion,
 * stars, constellations, run, chapters (SYNTARA.chapters), sources (SKILL_SOURCES), providers (PROVIDERS) }.
 * Returns { stop } or null without WebGL2.
 */
export function mountRun(canvas, { t: getT, labels, hud, reducedMotion = false, stars = [], constellations = [], run, chapters = [], sources, providers }) {
  const psx = createPSX(canvas, { pixel: innerWidth < 700 ? 3 : 3.5 });
  if (!psx) return null;

  // ── sky ──
  const sp = [], sc = [], ss = [];
  for (const [ra, dec, mag, bv] of stars) {
    sp.push(...radec(ra, dec)); const b = Math.max(0.45, Math.min(1, (5.6 - mag) / 3.6)); sc.push(...bvColour(bv).map(v => v * b)); ss.push(mag < 0.8 ? 3 : mag < 2.6 ? 2 : 1);
  }
  const sky = psx.points(new Float32Array(sp), new Float32Array(sc), new Float32Array(ss));
  let segs = 0; for (const c of constellations) for (const l of c.lines) segs += l.length - 1;
  const cl = psx.lines(Math.max(1, segs));
  for (const c of constellations) for (const l of c.lines) for (let k = 0; k < l.length - 1; k++) {
    const a = radec(...l[k]).map(v => v * 900), b = radec(...l[k + 1]).map(v => v * 900);
    cl.pos.set([...a, ...b], cl.count * 6); cl.col.set([0.06, 0.08, 0.13, 0.06, 0.08, 0.13], cl.count * 6); cl.count++;
  }

  // ── meshes, cached by colour ──
  const cache = {};
  const meshOf = (name, geom, colour) => { const k = name + colour.join(); return cache[k] ??= psx.mesh(flatMesh(geom, () => colour)); };
  const octa = c => meshOf('o', OCTA, c), cube = c => meshOf('c', CUBE, c);
  const page = c => meshOf('p', slab(0.5, 0.035, 0.36), c);
  const plate = c => meshOf('l', slab(3.2, 0.04, 2.2), c);
  const card = c => meshOf('k', slab(0.42, 0.3, 0.03), c);
  const pillar = c => meshOf('m', slab(0.55, 2.2, 0.55), c);
  const L = psx.lines(1200);                      // one dynamic line buffer, refilled per frame
  const seg = (a, b, c) => { if (L.count >= 1200) return; L.pos.set([...a, ...b], L.count * 6); L.col.set([...c, ...c], L.count * 6); L.count++; };
  const ring = (cx, r, c, n = 24, from = 0, to = 1, axis = 'y') => {
    for (let i = 0; i < n; i++) {
      const a0 = (from + (to - from) * i / n) * Math.PI * 2, a1 = (from + (to - from) * (i + 1) / n) * Math.PI * 2;
      const p = a => axis === 'y' ? [cx[0] + Math.cos(a) * r, cx[1], cx[2] + Math.sin(a) * r] : [cx[0] + Math.cos(a) * r, cx[1] + Math.sin(a) * r, cx[2]];
      seg(p(a0), p(a1), c);
    }
  };

  // ── the skill library, laid out by source ──
  // One cluster per source: Syntara's 15 built-in skills in the centre, each upstream repository
  // around it, its size from its real skill count.
  const groups = sources ? [{ name: 'built-in', count: sources.builtin.length, builtin: true }, ...sources.upstream.map(([name, count]) => ({ name, count }))] : [];
  const total = groups.reduce((s, g) => s + g.count, 0);
  const sk = STATIONS.skills;
  const cp = new Float32Array(total * 3), cc = new Float32Array(total * 3), cs = new Float32Array(total).fill(1);
  let activatedIndex = -1, idx = 0;
  groups.forEach((g, gi) => {
    const ang = gi === 0 ? 0 : (gi - 1) / (groups.length - 1) * Math.PI * 2;
    const ringR = gi === 0 ? 0 : 2.7 + (gi % 2) * 0.7;
    g.centre = [sk[0] + Math.cos(ang) * ringR, sk[1] + Math.sin(ang) * ringR * 0.55, sk[2] + Math.sin(ang) * ringR * 0.6];
    g.radius = 0.22 + 0.16 * Math.cbrt(g.count);
    for (let k = 0; k < g.count; k++, idx++) {
      const u = hash(idx * 3 + 1), v = hash(idx * 3 + 2), w = Math.cbrt(hash(idx * 3 + 3));
      const th = u * Math.PI * 2, ph = Math.acos(2 * v - 1), r = g.radius * w;
      cp.set([g.centre[0] + r * Math.sin(ph) * Math.cos(th), g.centre[1] + r * Math.cos(ph), g.centre[2] + r * Math.sin(ph) * Math.sin(th)], idx * 3);
      const c = g.builtin ? P.green : dim(P.cyan, 0.55 + 0.25 * hash(idx));
      cc.set(c, idx * 3);
      if (g.builtin && sources.builtin[k] === run.skills.activated) activatedIndex = idx;
      if (g.builtin) cs[idx] = 2;
    }
  });
  const cloud = total ? psx.points(cp, cc, cs, true) : null;

  // ── labels: HTML spans placed at projected points, snapped to the pixel grid ──
  const spans = new Map();
  const label = (key, text, cls = '') => { if (!labels) return null; if (!spans.has(key)) { const s = document.createElement('span'); labels.append(s); spans.set(key, s); } const s = spans.get(key); if (s.className !== cls) s.className = cls; if (s.textContent !== text) s.textContent = text; return s; };
  const place = (s, xy, show) => { if (!s) return; s.style.opacity = show && xy ? '1' : '0'; if (show && xy) { const px = 3.5; s.style.transform = `translate(${Math.round(xy[0] / px) * px + 12}px, ${Math.round(xy[1] / px) * px - 8}px)`; } };
  const tag = (key, text, cls, pos, show, vp, W, H) => place(label(key, text, cls), show ? project(vp, pos, W, H) : null, show);

  let time = 0, last = 0, raf = 0, stopped = false, smooth = getT(), dirty = true;
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = e => { if (e.pointerType === 'touch') return; look.tx = (e.clientX / innerWidth) * 2 - 1; look.ty = (e.clientY / innerHeight) * 2 - 1; dirty = true; };
  addEventListener('pointermove', onMove, { passive: true });
  const onScroll = () => { dirty = true; };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);

  const adrs = chapters.find(c => c.id === 'decisions')?.adrs?.map(a => a[0]) ?? [];
  const vmRows = chapters.find(c => c.id === 'skillvm')?.diagram?.filter(r => /^L\d/.test(r)).map(r => r.split(/\s{2,}/).slice(0, 2).join(' · ')) ?? [];

  function render(dt) {
    const target = getT();
    if (reducedMotion) smooth = target; else { time += dt; smooth += (target - smooth) * Math.min(1, dt * 3); }
    look.x += (look.tx - look.x) * 0.06; look.y += (look.ty - look.y) * 0.06;
    const p = smooth, t = runAt(p), T = reducedMotion ? 0 : time;   // page time, run time
    const W = canvas.clientWidth, H = canvas.clientHeight, aspect = W / H, narrow = aspect < 0.9;
    const wide = !narrow && W > 900;
    const cam = camAt(p, wide);
    const eye = [cam.eye[0] + look.x * 0.8 + (narrow ? 2 : 0), cam.eye[1] - look.y * 0.5, cam.eye[2] + (narrow ? 10 : 0)];
    const view = lookAt(eye, cam.target);
    const proj = perspective(narrow ? 1.1 : 0.85, aspect, 0.1, 1200);
    if (wide) proj[8] = -0.36;                                   // text panel on the left: focus sits right
    const vp = mul(proj, view);
    const viewRot = view.slice(); viewRot[12] = viewRot[13] = viewRot[14] = 0;
    const sun = [-0.6, 0.45, 0.5];

    psx.begin({ vp: mul(proj, viewRot), sun, fog: [0.01, 0.012, 0.025], fogFar: 2000, clear: [0.008, 0.01, 0.02] });
    psx.drawPoints(sky, { sky: true });
    psx.draw(cl, { mode: 'lines', emit: 1, depthTest: false, additive: true });
    psx.setView(vp, 260);
    L.count = 0;
    const show = (key, text, cls, pos, on) => tag(key, text, cls, pos, on, vp, W, H);
    const st = id => nodeState(id, t);
    const lit = (id, c) => st(id) === 'planned' ? dim(P.grey, 0.7) : st(id) === 'skipped' ? dim(P.grey, 0.5) : c;
    const runOn = !(STOPS[Math.round(p)] in STATIONS);              // the run's labels give way to the chapters

    // Contract: the request, compiled before any model is called.
    const ct = [CONTRACT[0], CONTRACT[1] + Math.sin(T * 1.2) * 0.05, CONTRACT[2]];
    psx.draw(card(t > 0.6 ? P.white : P.grey), { modelM: model(ct, 1.4, 0.35, 0), emit: t > 0.6 ? 0.5 : 0.1 });
    show('contract', 'TaskContract', 'lbl lbl-done', [ct[0] - 0.6, ct[1] + 0.8, ct[2]], near(t, 1, 0.8));
    if (t > 0.6 && t < 3.4) seg([ct[0] + 0.6, ct[1], ct[2]], LAYOUT.quill, dim(P.white, 0.4));

    // Dispatch: eight topologies on an arc; two compose this run and tie to where they act.
    run.topologies.forEach((name, k) => {
      const a = Math.PI * (0.15 + 0.7 * k / (run.topologies.length - 1));
      const p = [3 - Math.cos(a) * 8, TOPO_Y + Math.sin(a) * 1.2, -1];
      const chosen = run.chosen.includes(name), on = t > 1.5 && t < 3.6;
      if (!on) { show(`topo-${k}`, name, 'lbl-small', p, false); return; }
      psx.draw(cube(chosen && t > 1.7 ? P.cyan : dim(P.grey, 0.8)), { modelM: model(p, chosen ? 0.36 : 0.24, T * 0.6 + k, 0.4), emit: chosen ? 0.6 : 0.15 });
      show(`topo-${k}`, name, chosen ? 'lbl-small lbl-done' : 'lbl-small lbl-planned', [p[0] - 0.5, p[1] + 0.7, p[2]], true);
      if (chosen && t > 1.8) seg(p, name === 'INDEPENDENT_REVIEW' ? VERITY : LAYOUT.quill, dim(P.cyan, 0.6));
    });

    // Edges of the execution graph.
    for (const [a, b, kind] of EDGES) {
      const on = st(b) !== 'planned';
      const c = kind === 'skip' ? dim(P.grey, on ? 0.7 : 0.35) : on ? [0.55, 0.8, 1] : [0.16, 0.2, 0.28];
      const A = LAYOUT[a], B = LAYOUT[b];
      let prev = A;
      for (let s = 1; s <= 8; s++) {
        const u = s / 8, h = kind === 'skip' ? 0 : Math.sin(Math.PI * u) * 0.9;
        const p = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u + h, A[2] + (B[2] - A[2]) * u];
        if (!(kind === 'skip' && s % 2 === 0)) seg(prev, p, c);
        prev = p;
      }
    }

    // Quill: a stack of pages. Running, the pages lift as they are compiled.
    {
      const p = LAYOUT.quill, s = st('quill'), c = lit('quill', P.violet);
      for (let i = 0; i < 6; i++) {
        const lift = s === 'running' ? Math.max(0, Math.sin(T * 3 - i * 0.6)) * 0.25 : 0;
        psx.draw(page(i === 5 && s !== 'planned' ? P.white : c), { modelM: model([p[0], p[1] - 0.45 + i * 0.16 + lift, p[2]], 1, i * 0.12 + 0.3, 0), emit: s === 'done' ? 0.35 : 0.15 });
      }
      show('n-quill', s === 'planned' ? 'Quill' : `Quill · knowledge · ${s === 'running' ? 'running' : 'succeeded'}`, `lbl lbl-${s}`, [p[0] - 0.4, p[1] + 1.1, p[2]], t > 2.4 && runOn);
    }

    // Axiom: a lattice, the shape of the plan (what changes, where, in what order).
    {
      const p = LAYOUT.axiom, s = st('axiom'), c = lit('axiom', P.cyan), r = 0.75, ry = T * 0.4;
      const pt = (x, y, z) => { const cx = Math.cos(ry), sx = Math.sin(ry); return [p[0] + (x * cx + z * sx) * r, p[1] + y * r, p[2] + (-x * sx + z * cx) * r]; };
      for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) {
        seg(pt(-1, a, b), pt(1, a, b), c); seg(pt(a, -1, b), pt(a, 1, b), c); seg(pt(a, b, -1), pt(a, b, 1), c);
      }
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1])
        psx.draw(cube(c), { modelM: model(pt(x, y, z), 0.07, 0, 0), emit: 0.6 });
      show('n-axiom', s === 'planned' ? 'Axiom' : `Axiom · structure · ${s === 'running' ? 'running' : 'succeeded · 1 call'}`, `lbl lbl-${s}`, [p[0] - 0.5, p[1] + 1.3, p[2]], t > 2.4 && runOn);
    }

    // Weaver: four threads, one per recorded model call, weave the patch. The only writer.
    {
      const p = LAYOUT.weaver, s = st('weaver'), c = lit('weaver', P.cyan), call = weaverCall(t);
      const patch = [p[0], p[1] - 0.2, p[2]];
      const done = t >= 4.85;
      psx.draw(card(done ? P.cyan : dim(P.grey, 0.8)), { modelM: model(patch, 1.6, 0.2, -1.2), emit: done ? 0.5 : 0.1 });
      for (let k = 0; k < 4; k++) {
        const a = Math.PI * 2 * k / 4 + 0.6, spool = [p[0] + Math.cos(a) * 1.5, p[1] + 1.1 + Math.sin(a) * 0.3, p[2] + Math.sin(a) * 0.9];
        const on = done || call >= k;
        psx.draw(cube(on ? c : dim(P.grey, 0.7)), { modelM: model(spool, 0.12, T + k, 0.5), emit: on ? 0.6 : 0.1 });
        seg(spool, patch, on ? c : dim(P.grey, 0.4));
        if (call === k && !reducedMotion) {
          const u = ((t - 4.5) / 0.6 * 4) % 1;
          psx.draw(cube(P.white), { modelM: model(spool.map((v, i) => v + (patch[i] - v) * u), 0.09, T * 4, 0.7), emit: 1 });
        }
      }
      const txt = s === 'planned' ? 'Weaver' : s === 'running' ? `Weaver · synthesis · call ${Math.max(1, call + 1)} of 4` : 'Weaver · the only writer · succeeded · 4 calls';
      show('n-weaver', txt, `lbl lbl-${s}`, [p[0] - 0.6, p[1] + 1.8, p[2]], t > 2.4 && runOn);
    }

    // Verity: one station, two passes. First the 12 checks, then the independent review.
    {
      const p = VERITY, sv = st('verify'), sr = st('review');
      const c = sr === 'done' ? P.amber : lit('verify', P.green);
      const pulse = (sv === 'running' || sr === 'running') && !reducedMotion ? 1 + Math.sin(T * 6) * 0.1 : 1;
      psx.draw(octa(c), { modelM: model(p, 0.62 * pulse, T * 0.5, 0.5), emit: sv === 'planned' ? 0 : 0.45 });
      if (t > 5.6) {                                               // pass 1: 6 passed, 1 unsupported, 5 n/a
        const k = run.checks, kinds = [...Array(k.passed).fill(P.green), ...Array(k.unsupported).fill(P.amber), ...Array(k.notApplicable).fill(P.grey)];
        kinds.forEach((kc, j) => {
          const a = (j / kinds.length) * Math.PI * 2 + T * 0.35;
          psx.draw(cube(kc), { modelM: model([p[0] + Math.cos(a) * 1.45, p[1] + Math.sin(a) * 1.45, p[2]], 0.12, a, 0.3), emit: 0.5 });
        });
      }
      const frac = run.skills.considered / run.skills.total;      // 158 of 568: a count, not a selection
      if (t > 6.5) {                                               // pass 2: the review
        ring(p, 2.1, dim(P.grey, 0.5), 48, 0, 1, 'z');
        ring(p, 2.1, P.amber, Math.max(2, Math.round(48 * frac)), 0.25, 0.25 - frac, 'z');
        const k = [p[0] + 1.6, p[1] + 2.6, p[2] + 0.2], land = t > 6.85;
        const kp = land ? [p[0] + 0.9, p[1] + 1.05, p[2]] : k;
        psx.draw(card(P.green), { modelM: model(kp, 0.8, 0.2 + T * 0.3, 0), emit: 0.6 });
        if (!land) seg(k, p, P.green);
      }
      show('activated', `${run.skills.activated} · ${run.skills.tokens} tokens`, 'lbl-small lbl-done', [p[0] + 1.2, p[1] + 1.6, p[2]], t > 6.5 && near(t, 7, 0.5));
      show('considered', `${run.skills.considered} of ${run.skills.total} skills considered`, 'lbl-small', [p[0] + 1.6, p[1] - 1.9, p[2]], t > 6.5 && near(t, 7, 0.5));
      show('checks', `checks · ${run.checks.passed} passed · ${run.checks.unsupported} unsupported · ${run.checks.notApplicable} n/a`, 'lbl-small', [p[0] - 1.4, p[1] - 2.1, p[2]], t > 5.6 && near(t, 6, 0.5));
      const txt = sv === 'planned' ? 'Verity' : sr === 'done' ? 'Verity · pass 2 · review: approve' : sr === 'running' ? 'Verity · pass 2 · review running' : sv === 'running' ? 'Verity · pass 1 · verify running' : 'Verity · pass 1 · verify: 12 checks';
      show('n-verity', txt, `lbl lbl-${sr === 'done' ? 'done' : sv}`, [p[0] - 0.6, p[1] + 1.2, p[2]], t > 2.4 && runOn);
    }

    // Mend: skipped. Nothing failed, so the repair branch never ran.
    {
      const p = LAYOUT.mend, s = st('mend');
      psx.draw(octa(dim(P.grey, s === 'planned' ? 0.6 : 0.45)), { modelM: model(p, 0.5, T * 0.2, 0.5), emit: 0 });
      show('n-mend', s === 'planned' ? 'Mend' : 'Mend · repair skipped', `lbl lbl-${s}`, [p[0] - 0.4, p[1] - 1.0, p[2]], t > 2.4 && runOn);
    }

    // Checkpoint: a commit with its verification attached, and a rollback point.
    {
      const p = LAYOUT.checkpoint, s = st('checkpoint'), c = lit('checkpoint', P.green);
      psx.draw(cube(c), { modelM: model(p, 0.7, s === 'done' ? 0.6 : T * 0.8, 0.5), emit: s === 'done' ? 0.5 : 0.1 });
      if (s === 'done') { ring([p[0], p[1] - 0.75, p[2]], 1.2, P.green, 24); ring([p[0], p[1] + 0.75, p[2]], 1.2, P.green, 24); }
      show('n-check', s === 'done' ? 'Checkpoint · commit 1d25210971' : 'Checkpoint', `lbl lbl-${s}`, [p[0] - 0.5, p[1] + 1.3, p[2]], t > 2.4 && runOn);
    }

    // Skills: the library by source. Syntara's own 15 at the centre, each repository around it.
    {
      const on = cloud && near(p, stopAt('skills'), 0.7);
      if (cloud && p > stopAt('skills') - 0.6) psx.drawPoints(cloud);
      if (groups.length) {
        show('sk-builtin', `${sources.builtin.length} built-in`, 'lbl-small lbl-done', [groups[0].centre[0] - 0.6, groups[0].centre[1] + 1.1, groups[0].centre[2]], on);
        show('sk-imported', `${total - sources.builtin.length} imported from ${sources.upstream.length} repositories`, 'lbl-small', [sk[0] - 4.5, sk[1] - 4.2, sk[2]], on);
        const big = groups[1];
        show('sk-big', `${big.name} · ${big.count}`, 'lbl-small', [big.centre[0] + 0.4, big.centre[1] + big.radius + 0.4, big.centre[2]], on);
      }
      if (cloud && activatedIndex >= 0) {
        const a = Array.from(cp.subarray(activatedIndex * 3, activatedIndex * 3 + 3));
        if (p > stopAt('skills') - 0.6) psx.draw(cube(P.amber), { modelM: model(a, 0.09, T, 0.5), emit: 1 });
        show('sk-activated', `${run.skills.activated} (used in this run)`, 'lbl-small lbl-done', [a[0] + 0.2, a[1] - 0.5, a[2]], on);
      }
    }

    // SkillVM: skills paged like memory. L3 archive at the bottom, L0 residency at the top.
    {
      const v = STATIONS.skillvm, on = near(p, stopAt('skillvm'), 0.7);
      if (p > stopAt('skillvm') - 0.7) {
        for (let i = 0; i < 4; i++) {
          const c = [P.grey, P.cyan, P.violet, P.green][i];
          psx.draw(plate(dim(c, 0.5)), { modelM: model([v[0], v[1] - 1.5 + i * 1.3, v[2]], 1, 0.15, 0), alpha: 0.35, emit: 0.3 });
        }
        for (let k = 0; k < 5; k++) {                              // pages climbing from the archive
          const u = (T * 0.18 + k / 5) % 1, y = v[1] - 1.5 + u * 3.9;
          psx.draw(page(u > 0.75 ? P.green : P.white), { modelM: model([v[0] - 1.8 + k * 0.9, y, v[2] + 0.5], 0.8, 0.3, 0), emit: 0.5 });
        }
      }
      for (let i = 0; i < 4; i++) show(`vm-${i}`, vmRows[i] ?? `L${3 - i}`, 'lbl-small', [v[0] - 3.4, v[1] - 1.25 + i * 1.3, v[2] + 2.2], on);
      const fault = ((T * 0.25) % 1) < 0.5;
      if (p > stopAt('skillvm') - 0.7) psx.draw(cube(fault ? P.red : P.green), { modelM: model([v[0] + 2.6, v[1] + 2.4, v[2]], 0.18, T, 0.4), emit: 0.8 });
      show('vm-fault', fault ? 'SkillFault: page not resident' : 'resolved: page loaded', fault ? 'lbl-small lbl-running' : 'lbl-small lbl-done', [v[0] + 2.8, v[1] + 2.9, v[2]], on);
    }

    // Model gateway: one adapter interface, every provider kind. This run used the test provider.
    if (providers) {
      const m = STATIONS.models, on = near(p, stopAt('models'), 0.7), drawn = p > stopAt('models') - 0.7;
      if (drawn) psx.draw(cube(P.white), { modelM: model(m, 0.55, T * 0.3, 0.4), emit: 0.5 });
      show('gw', 'one adapter interface', 'lbl lbl-done', [m[0] - 1, m[1] + 0.9, m[2]], on);
      const all = [...providers.cloud.map(n => [n, 'cloud']), ...providers.local.map(n => [n, 'local']), [providers.custom, 'custom'], [providers.test, 'test']];
      all.forEach(([name, kind], i) => {
        const a = (i / all.length) * Math.PI * 2 + 0.3, r = kind === 'test' ? 2.6 : 3.4;
        const p = [m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r * 0.75, m[2] + Math.sin(a) * 0.8];
        const c = kind === 'test' ? P.amber : kind === 'local' ? P.green : kind === 'cloud' ? P.cyan : P.violet;
        if (drawn) {
          psx.draw(octa(c), { modelM: model(p, kind === 'test' ? 0.3 : 0.22, T + i, 0.4), emit: 0.5 });
          seg(m, p, dim(c, kind === 'test' ? 1 : 0.5));
          if (kind === 'test' && !reducedMotion) {
            const u = (T * 0.8) % 1;
            psx.draw(cube(P.white), { modelM: model(m.map((v, j) => v + (p[j] - v) * u), 0.07, T * 3, 0.6), emit: 1 });
          }
        }
        show(`pv-${i}`, kind === 'test' ? `${name} (this run)` : `${name} · ${kind}`, kind === 'test' ? 'lbl-small lbl-running' : 'lbl-small', [p[0] + 0.3, p[1] + 0.3, p[2]], on);
      });
    }

    // forge-dch: implemented is not verified. A requirement turns green only after a passing run,
    // and goes stale when its linked files change.
    {
      const d = STATIONS.dch, on = near(p, stopAt('dch'), 0.7), drawn = p > stopAt('dch') - 0.7;
      const states = [['implemented', P.violet], ['verified', P.green], ['stale', dim(P.grey, 0.8)], ['re-verified', P.green]];
      states.forEach(([name, c], i) => {
        const p = [d[0] - 3.6 + i * 2.4, d[1], d[2]];
        if (drawn) {
          psx.draw(cube(c), { modelM: model(p, 0.45, 0.6, 0.4), emit: name === 'stale' ? 0.05 : 0.45 });
          if (i < 3) seg([p[0] + 0.6, p[1], p[2]], [p[0] + 1.8, p[1], p[2]], dim(P.white, 0.4));
        }
        show(`dch-${i}`, name, name === 'stale' ? 'lbl-small lbl-planned' : 'lbl-small lbl-done', [p[0] - 0.5, p[1] + 0.9, p[2]], on);
      });
      show('dch-run', 'a passing run', 'lbl-small', [d[0] - 2.8, d[1] - 0.9, d[2]], on);
      show('dch-files', 'its files change', 'lbl-small', [d[0] - 0.4, d[1] - 0.9, d[2]], on);
      show('dch-gate', 'gate re-runs it', 'lbl-small', [d[0] + 2.0, d[1] - 0.9, d[2]], on);
      if (drawn) {
        const u = ((T * 0.3) % 1) * 3, i = Math.floor(u), f = u - i;
        psx.draw(cube(P.white), { modelM: model([d[0] - 3.0 + i * 2.4 + f * 1.2, d[1], d[2]], 0.08, T * 3, 0.6), emit: 1 });
      }
    }

    // Decisions: six standing decisions.
    {
      const dc = STATIONS.decisions, on = near(p, stopAt('decisions'), 0.8);
      adrs.forEach((name, i) => {
        const a = Math.PI * (0.2 + 0.6 * i / Math.max(1, adrs.length - 1));
        const p = [dc[0] - Math.cos(a) * 6.5, dc[1], dc[2] - Math.sin(a) * 3.5];
        if (p > stopAt('decisions') - 0.7) psx.draw(pillar(i % 2 ? dim(P.cyan, 0.7) : dim(P.violet, 0.8)), { modelM: model(p, 1, 0.2, 0), emit: 0.25 });
        show(`adr-${i}`, name, 'lbl-small lbl-adr', [p[0] - 0.8, p[1] + 2.6 + (i % 3) * 0.55, p[2]], on);
      });
    }

    psx.draw(L, { mode: 'lines', emit: 1 });
    psx.end(T);
    hud?.(totalsAt(t), p);
  }

  function loop(now) {
    if (stopped) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (!document.hidden && (!reducedMotion || dirty)) { render(dt); dirty = false; }
    raf = requestAnimationFrame(loop);
  }
  render(0);
  raf = requestAnimationFrame(loop);
  return { stop() { stopped = true; cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); spans.forEach(s => s.remove()); } };
}
