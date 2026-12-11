// The Syntara replay scene, rendered with PSX (js/art/psx.mjs).
//
// Everything on screen is either real or labelled: the sky is the real sky (HYG catalog
// stars and constellation lines), and the graph is one recorded Syntara run (data/syntara.mjs
// RUN): its nodes, their outcomes, the 12 checks, the 158 of 568 skills considered for review
// and the one that was activated. Scroll position is the replay's clock.

import { createPSX, perspective, lookAt, mul, model, project, icosphere, flatMesh, OCTA, CUBE } from './psx.mjs';

// Timeline stops (scroll positions are mapped onto these indices by the page).
export const STOPS = ['top', 'contract', 'dispatch', 'quill', 'axiom', 'weaver', 'verify', 'review', 'checkpoint', 'skills', 'skillvm', 'models', 'dch', 'decisions'];
const AT = { quill: 3, axiom: 4, weaver: 5, verify: 6, mend: 6, review: 7, checkpoint: 8 };

export const LAYOUT = {
  quill: [-9, -1, 0], axiom: [-5.5, 2.2, 0], weaver: [-2, -1, 0], verify: [1.6, 2.2, 0], mend: [3.6, -3.6, -0.5], review: [5.2, 2.2, 0], checkpoint: [8.8, -0.4, 0]
};
export const EDGES = [['quill', 'axiom'], ['axiom', 'weaver'], ['weaver', 'verify'], ['verify', 'review'], ['review', 'checkpoint'], ['verify', 'mend', 'skip'], ['mend', 'checkpoint', 'skip']];
const CLOUD = [6.5, 8.5, -7];
const TOPO_Y = 6.2;

/** Node state at replay time t: planned, running, done or skipped (pure). */
export function nodeState(id, t) {
  const at = AT[id];
  if (t < at - 0.5) return 'planned';
  if (id === 'mend') return 'skipped';
  if (t < at - 0.15) return 'running';   // in flight on the way in; its log is on screen at the stop
  return 'done';
}

/** Running totals at replay time t, from the run's recorded numbers (pure). */
export function totalsAt(t) {
  const at = k => t >= k - 0.15;           // a stop's numbers land as it arrives, matching its log
  const calls = (at(4) ? 1 : 0) + (at(5) ? 4 : 0) + (at(7) ? 1 : 0);
  return { modelCalls: calls, toolCalls: at(5) ? 4 : 0, checks: at(6) ? 12 : 0, done: at(8) };
}

const P = { cyan: [0.45, 0.86, 1], violet: [0.68, 0.6, 1], green: [0.5, 0.95, 0.66], amber: [1, 0.78, 0.38], grey: [0.36, 0.4, 0.5], white: [0.92, 0.95, 1] };
const FACULTY = { quill: P.violet, axiom: P.cyan, weaver: P.cyan, verify: P.green, mend: P.grey, review: P.amber, checkpoint: P.green };

function camAt(t) {
  const k = (eye, target) => ({ eye, target });
  const focus = id => { const p = LAYOUT[id]; return k([p[0] - 2.5, p[1] + 1.4, p[2] + 9.5], [p[0] + 1.2, p[1], p[2]]); };
  const keys = [
    k([-2, 4, 34], [6, 0, 0]),            // top
    k([-3, 3, 26], [3, 0, 0]),            // contract
    k([0, 5.5, 19], [0, 4.5, 0]),         // dispatch: the topology row
    focus('quill'), focus('axiom'), focus('weaver'), focus('verify'), focus('review'), focus('checkpoint'),
    k([CLOUD[0] - 6, CLOUD[1], CLOUD[2] + 13], [CLOUD[0] - 1, CLOUD[1], CLOUD[2]]),   // skills
    k([CLOUD[0] - 3, CLOUD[1] + 1, CLOUD[2] + 8], [CLOUD[0] + 1, CLOUD[1], CLOUD[2]]),// skillvm
    k([-4, -2, 30], [14, -12, -40]),       // models: out toward the planet
    k([-6, 7, 30], [2, 0, 0]),             // dch
    k([-10, 10, 44], [4, 0, -6])           // decisions: the whole thing
  ];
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

function planetTexture() {
  const W = 64, H = 32, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), img = x.createImageData(W, H);
  const n = (u, v) => Math.sin(u * 6.1 + Math.sin(v * 4.3) * 1.7) * Math.cos(v * 5.3 + Math.sin(u * 3.1)) + 0.5 * Math.sin(u * 13 + v * 7);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = (i / W) * Math.PI * 2, v = (j / H) * Math.PI, h = n(u, v);
    const polar = j < 2 || j > H - 3;
    const col = polar ? [200, 214, 230] : h > 0.55 ? [86, 120, 104] : h > 0.35 ? [52, 86, 92] : [18, 44, 92];
    img.data.set([...col, 255], (j * W + i) * 4);
  }
  x.putImageData(img, 0, 0);
  return c;
}

