import { PIECES } from "/data.js?v=100";
const $ = (what, from = document) => from.querySelector(what), $$ = (what, from = document) => [...from.querySelectorAll(what)];
const main = $("main"), still = matchMedia("(prefers-reduced-motion: reduce)"), narrow = matchMedia("(max-width: 860px)");
const EASE = "cubic-bezier(.3,0,.1,1)", ease = (t) => (t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2), clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)), mix = (a, b, t) => a + (b - a) * t;
const BY = Object.fromEntries(PIECES.map((p, i) => [p.f, Object.assign(p, { i })]));
for (const n of [6, 8, 13, 19, 26, 30, 34]) BY[`m/${n}`] = { f: `m/${n}`, s: "amplify", k: "Magazine", n: "", w: 1024, h: 1448 }; // pages for the pile, not counted as pieces
BY["w/orbs"] = { f: "w/orbs", s: "rybbon", k: "Screens", n: "", w: 984, h: 640 };
const small = (f) => `/p/${f.replace("/", "-")}.webp`, full = (f) => `/${f}.webp`;
const isClear = (p) => p.k === "Stickers" || ["w/ring", "t/route", "t/map", "t/delay", "t/diverted", "t/train", "t/ticket"].includes(p.f);
const isEdge = (p) => p.s === "rybbon" && p.f !== "w/ring" || ["t/19"].includes(p.f);

