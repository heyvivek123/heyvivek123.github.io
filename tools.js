"use strict";
/* The tools on the page about the designer: pressed, each opens a small one of its kind that really works. Below: what they share, then one part for each.
   What somebody makes stays in their browser. It is there as long as the page is open. */
const Tools = (() => {
  const NS = "http://www.w3.org/2000/svg", SOFT = "cubic-bezier(.3, 0, .1, 1)";
  const PAINTS = [["#f5f1ea", "Paper"], ["#ecebc8", "Ivory"], ["#a5ee7f", "Green"], ["#5f9aa3", "Blue"], ["#cf3b30", "Red"], ["#3b431f", "Moss"]];
  const svg = (tag, props = {}, ...kids) => { const n = document.createElementNS(NS, tag); for (const k in props) n.setAttribute(k, props[k]); n.append(...kids); return n; };
  const set = (n, props) => { for (const k in props) n.setAttribute(k, props[k]); return n; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), round = (v) => Math.round(v * 10) / 10;
  const ICON = {
    move: "M6 4l12 7-5 1.6L10.4 18z", box: "M5 5h14v14H5z", oval: "M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z", text: "M6 7V5.5h12V7M12 5.5v13M9.5 18.5h5", off: "M7 7l10 10M17 7L7 17",
    play: "M8 5.5l10 6.5-10 6.5z", stop: "M8.5 6v12M15.5 6v12", undo: "M9 6L5 10l4 4M5 10h9a5 5 0 0 1 0 10h-3",
    pic: "M4 5.5h16v13H4zM4 15.5l4.5-4 4 3.5 3-2.5 4.5 3.5M15.5 9v.01", full: "M5 4h14v16H5zM8 16.5h6", split: "M5 4h14v16H5zM5 14h14", inset: "M5 4h14v16H5zM8 10h8v7H8zM8 7h5", round: "M5 4h14v16H5zM12 7a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM9 17h6",
  };
  const icon = (name) => svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, svg("path", { d: ICON[name] }));
  const button = (label, act, sign) => { const b = el("button", { type: "button", className: sign ? "tl-sign" : "tl-word", onclick: () => act(b) }); if (sign) { b.append(icon(sign)); b.setAttribute("aria-label", label); b.title = label; } else b.textContent = label; return b; };
  const on = (b, is) => b.setAttribute("aria-pressed", is);
  const split = () => el("i", { className: "tl-split" }); // what follows stands in a new row
  const cell = (kind, ...kids) => el("div", { className: "tl-cell " + kind }, ...kids);
  const paints = (pick, list = PAINTS) => { const all = list.map(([c, name]) => { const b = el("button", { type: "button", onclick: () => pick(c) }); b.setAttribute("aria-label", name); b.style.setProperty("--c", c); return b; }); const node = cell("tl-paints", ...all); node.show = (c) => all.forEach((b, i) => on(b, list[i][0] === c)); return node; };
  const slider = (label, min, max, value, act) => { const input = el("input", { type: "range", min, max, value }), line = el("label", { className: "tl-cell tl-slide" }, el("span", { textContent: label }), input); const fill = () => input.style.setProperty("--at", (input.value - min) / (max - min) * 100 + "%"); input.oninput = () => { fill(); act(+input.value); }; line.put = (v) => { input.value = v; fill(); }; fill(); return line; };
  /** A press on something and what follows it. "begin" gives what to do on each move, and at the end. */
  const hold = (node, begin) => node.addEventListener("pointerdown", (e) => {
    if (e.button || node.held) return;
    const act = begin(e); if (!act) return;
    e.preventDefault(); node.held = true; node.setPointerCapture(e.pointerId);
    const move = (m) => { if (m.pointerId === e.pointerId) act.move?.(m); }, end = (m) => { if (m.pointerId !== e.pointerId) return; node.held = false; node.removeEventListener("pointermove", move); node.removeEventListener("pointerup", end); node.removeEventListener("pointercancel", end); act.end?.(m); };
    node.addEventListener("pointermove", move); node.addEventListener("pointerup", end); node.addEventListener("pointercancel", end);
  });
  const save = async (blob, name) => {
    const file = new File([blob], name, { type: blob.type });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = el("a", { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  };
  const picture = (src) => new Promise((done, not) => { const img = new Image(); img.onload = () => done(img); img.onerror = not; img.src = src; });
  /** Some pictures to choose from, and one of their own. It is not sent anywhere. */
  const pictures = (stage, list, pick) => {
    const all = list.map(([small, large, name]) => { const b = el("button", { type: "button", onclick: () => take(b, large) }, el("img", { src: small, alt: "" })); b.setAttribute("aria-label", name); return b; });
    const input = el("input", { type: "file", accept: "image/*", onchange: () => { const f = input.files[0]; if (f) take(own, URL.createObjectURL(f)); input.value = ""; } }), own = el("label", { className: "tl-own" }, input, el("span", { textContent: "Yours" }));
    let last = 0;
    const folders = wall(stage, (p) => take(more, p.f + ".webp", p.t)), more = button("Wall", folders); more.classList.add("tl-more");
    const take = async (b, src, clear) => { const mine = ++last; try { const img = await picture(src); if (mine !== last) return; img.clear = clear; all.concat(own, more).forEach((x) => x.classList.toggle("on", x === b)); pick(img); } catch { /* not a picture that this browser can show */ } };
    const node = cell("tl-pictures", ...all, more, own); node.first = (i = 0) => all[i].click(); node.any = () => all[Math.floor(Math.random() * all.length)].click(); return node;
  };
  /** The folders of the Wall, over the stage of a tool: one takes a piece out of them. */
  const wall = (stage, pick) => {
    const names = { rybbon: "Rybbon", amplify: "Amplify", inkmation: "Inkmation", ardent: "Ardent Club", rove: "Rove" }, tabs = {}, list = el("div", { className: "tl-pieces" }), node = el("div", { className: "tl-wall", hidden: true });
    const small = (p) => `p/${p.f.replace("/", "-")}.webp`, open = (n) => { for (const k in tabs) on(tabs[k], k === n); list.scrollTop = 0; list.replaceChildren(...PIECES.filter((p) => p.s === n).map((p) => { const b = el("button", { type: "button", title: p.n, onclick: () => { shut(); pick(p, small(p)); } }, el("img", { src: small(p), alt: p.n, loading: "lazy", draggable: false })); return b; })); };
    for (const n in names) tabs[n] = button(names[n], () => open(n)); const shut = () => { node.hidden = true; };
    node.append(el("div", { className: "tl-tabs" }, ...Object.values(tabs), button("Close the folders", shut, "off")), list); stage.append(node); node.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); shut(); } });
    return () => { if (!node.hidden) { shut(); return; } if (!list.children.length) open("inkmation"); node.hidden = false; };
  };
  const sheet = (label) => { const stage = el("div", { className: "tl-stage" }), bar = el("div", { className: "tl-bar" }), tip = el("p", { className: "tl-tip" }); tip.textContent = label; if (label) stage.append(tip); return { stage, bar, told: () => tip.classList.add("gone") }; };
  /** A drawing board as large as its place. Its measures stay when the window changes. */
  const board = (stage, W, H) => { const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, tabindex: 0 }); stage.prepend(s); s.at = (e) => { const m = s.getScreenCTM(); return { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d }; }; return s; };

  /* Figma: shapes and words on a canvas, which find each other's edges and middles. */
  function figma({ W, H }) {
    const { stage, bar, told } = sheet("Drag a shape. It lines up with the others."), s = board(stage, W, H), art = svg("g"), marks = svg("g", { class: "tl-marks" }); s.append(art, marks);
    const ruler = document.createElement("canvas").getContext("2d"), wide = (it) => { ruler.font = `${it.h}px NB`; return Math.max(8, ruler.measureText(it.s || " ").width); };
    const u = Math.min(W / 8, H / 5), items = [
      { t: "box", x: W / 2 - u * 2.4, y: H / 2 - u * 1.3, w: u * 2, h: u * 2, c: "#5f9aa3", r: 0 },
      { t: "oval", x: W / 2 + u * .1, y: H / 2 - u * 1.05, w: u * 1.5, h: u * 1.5, c: "#ecebc8", r: 0 },
      { t: "text", x: W / 2 - u * 2.4, y: H / 2 + u * .95, w: 0, h: u * .62, c: "#f5f1ea", s: "Hello", r: 0 }];
    let tool = "move", chosen = null, paint = "#a5ee7f";
    const signs = { move: "Move", box: "Rectangle", oval: "Circle", text: "Text" }, picks = Object.fromEntries(Object.entries(signs).map(([t, label]) => [t, button(label, () => use(t), t)]));
    const use = (t) => { tool = t; for (const k in picks) on(picks[k], k === t); s.style.cursor = t === "move" ? "" : "crosshair"; };
    const colours = paints((c) => { paint = c; if (chosen && chosen.t !== "pic") chosen.c = c; draw(); }), corner = slider("Corners", 0, 50, 0, (v) => { if (chosen) { chosen.r = v; draw(); } });
    const words = el("input", { type: "text", maxLength: 40, oninput: () => { if (chosen?.t === "text") { chosen.s = words.value; draw(); } } }); words.setAttribute("aria-label", "Text"); const written = cell("tl-write", words);
    const off = button("Delete", () => { if (!chosen) return; items.splice(items.indexOf(chosen), 1); chosen = null; draw(); }, "off");
    const folders = wall(stage, async (p) => { try { const img = await picture(p.f + ".webp"), k = u * 2.2 / Math.max(img.naturalWidth, img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k; chosen = { t: "pic", img, x: W * .7 - w / 2, y: H / 2 - h / 2, w, h, c: "", r: 0 }; items.push(chosen); use("move"); told(); draw(); } catch { /* it did not come */ } }), more = button("Picture from the Wall", folders, "pic");
    bar.append(cell("tl-signs", ...Object.values(picks), more, off), colours, corner, written, cell("tl-end", button("Save", store)));
    const shape = (it) => { if (it.t === "text") it.w = wide(it); const n = it.t === "oval" ? svg("ellipse", { cx: it.x + it.w / 2, cy: it.y + it.h / 2, rx: it.w / 2, ry: it.h / 2 }) : it.t === "box" ? svg("rect", { x: it.x, y: it.y, width: it.w, height: it.h, rx: Math.min(it.w, it.h) * it.r / 100 }) : it.t === "pic" ? svg("image", { href: it.img.src, x: it.x, y: it.y, width: it.w, height: it.h, preserveAspectRatio: "none" }) : svg("text", { x: it.x, y: it.y + it.h * .84, "font-size": it.h }, it.s); return set(n, { fill: it.c }); };
    function draw(guides = []) {
      art.replaceChildren(...items.map(shape)); marks.replaceChildren(...guides.map((g) => svg("line", { ...g, class: "tl-guide" })));
      off.disabled = !chosen; colours.show(chosen ? chosen.c : paint); corner.hidden = chosen?.t === "text"; corner.classList.toggle("dim", chosen?.t !== "box"); corner.firstElementChild.nextElementSibling.disabled = chosen?.t !== "box"; written.hidden = chosen?.t !== "text";
      if (!chosen) return;
      const { x, y, w, h } = chosen; corner.put(chosen.r || 0); if (chosen.t === "text" && words.value !== chosen.s) words.value = chosen.s;
      const size = `${Math.round(w)} × ${Math.round(h)}`, long = size.length * 6.4 + 12;
      marks.append(svg("rect", { x, y, width: w, height: h, class: "tl-box" }), ...[[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => svg("rect", { x: a - 4, y: b - 4, width: 8, height: 8, class: "tl-knob" })), svg("rect", { x: x + w / 2 - long / 2, y: y + h + 9, width: long, height: 19, class: "tl-size" }), svg("text", { x: x + w / 2, y: y + h + 22.5, class: "tl-count" }, size));
    }
    const inside = (it, p, m = 0) => p.x > it.x - m && p.x < it.x + it.w + m && p.y > it.y - m && p.y < it.y + it.h + m;
    /** The nearest line of another shape, or of the canvas, for one of the three lines of this one. */
    const near = (it, axis) => { const size = axis === "x" ? "w" : "h", own = [0, it[size] / 2, it[size]]; let best = null; const lines = items.filter((o) => o !== it).flatMap((o) => [0, .5, 1].map((k) => [o[axis] + o[size] * k, o])).concat([[(axis === "x" ? W : H) / 2, null]]); for (const [at, o] of lines) for (const k of own) { const d = at - it[axis] - k; if (Math.abs(d) < 6 && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, at, o }; } return best; };
    hold(s, (e) => {
      const p = s.at(e), reach = e.pointerType === "touch" ? 20 : 9; s.focus({ preventScroll: true }); told();
      if (tool !== "move") {
        const it = { t: tool, x: p.x, y: p.y, w: 0, h: 0, c: paint, r: 0 }; if (tool === "text") Object.assign(it, { s: "Text", h: u * .5, y: p.y - u * .25 }); items.push(it); chosen = it; const kind = tool; draw();
        return { move: (m) => { if (kind === "text") return; const q = s.at(m), same = m.shiftKey; let w = q.x - p.x, h = q.y - p.y; if (same) { const k = Math.max(Math.abs(w), Math.abs(h)); w = k * Math.sign(w || 1); h = k * Math.sign(h || 1); } Object.assign(it, { x: Math.min(p.x, p.x + w), y: Math.min(p.y, p.y + h), w: Math.abs(w), h: Math.abs(h) }); draw(); }, end: () => { if (kind !== "text" && it.w < 5 && it.h < 5) Object.assign(it, { x: p.x - u / 2, y: p.y - u / 2, w: u, h: u }); use("move"); draw(); if (kind === "text") { words.focus({ preventScroll: true }); words.select(); } } };
      }
      if (chosen) {
        const { x, y, w, h } = chosen, k = [[x, y, 1, 1], [x + w, y, 0, 1], [x, y + h, 1, 0], [x + w, y + h, 0, 0]].find(([a, b]) => Math.hypot(a - p.x, b - p.y) < reach);
        if (k && !(inside(chosen, p, -Math.min(w, h) / 3))) { const it = chosen, fx = k[2] ? x + w : x, fy = k[3] ? y + h : y, ratio = w / h; return { move: (m) => { const q = s.at(m); let nw = Math.max(8, Math.abs(q.x - fx)), nh = Math.max(8, Math.abs(q.y - fy)); if (it.t === "text" || it.t === "pic" || m.shiftKey) { nh = Math.max(nh, nw / ratio); nw = nh * ratio; } Object.assign(it, { w: nw, h: nh, x: k[2] ? fx - nw : fx, y: k[3] ? fy - nh : fy }); draw(); } }; }
      }
      chosen = [...items].reverse().find((it) => inside(it, p)) || null; draw(); if (!chosen) return;
      const it = chosen, dx = p.x - it.x, dy = p.y - it.y;
      return { move: (m) => { const q = s.at(m), guides = []; it.x = clamp(q.x - dx, 12 - it.w, W - 12); it.y = clamp(q.y - dy, 12 - it.h, H - 12); const a = near(it, "x"), b = near(it, "y"); if (a) it.x += a.d; if (b) it.y += b.d; if (a) guides.push({ x1: a.at, x2: a.at, y1: a.o ? Math.min(it.y, a.o.y) : 0, y2: a.o ? Math.max(it.y + it.h, a.o.y + a.o.h) : H }); if (b) guides.push({ y1: b.at, y2: b.at, x1: b.o ? Math.min(it.x, b.o.x) : 0, x2: b.o ? Math.max(it.x + it.w, b.o.x + b.o.w) : W }); draw(guides); }, end: () => draw() };
    });
    s.addEventListener("keydown", (e) => { const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!chosen) return; if (step) { e.preventDefault(); chosen.x += step[0] * (e.shiftKey ? 10 : 1); chosen.y += step[1] * (e.shiftKey ? 10 : 1); draw(); } else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); off.click(); } });
    function store() {
      const c = el("canvas", { width: W * 2, height: H * 2 }), g = c.getContext("2d"); g.scale(2, 2); g.fillStyle = "#161514"; g.fillRect(0, 0, W, H);
      for (const it of items) { g.fillStyle = it.c; g.beginPath(); if (it.t === "pic") g.drawImage(it.img, it.x, it.y, it.w, it.h); else if (it.t === "text") { g.font = `${it.h}px NB`; g.fillText(it.s, it.x, it.y + it.h * .84); } else if (it.t === "oval") { g.ellipse(it.x + it.w / 2, it.y + it.h / 2, it.w / 2, it.h / 2, 0, 0, 7); g.fill(); } else { const r = Math.min(it.w, it.h) * it.r / 100, { x, y, w, h } = it; g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); } }
      c.toBlob((b) => save(b, "canvas.png"));
    }
    use("move"); chosen = items[1]; draw(); document.fonts.load("20px NB").then(() => draw());
    return { stage, bar };
  }

  /* After Effects: one thing, three seconds, and what it does at which moment. */
  function after({ W, H }) {
    const { stage, bar, told } = sheet("Move it at any moment to set a key."), s = board(stage, W, H), LONG = 3, R = Math.min(W, H) * .15;
    const keys = { place: [[0, W * .14, H * .3], [.75, W * .36, H * .78], [1.35, W * .54, H * .34], [2, W * .7, H * .78], [2.6, W * .84, H * .5]], turn: [[0, 0], [2.6, 540]], size: [[0, .7], [1.35, 1.15], [2.6, .8]] }; // the moment, then what it is
    let at = 0, playing = false, last = 0, eased = true, picked = null;
    const dots = svg("path", { class: "tl-dots" }), thing = svg("image", { href: "g/ball-small.webp", width: R * 2, height: R * 2, x: -R, y: -R }), body = svg("g", {}, thing), box = svg("g", { class: "tl-marks" }, svg("rect", { class: "tl-box" }), svg("line", { class: "tl-box" }), svg("circle", { r: 5, class: "tl-knob" }), svg("rect", { width: 9, height: 9, class: "tl-knob" })); s.append(dots, body, box);
    const ease = (k) => (eased ? k * k * (3 - 2 * k) : k);
    const value = (row, t) => {
      const all = keys[row]; if (t <= all[0][0]) return all[0].slice(1); if (t >= all.at(-1)[0]) return all.at(-1).slice(1);
      const i = all.findIndex((k) => k[0] > t) - 1, a = all[i], b = all[i + 1], k = ease((t - a[0]) / (b[0] - a[0]));
      if (row !== "place" || !eased) return a.slice(1).map((v, n) => v + (b[n + 1] - v) * k);
      const p = all[i - 1] || a, q = all[i + 2] || b; return [1, 2].map((n) => { const m1 = (b[n] - p[n]) * .28, m2 = (q[n] - a[n]) * .28, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * a[n] + (k3 - 2 * k2 + k) * m1 + (3 * k2 - 2 * k3) * b[n] + (k3 - k2) * m2; }); // a bent way through its places
    };
    const put = (row, v) => { const own = keys[row], near = own.find((k) => Math.abs(k[0] - at) < .045); if (near) near.splice(1, 2, ...v); else { own.push([at, ...v]); own.sort((a, b) => a[0] - b[0]); } picked = null; lines(); };
    const tracks = {}, head = el("i", { className: "tl-head" }), area = el("div", { className: "tl-area" }, head), names = { place: "Position", turn: "Rotation", size: "Scale" };
    const ruler = el("div", { className: "tl-ruler" }, ...[0, 1, 2, 3].map((n) => el("span", { textContent: n + "s", style: `left:${n / LONG * 100}%` }))); area.append(ruler, ...Object.keys(names).map((r) => (tracks[r] = el("div", { className: "tl-track" }))));
    const play = button("Play", () => (playing ? stop() : start()), "play"), clock = el("span", { className: "tl-clock" }), less = button("Delete", () => { if (picked && keys[picked[0]].length > 1) { keys[picked[0]].splice(keys[picked[0]].indexOf(picked[1]), 1); picked = null; lines(); show(); } }), easy = button("Easy ease", () => { eased = !eased; on(easy, eased); lines(); show(); }); on(easy, true); less.setAttribute("aria-label", "Delete the key"); play.classList.add("tl-play");
    const time = el("div", { className: "tl-time" }, el("div", { className: "tl-names" }, el("span"), ...Object.values(names).map((n) => el("span", { textContent: n }))), area);
    const folders = wall(stage, async (p, small) => { try { const img = await picture(small), k = R * 2 / Math.max(img.naturalWidth, img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k; set(thing, { href: small, width: w, height: h, x: -w / 2, y: -h / 2 }); start(); } catch { /* it did not come */ } });
    bar.append(cell("tl-signs", play), cell("tl-clocks", clock), cell("tl-words", easy, less, button("Wall", () => { stop(); folders(); }))); const low = el("div", {}, bar, time);
    function lines() { for (const r in tracks) tracks[r].replaceChildren(...keys[r].map((k) => { const b = el("button", { type: "button", className: "tl-key", style: `left:${k[0] / LONG * 100}%` }); b.setAttribute("aria-label", `${names[r]} at ${round(k[0])} seconds`); b.key = [r, k]; if (picked?.[1] === k) b.classList.add("on"); b.onfocus = () => { if (b.matches(":focus-visible")) { picked = [r, k]; less.disabled = false; tracks[r].querySelectorAll(".on").forEach((x) => x.classList.remove("on")); b.classList.add("on"); } }; return b; })); less.disabled = !picked; let d = ""; for (let t = 0; t <= LONG + .001; t += .05) { const [x, y] = value("place", t); d += `M${round(x)} ${round(y)}h.01`; } dots.setAttribute("d", d); }
    function show() {
      const [x, y] = value("place", at), [turn] = value("turn", at), [size] = value("size", at), r = R * size + 6; body.setAttribute("transform", `translate(${x} ${y}) rotate(${turn}) scale(${size})`);
      box.style.display = playing ? "none" : ""; set(box, { transform: `translate(${x} ${y}) rotate(${turn})` }); const [b, l, c, k] = box.children; set(b, { x: -r, y: -r, width: r * 2, height: r * 2 }); set(l, { x1: 0, x2: 0, y1: -r, y2: -r - 20 }); set(c, { cy: -r - 24 }); set(k, { x: r - 4.5, y: r - 4.5 });
      head.style.left = at / LONG * 100 + "%"; clock.textContent = at.toFixed(2) + "s";
    }
    const tick = (now) => { if (!playing) return; if (!s.isConnected) { stop(); return; } at += Math.min(.05, (now - (last || now)) / 1000); last = now; if (at >= LONG) at = 0; show(); requestAnimationFrame(tick); };
    function start() { if (playing) return; playing = true; last = 0; play.replaceChildren(icon("stop")); play.setAttribute("aria-label", "Pause"); play.title = "Pause"; requestAnimationFrame(tick); }
    function stop() { playing = false; play.replaceChildren(icon("play")); play.setAttribute("aria-label", "Play"); play.title = "Play"; show(); }
    hold(s, (e) => {
      if (playing) stop(); const p = s.at(e), [x, y] = value("place", at), [turn] = value("turn", at), [size] = value("size", at), r = R * size + 6, a = turn * Math.PI / 180, reach = e.pointerType === "touch" ? 24 : 12; told();
      const to = (px, py) => [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)], by = ([a1, b1]) => Math.hypot(a1 - p.x, b1 - p.y) < reach;
      if (by(to(0, -r - 24))) { let was = Math.atan2(p.y - y, p.x - x), sum = turn; return { move: (m) => { const q = s.at(m), now = Math.atan2(q.y - y, q.x - x); let d = now - was; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; was = now; sum += d * 180 / Math.PI; put("turn", [sum]); show(); } }; }
      if (by(to(r, r))) { const far = Math.hypot(p.x - x, p.y - y); return { move: (m) => { const q = s.at(m); put("size", [clamp(size * Math.hypot(q.x - x, q.y - y) / far, .2, 3)]); show(); } }; }
      if (Math.hypot(p.x - x, p.y - y) > Math.max(r, 24)) return;
      return { move: (m) => { const q = s.at(m); put("place", [clamp(x + q.x - p.x, 0, W), clamp(y + q.y - p.y, 0, H)]); show(); } };
    });
    hold(area, (e) => {
      if (playing) stop(); told(); const b = area.getBoundingClientRect(), t = (m) => clamp((m.clientX - b.left) / b.width * LONG, 0, LONG), reach = e.pointerType === "touch" ? 16 : 9;
      const hit = [...area.querySelectorAll(".tl-key")].map((n) => { const q = n.getBoundingClientRect(); return [Math.hypot(q.left + q.width / 2 - e.clientX, q.top + q.height / 2 - e.clientY), n]; }).sort((a, c) => a[0] - c[0])[0];
      if (hit && hit[0] < reach) { picked = hit[1].key; const [row, k] = picked; at = k[0]; lines(); show(); return { move: (m) => { k[0] = at = t(m); keys[row].sort((a, c) => a[0] - c[0]); lines(); show(); } }; }
      picked = null; at = t(e); lines(); show(); return { move: (m) => { at = t(m); show(); } };
    });
    low.addEventListener("keydown", (e) => { if ((e.key === "Delete" || e.key === "Backspace") && picked) less.click(); }); s.addEventListener("keydown", (e) => { if (e.key === " ") { e.preventDefault(); play.click(); } });
    lines(); show();
    return { stage, bar: low, open: () => { if (!matchMedia("(prefers-reduced-motion: reduce)").matches) start(); }, shut: stop };
  }

  /* Illustrator: the pen. A press sets a point, and to drag it bends the line there. */
  function illustrator({ W, H }) {
    const { stage, bar, told } = sheet("Press to set a point, drag to bend the line."), s = board(stage, W, H), art = svg("g"), marks = svg("g", { class: "tl-marks" }); s.append(art, marks);
    const U = Math.min(W, H) * .33, b = U * .72, cx = W / 2, cy = H / 2, star = [[0, -U, 0, b], [U, 0, -b, 0], [0, U, 0, -b], [-U, 0, b, 0]].map(([x, y, hx, hy]) => ({ x: cx + x, y: cy + y, ix: hx, iy: hy, ox: hx, oy: hy })); // each point with the two ends of its lever
    let forms = [{ p: star, closed: true, c: "#ecebc8" }], now = 0, point = 0, paint = "#ecebc8", line = false, past = [], over = null;
    const colours = paints((c) => { remember(); paint = c; if (forms[now]) forms[now].c = c; draw(); }), outline = button("Outline", () => { remember(); const f = forms[now]; line = f ? !f.line : !line; if (f) f.line = line; draw(); });
    const undo = button("Undo", () => { const was = past.pop(); if (was) { ({ forms, now, point } = JSON.parse(was)); draw(); } }, "undo"), clean = button("Clear", () => { if (!forms.length) return; remember(); forms = []; now = -1; draw(); });
    bar.append(cell("tl-signs", undo), colours, cell("tl-words", outline, clean), cell("tl-end", button("Save", () => { const a = art.cloneNode(true); save(new Blob([`<svg xmlns="${NS}" viewBox="0 0 ${W} ${H}">${[...a.children].map((n) => { n.removeAttribute("class"); return new XMLSerializer().serializeToString(n); }).join("")}</svg>`], { type: "image/svg+xml" }), "drawing.svg"); })));
    const remember = () => { past.push(JSON.stringify({ forms, now, point })); if (past.length > 60) past.shift(); };
    const way = ({ p, closed }) => { if (!p.length) return ""; let d = `M${round(p[0].x)} ${round(p[0].y)}`; const to = (a, z) => { d += `C${[a.x + a.ox, a.y + a.oy, z.x + z.ix, z.y + z.iy, z.x, z.y].map(round).join(" ")}`; }; for (let i = 1; i < p.length; i++) to(p[i - 1], p[i]); if (closed) { to(p.at(-1), p[0]); d += "Z"; } return d; };
    const drawing = () => forms[now] && !forms[now].closed;
    function draw() {
      art.replaceChildren(...forms.map((f) => svg("path", { d: way(f), ...(f.closed && !f.line ? { fill: f.c } : { fill: "none", stroke: f.c, "stroke-width": 3, "stroke-linejoin": "round", "stroke-linecap": "round" }) })));
      const f = forms[now], own = []; undo.disabled = !past.length; clean.disabled = !forms.length; colours.show(f ? f.c : paint); on(outline, !!(f ? f.line : line));
      if (f) {
        own.push(svg("path", { d: way(f), class: "tl-box" })); if (drawing() && over && f.p.length) { const a = f.p.at(-1); own.push(svg("path", { d: `M${a.x} ${a.y}Q${a.x + a.ox} ${a.y + a.oy} ${over.x} ${over.y}`, class: "tl-box tl-next" })); }
        const k = f.p[point]; if (k) for (const [x, y] of [[k.ix, k.iy], [k.ox, k.oy]]) if (x || y) own.push(svg("line", { x1: k.x, y1: k.y, x2: k.x + x, y2: k.y + y, class: "tl-box" }), svg("circle", { cx: k.x + x, cy: k.y + y, r: 4, class: "tl-lever" }));
        f.p.forEach((q, i) => own.push(svg("rect", { x: q.x - 4, y: q.y - 4, width: 8, height: 8, class: "tl-knob" + (i === point ? " on" : "") })));
      }
      marks.replaceChildren(...own);
    }
    s.addEventListener("pointermove", (e) => { if (e.pointerType === "touch" || s.held || !drawing()) return; over = s.at(e); draw(); }); s.addEventListener("pointerleave", () => { if (over) { over = null; draw(); } });
    hold(s, (e) => {
      const p = s.at(e), reach = e.pointerType === "touch" ? 20 : 9, by = (x, y) => Math.hypot(x - p.x, y - p.y) < reach; let f = forms[now]; over = null; told(); s.focus({ preventScroll: true });
      if (f) {
        const k = f.p[point];
        if (k) for (const side of k.ox === k.ix && k.oy === k.iy ? ["o"] : ["o", "i"]) { const x = side + "x", y = side + "y", ox = side === "o" ? "ix" : "ox", oy = side === "o" ? "iy" : "oy"; if ((k[x] || k[y]) && by(k.x + k[x], k.y + k[y])) { remember(); const pair = Math.hypot(k.ix + k.ox, k.iy + k.oy) < 1, same = Math.hypot(k.ix - k.ox, k.iy - k.oy) < 1; return { move: (m) => { const q = s.at(m); k[x] = q.x - k.x; k[y] = q.y - k.y; if (pair && !m.altKey) { k[ox] = -k[x]; k[oy] = -k[y]; } else if (same && !m.altKey) { k[ox] = k[x]; k[oy] = k[y]; } draw(); } }; } }
        const i = f.p.findIndex((q) => by(q.x, q.y));
        if (i > -1) { remember(); const q = f.p[i], first = i === 0 && !f.closed && f.p.length > 2; point = i; if (first) f.closed = true; draw(); return { move: (m) => { const n = s.at(m); if (first) { q.ix = q.x - n.x; q.iy = q.y - n.y; if (Math.hypot(q.ix, q.iy) < 6) q.ix = q.iy = 0; } else { q.x = n.x; q.y = n.y; } draw(); } }; }
      }
      if (!drawing()) { const touched = [...art.children].findLastIndex?.((n) => { const q = s.createSVGPoint(); q.x = p.x; q.y = p.y; return forms[[...art.children].indexOf(n)].line ? n.isPointInStroke(q) : n.isPointInFill(q); }) ?? -1; if (touched > -1) { now = touched; f = forms[now]; point = -1; draw(); const from = f.p.map((q) => [q.x, q.y]); let once = false; return { move: (m) => { const q = s.at(m), dx = q.x - p.x, dy = q.y - p.y; if (!once) { if (Math.hypot(dx, dy) < 3) return; once = true; remember(); } f.p.forEach((k, i) => { k.x = from[i][0] + dx; k.y = from[i][1] + dy; }); draw(); } }; } }
      remember(); if (!drawing()) { forms.push({ p: [], closed: false, c: paint, line }); now = forms.length - 1; f = forms[now]; }
      const k = { x: p.x, y: p.y, ix: 0, iy: 0, ox: 0, oy: 0 }; f.p.push(k); point = f.p.length - 1; draw();
      return { move: (m) => { const q = s.at(m); k.ox = q.x - k.x; k.oy = q.y - k.y; if (Math.hypot(k.ox, k.oy) < 5) k.ox = k.oy = 0; k.ix = -k.ox; k.iy = -k.oy; draw(); } };
    });
    s.addEventListener("keydown", (e) => {
      const f = forms[now];
      if ((e.metaKey || e.ctrlKey) && e.key === "z") { e.preventDefault(); undo.click(); }
      else if ((e.key === "Delete" || e.key === "Backspace") && f) { e.preventDefault(); remember(); if (point > -1 && f.p.length > 1) { f.p.splice(point, 1); point = Math.min(point, f.p.length - 1); } else { forms.splice(now, 1); now = forms.length - 1; point = -1; } draw(); }
      else if ((e.key === "Enter" || e.key === "Escape") && drawing()) { e.stopPropagation(); if (f.p.length < 2) forms.splice(now, 1); now = -1; over = null; draw(); }
    });
    draw(); return { stage, bar };
  }

  /* Photoshop: light, contrast and colour of a picture. */
  function photoshop() {
    const { stage, bar, told } = sheet(""); stage.classList.add("tl-photo");
    const img = el("img", { alt: "The picture you are changing", draggable: false }), said = el("span", { className: "tl-was", textContent: "Before" }); stage.prepend(img); stage.append(said);
    const v = { light: 0, contrast: 0, colour: 0, hue: 0 }, sides = { light: slider("Light", -60, 60, 0, (x) => turn("light", x)), contrast: slider("Contrast", -60, 60, 0, (x) => turn("contrast", x)), colour: slider("Colour", -100, 100, 0, (x) => turn("colour", x)), hue: slider("Hue", -180, 180, 0, (x) => turn("hue", x)) };
    const look = () => { img.style.filter = `brightness(${1 + v.light / 100}) contrast(${1 + v.contrast / 100}) saturate(${1 + v.colour / 100}) hue-rotate(${v.hue}deg)`; reset.disabled = !Object.values(v).some(Boolean); }, turn = (k, x) => { v[k] = x; told(); look(); };
    const reset = button("Reset", () => { for (const k in v) { v[k] = 0; sides[k].put(0); } look(); });
    const choose = pictures(stage, [["p/g-cart.webp", "g/cart.webp", "Golf cart"], ["p/g-loafers.webp", "g/loafers.webp", "Loafers"], ["p/g-clubhouse.webp", "g/clubhouse.webp", "Clubhouse"]], (own) => { img.src = own.src; img.full = own; });
    const before = button("Before", () => {}); hold(before, () => { stage.classList.add("was"); return { end: () => stage.classList.remove("was") }; });
    bar.append(...Object.values(sides), split(), choose, cell("tl-words", before, reset), cell("tl-end", button("Save", store)));
    hold(img, () => { stage.classList.add("was"); told(); return { end: () => stage.classList.remove("was") }; });
    async function store() { // the same sums as the browser does for the picture above: Safari cannot do them on a canvas by itself
      if (!img.full) return; const k = Math.min(1, 2000 / Math.max(img.full.naturalWidth, img.full.naturalHeight)), w = Math.round(img.full.naturalWidth * k), h = Math.round(img.full.naturalHeight * k), c = el("canvas", { width: w, height: h }), g = c.getContext("2d"); if (!img.full.clear) { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); } g.drawImage(img.full, 0, 0, w, h);
      const data = g.getImageData(0, 0, w, h), d = data.data, a = 1 + v.light / 100, b = 1 + v.contrast / 100, s = 1 + v.colour / 100, t = v.hue * Math.PI / 180, C = Math.cos(t), S = Math.sin(t), first = new Float32Array(256), cut = (x) => (x < 0 ? 0 : x > 255 ? 255 : x);
      for (let i = 0; i < 256; i++) first[i] = cut((cut(i * a) - 127.5) * b + 127.5);
      const m = [.213 + C * .787 - S * .213, .715 - C * .715 - S * .715, .072 - C * .072 + S * .928, .213 - C * .213 + S * .143, .715 + C * .285 + S * .14, .072 - C * .072 - S * .283, .213 - C * .213 - S * .787, .715 - C * .715 + S * .715, .072 + C * .928 + S * .072];
      for (let i = 0; i < d.length; i += 4) { const r = first[d[i]], n = first[d[i + 1]], u = first[d[i + 2]], y = (.213 * r + .715 * n + .072 * u) * (1 - s), R = cut(y + r * s), G = cut(y + n * s), B = cut(y + u * s); d[i] = m[0] * R + m[1] * G + m[2] * B; d[i + 1] = m[3] * R + m[4] * G + m[5] * B; d[i + 2] = m[6] * R + m[7] * G + m[8] * B; }
      g.putImageData(data, 0, 0); if (img.full.clear) c.toBlob((x) => save(x, "picture.png")); else c.toBlob((x) => save(x, "picture.jpg"), "image/jpeg", .92);
    }
    look(); choose.first(); return { stage, bar };
  }

  /* Canva: a poster of a picture, a few words and one of four layouts. */
  function canva() {
    const { stage, bar, told } = sheet(""); stage.classList.add("tl-poster");
    const W = 1080, H = 1350, c = el("canvas", { width: W, height: H }), g = c.getContext("2d", { willReadFrequently: true }), M = 72; c.setAttribute("role", "img"); c.setAttribute("aria-label", "Your poster"); stage.prepend(c);
    const GROUNDS = [["#f5f1ea", "Paper"], ["#ecebc8", "Ivory"], ["#0e0d0d", "Black"], ["#3b431f", "Moss"], ["#2b4a52", "Blue"], ["#7c2620", "Red"]];
    let img = null, layout = "inset", ground = "#ecebc8", text = "Make something today";
    const words = el("input", { type: "text", maxLength: 60, value: text, oninput: () => { text = words.value; told(); draw(); } }); words.setAttribute("aria-label", "Words on the poster");
    const ways = Object.fromEntries([["full", "Picture on all of it"], ["split", "Picture above"], ["inset", "Words above"], ["round", "Round picture"]].map(([k, label]) => [k, button(label, () => { layout = k; draw(); }, k)])), colours = paints((x) => { ground = x; if (layout === "full") layout = "split"; draw(); }, GROUNDS);
    const choose = pictures(stage, [["p/g-ball-moss.webp", "g/ball-moss.webp", "Golf ball"], ["p/g-course.webp", "g/course.webp", "Golf course"], ["p/g-loafers.webp", "g/loafers.webp", "Loafers"]], (own) => { img = own; draw(); });
    const shuffle = button("Shuffle", () => { told(); const other = (list, was) => { const l = list.filter((x) => x !== was); return l[Math.floor(Math.random() * l.length)]; }; layout = other(Object.keys(ways), layout); ground = other(GROUNDS.map((x) => x[0]), ground); choose.any(); draw(); });
    bar.append(cell("tl-write", words), choose, split(), cell("tl-signs", ...Object.values(ways)), colours, cell("tl-words", shuffle), cell("tl-end", button("Save", () => c.toBlob((b) => save(b, "poster.png")))));
    const fit = (x, y, w, h) => { if (!img) return; const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), a = w / k, b = h / k; g.drawImage(img, (img.naturalWidth - a) / 2, (img.naturalHeight - b) / 2, a, b, x, y, w, h); };
    /** As large as it can be in its place. Gives how high it is. */
    const write = (x, y, w, h, top, low = false, middle = false) => {
      let size = top, rows; for (; size > 24; size -= 4) { g.font = `${size}px NB`; g.letterSpacing = -size * .035 + "px"; rows = []; let row = ""; for (const word of text.trim().split(/\s+/)) { const next = row ? row + " " + word : word; if (g.measureText(next).width > w && row) { rows.push(row); row = word; } else row = next; } rows.push(row); if (rows.length * size * .98 <= h && rows.every((r) => g.measureText(r).width <= w)) break; }
      const all = rows.length * size * .98; g.textAlign = middle ? "center" : "left"; g.textBaseline = "alphabetic"; rows.forEach((r, i) => g.fillText(r, middle ? x + w / 2 : x, (low ? y + h - all : y) + size * (.8 + i * .98))); g.letterSpacing = "0px";
    };
    function draw() {
      const dark = !["#f5f1ea", "#ecebc8"].includes(ground), ink = dark ? "#f5f1ea" : "#0e0d0d"; g.fillStyle = ground; g.fillRect(0, 0, W, H);
      if (layout === "full") { fit(0, 0, W, H); const s = g.createLinearGradient(0, H * .3, 0, H); s.addColorStop(0, "rgb(14 13 13 / 0)"); s.addColorStop(.4, "rgb(14 13 13 / .6)"); s.addColorStop(1, "rgb(14 13 13 / .9)"); g.fillStyle = s; g.fillRect(0, 0, W, H); g.fillStyle = "#f5f1ea"; write(M, H * .5, W - 2 * M, H * .5 - M, 190, true); }
      if (layout === "split") { fit(0, 0, W, H * .64); g.fillStyle = ink; write(M, H * .64 + M * .8, W - 2 * M, H * .36 - M * 1.8, 170); }
      if (layout === "inset") { fit(M, H * .42, W - 2 * M, H * .58 - M); g.fillStyle = ink; write(M, M, W - 2 * M, H * .42 - M * 1.8, 190); }
      if (layout === "round") { const r = W * .36; g.save(); g.beginPath(); g.arc(W / 2, M * 1.5 + r, r, 0, 7); g.clip(); fit(W / 2 - r, M * 1.5, r * 2, r * 2); g.restore(); g.fillStyle = ink; write(M, M * 2.4 + r * 2, W - 2 * M, H - M * 3.4 - r * 2, 150, false, true); }
      for (const k in ways) on(ways[k], k === layout); colours.show(layout === "full" ? "" : ground);
    }
    draw(); choose.first(); document.fonts.load("40px NB").then(draw); return { stage, bar, comes: () => requestAnimationFrame(() => { draw(); requestAnimationFrame(draw); }), open: draw }; // Safari shows a canvas only when something is drawn on it after it has its place
  }

  const MADE = { Figma: figma, "After Effects": after, Illustrator: illustrator, Photoshop: photoshop, Canva: canva };
  let place = null, desk = null, inside = null, exit = null, now = null, made = {};
  const quiet = () => matchMedia("(prefers-reduced-motion: reduce)").matches, show = () => { for (const b of place.querySelectorAll(".kit button")) { const is = b.textContent === now; b.classList.toggle("on", is); b.setAttribute("aria-expanded", is); } place.classList.toggle("tl-open", !!now); exit.hidden = !now; };
  let run = 0;
  /** The page makes room for it, or closes again, in one movement. */
  function grow(from, to, after) {
    const mine = ++run; desk.getAnimations().forEach((m) => m.cancel()); if (quiet()) { after?.(); return; }
    const m = desk.animate([{ height: from + "px" }, { height: to + "px" }], { duration: 760, easing: SOFT }); desk.classList.add("tl-moves");
    m.finished.then(() => { if (mine === run) { desk.classList.remove("tl-moves"); after?.(); } }, () => {});
  }
  function close() { if (!now) return; made[now]?.shut?.(); now = null; show(); const from = desk.offsetHeight; inside.animate([{ opacity: 1 }, { opacity: 0 }], { duration: quiet() ? 0 : 420, easing: "ease-out", fill: "forwards" }); grow(from, 0, () => { desk.hidden = true; inside.replaceChildren(); inside.getAnimations().forEach((m) => m.cancel()); }); }
  function press(name, root) {
    if (!MADE[name]) return;
    if (place !== root) { place = root; made = {}; now = null; inside = el("div", { className: "tl-in" }); desk = el("div", { className: "tl-desk", hidden: true }, inside); exit = button("Close", () => { const back = [...place.querySelectorAll(".kit button")].find((b) => b.textContent === now); close(); back?.focus({ preventScroll: true }); }, "off"); exit.classList.add("tl-exit"); desk.addEventListener("keydown", (e) => { if (e.key === "Escape") exit.click(); e.stopPropagation(); }); place.querySelector(".kit").after(exit, desk); }
    if (name === now) { close(); return; }
    const y = scrollY, from = desk.hidden ? 0 : desk.offsetHeight; made[now]?.shut?.(); now = name; desk.hidden = false; show(); inside.getAnimations().forEach((m) => m.cancel());
    const small = innerWidth < 666, W = desk.clientWidth, low1 = Math.round(clamp(innerHeight * .39, 240, 320)), H = small ? low1 : Math.round(clamp(innerHeight * .5, 300, 480));
    desk.style.setProperty("--stage", (small ? low1 : clamp(innerHeight * (name === "After Effects" ? .42 : .54), 280, 540)) + "px");
    const it = made[name] ||= MADE[name]({ W, H: name === "After Effects" && !small ? Math.round(H * .86) : H }); desk.style.minHeight = from + "px"; inside.replaceChildren(it.stage, it.bar); // Safari would else take it for empty for a moment, and the page would jump
    if (!quiet()) inside.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: from ? 0 : 160, easing: "ease-out", fill: "backwards" });
    const to = inside.offsetHeight + 1; if (scrollY !== y) scrollTo(0, y); grow(from, to, () => it.open?.()); desk.style.minHeight = ""; it.comes?.();
    // Only as far as is needed to see all of it.
    const top = place.querySelector(".kit").getBoundingClientRect().top, low = desk.getBoundingClientRect().top + to, bottom = innerHeight - (small ? 96 : 100), need = Math.min(low - bottom, top - (small ? 66 : 80)); if (need > 4) glide(need);
  }
  function glide(by) { const from = scrollY, begin = performance.now(); if (quiet()) { scrollTo(0, from + by); return; } let halt = false; const stop = () => { halt = true; }; for (const k of ["wheel", "touchmove", "keydown"]) addEventListener(k, stop, { once: true, passive: true }); const step = (t) => { if (halt || !desk.isConnected) return; const k = clamp((t - begin) / 860, 0, 1), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; scrollTo(0, from + by * e); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  document.querySelector(".piece").addEventListener("click", (e) => { const b = e.target.closest(".tools .kit button"); if (b) press(b.textContent, b.closest(".tools")); });
  return { names: Object.keys(MADE), kit: { button, on, cell, slider, hold, save, pictures, sheet } }; // the parts are also for play.js
})();
