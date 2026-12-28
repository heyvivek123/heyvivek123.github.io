"use strict";
/* The home page: the sentence is grey and a ball bounces around for as long as the page is open. Each letter it touches turns white, with its neighbours.
   A white letter lets it through, so that it reaches those behind; once all are white they are solid again. A press sends the ball there. */
function Bouncer(host) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), title = host.querySelector(".greeting"), GRID = 2, STEP = 1 / 240, ROOM = 60;
  const node = el("canvas", { className: "bouncing", ariaHidden: "true" }), g = node.getContext("2d");
  title.after(node);
  title.setAttribute("aria-label", title.textContent);
  for (const line of title.children) { line.ariaHidden = "true"; line.innerHTML = [...line.textContent].map((c) => c === " " ? c : `<i>${c}</i>`).join(""); }
  const letters = [...title.querySelectorAll("i")];
  let w = 0, h = 0, top = 0, size = 12, speed = 500, field = null, ball = null, white = new Set(), done = false, frame = 0, before = 0, spare = 0, on = false, first = 0, late = 0, waits = false, from = null;

  /** Where the letters are that the ball bounces off: for each place near them how far the nearest one is, and which. */
  function map() {
    const box = host.getBoundingClientRect(), all = title.getBoundingClientRect(), left = all.left - box.left - ROOM, high = all.top - box.top - ROOM, cols = Math.ceil((all.width + 2 * ROOM) / GRID), rows = Math.ceil((all.height + 2 * ROOM) / GRID);
    const page = el("canvas", { width: cols, height: rows }), p = page.getContext("2d", { willReadFrequently: true }), look = getComputedStyle(title), far = new Float32Array(cols * rows).fill(1e4), whose = new Int16Array(cols * rows).fill(-1);
    p.scale(1 / GRID, 1 / GRID);
    p.font = `${look.fontWeight} ${look.fontSize} ${look.fontFamily}`;
    const up = p.measureText("H").fontBoundingBoxAscent, places = letters.map((letter) => { const r = letter.getBoundingClientRect(); return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height }; });
    letters.forEach((letter, k) => {
      if (!done && white.has(k)) return;
      const at = places[k], x = Math.max(0, (at.x - left) / GRID - 3 | 0), y = Math.max(0, (at.y - high) / GRID - 3 | 0), wide = Math.min(cols - x, at.w / GRID + 6 | 0), tall = Math.min(rows - y, at.h / GRID + 6 | 0);
      p.clearRect(0, 0, cols * GRID, rows * GRID);
      p.fillText(letter.textContent, at.x - left, at.y - high + up);
      const dots = p.getImageData(x, y, wide, tall).data;
      for (let i = 0; i < wide * tall; i++) if (dots[i * 4 + 3] > 110) { const j = (y + (i / wide | 0)) * cols + x + i % wide; far[j] = 0; whose[j] = k; }
    });
    const near = (i, j, by) => { if (far[j] + by < far[i]) { far[i] = far[j] + by; whose[i] = whose[j]; } };
    for (let y = 1; y < rows; y++) for (let x = 1; x < cols - 1; x++) { const i = y * cols + x; near(i, i - 1, 1); near(i, i - cols, 1); near(i, i - cols - 1, 1.414); near(i, i - cols + 1, 1.414); }
    for (let y = rows - 2; y >= 0; y--) for (let x = cols - 2; x > 0; x--) { const i = y * cols + x; near(i, i + 1, 1); near(i, i + cols, 1); near(i, i + cols + 1, 1.414); near(i, i + cols - 1, 1.414); }
    field = { left, high, cols, rows, far, whose, places };
  }
  const place = (x, y) => { const i = (x - field.left) / GRID | 0, j = (y - field.high) / GRID | 0; return i < 1 || j < 1 || i >= field.cols - 1 || j >= field.rows - 1 ? -1 : j * field.cols + i; };
  const away = (x, y) => { const i = place(x, y); return i < 0 ? 1e4 : field.far[i] * GRID; };

  function build() {
    w = host.clientWidth; h = host.clientHeight;
    if (!w || !h) return;
    const dots = Math.min(devicePixelRatio || 1, 2), box = host.getBoundingClientRect();
    node.width = w * dots; node.height = h * dots;
    g.setTransform(dots, 0, 0, dots, 0, 0);
    size = w < 560 ? 9 : Math.min(16, 9 + w / 300);
    speed = Math.min(820, Math.max(400, w * .55));
    top = Math.max(0, document.querySelector(".cells").getBoundingClientRect().bottom - box.top); // it stays under the name and the buttons
    if (top > h / 3) top = 0;
    map();
    if (waits) go();
    if (ball) { ball.x = Math.min(w - size, ball.x); ball.y = Math.min(h - size, ball.y); }
  }
  function head(x, y) { const l = Math.hypot(x, y) || 1; ball.vx = x / l * speed; ball.vy = y / l * speed; }
  /** Off the edge of the page it goes to a letter that is still grey. Without one it goes on as a ball does, never flat along an edge. */
  function edge(nx, ny) {
    const grey = letters.map((_, k) => k).filter((k) => !white.has(k));
    if (grey.length) {
      const at = field.places[grey[Math.random() * grey.length | 0]], x = at.x + at.w / 2 - ball.x, y = at.y + at.h * .55 - ball.y;
      if (x * nx + y * ny > 0) { head(x, y); return; }
    }
    const x = nx ? nx * Math.abs(ball.vx) : ball.vx, y = ny ? ny * Math.abs(ball.vy) : ball.vy, least = speed * .35;
    head(Math.sign(x || 1) * Math.max(least, Math.abs(x)), Math.sign(y || 1) * Math.max(least, Math.abs(y)));
  }
  function move() {
    ball.x += ball.vx * STEP; ball.y += ball.vy * STEP;
    if (ball.x < size) { ball.x = size; edge(1, 0); } else if (ball.x > w - size) { ball.x = w - size; edge(-1, 0); }
    if (ball.y < top + size && ball.vy < 0) { ball.y = top + size; edge(0, 1); } else if (ball.y > h - size) { ball.y = h - size; edge(0, -1); }
    if (white.size === letters.length && !done) { // all of it is white: solid again, once the ball is out of it
      if (place(ball.x, ball.y) < 0) { done = true; map(); }
      return;
    }
    const d = away(ball.x, ball.y);
    if (d >= size) return;
    const s = GRID * 2, x = away(ball.x + s, ball.y) - away(ball.x - s, ball.y), y = away(ball.x, ball.y + s) - away(ball.x, ball.y - s), l = Math.hypot(x, y), k = field.whose[place(ball.x, ball.y)];
    const into = l ? (ball.vx * x + ball.vy * y) / l : 0;
    if (!l) head(-ball.vx, -ball.vy); else if (into < 0) head(ball.vx - 2 * into * x / l, ball.vy - 2 * into * y / l);
    if (done || k < 0) return;
    const hit = field.places[k]; // it, and those right beside it
    field.places.forEach((at, i) => { if (i === k || Math.abs(at.y - hit.y) < 4 && Math.max(at.x - hit.x - hit.w, hit.x - at.x - at.w) < 3) { white.add(i); letters[i].classList.add("white"); } });
    map();
  }
  function run(now) {
    const gone = Math.min(.04, (now - (before || now)) / 1000);
    before = now;
    for (spare += gone; spare >= STEP; spare -= STEP) move();
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#f5f0e9"; g.beginPath(); g.arc(ball.x, ball.y, size, 0, 7); g.fill();
    frame = on ? requestAnimationFrame(run) : 0;
  }
  function go() {
    waits = on && !field; // the first page: the letters may not be there yet
    if (!on || !field || ball || calm.matches) return;
    ball = { x: w * (.25 + Math.random() * .5), y: -size, vx: 0, vy: 0 };
    edge(0, 1); before = 0; frame = requestAnimationFrame(run);
  }
  host.addEventListener("pointerdown", (e) => { from = { x: e.clientX, y: e.clientY }; });
  host.addEventListener("click", (e) => { const box = host.getBoundingClientRect(); if (on && ball && from && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 8) head(e.clientX - box.left - ball.x, e.clientY - box.top - ball.y); });
  document.fonts.ready.then(() => new ResizeObserver(() => { clearTimeout(late); late = setTimeout(build, w ? 120 : 0); }).observe(host));
  return {
    start() { if (on) return; on = true; clearTimeout(first); first = setTimeout(go, 700); },
    stop() { on = false; clearTimeout(first); cancelAnimationFrame(frame); frame = 0; ball = null; g.clearRect(0, 0, w, h); white.clear(); for (const letter of letters) letter.classList.remove("white"); done = false; if (host.clientWidth && field) map(); },
  };
}
