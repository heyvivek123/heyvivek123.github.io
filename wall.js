"use strict";
/* The wall: every piece of the projects in one place. On its panel the pieces lie spread out; on its page they gather into piles, one for each project, and the piles are dealt out over the whole width. */
const Wall = (() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), EASE = "cubic-bezier(.3, 0, .1, 1)", within = (v, low, high) => Math.min(high, Math.max(low, v));
  const NAMES = { rybbon: "Rybbon", amplify: "Amplify", inkmation: "Inkmation", ardent: "Ardent Club", rove: "Rove" }, KINDS = ["Posters", "Magazine", "Screens", "Stickers", "Passes", "Identity", "Details", "Photos"], ORDERS = ["Piles", "Mixed", "Colour", "Kind"];
  const small = (f) => `p/${f.replace("/", "-")}.webp`, dark = (p) => (p.s === "rybbon" && p.f !== "w/ring") || p.f === "t/19";
  const clear = (p) => p.k === "Stickers" || p.f === "w/ring" || (p.k === "Details" && p.s === "rove");
  const ORBS = { f: "w/orbs", s: "rybbon", k: "Screens", n: "The camera, shared", w: 984, h: 640, c: 14.5 }; // the two orbs of the camera page, near
  const EVERY = [ORBS, ...PIECES];
  // What is seen of each pile, from the bottom to the top. The rest lies under it.
  const TOPS = { rybbon: ["w/phone-1", "w/ring", "w/desk-laptop", "w/phone-0", "w/scenes-dark", "w/orbs"], amplify: ["a/9", "a/16", "a/2", "a/7", "a/6", "m/0"], inkmation: ["k/s11", "k/p9", "k/s04", "k/p0", "k/zizi", "k/p6"], rove: ["t/12", "t/ticket", "t/13", "t/step-2", "t/route", "t/home"], ardent: ["g/clubhouse", "g/cart", "g/polo", "g/magazine", "g/cap", "g/poster"] };
  const LEAN = [-7, 6, -4, 5, -3, 0];
  // Where they lie spread out: middle in % of the panel and width in % of it, first on a wide panel, then on a high one. The lower left is for the words.
  const SPREAD = [["w/scenes-dark", 11, 21, 14], ["k/p0", 27, 25, 8.5], ["a/2", 43, 17, 14], ["t/route", 59, 25, 12], ["k/s11", 72, 15, 8], ["m/0", 86, 24, 10.5], ["k/s04", 13, 50, 6.5], ["a/7", 28.5, 56, 13], ["t/step-2", 41.5, 48, 5.5], ["w/orbs", 56, 54, 15], ["k/p6", 71.5, 52, 10], ["t/13", 88, 60, 12], ["w/phone-0", 37, 84, 5.5], ["g/signs", 50, 87, 11], ["k/zizi", 63.5, 86, 8], ["t/home", 74, 87, 5.8], ["g/cap", 86, 89, 9.5]];
  const SPREAD_HIGH = [["w/scenes-dark", 23, 14, 34], ["k/p6", 55, 15, 22], ["t/route", 82, 11, 28], ["k/s04", 14, 29, 16], ["m/0", 40, 34, 22], ["w/orbs", 74, 29, 40], ["t/home", 13, 46, 13], ["k/p0", 64, 47, 21], ["g/signs", 33, 56, 34], ["t/step-2", 88, 47, 13], ["k/zizi", 80, 63, 18], ["w/ring", 55, 66, 18]];
  const find = (f) => EVERY.find((p) => p.f === f);

  /** The panel and the card of the menu. */
  const spread = (list, kind) => list.map(([f, x, y, w], i) => { const p = find(f); return `<img data-f="${f}" class="${kind}${dark(p) ? " lined" : ""}" src="${small(f)}" alt="" width="${p.w}" height="${p.h}" draggable="false" style="--x:${x};--y:${y};--w:${w};--i:${i}">`; }).join("");
  const panel = `<div class="main cast">${spread(SPREAD, "for-wide")}${spread(SPREAD_HIGH, "for-high")}</div>`;
  /** They are dealt from one heap in the middle to their places. */
  let dealt = [];
  /** Where each piece that can be seen is now, so that it goes on from there. */
  const rects = (place) => new Map([...place.querySelectorAll("[data-f]")].filter((n) => n.offsetWidth && !n.classList.contains("lies")).map((n) => { const r = n.getBoundingClientRect(); return [n.dataset.f, { left: r.left + r.width / 2, top: r.top + r.height / 2, w: n.offsetWidth, h: n.offsetHeight, r: parseFloat(getComputedStyle(n).rotate) || 0 }]; }));
  const soft = (nodes, delay = 250) => { for (const n of nodes) n?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay, easing: "ease", fill: "backwards" }); };
  function cast(place, on) {
    if (!on) return;
    dealt.forEach((a) => a.cancel()); dealt = [];
    if (calm.matches) return;
    const box = place.getBoundingClientRect(), W = place.offsetWidth, H = place.offsetHeight;
    if (!box.width) return;
    const come = api.from; // back from the page: each goes to its place on the panel
    if (come) {
      const panel = place.closest(".panel"); soft([...panel.querySelectorAll(".corner, .intro")]);
      for (const img of place.children) {
        if (!img.offsetWidth) continue;
        const a = come.get(img.dataset.f), z = img.getBoundingClientRect();
        dealt.push(a ? img.animate([{ transform: `translate(${a.left - z.left - z.width / 2}px, ${within(a.top, -300, innerHeight + 300) - z.top - z.height / 2}px) rotate(${a.r}deg) scale(${a.w / z.width}, ${a.h / z.height})` }, { transform: "none" }], { duration: 1105, easing: EASE, fill: "backwards" }) : img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 250, easing: "ease", fill: "backwards" }));
      }
      return;
    }
    [...place.children].filter((img) => img.offsetWidth).forEach((img, i) => {
      const x = W * .55 - img.offsetLeft, y = H * .52 - img.offsetTop; // its own middle lies on its left and top, see translate in the styles
      dealt.push(img.animate([{ transform: `translate(${x}px, ${y}px) rotate(${(i * 37) % 19 - 9}deg) scale(.9)` }, { transform: "none" }], { duration: 1430, delay: 350 + (i * 5 % 9) * 28, easing: EASE, fill: "backwards" }));
    });
  }

  /** The page. Gives back what ends it. */
  function open(piece, given) {
    let order = "Piles", ended = false;
    const stage = piece.querySelector(".wall"), head = piece.querySelector(".orders"), mixed = EVERY.map((p, i) => [(i * 47) % EVERY.length, p]).sort((a, b) => a[0] - b[0]).map(([, p]) => p);
    const tiles = new Map(EVERY.map((p) => { const b = el("button", { type: "button", innerHTML: `<img src="${small(p.f)}" alt="${NAMES[p.s]}: ${p.n}" decoding="async" draggable="false">` }); if (dark(p)) b.className = "lined"; b.dataset.of = p.s; b.dataset.f = p.f; if (p.f === "m/0") b.dataset.cover = ""; return [p, b]; }));
    const piles = Object.fromEntries(Object.entries(NAMES).map(([n, name]) => { const a = el("a", { href: `#${n}`, className: "heap", innerHTML: `<b>${name}</b><small>${EVERY.filter((p) => p.s === n).length} pieces</small>` }); return [n, a]; }));
    // The kinds are folders. A few pieces look out of each, and more of them when one points at it; a press takes all of them out.
    const folders = Object.fromEntries(KINDS.map((k) => { const all = EVERY.filter((p) => p.k === k), box = el("div", { className: "folder", innerHTML: `<button type="button"><b>${k}</b><small>${all.length} pieces</small></button>` }); return [k, { box, all, peek: [0, 1, 2].map((i) => all[Math.floor(all.length * i / 3)]) }]; }));
    let inside = null; // which folder is open
    stage.append(...tiles.values(), ...Object.values(piles), ...Object.values(folders).map((f) => f.box));
    let busy = 0, wake = 0; // while pieces go in, pointing at a folder waits
    const reach = (k) => { if (k && performance.now() < busy) return; stage.classList.toggle("peeks", !!k); for (const [name, f] of Object.entries(folders)) { f.box.classList.toggle("up", name === k); for (const p of f.peek) tiles.get(p).classList.toggle("up", name === k); } };
    for (const [k, { box }] of Object.entries(folders)) {
      box.onpointerenter = (e) => { if (e.pointerType === "mouse") reach(k); }; box.onpointerleave = () => reach(null);
      box.firstChild.onfocus = () => { if (box.firstChild.matches(":focus-visible")) reach(k); }; box.firstChild.onblur = () => reach(null);
      box.firstChild.onclick = () => { change(() => { inside = k; }); };
    }
    head.innerHTML = ORDERS.map((o) => `<button type="button" aria-pressed="${o === order}">${o}</button>`).join("");
    for (const [n, a] of Object.entries(piles)) { a.onpointerenter = (e) => { if (e.pointerType === "mouse") stage.dataset.fan = n; }; a.onpointerleave = a.onblur = () => delete stage.dataset.fan; a.onfocus = () => { if (a.matches(":focus-visible")) stage.dataset.fan = n; }; }
    let seen = [], places = new Map(); // the pieces in the order in which one sees them, and where each lies

    /** Where each piece lies in this order. */
    function plan() {
      const W = stage.clientWidth, to = new Map(), low = W < 600, gap = low ? 8 : 12;
      seen = []; const names = [];
      if (order === "Piles") {
        const count = Object.keys(NAMES).length, many = low ? 2 : count % 4 && count < 7 ? 3 : 4, across = (W - (many - 1) * (low ? 14 : 34)) / many, tall = across * 1.04, foot = low ? 78 : 92;
        Object.keys(NAMES).forEach((n, k) => {
          const x = (k % many) * (across + (low ? 14 : 34)), y = Math.floor(k / many) * (tall + foot), top = TOPS[n].map(find);
          Object.assign(piles[n].style, { left: `${x}px`, top: `${y}px`, width: `${across}px`, height: `${tall + foot - 22}px` });
          const under = mixed.filter((p) => p.s === n && !top.includes(p));
          [...under, ...top].forEach((p, i, all) => {
            const j = i - under.length, s = Math.min(across * .76 / Math.sqrt(p.w * p.h), across * .98 / p.w, tall * .98 / p.h) * (p.k === "Stickers" || p.k === "Details" ? .7 : 1) * (j < 0 ? .6 : 1), w = p.w * s, h = p.h * s;
            to.set(p, { x: x + (across - w) / 2, y: y + (tall - h) / 2, w, h, r: j < 0 ? 0 : LEAN[j], z: i + 1, hide: j < 0, fan: j < 0 || j === 5 ? 0 : (j % 2 ? 1 : -1) * Math.ceil((5 - j) / 2) });
          });
        });
        return { to, names, high: Math.ceil(count / many) * (tall + foot) };
      }
      const row = within(W * .115, 88, 176);
      if (order === "Kind") {
        const many = low ? 2 : 4, space = low ? 12 : 22, across = (W - (many - 1) * space) / many, tall = across * (low ? .66 : .6), room = tall * .64, foot = low ? 22 : 34;
        KINDS.forEach((k, n) => {
          const { box, all, peek } = folders[k], x = (n % many) * (across + space), y = Math.floor(n / many) * (room + tall + foot);
          Object.assign(box.style, { left: `${x}px`, top: `${y}px`, width: `${across}px`, height: `${room + tall}px` }); box.style.setProperty("--room", `${room}px`);
          all.forEach((p, i) => {
            const j = peek.indexOf(p), s = Math.min(tall * .84 / p.h, across * .5 / p.w), w = p.w * s, h = p.h * s, out = Math.min(room * .95, h * .72), rest = Math.min(low ? 30 : 15, h * .3);
            to.set(p, { x: x + across * [.29, .5, .71][j < 0 ? i % 3 : j] - w / 2, y: y + room - (j < 0 ? -6 : rest), w, h, r: j < 0 ? 0 : (j - 1) * 5, z: j + 2, hide: j < 0 || !!inside, fan: j - 1, out: out - rest, line: y + room });
          });
        });
        if (!inside) return { to, names, high: 8 / many * (room + tall + foot) };
      }
      const groups = inside ? [[inside, folders[inside].all]] : [["", order === "Colour" ? [...EVERY].sort((a, b) => a.c - b.c) : mixed]];
      let y = 0;
      const wide = (p) => within(p.w / p.h, .4, 2.6);
      for (const [name, all] of groups) {
        if (name) { names.push([name, all.length, y]); y += 46; }
        for (let i = 0; i < all.length;) { // rows as wide as the page; a last short one keeps its height
          let j = i, sum = 0;
          while (j < all.length && sum * row + (j - i - 1) * gap < W) sum += wide(all[j++]);
          const fits = (W - (j - i - 1) * gap) / sum, h = j === all.length && fits > row * 1.1 ? row : fits;
          for (let x = 0; i < j; i++) { const p = all[i], w = wide(p) * h; to.set(p, { x, y, w, h, r: 0, z: 1, fan: 0 }); seen.push(p); x += w + gap; }
          y += h + gap;
        }
        if (name) y += 34;
      }
      return { to, names, high: y };
    }
    function put(from, drop = 0, was) { // was: what was there before the change, "" for the wall, "shut" for the folders, or the name of the one that was open; from: where they were; drop: how far the page itself went
      const { to, names, high } = plan(), heaped = order === "Piles", shut = order === "Kind" && !inside;
      stage.classList.toggle("heaped", heaped); stage.classList.toggle("shut", shut); reach(null);
      stage.querySelector(".allof")?.remove(); for (const { box } of Object.values(folders)) {
        box.inert = !shut;
        if (was === undefined || calm.matches || shut === (was === "shut")) continue;
        const low = "translateY(calc(100% - var(--room) + 24px))", b = box.firstChild; b.getAnimations().forEach((m) => { if (m.id === "rise") m.cancel(); }); // on one clock with the pieces
        if (shut) b.animate([{ transform: low }, { transform: "none" }], { id: "rise", duration: 650, delay: 60, easing: EASE, fill: "backwards" });
        else { b.animate([{ transform: "none" }, { transform: low }], { id: "rise", duration: 450, delay: inside ? 240 + folders[inside].all.length * 22 : 0, easing: EASE, fill: "forwards" }); box.animate([{ visibility: "visible" }, { visibility: "visible" }], inside ? 690 + folders[inside].all.length * 22 : 450); }
      }
      stage.style.height = `${high}px`;
      stage.querySelectorAll("h2").forEach((h) => h.remove());
      for (const [name, many, y] of names) { const h = el("h2", { innerHTML: `${name} <small>${many}</small>` }); h.style.top = `${y}px`; stage.append(h); if (from && !calm.matches) h.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 500, fill: "backwards" }); }
      if (inside) { const b = el("div", { className: "allof", innerHTML: '<button type="button">All folders</button>' }); b.firstChild.onclick = () => shutFolder(); stage.append(b); if (from && !calm.matches) b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 500, fill: "backwards" }); }
      const top = stage.getBoundingClientRect().top, near = (y, h) => y + top + h > -200 && y + top < innerHeight + 200;
      let k = 0;
      // Into a folder and out of it. A piece is carried to just over the folder, in front of everything, and only then goes down behind its front, one after the other.
      const over = (f, z) => `translate(${f.x + f.w / 2 - z.x - z.w / 2}px, ${f.line - 20 - f.h * .34 - z.y - z.h / 2}px) scale(${.68 * f.w / z.w}, ${.68 * f.h / z.h})`, DROP = "cubic-bezier(.45, 0, .3, 1)";
      const go = new Map(); // which pieces go in, and when: all of the folder that was open, or a few for each folder from what one sees of the wall
      if (from && shut && !calm.matches) KINDS.forEach((kind, n) => {
        const all = folders[kind].all.filter((p) => { const a = from.get(p), y = a && a.y + drop + top; return a && !a.hide && y + a.h > 80 && y < innerHeight; });
        if (was === kind) all.forEach((p, i) => go.set(p, i * 34)); else if (!was) all.filter((_, i) => i % Math.ceil(all.length / 4) === 0).forEach((p, i) => go.set(p, i * 120 + n * 24));
      });
      clearTimeout(wake); busy = 0;
      if (from && shut && !calm.matches) { const long = Math.max(1000, ...[...go.values()].map((t) => t + 1060)); busy = performance.now() + long; wake = setTimeout(() => { const k = !ended && KINDS.find((n) => folders[n].box.matches(":hover")); if (k && order === "Kind" && !inside) reach(k); }, long + 20); }
      for (const [p, b] of tiles) {
        const z = to.get(p), a = from?.get(p);
        Object.assign(b.style, { left: `${z.x}px`, top: `${z.y}px`, width: `${z.w}px`, height: `${z.h}px`, zIndex: z.z });
        b.style.setProperty("--r", `${z.r}deg`); b.style.setProperty("--fan", z.fan); b.style.setProperty("--out", `${-(z.out || 0)}px`);
        b.tabIndex = heaped || shut || z.hide ? -1 : 0; b.classList.toggle("lies", !!z.hide);
        b.getAnimations().forEach((m) => { if (!(m instanceof CSSTransition)) m.cancel(); });
        if (from && !a && !calm.matches && !z.hide) b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay: 450, easing: "ease", fill: "backwards" });
        if (a?.hide && z.hide) continue;
        if (go.has(p)) {
          const late = go.get(p), fly = 640, down = 420, all = fly + down;
          b.animate([{ transform: `translate(${a.x + a.w / 2 - z.x - z.w / 2}px, ${a.y + drop + a.h / 2 - z.y - z.h / 2}px) rotate(${a.r - z.r}deg) scale(${a.w / z.w}, ${a.h / z.h})`, opacity: 1, easing: EASE }, { transform: over(z, z), opacity: 1, offset: fly / all, easing: DROP }, { transform: "none", opacity: 1 }], { duration: all, delay: late, fill: "backwards" });
          b.animate([{ zIndex: 50 }, { zIndex: 50 }], late + fly); continue;
        }
        if (was === "shut" && inside && !calm.matches) {
          if (p.k !== inside) { b.animate([{ transform: `translate(${a.x + a.w / 2 - z.x - z.w / 2}px, ${a.y - z.y + (a.h - z.h) / 2}px) rotate(${a.r - z.r}deg)`, opacity: 1 }, { transform: "none", opacity: 1 }], { duration: 300, easing: DROP }); continue; } // the others go down into theirs
          const late = folders[inside].all.indexOf(p) * 22, up = 300, all = up + 700;
          b.animate([{ transform: `translate(${a.x + a.w / 2 - z.x - z.w / 2}px, ${a.y + a.h / 2 - z.y - z.h / 2}px) rotate(${a.r}deg) scale(${a.w / z.w}, ${a.h / z.h})`, opacity: 1, easing: DROP }, { transform: over(a, z), opacity: 1, offset: up / all, easing: EASE }, { transform: "none", opacity: 1 }], { duration: all, delay: late, fill: "backwards" });
          b.animate([{ zIndex: 50 }, { zIndex: 50 }], { duration: 1600, delay: late + up }); continue;
        }
        if (was !== undefined && !inside && (shut || was !== "") && !calm.matches) { // between the wall and the folders nothing crosses the page: one fades where it is, the other comes
          if (!z.hide) b.animate(shut ? [{ transform: "translateY(44px)", opacity: 0 }, { opacity: 1, offset: .35 }, { transform: "none", opacity: 1 }] : [{ opacity: 0 }, { opacity: 1 }], { duration: shut ? 750 : 500, delay: shut ? 400 : 180, easing: shut ? EASE : "ease", fill: "backwards" });
          if (a && !a.hide && near(a.y + drop, a.h)) {
            const there = `translate(${a.x + a.w / 2 - z.x - z.w / 2}px, ${a.y + drop + a.h / 2 - z.y - z.h / 2}px) rotate(${a.r - z.r}deg) scale(${a.w / z.w}, ${a.h / z.h})`;
            b.animate([{ transform: there, opacity: 1 }, { transform: `${there} scale(.96)`, opacity: 0 }], { duration: shut ? 420 : 300, easing: "ease" });
          }
          continue;
        }
        if (a && inside && z.hide && !calm.matches) { b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease" }); continue; }
        if (!a || calm.matches || !(near(a.y + drop, a.h) || near(z.y, z.h))) continue;
        const ay = within(a.y + drop + top, -300, innerHeight + 300) - top, zy = z.y; // what is far away comes from just outside
        b.animate([{ transform: `translate(${a.x + a.w / 2 - z.x - z.w / 2}px, ${ay + a.h / 2 - zy - z.h / 2}px) rotate(${a.r - z.r}deg) scale(${a.w / z.w}, ${a.h / z.h})`, opacity: a.hide ? 0 : 1 }, { opacity: 1, offset: .3 }, { opacity: 1, offset: .8 }, { transform: "none", opacity: z.hide ? 0 : 1 }], { duration: 1105, delay: (k++ * 7 % 13) * 8, easing: EASE, fill: "backwards" });
      }
      if (from && heaped && !calm.matches) for (const a of Object.values(piles)) a.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 650, fill: "backwards" });
      places = to;
      if (!heaped && !shut) for (const p of seen) stage.append(tiles.get(p)); // so that Tab goes the way the eye does
    }
    // Pointing at a piece lights every piece of its project, and the line above says which. A short wait, so that passing over them does not flicker.
    const count = head.parentNode.lastElementChild, plain = count.textContent; let lit = null, soon = 0;
    const light = (s, wait = 130) => { clearTimeout(soon); soon = setTimeout(() => {
      if (order === "Piles" || (order === "Kind" && !inside)) s = null;
      if (ended || s === lit) return; lit = s;
      for (const [p, b] of tiles) b.classList.toggle("dull", !!s && p.s !== s);
      count.textContent = s ? `${NAMES[s]}, ${EVERY.filter((p) => p.s === s && (!inside || p.k === inside)).length} pieces` : plain;
    }, wait); };
    const whose = (e) => e.target.closest(".wall > button")?.dataset.of;
    stage.onpointerover = (e) => { const s = whose(e); if (s && e.pointerType === "mouse" && !view?.open) light(s); };
    stage.onpointerleave = () => { if (!view?.open) light(null); };
    stage.onfocusin = (e) => { const s = whose(e); if (s && e.target.matches(":focus-visible")) light(s); };
    stage.onfocusout = () => { if (!view?.open) light(null); };
    const shutFolder = () => { const k = inside; change(() => { inside = null; }).then(() => { if (k && !inside) folders[k].box.firstChild.focus({ preventScroll: true }); }); };
    head.onclick = ({ target }) => {
      const to = target.closest("button")?.textContent; if (!to || (to === order && !inside)) return;
      change(() => { order = to; inside = null; });
    };
    /** Another order, or into a folder and out of it: the pieces go to their new places. */
    let fading = null, near = null;
    /** Every picture is there before it is asked for, so that none pops in on the way. */
    const load = () => near ??= Promise.all([...tiles.values()].map((b) => { const img = b.firstChild; img.loading = "eager"; return img.decode().catch(() => {}); }));
    setTimeout(() => { if (!ended) load(); }, 1500);
    let asked = 0;
    async function change(what) {
      const mine = ++asked;
      await Promise.race([load(), new Promise((done) => setTimeout(done, 700))]);
      if (!ended && mine === asked) turn(what);
    }
    function turn(what) {
      const was = order !== "Kind" ? "" : inside || "shut"; what(); delete stage.dataset.fan; light(null, 0);
      for (const b of head.children) b.setAttribute("aria-pressed", b.textContent === order);
      const before = stage.getBoundingClientRect().top;
      const line = head.parentNode.offsetTop - parseFloat(getComputedStyle(head.parentNode).top || 0); if (scrollY > line) scrollTo(0, Math.max(0, line));
      if (fading) return; // the page is on its way out and comes back in the order that is asked for by then
      if (was === "" || order === "Kind" || calm.matches) { put(places, before - stage.getBoundingClientRect().top, was); return; }
      // Out of the folders all goes as one, and all comes as one: pieces that fade one by one are glass where they lie on each other.
      fading = stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: "ease", fill: "forwards" });
      fading.finished.then(() => { const gone = fading; fading = null; if (ended) return; put(); gone.cancel(); stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease" }); }, () => { fading = null; });
    }
    // They come from where they lay on the panel, and gather.
    const W = stage.clientWidth, come = api.from, at = stage.getBoundingClientRect(), from = come && new Map(EVERY.map((p) => { const a = come.get(p.f); return [p, a && { x: a.left - at.left - a.w / 2, y: a.top - at.top - a.h / 2, w: a.w, h: a.h, r: a.r }]; }));
    if (come) soft([piece.querySelector("header"), head.parentNode]);
    put(from);
    let old = W;
    const sized = new ResizeObserver(() => { if (!ended && stage.clientWidth !== old) { old = stage.clientWidth; put(); } });
    sized.observe(stage);
    stage.onclick = (e) => { const b = e.target.closest(".wall > button"); if (b && order !== "Piles") Large(b, seen, tiles, light); };
    return () => { ended = true; sized.disconnect(); if (view?.open) view.close(); };
  }

  /** One piece, large. It grows out of its place, and goes back into it. */
  let view = null;
  function Large(button, seen, tiles, light) {
    view ??= document.body.appendChild(el("dialog", { className: "near", innerHTML: '<div class="spot"></div><footer><p></p><button type="button">Previous</button><button type="button">Next</button><button type="button">Close</button></footer>' }));
    view.setAttribute("aria-label", "One piece, larger");
    const hold = view.firstChild, foot = view.lastChild, [prev, next, shut] = foot.querySelectorAll("button"), of = (n) => tiles.get(seen[n]).firstChild;
    let at = seen.findIndex((p) => tiles.get(p) === button), closing = false;
    const show = (n) => {
      at = (n + seen.length) % seen.length;
      const p = seen[at], img = el("img", { alt: p.n }), room = hold.clientWidth < innerWidth ? 44 : 15, W = hold.clientWidth - 2 * room, H = hold.clientHeight - 2 * room, k = Math.min(W / p.w, H / p.h, 1.2);
      Object.assign(img.style, { width: `${p.w * k}px`, height: `${p.h * k}px` });
      if (dark(p)) img.className = "lined";
      img.src = small(p.f); const full = new Image(); full.src = `${p.f}.webp`; full.decode().then(() => { img.src = full.src; }, () => {});
      hold.replaceChildren(img); foot.firstChild.innerHTML = `${p.n} <a href="#${p.s}">${NAMES[p.s]}</a>`; light(p.s, 0);
      return img;
    };
    const fly = (img, back) => { const a = of(at).getBoundingClientRect(), z = img.getBoundingClientRect(), there = { transform: `translate(${a.left + a.width / 2 - z.left - z.width / 2}px, ${a.top + a.height / 2 - z.top - z.height / 2}px) scale(${a.width / z.width}, ${a.height / z.height})` }; return img.animate(back ? [{ transform: "none" }, there] : [there, { transform: "none" }], { duration: 650, easing: EASE, fill: back ? "forwards" : "none" }); };
    view.showModal(); const opened = performance.now(), away = () => { if (performance.now() - opened > 450) close(); }; // not by the second half of a double click
    const img = show(at);
    if (!calm.matches) { fly(img); view.animate([{ backgroundColor: "rgb(14 13 13 / 0)" }, {}], 495); view.animate([{ transform: "translateX(100%)" }, { transform: "none" }], { duration: 650, easing: EASE, pseudoElement: "::before" }); foot.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 280, fill: "backwards" }); }
    async function close() {
      if (closing) return; closing = true;
      const tile = tiles.get(seen[at]), r = tile.getBoundingClientRect();
      if (r.bottom < 120 || r.top > innerHeight - 60) tile.scrollIntoView({ block: "center", behavior: "instant" });
      if (!calm.matches) { of(at).style.visibility = "hidden"; view.classList.add("goes"); await fly(hold.firstChild, true).finished.catch(() => {}); of(at).style.visibility = ""; }
      view.close(); view.classList.remove("goes"); tile.focus({ preventScroll: true }); light(null, 450); // unless the mouse lies on a piece: that one says so itself, before
    }
    prev.onclick = () => show(at - 1); next.onclick = () => show(at + 1); shut.onclick = close; hold.onclick = away; view.onclick = (e) => { if (e.target === view) away(); }; view.onwheel = (e) => e.preventDefault();
    foot.onclick = (e) => { if (e.target.closest("a")) view.close(); };
    view.oncancel = (e) => { e.preventDefault(); close(); };
    view.onkeydown = (e) => { e.stopPropagation(); if (e.key === "ArrowRight") show(at + 1); if (e.key === "ArrowLeft") show(at - 1); };
    let x = 0; hold.ontouchstart = (e) => { x = e.touches[0].clientX; }; hold.ontouchend = (e) => { const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 45) { e.preventDefault(); show(at + (d < 0 ? 1 : -1)); } };
  }
  const api = { panel, cast, open, rects, from: null, many: EVERY.length };
  return api;
})();
