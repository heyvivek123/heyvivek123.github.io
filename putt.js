"use strict";
/* Putt, the golf game of the page Play, in the brand of Ardent Club: its own grass (g/grass.webp comes from the picture of the loafers), its colours, its
   serif and its ball. The trees, the flag, the putter, the cart and the cup are models, rendered once into g/putt.webp. Seen from above on a late afternoon. Places are shares of the stage; on a high stage the course is turned, so that one plays upwards.
   A hole: par, from (the tee), to (the hole), green (the outline of the short grass), sand, water (outlines), trees [x, y, size], hills [x, y, how
   wide, how strong: below 0 a hollow], tilt (which way all of it falls), cart (from, to: where it drives). */
const Putt = (() => {
  const HOLES = [
    { par: 2, from: [.17, .6], to: [.82, .47], green: [[.08, .6], [.13, .4], [.3, .37], [.5, .33], [.7, .24], [.87, .27], [.93, .48], [.86, .69], [.7, .74], [.52, .7], [.34, .8], [.16, .81]],
      sand: [[[.63, .16], [.71, .11], [.79, .13], [.76, .2], [.67, .22]]], trees: [[.37, .13, .15], [.45, .2, .1], [.94, .86, .15], [.86, .92, .1], [.03, .92, .13]], hills: [[.5, .36, .24, 9]], tilt: [0, 2.5] },
    { par: 3, from: [.13, .74], to: [.85, .75], green: [[.06, .76], [.09, .5], [.22, .34], [.4, .19], [.62, .15], [.82, .2], [.94, .42], [.95, .74], [.88, .9], [.76, .87], [.74, .66], [.69, .52], [.54, .5], [.38, .58], [.26, .74], [.18, .91], [.09, .92]],
      sand: [[[.6, .64], [.65, .58], [.7, .65], [.69, .77], [.64, .83], [.6, .75]]], trees: [[.4, .8, .19], [.49, .7, .14], [.52, .88, .15], [.32, .93, .11], [.97, .08, .15], [.3, .06, .1]], hills: [[.3, .3, .2, 7], [.84, .38, .2, -7]], tilt: [2, 1.5] },
    { par: 3, from: [.12, .62], to: [.87, .36], green: [[.05, .6], [.09, .42], [.24, .4], [.38, .24], [.55, .15], [.74, .17], [.92, .17], [.96, .38], [.9, .58], [.76, .7], [.6, .86], [.42, .88], [.24, .82], [.09, .8]],
      sand: [[[.29, .47], [.35, .39], [.42, .44], [.42, .57], [.37, .66], [.3, .6]], [[.49, .24], [.56, .21], [.61, .3], [.57, .4], [.5, .37]], [[.68, .52], [.74, .46], [.79, .54], [.76, .64], [.69, .64]]], trees: [[.86, .85, .17], [.95, .76, .11], [.36, .12, .12], [.43, .05, .08]], hills: [[.48, .46, .2, 8], [.78, .52, .18, -6]], tilt: [0, -2] },
    { par: 3, from: [.12, .68], to: [.86, .62], green: [[.05, .7], [.08, .48], [.22, .38], [.36, .17], [.56, .1], [.74, .16], [.9, .36], [.95, .62], [.9, .82], [.76, .9], [.56, .91], [.36, .91], [.16, .9]],
      water: [[[.36, .5], [.44, .36], [.57, .31], [.67, .4], [.68, .56], [.6, .68], [.46, .7], [.37, .63]]], sand: [[[.73, .28], [.8, .3], [.84, .4], [.78, .42], [.73, .37]]], trees: [[.3, .1, .14], [.23, .3, .09], [.95, .13, .15], [.99, .24, .1]], hills: [[.52, .5, .3, -6], [.88, .8, .16, 6]], tilt: [0, 0] },
    { par: 3, from: [.11, .7], to: [.88, .4], green: [[.04, .7], [.08, .52], [.24, .47], [.36, .32], [.52, .25], [.68, .2], [.86, .16], [.96, .32], [.94, .56], [.82, .7], [.66, .74], [.5, .8], [.34, .9], [.14, .9]],
      sand: [[[.7, .39], [.75, .33], [.79, .4], [.78, .52], [.73, .58], [.69, .5]]], trees: [[.3, .17, .14], [.37, .1, .09], [.7, .92, .17], [.79, .89, .12], [.95, .88, .1]], hills: [[.3, .66, .18, 8], [.62, .5, .2, -7], [.9, .56, .14, 6]], tilt: [-1.5, 1], cart: [[.5, .1], [.5, .9]] }];
  /** The models in g/putt.webp: x, y, width, height, where they stand in it, and how many of its pixels are one unit. "-s" are their shadows. */
  const MODELS = {"club":[0,0,130,381,132.0,56.6,32.0],"club-s":[134,0,216,293,56.0,55.6,32.0],"cart-d":[354,0,98,222,49.0,148.5,31.91],"flag00":[456,0,104,209,4.8,206.7,21.82],"flag01":[564,0,105,209,4.8,206.7,21.82],"flag02":[673,0,106,209,4.8,206.7,21.82],"flag03":[783,0,106,209,4.8,206.7,21.82],"flag04":[893,0,105,209,4.8,206.7,21.82],"flag05":[1002,0,104,209,4.8,206.7,21.82],"flag06":[1110,0,104,209,4.8,206.7,21.82],"flag07":[1218,0,104,209,4.8,206.7,21.82],"flag08":[1326,0,105,209,4.8,206.7,21.82],"flag09":[0,385,106,209,4.8,206.7,21.82],"flag10":[110,385,107,209,4.8,206.7,21.82],"flag11":[221,385,106,209,4.8,206.7,21.82],"flag12":[331,385,105,209,4.8,206.7,21.82],"flag13":[440,385,104,209,4.8,206.7,21.82],"flag14":[548,385,104,209,4.8,206.7,21.82],"flag15":[656,385,104,209,4.8,206.7,21.82],"tree3":[764,385,185,189,88.0,108.3,94.12],"tree0":[953,385,197,186,103.2,113.9,94.12],"tree1":[1154,385,188,177,99.2,102.7,94.12],"tree2":[0,598,192,175,88.8,109.1,94.12],"cart-u":[196,598,97,174,48.0,105.5,31.91],"cart-r":[297,598,195,142,99.0,101.5,31.91],"cart-l":[496,598,195,142,96.0,101.5,31.91],"cart-u-s":[695,598,134,142,32.4,52.6,18.46],"tree0-s":[833,598,154,130,63.5,56.1,54.4],"tree2-s":[991,598,164,129,57.9,56.9,54.4],"cup":[1159,598,134,124,67.0,62.0,66.67],"tree3-s":[1297,598,148,122,57.9,56.9,54.4],"tree1-s":[0,777,150,118,61.1,52.9,54.4],"cart-d-s":[154,777,134,117,32.4,51.6,18.46],"cart-l-s":[292,777,194,91,61.4,28.6,18.46],"cart-r-s":[490,777,165,90,60.4,27.6,18.46],"flag-s":[659,777,129,63,1.2,1.2,9.0]};
  const IVORY = "#eeedc9", clamp = (v, a, b) => Math.min(b, Math.max(a, v)), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const chance = (seed) => () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // the same course each time
  const picture = (src) => { const img = new Image(); img.src = src; return img; };
  const layer = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
  /** A soft closed line through all points. */
  const round = (points) => { const path = new Path2D(), n = points.length, p = (i) => points[(i + n) % n]; path.moveTo(...p(0)); for (let i = 0; i < n; i++) { const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; path.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } path.closePath(); return path; };

  /** The ball: a picture of its surface, laid round it for each frame, so that it rolls with the name on it. */
  function Ball(word) {
    const TW = 256, TH = 128, map = new Float32Array(TW * TH).fill(1), ink = new Float32Array(TW * TH), dents = []; let own = null, size = 0, m = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    for (let i = 0; i < 180; i++) { const y = 1 - (i + .5) / 90, r = Math.sqrt(1 - y * y), a = i * 2.39996; dents.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
    for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const v = (j + .5) / TH * Math.PI, u = (i + .5) / TW * 2 * Math.PI, x = Math.sin(v) * Math.cos(u), y = Math.cos(v), z = Math.sin(v) * Math.sin(u); let near = -1; for (const d of dents) near = Math.max(near, d[0] * x + d[1] * y + d[2] * z); map[j * TW + i] = near > .9965 ? .86 : near > .994 ? .95 : 1; }
    const name = () => { const c = layer(TW, TH), g = c.getContext("2d", { willReadFrequently: true }), w = 92, h = w * 249.5 / 801.7; for (const x of [64, 192]) g.drawImage(word, x - w / 2, 64 - h / 2, w, h); const d = g.getImageData(0, 0, TW, TH).data; for (let i = 0; i < ink.length; i++) ink[i] = d[i * 4 + 3] / 255; };
    if (word.complete && word.naturalWidth) name(); else word.addEventListener("load", name);
    return {
      /** Turned by the way it went. */
      roll(dx, dy, r) { const far = Math.hypot(dx, dy); if (!far) return; const a = far / r, x = -dy / far, y = dx / far, c = Math.cos(a), s = Math.sin(a), t = 1 - c, q = [t * x * x + c, t * x * y, s * y, t * x * y, t * y * y + c, -s * x, -s * y, s * x, c], o = m; m = [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => q[i * 3] * o[j] + q[i * 3 + 1] * o[3 + j] + q[i * 3 + 2] * o[6 + j])); },
      face() { const a = -.2; m = [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1]; },
      draw(g, x, y, r, k, dim) {
        const n = Math.ceil(r * k * 2) + 2; if (n !== size) { size = n; own = layer(n, n); } const c = own.getContext("2d"), img = c.createImageData(n, n), d = img.data, R = r * k, mid = n / 2;
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          const px = (i + .5 - mid) / R, py = (j + .5 - mid) / R, q = px * px + py * py, edge = (1 - Math.sqrt(q)) * R + .5; if (edge <= 0) continue; const pz = Math.sqrt(Math.max(0, 1 - q));
          const ox = m[0] * px + m[3] * py + m[6] * pz, oy = m[1] * px + m[4] * py + m[7] * pz, oz = m[2] * px + m[5] * py + m[8] * pz; // where on the ball that is
          const fu = (1 - (Math.atan2(oz, ox) / (2 * Math.PI) + 1) % 1) * TW + TW / 2 - .5, fv = clamp(Math.acos(clamp(-oy, -1, 1)) / Math.PI * TH - .5, 0, TH - 1.01), u = Math.floor(fu), v = Math.floor(fv), a = fu - u, b = fv - v, row = v * TW, at = row + (u + TW) % TW, by = row + (u + 1 + TW) % TW, w = (ink[at] * (1 - a) + ink[by] * a) * (1 - b) + (ink[at + TW] * (1 - a) + ink[by + TW] * a) * b;
          const light = clamp(.5 + .62 * (-.52 * px - .5 * py + .69 * pz), 0, 1.08) * map[at] * dim, t = (j * n + i) * 4;
          d[t] = (252 * (1 - w) + 24 * w) * light; d[t + 1] = (249 * (1 - w) + 44 * w) * light; d[t + 2] = (236 * (1 - w) + 24 * w) * light; d[t + 3] = 255 * Math.min(1, edge);
        }
        c.putImageData(img, 0, 0); g.drawImage(own, x - n / 2 / k, y - n / 2 / k, n / k, n / k);
      } };
  }

  /** One of the models, with its foot at x, y. "size" is how large one unit is. */
  const place = (g, sheet, name, x, y, size) => { if (!sheet.naturalWidth) return; const [a, b, w, h, ax, ay, k] = MODELS[name], s = size / k; g.drawImage(sheet, a, b, w, h, x - ax * s, y - ay * s, w * s, h * s); };

  /** All of a hole that stays as it is: the picture of the ground, the picture of the trees above it, and what the ball meets where. */
  function Course(hole, index, W, H, k, grass, models) {
    const high = H > W, S = Math.min(W, H), u = clamp(S * .025, 8.5, 15), at = ([a, b]) => high ? [b * W, (.97 - .84 * a) * H] : [a * W, b * H], some = chance(index * 97 + 11);
    const shapes = (all) => (all || []).map((s) => round(s.map(at))), green = round(hole.green.map(at)), sand = shapes(hole.sand), water = shapes(hole.water), trees = hole.trees.map(([a, b, r]) => { const [x, y] = at([a, b]); return { x, y, r: r * S * (high ? .55 : .62) }; });
    const hills = hole.hills.map(([a, b, s, f]) => { const [x, y] = at([a, b]); s *= S; return { x, y, s, h: f * u * s / .607 }; }), tilt = (high ? [hole.tilt[1], -hole.tilt[0]] : hole.tilt).map((v) => v * u);
    const height = (x, y) => { let v = -tilt[0] * x - tilt[1] * y; for (const o of hills) v += o.h * Math.exp(-((x - o.x) ** 2 + (y - o.y) ** 2) / (2 * o.s * o.s)); return v; };
    const fall = (x, y) => { let a = tilt[0], b = tilt[1]; for (const o of hills) { const e = o.h * Math.exp(-((x - o.x) ** 2 + (y - o.y) ** 2) / (2 * o.s * o.s)) / (o.s * o.s); a += (x - o.x) * e; b += (y - o.y) * e; } return [a, b]; };
    // What lies where: 0 high grass, 1 short grass, 2 sand, 3 water.
    const lies = layer(W, H), l = lies.getContext("2d", { willReadFrequently: true }); l.fillStyle = "#400000"; l.fill(green); l.fillStyle = "#800000"; sand.forEach((s) => l.fill(s)); l.fillStyle = "#f00000"; water.forEach((s) => l.fill(s)); const what = l.getImageData(0, 0, lies.width, lies.height).data;
    const lie = (x, y) => { const v = what[(clamp(Math.floor(y), 0, lies.height - 1) * lies.width + clamp(Math.floor(x), 0, lies.width - 1)) * 4]; return v > 200 ? 3 : v > 96 ? 2 : v > 32 ? 1 : 0; };

    const ground = layer(W * k, H * k), g = ground.getContext("2d"); g.scale(k, k);
    const turf = (size, much, how = "overlay") => { if (!grass.naturalWidth) return; g.save(); g.globalCompositeOperation = how; g.globalAlpha = much; const p = g.createPattern(grass, "repeat"); g.scale(size, size); g.fillStyle = p; g.fillRect(0, 0, W / size, H / size); g.restore(); };
    /** A soft edge without a filter, which Safari lacks: the shadow of the shape, drawn from outside of the picture. */
    const soft = (paint, colour, blur, dx = 0, dy = 0) => { g.save(); g.shadowColor = colour; g.shadowBlur = blur * k; g.shadowOffsetX = (dx + 5000) * k; g.shadowOffsetY = dy * k; g.translate(-5000, 0); g.fillStyle = g.strokeStyle = "#000"; paint(); g.restore(); };
    g.fillStyle = "#2c3813"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const x = some() * W, y = some() * H, r = S * (.12 + some() * .25), o = g.createRadialGradient(x, y, 0, x, y, r), c = i % 2 ? "70 80 24" : "14 22 8"; o.addColorStop(0, `rgb(${c} / .3)`); o.addColorStop(1, `rgb(${c} / 0)`); g.fillStyle = o; g.fillRect(x - r, y - r, r * 2, r * 2); }
    turf(.4, .7);
    soft(() => { g.lineWidth = u * 1.6; g.stroke(green); }, "rgb(96 112 40 / .5)", u * 1.6);
    g.save(); g.clip(green); g.fillStyle = "#56662a"; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H / 2); g.rotate(high ? .5 : -1.05); const band = u * 3.4, far = W + H; for (let i = -Math.ceil(far / band); i < far / band; i++) { g.fillStyle = i % 2 ? "rgb(122 136 58 / .24)" : "rgb(38 50 16 / .16)"; g.fillRect(-far, i * band, far * 2, band); } g.restore();
    turf(.2, .42);
    // The hills: light from the upper left, and the lines of equal height, drawn as the waves on the carpet of the clubhouse.
    const q = 4, cw = Math.ceil(W / q) + 1, ch = Math.ceil(H / q) + 1, tops = new Float32Array(cw * ch); let low = Infinity, top = -Infinity; for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const v = tops[j * cw + i] = height(i * q, j * q); if (lie(i * q, j * q)) { low = Math.min(low, v); top = Math.max(top, v); } }
    const shade = layer(cw, ch), sg = shade.getContext("2d"), si = sg.createImageData(cw, ch); for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const [a, b] = fall(i * q, j * q), v = -(a + b) / u, t = (j * cw + i) * 4, up = v > 0; si.data[t] = up ? 255 : 8; si.data[t + 1] = up ? 226 : 14; si.data[t + 2] = up ? 140 : 4; si.data[t + 3] = Math.min(110, Math.abs(v) * (up ? 6 : 10)); } sg.putImageData(si, 0, 0); g.imageSmoothingQuality = "high"; g.drawImage(shade, 0, 0, cw * q, ch * q);
    const step = Math.max(u * u * 7, (top - low) / 13), waves = new Path2D(); for (let lv = low + step / 2; lv < top; lv += step) for (let j = 0; j < ch - 1; j++) for (let i = 0; i < cw - 1; i++) {
      const a = tops[j * cw + i], b = tops[j * cw + i + 1], c = tops[(j + 1) * cw + i + 1], d = tops[(j + 1) * cw + i]; if (a > lv === b > lv && b > lv === c > lv && c > lv === d > lv) continue; const cut = [];
      if (a > lv !== b > lv) cut.push([i + (lv - a) / (b - a), j]); if (b > lv !== c > lv) cut.push([i + 1, j + (lv - b) / (c - b)]); if (d > lv !== c > lv) cut.push([i + (lv - d) / (c - d), j + 1]); if (a > lv !== d > lv) cut.push([i, j + (lv - a) / (d - a)]);
      waves.moveTo(cut[0][0] * q, cut[0][1] * q); waves.lineTo(cut[1][0] * q, cut[1][1] * q); }
    g.strokeStyle = "rgb(238 237 201 / .2)"; g.lineWidth = 1; g.stroke(waves); g.restore();
    for (const s of sand) {
      soft(() => { g.lineWidth = u * .7; g.stroke(s); }, "rgb(150 158 76 / .75)", u * .5); g.save(); g.clip(s); g.fillStyle = "#cdbc8c"; g.fillRect(0, 0, W, H);
      g.strokeStyle = "rgb(120 98 58 / .2)"; g.lineWidth = 1; for (let i = 1; i < 60; i++) { g.beginPath(); for (let x = -10; x <= W + 10; x += 12) g.lineTo(x, i * u * .62 + Math.sin(x / (u * 3.2) + i * .12) * u * .5); g.stroke(); }
      turf(.2, .3); soft(() => { const p = new Path2D(); p.rect(-W, -H, W * 3, H * 3); p.addPath(s); g.fill(p, "evenodd"); }, "rgb(62 44 18 / .85)", u * 1.5, u * .8, u * .8); g.restore(); }
    for (const s of water) {
      soft(() => { g.lineWidth = u * .9; g.stroke(s); }, "rgb(20 28 8 / .8)", u * .6); g.save(); g.clip(s); const o = g.createLinearGradient(0, 0, W * .8, H); o.addColorStop(.1, "#5d7568"); o.addColorStop(.5, "#22392f"); o.addColorStop(.9, "#12231c"); g.fillStyle = o; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 420; i++) { const px = some() * W, py = some() * H, long = u * (.5 + some() * 1.8), lit = 1 - clamp((px / W + py / H) / 1.5, 0, 1); g.strokeStyle = some() < .5 ? `rgb(214 224 190 / ${.05 + lit * .16})` : "rgb(4 14 10 / .16)"; g.lineWidth = .8 + some(); g.beginPath(); g.moveTo(px - long, py); g.quadraticCurveTo(px, py - u * .22, px + long, py + u * .05); g.stroke(); }
      soft(() => { const p = new Path2D(); p.rect(-W, -H, W * 3, H * 3); p.addPath(s); g.fill(p, "evenodd"); }, "rgb(6 14 8 / .8)", u * 1.4, u * .7, u * .7); g.restore(); }
    trees.forEach((t, i) => place(g, models, `tree${(i + index) % 4}-s`, t.x, t.y, t.r));
    const sun = g.createLinearGradient(0, 0, W, H); sun.addColorStop(0, "rgb(255 206 112 / .2)"); sun.addColorStop(.45, "rgb(255 206 112 / 0)"); sun.addColorStop(1, "rgb(5 10 4 / .42)"); g.fillStyle = sun; g.fillRect(0, 0, W, H);
    const above = layer(W * k, H * k), ag = above.getContext("2d"); ag.scale(k, k); [...trees.entries()].sort((a, b) => a[1].y - b[1].y).forEach(([i, t]) => place(ag, models, `tree${(i + index) % 4}`, t.x, t.y, t.r));
    place(g, models, "flag-s", ...at(hole.to), u * .8); place(g, models, "cup", ...at(hole.to), u * 1.5);
    return { W, H, S, u, high, at, trees, lie, fall, ground, above, tee: at(hole.from), cup: at(hole.to), cart: hole.cart?.map(at) };
  }

  const WORDS = { 1: "Bogey", 2: "Double bogey", 0: "Par", "-1": "Birdie", "-2": "Eagle" };
  function game(stage, bar, { button, on, cell, hold }) {
    const canvas = el("canvas", { className: "toy-board", tabIndex: 0 }), word = el("p", { className: "pt-word", ariaLive: "polite" }), card = el("div", { className: "pt-card", hidden: true }), count = el("span", { className: "toy-score" });
    canvas.setAttribute("aria-label", "A golf green from above. Left and right turn the shot, up and down change its strength, Enter plays it."); stage.prepend(canvas); stage.append(word, card);
    const grass = picture("g/grass.webp"), models = picture("g/putt.webp"), ball = Ball(picture("g/word.svg")); let c = null, g, k = 1, n = 0, x = 0, y = 0, vx = 0, vy = 0, last = [0, 0], time = 0, sunk = 0, drowned = 0, aim = null, swing = null, wait = 0, frame = 0, was = 0, over = false, trail = [], angle = 0, force = .5;
    let counts = HOLES.map(() => 0), done = HOLES.map(() => false);
    const tabs = HOLES.map((h, i) => { const b = button(String(i + 1), () => { counts[i] = 0; done[i] = false; tee(i); }); b.setAttribute("aria-label", `Hole ${i + 1}, par ${h.par}`); return b; });
    bar.append(cell("tl-words toy-holes", ...tabs), cell("toy-count", count), cell("tl-end", button("Start again", anew)));
    function anew() { counts = HOLES.map(() => 0); done = HOLES.map(() => false); tee(0); }
    const tell = () => { count.textContent = `Par ${HOLES[n].par}, ${counts[n]} ${counts[n] === 1 ? "stroke" : "strokes"}`; tabs.forEach((b, i) => on(b, i === n)); }, say = (what) => { word.textContent = what; word.classList.toggle("on", !!what); };
    const build = () => { c = Course(HOLES[n], n, stage.clientWidth, stage.clientHeight, k, grass, models); g = canvas.getContext("2d"); };
    function tee(i) {
      clearTimeout(wait); n = i; build(); [x, y] = c.tee; last = [x, y]; vx = vy = sunk = drowned = 0; aim = swing = null; trail = []; ball.face(); angle = Math.atan2(c.cup[1] - y, c.cup[0] - x); card.hidden = true; say("");
      tell(); wake();
    }
    const cart = () => { if (!c.cart) return null; const [a, b] = c.cart, t = calm.matches ? 0 : .5 - .5 * Math.cos(time * .55), way = Math.sin(time * .55) < 0 ? -1 : 1, [w, h] = [c.u * 6, c.u * 3]; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, a: Math.atan2(b[1] - a[1], b[0] - a[0]), look: c.high ? (way < 0 ? "l" : "r") : way < 0 ? "u" : "d", w, h }; };
    const still = () => c && !vx && !vy && !sunk && !drowned && !swing && card.hidden, fast = () => Math.sqrt(2 * 17 * c.u * Math.max(c.W, c.H) * 1.12);
    /** A small step of the ball. Also shows beforehand where it would go. */
    function move(s, d, real) {
      const v = Math.hypot(s.vx, s.vy), lie = c.lie(s.x, s.y), [a, b] = c.fall(s.x, s.y), drag = [44, 17, 74, 17][lie] * c.u, r = c.u;
      if (lie === 3 && real) return "water";
      if (v <= drag * d && Math.hypot(a, b) < drag) { s.vx = s.vy = 0; return "rests"; }
      s.vx += (a - s.vx / (v || 1) * drag) * d; s.vy += (b - s.vy / (v || 1) * drag) * d; s.x += s.vx * d; s.y += s.vy * d;
      if (s.x < r) { s.x = r; s.vx = Math.abs(s.vx) * .4; } if (s.x > c.W - r) { s.x = c.W - r; s.vx = -Math.abs(s.vx) * .4; } if (s.y < r) { s.y = r; s.vy = Math.abs(s.vy) * .4; } if (s.y > c.H - r) { s.y = c.H - r; s.vy = -Math.abs(s.vy) * .4; }
      const push = (nx, ny, own = 0) => { const into = s.vx * nx + s.vy * ny - own; if (into < 0) { s.vx -= 1.55 * into * nx; s.vy -= 1.55 * into * ny; } };
      for (const t of c.trees) { const dx = s.x - t.x, dy = s.y - t.y, far = Math.hypot(dx, dy) || 1, gap = t.r * .72 + r; if (far < gap) { s.x = t.x + dx / far * gap; s.y = t.y + dy / far * gap; push(dx / far, dy / far); } }
      const o = real && cart(); if (o) { const co = Math.cos(o.a), si = Math.sin(o.a), dx = s.x - o.x, dy = s.y - o.y, lx = dx * co + dy * si, ly = dy * co - dx * si, px = clamp(lx, -o.w / 2, o.w / 2), py = clamp(ly, -o.h / 2, o.h / 2); let nx = lx - px, ny = ly - py, far = Math.hypot(nx, ny); if (far < r) { if (!far) { ny = ly < 0 ? -1 : 1; nx = 0; far = 1; s.x = o.x + px * co - ny * (o.h / 2 + r) * si; s.y = o.y + px * si + ny * (o.h / 2 + r) * co; } else { s.x += (nx * co - ny * si) / far * (r - far); s.y += (nx * si + ny * co) / far * (r - far); } push((nx * co - ny * si) / far, (nx * si + ny * co) / far); } }
      const hx = c.cup[0] - s.x, hy = c.cup[1] - s.y, gap = Math.hypot(hx, hy); if (gap < r * 1.4) { if (Math.hypot(s.vx, s.vy) < c.u * 36) return "in"; if (real) { s.vx += hx * d * 60; s.vy += hy * d * 60; } }
      return "";
    }
    function hit(a, f) { if (f < .05) return; last = [x, y]; trail = [[x, y]]; swing = { a, f, t: 0, hit: false }; if (calm.matches) { swing = null; launch(a, f); } wake(); }
    function launch(a, f) { const v = f * fast(); vx = Math.cos(a) * v; vy = Math.sin(a) * v; counts[n]++; tell(); }
    function into() {
      vx = vy = 0; sunk = .001; done[n] = true; const s = counts[n]; say(s === 1 ? "Hole in one" : WORDS[s - HOLES[n].par] || `${s} strokes`);
      wait = setTimeout(() => { const next = done.indexOf(false, n + 1); if (n + 1 < HOLES.length) tee(next < 0 ? n + 1 : next); else if (done.every(Boolean)) finish(); else tee(done.indexOf(false)); }, 1900);
    }
    function finish() {
      say(""); const sum = (all) => all.reduce((a, b) => a + b), pars = HOLES.map((h) => h.par), diff = sum(counts) - sum(pars);
      const row = (name, all) => `<tr><th scope="row">${name}</th>${all.map((v) => `<td>${v}</td>`).join("")}<td>${sum(all)}</td></tr>`;
      card.innerHTML = `<i class="pt-logo" role="img" aria-label="Ardent Club"></i><table><thead><tr><th scope="col">Hole</th>${HOLES.map((_, i) => `<th scope="col">${i + 1}</th>`).join("")}<th scope="col">Total</th></tr></thead><tbody>${row("Par", pars)}${row("You", counts)}</tbody></table><p>${diff ? `${Math.abs(diff)} ${diff < 0 ? "under" : "over"} par` : "Level par"}</p>`;
      card.append(el("button", { type: "button", textContent: "Play again", onclick: anew })); card.hidden = false; if (!calm.matches) card.animate([{ opacity: 0, translate: "0 24px" }, { opacity: 1, translate: "0 0" }], { duration: 700, easing: "cubic-bezier(.2, .7, .2, 1)" });
    }
    function step(dt) {
      time += dt; if (swing) { swing.t += dt; if (!swing.hit && swing.t > .11) { swing.hit = true; launch(swing.a, swing.f); } if (swing.t > .6) swing = null; }
      if (sunk) sunk = Math.min(1, sunk + dt * 3.4);
      else if (drowned) { drowned += dt; if (drowned > 1.1) { [x, y] = last; drowned = 0; trail = []; say(""); ball.face(); } }
      else if (vx || vy || cart()) {
        const s = { x, y, vx, vy }, parts = 8, resting = !vx && !vy; for (let i = 0; i < parts; i++) { const px = s.x, py = s.y, end = move(s, dt / parts, true); ball.roll(s.x - px, s.y - py, c.u); if (end === "in") { x = s.x; y = s.y; into(); return; } if (end === "water") { x = s.x; y = s.y; vx = vy = 0; drowned = .001; counts[n]++; tell(); say("In the lake"); return; } if (end === "rests") break; }
        ({ x, y, vx, vy } = s); if (!resting) { const [a, b] = trail.at(-1) || [0, 0]; if (Math.hypot(x - a, y - b) > 5) trail.push([x, y]); }
      }
    }
    /** The putter: it goes back as far as one pulls, and comes through the ball. */
    function club(a, back, clear) {
      const u = c.u, off = u * 1.05 + back; g.save(); g.globalAlpha = clear * .34; g.fillStyle = "#080d03"; g.translate(x + u * .7, y + u * .5); g.rotate(a); g.beginPath(); g.roundRect(-off - u * 1.2, -u * 1.7, u * 1.1, u * 3.4, u * .3); g.fill(); g.restore();
      g.save(); g.globalAlpha = clear; g.translate(x, y); g.rotate(a); place(g, models, "club", -off, 0, u); g.restore();
    }
    function draw() {
      const { W, H, u, cup: [hx, hy] } = c; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.ground, 0, 0); g.setTransform(k, 0, 0, k, 0, 0); g.lineJoin = "round";
      if (trail.length > 1) { g.strokeStyle = "rgb(238 237 201 / .13)"; g.lineWidth = u * .9; g.lineCap = "round"; g.beginPath(); for (const p of trail) g.lineTo(...p); g.lineTo(x, y); g.stroke(); }
      const R = u * 1.5;
      if (aim && still()) { const f = aim[1] * fast(), s = { x, y, vx: Math.cos(aim[0]) * f, vy: Math.sin(aim[0]) * f }; let gone = 0, next = u * 2.6, all = 0; const most = c.S * .5; g.fillStyle = IVORY; for (let i = 0; i < 900 && gone < most; i++) { const px = s.x, py = s.y; if (move(s, 1 / 240)) break; gone += Math.hypot(s.x - px, s.y - py); if (gone > next) { g.globalAlpha = .95 * (1 - gone / most) + .05; g.beginPath(); g.arc(s.x, s.y, u * .17, 0, 7); g.fill(); next += u * 1.5; all++; } } g.globalAlpha = 1; }
      const away = sunk ? 1 - (1 - sunk) ** 2 : 0, bx = x + (hx - x) * away, by = y + (hy + u * .55 - y) * away, r = u * (1 - .3 * away);
      if (drowned) { const t = drowned / 1.1; g.lineWidth = 1.4; for (const d of [0, .22, .44]) { const q = clamp((t - d) / .6, 0, 1); if (q > 0 && q < 1) { g.strokeStyle = `rgb(238 237 201 / ${.6 * (1 - q)})`; g.beginPath(); g.ellipse(x, y, u * (1 + q * 4), u * (1 + q * 4) * .8, 0, 0, 7); g.stroke(); } } }
      else { if (!sunk) { g.fillStyle = "rgb(8 13 3 / .5)"; g.beginPath(); g.ellipse(bx + u * .75, by + u * .5, u * 1.15, u * .8, .55, 0, 7); g.fill(); } if (sunk < 1) { ball.draw(g, bx, by, r, k, 1 - away * .58); } else { g.save(); g.beginPath(); g.ellipse(hx, hy, R, R * .91, 0, 0, 7); g.clip(); g.globalAlpha = 1; ball.draw(g, hx, hy + u * .55, r, k, .42); g.restore(); } }
      const o = cart(); if (o) { place(g, models, `cart-${o.look}-s`, o.x, o.y, u * 1.1); place(g, models, `cart-${o.look}`, o.x, o.y, u * 1.1); }
      if (aim && still()) club(aim[0], aim[1] * u * 7, 1); else if (swing) { const t = swing.t, from = swing.f * u * 7; if (t < .11) club(swing.a, from * (1 - (t / .11) ** 2), 1); else { const q = clamp((t - .11) / .4, 0, 1), [ox, oy] = [x, y]; [x, y] = last; club(swing.a, -u * 1.2 * swing.f * Math.sin(q * 1.6), 1 - q); x = ox; y = oy; } }
      g.drawImage(c.above, 0, 0, W, H); place(g, models, `flag${String(calm.matches ? 2 : Math.floor(time * 11) % 16).padStart(2, "0")}`, hx, hy, u * .8);
    }
    const run = (now) => { frame = 0; if (over) return; const dt = Math.min(.033, (now - (was || now - 16)) / 1000); was = now; step(dt); if (over || !c) return; draw(); if (!calm.matches || vx || vy || sunk && sunk < 1 || drowned || aim || swing) wake(); else was = 0; };
    function wake() { if (!frame && !over) frame = requestAnimationFrame(run); }
    stage.ball = () => [x, y];
    hold(canvas, (e) => { canvas.focus({ preventScroll: true, focusVisible: false }); if (!still()) return; const sx = e.clientX, sy = e.clientY, most = Math.min(c.W, c.H) * .45; let now = null; return {
      move: (m) => { const dx = sx - m.clientX, dy = sy - m.clientY; now = aim = [Math.atan2(dy, dx), Math.min(1, Math.hypot(dx, dy) / most)]; wake(); },
      end: (m) => { aim = null; if (now && m.type !== "pointercancel" && still()) hit(...now); wake(); } }; });
    canvas.addEventListener("keydown", (e) => { const s = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, .05], ArrowDown: [0, -.05] }[e.key]; if (!s && e.key !== "Enter" || !still()) return; e.preventDefault(); e.stopPropagation(); if (s) { angle += s[0]; force = clamp(force + s[1], .05, 1); aim = [angle, force]; } else { aim = null; hit(angle, force); } wake(); });
    canvas.addEventListener("blur", () => { aim = null; wake(); });
    const fit = () => { const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H || c && W === c.W && H === c.H) return; k = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); const old = c, share = old && [x / old.W, y / old.H]; if (old && old.high === H > W) { build(); x = share[0] * W; y = share[1] * H; last = [x, y]; vx = vy = 0; trail = []; wake(); } else tee(n); };
    for (const img of [grass, models]) img.addEventListener("load", () => { if (c && !over) { build(); wake(); } }); const seen = new ResizeObserver(fit); seen.observe(stage); fit();
    return () => { over = true; clearTimeout(wait); cancelAnimationFrame(frame); seen.disconnect(); };
  }
  return Object.assign(game, { HOLES });
})();
