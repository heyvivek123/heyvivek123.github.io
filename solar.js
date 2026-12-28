"use strict";

/* The solar system on Rybbon's slide. In the app each computer is an orb, here all of them travel around one sun, which is the only light.
   Everything is worked out for each dot by the graphics card, in a space 1197 wide, so that it looks the same at any size. */

const PLANETS = [ // size, distance from the sun, and where on its way each one starts. Their colours lie in this order in w/orbs.webp, after the sun
  [15, 198, 215], [29, 288, 325], [18, 288, 125], [45, 401, 30], [22, 401, 196], [33, 539, 232], [57, 539, 120]];
const YEAR = { 198: 70, 288: 105, 401: 150, 539: 210 }; // how many seconds once around takes
const SPACE = `
precision highp float;
uniform vec2 size, middle;
uniform float dot1, roll, flat1, time;
uniform sampler2D skins;
uniform vec4 at[7];
uniform vec2 way[7];
uniform float hot[8]; // how much each is touched by the pointer: the sun, then the planets
const float SUN = 97.;

float chance(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float wave(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(chance(vec2(i, 3.)), chance(vec2(i + 1., 3.)), f); }
vec3 skin(float i, vec2 n) { n *= min(1., .93 / max(length(n), .001)); vec3 c = texture2D(skins, (vec2(mod(i, 4.), floor(i / 4.)) + .5 + n * .46) / vec2(4., 2.)).rgb; return c * c; }
vec2 turned(vec2 v, float a) { return vec2(v.x * cos(a) - v.y * sin(a), v.x * sin(a) + v.y * cos(a)); }

void main() {
  vec2 p = (vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) - middle) * dot1;
  vec3 col = vec3(.00177, .00153, .00153); // the black of the website
  float far = length(p) / SUN, out1 = max(far - 1., 0.);
  col += (vec3(1., .46, .15) * exp(-out1 * 6.) * .8 + vec3(1., .3, .09) * exp(-out1 * 2.6) * .15 + vec3(.75, .17, .07) * exp(-out1 * 1.5) * .027) * (1. + .7 * hot[0]) * (1. - smoothstep(1.6, 3.6, out1));

  // The plane they all travel in, seen from the side: rings of dust, and the line behind each planet
  vec2 u = turned(p, -roll), f = vec2(u.x, u.y / flat1);
  float rho = length(f), angle = atan(f.y, f.x);
  float front = 0., across = 0.; // what of it passes in front of the sun
  if (rho > SUN && rho < 620.) {
    vec3 light = vec3(0.);
    float lines = 0.;
    float near = exp(-(rho - SUN) / 310.), thin = length(vec2(f.x, f.y / flat1)) / rho * dot1;
    float gap = 1., shade = 1.;
    for (int i = 0; i < 7; i++) {
      float a = way[i].x, behind = mod(way[i].y - angle, 6.2831853), trail = exp(-behind * 1.35), wide = at[i].w, side = min(behind, 6.2831853 - behind);
      light += (vec3(1., .78, .6) * (.016 + .075 * near) + (vec3(1., .85, .7) * .13 + skin(float(i) + 1., vec2(.1)) * .95) * trail * .45) * (1. - smoothstep(.45, 1.5, abs(rho - a) / thin * .95)) * (1. + 1.6 * hot[i + 1]);
      lines += 1. - smoothstep(.45, 1.5, abs(rho - a) / thin * .95);
      gap *= smoothstep(0., 1., abs(rho - a) / (wide * .85));
      if (rho > a) shade *= 1. - .8 * (1. - smoothstep(.4, 1.1, side * a / wide)) * exp(-(rho - a) / (wide * 5.)); // a planet's shadow falls away from the sun
    }
    float inside = smoothstep(104., 150., rho) * (1. - smoothstep(405., 512., rho));
    float bands = smoothstep(.32, .95, wave(rho * .045) * .55 + wave(rho * .17 + 9.) * .3 + wave(rho * .7) * .22 * (1. - smoothstep(.6, 1.6, thin)) + .11 * smoothstep(.6, 1.6, thin));
    float grain = .72 + .55 * mix(chance(floor(f / 1.3)), .5, smoothstep(.5, 1.2, dot1));
    light += mix(vec3(1., .5, .24), vec3(.5, .42, .6), smoothstep(136., 427., rho)) * bands * inside * gap * shade * grain * (.75 + .45 * smoothstep(-.4, 1., f.y / rho)) * (.05 + .5 * near);
    col += light * smoothstep(.98, 1.03, far);
    if (f.y > 0.) { front = bands * inside * gap * (.85 + .15 * grain); across = lines; }
  }

  float depth = -1e5;
  if (far < 1.02) {
    float up = sqrt(max(1. - far * far, 0.));
    vec2 v = turned(p / SUN, time * .02);
    vec3 s = skin(0., vec2(v.x * .8, v.y * .62 + .3));
    float swirl = dot(s, vec3(.2, .7, .1));
    vec3 fire = mix(vec3(1.25, .24, .03), vec3(2., .7, .13), clamp(smoothstep(.1, 1., up) * .75 + (swirl - .4) * 1.1, 0., 1.)) + vec3(.4, .2, .06) * hot[0]; // hottest in the middle
    vec3 seen = mix(fire, vec3(.27, .1, .042) + fire * .05, clamp(front * 1.9, 0., .93) * smoothstep(1.06, 1.3, rho / SUN)); // the dust goes on across it, with a little of its light shining through
    seen = mix(seen, vec3(.75, .3, .1), clamp(across, 0., 1.) * .6);
    float a = 1. - smoothstep(.965 - 1.5 * dot1 / SUN, 1.012 + .5 * dot1 / SUN, far);
    col = mix(col, seen, a);
    if (a > .5) depth = up * SUN;
  }
  col += vec3(1., .4, .12) * .2 * exp(-abs(far - 1.) * 5.) * step(rho, 620.); // its light spills over what is near
  // The planets lie over the dust, whole. Only the sun and nearer planets hide them.
  for (int i = 0; i < 7; i++) {
    vec3 c = at[i].xyz;
    float r = at[i].w, q = length(p - c.xy) / r;
    float warm = hot[i + 1];
    if (q > 1.8 || c.z < depth) continue;
    vec2 v = (p - c.xy) / r;
    vec3 sun = normalize(vec3(-c.xy, -c.z + .62 * length(c)));
    float power = clamp(1.25 - length(c) / 2600., .72, 1.2);
    if (q > .97) col += skin(float(i) + 1., v / q * .8) * exp(-max(q - 1., 0.) * (11. - 5. * warm)) * max(dot(normalize(vec3(v, .25)), sun), 0.) * (.36 + .5 * warm) * power * smoothstep(1.8, 1.3, q);
    if (q < 1.05) {
      float up = sqrt(max(1. - q * q, 0.)), lit = dot(vec3(v, up), sun), day = smoothstep(-.55, 1.05, lit);
      vec3 s = skin(float(i) + 1., turned(v + warm * .16 * vec2(sin(v.y * 4. + time * 1.7), cos(v.x * 4. + time * 1.3)), time * .03)), one = s * day * day * 2.15 * power * vec3(1., .94, .88);
      one += s * (.1 + .3 * warm) + vec3(.004, .005, .009);
      one += (s * .7 + vec3(1., .62, .34) * .3) * pow(1. - up, 3.2) * smoothstep(-.2, .85, lit);
      one += vec3(1., .93, .85) * pow(max(dot(vec3(v, up), normalize(sun + vec3(0., 0., 1.))), 0.), 24.) * .09 * day;
      float a = 1. - smoothstep(1. - 1.4 * dot1 / r, 1. + .6 * dot1 / r, q);
      col = mix(col, one, a);
      if (a > .5) depth = c.z + up * r;
    }
  }
  col = pow(1. - exp(-col * 1.28), vec3(1. / 2.1));
  gl_FragColor = vec4(col + (chance(gl_FragCoord.xy) - .5) * .012, 1.);
}`;

