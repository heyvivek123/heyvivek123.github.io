"use strict";
/* The golf game on the page of Ardent Club. The game itself is putt.js; here are the few things it asks for. It is fetched when one comes near. */
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
(() => {
  const stage = document.querySelector(".golf .green"), bar = document.querySelector(".golf .score"); if (!stage) return;
  const button = (label, act) => { const b = el("button", { type: "button", textContent: label }); b.onclick = () => act(b); return b; };
  const on = (b, is) => b.setAttribute("aria-pressed", is), cell = (kind, ...kids) => el("div", { className: kind }, ...kids);
  /** A finger plays only when it starts at the ball. Anywhere else it scrolls the page. */
  const near = (e) => { const r = stage.getBoundingClientRect(), [x, y] = stage.ball(); return Math.hypot(e.clientX - r.left - x, e.clientY - r.top - y) < 64; };
  stage.addEventListener("touchstart", (e) => { if (stage.ball && e.target.matches(".toy-board") && e.touches.length === 1 && near(e.touches[0])) e.preventDefault(); }, { passive: false });
  const hold = (node, begin) => node.addEventListener("pointerdown", (e) => {
    if (e.button || node.held || e.pointerType === "touch" && !near(e)) return; const act = begin(e); if (!act) return;
    e.preventDefault(); node.held = true; node.setPointerCapture(e.pointerId);
    const move = (m) => { if (m.pointerId === e.pointerId) act.move?.(m); }, end = (m) => { if (m.pointerId !== e.pointerId) return; node.held = false; for (const [k, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]]) node.removeEventListener(k, f); act.end?.(m); };
    for (const [k, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]]) node.addEventListener(k, f);
  });
  let stop = null, game = null;
  const load = () => game ||= new Promise((done) => { const s = el("script", { src: "/putt.js?v=132" }); s.onload = () => done(Putt); document.head.append(s); });
  // one course at a time, and none while it is out of sight
  new IntersectionObserver(async (seen) => { if (!seen.at(-1).isIntersecting || stop) return; stop = true; (await load())(stage, bar, { button, on, cell, hold }); }, { rootMargin: "400px" }).observe(stage);
})();
