"use strict";
/* Two things that hold all projects together. The cursor is something from the project one is in (Prop for Amplify and Rove, see
   also cursor.js and eye.js). And one crosses at the edge, as in Rybbon: hold the mouse against the left or right side of the page,
   or press there. Something of the next project looks in from that side, and the project then comes in its own way: Rybbon as
   the screen beside this one, Amplify as a page that turns, Inkmation in a few quick drawings, Rove along its metro line (see .cross in the styles). */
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

/** The edges. next(way) says what lies on that side, as { part, name, colour }, or nothing; go(way) goes there. */
function Edges(next, go) {
  const PEEK = { rybbon: "", amplify: '<img src="m/0.webp" alt="">', inkmation: FACE, rove: "<u></u>" };
  const NEAR = 110, HOLD = 550, root = document.documentElement, wide = matchMedia("(min-width: 666px)"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const sides = [-1, 1].map((way) => {
    const peek = el("div", { className: "peek" }), name = document.createElement("b"), node = el("div", { className: `light edge ${way < 0 ? "left" : "right"}`, ariaHidden: "true" }, peek, name);
    document.body.append(node);
    return { way, node, name, peek };
  });
  const fill = (s, to) => { s.node.style.setProperty("--ray", to.colour); if (s.node.dataset.part !== to.part) { s.node.dataset.part = to.part; s.orb?.remove(); s.orb = null; s.peek.innerHTML = PEEK[to.part]; if (to.part === "rybbon") { s.orb = new Orb(7); s.orb.wear("teal", null, true); s.peek.append(s.orb.node); Orb.go(); } s.name.textContent = to.name; } };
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