/**
 * Mount the replay. opts: { t: () => continuous stop index, labels: HTMLElement, hud: { set(totals, t) }, reducedMotion }
 * Returns { stop } or null without WebGL2.
 */
export function mountRun(canvas, { t: getT, labels, hud, reducedMotion = false, stars = [], constellations = [], run }) {
  const psx = createPSX(canvas, { pixel: innerWidth < 700 ? 3 : 3.5 });
  if (!psx) return null;

  // Sky: real stars at infinity, real constellation lines on a far sphere.
  const sp = [], sc = [], ss = [];
  for (const [ra, dec, mag, bv] of stars) {
    sp.push(...radec(ra, dec)); const b = Math.max(0.45, Math.min(1, (5.6 - mag) / 3.6)); sc.push(...bvColour(bv).map(v => v * b)); ss.push(mag < 0.8 ? 3 : mag < 2.6 ? 2 : 1);
  }
  const sky = psx.points(new Float32Array(sp), new Float32Array(sc), new Float32Array(ss));
  let segs = 0; for (const c of constellations) for (const l of c.lines) segs += l.length - 1;
  const cl = psx.lines(segs);
  for (const c of constellations) for (const l of c.lines) for (let k = 0; k < l.length - 1; k++) {
    const a = radec(...l[k]).map(v => v * 900), b = radec(...l[k + 1]).map(v => v * 900);
    cl.pos.set([...a, ...b], cl.count * 6); cl.col.set([0.06, 0.08, 0.13, 0.06, 0.08, 0.13], cl.count * 6); cl.count++;
  }

  // Bodies.
  const sphere = icosphere(2);
  const planet = psx.mesh(flatMesh(sphere, () => [1, 1, 1], p => [0.5 + Math.atan2(p[2], p[0]) / (2 * Math.PI), 0.5 - Math.asin(p[1]) / Math.PI]));
  const planetTex = psx.texture(planetTexture());
  const moon = psx.mesh(flatMesh(icosphere(1), (c, i) => { const g = 0.55 + 0.25 * hash(i); return [g, g, g * 1.04]; }));

  // Graph.
  const octa = psx.mesh(flatMesh(OCTA, () => [1, 1, 1]));
  const cube = psx.mesh(flatMesh(CUBE, () => [1, 1, 1]));
  const tinted = {};
  const tint = colour => { const k = colour.join(); return tinted[k] ??= psx.mesh(flatMesh(OCTA, () => colour)); };
  const tintCube = {};
  const cubeOf = colour => { const k = colour.join(); return tintCube[k] ??= psx.mesh(flatMesh(CUBE, () => colour)); };
  const edgeLines = psx.lines(EDGES.length * 8 + 8);

  // Skill cloud: 568 points; the first 158 in a fixed shuffle are the ones considered for review.
  const N = run.skills.total, cp = new Float32Array(N * 3), cc = new Float32Array(N * 3), cs = new Float32Array(N).fill(1);
  const order = [...Array(N).keys()].sort((a, b) => hash(a + 7) - hash(b + 7));
  const considered = new Set(order.slice(0, run.skills.considered));
  const activated = order[0];
  for (let k = 0; k < N; k++) {
    const y = 1 - (2 * (k + 0.5)) / N, r = Math.sqrt(1 - y * y), th = k * Math.PI * (3 - Math.sqrt(5)), R = 2.8;
    cp.set([CLOUD[0] + Math.cos(th) * r * R, CLOUD[1] + y * R, CLOUD[2] + Math.sin(th) * r * R], k * 3);
  }
  const cloud = psx.points(cp, cc, cs, true);

  // Labels.
  const spans = new Map();
  const label = (key, text, cls = '') => { if (!labels) return null; if (!spans.has(key)) { const s = document.createElement('span'); s.className = cls; labels.append(s); spans.set(key, s); } const s = spans.get(key); if (s.textContent !== text) s.textContent = text; return s; };
  const place = (s, xy, show) => { if (!s) return; s.style.opacity = show && xy ? '1' : '0'; if (show && xy) { const px = 3.5; s.style.transform = `translate(${Math.round(xy[0] / px) * px + 12}px, ${Math.round(xy[1] / px) * px - 8}px)`; } };

  let time = 0, last = 0, raf = 0, stopped = false, smooth = getT(), dirty = true;
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = e => { if (e.pointerType === 'touch') return; look.tx = (e.clientX / innerWidth) * 2 - 1; look.ty = (e.clientY / innerHeight) * 2 - 1; dirty = true; };
  addEventListener('pointermove', onMove, { passive: true });
  const onScroll = () => { dirty = true; };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);

  function render(dt) {
    const target = getT();
    if (reducedMotion) smooth = target; else { time += dt; smooth += (target - smooth) * Math.min(1, dt * 3); }
    look.x += (look.tx - look.x) * 0.06; look.y += (look.ty - look.y) * 0.06;
    const t = smooth;
    const cam = camAt(t);
    const W = canvas.clientWidth, H = canvas.clientHeight, aspect = W / H;
    const narrow = aspect < 0.9;
    const eye = [cam.eye[0] + look.x * 0.8 + (narrow ? 2 : 0), cam.eye[1] - look.y * 0.5, cam.eye[2] + (narrow ? 12 : 0)];
    const view = lookAt(eye, cam.target);
    const proj = perspective(narrow ? 1.1 : 0.85, aspect, 0.1, 1200);
    // Lens shift on wide screens: the text panel owns the left, so the scene's focus sits right.
    if (!narrow && W > 900) proj[8] = -0.36;
    const vp = mul(proj, view);
    const viewRot = view.slice(); viewRot[12] = viewRot[13] = viewRot[14] = 0;
    const vpSky = mul(proj, viewRot);
    const sun = [-0.6, 0.45, 0.5];

    psx.begin({ vp: vpSky, sun, fog: [0.01, 0.012, 0.025], fogFar: 2000, clear: [0.008, 0.01, 0.02] });
    psx.drawPoints(sky, { sky: true });
    psx.draw(cl, { mode: 'lines', emit: 1, depthTest: false, additive: true });

    psx.setView(vp, 240);

    // Planet and moon, far away below the graph.
    psx.draw(planet, { modelM: model([60, -78, -190], 52, time * 0.02 + t * 0.05, 0.25), tex: planetTex });
    psx.draw(moon, { modelM: model([-70, 30, -220], 6, time * 0.05, 0) });

    // Topology row: eight candidates, two chosen.
    const showTopo = t > 1.4 && t < 3.4;
    run.topologies.forEach((name, k) => {
      const chosen = run.chosen.includes(name);
      const p = [-8.4 + k * 2.4, TOPO_Y, -1];
      const c = chosen && t > 1.6 ? P.cyan : P.grey;
      if (showTopo) psx.draw(cubeOf(c), { modelM: model(p, chosen ? 0.38 : 0.26, time * 0.6 + k, 0.4), emit: chosen ? 0.6 : 0.2 });
      place(label(`topo-${k}`, name, 'lbl-small'), project(vp, p, W, H), showTopo && t < 3.2);
    });

    // Edges, lit once their target is reached.
    edgeLines.count = 0;
    for (const [a, b, kind] of EDGES) {
      const lit = nodeState(b, t) !== 'planned';
      const c = kind === 'skip' ? (lit ? [0.25, 0.27, 0.34] : [0.12, 0.13, 0.17]) : lit ? [0.55, 0.8, 1] : [0.16, 0.2, 0.28];
      const A = LAYOUT[a], B = LAYOUT[b];
      let prev = A;
      for (let s = 1; s <= 6; s++) {                      // a shallow arc, PS1-coarse
        const u = s / 6, h = kind === 'skip' ? 0 : Math.sin(Math.PI * u) * 1.1;
        const p = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u + h, A[2] + (B[2] - A[2]) * u];
        if (!(kind === 'skip' && s % 2 === 0)) { edgeLines.pos.set([...prev, ...p], edgeLines.count * 6); edgeLines.col.set([...c, ...c], edgeLines.count * 6); edgeLines.count++; }
        prev = p;
      }
    }
    psx.draw(edgeLines, { mode: 'lines', emit: 1 });

    // Nodes.
    for (const node of run.nodes) {
      const st = nodeState(node.id, t), p = LAYOUT[node.id];
      const base = FACULTY[node.id];
      const c = st === 'planned' ? P.grey.map(v => v * 0.7) : st === 'skipped' ? P.grey.map(v => v * 0.5) : base;
      const pulse = st === 'running' && !reducedMotion ? 1 + Math.sin(time * 6) * 0.12 : 1;
      const s = (node.id === 'checkpoint' ? 0.95 : 0.62) * pulse;
      psx.draw(tint(c), { modelM: model(p, s, time * (st === 'running' ? 1.6 : 0.4) + p[0], 0.5), emit: st === 'running' ? 0.65 : st === 'done' ? 0.35 : 0 });
      const text = st === 'planned' ? `${node.name}` : `${node.name} · ${st === 'running' ? 'running' : node.result}`;
      place(label(`n-${node.id}`, text, `lbl lbl-${st}`), project(vp, p, W, H), t > 2.4);
    }

    // A packet travels into the node being worked on.
    const into = Object.keys(AT).filter(id => id !== 'mend' && AT[id] >= 4).map(id => [id]).find(([id]) => nodeState(id, t) === 'running');
    if (into && !reducedMotion) {
      const prevId = EDGES.find(e => e[1] === into[0] && !e[2])?.[0];
      if (prevId) {
        const A = LAYOUT[prevId], B = LAYOUT[into[0]], u = (time * 0.7) % 1, h = Math.sin(Math.PI * u) * 1.1;
        psx.draw(cubeOf(P.white), { modelM: model([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u + h, A[2]], 0.16, time * 4, 0.7), emit: 1 });
      }
    }

    // The 12 checks, around Verity's verify node.
    if (t > 5.6) {
      const v = LAYOUT.verify, k = run.checks;
      const kinds = [...Array(k.passed).fill(P.green), ...Array(k.unsupported).fill(P.amber), ...Array(k.notApplicable).fill(P.grey)];
      kinds.forEach((c, j) => {
        const a = (j / kinds.length) * Math.PI * 2 + time * 0.4;
        psx.draw(cubeOf(c), { modelM: model([v[0] + Math.cos(a) * 1.5, v[1] + Math.sin(a) * 1.5, v[2] + Math.sin(a) * 0.4], 0.13, a, 0.3), emit: 0.5 });
      });
      place(label('checks', `checks · ${k.passed} passed · ${k.unsupported} unsupported · ${k.notApplicable} n/a`, 'lbl-small'), project(vp, [v[0] - 1, v[1] - 2.3, v[2]], W, H), t > 5.6 && t < 6.6);
    } else place(label('checks', ''), null, false);

    // Skill cloud.
    const reviewing = t > 6.5;
    for (let k = 0; k < N; k++) {
      const on = reviewing && considered.has(k);
      const c = k === activated && t > 6.7 ? P.green : on ? P.amber : [0.3, 0.34, 0.46];
      cc.set(c, k * 3); cs[k] = k === activated && t > 6.7 ? 3 : on ? 2 : 1;
    }
    psx.drawPoints(cloud, { update: true });
    place(label('cloud', reviewing ? `${run.skills.considered} of ${run.skills.total} skills considered · 1 activated` : `${run.skills.total} skills`, 'lbl-small'), project(vp, [CLOUD[0] - 2.8, CLOUD[1] + 3.4, CLOUD[2]], W, H), t > 6.2 && t < 10.6);
    if (t > 6.7 && t < 7.8) {
      edgeLines.count = 0;
      const A = Array.from(cp.subarray(activated * 3, activated * 3 + 3)), B = LAYOUT.review;
      edgeLines.pos.set([...A, ...B]); edgeLines.col.set([...P.green, ...P.green]); edgeLines.count = 1;
      psx.draw(edgeLines, { mode: 'lines', emit: 1 });
      place(label('activated', `${run.skills.activated} · ${run.skills.tokens} tokens`, 'lbl-small lbl-done'), project(vp, A, W, H), true);
    } else place(label('activated', ''), null, false);

    psx.end(time);
    hud?.(totalsAt(t), t);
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
