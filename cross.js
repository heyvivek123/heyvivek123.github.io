"use strict";
/* Two things that hold all projects together. The cursor is something from the project one is in (Prop for Amplify and Rove, see
   also cursor.js and eye.js). And one crosses at the edge, as in Rybbon: hold the mouse against the left or right side of the page,
   or press there. Something of the next project looks in from that side, and the project then comes in its own way: Rybbon as
   the screen beside this one, Amplify as a page that turns, Inkmation behind a curtain, Rove along its metro line (see .cross in the styles). */
const HAND = { mouse: null }; // where the mouse was last, on any page
addEventListener("pointermove", (e) => { HAND.mouse = e.pointerType === "mouse" && !matchMedia("(any-hover: none)").matches ? { x: e.clientX, y: e.clientY } : null; }, { capture: true, passive: true });

const PROPS = {
  ardent: '<span class="ar-putt"><img src="g/ball-small.webp" alt=""></span>',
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
  let was = null, lean = 0, frame = 0, rolled = 0;
  function show() {
    const mouse = HAND.mouse;
    root.classList.toggle("faced", !!mouse);
    if (!mouse) return node.remove();
    const home = viewer.open ? viewer : document.body;
    if (node.parentNode !== home) home.append(node);
    node.style.translate = `${mouse.x}px ${mouse.y}px`;
    node.classList.toggle("over", !!document.elementFromPoint(mouse.x, mouse.y)?.closest("a, button:enabled, select, input, label, [role=button], .viewer img, .mag"));
    if (was && !calm.matches) { lean = Math.max(-16, Math.min(16, lean + (mouse.x - was.x) * .5)); frame ||= requestAnimationFrame(settle); }
    if (was && part === "ardent" && !calm.matches) node.style.setProperty("--roll", `${(rolled += (mouse.x - was.x) * 1.5).toFixed(1)}deg`); // a ball rolls the way it goes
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

/** A page of a magazine that is turned to come to Amplify. It is lifted at its corner and rolls over, so one sees its back, the light on
    the bend and its shadow on the page below. The browser holds a picture of the page that turns, which is cut along the bend, and the
    paper is drawn over it. back: the page comes back and lies down. Gives back how to take it away. */
function Sheet(back) {
  const dots = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight, LONG = 1625, SOFT = 6;
  const node = el("canvas", { className: "leaf-over", ariaHidden: "true", width: w * dots, height: h * dots }), g = node.getContext("2d"), dark = el("canvas", { width: Math.ceil(w / SOFT), height: Math.ceil(h / SOFT) }), d = dark.getContext("2d");
  document.body.append(node);
  const big = Math.max(w, h * .8), page = [[0, 0], [w, 0], [w, h], [0, h]];
  const ease = (t) => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
  let frame = 0, cut = null, begun = 0;
  /** Where the bend is at a moment: its direction, how round it is, how far it has come and where the page ends. */
  function bend(t) {
    const turn = (1 - t) ** 1.4 * .62 + .05, x = Math.cos(turn), y = Math.sin(turn), round = big * (.05 + .1 * Math.sin(Math.PI * Math.min(1, t * .8 + .1))), end = w * x + h * y;
    return { x, y, round, end, at: end - (end + round * 1.5) * t };
  }
  const line = ({ x, y }, s) => { const far = 3 * (w + h); return [[s * x - y * far, s * y + x * far], [s * x + y * far, s * y - x * far], [(s - far) * x + y * far, (s - far) * y - x * far], [(s - far) * x - y * far, (s - far) * y + x * far]]; };
  const clip = (b) => `polygon(${line(b, b.at + b.round * Math.sin(Math.min((b.end - b.at) / b.round, Math.PI / 2))).map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;
  /** The part of a shape between two lines across the page. */
  function slice(shape, { x, y }, from, to) {
    for (const [edge, sign] of [[from, 1], [to, -1]]) {
      const out = [], side = (p) => sign * (p[0] * x + p[1] * y - edge);
      shape.forEach((p, i) => { const q = shape[(i + 1) % shape.length], a = side(p), b = side(q); if (a >= 0) out.push(p); if (a >= 0 !== b >= 0) { const k = a / (a - b); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } });
      shape = out;
      if (!shape.length) break;
    }
    return shape;
  }
  const trace = (on, shape) => { on.beginPath(); shape.forEach(([x, y], i) => on[i ? "lineTo" : "moveTo"](x, y)); on.closePath(); };
  function draw(t) {
    const b = bend(t), { x, y, round, at, end } = b, over = at + Math.PI * round;
    const lies = (s) => s >= over ? at - (s - over) : at + round * Math.sin((s - at) / round); // where a line of the paper is seen
    const moved = (shape) => shape.map((p) => { const s = p[0] * x + p[1] * y, k = lies(s) - s; return [p[0] + k * x, p[1] + k * y]; });
    g.setTransform(dots, 0, 0, dots, 0, 0);
    g.clearRect(0, 0, w, h);
    const parts = [], N = 40, half = at + Math.PI * round / 2;
    for (let i = 0; i < N; i++) { const from = half + (over - half) * i / N, to = half + (over - half) * (i + 1) / N; if (from < end) parts.push([from, to + .6]); }
    if (over < end) parts.push([over, end + 1]);
    // its shadow, soft, on both pages
    d.setTransform(1 / SOFT, 0, 0, 1 / SOFT, 0, 0);
    d.clearRect(0, 0, w, h);
    d.shadowColor = `rgba(0, 0, 0, ${.75 * Math.min(1, (end - at) / (round * 2))})`; d.shadowBlur = round * .55 / SOFT; d.shadowOffsetX = round * .1 / SOFT; d.shadowOffsetY = round * .16 / SOFT; d.fillStyle = "#000";
    const whole = slice(page, b, half, end + 1);
    if (whole.length) { d.beginPath(); for (const [from, to] of [[half, over], [over, end + 1]]) { const p = moved(slice(page, b, from, to)); p.forEach(([px, py], i) => d[i ? "lineTo" : "moveTo"](px, py)); if (p.length) d.closePath(); } d.fill(); }
    g.drawImage(dark, 0, 0, dark.width * SOFT, dark.height * SOFT);
    // The front of the paper gets darker where it starts to rise
    const rise = g.createLinearGradient((at - round * .5) * x, (at - round * .5) * y, (at + round) * x, (at + round) * y);
    rise.addColorStop(0, "#0000"); rise.addColorStop(1, "#000000a0");
    trace(g, slice(page, b, at - round * .5, Math.min(at + round, end))); g.fillStyle = rise; g.fill();
    // Its back is black as the site is. Only the bend takes some light, and its edge a hair of it, so that one sees it is paper
    const last = lies(end), from = at + round, near = Math.min(last, at - round * 1.6), shade = g.createLinearGradient(from * x, from * y, near * x, near * y);
    const stop = (seen, light) => shade.addColorStop(Math.min(1, Math.max(0, (from - seen) / (from - near))), `rgb(${[14, 13, 13].map((v) => v + light | 0)})`);
    for (let i = 0; i <= 14; i++) { const k = i / 14; stop(at + round * Math.sin(Math.PI / 2 * (1 + k)), 20 * Math.exp(-(((k - .55) / .36) ** 2)) + 5 * k); }
    stop(at - round * .8, 3); stop(at - round * 1.6, 0);
    g.beginPath();
    for (const [one, two] of parts) { const p = moved(slice(page, b, one, two)); p.forEach(([px, py], i) => g[i ? "lineTo" : "moveTo"](px, py)); if (p.length) g.closePath(); }
    g.fillStyle = shade; g.fill();
    g.beginPath();
    for (const [p, q] of [[page[1], page[2]], [page[2], page[3]], [page[0], page[1]]]) for (let i = 0, pen = false; i <= 60; i++) {
      const at = [p[0] + (q[0] - p[0]) * i / 60, p[1] + (q[1] - p[1]) * i / 60];
      if (at[0] * x + at[1] * y < half) { pen = false; continue; }
      g[pen ? "lineTo" : "moveTo"](...moved([at])[0]); pen = true;
    }
    g.strokeStyle = "#ffffff38"; g.lineWidth = 1; g.stroke();
  }
  const clear = () => { cancelAnimationFrame(frame); cut?.cancel(); node.remove(); };
  function step(now) {
    begun ||= now;
    const t = Math.min(1, (now - begun) / LONG), k = ease(back ? 1 - t : t);
    if (t === 1) { cut.finish(); node.remove(); return; }
    cut.currentTime = t * LONG;
    cut.effect.setKeyframes({ clipPath: [clip(bend(k)), clip(bend(k))] });
    draw(k);
    frame = requestAnimationFrame(step);
  }
  return { clear, start() {
    const first = clip(bend(back ? 1 : 0));
    cut = document.documentElement.animate({ clipPath: [first, first] }, { duration: LONG, fill: "both", pseudoElement: `::view-transition-${back ? "new" : "old"}(root)`, id: "sheet" });
    cut.pause();
    frame = requestAnimationFrame(step);
  } };
}

/** The stage curtain from the pictures of the Inkmation event. It is there closed with the page, and opens once the first picture
    is loaded. Gives back how to take it away. */
/** Moves the animations by one clock, frame by frame. Left to itself, Safari starts them again when the change of the page ends. Gives back how to stop. */
function Steer(all) {
  const begun = performance.now(), end = Math.max(...all.map((one) => one.effect.getComputedTiming().endTime));
  let frame = 0;
  for (const one of all) one.pause();
  const step = (now) => { const t = Math.max(0, now - begun); if (t >= end) { for (const one of all) one.finish(); return; } for (const one of all) one.currentTime = t; frame = requestAnimationFrame(step); };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

function Curtain(picture) {
  // Folds as strokes of a brush: where each begins, how far down it goes, how thick it is and how it bends.
  const folds = [[58, 0, 610, 11, 26], [150, 300, 860, 10, -24], [214, 0, 430, 8, 18], [306, 0, 860, 12, 30], [404, 420, 860, 8, -18], [462, 0, 560, 11, 24], [566, 0, 330, 7, 14], [604, 360, 860, 10, 20]];
  const ink = folds.map(([x, from, to, thick, bend]) => { const m = (from + to) / 2, down = from ? 0 : thick * .55, up = to >= 860 ? thick * .55 : 0; return `<path d="M${x - down} ${from - 6}C${x + bend - thick / 2} ${m - 90} ${x + bend - thick / 2} ${m + 90} ${x - up} ${to + 6}L${x + up} ${to + 6}C${x + bend + thick / 2} ${m + 90} ${x + bend + thick / 2} ${m - 90} ${x + down} ${from - 6}Z"/>`; }).join("");
  const half = `<svg viewBox="0 0 700 850" preserveAspectRatio="none"><path fill="#c62e30" stroke="#0b0909" stroke-width="9" d="M-20 -20H688C700 90 676 190 686 310S704 520 684 640S690 800 700 870H-20Z"/><g fill="#0b0909">${ink}</g></svg>`;
  // The drapes over it: three bows of cloth, the one in the middle on top
  const bow = (x1, x2, low, strokes) => `<path fill="#c62e30" stroke="#0b0909" stroke-width="7" vector-effect="non-scaling-stroke" d="M${x1} -10C${x1 + (x2 - x1) * .2} ${low} ${x2 - (x2 - x1) * .2} ${low} ${x2} -10Z"/><g fill="#0b0909">${strokes.map(([a, b, deep, thick]) => `<path d="M${a} ${deep * .18}Q${(a + b) / 2} ${deep} ${b} ${deep * .3}Q${(a + b) / 2} ${deep + thick * 2} ${a} ${deep * .18}Z"/>`).join("")}</g>`;
  const swag = `<svg viewBox="0 0 1200 200" preserveAspectRatio="none">${bow(-190, 470, 235, [[-40, 330, 110, 7], [40, 260, 190, 6]])}${bow(730, 1390, 235, [[850, 1230, 110, 7], [930, 1180, 190, 6]])}${bow(250, 950, 265, [[370, 760, 90, 7], [420, 850, 190, 8], [520, 700, 285, 6]])}</svg>`;
  const node = el("div", { className: "curtain", ariaHidden: "true", innerHTML: `<div>${half}</div><div>${half}</div><div class="swag">${swag}</div>` });
  document.body.append(node);
  let late = 0;
  let stop = null;
  const open = () => { clearTimeout(late); node.classList.add("open"); stop = Steer(node.getAnimations({ subtree: true })); };
  if (picture) picture.loading = "eager";
  if (!picture || picture.complete) open(); else { picture.addEventListener("load", open, { once: true }); late = setTimeout(open, 1500); } // nobody waits longer than that
  node.addEventListener("animationend", (e) => { if (e.target === node.children[1]) node.remove(); });
  return () => { clearTimeout(late); stop?.(); node.remove(); };
}

/** How small a page is in the phone, which is itself small times as large as it is drawn. */
const inPhone = (small, column) => Math.min(.9, small * 860 / column);

/** Where the phone on the slide of Rove is and what its screen shows, so that Handset can go on from there. */
function phoneOf(slide) {
  const hand = slide.querySelector(".hand"), svg = hand.querySelector("svg"), box = hand.getBoundingClientRect(), look = getComputedStyle(svg), glass = svg.querySelector("[clip-path]"), copy = glass.cloneNode(true), now = glass.querySelectorAll("*");
  copy.querySelectorAll("*").forEach((node, i) => { const { opacity, transform } = getComputedStyle(now[i]); node.style.cssText = `opacity: ${opacity}; transform: ${transform}; animation: none; transition: none`; });
  return { open: new DOMMatrix(getComputedStyle(hand.querySelector(".peep > div")).transform).f < 2, x: box.left + box.width / 2, y: box.top + box.height / 2, high: hand.offsetHeight, lies: look.getPropertyValue("--lies").trim() || "0deg", lean: (parseFloat(look.getPropertyValue("--mx")) || 0) * 4, screen: copy.innerHTML };
}

/** A phone with the page in it, small enough to fit. It comes closer until its screen is the whole page. All around the phone is black.
    from is what phoneOf gave, or nothing: then it stands in the middle. While the pieces of the app are still on the slide (from.open is
    not there yet), the page comes up over them as a sheet with round corners. It waits for the first picture. Gives back how to take it
    away. The page and the phone only grow and turn, so the graphics card does that by itself. */
function Handset(piece, picture, from) {
  const HIGH = 2108, node = el("div", { className: "handset", ariaHidden: "true" }), phone = document.createElement("div");
  const part = (x, y, wide, high, draw, name = "") => { // a piece of the phone, drawn once, twice as large as on the slide: from then on it only grows
    const canvas = el("canvas", { className: name, width: wide * 2, height: high * 2 }), g = canvas.getContext("2d");
    canvas.style.cssText = `left: ${x * 2}px; top: ${y * 2}px`;
    g.setTransform(2, 0, 0, 2, -x * 2, -y * 2);
    draw(g);
    return canvas;
  };
  const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim(), body = (g) => {
    const box = (colour, x, y, w, h, round = 0) => { g.fillStyle = colour; g.beginPath(); g.roundRect(x, y, w, h, round); g.fill(); }, shine = g.createLinearGradient(0, 0, 512, 0);
    [[0, "#7d9cc0"], [.012, "#4f7fb0"], [.988, "#4f7fb0"], [1, "#7d9cc0"]].forEach((stop) => shine.addColorStop(...stop));
    box(ink, 0, 0, 512, 1054);
    for (const [x, y, h] of [[-5, 213, 37], [-5, 289, 80], [-5, 388, 81], [511, 314, 127]]) box("#8fa6c4", x, y, 6, h, x < 0 ? [3, 0, 0, 3] : [0, 3, 3, 0]);
    box(shine, 0, 0, 512, 1054, 78); box("#000", 6, 6, 500, 1042, 72);
    g.globalCompositeOperation = "destination-out"; box("#000", 24, 25, 464, 1004, 52);
    g.globalCompositeOperation = "source-over"; g.fill(new Path2D("M154 20h204v5q-6 0-6 6v10a24 24 0 0 1-24 24H184a24 24 0 0 1-24-24V31q0-6-6-6z")); box("#1b1b1d", 215, 11, 82, 5, 2.5); box("#101820", 179, 33, 14, 14, 7); box("#34566e", 183.5, 37.5, 5, 5, 2.5);
  };
  const rim = [[0, 0, 512, 80], [0, 974, 512, 80], [-6, 79, 31, 896], [487, 79, 31, 896]].map((place) => part(...place, body)); // only where there is something to see
  const brim = part(-.5, 0, 465, 82, (g) => { g.strokeStyle = "#59614f"; g.stroke(new Path2D("M.5 82V52A52 52 0 0 1 52 .5h360A52 52 0 0 1 463.5 52v30")); }, "brim");
  phone.innerHTML = `<i></i><i></i><i></i><i></i><svg class="shown" viewBox="0 0 512 1054"><defs><clipPath id="glass-2"><rect width="390" height="844" rx="44"/></clipPath></defs><g transform="translate(24 25) scale(1.19)"><g clip-path="url(#glass-2)"><rect width="390" height="844"/>${from?.screen || ""}</g></g></svg>`;
  phone.append(el("div", { className: "glass" }, brim), ...rim);
  const there = !from || from.open; // the page is on the screen already
  if (there) { phone.querySelector(".shown").remove(); brim.parentNode.remove(); }
  node.append(phone);
  document.body.append(node);
  document.body.classList.add("closer");
  const room = node.getBoundingClientRect(), deep = Math.max(innerWidth - 60, innerHeight), column = piece.querySelector(".shots").offsetWidth;
  const place = (x, y, lies, lean, size) => ({ translate: `${x}px ${y}px`, rotate: lies, scale: String(size), transform: `perspective(${deep / size}px) rotateY(${lean}deg)` });
  const x = from ? from.x - room.left - room.width / 2 : 0, y = from ? from.y - room.top - room.height / 2 : 0, lies = from?.lies || "0deg", lean = from?.lean || 0;
  const small = from ? from.high / HIGH : Math.min(room.height * .74 / HIGH, room.width * .6 / 1024), start = place(x, y, lies, lean, small);
  const size = Math.max(room.width / 860, room.height / 1600); // at the end the edge of the phone and its notch are out of sight
  const sheet = (top) => `path("M0 0H1024V${top + 104}H976A104 104 0 0 0 872 ${top}H152A104 104 0 0 0 48 ${top + 104}H0Z")`; // what is left of the app over it
  Object.assign(phone.style, start);
  const k = inPhone(small, column), up = 894 * small - room.height / 2 * k, turn = parseFloat(lies) * Math.PI / 180, first = place(x + up * Math.sin(turn), y - up * Math.cos(turn), lies, lean, k); // its top is right under the notch
  Object.assign(piece.style, first, { transformOrigin: `50% ${room.height / 2}px` });
  const begun = performance.now(), late = from ? 0 : 100, how = { duration: 1625, delay: late + (there ? 0 : 150), easing: "cubic-bezier(.3, 0, .1, 1)", fill: "both" }, rise = { duration: 1105, delay: late, easing: "cubic-bezier(.5, 0, .3, 1)", fill: "both" };
  let frame = 0, moves = [], stop = null;
  const clear = () => { cancelAnimationFrame(frame); stop?.(); moves.forEach((move) => { move.onfinish = null; move.cancel(); }); Object.assign(piece.style, { translate: "", rotate: "", scale: "", transform: "", transformOrigin: "" }); document.body.classList.remove("closer"); node.remove(); };
  if (picture) picture.loading = "eager";
  const wait = (now) => {
    if (((from ? document.documentElement.dataset.moving : now - begun < 180) || (picture && !picture.complete)) && now - begun < 1500) { frame = requestAnimationFrame(wait); return; } // nobody waits longer than that
    const go = (what, { rotate, ...one }, { rotate: _, ...two }, id) => [what.animate([one, two], { ...how, id }), what.animate([{ rotate }, { rotate: "0deg" }], { ...how, duration: 1235, easing: "cubic-bezier(.5, 0, .3, 1)" })]; // it is upright before it is large, so that the page is soon straight
    moves = [...go(phone, start, place(0, 0, "0deg", 0, size), "closer"), ...go(piece, first, place(0, 0, "0deg", 0, 1), ""),
      ...(there ? [] : [phone.querySelector(".shown").animate([{ clipPath: sheet(2058) }, { clipPath: sheet(-60) }], rise), brim.animate([{ transform: "translateY(2008px)" }, { transform: "translateY(-110px)" }], rise)])];
    moves[0].onfinish = clear;
    stop = Steer(moves);
  };
  frame = requestAnimationFrame(wait);
  return clear;
}

/** The ring of orbs from the Files page of Rybbon. It comes from nothing in the middle, turns and opens past the edges, and the page
    is only seen inside of it. then() is called once it is gone. Gives back how to take it away.
    The ring is one picture that only grows and turns: the graphics card does that by itself, so nothing else can hold it up. */
function Opening(then) {
  const cover = el("div", { className: "veil" }), ring = el("div", { className: "round" }), node = el("div", { className: "opening", ariaHidden: "true" }, cover, el("div", {}, ring));
  document.body.append(node);
  Opening.early();
  let frame = 0, done = false;
  const clear = () => { done = true; cancelAnimationFrame(frame); node.remove(); };
  const { width, height } = cover.getBoundingClientRect(), to = Math.hypot(width, height) / 2 / 440; // at the end the clear part of the cover reaches the corners, and the orbs are past them
  const begun = performance.now(), how = { duration: 1820, easing: "cubic-bezier(.4, 0, .3, 1)", fill: "both" };
  const wait = (now) => {
    if (now - begun < 60 || (!Opening.drawn && now - begun < 1200)) { frame = requestAnimationFrame(wait); return; } // it begins while the last page fades, so that it is never just black
    if (Opening.drawn) ring.append(Opening.drawn);
    ring.style.setProperty("--turn", `${180 / to}deg`); // the ring and the clear part follow one number
    node.animate([{ "--wide": "0" }, { "--wide": String(to) }], { ...how, id: "widen" }).onfinish = () => { if (!done) { clear(); then(); } };
  };
  frame = requestAnimationFrame(wait);
  return clear;
}

/** Ardent Club: a golf ball as high as the page rolls over it. In front of it all is black, and behind it the page comes out of the black, softly. way: from which side it comes. */
function Roll(way, picture) {
  const side = way < 0 ? -1 : 1, node = el("div", { className: `roll${side < 0 ? " leftward" : ""}`, ariaHidden: "true", innerHTML: '<i></i><div><img src="g/ball-flat.webp" alt=""></div>' }), [dark, ball] = node.children;
  document.body.append(node);
  let stop = null, ended = false;
  const go = () => {
    if (ended || stop) return;
    const W = node.clientWidth, R = ball.offsetWidth / 2, soft = dark.offsetWidth - 3 * W - 2 * R, from = side > 0 ? -R : W + R, to = side > 0 ? W + soft : -soft, how = { duration: 2000, delay: 140, easing: "cubic-bezier(.38, 0, .42, 1)", fill: "both" }; // it is there, then it rolls
    const at = (x) => `translateX(${x}px)`;
    stop = Steer([dark.animate({ transform: [at(side > 0 ? from : from - W), at(side > 0 ? to : to - W)] }, how), ball.animate({ transform: [at(from - R), at(to - R)] }, how), ball.firstChild.animate({ transform: ["rotate(0)", `rotate(${(to - from) / R}rad)`] }, how)]);
    late = setTimeout(() => node.remove(), 2250);
  };
  const ready = (img) => img ? (img.loading = "eager", img.decode().catch(() => {})) : 0;
  let late = setTimeout(go, 1500); // nobody waits longer than that
  Promise.all([ready(ball.firstChild), ready(picture)]).then(() => { if (!stop) clearTimeout(late); go(); });
  return () => { ended = true; clearTimeout(late); stop?.(); node.remove(); };
}
/** The ring is one picture, made once from the orbs themselves. It is fetched early, so that nothing is drawn when it is asked for. */
Opening.drawn = null;
Opening.early = () => (Opening.coming ||= (() => { const img = Object.assign(new Image(), { src: "ring.webp?v=103", alt: "", draggable: false }); return img.decode().then(() => { Opening.drawn = img; }, () => {}); })());

/** The edges. next(way) says what lies on that side, as { part, name, colour }, or nothing; go(way) goes there. */
function Edges(next, go) {
  const PEEK = { rybbon: "", amplify: '<img src="m/0.webp" alt="">', inkmation: FACE, rove: "<u></u>", ardent: '<img src="g/ball-small.webp" alt="">' };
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