/** A picture that opens larger. Its small version is seen until it has loaded. */
const pic = (f, { c = "", cap = "", eager } = {}) => {
  const p = BY[f], b = `<button type="button" class="pic${isClear(p) ? " clear" : ""}${isEdge(p) ? " edge" : ""}" data-open="${p.i}"><img src="${full(f)}" alt="${p.n}" width="${p.w}" height="${p.h}" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}${isClear(p) ? "" : ` style="background-image:url(${small(f)})"`}></button>`;
  return `<figure class="${c}">${b}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
};
const lone = (f, more = "") => pic(f, { eager: true }).replace(/^<figure[^>]*>|<\/figure>$/g, "").replace('class="pic', `${more} class="pic`);
const shots = (...all) => `<div class="shots">${all.join("")}</div>`;
const said = (lines) => `<dl class="idea">${Object.entries(lines).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;
const spreads = (from, to) => shots(...Array.from({ length: to - from }, (_, i) => pic(`a/${from + i}`, { c: i && !((to - from) % 2 === 0 && i === to - from - 1) ? "c6 f" : "" })));
const stick = (f, x, y, w, r) => `<img class="stick" src="${full(f)}" alt="${BY[f].n}" draggable="false" width="${BY[f].w}" height="${BY[f].h}" style="--x:${x};--y:${y};--w:${w};--r:${r}deg">`;

const WORK = {
  rybbon: { name: "Rybbon", top: "w/orbs", short: "One mouse and keyboard for your Mac and PC.", about: "One mouse and keyboard for your Mac and PC. Sound, camera, files and whole screens cross over too.",
    facts: { Role: "Idea, design, motion and website", Year: "2026" }, link: ["https://rybbon.app", "rybbon.app"],
    lead: () => `<div class="lead">${lone("w/desk-laptop", 'data-lead')}</div>`,
    chapters: {
      "The idea": ["", said({ Why: "I wanted one keyboard and mouse for my MacBook and PC, and to hear both through one pair of wired earphones.", Choice: "Each computer is an orb with its own colour, so you see at a glance where sound or camera goes.", Result: "A free app for Mac and Windows. Sound follows the earphones to the computer you plug them into." })],
      "Try the app": ["Place each screen as it stands on your desk. Move the laptop to the other side, and the cursor crosses there.", '<div class="app"></div>'],
      "What crosses over": ["", shots(
        pic("w/files-dark", { c: "c6 f", cap: "<b>Files</b>Drop files or a whole folder on a computer. They arrive in its Downloads folder." }),
        pic("w/sound-dark", { c: "c6 f", cap: "<b>Sound</b>Hear your PC through the MacBook’s earphones, or the other way round." }),
        pic("w/camera-dark", { c: "c6 f", cap: "<b>Camera</b>Use the MacBook’s camera in a call on Windows. It is only on while a program uses it." }),
        pic("w/scenes-dark", { c: "c6 f", cap: "<b>Scenes</b>Set where sound and the microphone go for calls, work and films, in one press." }))],
      "Then and now": ["It began as Sidestep, with flat cards of colour. In Rybbon they are orbs. Drag the line to compare.", `<div class="versus"><img src="/w/scenes-dark.webp" width="1920" height="1200" loading="lazy" alt="Scenes in Rybbon today"><img src="/w/first-scenes.webp" width="1920" height="1200" loading="lazy" alt="Scenes in the first version, Sidestep"><input type="range" min="0" max="100" step=".1" value="50" aria-label="How much of the first version is seen"></div><p class="ends"><span>First version, Sidestep</span><span>Today, Rybbon</span></p>`],
      "Website": ["rybbon.app lets you use each feature as you read. On a phone it has its own form, with the same orbs to press.", shots(pic("w/website-dark"), ...["w/phone-0", "w/phone-1", "w/phone-2"].map((f) => pic(f, { c: "c4" })))],
    } },
  amplify: { name: "Amplify", top: "m/0", short: "A trend forecast magazine about dressing loud.", about: "A trend forecast magazine for spring and summer 2027, about dressing loud.",
    facts: { Role: "Everything: concept, trends, writing, layouts and cover", Year: "November 2025" },
    lead: () => '<div class="lead deck"><div class="sheets"></div><div class="turn"><button type="button" aria-label="Previous spread">←</button><output></output><button type="button" aria-label="Next spread">→</button></div></div>',
    chapters: {
      "The idea": ["", said({ Why: "A trend forecasting project: what will people wear in spring and summer 2027? My answer is maximalism.", Choice: "The magazine is as loud as the clothes in it, with whole pages of red, blue and yellow and large script titles.", Result: "Four trends, each followed from its prints to its silhouettes, textures and fabrics." })],
      "Floral Frenzy": ["", spreads(2, 6)], "Hyper Color Pop": ["", spreads(6, 11)], "Dreamform Exaggerations": ["", spreads(11, 15)], "Jungle Chaos": ["", spreads(15, 18)],
    } },
  inkmation: { name: "Inkmation", top: "k/p6", short: "Branding for a creative event.", about: "Branding for a creative event about illustration, animation and visual storytelling. It grew from one idea: every great story begins with a single stroke of ink.",
    facts: { Role: "Event branding", With: "With Kunal Kachwaha", At: "At Tetrix", Year: "2026" },
    lead: () => `<div class="lead board">${lone("k/p6", "data-lead")}${stick("k/s11", 15, 21, 25, -5)}${stick("k/s01", 85, 17, 22, 5)}${stick("k/s05", 11, 55, 16, 4)}${stick("k/s04", 88, 50, 18, -6)}${stick("k/s17", 17, 85, 21, -3)}${stick("k/s14", 82, 82, 21, 4)}</div>`,
    chapters: {
      "The idea": ["", said({ Challenge: "Give an illustration and animation event one visual voice across every touchpoint.", Outcome: "A logo, mascot, event graphics, merch and promotions that all start from a single stroke of ink." })],
      "Identity": ["The logo in a wide and a tall form, six colours, and the typeface Armfight.", `<div class="marks">${["a", "b", "c"].map((n) => `<img src="/k/logo-${n}.svg" alt="The Inkmation logo" loading="lazy">`).join("")}</div><ul class="inks">${[["Sky orange", "#F99300"], ["Rusty brown", "#A33614", 1], ["Citric citron", "#FEFFC3"], ["Sporty brown", "#462C25", 1], ["Matte blue-green", "#53B3A3"], ["White", "#FFFFFF"]].map(([n, c, w]) => `<li style="background:${c}${w ? ";color:#fff" : ""}">${n}<br>${c}</li>`).join("")}</ul>${shots(pic("k/cover"))}`],
      "Posters": ["Two main posters, and eight for calls and announcements.", shots(...["p0", "p1"].map((f) => pic("k/" + f, { c: "c6" })), ...["p6", "p3", "p4", "p5", "p7", "p8", "p9", "p10"].map((f) => pic("k/" + f, { c: "c3" })))],
      "Passes": ["One drawing, with a colour for each role.", shots(...[0, 1, 2, 3].map((n) => pic("k/i" + n, { c: "c3" })))],
      "Stickers": ["Eighteen, with Zizi, Chrome and the Tetrix logo.", `<div class="set">${PIECES.filter((p) => /^k\/s\d/.test(p.f)).map((p) => pic(p.f)).join("")}</div>`],
      "The event": ["24 and 25 January 2026, at Collative in Saket.", shots(pic("k/ew"), pic("k/ef", { c: "c4" }), pic("k/eg", { c: "c4" }), pic("k/ec", { c: "c4" }), pic("k/ea", { c: "c6 f" }), pic("k/eb", { c: "c6 f" }))],
    } },
  rove: { name: "Rove", top: "t/home", short: "A transit app for getting across Delhi.", about: "Rove is a Delhi metro and bus app concept that brings planning, ticketing and live updates into one clear, accessible user experience.",
    facts: { Role: "From wireframes to finished screens", Kind: "Personal project" },
    lead: () => `<div class="lead scene">${lone("t/home", "data-lead").replace("pic", "phone pic")}${[["t/route", 15.5, 24, 37], ["t/delay", 84.5, 35, 37], ["t/ticket", 18, 69, 28], ["t/map", 84.5, 74, 37]].map(([f, x, y, w]) => `<img class="card" src="${full(f)}" alt="${BY[f].n}" style="--x:${x};--y:${y};--w:${w}">`).join("")}</div>`,
    chapters: {
      "The idea": ["", said({ Problem: "A daily commute can mean checking one place for metro routes, another for bus numbers, and queuing to top up a card. We assume the friction comes from switching between tools, comparing fares by hand and hearing about delays too late. These are design assumptions, still to be tested with commuters.", Hypothesis: "If routes, fares, tickets, recharge and delay alerts live in one app, with large quick actions, a clear route comparison and step-by-step journey details, commuters will plan and pay with less effort and less uncertainty." })],
      "The journey": ["From choosing where to go to scanning the ticket at the gate, in five steps.", `<div class="steps">${[["Plan the trip", "Choose start, destination, time and preferences."], ["Compare routes", "By time, fare, distance and number of changes."], ["Check the journey", "Follow each walk, ride and interchange."], ["Book the ticket", "Set passengers, pick a payment method and slide to pay."], ["Ride with a QR ticket", "Scan it at the gate or save it to the phone wallet."]].map(([n, t], i) => pic(`t/step-${i + 1}`, { cap: `<b>${n}</b>${t}` })).join("")}</div>`],
      "Wireframes": ["The layout skeleton of the key screens.", shots(pic("t/11"))],
      "Identity": ["", shots(pic("t/5", { c: "c6 f" }), pic("t/6", { c: "c6 f" }), pic("t/12", { c: "c6 f" }), pic("t/13", { c: "c6 f" }))],
      "On the phone": ["", shots(pic("t/15"), pic("t/17"), pic("t/19", { c: "c6 f" }), pic("t/0", { c: "c6 f" }))],
    } },
};
const NAMES = Object.keys(WORK);
/** What lies in each pile, from the bottom to the top. */
const HEAPS = { rybbon: ["w/phone-1", "w/ring", "w/desk-laptop", "w/phone-0", "w/scenes-dark", "w/orbs"], amplify: ["m/19", "m/26", "a/2", "m/13", "m/8", "m/0"], inkmation: ["k/s11", "k/p9", "k/s04", "k/p0", "k/zizi", "k/p6"], rove: ["t/12", "t/ticket", "t/13", "t/step-2", "t/route", "t/home"] };
// Where they lie before that: middle in % of the first screen, and size in % of its width. The words are in the middle.
const CLOUD = [["w/scenes-dark", 10, 17, 15], ["k/p0", 25.5, 13, 8], ["a/2", 41, 17, 14.5], ["t/route", 57, 10, 11], ["k/s11", 69, 21, 8], ["m/0", 81, 17, 10], ["t/13", 94, 9, 8.5], ["t/home", 4.5, 51, 5.5], ["m/8", 15.5, 54, 9], ["k/s04", 26.5, 42, 5], ["w/ring", 74.5, 51, 7], ["k/p6", 85, 58, 10], ["t/step-2", 95.5, 42, 5], ["k/zizi", 7, 87, 7.5], ["w/orbs", 24, 87, 14], ["m/13", 38, 80, 7.5], ["t/ticket", 48, 89, 5.5], ["w/phone-0", 57, 80, 5.5], ["k/p9", 67, 86, 9], ["t/12", 78, 91, 8], ["m/26", 95, 73, 6.5], ["w/desk-laptop", 90.5, 92, 9]];
const CLOUD_S = [["w/scenes-dark", 16, 9, 27], ["k/p6", 43, 13, 20], ["m/0", 68, 8, 17], ["t/home", 89, 14, 14], ["t/route", 16, 26, 25], ["k/s04", 40, 31, 13], ["w/phone-0", 62, 25, 12], ["m/13", 86, 34, 18], ["k/p0", 14, 71, 20], ["t/step-2", 37, 75, 13], ["m/8", 61, 70, 19], ["w/ring", 86, 69, 19], ["t/ticket", 12, 92, 15], ["w/orbs", 38, 92, 27], ["k/zizi", 68, 90, 18], ["m/26", 90, 87, 14]];
const LEAN = [-7, 5, -4, 6, -3, 0];

let dealt = false; // the pieces are dealt once, the first time one comes
function Home({ signal }) {
  main.innerHTML = `<div class="home"><div class="cloud" aria-hidden="true"></div><section class="hello"><h1 class="big">Vivek Sagar designs brands, magazines, motion and apps.</h1></section>
    <section class="piles" aria-label="Projects">${NAMES.map((n) => `<a href="/${n}/" data-pile="${n}"><i></i><h2>${WORK[n].name}</h2><p>${WORK[n].short}</p></a>`).join("")}</section></div>
    <section class="also"><p class="big">I’m a visual designer in Delhi, studying design at NSUT. <a class="line" href="/about/">About me</a></p><a class="big" href="/everything/"><span class="line">See all ${PIECES.length} pieces</span> <span class="quiet">on one wall</span></a></section>`;
  const home = $(".home"), layer = $(".cloud"), hello = $(".hello"), words = $("h1", hello), boxes = Object.fromEntries($$(".piles a").map((a) => [a.dataset.pile, { a, box: $("i", a), open: 0, to: 0 }]));
  const wide = !narrow.matches, places = new Map((wide ? CLOUD : CLOUD_S).map(([f, ...at]) => [f, at])), cards = [];
  for (const n of NAMES) { const pile = HEAPS[n].filter((f) => places.has(f)); pile.forEach((f, i) => {
    const p = BY[f], img = Object.assign(new Image(), { src: small(f), alt: "", className: isEdge(p) ? "edge" : "" });
    layer.append(img);
    cards.push({ f, p, img, n, i, up: pile.length - 1 - i, at: places.get(f), lean: i === pile.length - 1 ? 0 : LEAN[i % 6], late: ((cards.length * 7) % 11) / 11 });
  }); }
  let W, H, end, p = 0, t = dealt || still.matches ? 1 : 0, last = 0, frame = 0, mx = 0, my = 0, gx = 0, gy = 0;
  const measure = () => {
    W = home.clientWidth; H = hello.offsetHeight;
    const top = home.getBoundingClientRect().top;
    for (const n of NAMES) { const r = boxes[n].box.getBoundingClientRect(); Object.assign(boxes[n], { x: r.left - home.getBoundingClientRect().left + r.width / 2, y: r.top - top + r.height / 2, size: r.width }); }
    end = Math.max(1, Math.min(document.documentElement.scrollHeight - innerHeight, boxes.rybbon.y - innerHeight * .5));
    for (const c of cards) { // each keeps its shape; all have about the same area on the pile
      const s = Math.min(boxes[c.n].size * .8 / Math.sqrt(c.p.w * c.p.h), boxes[c.n].size / c.p.w, boxes[c.n].size * 1.04 / c.p.h) * (c.p.k === "Stickers" || c.p.k === "Details" ? .72 : 1);
      c.w = c.p.w * s; c.h = c.p.h * s; c.img.style.width = `${c.w}px`; c.img.style.height = `${c.h}px`;
    }
  };
  const goal = () => clamp(scrollY / end);
  const paint = () => {
    for (const c of cards) {
      const pile = boxes[c.n], [cx, cy, cw] = c.at, out = ease(clamp(t * 1.35 - c.late * .35)), k = ease(clamp(p * 1.3 - c.late * .3)), depth = (c.late - .5) * 26 * (1 - k);
      const s0 = cw / 100 * W / c.w, fan = pile.open * (c.up ? (c.i % 2 ? 1 : -1) * Math.ceil(c.up / 2) : 0);
      const x = mix(mix(W / 2, cx / 100 * W, out), pile.x + fan * pile.size * .105, k) + mx * depth, y = mix(mix(H / 2, cy / 100 * H, out), pile.y - pile.open * pile.size * .05 + Math.abs(fan) * pile.size * .012, k) + my * depth;
      const s = mix(mix(s0 * .8, s0, out), 1, k), turn = mix(mix(c.lean * 1.4, 0, out), c.lean + fan * 3.6, k);
      c.img.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${turn.toFixed(2)}deg) scale(${s.toFixed(4)}) translate(-50%,-50%)`;
    }
    home.style.setProperty("--names", clamp(p * 3 - 1.7).toFixed(3));
    words.style.opacity = (clamp(t * 2.6 - 1.6) * clamp(1 - p * 2.6)).toFixed(3);
  };
  const run = (now) => {
    const dt = Math.min(50, now - (last || now - 16)); last = now;
    const near = (a, b, ms, tiny) => (still.matches || Math.abs(b - a) < tiny ? b : a + (b - a) * (1 - Math.exp(-dt / ms)));
    if (t < 1) t = Math.min(1, t + dt / 1300);
    p = near(p, goal(), 95, .0004); mx = near(mx, gx, 220, .002); my = near(my, gy, 220, .002);
    let moving = t < 1 || p !== goal() || mx !== gx || my !== gy;
    for (const n of NAMES) { const b = boxes[n]; b.open = near(b.open, b.to, 130, .002); moving ||= b.open !== b.to; }
    paint();
    if (moving && !signal.aborted) frame = requestAnimationFrame(run); else frame = last = 0;
  };
  const go = () => { if (!signal.aborted) frame ||= requestAnimationFrame(run); };
  addEventListener("scroll", go, { signal, passive: true });
  new ResizeObserver((_, me) => { if (signal.aborted) return me.disconnect(); measure(); p = goal(); paint(); go(); }).observe(home);
  if (wide) addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse" || still.matches) return; gx = e.clientX / W * 2 - 1; gy = e.clientY / innerHeight * 2 - 1; go(); }, { signal, passive: true });
  for (const b of Object.values(boxes)) { const set = (to) => () => { b.to = to; go(); }; b.a.onpointerenter = (e) => { if (e.pointerType === "mouse") set(1)(); }; b.a.onpointerleave = set(0); b.a.onfocus = () => { if (b.a.matches(":focus-visible")) set(1)(); }; b.a.onblur = set(0); }
  const settle = () => { measure(); p = goal(); paint(); };
  if (!dealt && !still.matches) { layer.style.opacity = 0; settle(); Promise.race([Promise.all(cards.map((c) => c.img.decode().catch(() => {}))), new Promise((ok) => setTimeout(ok, 2500))]).then(() => { if (signal.aborted) return; layer.style.opacity = ""; layer.animate([{ opacity: 0 }, { opacity: 1 }], 200); dealt = true; go(); }); }
  dealt ||= still.matches;
  return { settle, from: (n) => cards.find((c) => c.f === WORK[n]?.top)?.img };
}