/** Draws it into node. Gives back show(on): it grows out of the sun, or comes to rest. Without a real graphics card there is a picture of it. */
function Solar(node, calm) {
  const picture = () => { node.classList.add("still"); node.replaceChildren(); };
  const canvas = el("canvas", { ariaHidden: "true" }), gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!gl) { picture(); return () => {}; }
  const program = gl.createProgram(), GROW = 2100;
  let held = false, pace = 1, idle = 0, where = {}, ready = false, on = false, near = true, frame = 0, begun = 0, clock = 0, last = 0, sharp = Math.min(2, devicePixelRatio || 1), slow = [], resting = false, turn = 0;
  const pointer = { x: 0, y: 0, here: false, at: -1e5 }, lean = { x: 0, y: 0 }, hot = new Float32Array(8), pulled = PLANETS.map(() => [0, 0]); // where the pointer is, and what it has done so far

  const start = () => {
    for (const [type, text] of [[gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"], [gl.FRAGMENT_SHADER, SPACE]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { picture(); return; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, skins);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const name of ["size", "middle", "dot1", "roll", "flat1", "time", "at", "way", "hot[0]"]) where[name] = gl.getUniformLocation(program, name);
    ready = true;
    begun = performance.now();
    go();
  };

  const draw = (open, passed) => {
    const w = node.clientWidth, h = node.clientHeight;
    if (!w || !h) return;
    const [wide, high] = [Math.round(w * sharp), Math.round(h * sharp)];
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; gl.viewport(0, 0, wide, high); }
    const tall = h > w * 1.05, base = (tall ? -54 : -14) * Math.PI / 180, plain = tall ? .4 : .36, across = tall ? Math.min(w * 1.5, h * .92) : Math.min(w, h * 1.62);
    const at = [], way = [], grown = tall ? 1.35 : 1, unit = 1197 / across, soft = 1 - Math.exp(-passed / 170), here = pointer.here && open === 1;
    // The whole system leans towards the pointer, and what is under it grows, lights up and comes a little closer.
    lean.x += ((here ? pointer.x / w * 2 - 1 : 0) - lean.x) * soft * .45;
    lean.y += ((here ? pointer.y / h * 2 - 1 : 0) - lean.y) * soft * .45;
    const roll = base + lean.x * .075, flat = plain + lean.y * .085, px = (pointer.x - w * (tall ? .5 : .6)) * unit, py = (pointer.y - h * (tall ? .42 : .45)) * unit;
    let best = -1, nearest = 1;
    for (const [i, [r, far, from]] of PLANETS.entries()) {
      const a = from * Math.PI / 180 + clock / YEAR[far] * 2 * Math.PI - (1 - open) * 1.5, x = far * Math.cos(a), y = far * Math.sin(a) * flat;
      const X = x * Math.cos(roll) - y * Math.sin(roll), Y = x * Math.sin(roll) + y * Math.cos(roll), size = r * grown, off = Math.hypot(px - X, py - Y), reach = off / (size + 26);
      if (here && reach < nearest) { nearest = reach; best = i; }
      const pull = here ? Math.exp(-((off / 95) ** 2)) * .3 : 0;
      pulled[i][0] += ((px - X) * pull - pulled[i][0]) * soft;
      pulled[i][1] += ((py - Y) * pull - pulled[i][1]) * soft;
      at.push(X + pulled[i][0], Y + pulled[i][1], far * Math.sin(a) * Math.sqrt(1 - flat * flat), size * (1 + .32 * hot[i + 1]));
      way.push(far, a);
    }
    const onSun = here && best < 0 && Math.hypot(px, py) < 97;
    for (let i = 0; i < 8; i++) hot[i] += ((i ? best === i - 1 : onSun) - hot[i]) * soft;
    held = best >= 0;
    gl.uniform2f(where.size, wide, high);
    gl.uniform2f(where.middle, wide * (tall ? .5 : .6), high * (tall ? .42 : .45));
    gl.uniform1f(where.dot1, 1197 / across / sharp / Math.max(open, .012));
    gl.uniform1f(where.roll, roll);
    gl.uniform1f(where.flat1, flat);
    gl.uniform1f(where.time, clock);
    gl.uniform4fv(where.at, at);
    gl.uniform2fv(where.way, way);
    gl.uniform1fv(where["hot[0]"], hot);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const step = (now) => {
    frame = 0;
    if (!ready || !on || !near) { last = 0; return; }
    const passed = last ? now - last : 0, age = now - begun, open = calm.matches || resting || age >= GROW ? 1 : 1 - (1 - age / GROW) ** 3;
    last = now;
    // Is it too much for this computer? Then fewer dots, and at last it stands still, as a sharp picture.
    if (passed && passed < 1500) slow.push(passed);
    if (slow.length >= 12) {
      const usual = slow.sort((a, b) => a - b)[6];
      slow = [];
      if (usual > 30 && sharp > .8) sharp = Math.max(.8, sharp * .7);
      else if (usual > 45 && open === 1) resting = true;
    }
    clock += Math.min(passed, 100) / 1000 * (pace += ((held ? .15 : 1) - pace) * .06); // a planet under the pointer nearly waits for it
    turn += 1;
    idle += passed;
    if (open < 1 || turn % 2 || now - pointer.at < 1500 || resting || calm.matches) { if (resting || calm.matches) sharp = Math.min(2, devicePixelRatio || 1); draw(open, idle); idle = 0; } // it moves so slowly that every second picture is enough
    if (!resting && !calm.matches) frame = requestAnimationFrame(step);
  };
  const go = () => { frame ||= requestAnimationFrame(step); };

  node.replaceChildren(canvas);
  new IntersectionObserver((all) => { near = all.at(-1).isIntersecting; if (near) go(); }).observe(node);
  new ResizeObserver(go).observe(node);
  const point = (e) => {
    if (!on || !near) return;
    const box = node.getBoundingClientRect();
    pointer.x = e.clientX - box.left;
    pointer.y = e.clientY - box.top;
    pointer.here = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= box.width && pointer.y <= box.height && !(e.pointerType !== "mouse" && /up|cancel/.test(e.type));
    pointer.at = performance.now();
  };
  for (const kind of ["pointermove", "pointerdown", "pointerup", "pointercancel"]) addEventListener(kind, point, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointer.here = false; pointer.at = performance.now(); });
  canvas.addEventListener("webglcontextlost", picture);
  const skins = new Image();
  skins.onload = start;
  skins.onerror = picture;
  skins.src = "w/orbs.webp";
  let ending = 0;
  return (now) => {
    clearTimeout(ending);
    if (now) { on = true; begun = performance.now(); last = 0; slow = []; go(); }
    else ending = setTimeout(() => { on = false; }, 1500); // it still moves while its slide goes away
  };
}
