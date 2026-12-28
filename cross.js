"use strict";
/* Two things that hold all projects together. The cursor is something from the project one is in (Prop for Amplify and Rove, see
   also cursor.js and eye.js). And one crosses at the edge, as in Rybbon: hold the mouse against the left or right side of the page,
   or press there. Something of the next project looks in from that side, and the project then comes in its own way: Rybbon behind
   a line of light, Amplify as a page that turns, Inkmation drawn in with a pen, Rove along its metro line (see .cross in the styles). */
const HAND = { mouse: null }; // where the mouse was last, on any page
addEventListener("pointermove", (e) => { HAND.mouse = e.pointerType === "mouse" && !matchMedia("(any-hover: none)").matches ? { x: e.clientX, y: e.clientY } : null; }, { capture: true, passive: true });

const PROPS = {
  amplify: '<div class="issue"><img src="m/2.webp" alt=""><img src="m/0.webp" alt=""></div>', // a small copy that opens over what can be pressed
  rove: '<svg class="mark" viewBox="0 0 171 177" fill="#a7f07e"></svg>', // the sign from its logo, whose corner points the way
};
let sign = null; // the outline of that sign, once it is loaded
/** The cursor of a project. Gives back how to stop. */
function Prop(part, viewer) {
  const stop = new AbortController(), root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)"), on = (what, act, node = window) => node.addEventListener(what, act, { signal: stop.signal, passive: true });
  const node = el("div", { className: `prop ${part}`, ariaHidden: "true", innerHTML: PROPS[part] });
  const mark = node.querySelector(".mark");
  if (mark) (sign ||= fetch("l/rove.svg").then((r) => r.text()).then((t) => t.match(/<path[^>]*>/)[0])).then((path) => { mark.innerHTML = path; }, () => { sign = null; stopAll(); }); // without it the usual cursor stays
  let was = null, lean = 0, frame = 0;
  function show() {
    const mouse = HAND.mouse;
    root.classList.toggle("faced", !!mouse);
    if (!mouse) return node.remove();
    const home = viewer.open ? viewer : document.body;
    if (node.parentNode !== home) home.append(node);
    node.style.translate = `${mouse.x}px ${mouse.y}px`;
    node.classList.toggle("over", !!document.elementFromPoint(mouse.x, mouse.y)?.closest("a, button:enabled, select, input, label, [role=button], .viewer img, .mag"));
    if (was && !calm.matches) { lean = Math.max(-16, Math.min(16, lean + (mouse.x - was.x) * .5)); frame ||= requestAnimationFrame(settle); }
    was = mouse;
  }
  function settle() { lean *= .88; if (Math.abs(lean) < .1) lean = 0; node.style.setProperty("--lean", `${lean.toFixed(2)}deg`); frame = lean ? requestAnimationFrame(settle) : 0; } // it leans the way it goes
  function stopAll() { stop.abort(); cancelAnimationFrame(frame); node.remove(); root.classList.remove("faced"); }
  on("pointermove", show);
  on("scroll", show);
  on("click", () => setTimeout(() => { if (!stop.signal.aborted) show(); }));
  on("pointerdown", () => node.classList.add("down"));
  on("pointerup", () => node.classList.remove("down"));
  on("pointercancel", () => node.classList.remove("down"));
  on("pointerleave", () => { HAND.mouse = null; show(); }, root);
  show();
  return stopAll;
}

/** A pen goes up and down over the page, and where it was there is the next one. Few pictures a second, as in a film of ink drawings. */
function scribble(way) {
  const w = innerWidth, h = innerHeight, TURNS = w < 666 ? 5 : 10, STEPS = 16, step = (w + 160) / TURNS, half = step * .92, frames = [];
  const wild = (n) => Math.sin(n * 91.7) * .5 + Math.sin(n * 37.3 + 1) * .5; // the same each time, and yet uneven
  const points = Array.from({ length: TURNS + 2 }, (_, i) => [w + 80 - i * step + wild(i) * 24, i % 2 ? h + half * .5 : -half * .5]);
  for (let k = 1; k < STEPS; k++) {
    const far = k / STEPS * (points.length - 1), whole = Math.floor(far), run = points.slice(0, whole + 1), a = points[whole], b = points[whole + 1];
    run.push([a[0] + (b[0] - a[0]) * (far - whole), a[1] + (b[1] - a[1]) * (far - whole)]);
    // Each stroke is a long shape of its own with uneven sides, and all of them together are what one sees.
    const shape = run.slice(1).map(([x2, y2], i) => {
      const [x1, y1] = run[i], N = 18, one = [], two = [];
      for (let j = 0; j <= N; j++) {
        const u = j / N, thick = half * (.84 + .3 * wild(i * 20 + j * 1.9 + k * 3)) * (j === 0 || j === N ? .7 : 1), x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u + (j === N ? Math.sign(y2 - y1) * half * .3 : 0);
        one.push([x - thick, y]);
        two.unshift([x + thick * (.9 + .26 * wild(i + j * 7 + k)), y]);
      }
      const side = y2 >= y1 ? [...one, ...two] : [...one, ...two].reverse(); // all turn the same way, so that they add up
      const p = ([x, y]) => `${(way > 0 ? x : w - x).toFixed(0)} ${y.toFixed(0)}`, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = side.length;
      return `M${p(mid(side[n - 1], side[0]))}${side.map((at, j) => `Q${p(at)} ${p(mid(at, side[(j + 1) % n]))}`).join("")}Z`; // round, as a wet pen
    }).join("");
    frames.push({ clipPath: `path("${shape}")`, offset: (k - 1) / (STEPS - 1), easing: "steps(1, end)" });
  }
  frames.push({ clipPath: `path("M0 0H${w}V${h}H0Z")`, offset: 1 });
  return document.documentElement.animate(frames, { duration: 900, pseudoElement: "::view-transition-new(root)", fill: "both" });
}