const ORDERS = { Mixed: null, Project: "s", Colour: "c", Kind: "k" };
const KINDS = ["Posters", "Magazine", "Screens", "Stickers", "Passes", "Identity", "Details", "Photos"];
function Everything({ signal }) {
  let order = history.state?.order in ORDERS ? history.state.order : "Mixed";
  main.innerHTML = `<h1 class="skip">Everything</h1><div class="wall-head" role="group" aria-label="Order">${Object.keys(ORDERS).map((o) => `<button type="button" aria-pressed="${o === order}">${o}</button>`).join("")}<span>${PIECES.length} pieces</span></div><div class="wall"></div>`;
  const wall = $(".wall"), mixed = PIECES.map((p, i) => [((i * 61) % 103 * 37) % 103, p]).sort((a, b) => a[0] - b[0]).map(([, p]) => p);
  const tiles = new Map(mixed.map((p) => { const b = Object.assign(document.createElement("button"), { type: "button", innerHTML: `<img src="${small(p.f)}" alt="${WORK[p.s].name}: ${p.n}" decoding="async"${isEdge(p) ? ' class="edge"' : ""}>` }); b.dataset.open = p.i; return [p, b]; }));
  wall.append(...tiles.values());
  const lay = () => {
    const W = wall.clientWidth, gap = W < 600 ? 8 : 14, row = clamp(W * .1, 92, 190), key = ORDERS[order];
    const groups = key === "s" ? NAMES.map((n) => [WORK[n].name, mixed.filter((p) => p.s === n).sort((a, b) => KINDS.indexOf(a.k) - KINDS.indexOf(b.k) || a.i - b.i)]) : key === "k" ? KINDS.map((k) => [k, PIECES.filter((p) => p.k === k)]) : [["", key ? [...PIECES].sort((a, b) => a.c - b.c) : mixed]];
    let y = 0; $$("h2", wall).forEach((h) => h.remove()); const seq = [];
    for (const [name, all] of groups) {
      if (name) { const h = document.createElement("h2"); h.innerHTML = `${name}<small>${all.length}</small>`; h.style.top = `${y}px`; wall.append(h); if (!still.matches) h.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 350, fill: "backwards" }); y += 38; }
      for (let i = 0; i < all.length;) { // rows that fill the width; the last one keeps its height
        let j = i, sum = 0; while (j < all.length && sum * row + (j - i - 1) * gap < W) sum += clamp(all[j].w / all[j].h, .4, 2.6), j++;
        const all_h = (W - (j - i - 1) * gap) / sum, h = j === all.length && all_h > row * 1.1 ? Math.min(row, all_h) : all_h; let x = 0;
        for (; i < j; i++) { const w = clamp(all[i].w / all[i].h, .4, 2.6) * h; Object.assign(tiles.get(all[i]).style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }); seq.push(tiles.get(all[i])); x += w + gap; }
        y += h + gap;
      }
      y += name ? 46 : 0;
    }
    wall.style.height = `${y}px`; wall.order = seq;
  };
  let wide = 0;
  new ResizeObserver((_, me) => { if (signal.aborted) return me.disconnect(); if (wall.clientWidth !== wide) { wide = wall.clientWidth; lay(); wall.append(...wall.order); } }).observe(wall);
  $(".wall-head").onclick = ({ target }) => {
    if (!(target.textContent in ORDERS) || target.textContent === order) return;
    order = target.textContent; history.replaceState({ ...history.state, order }, "");
    for (const b of $$(".wall-head button")) b.setAttribute("aria-pressed", b === target);
    const old = new Map([...tiles.values()].map((b) => [b, b.getBoundingClientRect()]));
    scrollTo(0, 0); lay();
    const now = new Map([...tiles.values()].map((b) => [b, b.getBoundingClientRect()]));
    wall.append(...wall.order); // so that Tab goes the same way as the eye
    if (still.matches) return;
    for (const [b, a] of old) { const z = now.get(b); if ((a.bottom < 0 || a.top > innerHeight) && (z.bottom < 0 || z.top > innerHeight)) continue; // only what is seen moves
      const from = (r) => clamp(r.top, -300, innerHeight + 300);
      b.animate([{ transform: `translate(${a.left - z.left}px,${from(a) - from(z) + (from(z) - z.top)}px) scale(${a.width / z.width},${a.height / z.height})`, transformOrigin: "0 0" }, { transform: `translate(0,${from(z) - z.top}px)`, transformOrigin: "0 0" }], { duration: 850, easing: EASE, delay: clamp(z.left / innerWidth) * 90, fill: "backwards" }); }
  };
  wide = wall.clientWidth; lay(); wall.append(...wall.order);
  return {};
}

