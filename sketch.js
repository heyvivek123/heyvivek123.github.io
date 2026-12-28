"use strict";
/* On the home page one can draw: pencil, brush, fill and eraser, in a few colours. What is drawn is solid for the ball (bouncer.js):
   solid(i, j) says whether there is something at that place of a grid of GRID pixels. A press without a line is not for this, but for the ball. */
const ROOMY = matchMedia("(min-width: 768px) and (min-height: 480px)"); // a phone has no room to draw: there one swipes, as on the other slides
function Sketch(host, GRID) {
  const TOOLS = {
    pencil: ["Pencil", 4, '<path d="M3.5 14.5 4.4 11 12 3.4a1.6 1.6 0 0 1 2.3 0l.3.3a1.6 1.6 0 0 1 0 2.3L7 13.6l-3.5.9ZM10.6 4.8l2.6 2.6"/>'],
    brush: ["Brush", 14, '<path d="M15.2 2.8c-3.4 1.5-6 3.8-7.7 6.7l1 1c2.9-1.7 5.2-4.3 6.7-7.7ZM7.2 9.8c-2.1-.2-3 1.2-3.2 2.7-.1.9-.6 1.5-1.3 1.9 2.7 1 5.8.2 5.8-3.3"/>'],
    fill: ["Fill a closed shape", 0, '<path d="M7.6 2.8 13.8 9l-4.9 4.9a1.2 1.2 0 0 1-1.7 0L3.1 9.8a1.2 1.2 0 0 1 0-1.7L8.4 2.8M2.9 9h10.9M15.6 11.3c.8 1.1 1.2 1.8 1.2 2.3a1.2 1.2 0 0 1-2.4 0c0-.5.4-1.2 1.2-2.3Z"/>'],
    eraser: ["Eraser", 30, '<path d="m6.2 14.5-3-3a1.2 1.2 0 0 1 0-1.7l6.6-6.6a1.2 1.2 0 0 1 1.7 0l3.5 3.5a1.2 1.2 0 0 1 0 1.7l-6.1 6.1H6.2ZM6.4 6.6l5.2 5.2M8.9 14.5h6.3"/>'],
  };
  const COLOURS = { White: "#f5f0e9", Red: "#ed1c24", Orange: "#ff7f27", Yellow: "#fff200", Green: "#22b14c", Blue: "#00a2e8", Indigo: "#5f69e6", Purple: "#b558b6" };
  const node = el("canvas", { className: "sketch", ariaHidden: "true", hidden: true }), g = node.getContext("2d", { willReadFrequently: true }), low = el("canvas"), m = low.getContext("2d", { willReadFrequently: true });
  const bar = el("div", { className: "kit-draw", role: "toolbar", ariaLabel: "Draw on this page" });
  bar.innerHTML = `<div>${Object.entries(TOOLS).map(([key, [name, , path]]) => `<button type="button" data-tool="${key}" title="${name}" aria-label="${name}"><svg viewBox="0 0 18 18" aria-hidden="true">${path}</svg></button>`).join("")}</div><div>${Object.entries(COLOURS).map(([name, c]) => `<button type="button" data-colour="${c}" title="${name}" aria-label="${name}"><i style="background:${c}"></i></button>`).join("")}</div><button type="button" class="clear" disabled>Clear</button>`;
  host.querySelector(".greeting").before(node);
  host.querySelector(".greeting").parentNode.append(bar);
  let tool = "pencil", colour = COLOURS.White, dots = 1, W = 0, H = 0, w = 0, h = 0, cols = 0, rows = 0, mask = null, line = null;
  const clear = bar.querySelector(".clear");

  function choose() {
    for (const b of bar.querySelectorAll("[data-tool]")) b.setAttribute("aria-pressed", b.dataset.tool === tool);
    for (const b of bar.querySelectorAll("[data-colour]")) b.setAttribute("aria-pressed", b.dataset.colour === colour);
    const r = Math.max(3, TOOLS[tool][1] / 2), s = Math.ceil(r * 2 + 4), look = tool === "eraser" ? `fill="none" stroke="${COLOURS.White}"` : `fill="${colour}" stroke="#0e0d0d"`;
    host.style.cursor = !ROOMY.matches ? "" : tool === "fill" ? "crosshair" : `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" ${look}/></svg>`)}') ${s / 2 | 0} ${s / 2 | 0}, crosshair`;
  }
  bar.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b === clear) wipe();
    else if (b.dataset.tool) tool = b.dataset.tool;
    else { colour = b.dataset.colour; if (tool === "eraser") tool = "pencil"; }
    choose();
  });
  function wipe() { g.clearRect(0, 0, W, H); m.clearRect(0, 0, W, H); mask?.fill(0); clear.disabled = node.hidden = true; }

  /** The sheet lies around the middle of the page, as the sentence does. It grows with the page and never gets smaller, so nothing of a drawing is lost. */
  function fit() {
    w = host.clientWidth; h = host.clientHeight;
    const wide = Math.max(W, Math.ceil(w / 4) * 4), high = Math.max(H, Math.ceil(h / 4) * 4), was = W ? [node, low].map((c) => { const copy = el("canvas", { width: c.width, height: c.height }); copy.getContext("2d").drawImage(c, 0, 0); return copy; }) : null, x = (wide - W) / 2, y = (high - H) / 2, before = [W, H];
    if (wide === W && high === H) return;
    dots = Math.min(devicePixelRatio || 1, 2);
    W = wide; H = high; cols = Math.ceil(W / GRID); rows = Math.ceil(H / GRID);
    node.width = W * dots; node.height = H * dots; low.width = cols; low.height = rows;
    Object.assign(node.style, { width: `${W}px`, height: `${H}px` });
    for (const [c, by] of [[g, dots], [m, 1 / GRID]]) { c.setTransform(by, 0, 0, by, 0, 0); c.lineCap = c.lineJoin = "round"; }
    if (was) { g.drawImage(was[0], x, y, ...before); m.drawImage(was[1], x, y, ...before); }
    mask = new Uint8Array(cols * rows);
    read(0, 0, W, H);
  }
  /** Takes over into the grid what has changed between these places. */
  function read(x1, y1, x2, y2) {
    const a = Math.max(0, x1 / GRID | 0), b = Math.max(0, y1 / GRID | 0), c = Math.min(cols, Math.ceil(x2 / GRID)), d = Math.min(rows, Math.ceil(y2 / GRID));
    if (c <= a || d <= b) return;
    const data = m.getImageData(a, b, c - a, d - b).data;
    for (let j = b, i = 3; j < d; j++) for (let k = a; k < c; k++, i += 4) mask[j * cols + k] = data[i] > 90 ? 1 : 0;
  }
  const spot = (e) => { const box = host.getBoundingClientRect(); return { x: e.clientX - box.left + (W - w) / 2, y: e.clientY - box.top + (H - h) / 2 }; };
  /** A soft curve through the points: from the middle of the last two to the middle of the next. */
  function draw(p, end) {
    const wide = TOOLS[tool][1], mid = end ? p : { x: (line.last.x + p.x) / 2, y: (line.last.y + p.y) / 2 }, xs = [line.mid.x, line.last.x, mid.x], ys = [line.mid.y, line.last.y, mid.y];
    for (const c of [g, m]) {
      c.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
      c.strokeStyle = colour; c.lineWidth = wide;
      c.beginPath(); c.moveTo(line.mid.x, line.mid.y); c.quadraticCurveTo(line.last.x, line.last.y, mid.x, mid.y); c.stroke();
      c.globalCompositeOperation = "source-over";
    }
    read(Math.min(...xs) - wide, Math.min(...ys) - wide, Math.max(...xs) + wide, Math.max(...ys) + wide);
    line.last = p; line.mid = mid;
    if (tool !== "eraser") clear.disabled = node.hidden = false;
  }
  host.addEventListener("pointerdown", (e) => {
    if (!ROOMY.matches || line || e.button || e.target.closest(".kit-draw") || !host.classList.contains("on") || !W) return;
    const p = spot(e);
    line = { id: e.pointerId, from: p, last: p, mid: p, moved: false };
    try { host.setPointerCapture(e.pointerId); } catch { /* it is gone already */ }
  });
  host.addEventListener("pointermove", (e) => {
    if (!line || e.pointerId !== line.id || tool === "fill") return;
    const all = e.getCoalescedEvents?.() || [];
    for (const each of all.length ? all : [e]) {
      const p = spot(each);
      if (!line.moved && Math.hypot(p.x - line.from.x, p.y - line.from.y) < 4) continue;
      line.moved = true;
      draw(p);
    }
  });
  const lift = (e) => { if (!line || e.pointerId !== line.id) return; if (line.moved) draw(line.last, true); line = null; };
  host.addEventListener("pointerup", lift);
  host.addEventListener("pointercancel", lift);
  host.addEventListener("click", (e) => { if (ROOMY.matches && tool === "fill" && !e.target.closest(".kit-draw")) pour(spot(e)); });

  /** Fills what is closed around this place, or gives something drawn another colour. What is open to the edge of the page is left as it is. */
  function pour(p) {
    const wide = node.width, high = node.height, page = g.getImageData(0, 0, wide, high), d = page.data, start = Math.min(high - 1, Math.max(0, p.y * dots | 0)) * wide + Math.min(wide - 1, Math.max(0, p.x * dots | 0));
    const empty = d[start * 4 + 3] < 200, rgb = colour.match(/\w\w/g).map((v) => parseInt(v, 16)), was = [0, 1, 2].map((i) => d[start * 4 + i]);
    const same = (i) => empty ? d[i * 4 + 3] < 200 : d[i * 4 + 3] >= 200 && Math.abs(d[i * 4] - was[0]) + Math.abs(d[i * 4 + 1] - was[1]) + Math.abs(d[i * 4 + 2] - was[2]) < 60;
    const seen = new Uint8Array(wide * high), todo = [start], left = (W - w) / 2 * dots, top = (H - h) / 2 * dots;
    seen[start] = 1;
    while (todo.length) {
      const i = todo.pop(), x = i % wide, y = i / wide | 0;
      if (empty && (x <= left || y <= top || x >= wide - left - 1 || y >= high - top - 1)) return; // it is open
      for (const [k, there] of [[i - 1, x > 0], [i + 1, x < wide - 1], [i - wide, y > 0], [i + wide, y < high - 1]]) if (there && !seen[k]) { if (same(k)) { seen[k] = 1; todo.push(k); } else seen[k] = 2; } // 2: the soft rim of the line around it
    }
    for (let i = 0; i < seen.length; i++) {
      if (!seen[i] || !empty && seen[i] === 2) continue;
      const a = empty ? d[i * 4 + 3] / 255 : 0; // under the line, or in place of the old colour
      for (let c = 0; c < 3; c++) d[i * 4 + c] = d[i * 4 + c] * a + rgb[c] * (1 - a);
      if (empty) d[i * 4 + 3] = 255;
    }
    g.putImageData(page, 0, 0);
    m.clearRect(0, 0, W, H); m.drawImage(node, 0, 0, W, H);
    read(0, 0, W, H);
  }
  choose();
  ROOMY.addEventListener("change", choose);
  return {
    bar, fit,
    get drawing() { return ROOMY.matches && (!!line?.moved || tool === "fill"); },
    solid(x, y) { if (!ROOMY.matches) return false; const i = (x + (W - w) / 2) / GRID | 0, j = (y + (H - h) / 2) / GRID | 0; return i >= 0 && j >= 0 && i < cols && j < rows && mask[j * cols + i] === 1; },
  };
}
