// LINE RUNNER, the playable cabinet in Arcade Black. A signal runs down a grid drawn in
// characters; eat the packets, grow longer, don't hit the walls or yourself.
// Arrow keys or WASD on a keyboard, swipes on a phone. Best score stays in this browser.

export function lineRunner(root, { color = '#3ad7ff', onScore } = {}) {
  const cv = root.querySelector('canvas[data-game]'), x = cv.getContext('2d');
  const scoreEl = root.querySelector('[data-score]'), bestEl = root.querySelector('[data-best]'), start = root.querySelector('[data-start]');
  const COLS = 32, ROWS = 18;
  let best = 0; try { best = +localStorage.getItem('tb-runner-best') || 0; } catch {}
  bestEl.textContent = best;
  let snake, dir, next, food, score, alive = false, tick = 0, speed = 9, timer = 0;

  function size() {
    const w = cv.clientWidth, dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = w * dpr; cv.height = w * ROWS / COLS * dpr; cv.style.height = `${w * ROWS / COLS}px`;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function place() { do { food = [Math.random() * COLS | 0, Math.random() * ROWS | 0]; } while (snake.some(([a, b]) => a === food[0] && b === food[1])); }
  function reset() { snake = [[8, 9], [7, 9], [6, 9]]; dir = [1, 0]; next = dir; score = 0; speed = 9; place(); alive = true; scoreEl.textContent = 0; start.textContent = 'restart'; }
  function draw() {
    const w = cv.clientWidth, cw = w / COLS, ch = cw * 1;
    x.fillStyle = '#020404'; x.fillRect(0, 0, w, ROWS * ch);
    x.font = `${Math.round(ch * 0.95)}px "Geist Mono", monospace`; x.textBaseline = 'top'; x.textAlign = 'center';
    x.fillStyle = 'rgba(58,215,255,0.12)';
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) x.fillText('.', c * cw + cw / 2, r * ch);
    if (snake) {
      x.fillStyle = '#ffb000'; x.shadowColor = '#ffb000'; x.shadowBlur = 8; x.fillText('@', food[0] * cw + cw / 2, food[1] * ch); x.shadowBlur = 0;
      snake.forEach(([c, r], i) => { x.fillStyle = i ? color : '#e8fbff'; x.globalAlpha = 1 - i / (snake.length + 4) * 0.6; x.fillRect(c * cw + 1, r * ch + 1, cw - 2, ch - 2); x.globalAlpha = 1; x.fillStyle = '#020404'; x.fillText(i ? '#' : (dir[0] ? (dir[0] > 0 ? '>' : '<') : (dir[1] > 0 ? 'v' : '^')), c * cw + cw / 2, r * ch); });
    }
    if (!alive) { x.fillStyle = 'rgba(0,0,0,0.6)'; x.fillRect(0, 0, w, ROWS * ch); x.fillStyle = color; x.font = `${Math.round(ch * 1.6)}px "VT323", monospace`; x.fillText(snake ? 'SIGNAL LOST · PRESS START' : 'LINE RUNNER · PRESS START', w / 2, ROWS * ch / 2 - ch); }
  }
  function step() {
    dir = next;
    const h = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
    if (h[0] < 0 || h[1] < 0 || h[0] >= COLS || h[1] >= ROWS || snake.some(([a, b]) => a === h[0] && b === h[1])) {
      alive = false;
      if (score > best) { best = score; bestEl.textContent = best; try { localStorage.setItem('tb-runner-best', best); } catch {} }
      return;
    }
    snake.unshift(h);
    if (h[0] === food[0] && h[1] === food[1]) { score++; scoreEl.textContent = score; speed = Math.min(20, 9 + score * 0.4); place(); onScore?.(score); } else snake.pop();
  }
  const turn = (dx, dy) => { if (alive && (dx !== -dir[0] || dy !== -dir[1])) next = [dx, dy]; };
  root.addEventListener('keydown', e => {
    const k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }[e.key];
    if (k && alive) { e.preventDefault(); turn(...k); }
  });
  let t0 = null;
  cv.addEventListener('touchstart', e => { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  cv.addEventListener('touchmove', e => { if (alive) e.preventDefault(); }, { passive: false });
  cv.addEventListener('touchend', e => { if (!t0) return; const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) Math.abs(dx) > Math.abs(dy) ? turn(Math.sign(dx), 0) : turn(0, Math.sign(dy)); t0 = null; });
  start.addEventListener('click', () => { reset(); cv.focus(); });
  cv.tabIndex = 0;
  root.tabIndex = -1;
  new ResizeObserver(() => { size(); draw(); }).observe(cv);
  const loop = now => { requestAnimationFrame(loop); if (!alive) return; if (now - timer > 1000 / speed) { timer = now; step(); draw(); } };
  requestAnimationFrame(loop);
  size(); draw();
}
