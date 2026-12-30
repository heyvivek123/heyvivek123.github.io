"use strict";
/* Play: a page of small things to play with. Each is one entry in TOYS and gets a tile on the page #play and a page of its own. To add one, add an
   entry: its name, a line about it, what its tile shows, and "make", which fills the stage and the row of buttons and gives back how to stop.
   The wall (wall.js) is the first tile. The buttons come from tools.js. */
const Play = (() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), PAPER = "#f5f1ea";
  const BACK = '<a class="to-play" href="#play"><svg viewBox="0 0 11 8" fill="none" stroke="currentColor" aria-hidden="true"><path d="M11 4H1M4 1L1 4l3 3"/></svg>Play</a>';
  /** Calls "step" for each frame as long as it gives back true. "wake" starts it again. */
  const loop = (step) => { let id = 0, last = 0, over = false; const run = (now) => { const dt = Math.min(.033, (now - (last || now - 16)) / 1000); last = now; id = !over && step(dt) ? requestAnimationFrame(run) : 0; if (!id) last = 0; }; return { wake() { if (!id && !over) id = requestAnimationFrame(run); }, end() { over = true; cancelAnimationFrame(id); } }; };
  const sharp = (canvas, W, H) => { const k = Math.min(devicePixelRatio || 1, 2); canvas.width = W * k; canvas.height = H * k; const g = canvas.getContext("2d"); g.setTransform(k, 0, 0, k, 0, 0); return g; };

  /* Putt: five holes on a green, with the ball of Ardent Club. Places are parts of the stage. On a high stage the course is turned. */
  const HOLES = [
    { from: [.16, .5], to: [.82, .5], bars: [] },
    { from: [.14, .24], to: [.84, .24], bars: [[.48, 0, .025, .64]] },
    { from: [.12, .8], to: [.87, .2], bars: [[.34, .36, .025, .64], [.62, 0, .025, .64]] },
    { from: [.12, .5], to: [.86, .5], bars: [[.66, .3, .025, .4]], sand: [[.42, .5, .17]] },
    { from: [.12, .5], to: [.87, .5], bars: [[.5, .33, .025, .34, .33], [.72, 0, .025, .3], [.72, .7, .025, .3]] }]; // the last number: how far it goes up and down
  function putt(stage, bar, { button, on, cell, hold }) {
    const canvas = el("canvas", { className: "toy-board", tabIndex: 0 }), ball = new Image(), says = el("p", { className: "toy-says", ariaLive: "polite" }), score = el("span", { className: "toy-score" });
    canvas.setAttribute("aria-label", "A golf green. Left and right turn the shot, up and down change its strength, Enter plays it."); stage.prepend(canvas); stage.append(says);
    let W, H, g, u, high, n = 0, x, y, vx = 0, vy = 0, roll = 0, time = 0, sunk = 0, aim = null, wait = 0, counts = HOLES.map(() => 0), angle = 0, force = .5;
    const at = ([a, b]) => high ? [b * W, (1 - a) * H] : [a * W, b * H];
    const bars = () => HOLES[n].bars.map(([a, b, w, h, far = 0]) => { const t = b + far * Math.sin(time * 1.3); return high ? [t * W, (1 - a - w) * H, h * W, w * H] : [a * W, t * H, w * W, h * H]; });
    const moves = () => HOLES[n].bars.some((b) => b[4]) && !calm.matches;
    const tabs = HOLES.map((_, i) => { const b = button(String(i + 1), () => { counts[i] = 0; tee(i); }); b.setAttribute("aria-label", `Hole ${i + 1}`); return b; });
    bar.append(cell("tl-words toy-holes", ...tabs), cell("toy-count", score), cell("tl-end", button("Start again", () => { counts = counts.map(() => 0); tee(0); })));
    const tell = () => { score.textContent = `${counts[n]} ${counts[n] === 1 ? "stroke" : "strokes"}`; tabs.forEach((b, i) => on(b, i === n)); };
    function tee(i, words) { clearTimeout(wait); n = i; [x, y] = at(HOLES[n].from); const [hx, hy] = at(HOLES[n].to); angle = Math.atan2(hy - y, hx - x); vx = vy = sunk = 0; aim = null; says.textContent = words || (n ? "" : "Pull back from the ball and let go."); tell(); life.wake(); }
    function hit(a, k) { if (k < .04 || sunk) return; const v = k * u * 78; vx = Math.cos(a) * v; vy = Math.sin(a) * v; counts[n]++; says.textContent = ""; tell(); life.wake(); }
    function into() {
      vx = vy = 0; sunk = .001; const c = counts[n]; says.textContent = c === 1 ? "Hole in one!" : `In the hole with ${c} strokes.`;
      wait = setTimeout(() => { if (n + 1 < HOLES.length) tee(n + 1); else { const all = counts.reduce((a, b) => a + b); says.textContent = `Round finished: ${all} strokes. Press 1 to play again.`; } }, 1500);
    }
    function step(dt) {
      time += moves() ? dt : 0;
      const r = u, [hx, hy] = at(HOLES[n].to), parts = 6, d = dt / parts;
      if (sunk) sunk = Math.min(1, sunk + dt * 4);
      else for (let k = 0; k < parts; k++) {
        const v = Math.hypot(vx, vy);
        x += vx * d; y += vy * d; roll += vx * d / r;
        if (x < r) { x = r; vx = Math.abs(vx) * .8; } if (x > W - r) { x = W - r; vx = -Math.abs(vx) * .8; } if (y < r) { y = r; vy = Math.abs(vy) * .8; } if (y > H - r) { y = H - r; vy = -Math.abs(vy) * .8; }
        for (const [a, b, w, h] of bars()) {
          const px = clamp(x, a, a + w), py = clamp(y, b, b + h); let nx = x - px, ny = y - py, far = Math.hypot(nx, ny);
          if (far >= r) continue;
          if (!far) { const ways = [[x - a, -1, 0], [a + w - x, 1, 0], [y - b, 0, -1], [b + h - y, 0, 1]].sort((p, q) => p[0] - q[0])[0]; nx = ways[1]; ny = ways[2]; x += nx * (ways[0] + r); y += ny * (ways[0] + r); }
          else { nx /= far; ny /= far; x = px + nx * r; y = py + ny * r; }
          const into = vx * nx + vy * ny; if (into < 0) { vx -= 1.8 * into * nx; vy -= 1.8 * into * ny; }
        }
        const deep = (HOLES[n].sand || []).some((s) => { const [a, b] = at(s); return Math.hypot(x - a, y - b) < s[2] * Math.min(W, H); }), slow = (deep ? 62 : 17) * u * d;
        if (v <= slow) vx = vy = 0; else { vx *= 1 - slow / v; vy *= 1 - slow / v; }
        const gap = Math.hypot(hx - x, hy - y); if (gap < r * 1.35 && v < u * 42) { into(); break; }
      }
      draw(); return !!(vx || vy || aim || moves() || sunk && sunk < 1);
    }
    function draw() {
      const [hx, hy] = at(HOLES[n].to), R = u * 1.6; g.fillStyle = "#38411e"; g.fillRect(0, 0, W, H); g.fillStyle = "#3e4722"; const wide = (high ? H : W) / 14; for (let i = 0; i < 14; i += 2) high ? g.fillRect(0, i * wide, W, wide) : g.fillRect(i * wide, 0, wide, H);
      g.fillStyle = "#cbbf95"; for (const s of HOLES[n].sand || []) { const [a, b] = at(s); g.beginPath(); g.arc(a, b, s[2] * Math.min(W, H), 0, 7); g.fill(); }
      g.fillStyle = "#14170a"; g.beginPath(); g.arc(hx, hy, R, 0, 7); g.fill();
      g.fillStyle = "#ecebc8"; for (const b of bars()) g.fillRect(...b);
      if (aim) { const [a, k] = aim; g.fillStyle = PAPER; for (let i = 1; i <= 9; i++) { g.globalAlpha = i / 9 <= k + .05 ? 1 - i * .07 : .18; g.beginPath(); g.arc(x + Math.cos(a) * u * (1.4 + i * 1.5), y + Math.sin(a) * u * (1.4 + i * 1.5), u * .16, 0, 7); g.fill(); } g.globalAlpha = 1; }
      const small = sunk ? 1 - sunk * .45 : 1, bx = sunk ? x + (hx - x) * sunk : x, by = sunk ? y + (hy - y) * sunk : y; g.save(); g.translate(bx, by); g.rotate(roll); g.globalAlpha = 1 - sunk * .35; if (ball.naturalWidth) g.drawImage(ball, -u * small, -u * small, u * 2 * small, u * 2 * small); g.restore();
      g.strokeStyle = PAPER; g.lineWidth = 1.5; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx, hy - u * 6); g.stroke(); g.fillStyle = "#cf3b30"; g.beginPath(); g.moveTo(hx, hy - u * 6); g.lineTo(hx + u * 2.7, hy - u * 5.1); g.lineTo(hx, hy - u * 4.2); g.fill();
    }
    const life = loop(step), still = () => !vx && !vy && !sunk;
    hold(canvas, (e) => { canvas.focus({ preventScroll: true, focusVisible: false }); if (!still()) return; const sx = e.clientX, sy = e.clientY, most = Math.min(W, H) * .45; let now = null; return {
      move: (m) => { const dx = sx - m.clientX, dy = sy - m.clientY; now = aim = [Math.atan2(dy, dx), Math.min(1, Math.hypot(dx, dy) / most)]; life.wake(); },
      end: (m) => { aim = null; if (now && m.type !== "pointercancel") hit(...now); draw(); } }; });
    canvas.addEventListener("keydown", (e) => { const k = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, .05], ArrowDown: [0, -.05] }[e.key]; if (!k && e.key !== "Enter" || !still()) return; e.preventDefault(); e.stopPropagation(); if (k) { angle += k[0]; force = clamp(force + k[1], .05, 1); aim = [angle, force]; draw(); } else { aim = null; hit(angle, force); } });
    canvas.addEventListener("blur", () => { aim = null; draw(); });
    const fit = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || w === W && h === H) return; const ax = x / W, ay = y / H, was = high; W = w; H = h; g = sharp(canvas, W, H); high = H > W; stage.classList.toggle("toy-high", high); u = clamp(Math.min(W, H) * .024, 8, 15); if (was === high && ax) { x = ax * W; y = ay * H; draw(); } else tee(n); };
    ball.onload = () => W && draw(); ball.src = "g/ball-small.webp"; const seen = new ResizeObserver(fit); seen.observe(stage); fit();
    return () => { clearTimeout(wait); seen.disconnect(); life.end(); };
  }

  /* Letters: a picture made of small signs, as on the home page. The mouse pushes them aside, and they come back. */
  function signs(canvas) {
    const SIGNS = " .:-=+*x#%@", look = document.createElement("canvas"); let W = 0, H = 0, g, img = null, step = 9, coloured = true, cells = [], mouse = null;
    function read() {
      if (!img || !W) return;
      const cw = step * .62, k = Math.min(W * .96 / img.naturalWidth, H * .94 / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k, cols = Math.max(1, Math.round(w / cw)), rows = Math.max(1, Math.round(h / step));
      look.width = cols; look.height = rows; const l = look.getContext("2d", { willReadFrequently: true }); l.imageSmoothingQuality = "high"; l.drawImage(img, 0, 0, cols, rows); const data = l.getImageData(0, 0, cols, rows).data; cells = [];
      const lit = (i) => (.3 * data[i] + .59 * data[i + 1] + .11 * data[i + 2]) / 255, sorted = []; for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 128) sorted.push(lit(i)); sorted.sort((a, b) => a - b); const low = sorted[Math.floor(sorted.length * .04)] || 0, high = Math.max(low + .1, sorted[Math.floor(sorted.length * .96)] || 1); // from its own darkest to its own lightest
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4, a = data[i + 3] / 255, r = data[i], gr = data[i + 1], b = data[i + 2], light = (.08 + .92 * clamp((lit(i) - low) / (high - low), 0, 1)) * a, sign = SIGNS[Math.min(10, Math.floor(light * 11))]; if (sign === " ") continue;
        const up = Math.min(2.2, 235 / Math.max(r, gr, b, 1)) * .6 * (.55 + .45 * light) + .4 * light + .1, q = (v) => Math.min(255, Math.round(v * up / 12) * 12);
        cells.push({ sign, c: `rgb(${q(r)} ${q(gr)} ${q(b)})`, x: (W - w) / 2 + (x + .5) * cw, y: (H - h) / 2 + (y + .5) * step, dx: 0, dy: 0 });
      }
      cells.sort((a, b) => (a.c < b.c ? -1 : a.c > b.c ? 1 : 0)); // one colour after the other is quicker to draw
      life.wake();
    }
    function draw(on = g, ground) {
      if (ground) { on.fillStyle = ground; on.fillRect(0, 0, W, H); } else on.clearRect(0, 0, W, H);
      on.font = `700 ${step * 1.02}px Azeret, ui-monospace, Menlo, monospace`; on.textAlign = "center"; on.textBaseline = "middle"; let was = "";
      for (const c of cells) { const now = coloured ? c.c : PAPER; if (now !== was) on.fillStyle = was = now; on.fillText(c.sign, c.x + c.dx, c.y + c.dy); }
    }
    const life = loop((dt) => {
      const far = Math.max(50, Math.min(W, H) * .2), back = 1 - Math.exp(-dt * 5), out = 1 - Math.exp(-dt * 14); let any = false;
      for (const c of cells) { let tx = 0, ty = 0; if (mouse) { const x = c.x - mouse.x, y = c.y - mouse.y, d = Math.hypot(x, y); if (d < far) { const k = (1 - d / far) ** 2 * far * .55 / (d || 1); tx = x * k; ty = y * k; } } const s = tx || ty ? out : back; c.dx += (tx - c.dx) * s; c.dy += (ty - c.dy) * s; if (Math.abs(tx - c.dx) + Math.abs(ty - c.dy) > .1) any = true; else { c.dx = tx; c.dy = ty; } }
      draw(); return any;
    });
    const over = (e) => { if (calm.matches) return; const b = canvas.getBoundingClientRect(); mouse = { x: (e.clientX - b.left) * W / b.width, y: (e.clientY - b.top) * H / b.height }; life.wake(); }, away = () => { mouse = null; life.wake(); };
    const fit = () => { const w = canvas.parentNode.clientWidth, h = canvas.parentNode.clientHeight; if (!w || w === W && h === H) return; W = w; H = h; g = sharp(canvas, W, H); read(); }, seen = new ResizeObserver(fit); seen.observe(canvas.parentNode);
    return { over, away, show(i) { img = i; fit(); read(); }, size(v) { step = v; read(); }, colour(v) { coloured = v; life.wake(); }, copy() { const c = el("canvas", { width: W * 2, height: H * 2 }), o = c.getContext("2d"); o.scale(2, 2); draw(o, "#0e0d0d"); return c; }, end() { seen.disconnect(); life.end(); } };
  }
  function letters(stage, bar, { button, on, cell, slider, pictures, save, told }) {
    const canvas = el("canvas", { className: "toy-board" }); canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", "The picture, made of small signs"); stage.prepend(canvas); const film = signs(canvas); let coloured = true;
    stage.addEventListener("pointermove", (e) => { film.over(e); told(); }); stage.addEventListener("pointerleave", film.away); stage.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") film.away(); }); stage.addEventListener("pointercancel", film.away);
    const choose = pictures(stage, [["p/m-0.webp", "m/0.webp", "The cover of Amplify"], ["k/s04.webp", "k/s04.webp", "A sticker of Inkmation"], ["p/k-p0.webp", "k/p0.webp", "The poster of Inkmation"], ["g/ball-small.webp", "g/ball.webp", "The ball of Ardent Club"]], film.show);
    const small = innerWidth < 666, colour = button("Colour", () => { coloured = !coloured; on(colour, coloured); film.colour(coloured); }); on(colour, true); film.size(small ? 6 : 7);
    bar.append(choose, slider("Size", small ? 5 : 6, 26, small ? 6 : 7, film.size), cell("tl-words", colour), cell("tl-end", button("Save", () => film.copy().toBlob((b) => save(b, "letters.png"))))); choose.first();
    return film.end;
  }

  /* Stickers: those of Inkmation, to be picked up, thrown and piled. Each is a ball to the others. */
  const PACK = ["desk", "eye", "busy", "tetrix", "ears", "club", "drawer", "s04", "s11", "zizi"];
  function stickers(stage, bar, { button, on, cell, hold, told, piece }) {
    const maker = piece.querySelector(".maker"), done = new AbortController(); Maker(maker, done.signal, calm.matches); // the same as on the page of Inkmation, see ink.js
    let W = stage.clientWidth, H = stage.clientHeight, falls = true, next = 0, top = 0; const all = [], size = () => clamp(Math.sqrt(W * H) * .2, 84, 190);
    const show = (s) => { s.node.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) translate(-50%, -50%) rotate(${s.a.toFixed(3)}rad)`; };
    function add(x = W * (.15 + Math.random() * .7), y = -size()) {
      if (all.length >= 26) { const old = all.shift(); old.node.remove(); }
      const node = el("img", { src: `k/${PACK[next++ % PACK.length]}.webp`, alt: "", draggable: false, className: "toy-sticker" }), s = { node, x, y, vx: (Math.random() - .5) * 240, vy: 0, a: (Math.random() - .5) * .7, va: (Math.random() - .5) * 2, r: size() * .4, held: null };
      node.style.width = size() + "px"; node.onload = () => { const k = node.naturalHeight / node.naturalWidth; if (k > 1) node.style.width = size() / k + "px"; s.r = size() * (.27 + .17 * Math.min(k, 1 / k)); life.wake(); };
      hold(node, (e) => { const b = stage.getBoundingClientRect(), dx = e.clientX - b.left - s.x, dy = e.clientY - b.top - s.y; node.style.zIndex = ++top; told(); s.held = { x: s.x, y: s.y }; life.wake(); return { move: (m) => { s.held = { x: m.clientX - b.left - dx, y: m.clientY - b.top - dy }; life.wake(); }, end: () => { s.held = null; life.wake(); } }; });
      all.push(s); stage.append(node); show(s); life.wake();
    }
    const life = loop((dt) => {
      let busy = false; const parts = 3, d = dt / parts;
      for (let p = 0; p < parts; p++) {
        for (const s of all) {
          if (s.held) { const k = 1 - Math.exp(-d * 28), nx = (s.held.x - s.x) * k, ny = (s.held.y - s.y) * k; s.x += nx; s.y += ny; s.vx = clamp(nx / d, -2600, 2600); s.vy = clamp(ny / d, -2600, 2600); s.va += (s.vx * .0012 - s.va) * .1; }
          else { if (falls) s.vy += 1900 * d; const air = Math.exp(-d * (falls ? .25 : .12)); s.vx *= air; s.vy *= air; s.x += s.vx * d; s.y += s.vy * d; }
          s.a += s.va * d;
          if (s.x < s.r) { s.x = s.r; s.vx = Math.abs(s.vx) * .5; } if (s.x > W - s.r) { s.x = W - s.r; s.vx = -Math.abs(s.vx) * .5; }
          if (s.y > H - s.r) { s.y = H - s.r; s.vy = Math.abs(s.vy) < 90 ? 0 : -Math.abs(s.vy) * .42; if (falls) { s.vx *= Math.exp(-d * 3); s.va += (s.vx / s.r - s.va) * .12; } } if (!falls && s.y < s.r) { s.y = s.r; s.vy = Math.abs(s.vy) * .5; }
        }
        for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
          const a = all[i], b = all[j]; let x = b.x - a.x, y = b.y - a.y, far = Math.hypot(x, y) || .01; const gap = a.r + b.r - far; if (gap <= 0) continue;
          x /= far; y /= far; const wa = a.held ? 0 : 1, wb = b.held ? 0 : 1, w = wa + wb; if (!w) continue;
          a.x -= x * gap * .5 * wa / w * 2 * .8; a.y -= y * gap * .5 * wa / w * 2 * .8; b.x += x * gap * .5 * wb / w * 2 * .8; b.y += y * gap * .5 * wb / w * 2 * .8;
          const v = (b.vx - a.vx) * x + (b.vy - a.vy) * y; if (v < 0) { const push = -v * 1.25 / w; a.vx -= push * x * wa; a.vy -= push * y * wa; b.vx += push * x * wb; b.vy += push * y * wb; }
          const damp = Math.exp(-d * 5); a.va *= damp; b.va *= damp;
        }
      }
      for (const s of all) { const slow = Math.hypot(s.vx, s.vy); if (falls && !s.held && slow < 30) { s.va *= .85; s.vx *= .9; } if (s.held || slow > 26 || Math.abs(s.va) > .05 || s.y < 0) busy = true; show(s); }
      rest = busy ? 0 : rest + 1; return rest < 20;
    });
    let rest = 0; const wake = () => { rest = 0; life.wake(); }, wake0 = life.wake; life.wake = () => { rest = 0; wake0(); };
    const float = button("Float", () => { falls = !falls; on(float, !falls); if (!falls) for (const s of all) { s.vx += (Math.random() - .5) * 260; s.vy -= 60 + Math.random() * 260; s.va += (Math.random() - .5) * 1.6; } wake(); }); on(float, false);
    bar.append(cell("tl-words", button("Add one", () => add()), button("Shake", () => { for (const s of all) { s.vx += (Math.random() - .5) * 1500; s.vy -= 500 + Math.random() * 900; s.va += (Math.random() - .5) * 9; } wake(); }), float), cell("tl-end", button("Make your own", () => maker.previousElementSibling.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" })), button("Clear", () => { for (const s of all) s.node.remove(); all.length = 0; })));
    const seen = new ResizeObserver(() => { W = stage.clientWidth; H = stage.clientHeight; wake(); }); seen.observe(stage);
    const later = []; for (let i = 0; i < (W < 600 ? 8 : 12); i++) if (calm.matches) add(undefined, H * .5); else later.push(setTimeout(add, 150 + i * 170));
    return () => { done.abort(); later.forEach(clearTimeout); seen.disconnect(); life.end(); };
  }

  const TOYS = {
    putt: { name: "Putt", about: "Five holes with the ball of Ardent Club.", tip: "", make: putt, view: '<i class="tv-hole"></i><i class="tv-flag"></i><img class="tv-ball" src="g/ball-small.webp" alt="">' },
    letters: { name: "Letters", about: "Turn a picture into small signs. Yours stays in your browser.", tip: "", make: letters, view: "<canvas></canvas>" },
    stickers: { name: "Stickers", about: "Throw the stickers of Inkmation, or make your own.", tip: "Pick one up and throw it.", make: stickers, more: () => '<div class="part"><h2>Make your own</h2><p>Put the stickers on a card, write your name, and save it as a picture.</p></div>' + Inkmation.maker(), view: [["desk", 24, 66, -8], ["eye", 44, 40, 7], ["club", 71, 72, 10], ["busy", 58, 68, -4], ["tetrix", 81, 42, 9], ["ears", 21, 32, -12]].map(([f, x, y, r]) => `<img src="k/${f}.webp" alt="" style="left:${x}%;top:${y}%;--r:${r}deg">`).join("") },
  };
  const PILE = [["w/scenes-dark", 18, 31, 26, -5], ["k/p0", 43, 31, 14, 4], ["t/home", 60, 31, 9, -5], ["m/0", 81, 31, 15, 5], ["w/orbs", 20, 77, 21, 4], ["g/signs", 50, 77, 21, -4], ["t/route", 80, 77, 21, 3]];
  const views = () => `<div class="toy-view tv-wall">${PILE.map(([f, x, y, w, r]) => { const p = PIECES.find((q) => q.f === f) || { w: 984, h: 640 }; return `<img data-f="${f}" src="p/${f.replace("/", "-")}.webp" width="${p.w}" height="${p.h}" alt="" style="left:${x}%;top:${y}%;width:${w}%;--r:${r}deg">`; }).join("")}</div>`;
  const tile = (n, name, about, view) => `<a class="toy" href="#${n}">${view}<span class="toy-name"><b>${name}</b><small>${about}</small></span></a>`;
  /** What the pages start with. */
  const page = (n) => n === "play"
    ? `<header><h1>Play</h1></header><div class="toys">${tile("wall", "Wall", `${Wall.many} pieces from five projects.`, views())}${Object.entries(TOYS).map(([k, t]) => tile(k, t.name, t.about, `<div class="toy-view tv-${k}">${t.view}</div>`)).join("")}</div>`
    : `<header>${BACK}<h1>${TOYS[n].name}</h1><p>${TOYS[n].about}</p></header><div class="tl-desk toy-desk toy-${n}"><div class="tl-in"></div></div>${TOYS[n].more?.() || ""}`;
  /** Makes the page live. Gives back what ends it. */
  function open(piece, n) {
    if (n === "play") {
      const canvas = piece.querySelector(".tv-letters canvas"), film = signs(canvas), img = new Image(), link = canvas.closest("a"); film.size(innerWidth < 666 ? 4 : 5); img.onload = () => film.show(img); img.src = "k/s04.webp";
      link.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") film.over(e); }); link.addEventListener("pointerleave", film.away);
      return film.end;
    }
    const { stage, bar, told } = Tools.kit.sheet(TOYS[n].tip); piece.querySelector(".tl-in").append(stage, bar); return TOYS[n].make(stage, bar, { ...Tools.kit, told, piece });
  }
  return { names: ["play", ...Object.keys(TOYS)], has: (n) => n === "play" || n === "wall" || n in TOYS, about: (n) => (n === "play" ? { name: "Play", about: `Small things to play with, and a wall of ${Wall.many} pieces.` } : TOYS[n]), page, open, back: BACK };
})();
