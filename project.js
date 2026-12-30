"use strict";
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cut = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x) => x * x * (3 - 2 * x);

  /* Everything that is held while you scroll. Each scene gets its share of the way, 0 to 1. */
  const scenes = $$(".pin").map((node) => {
    const track = $(".track", node), leaves = $$(".leaf", node), under = $$(".under", node), sheets = $$("[data-bg]", node), stops = $$("li", node), phones = $$(".phone img", node);
    let to = 0, at = -1;
    const draw = (p) => {
      if (track) track.style.transform = `translateX(${(-p * (track.scrollWidth - innerWidth)).toFixed(1)}px)`;
      else if (leaves.length) {
        const t = cut(p * 1.04 - .015) * leaves.length; for (const i of sheets) if (!i.style.backgroundImage && i.dataset.bg <= t + 3) i.style.backgroundImage = `url(/a/${i.dataset.bg}.webp)`; node.style.setProperty("--p", p.toFixed(4));
        leaves.forEach((leaf, i) => { const o = soft(cut((t - i) * 1.35 - .17)); leaf.style.transform = `rotateY(${(-180 * o).toFixed(2)}deg)`; leaf.style.zIndex = o < .5 ? leaves.length - i : i + 1; leaf.style.visibility = Math.abs(t - i - .5) < 1.8 ? "visible" : "hidden"; });
      } else if (phones.length) {
        const n = phones.length, k = cut(Math.floor(p * n), 0, n - 1); node.style.setProperty("--ride", cut(p * n / (n - 1) - .06).toFixed(4));
        stops.forEach((s, i) => { s.classList.toggle("on", i === k); s.classList.toggle("past", i < k); }); phones.forEach((s, i) => { s.style.translate = i <= k ? "0" : "0 101%"; });
      } else node.style.setProperty("--p", soft(cut((p - .12) / .76)).toFixed(4));
    };
    return { read() { const r = node.getBoundingClientRect(); to = cut(-r.top / (r.height - innerHeight)); }, step() { if (at < 0 || calm) at = to; else at += (to - at) * .18; const moves = Math.abs(to - at) > .0003; if (!moves) at = to; draw(at); return moves; } };
  });
  let going = 0;
  const step = () => { going = scenes.map((s) => s.step()).some(Boolean) ? requestAnimationFrame(step) : 0; };
  const read = () => { for (const s of scenes) s.read(); if (!going) going = requestAnimationFrame(step); };
  if (scenes.length) { addEventListener("scroll", read, { passive: true }); addEventListener("resize", read); addEventListener("load", read); read(); }

  const wall = $(".posts");
  if (wall && !calm) { const move = () => { const r = wall.getBoundingClientRect(); if (r.bottom > -200 && r.top < innerHeight + 200) wall.style.setProperty("--y", cut((innerHeight - r.top) / (innerHeight + r.height)).toFixed(4)); }; addEventListener("scroll", move, { passive: true }); move(); }

  /* Rybbon: the app itself, loaded when it comes near. */
  const place = $(".frame");
  if (place) {
    const frame = document.createElement("iframe"), tabs = $$(".tabs button"); let near = false, scale = 1; frame.title = "Rybbon, working";
    const inside = () => (frame.contentDocument?.readyState === "complete" ? frame.contentWindow.demo : null), tell = () => inside()?.seen(near, scale);
    const mark = (page) => tabs.forEach((t) => t.setAttribute("aria-pressed", t.dataset.page === page));
    new ResizeObserver(() => { const wide = place.clientWidth, across = wide < 600 ? wide : Math.max(1400, wide); scale = wide / across; Object.assign(frame.style, { width: `${across}px`, height: `${place.clientHeight / scale}px`, scale: String(scale) }); tell(); }).observe(place);
    new IntersectionObserver((all) => { near = all.at(-1).isIntersecting; if (near && !frame.src) { frame.src = "/app/demo/index.html"; place.append(frame); } tell(); }, { rootMargin: "300px" }).observe(place);
    tabs.forEach((t) => { t.onclick = () => { mark(t.dataset.page); inside()?.go(t.dataset.page); }; });
    frame.onload = () => { tell(); frame.classList.add("ready"); const now = tabs.find((t) => t.ariaPressed === "true")?.dataset.page; if (now && now !== "desk") inside()?.go(now); frame.contentDocument.addEventListener("click", () => setTimeout(() => { const page = [...frame.contentDocument.querySelectorAll("[id^=page-]")].find((p) => p.offsetWidth)?.id.slice(5); if (page) mark(page); })); };
  }

  /* Inkmation: the stickers lie in a heap, and fly when thrown. */
  const heap = $(".stick");
  if (heap) {
    let W = 0, H = 0, run = 0, then = 0, top = 1; const all = $$("img", heap).map((node, i) => ({ node, i, x: 0, y: 0, vx: 0, vy: 0, a: 0, held: false }));
    const show = (s) => { s.node.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) rotate(${s.a.toFixed(2)}deg)`; };
    const lay = () => { W = heap.clientWidth; H = heap.clientHeight; const cols = W < 760 ? 3 : 6, rows = Math.ceil(all.length / cols), from = H * (W < 760 ? .3 : .34); for (const s of all) { const c = s.i % cols, r = Math.floor(s.i / cols), w = s.node.offsetWidth, h = s.node.offsetHeight; s.x = (c + .5) * W / cols - w / 2 + ((s.i * 37) % 23 - 11) * W / 900; s.y = from + (r + .5) * (H - from) / rows - h / 2 + ((s.i * 53) % 19 - 9) * 2; s.a = (s.i * 47) % 29 - 14; show(s); } };
    const fly = (now) => { const d = Math.min(.033, (now - then) / 1000 || .016); then = now; let moves = false;
      for (const s of all) { if (s.held || !(s.vx || s.vy)) continue; const w = s.node.offsetWidth, h = s.node.offsetHeight; s.x += s.vx * d; s.y += s.vy * d; s.a += s.vx * d * .06; const f = Math.exp(-2.1 * d); s.vx *= f; s.vy *= f;
        if (s.x < 0 || s.x > W - w) { s.vx *= -.6; s.x = cut(s.x, 0, W - w); } if (s.y < 0 || s.y > H - h) { s.vy *= -.6; s.y = cut(s.y, 0, H - h); } if (Math.hypot(s.vx, s.vy) < 6) s.vx = s.vy = 0; else moves = true; show(s); }
      run = moves ? requestAnimationFrame(fly) : 0; };
    for (const s of all) { let px, py, pt; const n = s.node;
      n.onpointerdown = (e) => { n.setPointerCapture(e.pointerId); s.held = true; s.vx = s.vy = 0; n.style.zIndex = ++top; px = e.clientX; py = e.clientY; pt = e.timeStamp; };
      n.onpointermove = (e) => { if (!s.held) return; const dx = e.clientX - px, dy = e.clientY - py, dt = Math.max(8, e.timeStamp - pt) / 1000; s.x += dx; s.y += dy; s.vx = s.vx * .5 + dx / dt * .5; s.vy = s.vy * .5 + dy / dt * .5; px = e.clientX; py = e.clientY; pt = e.timeStamp; show(s); };
      n.onpointerup = n.onpointercancel = (e) => { s.held = false; if (e.timeStamp - pt > 90) s.vx = s.vy = 0; const v = Math.hypot(s.vx, s.vy); if (v > 2600) { s.vx *= 2600 / v; s.vy *= 2600 / v; } if (!run) { then = 0; run = requestAnimationFrame(fly); } }; }
    addEventListener("load", lay); if (document.readyState === "complete") lay(); let was = innerWidth; addEventListener("resize", () => { if (innerWidth !== was) { was = innerWidth; lay(); } });
  }

  /* Ardent: the tags are pendulums. */
  const cords = $$(".tags img");
  if (cords.length) {
    const tags = cords.map((node, i) => ({ node, a: calm ? 0 : i ? -9 : 11, v: 0, k: 4.4 - i * .5 })); let run = 0, then = 0, was = null; const show = (t) => { t.node.style.rotate = `${t.a.toFixed(3)}deg`; };
    const swing = (now) => { const d = Math.min(.033, (now - then) / 1000 || .016); then = now; let moves = false; for (const t of tags) { t.v += (-t.k * t.k * t.a - .8 * t.v) * d; t.a += t.v * d; if (Math.abs(t.a) < .02 && Math.abs(t.v) < .1) t.a = t.v = 0; else moves = true; show(t); } run = moves ? requestAnimationFrame(swing) : 0; };
    const go = () => { if (!run) { then = 0; run = requestAnimationFrame(swing); } }; tags.forEach(show);
    const w = new IntersectionObserver((s) => { if (s.at(-1).isIntersecting) { w.disconnect(); go(); } }, { threshold: .3 }); w.observe($(".tags"));
    tags.forEach((t) => { t.node.addEventListener("pointermove", (e) => { if (was !== null) { t.v = cut(t.v - (e.clientX - was) * .4, -60, 60); go(); } was = e.clientX; }); t.node.addEventListener("pointerleave", () => { was = null; }); t.node.addEventListener("click", (e) => { const r = t.node.getBoundingClientRect(); t.v += e.clientX < r.left + r.width / 2 ? -34 : 34; go(); }); t.node.draggable = false; });
  }
})();