/** The edges. next(way) says what lies on that side, as { part, name, colour }, or nothing; go(way) goes there. */
function Edges(next, go) {
  const PEEK = { rybbon: "<i></i>", amplify: '<img src="m/0.webp" alt="">', inkmation: FACE, rove: "<u></u>" };
  const NEAR = 110, HOLD = 550, root = document.documentElement, wide = matchMedia("(min-width: 666px)"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const sides = [-1, 1].map((way) => {
    const peek = el("div", { className: "peek" }), name = document.createElement("b"), node = el("div", { className: `light edge ${way < 0 ? "left" : "right"}`, ariaHidden: "true" }, peek, name);
    document.body.append(node);
    return { way, node, name, peek };
  });
  const fill = (s, to) => { s.node.style.setProperty("--ray", to.colour); if (s.node.dataset.part !== to.part) { s.node.dataset.part = to.part; s.peek.innerHTML = PEEK[to.part]; s.name.textContent = to.name; } };
  let held = 0, side = null, away = false; // away: it has been inside the page since the last crossing, or since the page opened
  const rest = () => { clearTimeout(held); held = 0; side?.node.classList.remove("held"); side = null; };
  const cross = (way) => { rest(); away = false; for (const { node } of sides) node.style.setProperty("--near", 0); root.classList.add("crossed"); go(way); setTimeout(() => root.classList.remove("crossed"), 1000); }; // what looked in is gone at once
  const at = (e) => { // which edge the mouse is at, and how near it is to each
    const w = root.clientWidth, ok = e.pointerType === "mouse" && HAND.mouse && wide.matches && e.clientX < w;
    return ok ? [e.clientX, w - 1 - e.clientX] : null;
  };
  addEventListener("pointermove", (e) => {
    const far = at(e), edge = parseFloat(getComputedStyle(root).getPropertyValue("--frame")) || 15;
    let over = null;
    sides.forEach((s, i) => {
      const to = far && far[i] < NEAR ? next(s.way) : null;
      s.node.style.setProperty("--near", to && away ? (.75 * (1 - far[i] / NEAR) ** 1.5).toFixed(3) : 0);
      if (!to) return;
      s.node.style.setProperty("--at", `${e.clientY}px`);
      fill(s, to);
      if (far[i] < edge) over = s;
    });
    if (!over) { rest(); away = true; return; }
    if (e.buttons || !away) return rest(); // something is being dragged, or one has just come across
    if (over === side) return;
    rest();
    side = over;
    side.node.classList.add("held");
    held = setTimeout(cross, HOLD, side.way);
  }, { passive: true });
  addEventListener("pointerdown", (e) => { if (side && e.button === 0) cross(side.way); else rest(); });
  root.addEventListener("pointerleave", () => { rest(); /* away stays as it is: the pages that change tell of this too, while the mouse is still at the edge */ for (const { node } of sides) node.style.setProperty("--near", 0); });
  addEventListener("blur", rest);
  /** Once, what is next looks in from the right for a moment, so that one knows it is there. */
  let told = false;
  return function tell() {
    const to = next(1), s = sides[1];
    if (told || !to || !wide.matches || calm.matches || !matchMedia("(any-hover: hover)").matches) return;
    told = true;
    setTimeout(() => {
      const now = next(1);
      if (!now || side) return;
      fill(s, now);
      s.node.style.setProperty("--at", "50vh");
      s.node.classList.add("hint");
      setTimeout(() => s.node.classList.remove("hint"), 1500);
    }, 1600);
  };
}
