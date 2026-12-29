"use strict";
/* A magazine you can leaf through. It moves like the ring: it spins in and leans with the pointer. Every sheet is a strip of paper held by springs: it follows the hand, its free edge lags
   behind and swings, and it falls flat when let go. The graphics card draws it, and only while someone can see it. */
{
const TALL = 1.414, ALONG = 24, UP = 6, THIN = .0028; // a page is 1 wide; points along and up a sheet; how thick a sheet is
const NEAR = 6; // pages kept ready on each side of the open ones
const RED = [.749, .2, .196];
const SPIN = 2 * Math.PI, SPIN_TIME = 1690; // it comes in like the ring, but with one turn: slow, fast, slow
const quiet = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, low, high) => Math.min(high, Math.max(low, v));

const POINT = `attribute vec3 spot; attribute vec3 side; attribute vec2 at; uniform mat4 view; varying vec3 vSpot, vSide; varying vec2 vAt;
void main() { vSpot = spot; vSide = side; vAt = at; gl_Position = view * vec4(spot, 1.); }`;
const PAPER = `precision highp float; varying vec3 vSpot, vSide; varying vec2 vAt;
uniform sampler2D page; uniform float has, back, open, kind; uniform vec3 plain; uniform vec2 shade, wide;
void main() {
  if (kind > 0.) { // the soft shadow under the magazine
    vec2 d = max(abs(vSpot.xy - vec2((wide.x + wide.y) * .5, -.05)) - vec2((wide.y - wide.x) * .5 - .1, ${(TALL / 2 - .1).toFixed(3)}), 0.);
    gl_FragColor = vec4(0., 0., 0., .3 * kind * pow(1. - smoothstep(0., .34, length(d)), 1.6)); return;
  }
  vec2 at = back > .5 ? vec2(1. - vAt.x, vAt.y) : vAt;
  vec3 ink = has > .5 ? texture2D(page, at).rgb : plain;
  vec3 n = normalize(vSide) * (back > .5 ? -1. : 1.);
  float light = .72 + .3 * max(0., dot(n, normalize(vec3(-.35, .25, 1.))));
  light *= 1. - .3 * open * exp(-vAt.x * 16.);
  light *= 1. - shade.y * (1. - smoothstep(shade.x * .35, shade.x + .25, abs(vSpot.x))); // from the sheets above this one
  gl_FragColor = vec4(ink * min(light, 1.02), 1.);
}`;

const times = (a, b) => { // two 4 by 4 tables, column after column
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
};