function Project({ signal, name }) {
  const w = WORK[name], next = NAMES[(NAMES.indexOf(name) + 1) % NAMES.length], heap = HEAPS[next].filter((f) => !isClear(BY[f]));
  const id = (t) => t.toLowerCase().replace(/ /g, "-");
  main.innerHTML = `<article class="project"><header class="tell"><h1><img src="/l/${name}.svg" alt="${w.name}"></h1><p>${w.about}</p><dl>${Object.entries(w.facts).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>${w.link ? `<a class="line" href="${w.link[0]}" target="_blank" rel="noopener">${w.link[1]}</a>` : ""}<nav aria-label="On this page">${Object.keys(w.chapters).map((t) => `<a href="#${id(t)}">${t}</a>`).join("")}</nav></header>
    <div>${w.lead()}${Object.entries(w.chapters).map(([t, [p, html]]) => `<section class="chapter" id="${id(t)}"><h2>${t}</h2>${p ? `<p>${p}</p>` : ""}${html}</section>`).join("")}</div></article>
    <a class="next" href="/${next}/" data-pile="${next}"><i aria-hidden="true">${[heap.at(-2), heap.at(-3), WORK[next].top].map((f) => `<img src="${small(f)}" alt="" loading="lazy" width="${BY[f].w}" height="${BY[f].h}">`).join("")}</i><p class="quiet">Next</p><h2>${WORK[next].name}</h2></a>`;
  const parts = $$(".chapter"), links = $$(".tell nav a");
  const mark = () => { const at = parts.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * .45); links.forEach((a, i) => (i === at ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))); };
  addEventListener("scroll", mark, { signal, passive: true });
  $(".tell nav").onclick = (e) => { const a = e.target.closest("a"); if (!a) return; e.preventDefault(); $(a.hash).scrollIntoView({ behavior: still.matches ? "auto" : "smooth" }); };
  if (name === "rybbon") App($(".app"), signal);
  if (name === "amplify") Deck($(".deck"), signal);
  if (name === "inkmation") Board($(".board"));
  const range = $(".versus input"); if (range) range.oninput = () => range.parentNode.style.setProperty("--at", `${range.value}%`);
  return { lead: () => $("[data-lead] img") ?? $(".sheets [data-front]") };
}
/** Rybbon itself, with two made-up computers in it. It loads when one comes near, and rests while out of sight. */
function App(place, signal) {
  const frame = Object.assign(document.createElement("iframe"), { title: "Rybbon, running on this page with two made-up computers" });
  let near = false, scale = 1; place.append(frame);
  const tell = () => frame.contentDocument?.readyState === "complete" && frame.contentWindow.demo?.seen(near, scale);
  const sized = new ResizeObserver(() => { const wide = place.clientWidth, across = wide < 600 ? wide : Math.max(1400, wide); scale = wide / across; Object.assign(frame.style, { width: `${across}px`, height: `${place.clientHeight / scale}px`, transform: `scale(${scale})` }); tell(); });
  const seen = new IntersectionObserver((all) => { near = all.at(-1).isIntersecting; if (near && !frame.src) frame.src = "/app/demo/index.html"; tell(); }, { rootMargin: "300px" });
  frame.onload = tell; sized.observe(place); seen.observe(place);
  signal.addEventListener("abort", () => { sized.disconnect(); seen.disconnect(); });
}
/** The spreads of Amplify on a stack. The front one is lifted off, and goes to the back. */
function Deck(place, signal) {
  const box = $(".sheets", place), out = $("output", place), [back, forth] = $$(".turn button", place), N = 18, DEEP = 4;
  let at = 0, busy = null;
  const rest = (d) => ({ transform: `translateY(${-d * 3.1}%) scale(${1 - d * .045})`, opacity: d < DEEP ? 1 : 0 });
  const sheet = (n, d) => { const p = BY[`a/${n}`], b = Object.assign(document.createElement("button"), { type: "button", tabIndex: d ? -1 : 0, innerHTML: `<img src="${full(p.f)}" alt="${p.n}" width="2400" height="1697">` }); b.style.backgroundImage = `url(${small(p.f)})`; Object.assign(b.style, rest(d), { zIndex: 10 - d }); if (d) b.setAttribute("aria-hidden", true); else b.dataset.front = ""; return b; };
  const draw = () => { box.replaceChildren(...Array.from({ length: DEEP + 1 }, (_, d) => sheet((at + d) % N, d))); out.textContent = `${BY[`a/${at}`].n}, ${at + 1} of ${N}`; };
  const turn = (by) => {
    if (busy) { busy.forEach((a) => a.finish()); }
    const old = [...box.children];
    if (still.matches) { at = (at + by + N) % N; return draw(); }
    const away = { transform: "translate(-5%, -86%) rotate(-5deg)", opacity: 0 }, how = { duration: 620, easing: EASE, fill: "both" };
    let moves;
    if (by > 0) { old[0].style.zIndex = 20; moves = old.map((b, d) => b.animate(d ? [rest(d), rest(d - 1)] : [rest(0), { ...away, opacity: 1, offset: .72 }, away], how)); }
    else { const one = sheet((at + N - 1) % N, 0); one.style.zIndex = 20; box.prepend(one); moves = [one.animate([away, { ...away, opacity: 1, offset: .2 }, rest(0)], how), ...old.map((b, d) => b.animate([rest(d), rest(d + 1)], how))]; }
    at = (at + by + N) % N; out.textContent = `${BY[`a/${at}`].n}, ${at + 1} of ${N}`;
    busy = moves; moves[0].onfinish = () => { if (busy === moves) { busy = null; const has = box.contains(document.activeElement); draw(); if (has) box.firstChild.focus({ preventScroll: true }); } };
  };
  back.onclick = () => turn(-1); forth.onclick = () => turn(1);
  let from = null;
  box.onpointerdown = (e) => { from = e.clientX; };
  box.onclick = (e) => { const d = e.detail ? e.clientX - from : 0; turn(d > 30 ? -1 : 1); };
  box.addEventListener("pointercancel", () => { from = null; }, { signal });
  let x0 = 0, y0 = 0; box.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true, signal });
  box.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { e.preventDefault(); turn(dx < 0 ? 1 : -1); } }, { signal });
  addEventListener("keydown", (e) => { if ($("dialog[open]") || scrollY > innerHeight * .6) return; if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1); }, { signal });
  draw();
}
/** Stickers that a mouse can pick up and move. */
function Board(place) {
  let top = 6;
  place.onpointerdown = (e) => {
    const s = e.target.closest(".stick"); if (!s || e.pointerType !== "mouse") return;
    const r = place.getBoundingClientRect(), x = +s.style.getPropertyValue("--x"), y = +s.style.getPropertyValue("--y");
    s.setPointerCapture(e.pointerId); s.classList.add("held"); s.style.zIndex = ++top;
    s.onpointermove = (m) => { s.style.setProperty("--x", clamp(x + (m.clientX - e.clientX) / r.width * 100, 3, 97)); s.style.setProperty("--y", clamp(y + (m.clientY - e.clientY) / r.height * 100, 3, 97)); };
    s.onlostpointercapture = () => { s.classList.remove("held"); s.onpointermove = null; };
  };
}

