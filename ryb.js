"use strict";
/* What only the Rybbon page has: the two computers with the cursor that crosses, the first version against the one of today,
   the padlock, and how its parts arrive. */
{
const soon = (ms) => new Promise((done) => setTimeout(done, ms));
const within = (v, least, most) => Math.min(most, Math.max(least, v));
let closed = new AbortController(); // everything below ends with the page
const end = Parts.end;
Parts.end = () => { closed.abort(); closed = new AbortController(); end(); };

/* Rove: two wireframes that become the finished screens as one scrolls, and go back when one scrolls up. A line runs down each. */
Parts.wires = (place) => {
  place.innerHTML = [["home", "home", 1170, 2652, "The home screen"], ["ticket", "step-5", 840, 1904, "The ticket with its QR code"]].map(([from, to, w, h, about]) => `<div><span><img src="t/wire-${from}.svg" width="840" height="1904" alt="${about}, as a wireframe"><img src="t/${to}.webp" width="${w}" height="${h}" decoding="async" alt="${about}, finished"><i></i></span></div>`).join("");
  const all = [...place.children], set = (i, p) => all[i].style.setProperty("--p", p.toFixed(4));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { all.forEach((_, i) => set(i, 1)); return; }
  const now = [0, 0]; let running = 0, last = 0;
  // Down the middle of the screen: it begins when the top of the phone is well in sight and is done before the phone leaves.
  const goal = (i) => { const r = all[i].getBoundingClientRect(), t = within((innerHeight * .62 - r.top) / (innerHeight * .42) - i * .18, 0, 1); return t * t * (3 - 2 * t); };
  const step = (time) => {
    const k = 1 - Math.exp(-Math.min(50, time - (last || time - 16)) / 110); last = time;
    let rest = true;
    all.forEach((_, i) => { const to = goal(i), d = to - now[i]; now[i] = Math.abs(d) < .001 ? to : now[i] + d * k; if (now[i] !== to) rest = false; set(i, now[i]); });
    running = rest || closed.signal.aborted ? 0 : requestAnimationFrame(step); if (!running) last = 0;
  };
  const go = () => { running ||= requestAnimationFrame(step); };
  addEventListener("scroll", go, { passive: true, signal: closed.signal }); addEventListener("resize", go, { signal: closed.signal });
  all.forEach((_, i) => set(i, now[i] = goal(i))); go();
};

/* The light where the cursor crosses, as the app draws it. */
const COLOURS = { mac: ["#ffc79f", "#f07a48", "#c98a86", "#5d8fb8"], pc: ["#c4e8ff", "#3fb0cf", "#1f8f9c", "#7fa9d8"] };
const DEPTH = 190, SECONDS = 1.4, CURVE = [.25, .1, .25, 1];
const shining = (t) => (t < .12 ? t / .12 * (2 - t / .12) : t < .4 ? 1 : (1 - (t - .4) / .6) ** 1.5);
const ease = (t) => {
  const at = (a, b, u) => 3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u * u * b + u ** 3;
  let low = 0, high = 1;
  for (let i = 0; i < 18; i++) { const m = (low + high) / 2; if (at(CURVE[0], CURVE[2], m) < t) low = m; else high = m; }
  return at(CURVE[1], CURVE[3], low);
};

function strip(colours, tail, head, depth, scale) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(tail + head); c.height = Math.ceil(depth);
  const g = c.getContext("2d"), middle = tail / (tail + head), line = g.createLinearGradient(0, 0, c.width, 0);
  [...colours].reverse().forEach((colour, i) => line.addColorStop((i + .5) / 4, colour));
  g.fillStyle = line; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "destination-in";
  const along = g.createLinearGradient(0, 0, c.width, 0), inward = g.createLinearGradient(0, 0, 0, c.height);
  for (let i = 0; i <= 60; i++) { const x = i / 60, n = (x - middle) / (1 - middle); along.addColorStop(x, `rgb(0 0 0 / ${x < middle ? (x / middle) ** 1.7 : (1 - n) ** 2 * (1 + 2 * n)})`); }
  for (let i = 0; i <= 60; i++) { const y = (i / 60) ** 2, z = y * depth / scale; inward.addColorStop(y, `rgb(0 0 0 / ${Math.min(1, .5 * Math.exp(-z / 5) + .72 * Math.exp(-z / 48)) * (1 - y) ** .8})`); }
  g.fillStyle = along; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = inward; g.fillRect(0, 0, c.width, c.height);
  return c;
}