window.Magazine = class {
  /** @param pages where each page's picture is, null for a plain red one: front, back, front, back … */
  constructor(home, pages, name, ease, plain = false) { // plain: its cover comes from the last page, so it does not spin in
    this.plain = plain;
    this.home = home;
    this.pages = pages;
    this.name = name;
    this.ease = ease;
    this.wheel = this.started = this.spin = 0;
    this.count = pages.length / 2;
    this.sheets = Array.from({ length: this.count }, () => ({ a: 0, v: 0, curl: 0, curlV: 0, twist: 0, twistV: 0, goal: 0 }));
    this.tilt = { x: 0, y: 0, vx: 0, vy: 0, toX: 0, toY: 0 };
    this.held = this.lifted = null;
    this.canvas = Object.assign(document.createElement("canvas"), { tabIndex: 0 });
    this.canvas.setAttribute("role", "group");
    this.gl = this.canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!this.gl) { home.innerHTML = `<img src="${pages[0]}" alt="The cover of ${name}">`; return; }
    this.say = Object.assign(document.createElement("p"), { className: "said" });
    this.say.setAttribute("aria-live", "polite");
    home.append(this.canvas, this.say);
    this.build();
    this.listen();
    this.tell();
    this.asked = 0;
    this.hello = 0;
    this.size = new ResizeObserver(() => this.fit());
    this.size.observe(home);
    this.sight = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.wake(); });
    this.sight.observe(home);
  }
  get closed() { return !this.current && !!this.started; }
  /** The cover as a plain picture, right over the drawn one: what goes from page to page. */
  cover(src = this.pages[0]) {
    const box = this.home.getBoundingClientRect(), high = TALL / 2 / Math.max(TALL / 2 / .75, 1 / .9 * box.height / box.width) * box.height;
    this.front?.remove();
    this.front = Object.assign(document.createElement("img"), { src, alt: "", className: "front" });
    Object.assign(this.front.style, { height: `${high}px`, width: `${high / TALL}px` });
    this.home.append(this.front);
    this.canvas.style.opacity = 0; // never two of them
    return this.front;
  }
  /** Then the drawn one is there under it. */
  uncover() {
    const front = this.front, wait = () => { if (this.gone || !front?.isConnected) return; if (!this.started) { requestAnimationFrame(wait); return; } this.canvas.style.opacity = ""; front.animate({ opacity: [1, 0] }, { duration: 260, delay: 60, fill: "both" }).onfinish = () => front.remove(); };
    wait();
  }
  get current() { return this.sheets.filter((s) => s.goal).length; }

  build() {
    const gl = this.gl, program = this.program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, POINT], [gl.FRAGMENT_SHADER, PAPER]]) {
      const part = gl.createShader(type);
      gl.shaderSource(part, text);
      gl.compileShader(part);
      if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(part));
      gl.attachShader(program, part);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    this.where = Object.fromEntries(["view", "has", "back", "open", "kind", "plain", "shade", "wide"].map((n) => [n, gl.getUniformLocation(program, n)]));
    const row = ALONG + 1, order = [];
    for (let y = 0; y < UP; y++) for (let x = 0; x < ALONG; x++) { const i = y * row + x; order.push(i, i + 1, i + row, i + 1, i + row + 1, i + row); }
    this.order = order.length;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    this.points = new Float32Array(row * (UP + 1) * 8);
    [["spot", 3, 0], ["side", 3, 12], ["at", 2, 24]].forEach(([n, many, from]) => {
      const a = gl.getAttribLocation(program, n);
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, many, gl.FLOAT, false, 32, from);
    });
    gl.enable(gl.DEPTH_TEST);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    this.fine = gl.getExtension("EXT_texture_filter_anisotropic");
    this.ready = new Map();
  }

  /** Keep the pictures around the open pages, and let the others go. */
  stock() {
    const gl = this.gl, open = this.current * 2;
    for (const [i, t] of this.ready) if (i < open - NEAR - 3 || i > open + NEAR + 3) { if (t.is) gl.deleteTexture(t.is); this.ready.delete(i); }
    for (let i = Math.max(0, open - NEAR); i < Math.min(this.pages.length, open + NEAR + 1); i++) {
      if (!this.pages[i] || this.ready.has(i)) continue;
      const kept = { is: null }, image = new Image();
      this.ready.set(i, kept);
      image.src = this.pages[i];
      image.decode().then(() => (this.queue = (this.queue || Promise.resolve()).then(() => new Promise(requestAnimationFrame)))).then(() => { // one picture at a time, so that nothing stutters
        if (this.gone || this.ready.get(i) !== kept) return;
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        // a square with sides of 1024 or 2048 can be made smaller without flicker
        const side = Object.assign(document.createElement("canvas"), { width: 1024, height: 2048 });
        side.getContext("2d").drawImage(image, 0, 0, 1024, 2048);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, side);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
        if (this.fine) gl.texParameterf(gl.TEXTURE_2D, this.fine.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        kept.is = t;
        if (!i && !this.started) {
          this.started = performance.now();
          this.hello = this.started + (quiet.matches ? 0 : this.plain ? 1170 : SPIN_TIME) + 250; // then the cover lifts once, to show that it can
        }
        this.wake();
      }).catch(() => this.ready.delete(i));
    }
  }

  fit() {
    const box = this.home.getBoundingClientRect(), sharp = Math.min(devicePixelRatio || 1, 2);
    this.wide = box.width;
    this.high = box.height;
    this.canvas.width = Math.round(box.width * sharp);
    this.canvas.height = Math.round(box.height * sharp);
    if (this.started && this.wide) this.draw(performance.now()); // a new size empties the canvas
    this.wake();
  }

  /** How the eye sees the table: from far enough that the magazine fits, also while a sheet stands up. */
  look(now) {
    const shape = this.wide / this.high, f = 1 / .11;
    const far = f * Math.max(TALL / 2 / .75, 1 / .9 / shape), drift = quiet.matches ? 0 : 1;
    const rx = -.1 + this.tilt.y + Math.sin(now / 2600) * .012 * drift, ry = this.tilt.x + this.spin + Math.sin(now / 3400) * .016 * drift, rz = Math.sin(now / 4300) * .004 * drift;
    const [cx, sx, cy, sy, cz, sz] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
    const first = this.sheets[0].a / Math.PI, last = this.sheets[this.count - 1].a / Math.PI;
    const shift = -.5 * (1 - first) + .5 * last;
    const near = far - 2, end = far + 3;
    const lensTable = [f / shape, 0, 0, 0, 0, f, 0, 0, 0, 0, (end + near) / (near - end), -1, 0, 0, (2 * end * near) / (near - end), 0];
    const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
    const turnX = [1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1], turnY = [cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1], turnZ = [cz, sz, 0, 0, -sz, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    return [move(0, 0, -far), turnX, turnY, turnZ, move(shift, 0, 0)].reduce(times, lensTable);
  }

  /** The place on the open pages that is under the pointer. */
  spot(e) {
    const box = this.canvas.getBoundingClientRect(), m = this.view;
    const X = ((e.clientX - box.left) / box.width) * 2 - 1, Y = 1 - ((e.clientY - box.top) / box.height) * 2;
    const a = m[0] - X * m[3], b = m[4] - X * m[7], c = X * m[15] - m[12], d = m[1] - Y * m[3], g = m[5] - Y * m[7], h = Y * m[15] - m[13], det = a * g - b * d;
    return { x: (c * g - b * h) / det, y: (a * h - c * d) / det };
  }

  listen() {
    const c = this.canvas;
    const over = (p) => Math.abs(p.y) < TALL / 2 && Math.abs(p.x) < 1 && (p.x > 0 ? this.current < this.count : this.current > 0);
    c.onpointerdown = (e) => {
      if (e.button) return;
      const p = this.spot(e);
      if (!over(p)) return;
      const i = p.x > 0 ? this.current : this.current - 1, sheet = this.sheets[i];
      this.held = { sheet, i, grip: clamp(Math.abs(p.x), .4, 1), up: p.y / TALL, from: e.clientX, x: p.x, far: 0, at: e.timeStamp, right: p.x > 0 };
      this.hello = 0;
      this.lifted = null;
      c.setPointerCapture(e.pointerId);
      c.style.cursor = "grabbing";
      this.tilt.vx += p.x * .25; // the magazine gives a little where it is pressed
      this.tilt.vy -= p.y * .25;
      this.wake();
    };
    c.onpointermove = (e) => {
      const p = this.spot(e);
      if (e.pointerType === "mouse" && !quiet.matches) {
        this.tilt.toX = clamp(p.x, -1.4, 1.4) * .05;
        this.tilt.toY = clamp(-p.y, -1, 1) * .05;
      }
      if (this.held) {
        this.held.far = Math.max(this.held.far, Math.abs(e.clientX - this.held.from));
        this.held.x = p.x;
      } else if (e.pointerType === "mouse") {
        const can = over(p);
        c.style.cursor = can ? "grab" : "";
        this.lifted = can && Math.abs(p.x) > .6 && !this.sheets.some((s) => Math.abs(s.a - s.goal) > .2) ? { sheet: this.sheets[p.x > 0 ? this.current : this.current - 1], up: p.y / TALL } : null;
      }
      this.wake();
    };
    const let_go = (e) => {
      const h = this.held;
      if (!h) return;
      this.held = null;
      c.style.cursor = "";
      const tap = h.far < 6 && e.type === "pointerup";
      const over = tap ? h.right : Math.abs(h.sheet.v) > 1.6 ? h.sheet.v > 0 : h.sheet.a > Math.PI / 2;
      if (tap) h.sheet.twistV += (h.right ? 1 : -1) * h.up * 3; // the corner that was pressed goes first
      h.sheet.goal = over ? Math.PI : 0;
      this.turned();
    };
    c.onpointerup = c.onpointercancel = let_go;
    c.onpointerleave = () => { this.lifted = null; this.tilt.toX = this.tilt.toY = 0; };
    // A swipe to the side turns one page. Up and down belongs to the website.
    c.addEventListener("wheel", (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); // or the browser would go back a page
      const by = (e.deltaMode ? 16 : 1) * e.deltaX, big = Math.abs(by);
      if (e.timeStamp - (this.wheeled || 0) > 140 || (this.leafed && big > this.calm * 2 + 12)) { this.wheel = 0; this.leafed = false; } // a new swipe, not the rest of the last one
      this.wheeled = e.timeStamp;
      this.calm = this.leafed ? Math.min(this.calm, big) : big;
      if (this.leafed) return;
      this.wheel += by;
      if (Math.abs(this.wheel) < 40) return;
      this.leafed = true;
      this.turn(Math.sign(by));
    }, { passive: false });
    c.onkeydown = (e) => {
      const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!way) return;
      e.preventDefault();
      if (e.repeat && e.timeStamp - (this.typed || 0) < 220) return; // a key that is held leafs, it does not storm
      this.typed = e.timeStamp;
      this.turn(way);
    };
  }
  turn(way) {
    const sheet = this.sheets[way > 0 ? this.current : this.current - 1];
    this.hello = 0;
    if (!sheet || this.held) return;
    sheet.goal = way > 0 ? Math.PI : 0;
    this.turned();
  }
  turned() {
    this.tell();
    this.stock();
    this.wake();
  }
  tell() {
    const n = this.current, where = n === 0 ? "front cover" : n === this.count ? "back cover" : `opening ${n} of ${this.count - 1}`;
    this.canvas.setAttribute("aria-label", `${this.name}, a magazine. The left and right arrow keys turn its pages.`);
    this.say.textContent = `${this.name}, ${where}`;
  }

  /** One small step of time for every sheet. */
  step(dt, now) {
    const greet = this.hello && now > this.hello && now < this.hello + 700 && !this.current;
    for (const s of this.sheets) {
      const held = this.held?.sheet === s, lifted = this.lifted?.sheet === s && !this.held;
      const flat = !held && !lifted && !greet && Math.abs(s.a - s.goal) < 1e-4 && Math.abs(s.v) + Math.abs(s.curlV) + Math.abs(s.curl) + Math.abs(s.twist) + Math.abs(s.twistV) < 1e-3;
      if (flat) { s.a = s.goal; s.v = 0; continue; }
      if (quiet.matches && !held) { Object.assign(s, { a: s.goal, v: 0, curl: 0, curlV: 0, twist: 0, twistV: 0 }); continue; }
      let to = s.goal, pull = 15.4, drag = 4.77, twist = 0;
      if (held) {
        to = Math.acos(clamp(this.held.x / this.held.grip, -1, 1));
        pull = 420;
        drag = 34;
        twist = -this.held.up * Math.sin(s.a) * 1.1 * (this.held.right ? 1 : -1);
      } else if (lifted || (greet && s === this.sheets[0])) {
        const way = s.goal ? -1 : 1;
        to += way * (greet ? .3 : .1);
        pull = 60;
        drag = 9;
        twist = way * (greet ? -.3 : this.lifted.up) * .34;
      }
      s.v += (pull * (to - s.a) - drag * s.v) * dt;
      s.a += s.v * dt;
      if (s.a < 0) { s.a = 0; s.v *= -.12; } else if (s.a > Math.PI) { s.a = Math.PI; s.v *= -.12; }
      // The free edge lags behind, swings past, and settles.
      const lag = clamp(-s.v * .2, -1.25, 1.25);
      s.curlV += (150 * (lag - s.curl) - 11 * s.curlV) * dt;
      s.curl += s.curlV * dt;
      s.twistV += (110 * (twist - s.twist) - 12 * s.twistV) * dt;
      s.twist += s.twistV * dt;
    }
    for (let i = this.count - 2; i >= 0; i--) { // no sheet passes through the next one
      const s = this.sheets[i], next = this.sheets[i + 1];
      if (next.a > s.a + 1e-6) { if (this.held?.sheet === next) { s.a = next.a; s.v = Math.max(s.v, next.v); } else { next.a = s.a; next.v = Math.min(next.v, s.v); } }
      // Nor do their free edges: where they would cross, both give way.
      for (const end of [-1, 1]) {
        const cross = next.a + .9 * next.curl + end * next.twist - s.a - .9 * s.curl - end * s.twist;
        if (cross <= 0) continue;
        next.curl -= cross * .3; s.curl += cross * .3;
        next.twist -= end * cross * .23; s.twist += end * cross * .23;
      }
    }
    const t = this.tilt;
    t.vx += (60 * (t.toX - t.x) - 9 * t.vx) * dt;
    t.vy += (60 * (t.toY - t.y) - 9 * t.vy) * dt;
    t.x += t.vx * dt;
    t.y += t.vy * dt;
  }

  /** Work out where the paper of one sheet is. */
  bend(i, open) {
    const s = this.sheets[i], out = this.points, row = ALONG + 1, side = Math.cos(s.a), rest = THIN * (side > 0 ? this.count - i : i + 1);
    const swell = side * open; // an open magazine rises out of its spine
    let n = 0;
    for (let y = 0; y <= UP; y++) {
      const up = y / UP - .5;
      let x = 0, z = THIN * (this.count - i + (2 * i + 1 - this.count) * (s.a / Math.PI));
      for (let k = 0; k < row; k++) {
        const u = k / ALONG, turn = s.a + s.curl * u * u * .9 + s.twist * up * u * 2 + swell * (.62 * Math.exp(-u * 8) - .075);
        if (k) { x += Math.cos(turn) / ALONG; z += Math.sin(turn) / ALONG; }
        out[n++] = x;
        out[n++] = up * TALL;
        out[n++] = Math.max(z, rest + (swell ? Math.abs(swell) * (.076 * (1 - Math.exp(-u * 8)) - .075 * u) * .98 : 0));
        out[n++] = -Math.sin(turn);
        out[n++] = 0;
        out[n++] = Math.cos(turn);
        out[n++] = u;
        out[n++] = .5 - up;
      }
    }
  }

  /** The soft shadow on a sheet from those that stand above it: how far it reaches and how dark it is. */
  shadow(i) {
    const { a } = this.sheets[i], right = a < Math.PI / 2;
    let far = 0, dark = 0;
    for (let j = right ? i - 1 : i + 1; j >= 0 && j < this.count; j += right ? -1 : 1) {
      const s = this.sheets[j], gap = Math.abs(s.a - a), side = Math.cos(s.a) * (right ? 1 : -1);
      if (gap < .01 || side < 0) continue;
      const is = .2 * Math.min(1, gap * 1.6) * Math.min(1, side * 3);
      if (is > dark) [dark, far] = [is, side];
    }
    return [far, dark];
  }

  draw(now) {
    const gl = this.gl, at = this.where, first = this.sheets[0].a / Math.PI, last = this.sheets[this.count - 1].a / Math.PI, open = Math.min(1, first * 2) * Math.min(1, (1 - last) * 2);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(at.view, false, (this.view = this.look(now)));
    gl.uniform1f(at.open, open);
    gl.uniform2f(at.wide, -Math.max(0, -Math.cos(this.sheets[0].a)), Math.max(0, Math.cos(this.sheets[this.count - 1].a)));
    gl.uniform1f(at.kind, Math.max(.001, Math.cos(this.spin)) ** 3); // the shadow on the table: one flat, wide sheet
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    let n = 0;
    for (let y = 0; y <= UP; y++) for (let k = 0; k <= ALONG; k++) { this.points.set([(k / ALONG - .5) * 4, (y / UP - .5) * 3, -.02, 0, 0, 1, 0, 0], n); n += 8; }
    this.paint();
    gl.uniform1f(at.kind, 0);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);
    for (let i = 0; i < this.count; i++) {
      this.bend(i, open);
      gl.uniform2fv(at.shade, this.shadow(i));
      gl.bufferData(gl.ARRAY_BUFFER, this.points, gl.DYNAMIC_DRAW);
      for (const back of [0, 1]) {
        const page = i * 2 + back, picture = this.ready.get(page)?.is;
        gl.cullFace(back ? gl.FRONT : gl.BACK);
        gl.uniform1f(at.back, back);
        gl.uniform1f(at.has, picture ? 1 : 0);
        gl.uniform3fv(at.plain, this.pages[page] ? [1, 1, 1] : RED);
        if (picture) gl.bindTexture(gl.TEXTURE_2D, picture);
        gl.drawElements(gl.TRIANGLES, this.order, gl.UNSIGNED_SHORT, 0);
      }
    }
    gl.disable(gl.CULL_FACE);
  }
  paint() {
    this.gl.bufferData(this.gl.ARRAY_BUFFER, this.points, this.gl.DYNAMIC_DRAW);
    this.gl.drawElements(this.gl.TRIANGLES, this.order, this.gl.UNSIGNED_SHORT, 0);
  }

  wake() {
    if (this.asked || !this.seen || !this.wide || this.gone) return;
    if (!this.ready.size) this.stock();
    this.asked = requestAnimationFrame((now) => this.frame(now));
  }
  frame(now) {
    this.asked = 0;
    if (!this.seen || this.gone) { this.before = 0; return; }
    const time = Math.min(.05, (now - (this.before || now - 16)) / 1000), steps = Math.max(1, Math.ceil(time * 240));
    this.before = now;
    if (!this.started) return; // nothing to see before the cover is here
    this.spin = quiet.matches || this.plain ? 0 : SPIN * (this.ease(Math.min(1, (now - this.started) / SPIN_TIME)) - 1);
    for (let i = 0; i < steps; i++) this.step(time / steps, now);
    this.draw(now);
    this.wake(); // it breathes all the time, like the orbs
  }

  /** Safari loses the drawing of a page that is left a moment before the page itself goes. So a flat copy of it lies under it by then. */
  still() {
    if (!this.started || !this.seen) return Promise.resolve();
    const flat = Object.assign(document.createElement("canvas"), { className: "flat", width: this.canvas.width, height: this.canvas.height });
    this.home.append(flat);
    return new Promise((done) => requestAnimationFrame((now) => {
      this.draw(now);
      flat.getContext("2d").drawImage(this.canvas, 0, 0);
      requestAnimationFrame(() => requestAnimationFrame(() => { this.canvas.style.opacity = 0; done(); }));
    }));
  }
  remove() {
    this.gone = true;
    cancelAnimationFrame(this.asked);
    this.size?.disconnect();
    this.sight?.disconnect();
    setTimeout(() => this.gl?.getExtension("WEBGL_lose_context")?.loseContext(), 2000); // not at once: the page that is left is still seen for a moment
  }
};
}