function About() {
  const list = (name, lines, more = "") => `<section class="${more}"><h2>${name}</h2><ul>${lines.join("")}</ul></section>`, line = ([a, b, c]) => `<li><span>${a}</span>${b}<span>${c}</span></li>`;
  main.innerHTML = `<div class="about"><h1 class="big">Hi, I’m Vivek. I’m a visual designer in Delhi, studying design at NSUT. <span class="quiet">I design brands, magazines, motion and apps. I made <a href="/amplify/">Amplify</a>, a whole magazine, and <a href="/rybbon/">Rybbon</a>, a free app that makes a Mac and a Windows PC work as one.</span></h1><div class="rows">
    ${list("Skills", [["Visual design", "visual", "The cover of Rove", "rove"], ["Motion design", "motion", "Rybbon’s website", "rybbon"], ["Video editing", "", "Freelance since 2023"], ["Branding", "branding", "Inkmation, a creative event", "inkmation"], ["Typography", "typography", "Script against thin capitals, in Amplify", "amplify"], ["Layout design", "layout", "A spread from Amplify", "amplify"]].map(([n, p, t, to]) => `<li>${to ? `<a href="/${to}/">` : "<b>"}${n}<small>${t}</small>${p ? `<img src="/s/${p}.webp" alt="" loading="lazy">` : ""}${to ? "</a>" : "</b>"}</li>`), "skills")}
    ${list("Experience", [["2023–now", "Motion and video editor", "Freelance, Delhi"], ["2025–now", "Visual designer", "Tetrix, Delhi"]].map(line))}
    ${list("Education", [["2027", "B.Des.", "Netaji Subhas University of Technology"], ["2022", "Class XII", "St. Mary’s Christian School"]].map(line))}
    ${list("Interests", ["Music", "Movies", "New tech"].map((t) => `<li>${t}</li>`))}
    <section><h2>Tools</h2><ul class="kit">${["Figma", "After Effects", "Illustrator", "Photoshop", "Canva", "Claude"].map((t) => `<li><img src="/i/${t.toLowerCase().replace(" ", "-")}.svg" alt="">${t}</li>`).join("")}</ul></section></div></div>`;
  return {};
}
function Lost() {
  const at = [["s16", 22, 22, 24, -6], ["s10", 78, 20, 24, 5], ["s01", 12, 62, 22, 4], ["s07", 86, 60, 21, -5], ["s15", 34, 84, 24, 3], ["s13", 64, 86, 18, 6], ["s02", 50, 14, 22, -3]];
  main.innerHTML = `<div class="board lost"><p><span class="big">This page isn’t here.</span><a class="line" href="/">Go to the work</a></p>${at.map(([f, ...a]) => stick("k/" + f, ...a)).join("")}</div>`;
  Board($(".board")); return {};
}