/** Two ways along one side of a screen, from where the cursor crosses to both corners. */
class Light {
  shining = [];

  constructor(canvas) { this.canvas = canvas; }

  shine(edge, at, look, arriving) {
    const canvas = this.canvas, w = canvas.width = canvas.offsetWidth * 2, h = canvas.height = canvas.offsetHeight * 2;
    const length = edge === "left" || edge === "right" ? h : w;
    // These screens are small, so the light reaches a little deeper than to scale.
    const scale = w / 1500, tail = length * (arriving ? 1.3 : .8), head = length * .12 + 40 * scale, from = within(at, .01, .99) * length;
    this.shining = this.shining.slice(-2);
    this.shining.push({ start: performance.now(), far: arriving ? Math.max(from, length - from) : length * .34, tail, edge,
      image: strip(COLOURS[look], tail, head, DEPTH * scale, scale), ways: [[from, length], [from, 0]] });
    if (this.shining.length === 1) requestAnimationFrame((time) => this.frame(time));
  }

  frame(time) {
    const { width: w, height: h } = this.canvas, g = this.canvas.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    this.shining = this.shining.filter((l) => time - l.start < SECONDS * 1000);
    for (const l of this.shining) {
      const t = Math.max(0, (time - l.start) / 1000 / SECONDS), gone = l.far * ease(t);
      g.globalAlpha = shining(t);
      for (const [first, last] of l.ways) {
        // Lay the side along the top, with the light going right.
        const way = last > first ? 1 : -1;
        g.save();
        g.setTransform(...{ left: [0, way, 1, 0, 0, first], right: [0, way, -1, 0, w, first], top: [way, 0, 0, 1, first, 0], bottom: [way, 0, 0, -1, first, h] }[l.edge]);
        g.beginPath(); g.rect(0, 0, Math.abs(last - first), l.image.height); g.clip();
        g.drawImage(l.image, gone - l.tail, 0);
        g.restore();
      }
    }
    if (this.shining.length) requestAnimationFrame((next) => this.frame(next));
  }
}


const OTHER = { pc: "mac", mac: "pc" }, NAMED = { pc: "Windows PC", mac: "MacBook" }, YAW = { pc: .3, mac: -.42 };

