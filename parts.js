"use strict";
/* What Rybbon does, to be tried on its page: the same parts as on rybbon.app, from its home.js and lock.js. Each function fills a
   place on the page. They rest while out of sight. */

const Parts = (() => {
const within = (v, least, most) => Math.min(most, Math.max(least, v));
const whenSeen = (node, seen, threshold = 0) => new IntersectionObserver((all) => seen(all.at(-1).isIntersecting), { threshold }).observe(node);

/* Numbers drawn in dots, five across and seven down */
const GLYPHS = {
  0: "01110 10001 10001 10001 10001 10001 01110", 1: "00100 01100 00100 00100 00100 00100 01110",
  2: "01110 10001 00001 00110 01000 10000 11111", 3: "01110 10001 00001 00110 00001 10001 01110",
  4: "10001 10001 10001 01111 00001 00001 00001", 5: "11111 10000 11110 00001 00001 10001 01110",
  6: "01110 10000 10000 11110 10001 10001 01110", 7: "11111 00001 00001 00010 00100 00100 00100",
  8: "01110 10001 10001 01110 10001 10001 01110", 9: "01110 10001 10001 01111 00001 00001 01110",
  "%": "11001 11001 00010 00100 01000 10011 10011",
};

function drawDots(node, text, label = text) {
  if (node.dataset.text === text) return;
  node.dataset.text = text;
  node.setAttribute("role", "img");
  node.setAttribute("aria-label", label);
  node.replaceChildren(...[...text].map((character) => {
    const rows = (GLYPHS[character] || "").split(" ");
    const glyph = svg("svg", { viewBox: rows.length > 1 ? "0 0 50 70" : "0 0 14 70" });
    rows.forEach((row, y) => [...row].forEach((dot, x) => {
      if (dot === "1") glyph.append(svg("circle", { cx: x * 10 + 5, cy: y * 10 + 5, r: 3.7 }));
    }));
    return glyph;
  }));
  return node;
}

/** One that drifts by itself, and that a finger or the mouse pushes about. If it is calm, only a press does. */
function ball(seed, look, place, calm) {
  const orb = new Orb(seed);
  orb.wear(look, null);
  orb.node.onpointerdown = (e) => orb.press(e);
  // Once when the mouse moves onto it, but not when it only rolls by under one that stands still.
  let over = false;
  orb.node.onpointermove = (e) => { if (!calm && e.pointerType === "mouse" && !over) { over = true; orb.press(e); } };
  orb.node.onpointerleave = () => { over = false; };
  whenSeen(place || orb.node, (seen) => {
    orb.node.classList.toggle("unseen", !seen); // nothing is drawn out of sight
    if (seen) Orb.go();
  });
  return orb;
}

// The three scenes that Rybbon starts with, and what someone may have added, up to the twelve there is room for. Each has its own colours.
const SCENES = [
  ["Call", "ember", 52], ["Work", "green", 67], ["Movie night", "pink", 41], ["Gaming", "lagoon", 23],
  ["Focus", "amber", 14], ["Music", "violet", 35], ["Reading", "meadow", 72], ["Podcast", "garnet", 29],
  ["Study", "teal", 11], ["Party", "citrus", 58], ["Late night", "graphite", 46], ["Streaming", "aurora", 83],
];
const scene = ([name, look, seed], place) => el("div", {}, ball(seed, look, place).node, el("b", { textContent: name }));

/** The colours of the orbs for sound, new with every visit: one of each row, so that no two look alike, in any order. */
const any = (list) => list.splice(Math.floor(Math.random() * list.length), 1)[0];
const rows = [["teal", "lagoon"], ["sunset", "ember", "amber", "citrus"], ["green", "meadow", "aurora"], ["violet", "pink", "garnet", "graphite"]];
const colours = Array.from({ length: 4 }, () => any(any(rows)));

/** Two computers and what goes from the first to the second. The button swaps them, as in the app. */
function route(texts, seed, [pc, mac], swapped) {
  const looks = { "Windows PC": pc, MacBook: mac }, node = el("div", { className: "ends" });
  let names = Object.keys(looks), turns = 0;
  if (swapped) names.reverse();
  const ends = texts.map((text, i) => {
    const end = { orb: ball(seed + i * 7.3, looks[names[i]], node, true), name: el("b", { textContent: names[i] }) };
    node.append(el("div", {}, end.orb.node, el("span", { className: "soft", textContent: text }), end.name));
    return end;
  });
  const swap = el("button", { type: "button", ariaLabel: "Swap the two computers", title: "Swap" });
  swap.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 8.5h14M14.5 4.5l4 4-4 4M19.5 15.5h-14M9.5 11.5l-4 4 4 4"/></svg>';
  swap.onclick = () => {
    names.reverse();
    swap.firstChild.style.rotate = ++turns * 180 + "deg";
    ends.forEach(({ orb, name }, i) => { orb.wear(looks[names[i]], null); name.textContent = names[i]; });
  };
  node.append(swap);
  return node;
}

const ICONS = {
  photo: '<rect x="4" y="5" width="16" height="14" rx="3.5"/><circle cx="9" cy="10" r="1.4"/><path d="M5 17l4.6-3.8 2.8 2.2 3.2-3.2 4 3.6"/>',
  page: '<path d="M7 3.5h6.5L18.5 8.5v9a3 3 0 0 1-3 3H7.5a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3zM13.5 3.8V8.5h4.7"/>',
  folder: '<path d="M3.5 8a2.5 2.5 0 0 1 2.5-2.5h3.2l2.3 2.5H18a2.5 2.5 0 0 1 2.5 2.5v6A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5z"/>',
};
const FILES = [
  ["photo", "Beach.jpg", "violet", 35], ["page", "Trip plan.pdf", "teal", 11], ["folder", "Holiday", "ember", 52], ["photo", "Garden.jpg", "green", 67],
  ["page", "Budget.xlsx", "lagoon", 23], ["photo", "Party.jpg", "pink", 41], ["folder", "Music", "garnet", 29], ["page", "Recipe.pdf", "amber", 14],
  ["photo", "Lake.jpg", "aurora", 83], ["page", "Letter.docx", "graphite", 46], ["folder", "Work", "citrus", 58], ["photo", "Forest.jpg", "meadow", 72],
];
const AROUND = 2.36; // from the middle of the ring to that of a ball in it, in balls
const FLIGHT = 900; // milliseconds
const STEP = 1.22; // from one ball to the next, in the ring as well as beside it

/** Files as balls. They go into the ring one after the other, and the number in it counts them. When it is full it starts anew.
    A press sends one there, or back, and they can be dragged as well. The ring turns as the page is scrolled. */
function sorting(node) {
  const small = () => node.clientWidth < 600;
  const ring = node.querySelector(".ring"), number = ring.querySelector(".dots"), hollows = [...ring.querySelectorAll("i")], held = hollows.map(() => null);
  let timer, seen = false, size = 0, center = [0, 0], turn = 0; // how often the ring has gone round
  const files = FILES.map(([icon, name, look, seed], i) => {
    const orb = ball(seed, look, node), item = el("div", { className: "file", tabIndex: 0, role: "button" }, el("div", {}, orb.node));
    item.firstChild.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[icon]}</svg>`);
    return { orb, item, name, i, place: [0, 0], from: null, since: 0 }; // where it is, and where it flies from since when
  });
  const at = (file) => held.indexOf(file); // which hollow it is in, or -1

  /** Show which hollow is the next to get one, or none. */
  const aim = (n) => hollows.forEach((hollow, i) => hollow.classList.toggle("next", i === n));

  /** Where a hollow is, in balls from the middle. The first starts at the top, and they go round with the clock. */
  const round = (n) => (n / 12 + turn) * 2 * Math.PI;
  const spot = (n) => [Math.sin(round(n)) * AROUND, -Math.cos(round(n)) * AROUND];
  /** Where a file waits: on a large screen in two columns at the edge of the page, one half on the right and the other straight across from it. */
  function beside(i) {
    if (small()) { // in two rows below the ring, the first to leave at the ends
      const column = [0, 5, 1, 4, 2, 3][i % 6];
      return [((i < 6 ? column : 5 - column) - 2.5) * 1.166, 3.9 + (i < 6 ? 0 : 1.166)];
    }
    const right = node.offsetWidth / 2 / size - .9 - (i % 6 < 3 ? STEP : 0), down = (i % 3 - 1) * STEP;
    return i < 6 ? [right, down] : [-right, -down];
  }
  const count = () => drawDots(number, String(held.filter(Boolean).length));

  /** Put all of them where they are by now. The hollows go round, and so do the files in them. */
  function place() {
    hollows.forEach((hollow, n) => { hollow.style.translate = spot(n).map((far) => `${(far * size).toFixed(1)}px`).join(" "); });
    for (const file of files) {
      if (file.item.classList.contains("held")) continue;
      const goal = at(file) < 0 ? beside(file.i) : spot(at(file)), gone = still.matches || !file.from ? 1 : Math.min(1, (performance.now() - file.since) / FLIGHT);
      const eased = gone < .5 ? 4 * gone ** 3 : 1 - (2 - 2 * gone) ** 3 / 2;
      if (gone === 1) file.from = null;
      put(file, goal.map((far, i) => (gone === 1 ? far : file.from[i] + (far - file.from[i]) * eased)));
    }
  }
  function put(file, [right, down]) {
    file.place = [right, down];
    file.item.style.translate = [right, down].map((far, i) => `${(center[i] + (far - .5) * size).toFixed(1)}px`).join(" ");
  }

  /** From now on it belongs in that hollow, or beside the ring, and flies there. */
  function send(file, n) {
    if (at(file) >= 0) held[at(file)] = null;
    if (n >= 0) held[n] = file;
    file.from = file.place;
    file.since = performance.now();
    file.item.ariaLabel = `${file.name}, on ${n < 0 ? "MacBook. Send it" : "Windows PC. Take it back"}`;
    if (still.matches) place();
  }

  /** Have it fly to that hollow, or back out. */
  function move(file, n) {
    send(file, n);
    if (still.matches) { count(); return; }
    if (n >= 0) aim(n);
    file.item.style.zIndex = 20;
    file.item.firstChild.animate([{}, { translate: "0 -45%", scale: 1.06, offset: .45 }, {}], { duration: FLIGHT, easing: "ease-in-out" });
    setTimeout(() => {
      if (file.item.classList.contains("held")) return; // caught on its way
      file.item.style.zIndex = 1;
      count();
      if (hollows[n]?.classList.contains("next")) aim();
      const { left, top, width } = file.item.getBoundingClientRect();
      if (at(file) >= 0) file.orb.press({ clientX: left + width / 2, clientY: top + width / 2 });
    }, FLIGHT);
  }

  const middle = (one) => { const { left, top, width, height } = one.getBoundingClientRect(); return [left + width / 2, top + height / 2]; };
  const apart = (one, other) => { const [a, b] = middle(one), [x, y] = middle(other); return Math.hypot(a - x, b - y); };
  /** The free hollow nearest to a file, or -1. */
  const nearest = ({ item }) => held.flatMap((one, n) => (one && one.item !== item ? [] : [n])).sort((a, b) => apart(hollows[a], item) - apart(hollows[b], item))[0] ?? -1;
  /** The same for one that is dragged, if it is over the ring. */
  const under = (file) => (apart(ring, file.item) < ring.offsetWidth / 2 + size * .3 ? nearest(file) : -1);

  const next = (after) => { clearTimeout(timer); if (seen && !still.matches) timer = setTimeout(step, after); };
  function step() {
    // From both ends in turn, and each from its own side, so that both sides empty alike.
    const n = [0, 6, 1, 7, 2, 8, 3, 9, 4, 10, 5, 11].find((n) => !held[n]) ?? -1;
    if (n >= 0) {
      const waiting = files.filter((file) => at(file) < 0);
      const right = ((n / 12 + turn) % 1 + 1) % 1 < .4999;
      move(waiting.find((file) => file.i < 6 === right) || waiting[0], n);
      if (held.includes(null)) next(1300);
      else {
        // A last ripple goes round, as all of them are there.
        held.forEach((file, i) => setTimeout(() => { const [clientX, clientY] = middle(file.item); file.orb.press({ clientX, clientY }); }, 1300 + i * 90));
        next(4800);
      }
    } else {
      files.forEach((file, i) => setTimeout(() => { if (!file.item.classList.contains("held")) move(file, -1); }, i * 70));
      next(3400);
    }
  }

  for (const file of files) {
    const { item } = file, press = () => { move(file, at(file) < 0 ? nearest(file) : -1); next(6000); };
    let from, far, start;
    item.onpointerdown = (e) => {
      if (e.button) return;
      item.setPointerCapture(e.pointerId);
      [from, far, start] = [[e.clientX, e.clientY], 0, file.place];
      clearTimeout(timer);
    };
    item.onpointermove = (e) => {
      if (!from) return;
      const by = [e.clientX - from[0], e.clientY - from[1]];
      far = Math.max(far, Math.hypot(...by));
      if (far < 5) return;
      item.classList.add("held");
      put(file, by.map((moved, i) => start[i] + moved / size));
      item.style.zIndex = 30;
      aim(under(file));
    };
    item.onpointerup = item.onpointercancel = (e) => {
      if (!from) return;
      from = null;
      item.classList.remove("held");
      if (far < 5) { if (e.type === "pointerup") press(); else next(6000); return; }
      const n = under(file);
      send(file, n);
      item.style.zIndex = 1;
      aim();
      count();
      next(6000);
    };
    item.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(); } };
  }
  files.forEach((file) => send(file, { 0: 0, 6: 6 }[file.i] ?? -1)); // two are there already, so that it shows at once what this is
  files.forEach((file) => { file.from = null; });
  count();
  node.append(...files.map((file) => file.item));
  ride(node, { gone: 0, drift: 0, pull: .4 }, (gone) => {
    if (Math.abs(gone - turn) < 1e-5 && !files.some((file) => file.from)) return; // all of it lies still
    turn = gone;
    place();
  });
  new ResizeObserver(() => {
    size = hollows[0].offsetWidth;
    center = [ring.offsetLeft + ring.offsetWidth / 2, ring.offsetTop + ring.offsetHeight / 2];
    place();
  }).observe(node);
  whenSeen(node, (now) => { if (now !== seen) { seen = now; next(1200); } }, .4);
}

/** The two buttons beside something that goes round. While one is held, it goes that way and faster. After that it goes on that
    way as it did before. The function that comes back tells which way it goes, and whether a button is held. */
function holding(node) {
  let way = 1, held;
  for (const button of node.querySelectorAll("[data-way]")) {
    const hold = () => { way = +button.dataset.way; held = button; button.classList.add("held"); };
    const leave = () => { if (held === button) held = null; button.classList.remove("held"); };
    button.onpointerdown = (e) => {
      if (e.button) return;
      button.setPointerCapture(e.pointerId); // so that it counts as let go beside the button too
      hold();
    };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = button.onkeyup = button.onblur = leave;
    button.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hold(); } };
    button.oncontextmenu = (e) => e.preventDefault(); // a finger that stays asks for it
  }
  return () => [way, !!held];
}

/** Something that moves on by itself while it is on the screen: faster while the page is scrolled down, and back while it is
    scrolled up. place(gone) puts it where it is then. drift is how much further it gets in a second by itself, and pull how
    strongly scrolling takes it along. held tells which way it goes, and whether it goes faster now. The function that comes back puts it there again, after its size has changed. */
function ride(node, { gone, drift, pull, held = () => [1, false] }, place) {
  let speed = drift, pulled = 0, last = 0, from = 0, seen = false;
  function step(time) {
    if (!seen) return;
    const past = Math.min(.1, (time - last) / 1000);
    if (past > 0) {
      const scrolled = (scrollY - from) / past / innerHeight; // screens a second
      pulled += (within(scrolled * .9 - (scrolled < 0 ? .3 : 0), -3, 3) - pulled) * (1 - Math.exp(-past * 7));
      const [way, fast] = held();
      speed += (way * drift * (fast ? 9 : 1) - speed) * (1 - Math.exp(-past * (fast ? 5 : 2.5))); // it picks up soon, and runs out slowly
      gone += (speed + way * pull * pulled) * past;
      [last, from] = [time, scrollY];
      place(gone);
    }
    requestAnimationFrame(step);
  }
  whenSeen(node, (now) => {
    if (now === seen || still.matches) return;
    seen = now;
    [last, from, pulled] = [performance.now(), scrollY, 0];
    if (seen) requestAnimationFrame(step);
  });
  return () => { seen &&= !still.matches; place(gone); };
}

/** What is in there goes round in space, on a circle that is seen a little from above. wide is how far it is from the middle of
    that circle to its edge, in widths of the node, and deep how far away one looks at it from, in such distances: the closer,
    the smaller are those at the back. tilt is how much one looks from above. */
function orbit(node, { wide, deep, tilt, ...how }) {
  const items = [...node.children];
  let far = 0;
  const place = ride(node, how, (gone) => items.forEach((item, i) => {
    const turn = 2 * Math.PI * (gone + i / items.length), front = Math.cos(turn);
    item.style.transform = `translate3d(${(Math.sin(turn) * far).toFixed(1)}px, ${(front * far * tilt).toFixed(1)}px, ${((front - 1) * far).toFixed(1)}px)`;
    const near = Math.round((front + 1) * 100) / 200;
    if (near === item.near) return; // too little to be seen
    item.near = near;
    item.style.setProperty("--near", near);
    item.classList.toggle("back", front < -.2);
  }));
  const start = () => {
    far = node.clientWidth * wide();
    node.style.perspective = far * deep + "px";
    place();
  };
  new ResizeObserver(start).observe(node); // the first time once it is on the page
  calm.addEventListener("change", start);
}

/** The padlock. It is worked out point by point on the graphics chip, so it can be turned: it looks towards the mouse, and shuts
    when it comes into view. It is only drawn while it moves. */
function padlock(box) {
  const canvas = el("canvas", { ariaHidden: "true" }), part = box;
  box.append(canvas);
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
  const SHAPE = `
precision highp float;
uniform vec2 size, turn;  // of the picture; to the side and up
uniform float swing, lift; // how far open the bow is
uniform float dark;

float rounded(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - r; }
float body(vec3 p) {
  p.y += .55;
  vec2 q = vec2(rounded(p.xy, vec2(1.42, 1.08), .48), abs(p.z) - .3);
  return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - .2;
}
float bow(vec3 p) {
  p.y -= lift;
  p.x += .86; // it swings about its left leg
  float c = cos(swing), s = sin(swing);
  p.xz = vec2(c * p.x - s * p.z, s * p.x + c * p.z);
  p.x -= .86;
  float end = p.x < 0. ? -.7 : .35;
  float d = length(vec2(length(vec2(p.x, max(p.y - 1.25, 0.))) - .86, p.z)) - .25;
  return max(d, end - p.y);
}
float scene(vec3 p) { return min(body(p), bow(p)); }
vec3 slope(vec3 p) {
  vec2 e = vec2(.004, -.004);
  return normalize(e.xyy * scene(p + e.xyy) + e.yyx * scene(p + e.yyx) + e.yxy * scene(p + e.yxy) + e.xxx * scene(p + e.xxx));
}
float light(vec3 n, vec3 at, float wide) { return smoothstep(1. - wide, 1., dot(n, normalize(at))); }
void main() {
  vec2 at = (gl_FragCoord.xy - .5 * size) / size.x;
  vec3 eye = vec3(0., .55, 11.5), way = normalize(vec3(at * .46, -1.));
  float a = cos(turn.x), b = sin(turn.x), c = cos(turn.y), d = sin(turn.y);
  mat3 facing = mat3(a, 0., b, 0., 1., 0., -b, 0., a) * mat3(1., 0., 0., 0., c, -d, 0., d, c);
  vec3 from = facing * eye, to = facing * way;
  float along = dot(vec3(0., .5, 0.) - from, to);
  if (length(from + to * along - vec3(0., .5, 0.)) > 3.2) { gl_FragColor = vec4(0.); return; } // passes it by
  float far = 8., gap, off = 9., edge = 8., point = .46 / size.x; // how many points it passes by, and where
  for (int i = 0; i < 120; i++) {
    gap = scene(from + to * far);
    if (gap / (far * point) < off) { off = gap / (far * point); edge = far; }
    if (gap < .0008 || far > 15.) break;
    far += gap * .95;
  }
  float full = clamp(1.25 - off, 0., 1.); // soft where it ends
  if (full == 0.) { gl_FragColor = vec4(0.); return; }
  vec3 p = from + to * edge, local = slope(p), n = local * facing, r = reflect(way, n);
  // What is close to something else gets less light.
  float open = 1.;
  for (int i = 1; i < 5; i++) { float k = .09 * float(i); open -= (k - scene(p + local * k)) * .9 / float(i); }
  open = clamp(open, .25, 1.);
  vec3 colour = mix(vec3(.215, .237, .255), vec3(.225, .25, .27), dark);
  colour *= .62 + .75 * max(0., dot(n, normalize(vec3(-.55, .75, .6)))) + .22 * n.y + .1 * p.y;
  colour += vec3(.36, .39, .41) * light(r, vec3(-.35, 1., .55), .34) * .62;      // a wide window above
  colour += vec3(.50, .575, .61) * light(r, vec3(1., .25, -.35), .5) * .6;       // a pale one on the right, a little behind
  colour += vec3(.30, .36, .40) * pow(1. - max(0., dot(n, -way)), 3.5) * .55;
  colour *= open;
  colour += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 128.; // so that no bands show
  gl_FragColor = vec4(colour * full, full);
}`;
  const made = gl && (() => {
    const program = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"], [gl.FRAGMENT_SHADER, SHAPE]]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    return Object.fromEntries(["size", "turn", "swing", "lift", "dark"].map((name) => [name, gl.getUniformLocation(program, name)]));
  })();

  if (!made) box.remove(); // the words alone
  else {
    const touched = matchMedia("(hover: none)"), REST = [-.52, .1], aim = [...REST], now = [...REST];
    const soft = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
    let shut = still.matches ? 1 : 0, began = 0, going = false, seen = false;
    const draw = () => {
      if (!canvas.clientWidth) return;
      const scale = Math.min(devicePixelRatio > 1 ? 2 : 1.5, 1250 / canvas.clientWidth), w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(made.size, w, h);
      gl.uniform2f(made.turn, ...now);
      gl.uniform1f(made.swing, .85 * (1 - soft(shut / .55)));
      gl.uniform1f(made.lift, .62 * (1 - soft((shut - .5) / .5) ** 2)); // falls into place
      gl.uniform1f(made.dark, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = (time) => {
      if (began) shut = Math.max(0, Math.min(1, (time - began) / 1100));
      if (shut === 1) began = 0;
      let left = 0;
      for (const i of [0, 1]) { now[i] += (aim[i] - now[i]) * .09; left += Math.abs(aim[i] - now[i]); }
      draw();
      going = seen && (began > 0 || left > .0015);
      if (going) requestAnimationFrame(frame);
    };
    const go = () => { if (!going && seen) { going = true; requestAnimationFrame(frame); } };
    new ResizeObserver(draw).observe(canvas);
    new IntersectionObserver((all) => {
      seen = all.at(-1).isIntersecting;
      if (seen && shut === 0 && !began) began = performance.now() + 500;
      if (!still.matches) go();
    }, { threshold: .45 }).observe(box);
    part.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || still.matches) return;
      const { left, top, width, height } = canvas.getBoundingClientRect();
      aim[0] = REST[0] - within((e.clientX - left) / width - .5, -1, 1) * .5;
      aim[1] = REST[1] + within((e.clientY - top) / height - .5, -.6, .6) * .34;
      go();
    });
    // There is no mouse on a phone, so scrolling turns it.
    const roll = () => {
      if (!box.isConnected) { removeEventListener("scroll", roll); return; }
      if (!seen || !touched.matches || still.matches) return;
      const { top, height } = canvas.getBoundingClientRect();
      aim[0] = REST[0] + within((top + height / 2) / innerHeight - .5, -.5, .5) * 1.1;
      go();
    };
    addEventListener("scroll", roll, { passive: true });
    part.addEventListener("pointerleave", () => { [aim[0], aim[1]] = REST; go(); });
  }
}

/** Whose camera it is, and where it is used. While it is used, the two are one. */
function camera(place) {
  const pair = new Pair(), button = el("button", { type: "button" });
  let used = false;
  const wear = () => { pair.wear(["sunset", "teal"], used); button.textContent = used ? "End the call" : "Start a call"; };
  button.onclick = () => { used = !used; wear(); };
  place.append(pair.node, el("div", { className: "under" }, el("p", {}, el("span", { textContent: "Camera on" }), el("b", { textContent: "MacBook" })), button, el("p", {}, el("span", { textContent: "Used on" }), el("b", { textContent: "Windows PC" }))));
  wear();
  let shown = false;
  whenSeen(pair.node, (now) => {
    pair.node.classList.toggle("unseen", !now);
    if (now) Orb.go();
    if (now && !shown) { shown = true; setTimeout(() => { if (!used) button.click(); }, 1100); }
  }, .3);
}

/** The smaller ones: a drawing, what it is and what it does. */
const MORE = [
  ["Second screen", "The MacBook becomes another screen of the PC, or the PC’s monitor one of the MacBook.",
    '<svg class="figure" viewBox="0 0 400 220" aria-hidden="true"><rect x="1" y="1" width="192" height="168" rx="24" pathLength="1"/><path d="M97 169v50M57 219h80" pathLength="1"/><rect x="207" y="1" width="192" height="168" rx="24" pathLength="1"/><path d="M303 169v50M263 219h80" pathLength="1"/><path d="M193 53h-54a14 14 0 0 0-14 14v36a14 14 0 0 0 14 14h54" pathLength="1"/><path d="M207 53h54a14 14 0 0 1 14 14v36a14 14 0 0 1-14 14h-54" pathLength="1"/><circle class="lit" cx="275" cy="85" r="8"/></svg>'],
  ["See the other screen", "Watch the other computer in a small window that stays in front while you work.",
    '<svg class="figure" viewBox="0 0 400 220" aria-hidden="true"><rect x="1" y="1" width="398" height="218" rx="24" pathLength="1"/><rect x="215" y="99" width="160" height="96" rx="16" pathLength="1"/><path d="M283 131l0 30 8-7 5 11 6-3-5-10 11 0z" pathLength="1"/><circle class="lit" cx="237" cy="121" r="6"/></svg>'],
  ["Copy and paste", "Text and images copied on one computer paste on the other. The last ones stay in a list.",
    '<svg class="figure" viewBox="0 0 400 220" aria-hidden="true"><rect x="1" y="1" width="170" height="140" rx="24" pathLength="1"/><rect x="229" y="1" width="170" height="140" rx="24" pathLength="1"/><path d="M33 39h106M33 103h62" opacity=".6" pathLength="1"/><path d="M261 39h74" opacity=".6" pathLength="1"/><path d="M184 71h32M206 61l10 10-10 10" pathLength="1"/><g class="caret"><path d="M357 60v22" pathLength="1"/></g><g class="key"><rect x="62" y="171" width="48" height="48" rx="14" pathLength="1"/><path d="M93 189a9.5 9.5 0 1 0 0 12" pathLength="1"/></g><g class="key"><rect x="290" y="171" width="48" height="48" rx="14" pathLength="1"/><path d="M306 187l8 17 8-17" pathLength="1"/></g><rect class="lit" x="33" y="65" width="82" height="12" rx="6"/><rect class="lit pasted" x="261" y="65" width="82" height="12" rx="6"/></svg>'],
  ["Quick panel", "One click in the menu bar of a Mac, or by the clock on Windows, opens your scenes and switches.",
    '<svg class="figure" viewBox="0 0 400 220" aria-hidden="true"><rect x="1" y="1" width="398" height="218" rx="24" pathLength="1"/><rect x="25" y="25" width="169" height="72" rx="16" pathLength="1"/><rect x="206" y="25" width="169" height="72" rx="16" pathLength="1"/><path d="M27 137h130" pathLength="1"/><rect x="327" y="124" width="48" height="26" rx="13" pathLength="1"/><path d="M27 182h180" pathLength="1"/><rect x="327" y="169" width="48" height="26" rx="13" opacity=".55" pathLength="1"/><circle class="lit" cx="362" cy="137" r="8"/></svg>'],
  ["Cursor lock", "Keeps the cursor on one computer, for example in a game. Ctrl+Alt+Esc always brings it back.",
    '<svg class="figure" viewBox="0 0 400 220" aria-hidden="true"><rect x="1" y="1" width="398" height="218" rx="24" pathLength="1"/><circle cx="200" cy="110" r="32" pathLength="1"/><circle cx="200" cy="110" r="58" opacity=".6" pathLength="1"/><circle class="dashed" cx="200" cy="110" r="84"/><circle class="lit" cx="200" cy="110" r="11"/></svg>'],
  ["Low power", "Stops the animations and live graphs on a low battery or at set times. Mouse, sound and files go on.",
    '<svg class="figure" viewBox="0 0 400 220" aria-hidden="true"><rect x="1" y="21" width="358" height="178" rx="40" pathLength="1"/><path d="M385 82v56" pathLength="1"/><rect x="31" y="51" width="298" height="118" rx="18" opacity=".6" pathLength="1"/><rect class="lit" x="47" y="67" width="52" height="86" rx="10"/></svg>']];

/* The way of somebody who uses Rybbon for the first time. A chapter is [name, colours]; a step is [what, more, turn], where a turn is
   [when, what, more, whether it leads back]. All of it is as the app and its guide have it. */
const WAY = [
  ["Connect", "teal"],
  ["Install Rybbon", "on both computers"],
  ["Which computer is this?", "the one with the mouse, or the other"],
  ["Add computer", "it shows a code of six digits", ["After 5 minutes", "The code expires", "add it again for a new one", true]],
  ["Pick the computer", "the other one finds it nearby", ["Not found", "Enter its address", "it stands under the code"]],
  ["Enter the code", "once, and never again", ["Not right", "Check the code", "and try again", true]],
  ["Arrange the desk", "drag the screens as they stand on yours"],
  ["Cross over", "lagoon"],
  ["Push against the edge", "a light runs along that side", ["In a game", "Lock the cursor", "Ctrl Alt 0"]],
  ["You are on the other one", "and the keyboard came along", ["Lost it?", "Bring it back", "Ctrl Alt Esc", true]],
  ["Share", "ember"],
  ["Drop a file", "it arrives in Downloads", ["Bad moment", "Pause it", "and go on later", true]],
  ["Copy here, paste there", "text or an image"],
  ["Share the sound", "hear one computer on the other", ["Earphones in", "The sound follows", "to where you plug them in"]],
  ["Take a call", "pink"],
  ["Turn on a scene", "sound and microphone in one press"],
  ["Share the camera", "the MacBook’s, in a call on Windows", ["Not listed", "Reopen the program", "then choose Rybbon Camera", true]],
  ["Turn the scene off", "all goes back to how it was"],
];
const ACROSS = matchMedia("(min-width: 666px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)");
const QUICK = .7; // how far one scrolls for each step to the right, so that it does not take long
let leave = null; // stops the journey of the page that is open

/** The line is drawn as the page is scrolled. On a computer the page stands still for it and it runs to the right; on a phone it runs down. */
function journey(place) {
  let up = false;
  const text = (what, more) => `<b>${what}</b><span>${more}</span>`;
  place.innerHTML = `<ol class="way">${WAY.map(([what, more, turn], i) => {
    if (more in ORBS) return `<li class="chapter"><i class="place"></i><b>${what}</b></li>`;
    if (turn) up = !up;
    return `<li class="step"><div class="box">${text(what, more)}</div>${turn ? `<div class="turn ${up ? "up" : "down"}${turn[3] ? " again" : ""}"><div class="box"><small>${turn[0]}</small>${text(turn[1], turn[2])}</div></div>` : ""}</li>`;
  }).join("")}</ol>`;
  const way = place.firstChild, all = [...way.children], pin = place.parentNode, room = pin.parentNode, stop = new AbortController();
  WAY.filter(([, look]) => look in ORBS).forEach(([, look], i) => way.querySelectorAll(".place")[i].append(ball(9 + i * 17.3, look, place, true).node));
  let spots = [], long = 0, far = 0, drawn = -1;
  function measure() {
    const across = ACROSS.matches;
    spots = all.map((one) => (across ? one.offsetLeft : one.offsetTop));
    long = spots.at(-1) - spots[0];
    far = across ? Math.max(0, way.offsetWidth - place.clientWidth) : 0;
    way.style.setProperty("--long", `${long}px`);
    room.style.height = across ? `${pin.offsetHeight + far * QUICK}px` : "";
    drawn = -1;
    draw();
  }
  function draw() {
    let done = 1;
    if (ACROSS.matches) done = far ? within((pin.getBoundingClientRect().top - room.getBoundingClientRect().top) / (far * QUICK), 0, 1) : 1;
    else if (!still.matches) done = within((innerHeight * .7 - way.getBoundingClientRect().top) / long, 0, 1);
    if (done === drawn) return;
    drawn = done;
    way.style.setProperty("--done", done);
    way.style.translate = ACROSS.matches ? `${-done * far}px` : "";
    all.forEach((one, i) => one.classList.toggle("on", done * long >= spots[i] - spots[0] - 1));
  }
  const sized = new ResizeObserver(measure);
  sized.observe(place);
  sized.observe(way);
  addEventListener("scroll", draw, { passive: true, signal: stop.signal });
  ACROSS.addEventListener("change", measure, { signal: stop.signal });
  document.fonts?.ready.then(() => { if (!stop.signal.aborted) measure(); });
  leave = () => { stop.abort(); sized.disconnect(); };
}

return {
  journey,
  send(place) {
    place.innerHTML = `<div class="ring">${"<i></i>".repeat(12)}<p><span class="dots"></span>of 12 files<span>on Windows PC</span></p></div>`;
    sorting(place);
  },
  sound(place) { place.append(route(["Playing on", "Heard on"], 11, colours), route(["Microphone on", "Used on"], 31, colours.slice(2), true)); },
  camera,
  scenes(place) {
    const small = () => place.clientWidth < 600, ring = el("div", { className: "orbit" });
    const arrow = (way, name, to) => `<button type="button" data-way="${way}" aria-label="Hold to turn the scenes to the ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${to}"/></svg></button>`;
    place.append(ring);
    place.insertAdjacentHTML("beforeend", arrow(-1, "left", "m14.5 5.5-6.5 6.5 6.5 6.5") + arrow(1, "right", "m9.5 5.5 6.5 6.5-6.5 6.5"));
    // On a narrow screen there are fewer, on a circle that is wider than the screen, so that they stay large.
    ring.append(...SCENES.slice(0, small() ? 8 : 12).map((one) => scene(one, ring)));
    orbit(ring, { wide: () => (small() ? .66 : .47), deep: 1.9, tilt: .17, gone: 0, drift: .022, pull: .1, held: holding(place) });
  },
  more(place) {
    place.innerHTML = MORE.map(([name, about, drawing]) => `<li>${drawing}<h3>${name}</h3><p>${about}</p></li>`).join("");
    for (const one of place.children) whenSeen(one, (now) => now && one.classList.add("seen"), .5); // each drawing draws itself once
  },
  lock: padlock,
  /** One small ball for each look, with its name. */
  balls(place, looks, named) { place.append(...looks.map((look, i) => el("li", {}, ball(5 + i * 7.3, look, place, true).node, named(look)))); },
  /** The page is closed: its balls are gone. */
  end() { leave?.(); leave = null; for (const one of [...Orb.all]) if (one.remove) one.remove(); Orb.all = []; },
};
})();