/** One piece, large. It grows out of its place, and goes back into it. */
const viewer = document.body.appendChild(Object.assign(document.createElement("dialog"), { className: "viewer", innerHTML: '<div class="hold"></div><footer><p></p><button type="button">Previous</button><button type="button">Next</button><button type="button">Close</button></footer>' }));
let all = [], shown = 0;
const [prev, next, shut] = $$("button", viewer), hold = $(".hold", viewer);
const show = (n) => {
  shown = (n + all.length) % all.length;
  const p = PIECES[all[shown].dataset.open], img = Object.assign(new Image(), { alt: p.n, width: p.w, height: p.h });
  const fit = () => { const b = hold.getBoundingClientRect(), s = getComputedStyle(hold), W = b.width - 2 * parseFloat(s.paddingLeft), H = b.height - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom), k = Math.min(W / p.w, H / p.h, 1.25); img.style.width = `${p.w * k}px`; img.style.height = `${p.h * k}px`; };
  const here = location.pathname.split("/")[1] === p.s;
  $("p", viewer).innerHTML = `${p.n}${here ? "" : `<a href="/${p.s}/">${WORK[p.s].name}</a>`}`;
  if (!isClear(p)) img.style.background = `url(${small(p.f)}) center / 100% 100%`;
  img.src = isClear(p) && !p.big ? small(p.f) : full(p.f); if (isClear(p)) { const f = new Image(); f.src = full(p.f); f.decode().then(() => { img.src = f.src; }, () => {}); }
  hold.replaceChildren(img); fit(); viewer.fit = fit; return img;
};
const flip = (img, to, back) => { const a = to.getBoundingClientRect(), z = img.getBoundingClientRect(); const far = { transform: `translate(${a.left + a.width / 2 - z.left - z.width / 2}px,${a.top + a.height / 2 - z.top - z.height / 2}px) scale(${a.width / z.width},${a.height / z.height})` }; return img.animate(back ? [{ transform: "none" }, far] : [far, { transform: "none" }], { duration: 480, easing: EASE, fill: back ? "forwards" : "none" }); };
const pictureOf = (b) => $("img", b);
function open(b) {
  all = $$("[data-open]", b.closest(".wall, .project")); viewer.showModal(); document.documentElement.style.overflow = "hidden";
  const img = show(all.indexOf(b)); history.pushState({ ...history.state, viewer: true }, "");
  if (!still.matches) { flip(img, pictureOf(b)); viewer.animate([{ backgroundColor: "#0000" }, { backgroundColor: "#000" }], 350); $("footer", viewer).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 250, fill: "backwards" }); }
}
let closing = false;
async function close(fast) {
  if (!viewer.open || closing) return; closing = true;
  const b = all[shown], r = pictureOf(b).getBoundingClientRect();
  document.documentElement.style.overflow = "";
  if (!fast && !still.matches) {
    if (r.bottom < 0 || r.top > innerHeight) b.scrollIntoView({ block: "center" });
    $("footer", viewer).style.opacity = 0; viewer.style.background = "none"; pictureOf(b).style.visibility = "hidden";
    await flip(hold.firstChild, pictureOf(b), true).finished.catch(() => {});
    $("footer", viewer).style.opacity = viewer.style.background = ""; pictureOf(b).style.visibility = "";
  }
  viewer.close(); hold.replaceChildren(); closing = false; if (b.isConnected) b.focus({ preventScroll: true });
}
const leave = () => { if (history.state?.viewer) history.back(); else close(); };
prev.onclick = () => show(shown - 1); next.onclick = () => show(shown + 1); shut.onclick = hold.onclick = leave;
viewer.oncancel = (e) => { e.preventDefault(); leave(); };
viewer.onkeydown = (e) => { if (e.key === "ArrowRight") show(shown + 1); if (e.key === "ArrowLeft") show(shown - 1); };
{ let x = 0; hold.addEventListener("touchstart", (e) => { x = e.touches[0].clientX; }, { passive: true }); hold.addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 45) { e.preventDefault(); show(shown + (d < 0 ? 1 : -1)); } }); }
addEventListener("resize", () => viewer.open && viewer.fit?.());
document.addEventListener("click", (e) => { const b = e.target.closest?.("[data-open]"); if (b && !viewer.contains(b)) open(b); });