/** The two computers. The cursor goes from one to the other by itself, until the visitor's own mouse is over one of them. */
Parts.desks = (place) => {
  const { signal } = closed, both = {};
  let on = "pc", own = false, seen = false, going = false;
  place.innerHTML = ["pc", "mac"].map((id) => `<div class="desk-${id}"><div class="stand"><div class="glass-${id}"><canvas></canvas><i></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2.6v16.6l4.4-4 2.8 6.3 2.9-1.3-2.8-6.2h6z"/></svg></div></div><p><b>${NAMED[id]}</b><span></span></p></div>`).join("");
  const arrive = (id, at = [.5, .6]) => {
    const was = on; on = id;
    for (const [name, one] of Object.entries(both)) { one.node.classList.toggle("here", name === id); one.says.textContent = name === id ? "The cursor is here" : "Connected"; }
    if (was === id || still.matches) return;
    const right = was === "pc";
    both[was].light.shine(right ? "right" : "left", at[1], id, false);
    both[id].light.shine(right ? "left" : "right", at[1], id, true);
  };
  for (const id of ["pc", "mac"]) {
    const node = place.querySelector(`.desk-${id}`), body = node.querySelector(".stand"), face = body.firstChild, device = new Device(body, face);
    both[id] = { node, face, device, arrow: face.querySelector("svg"), light: new Light(face.querySelector("canvas")), says: node.querySelector("span") };
    device.set({ laptop: id === "mac", yaw: YAW[id], faint: false });
    face.onpointerenter = (e) => { if (e.pointerType === "touch") return; own = true; hide(); const r = face.getBoundingClientRect(); arrive(id, [(e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height]); };
    body.onpointermove = (e) => { if (e.pointerType !== "mouse" || still.matches) return; const r = body.getBoundingClientRect(); device.goal = { yaw: YAW[id] + (within((e.clientX - r.x) / r.width, 0, 1) * 2 - 1) * .16, pitch: device.rest.pitch + (within((e.clientY - r.y) / r.height, 0, 1) * 2 - 1) * .08 }; device.move(); };
    body.onpointerleave = () => { device.goal = null; device.move(); };
  }
  /** Safari loses the perspective of a display in the picture it takes of a page that is left. So each is drawn once more, flat, right before. */
  Parts.still = () => {
    const faces = Object.values(both).map((one) => one.face);
    if (!faces.length || faces.some((face) => !face.style.transform)) return Promise.resolve(); // left before they were drawn once
    for (const old of place.querySelectorAll(".flat")) old.remove();
    for (const { node, face } of Object.values(both)) {
      const W = 640, H = 386, stand = face.parentNode, { clientWidth: w, clientHeight: h } = stand, sharp = Math.min(2, devicePixelRatio || 1), m = new DOMMatrix(getComputedStyle(face).transform), pc = face.className === "glass-pc";
      const from = el("canvas", { width: W * 2, height: H * 2 }), g = from.getContext("2d"), to = el("canvas", { className: "flat", width: w * sharp, height: h * sharp }), t = to.getContext("2d");
      const at = (x, y) => { const p = m.transformPoint({ x, y }); return [p.x / p.w * sharp, p.y / p.w * sharp]; };
      g.scale(2, 2);
      const angle = (pc ? 170 : 173.5) * Math.PI / 180, long = (W * Math.abs(Math.sin(angle)) + H * Math.abs(Math.cos(angle))) / 2, a = Math.sin(angle) * long, b = -Math.cos(angle) * long, sky = g.createLinearGradient(W / 2 - a, H / 2 - b, W / 2 + a, H / 2 + b);
      for (const [stop, colour] of pc ? [[0, "#bdccde"], [.36, "#5794a6"], [.8, "#38707a"]] : [[0, "#b8ada6"], [.31, "#d6825e"], [.71, "#738fa3"], [.86, "#5c758a"]]) sky.addColorStop(stop, colour);
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      const light = face.querySelector("canvas"), dot = face.querySelector("i"), arrow = face.querySelector("svg"), seen = getComputedStyle(arrow), [x = 0, y = 0] = seen.translate.split(" ").map((v) => parseFloat(v) || 0);
      if (light.width && light.height) g.drawImage(light, 0, 0, W, H);
      g.globalAlpha = +getComputedStyle(dot).opacity;
      const round = (r, dash) => { g.beginPath(); g.setLineDash(dash); g.arc(W / 2, H / 2, r, 0, 7); };
      round(11, []); g.fillStyle = "#dcf72b"; g.fill();
      g.strokeStyle = "rgb(255 255 255 / .75)"; g.lineWidth = 2.5; round(39.75, []); g.stroke();
      g.globalAlpha *= .6; round(65.75, [7.5, 7.5]); g.stroke(); g.setLineDash([]);
      g.globalAlpha = +seen.opacity; g.translate(x, y); g.scale(46 / 24, 46 / 24); g.fillStyle = "#1a1d21"; g.strokeStyle = "#fff"; g.lineWidth = 1.6;
      const shape = new Path2D(arrow.firstChild.getAttribute("d")); g.fill(shape); g.stroke(shape);
      // Its outline with the round corners, then many small pieces, each nearly without perspective
      const R = 19; t.beginPath();
      for (const [cx, cy, turn] of [[R, R, 2], [W - R, R, 3], [W - R, H - R, 0], [R, H - R, 1]]) for (let i = 0; i <= 8; i++) { const way = (turn + i / 8) * Math.PI / 2; t.lineTo(...at(cx + R * Math.cos(way), cy + R * Math.sin(way))); }
      t.closePath(); t.clip();
      for (let i = 0; i < 20; i++) for (let k = 0; k < 12; k++) {
        const u = W / 20, v = H / 12, [x0, y0] = at(i * u, k * v), [x1, y1] = at((i + 1) * u, k * v), [x2, y2] = at(i * u, (k + 1) * v);
        t.setTransform((x1 - x0) / u, (y1 - y0) / u, (x2 - x0) / v, (y2 - y0) / v, x0, y0);
        t.drawImage(from, i * u * 2, k * v * 2, Math.min(u + 1.5, W - i * u) * 2, Math.min(v + 1.5, H - k * v) * 2, 0, 0, Math.min(u + 1.5, W - i * u), Math.min(v + 1.5, H - k * v));
      }
      stand.append(to);
    }
    const next = () => new Promise((done) => requestAnimationFrame(done)); // the drawing lies over the display first, and is surely there before that goes
    return next().then(next).then(next).then(() => { for (const face of faces) face.style.opacity = 0; });
  };
  signal.addEventListener("abort", () => { Parts.still = null; });
  const hide = () => Object.values(both).forEach((one) => { one.arrow.style.opacity = 0; });
  const glide = (id, from, to, easing) => {
    const { arrow, face } = both[id], at = ([x, y]) => `${face.offsetWidth * x}px ${face.offsetHeight * y}px`;
    arrow.style.opacity = 1;
    return arrow.animate([{ translate: at(from) }, { translate: at(to) }], { duration: 850, easing, fill: "forwards" }).finished.catch(() => {});
  };
  const cross = async () => {
    if (going || still.matches) return;
    going = true;
    await soon(1300);
    while (seen && !own && !signal.aborted) {
      const from = on, to = OTHER[from], right = from === "pc";
      await glide(from, [.5, .56], [right ? 1.06 : -.1, .6], "cubic-bezier(.5, 0, .9, .7)");
      if (own || signal.aborted) break;
      hide(); arrive(to);
      await glide(to, [right ? -.1 : 1.06, .6], [.5, .56], "cubic-bezier(.1, .4, .3, 1)");
      await soon(2600);
    }
    going = false;
  };
  place.onpointerleave = () => { own = false; if (seen) cross(); };
  arrive("pc");
  const watch = new IntersectionObserver(([one]) => { seen = one.isIntersecting; if (seen) cross(); }, { threshold: .4 });
  watch.observe(place); signal.addEventListener("abort", () => watch.disconnect());
};

/** The first version lies over the one of today, up to a line that is dragged. It goes to the middle by itself once. */
Parts.versions = (place) => {
  const { signal } = closed, PAGES = ["sound", "files", "scenes", "camera", "desk"];
  const both = (page) => `<img src="w/${page}-dark.webp" alt="The ${page} page of Rybbon today" width="1920" height="1200"><img class="first" src="w/first-${page}.webp" alt="The ${page} page of ${page === "files" ? "an earlier version" : "the first version, Sidestep"}" width="1920" height="1200">`;
  place.innerHTML = `<div class="picks">${PAGES.map((page, i) => `<button type="button" data-page="${page}" aria-pressed="${!i}">${page}</button>`).join("")}</div>
    <div class="over-under"><div>${both("sound")}</div><i aria-hidden="true"></i><input type="range" min="0" max="100" step=".1" value="100" aria-label="How much of the first version is seen"></div>
    <p><span>First version, Sidestep</span><span>Today, Rybbon</span></p>`;
  const box = place.querySelector(".over-under"), range = box.querySelector("input");
  let at = 100, frame = 0;
  const step = () => {
    const to = +range.value;
    at = still.matches || Math.abs(to - at) < .05 ? to : at + (to - at) * .16;
    box.style.setProperty("--at", `${at.toFixed(2)}%`);
    frame = at === to || signal.aborted ? 0 : requestAnimationFrame(step);
  };
  range.oninput = () => { frame ||= requestAnimationFrame(step); };
  box.style.setProperty("--at", "100%");
  place.querySelector(".picks").onclick = ({ target }) => {
    const page = target.dataset.page; if (!page || target.ariaPressed === "true") return;
    for (const other of target.parentNode.children) other.setAttribute("aria-pressed", other === target);
    place.querySelector("p span").textContent = page === "files" ? "Earlier version" : "First version, Sidestep";
    const old = box.firstElementChild, fresh = el("div", { innerHTML: both(page) });
    Promise.all([...fresh.children].map((img) => img.decode().catch(() => {}))).then(() => {
      if (signal.aborted) return;
      old.after(fresh);
      if (still.matches) return old.remove();
      fresh.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "ease" }).finished.then(() => old.remove(), () => {});
    });
  };
  const watch = new IntersectionObserver(([one]) => {
    if (!one.isIntersecting) return;
    watch.disconnect();
    if (+range.value !== 100) return;
    if (still.matches) { range.value = 50; range.oninput(); return; }
    const began = performance.now() + 450, go = (now) => { // slowly, so that one sees what changes
      if (signal.aborted || box.matches(":active")) return;
      const t = within((now - began) / 1700, 0, 1);
      range.value = 100 - 50 * (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2); range.oninput();
      if (t < 1) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  }, { threshold: .7 });
  watch.observe(box); signal.addEventListener("abort", () => watch.disconnect());
};

