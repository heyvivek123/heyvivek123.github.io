"use strict";
/* The home page: a film made of small signs on the right. Soft shapes and a picture from each project take turns. The mouse pushes the signs aside, and they come back. Where a browser cannot draw it, the sentence stands alone. */
function Dots(host, room) { // room is as large as the page, and stays when the film hangs in the menu
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), SIGNS = " .:-=+*x#%@", LONG = 6.5, FADE = 1.4; // seconds for a scene, and to the next
  const node = el("canvas", { className: "dots", ariaHidden: "true" }), gl = node.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
  host.querySelector(".greeting").before(node);
  if (!gl) return { start() {}, stop() {} };
  const VERTEX = "attribute vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }";
  const FRAGMENT = `precision highp float;
    uniform vec2 size, cell, pic; uniform float time, mixed, open, low; uniform vec2 kinds; uniform sampler2D push, one, two;
    float some(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
    /* a soft flower: its leaves lean, open and close */
    vec4 leaves(vec2 p, float t) {
      p += .07 * vec2(sin(p.y * 3.1 + t * .6), cos(p.x * 2.7 - t * .5));
      vec3 c = vec3(0.); float all = 0., high = 0.;
      for (int i = 0; i < 6; i++) {
        float k = float(i), a = k * 1.047 + .35 * sin(t * .23 + k) + t * .07;
        vec2 q = turn(a) * p; q.x -= .43 + .08 * sin(t * .5 + k * 1.9);
        float d = length(q * vec2(1.5, 2.9 + .5 * sin(t * .4 + k * 2.3))), w = smoothstep(.72, .16, d);
        vec3 tone = mix(vec3(.16, .36, 1.), vec3(1., .47, .2), .5 + .5 * sin(k * 2.4 + t * .3 + q.x * 3.));
        float lit = w * (.68 + .62 * smoothstep(-.3, .35, q.y * 1.6 + .25 * sin(t * .7 + k)));
        c += tone * lit; all += lit; high = max(high, lit);
      }
      return vec4(c / max(all, .001), min(1., high * (.72 + .28 * sin(all * 5. - t))));
    }
    /* bands of cloth in the wind */
    vec4 bands(vec2 p, float t) {
      vec3 c = vec3(0.); float all = 0., high = 0.; p = turn(.5) * p;
      for (int i = 0; i < 5; i++) {
        float k = float(i), y = .2 * (k - 2.) + .24 * sin(p.x * 2.3 + t * .7 + k * .8) + .07 * sin(p.x * 5. - t + k * 2.), d = p.y - y, thick = .1 + .06 * sin(p.x * 3. + t * .5 + k * 1.7);
        float lit = smoothstep(thick, 0., abs(d)) * (.45 + .55 * smoothstep(-thick, thick, d));
        c += mix(vec3(1., .45, .25), vec3(.25, .45, 1.), k / 4.) * lit; all += lit; high = max(high, lit);
      }
      return vec4(c / max(all, .001), high * smoothstep(1.05, .55, length(p)));
    }
    vec4 shown(sampler2D from, vec2 p, float t) {
      p *= 1. - .04 * sin(t * .5); p += .012 * vec2(sin(p.y * 7. + t * 1.3), cos(p.x * 6. - t));
      vec2 q = p / 1.42 + .5; vec3 c = texture2D(from, vec2(q.x, 1. - q.y)).rgb;
      float edge = smoothstep(.74, .56, length(p)), l = dot(c, vec3(.3, .59, .11));
      return vec4(c / max(max(c.r, max(c.g, c.b)), .15), smoothstep(.13, .7, l) * edge);
    }
    vec4 scene(float kind, sampler2D from, vec2 p, float t) { return kind < .5 ? leaves(p, t) : kind < 1.5 ? bands(p, t) : shown(from, p, t); }
    void main() {
      vec2 no = floor(gl_FragCoord.xy), mid = (no + .5) * cell, rel = mid / size;
      vec4 hit = texture2D(push, rel); vec2 away = (hit.rg - .5) * 2.; float hot = hit.b;
      vec2 p = (mid - pic * size) / (min(size.x, size.y) * mix(.76, .74, low)); p.y = -p.y;
      p -= away * vec2(1., -1.) * .34;
      p /= mix(.35, 1., open);
      vec4 a = scene(kinds.x, one, p, time), b = scene(kinds.y, two, p, time);
      float turnover = smoothstep(0., .25, mixed * 1.25 - some(no) * .7 - .3 * (rel.x)); /* sign by sign */
      vec4 v = mix(a, b, turnover);
      float beat = floor(time * 5. + some(no) * 9.), lit = v.a * open;
      lit *= 1. - (1. - low) * smoothstep(.42, .32, rel.x) * smoothstep(.62, .74, rel.y); /* it leaves the sentence alone */
      lit *= 1. - .55 * hot * some(no + beat);
      float rank = clamp(floor(lit * 10.99 + (some(no * 1.7 + beat) - .5) * 1.3 * step(.06, lit)), 0., 10.);
      vec3 tone = mix(vec3(.96, .94, .91), v.rgb, .62 + .38 * hot) * (.62 + .5 * lit + .3 * hot) * smoothstep(0., .08, lit);
      gl_FragColor = vec4(min(tone, 1.), rank / 10.); /* one point for each sign: its colour, and which it is */
    }`;
  const SHEET = `precision highp float; uniform vec2 size, cell, count; uniform sampler2D signs, field;
    void main() {
      vec2 here = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / cell, in_ = fract(here); vec4 v = texture2D(field, (floor(here) + .5) / count);
      gl_FragColor = vec4(v.rgb, 1.) * texture2D(signs, vec2((floor(v.a * 10. + .5) + in_.x) / 11., in_.y)).a;
    }`;
  let program, at = {}, frame = 0, on = false, wide = 0, tall = 0, dpr = 1, cols = 0, rows = 0, heat = null, bytes = null, mouse = null, clock = 0, before = 0, began = 0, deck = [], now = 0, next = 1, since = 0, late = 0;
  const pictures = {}, SHOTS = ["rybbon", "amplify", "inkmation", "rove"];
  const texture = (unit, what, soft) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, soft ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_MAG_FILTER, soft ? gl.LINEAR : gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    if (what) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, what);
    return t;
  };
  function build(fragment, names) {
    const p = gl.createProgram(), where = {};
    for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, "at"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn(gl.getProgramInfoLog(p)); return null; }
    gl.useProgram(p);
    for (const n of names) where[n] = gl.getUniformLocation(p, n);
    return Object.assign(where, { program: p });
  }
  function make() {
    const film = build(FRAGMENT, ["size", "cell", "pic", "time", "mixed", "open", "low", "kinds", "push", "one", "two"]), sheet = build(SHEET, ["size", "cell", "count", "signs", "field"]);
    program = film && sheet && { film, sheet };
    if (!program) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(sheet.signs, 0); gl.uniform1i(sheet.field, 4);
    gl.useProgram(film.program); gl.uniform1i(film.push, 1); gl.uniform1i(film.one, 2); gl.uniform1i(film.two, 3);
    at.buffer = gl.createFramebuffer();
    at.pushed = texture(1, null, true);
    at.empty = texture(2, null, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    for (const name of SHOTS) if (pictures[name]) pictures[name].on = texture(2, pictures[name].image, true);
  }
  function fit() {
    wide = room.clientWidth; tall = room.clientHeight;
    if (!wide || !tall || !program) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    node.width = Math.round(wide * dpr); node.height = Math.round(tall * dpr);
    const small = wide < 600, w = Math.round((small ? 5 : 7) * dpr), h = Math.round((small ? 8 : 11) * dpr);
    cols = Math.ceil(node.width / w); rows = Math.ceil(node.height / h); heat = new Float32Array(cols * rows * 3); bytes = new Uint8Array(cols * rows * 4);
    const sheet = el("canvas", { width: w * SIGNS.length, height: h }), pen = sheet.getContext("2d");
    pen.font = `700 ${h * .98}px ui-monospace, Menlo, Consolas, monospace`; pen.textAlign = "center"; pen.textBaseline = "middle"; pen.fillStyle = "#fff";
    [...SIGNS].forEach((c, i) => pen.fillText(c, (i + .5) * w, h * .53));
    gl.deleteTexture(at.sheet); at.sheet = texture(0, sheet);
    gl.deleteTexture(at.field); at.field = texture(4, null); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, at.buffer); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, at.field, 0);
    const { film, sheet: page } = program;
    gl.useProgram(page.program); gl.uniform2f(page.size, node.width, node.height); gl.uniform2f(page.cell, w, h); gl.uniform2f(page.count, cols, rows);
    gl.useProgram(film.program); gl.uniform2f(film.size, node.width, node.height); gl.uniform2f(film.cell, w, h); gl.uniform1f(film.low, wide < tall ? 1 : 0);
    gl.uniform2f(film.pic, ...(wide < tall ? [.6, .4] : [.7, .46]));
    draw();
  }
  /** Soft shapes and pictures in turn: the flower first, the pictures in another order each time. */
  function shuffle() {
    const shots = SHOTS.filter((n) => pictures[n]).sort(() => Math.random() - .5);
    deck = []; for (let i = 0; i < Math.max(2, shots.length); i++) { deck.push(i % 2); if (shots[i]) deck.push(shots[i]); }
    now = 0; next = 1;
  }
  function press(dt) { // the push of the mouse fades, and is spread along its way
    const keep = Math.exp(-dt * 2.6);
    for (let i = 0; i < heat.length; i++) heat[i] *= keep;
    if (mouse?.moved) {
      const cw = wide / cols, ch = tall / rows, R = Math.min(130, Math.max(70, wide * .1)), steps = Math.min(12, Math.ceil(Math.hypot(mouse.x - mouse.ox, mouse.y - mouse.oy) / (R * .4)) || 1);
      for (let s = 1; s <= steps; s++) {
        const x = mouse.ox + (mouse.x - mouse.ox) * s / steps, y = mouse.oy + (mouse.y - mouse.oy) * s / steps;
        for (let j = Math.max(0, (y - R) / ch | 0); j < Math.min(rows, (y + R) / ch); j++) for (let i = Math.max(0, (x - R) / cw | 0); i < Math.min(cols, (x + R) / cw); i++) {
          const dx = (i + .5) * cw - x, dy = (j + .5) * ch - y, d = Math.hypot(dx, dy); if (d >= R) continue;
          const f = (1 - d / R) ** 1.5, k = (j * cols + i) * 3, l = d || 1, g = Math.sin(Math.PI * d / R);
          heat[k] += (dx / l * g - heat[k]) * f * .5; heat[k + 1] += (dy / l * g - heat[k + 1]) * f * .5; heat[k + 2] = Math.max(heat[k + 2], f);
        }
      }
      mouse.ox = mouse.x; mouse.oy = mouse.y; mouse.moved = false;
    }
    for (let i = 0, n = cols * rows; i < n; i++) { bytes[i * 4] = 127.5 + heat[i * 3] * 127; bytes[i * 4 + 1] = 127.5 + heat[i * 3 + 1] * 127; bytes[i * 4 + 2] = heat[i * 3 + 2] * 255; bytes[i * 4 + 3] = 255; }
  }
  function draw() {
    if (!program || !cols) return;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, at.pushed); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    const kind = (d) => typeof d === "number" ? d : 2;
    [deck[now], deck[next]].forEach((d, i) => { gl.activeTexture(gl.TEXTURE2 + i); gl.bindTexture(gl.TEXTURE_2D, pictures[d]?.on || at.empty); });
    const { film, sheet } = program, o = calm.matches ? 1 : Math.min(1, began / 1.5);
    gl.useProgram(film.program); gl.bindFramebuffer(gl.FRAMEBUFFER, at.buffer); gl.viewport(0, 0, cols, rows);
    gl.uniform2f(film.kinds, kind(deck[now]), kind(deck[next])); gl.uniform1f(film.time, clock + 20); gl.uniform1f(film.mixed, Math.max(0, (since - LONG) / FADE)); gl.uniform1f(film.open, 1 - (1 - o) ** 3);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(sheet.program); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, node.width, node.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, at.sheet); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, at.field);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function run(t) {
    const dt = Math.min(.05, (t - (before || t)) / 1000); before = t;
    if (!heat || !program) { frame = on ? requestAnimationFrame(run) : 0; return; } // its size is not known yet
    clock += dt; began += dt; since += dt;
    if (since > LONG + FADE) { since = 0; now = next; next = (next + 1) % deck.length; }
    press(dt); draw();
    frame = on ? requestAnimationFrame(run) : 0;
  }
  for (const name of SHOTS) { const image = el("img", { src: `d/${name}.webp` }); image.onload = () => { pictures[name] = { image, on: program && texture(2, image, true) }; if (Object.keys(pictures).length === SHOTS.length && since < LONG - 1 && now === 0) shuffle(); }; }
  addEventListener("pointermove", (e) => {
    if (!on || calm.matches) return;
    const box = node.getBoundingClientRect(), x = (e.clientX - box.left) * wide / box.width, y = (e.clientY - box.top) * tall / box.height;
    if (x < 0 || y < 0 || x > wide || y > tall) { mouse = null; return; }
    mouse = { ox: mouse?.ox ?? x, oy: mouse?.oy ?? y, x, y, moved: true };
  }, { passive: true });
  node.addEventListener("webglcontextlost", (e) => { e.preventDefault(); program = null; });
  node.addEventListener("webglcontextrestored", () => { at = {}; make(); fit(); });
  shuffle(); make();
  new ResizeObserver(() => { clearTimeout(late); late = setTimeout(fit, wide ? 120 : 0); }).observe(room);
  return {
    node, draw,
    start(whole) { if (whole) began = 9; if (on) return; on = true; if (!whole) began = 0; before = 0; mouse = null; if (calm.matches) draw(); else frame = requestAnimationFrame(run); },
    stop() { on = false; cancelAnimationFrame(frame); frame = 0; },
  };
}