const TITLES = { "": "Vivek Sagar, visual designer in Delhi", everything: "Everything, Vivek Sagar", about: "About, Vivek Sagar" };
let page = null, ends = null, here = null;
function render(path) {
  ends?.abort(); ends = new AbortController();
  const name = path.split("/")[1], given = { signal: ends.signal, name };
  page = name === "" || name === "index.html" ? Home(given) : name === "everything" ? Everything(given) : name === "about" ? About(given) : WORK[name] ? Project(given) : Lost(given);
  here = name; document.title = TITLES[name] ?? (WORK[name] ? `${WORK[name].name}, Vivek Sagar` : "Not here, Vivek Sagar");
  for (const a of $$(".bar nav a")) if (a.pathname === "/" + name + (name ? "/" : "")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
}
/** From one page to another: the picture that was pressed grows into the next page, the rest fades. */
async function go(path, y = 0, pressed) {
  const was = here, to = path.split("/")[1], top = pressed && ($("img:last-child", pressed.querySelector("i")) ?? page?.from?.(to));
  const swap = () => { if (top) top.style.viewTransitionName = ""; render(path); if (y) main.style.minHeight = `${y + innerHeight}px`; scrollTo(0, y); main.style.minHeight = ""; page.settle?.(); const lead = top ? page.lead?.() : !to && WORK[was] ? page.from(was) : null; if (lead) { const r = lead.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) lead.style.viewTransitionName = "lead"; } return lead; };
  if (!document.startViewTransition || still.matches) return swap();
  if (top) top.style.viewTransitionName = "lead"; else if (!to && WORK[was]) { const l = page?.lead?.(); if (l && l.getBoundingClientRect().bottom > 0) l.style.viewTransitionName = "lead"; }
  const kind = to && WORK[to] ? to : was; document.documentElement.dataset.move = `${kind === "rybbon" ? "fade" : WORK[to] ? "open" : "shut"}${kind === "amplify" ? " left" : ""}`; // the same picture on both pages: only one of the two is shown, so nothing flickers
  let lead; const move = document.startViewTransition(() => { lead = swap(); });
  await move.finished.catch(() => {}); if (lead) lead.style.viewTransitionName = "";
}
history.scrollRestoration = "manual";
let keep = 0; addEventListener("scroll", () => { clearTimeout(keep); keep = setTimeout(() => { if (!viewer.open) history.replaceState({ ...history.state, y: scrollY }, ""); }, 120); }, { passive: true });
document.addEventListener("click", (e) => {
  const a = e.target.closest?.("a"); if (!a || a.target || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.origin !== location.origin || a.hash || /\.\w+$/.test(a.pathname)) return;
  e.preventDefault(); clearTimeout(keep);
  if (viewer.open) { close(true); history.replaceState({}, "", a.pathname); return go(a.pathname); }
  if (a.pathname === location.pathname) return scrollTo({ top: 0, behavior: still.matches ? "auto" : "smooth" });
  history.replaceState({ ...history.state, y: scrollY }, ""); history.pushState({}, "", a.pathname);
  go(a.pathname, 0, a.closest("[data-pile]")); main.focus({ preventScroll: true });
});
addEventListener("popstate", () => { if (viewer.open) return close(); if (history.state?.viewer) return history.back(); if (location.pathname.split("/")[1] !== here) go(location.pathname, history.state?.y ?? 0); });
if (history.state?.viewer) history.replaceState({ ...history.state, viewer: false }, "");
if (location.pathname === "/" && (WORK[location.hash.slice(1)] || location.hash === "#about")) history.replaceState({}, "", `/${location.hash.slice(1)}/`); // links to the site as it was before
render(location.pathname);
if (history.state?.y) { scrollTo(0, history.state.y); page.settle?.(); }