/** The padlock of rybbon.app, which shuts as it comes into sight, and what it stands for. */
Parts.vault = (place) => {
  const { signal } = closed;
  place.innerHTML = `<canvas aria-hidden="true"></canvas><ul>
    <li><b>No account</b><span>Nothing to sign up for</span></li><li><b>No cloud</b><span>Directly connected</span></li>
    <li><p class="dots"></p><b>Pairing code</b><span>Only for your computers</span></li><li><b>Encrypted</b><span>With TLS 1.3</span></li></ul>`;
  Parts.dots(place.querySelector(".dots"), "482 915", "A pairing code of six digits");
  const canvas = place.firstChild, gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return place.classList.add("bare");
  signal.addEventListener("abort", () => setTimeout(() => gl.getExtension("WEBGL_lose_context")?.loseContext(), 2000)); // the page that is left is still seen for a moment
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

  if (!made) return place.classList.add("bare");
  const REST = [-.52, .1], aim = [...REST], now = [...REST], soft = (v) => { v = within(v, 0, 1); return v * v * (3 - 2 * v); };
  let shut = still.matches ? 1 : 0, began = 0, going = false, seen = false;
  const draw = () => {
    if (!canvas.clientWidth) return;
    const scale = Math.min(devicePixelRatio > 1 ? 2 : 1.5, 1250 / canvas.clientWidth), w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.uniform2f(made.size, w, h); gl.uniform2f(made.turn, ...now);
    gl.uniform1f(made.swing, .85 * (1 - soft(shut / .55))); gl.uniform1f(made.lift, .62 * (1 - soft((shut - .5) / .5) ** 2)); gl.uniform1f(made.dark, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const frame = (time) => {
    if (began) shut = within((time - began) / 1100, 0, 1);
    if (shut === 1) began = 0;
    let left = 0;
    for (const i of [0, 1]) { now[i] += (aim[i] - now[i]) * .09; left += Math.abs(aim[i] - now[i]); }
    draw();
    going = seen && !signal.aborted && (began > 0 || left > .0015);
    if (going) requestAnimationFrame(frame);
  };
  const go = () => { if (!going && seen) { going = true; requestAnimationFrame(frame); } };
  new ResizeObserver(draw).observe(canvas);
  const watch = new IntersectionObserver((all) => { seen = all.at(-1).isIntersecting; if (seen && !shut && !began) began = performance.now() + 350; if (!still.matches) go(); }, { threshold: .45 });
  watch.observe(place); signal.addEventListener("abort", () => watch.disconnect());
  place.onpointermove = (e) => {
    if (e.pointerType !== "mouse" || still.matches) return;
    const { left, top, width, height } = canvas.getBoundingClientRect();
    aim[0] = REST[0] - within((e.clientX - left) / width - .5, -1, 1) * .5; aim[1] = REST[1] + within((e.clientY - top) / height - .5, -.6, .6) * .34; go();
  };
  place.onpointerleave = () => { [aim[0], aim[1]] = REST; go(); };
};

/** On the page of each project the idea lights up word by word, as it is read. */
Parts.words = (piece) => {
  const { signal } = closed, idea = piece.querySelector(".idea");
  if (!idea || still.matches) return;
  // Each word in its own span. A reader of the page still gets one sentence.
  const texts = [...idea.querySelectorAll("dd")].map((dd) => {
    const words = dd.textContent.trim().split(/\s+/);
    dd.innerHTML = words.map((word) => `<span>${word}</span>`).join(" ");
    return [...dd.children];
  });
  const part = (from, to, v) => within((v - from) / (to - from), 0, 1);
  let frame = 0;
  const look = () => {
    frame = 0;
    const high = innerHeight, all = [...idea.children], row = all.length > 1 && all[0].offsetTop === all[1].offsetTop, { top } = idea.getBoundingClientRect();
    texts.forEach((words, i) => {
      const own = words[0].parentNode.getBoundingClientRect();
      // Beside each other they light up one after another, below each other each as it comes up, however long it is.
      const at = row ? part(.93, .58, top / high) * all.length - i : (high * .92 - own.top) / (high * .16 + own.height);
      words.forEach((word, n) => { word.style.opacity = (.24 + .76 * part(0, 3, within(at, 0, 1) * (words.length + 2) - n)).toFixed(3); });
    });
  };
  const soonLook = () => { frame ||= requestAnimationFrame(look); };
  addEventListener("scroll", soonLook, { passive: true, signal }); addEventListener("resize", soonLook, { signal });
  look();
};

/** Things in a row that rise into it as one scrolls, each from a little lower than the one before. */
const part = (from, to, v) => within((v - from) / (to - from), 0, 1);
function climb(all, row) { // row: how many stand beside each other, 0 where they stay still
  if (still.matches || !all.length) return;
  const { signal } = closed; let frame = 0;
  const look = () => {
    frame = 0;
    const high = innerHeight, many = row(), box = all[0].parentNode.getBoundingClientRect(), first = all[0].offsetTop;
    all.forEach((one, i) => {
      const top = box.top + (one.offsetTop - first), t = part(.94, .16, top / high), left = many ? 1 - t * t * (3 - 2 * t) : 0; // most of it while they are well in sight, and in place just before they reach the top
      one.style.translate = left ? `0 ${(left * (many > 2 ? 90 + i % many * 90 : 50 + i % many * 60)).toFixed(1)}px` : "";
    });
  };
  const soonLook = () => { frame ||= requestAnimationFrame(look); };
  addEventListener("scroll", soonLook, { passive: true, signal }); addEventListener("resize", soonLook, { signal });
  look();
}
/** Amplify: the covers of its four trends come up like that. */
Parts.climb = (piece) => climb([...piece.querySelectorAll(".trends button")], () => (innerWidth > 665 ? 4 : 2));

/** How the parts below arrive: the phones rise into their row, the colours unfold from the first one,
    one orb becomes sixteen, and near the mouse the lines of the features are lighter. Without motion all of it simply stands there. */
Parts.arrive = (piece) => {
  if (still.matches) return;
  const { signal } = closed, one = (what) => piece.querySelector(what), phones = [...piece.querySelectorAll(".show .phone")], wide = matchMedia("(min-width: 1000px)");
  climb(phones, () => (wide.matches ? 3 : 0));

  const once = (node, share, then) => {
    const watch = new IntersectionObserver((all) => { if (all.at(-1).isIntersecting) { watch.disconnect(); then(); } }, { threshold: share });
    watch.observe(node); signal.addEventListener("abort", () => watch.disconnect());
  };
  const bands = one(".bands");
  bands.classList.add("folded"); once(bands, .35, () => { bands.classList.remove("folded"); setTimeout(() => bands.classList.add("opened"), 1200); });

  const orbs = one(".orbs"), balls = [...orbs.children];
  // Until they are seen, all of them lie in the middle, as one.
  const ways = () => balls.map((ball) => [orbs.offsetLeft + orbs.offsetWidth / 2 - ball.offsetLeft - ball.offsetWidth / 2, orbs.offsetTop + orbs.offsetHeight / 2 - ball.offsetTop - ball.offsetHeight / 2]);
  const pile = () => ways().forEach(([across, down], i) => { balls[i].style.translate = `${across}px ${down}px`; });
  const size = new ResizeObserver(pile);
  orbs.classList.add("piled"); size.observe(orbs); signal.addEventListener("abort", () => size.disconnect());
  once(orbs, .45, () => {
    size.disconnect(); orbs.classList.remove("piled");
    const all = ways(), far = Math.max(...all.map((way) => Math.hypot(...way)));
    all.forEach(([across, down], i) => {
      balls[i].style.translate = "";
      balls[i].animate({ translate: [`${across}px ${down}px`, "0 0"] }, { duration: 1430, delay: 100 + 200 * (1 - Math.hypot(across, down) / far), easing: "cubic-bezier(.3, 0, .1, 1)", fill: "backwards" });
      balls[i].animate({ color: ["transparent", getComputedStyle(orbs).getPropertyValue("--soft")] }, { duration: 625, delay: 1125, fill: "backwards" });
    });
  });

  const cells = [...piece.querySelectorAll(".feats > li, .more > li")], area = [one(".feats"), one(".more")];
  for (const list of area) {
    list.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      for (const cell of cells) { const r = cell.getBoundingClientRect(); cell.style.setProperty("--x", `${e.clientX - r.left}px`); cell.style.setProperty("--y", `${e.clientY - r.top}px`); cell.classList.add("lit-cell"); }
    });
    list.addEventListener("pointerleave", () => { for (const cell of cells) cell.classList.remove("lit-cell"); });
  }
};
}
