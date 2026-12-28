"use strict";
/* The home page: the sentence is grey and a ball bounces around for as long as the page is open. Each letter it touches turns white, with
   its neighbours. A white letter lets it through, so that it reaches those behind; once all are white they are solid again. What is drawn
   (sketch.js) is solid too. A press sends the ball there. */
function Bouncer(host) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), title = host.querySelector(".greeting"), GRID = 2, STEP = 1 / 240;
  const node = el("div", { className: "bouncing", ariaHidden: "true", hidden: true });
  title.after(node);
  title.setAttribute("aria-label", title.textContent);
  for (const line of title.children) { line.ariaHidden = "true"; line.innerHTML = [...line.textContent].map((c) => c === " " ? c : `<i>${c}</i>`).join(""); }
  const letters = [...title.querySelectorAll("i")], sketch = Sketch(host, GRID);
  let w = 0, h = 0, top = 0, size = 12, speed = 500, cols = 0, rows = 0, whose = null, places = [], tools = null, ball = null, white = new Set(), done = false, frame = 0, before = 0, spare = 0, on = false, first = 0, late = 0, waits = false, from = null;

  /** Which letter is where: for each place of the grid its number from 1, or 0. */
  function map() {
    const box = host.getBoundingClientRect(), look = getComputedStyle(title), bar = sketch.bar.getBoundingClientRect();
    cols = Math.ceil(w / GRID); rows = Math.ceil(h / GRID); whose = new Uint8Array(cols * rows);
    places = letters.map((letter) => { const r = letter.getBoundingClientRect(); return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height }; });
    tools = bar.width && { left: bar.left - box.left, right: bar.right - box.left, top: bar.top - box.top };
    const p = el("canvas").getContext("2d", { willReadFrequently: true });
    letters.forEach((letter, k) => {
      const at = places[k], x = Math.floor(at.x / GRID) - 3, y = Math.floor(at.y / GRID) - 3, wide = p.canvas.width = Math.ceil(at.w / GRID) + 6, tall = p.canvas.height = Math.ceil(at.h / GRID) + 6;
      p.scale(1 / GRID, 1 / GRID);
      p.font = `${look.fontWeight} ${look.fontSize} ${look.fontFamily}`;
      p.fillText(letter.textContent, at.x - x * GRID, at.y - y * GRID + p.measureText("H").fontBoundingBoxAscent);
      const dots = p.getImageData(0, 0, wide, tall).data;
      for (let i = 0; i < wide * tall; i++) { const a = x + i % wide, b = y + (i / wide | 0); if (dots[i * 4 + 3] > 110 && a >= 0 && b >= 0 && a < cols && b < rows) whose[b * cols + a] = k + 1; }
    });
  }
  function build() {
    w = host.clientWidth; h = host.clientHeight;
    if (!w || !h) return;
    const box = host.getBoundingClientRect();
    size = w < 560 ? 9 : Math.min(16, 9 + w / 300);
    node.style.width = node.style.height = `${size * 2}px`;
    speed = Math.min(820, Math.max(400, w * .55));
    top = Math.max(0, document.querySelector(".cells").getBoundingClientRect().bottom - box.top); // it stays under the name and the buttons
    if (top > h / 3) top = 0;
    sketch.fit();
    map();
    if (waits) go();
    if (ball) { ball.x = Math.min(w - size, ball.x); ball.y = Math.min(h - size, ball.y); }
  }
  function head(x, y) { const l = Math.hypot(x, y) || 1; ball.vx = x / l * speed; ball.vy = y / l * speed; }
  /** Off the edge of the page it goes to a letter that is still grey. Without one it goes on as a ball does, never flat along an edge. */
  function edge(nx, ny) {
    ball.free = false; ball.shut = 0;
    const grey = letters.map((_, k) => k).filter((k) => !white.has(k));
    if (grey.length && ball.missed < 3) { // what is drawn may be in the way: then it tries another way round for once
      ball.missed++;
      const at = places[grey[Math.random() * grey.length | 0]], x = at.x + at.w / 2 - ball.x, y = at.y + at.h * .55 - ball.y;
      if (x * nx + y * ny > 0) { head(x, y); return; }
    } else ball.missed = 0;
    const x = nx ? nx * Math.abs(ball.vx) : ball.vx, y = ny ? ny * Math.abs(ball.vy) : ball.vy, least = speed * .35;
    head(Math.sign(x || 1) * Math.max(least, Math.abs(x)), Math.sign(y || 1) * Math.max(least, Math.abs(y)));
  }
  /** What the ball touches: the way out of it, how deep it is in, and the nearest letter among it. */
  function touch() {
    const r = Math.ceil(size / GRID), a = Math.round(ball.x / GRID), b = Math.round(ball.y / GRID);
    let x = 0, y = 0, near = 1e4, letter = 0, drawn = false, inside = 0;
    for (let j = b - r; j <= b + r; j++) for (let i = a - r; i <= a + r; i++) {
      if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
      const dx = ball.x - (i + .5) * GRID, dy = ball.y - (j + .5) * GRID, d = Math.hypot(dx, dy);
      if (d >= size) continue;
      const k = whose[j * cols + i], solid = k && (done || !white.has(k - 1)), line = !solid && !ball.free && sketch.solid((i + .5) * GRID, (j + .5) * GRID);
      if (!solid && !line) continue;
      x += dx; y += dy; inside++;
      if (d < near) { near = d; letter = solid ? k : 0; }
      if (line) drawn = true;
    }
    return inside ? { x, y, near, letter, drawn, full: inside * GRID * GRID / (Math.PI * size * size) } : null;
  }
  /** The tools at the bottom are solid too. */
  function aside() {
    const x = ball.x - Math.min(tools.right, Math.max(tools.left, ball.x)), y = ball.y - Math.max(tools.top, ball.y), l = Math.hypot(x, y);
    if (l >= size) return;
    if (!l || Math.abs(y) >= Math.abs(x)) { ball.y = tools.top - size; if (ball.vy > 0) edge(0, -1); } else { ball.x += Math.sign(x) * (size - Math.abs(x)); if (ball.vx * x < 0) edge(Math.sign(x), 0); }
  }
  function move() {
    ball.x += ball.vx * STEP; ball.y += ball.vy * STEP;
    if (ball.x < size) { ball.x = size; edge(1, 0); } else if (ball.x > w - size) { ball.x = w - size; edge(-1, 0); }
    if (ball.y < top + size && ball.vy < 0) { ball.y = top + size; edge(0, 1); } else if (ball.y > h - size) { ball.y = h - size; edge(0, -1); }
    if (tools) aside();
    if ((ball.shut += STEP) > 7) ball.free = true; // shut in by a drawing: after a while it slips out, and until it has been at an edge no drawing holds it
    const at = touch();
    if (white.size === letters.length && !done && !at && (ball.x < places[0].x - 200 || ball.y < places[0].y - size || ball.y > places.at(-1).y + places.at(-1).h + size)) done = true; // all of it is white: solid again, once the ball is out of it
    if (!at) { ball.held = 0; return; }
    if ((ball.held += STEP) > .25 || at.drawn && at.full > .7) { if (at.drawn) { ball.free = true; ball.held = 0; } } // drawn right over it
    const out = Math.hypot(at.x, at.y);
    if (out < 1) { if (at.letter) head(-ball.vx, -ball.vy); } else {
      const nx = at.x / out, ny = at.y / out, into = ball.vx * nx + ball.vy * ny;
      if (into < 0) head(ball.vx - 2 * into * nx, ball.vy - 2 * into * ny);
      const by = Math.min(size - at.near, 2); ball.x += nx * by; ball.y += ny * by;
    }
    if (done || !at.letter) return;
    const hit = places[at.letter - 1]; // it, and those right beside it
    ball.missed = 0; ball.shut = 0;
    places.forEach((p, i) => { if (p === hit || Math.abs(p.y - hit.y) < 4 && Math.max(p.x - hit.x - hit.w, hit.x - p.x - p.w) < 3) { white.add(i); letters[i].classList.add("white"); } });
  }
  function run(now) {
    const gone = Math.min(.04, (now - (before || now)) / 1000);
    before = now;
    for (spare += gone; spare >= STEP; spare -= STEP) move();
    node.style.transform = `translate(${ball.x - size}px, ${ball.y - size}px)`; node.hidden = false;
    frame = on ? requestAnimationFrame(run) : 0;
  }
  function go() {
    waits = on && !whose; // the first page: the letters may not be there yet
    if (!on || !whose || ball || calm.matches) return;
    ball = { x: w * (.25 + Math.random() * .5), y: -size, vx: 0, vy: 0, missed: 0, shut: 0, held: 0, free: false };
    edge(0, 1); before = 0; frame = requestAnimationFrame(run);
  }
  host.addEventListener("pointerdown", (e) => { from = { x: e.clientX, y: e.clientY }; });
  host.addEventListener("click", (e) => { const box = host.getBoundingClientRect(); if (on && ball && from && !sketch.drawing && !e.target.closest(".kit-draw") && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 4) head(e.clientX - box.left - ball.x, e.clientY - box.top - ball.y); });
  document.fonts.ready.then(() => new ResizeObserver(() => { clearTimeout(late); late = setTimeout(build, w ? 120 : 0); }).observe(host));
  return {
    start() { if (on) return; on = true; clearTimeout(first); first = setTimeout(go, 700); },
    stop() { on = false; clearTimeout(first); cancelAnimationFrame(frame); frame = 0; ball = null; node.hidden = true; white.clear(); for (const letter of letters) letter.classList.remove("white"); done = false; },
  };
}
