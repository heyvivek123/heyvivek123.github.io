"use strict";
/* The opening of the first page, once in a visit: a line, pictures of the work unfold from it, and they part into small pieces. Each piece turns into one sign of the portrait on its way and lands on exactly that sign, live, so the portrait is made of them. The page itself comes in while they fly. A press, a key or a scroll ends it at once. */
(() => {
  if (!window.Intro) return; clearTimeout(introLate); // the page only frees itself when this file never came
  const root = document.documentElement, RATIO = .8276, N = 11, MID = 5, LEAVE = 1250, FLY = 1250, SPREAD = 420, LAST = LEAVE + SPREAD + FLY, ENDS = ["pointerdown", "hashchange", "wheel", "keydown"];
  const clamp = (x) => Math.max(0, Math.min(1, x)), part = (t, a, d) => clamp((t - a) / d), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, out = (x) => x >= 1 ? 1 : 1 - 2 ** (-10 * x);
  const canvas = Object.assign(document.createElement("canvas"), { className: "op-canvas" }), maps = [];
  let gl, W, H, d, card, pgm, vao, U, film, atlas, frame = 0, begun = 0, stopped = false, count = 0, taken = false, came = false, tile = [1, 1], cell = [7, 11], room;
  /* a picture that unfolds and bends */
  const VERT = `#version 300 es
in vec2 p; uniform vec2 size; uniform vec4 rect; uniform vec3 reveal; out vec2 uv;
void main() {
  float u = reveal.z > 0. ? p.x * reveal.x : reveal.z < 0. ? 1. - (1. - p.x) * reveal.x : mix(.5 - reveal.x * .5, .5 + reveal.x * .5, p.x);
  uv = vec2(u, p.y); vec2 q = (uv - .5) * rect.zw; q.x += reveal.z * reveal.y * rect.z * .16 * (1. - pow(2. * p.y - 1., 2.));
  vec2 s = (rect.xy + q) / size * 2. - 1.; gl_Position = vec4(s.x, -s.y, 0, 1);
}`, FRAG = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D map; uniform float zoom, alpha, plain; out vec4 c;
void main() { c = (plain > .5 ? vec4(.96, .945, .918, 1) : texture(map, (uv - .5) / zoom + .5)) * alpha; }`;
  /* a piece of a picture that turns into a sign */
  const PIECE = `#version 300 es
in vec2 q; in vec4 a; in vec2 b; in vec3 r; uniform vec2 size, tile, cell, grid, off; uniform float t, late; out vec2 in_, pic, sign_; out float k, al, still;
float io(float x) { return x < .5 ? 4. * x * x * x : 1. - pow(2. - 2. * x, 3.) / 2.; }
void main() { still = step(r.z, -.5); float go = clamp((t - r.x * ${SPREAD}.) / ${FLY}., 0., 1.); k = mix(io(go), 1., still); vec2 to = off + (b + .5) * cell, d = to - a.xy; float w = sin(k * 3.1416);
  vec2 m = mix(a.xy, to, k) + vec2(-d.y, d.x) * w * (r.y - .5) * .1 + vec2(0., (r.y - .5) * 26. * w); vec2 s = (m + (q - .5) * mix(tile + .6 * (1. - k), cell, k)) / size * 2. - 1.; gl_Position = vec4(s.x, -s.y, 0, 1);
  in_ = q; pic = vec2((r.z + .5 + (a.z - .5 + (q.x - .5) * tile.x / grid.x)) / ${11}., a.w + (q.y - .5) * tile.y / grid.y); sign_ = (b + q) * cell; al = mix(1., late, still); }`, SIGN = `#version 300 es
precision highp float; in vec2 in_, pic, sign_; in float k, al, still; uniform sampler2D atlas, film; uniform vec2 room; out vec4 o;
void main() { vec4 f = texture(film, sign_ / room), p = texture(atlas, pic); float turn_ = smoothstep(.0, .3, k); vec3 own = f.a > .004 ? f.rgb / f.a : vec3(0); vec4 g = vec4(mix(p.rgb * 1.05, own, smoothstep(.45, .97, k)) * f.a, f.a); o = mix(p, g, max(turn_, still)); if (k > .9995) o = f; o *= al; }`;
  const program = (gl, v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); return p; };
  const fit = () => { d = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight; canvas.width = W * d; canvas.height = H * d; };
  function end() { if (stopped) return; stopped = true; cancelAnimationFrame(frame); root.classList.remove("op-film", "op-wait", "op-come"); introGo(); canvas.remove(); gl?.getExtension("WEBGL_lose_context")?.loseContext(); removeEventListener("resize", fit); for (const e of ENDS) removeEventListener(e, end); }
  const place = (i) => { const cw = Math.max(64, Math.min(W * .074, H * .22)), gap = cw * .16; return { x: W / 2 + (i - MID) * (cw + gap), y: H / 2, w: cw, h: cw / RATIO }; };
  function cards() {
    const pgm = program(gl, VERT, FRAG), U = Object.fromEntries(["size", "rect", "reveal", "zoom", "alpha", "plain"].map((n) => [n, gl.getUniformLocation(pgm, n)])), Y = 32, pts = []; for (let j = 0; j <= Y; j++) pts.push(0, j / Y, 1, j / Y);
    const vao = gl.createVertexArray(), at = gl.getAttribLocation(pgm, "p"); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    return (i, r, { alpha = 1, open = 1, dir = 0, bow = 0, zoom = 1 } = {}) => { if (alpha <= 0 || open <= 0) return; gl.useProgram(pgm); gl.bindVertexArray(vao); if (i >= 0) gl.bindTexture(gl.TEXTURE_2D, maps[i]); gl.uniform2f(U.size, W, H); gl.uniform4f(U.rect, r.x, r.y, r.w, r.h); gl.uniform3f(U.reveal, open, bow, dir); gl.uniform1f(U.zoom, zoom); gl.uniform1f(U.alpha, alpha); gl.uniform1f(U.plain, i < 0 ? 1 : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, pts.length / 2); };
  }
  const upload = () => { introFilm.draw(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, film); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, introFilm.node); gl.activeTexture(gl.TEXTURE0); };
  const clean = (gl, f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  function ready() { pgm = program(gl, PIECE, SIGN); vao = gl.createVertexArray(); U = Object.fromEntries(["size", "tile", "cell", "grid", "off", "t", "late", "room", "atlas", "film"].map((n) => [n, gl.getUniformLocation(pgm, n)])); film = clean(gl, gl.NEAREST);
    const c = document.createElement("canvas"); c.width = 11 * 180; c.height = 218; const x = c.getContext("2d"); x.drawImage(introPic, 0, 0, c.width, c.height); atlas = clean(gl, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); introFilm.start(); }
  function take() {
    const node = introFilm.node, small = node.clientWidth < 600; cell = [Math.round((small ? 5 : 7) * d) / d, Math.round((small ? 8 : 11) * d) / d]; room = node.getBoundingClientRect(); const cols = Math.ceil(node.width / (cell[0] * d)), rows = Math.ceil(node.height / (cell[1] * d));
    introFilm.draw(); const c = document.createElement("canvas"); c.width = node.width; c.height = node.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(node, 0, 0); const px = x.getImageData(0, 0, c.width, c.height).data, cw = cell[0] * d, ch = cell[1] * d, lit = [], rest = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { let a = 0; for (let v = j * ch; v < Math.min(c.height, (j + 1) * ch); v++) for (let u = i * cw; u < Math.min(c.width, (i + 1) * cw); u++) a += px[(v * c.width + u) * 4 + 3]; (a > 255 ? lit : rest).push([i, j]); }
    const n = Math.floor(lit.length / N); if (n < 30) return false; const r0 = place(0), z = Math.sqrt(r0.w * r0.h / (cell[0] * cell[1] * n)), gx = Math.max(3, Math.floor(r0.w / (cell[0] * z))), gy = Math.max(3, Math.floor(n / gx)); tile = [r0.w / gx, r0.h / gy];
    lit.sort((p, q) => p[0] - q[0] || p[1] - q[1]); const per = gx * gy, data = [], skip = lit.length - per * N; for (let e = 0; e < skip; e++) rest.push(lit.splice(Math.floor((e + .5) / skip * lit.length), 1)[0]);
    for (let i = 0; i < N; i++) { const r = place(i), mine = lit.slice(i * per, (i + 1) * per).sort((p, q) => p[1] - q[1]); for (let j = 0; j < gy; j++) mine.slice(j * gx, (j + 1) * gx).sort((p, q) => p[0] - q[0]).forEach((to, g) => data.push(r.x + ((g + .5) / gx - .5) * r.w, r.y + ((j + .5) / gy - .5) * r.h, (g + .5) / gx, (j + .5) / gy, to[0], to[1], r.x + r.w / 2 > room.right + 4 && W > 665 ? Math.random() * .55 + .18 : Math.random() * .55 + Math.abs(i - MID) / MID * .45, Math.random(), i)); }
    for (const to of rest) data.push(0, 0, 0, 0, to[0], to[1], 0, 0, -1);
    count = data.length / 9; gl.bindVertexArray(vao); const quad = gl.getAttribLocation(pgm, "q"); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(quad); gl.vertexAttribPointer(quad, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); let at = 0; for (const [m, z] of [["a", 4], ["b", 2], ["r", 3]]) { const l = gl.getAttribLocation(pgm, m); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, z, gl.FLOAT, false, 36, at * 4); gl.vertexAttribDivisor(l, 1); at += z; } return true; }
  function draw(t) {
    const x = t - LEAVE; card(-1, { x: W / 2, y: H / 2, w: W * .5 * smooth(t / 340), h: 1.5 }, { alpha: 1 - smooth((t - 360) / 220) });
    if (x >= 0 && !taken) taken = take();
    if (x >= 250 && !came) { came = true; introGo(); root.classList.add("op-come"); }
    if (!taken) { for (let i = 0; i < N; i++) { const o = Math.abs(i - MID), g = Math.sign(i - MID), D = out(part(t, 270 + o * 36, 800)), z = .74 + .26 * D, ot = Math.max(0, (D - .2) / .8), r = place(i); r.x -= g * r.w * .65 * (1 - D); r.w *= z; r.h *= z; card(i, r, { dir: g, open: D, bow: g && D < 1 ? Math.sin(Math.PI * ot) * Math.sqrt(ot) * 1.25 : 0, zoom: 1.08 - .08 * D, alpha: smooth(D / .1) }); } return; }
    upload(); gl.useProgram(pgm); gl.bindVertexArray(vao); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(U.atlas, 0); gl.uniform1i(U.film, 1); gl.uniform2f(U.size, W, H); gl.uniform2f(U.tile, ...tile); const r0 = place(0); gl.uniform2f(U.grid, r0.w, r0.h); gl.uniform2f(U.cell, ...cell); gl.uniform2f(U.off, room.x, room.y); gl.uniform2f(U.room, room.width, room.height); gl.uniform1f(U.t, x); gl.uniform1f(U.late, smooth((x - 850) / 760)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  }
  function run(now) { if (stopped) return; begun ||= now; const t = now - begun; if (t >= LAST + 20) return end(); try { gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); draw(t); } catch { return end(); } frame = requestAnimationFrame(run); }

  document.body.append(canvas); gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return end();
  fit(); addEventListener("resize", fit); for (const e of ENDS) addEventListener(e, end); const late = setTimeout(end, 3000); // when the pictures are slow, the page does not wait for them
  const strip = introPic, cut = document.createElement("canvas"); // the head of the page asked for it already
  strip.decode().then(() => { clearTimeout(late); if (stopped) return; const w = cut.width = strip.naturalWidth / N, h = cut.height = strip.naturalHeight, pen = cut.getContext("2d");
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); card = cards();
    for (let i = 0; i < N; i++) { pen.drawImage(strip, i * w, 0, w, h, 0, 0, w, h); maps[i] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, maps[i]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cut); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); }
      ready(); try { sessionStorage.played = 1; } catch {} frame = requestAnimationFrame(run); }).catch(end);
})();
