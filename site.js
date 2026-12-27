"use strict";
{
const shot = (name, about) => `<figure><img src="w/${name}.webp" alt="${about}"></figure>`;
const WORK = {
  app: { name: "Rybbon", own: true, kinds: ["Visual", "Product"], about: "One mouse and keyboard for your Mac and PC. Sound, camera, files and whole screens cross over too.", first: shot("desk", "Rybbon’s Desk page"), more: [shot("sound-dark", "The Sound page"), shot("camera", "The Camera page"), shot("second-screen-dark", "A second screen on the Desk page"), shot("scenes", "The Scenes page")] },
  orbs: { name: "Moving orbs", kinds: ["Motion", "Visual"], about: "Every computer in Rybbon is a ball of colour. It drifts while nothing happens and answers when sound plays or you press it. Try it.", first: '<div class="live"></div>', more: [shot("scenes", "Orbs stand for scenes")] },
  files: { name: "Sending files", kinds: ["Motion", "Product"], about: "Drop a file and it becomes a ball that flies into the ring of the other computer, with its progress around it.", first: shot("files-dark", "The Files page, dark"), more: [shot("files", "The Files page, light")] },
  site: { name: "Website", kinds: ["Motion", "Visual", "Product"], about: "rybbon.app shows each feature by letting you use it: a tray that turns, a ring you scroll and computers you can move.", first: shot("website-dark", "The first screen of rybbon.app"), more: [shot("website-parts", "Four parts of the website"), shot("website-phone", "The website on phones")] },
  look: { name: "Icon", kinds: ["Visual"], about: "One rounded stroke makes the first letter of Rybbon.", first: '<div class="plate" style="background:#ff6b3d"><img src="w/icon.png" alt="Rybbon’s icon"></div>', more: ['<div class="plate" style="background:#a9ccff"><img src="w/icon.png" alt=""></div>'] },
  mag: { name: "Amplify", own: true, kinds: ["Motion", "Visual"], about: "A trend forecast magazine for spring and summer 2027, about dressing loud. Drag or press a page to turn it, or scroll down to see them all.", first: '<div class="mag"></div>', more: ["Cover and contents", "Creative imagination", "Floral frenzy", "Botanical garden silhouettes", "Texture garden", "Fabric finds", "Hyper color pop", "Color riot", "Chromatic sculptures", "Tactile chromatics", "Fabrics for hyper color pop", "Dreamform exaggerations", "Abstract prints", "Abstracted contours", "Surreal fabric and unreal surfaces", "Jungle chaos", "Wild silhouettes", "Jungle fabric and untamed textures"]
    .map((about, i) => `<figure class="sheet"><img src="a/${i}.webp" width="2400" height="1697" loading="lazy" decoding="async" alt="${about}"></figure>`) },
};
// The magazine's pages, front and back of each sheet. Two are plain red.
const PAGES = Array.from({ length: 38 }, (_, i) => (i === 1 || i === 37 ? null : `m/${i}.webp`));
// Which work each picture in c/ shows, and the order they stand in around the ring.
const SHOWS = ["app","orbs","files","site","app","orbs","files","site","app","orbs","look","app","orbs","app","site","orbs","app","look","files","site","orbs","mag","mag","mag","mag","mag","mag"];
const ORDER = [0, 1, 21, 2, 3, 4, 5, 22, 6, 7, 8, 9, 23, 10, 11, 12, 24, 13, 14, 15, 16, 25, 17, 18, 19, 26, 20];
const stage = document.querySelector(".stage"), ring = document.querySelector(".ring"), preview = document.querySelector(".preview"), piece = document.querySelector(".piece");
const links = [...document.querySelectorAll("[data-go]")], filters = [...document.querySelectorAll("[data-kind]")], quiet = matchMedia("(prefers-reduced-motion: reduce)");
const COUNT = 63, SPIN = 720, SPIN_TIME = 2000;
// Where the eye is, counted in its own distance from the ring, how it moves with the pointer, and sizes in pixels for a window 900 high.
const EYE = { high: .408, far: .914, lean: .096, back: .045, turn: 2.72 }, AWAY = Math.hypot(EYE.high, EYE.far), RADIUS = 351.2, SEEN = 891;
let turn = 0, goal = 0, started = 0, room = 1, here = "", kind = null, held = null, drawn = "", magazine = null;
const eye = { x: 0, y: 0 }, pointer = { x: 0, y: 0 };

const cards = Array.from({ length: COUNT }, (_, i) => {
  const card = Object.assign(new Image(), { className: "card", alt: "", draggable: false });
  ring.append(card);
  show(card, i);
  card.onpointerenter = (e) => { if (!held && e.pointerType === "mouse") look(card.part, card.src); };
  card.onpointerleave = () => look(null);
  return card;
});
/** Give a card the next picture of the kind of work that is chosen. */
function show(card, i) {
  const fit = ORDER.filter((n) => !kind || WORK[SHOWS[n]].kinds.includes(kind)), n = fit[i % fit.length];
  card.part = SHOWS[n];
  card.src = `c/${n}.webp`;
}

/** Put a card in its place. Its picture is turned over on the right half, so words never read backwards. */
function stand(card, i) {
  card.style.transform = `rotateY(${(i * 360) / COUNT}deg) translateZ(${RADIUS * room}px) rotateY(90deg) scale(${card.right ? -.6 : .6}, .6)`;
}

/** The ring grows with the height of the window, as far as the width allows. */
function settle() {
  const unit = Math.min(innerHeight / 900, (stage.clientWidth * .938) / SEEN);
  stage.style.setProperty("--unit", unit);
  room = unit;
  cards.forEach(stand);
}

/** The small picture in the corner. */
function look(part, src) {
  preview.hidden = !part;
  if (!part) return;
  preview.children[0].src = src;
  preview.children[1].textContent = WORK[part].name;
}
const picture = (part) => cards.find((c) => c.part === part)?.src || `c/${SHOWS.indexOf(part)}.webp`;

/** Slow, fast, slow: the curve of "ease-in-out". */
function ease(t) {
  let u = t;
  for (let i = 0; i < 6; i++) u -= (1.26 * u * (1 - u) ** 2 + 1.74 * u * u * (1 - u) + u ** 3 - t) / (1.26 * (1 - u) ** 2 + .96 * u * (1 - u) + 1.26 * u * u);
  return 3 * u * u * (1 - u) + u ** 3;
}
let before = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const frames = Math.min(6, ((now - before) * 60) / 1000);
  before = now;
  if (stage.hidden) return;
  turn += (goal - turn) * (1 - .9 ** frames);
  for (const side of ["x", "y"]) eye[side] += (pointer[side] - eye[side]) * (1 - .92 ** frames);
  const left = started ? SPIN * (1 - ease(Math.min(1, (now - started) / SPIN_TIME))) : 0;
  const high = EYE.high + EYE.lean * eye.y, far = EYE.far + EYE.back * Math.abs(eye.x);
  const round = turn + left + EYE.turn * eye.x;
  const place = `scale3d(${Array(3).fill((AWAY / Math.hypot(high, far)).toFixed(5))}) rotateX(${((-Math.atan2(high, far) * 180) / Math.PI).toFixed(3)}deg) rotateY(${round.toFixed(3)}deg)`;
  if (place === drawn) return;
  ring.style.transform = drawn = place;
  cards.forEach((card, i) => { // a card changes halves when only its edge is seen
    const is = Math.sin(((round + (i * 360) / COUNT) * Math.PI) / 180) > 0;
    if (card.right !== is) { card.right = is; stand(card, i); }
  });
}
const spin = () => { if (!quiet.matches) started = performance.now(); };

/** Open a piece of work, or the ring again. */
function go(part) {
  if (part === here) { if (!part) choose(null); return; }
  const from = part && !here && !preview.hidden ? preview.children[0] : null; // the small picture grows into the big one
  if (from) from.style.viewTransitionName = "piece";
  const change = () => {
    if (from) from.style.viewTransitionName = "";
    here = part;
    stage.hidden = Boolean(part);
    piece.hidden = !part;
    look(null);
    fill(part);
    for (const a of links) {
      const on = Boolean(part) && a.dataset.go === part, row = a.closest("ul");
      a.setAttribute("aria-current", on);
      if (on && row) row.scrollLeft += a.getBoundingClientRect().left - 16; // on a phone the names stand in a row that is wider than the screen
    }
    scrollTo(0, part && innerWidth <= 860 ? piece.offsetTop : 0);
  };
  if (document.startViewTransition && !quiet.matches) document.startViewTransition(change); else change();
}
function fill(part) {
  for (const orb of [...Orb.all]) orb.remove();
  magazine?.remove();
  magazine = null;
  if (!part) return piece.replaceChildren();
  if (part === "me") {
    piece.innerHTML = '<div class="me"><p>I’m Vivek. I work on how things move, how they look and how they are built.</p><p>Rybbon is mine from the first idea to the app that people install.</p></div>';
    return;
  }
  const { name, own, kinds, about, first, more } = WORK[part], order = Object.keys(WORK), next = order[(order.indexOf(part) + 1) % order.length];
  piece.innerHTML = `<header><p>${about}</p><dl><h1>${name}</h1>${kinds.length ? `<dt>Category.</dt><dd>${kinds.join(", ")}</dd>` : ""}${own ? "" : "<dt>Project.</dt><dd>Rybbon</dd>"}</dl></header><div class="shots">${first}${more.join("")}</div><div class="next"><button data-to="">All work</button><button data-to="${next}">${WORK[next].name}</button></div>`;
  piece.querySelector(".shots").firstElementChild.classList.add("first");
  const pages = piece.querySelector(".mag"), live = piece.querySelector(".live");
  if (pages) magazine = new Magazine(pages, PAGES, name, ease);
  if (live) [["ember", 4, 14, 44], ["violet", 42, -14, 32], ["teal", 61, 32, 50], ["pink", 36, 62, 25]].forEach(([look, left, top, width], i) => {
    const orb = new Orb(7 + i * 19);
    orb.wear(look);
    orb.node.style.cssText += `;left:${left}%;top:${top}%;width:${width}%`;
    orb.node.onpointerdown = (e) => orb.press(e);
    live.append(orb.node);
  });
}
piece.onclick = (e) => { const to = e.target.closest("[data-to]"); if (to) go(to.dataset.to); };

/** Only one kind of work: the ring spins again, and the pictures change while it is fast. */
function choose(next) {
  if (kind === next) return;
  kind = next;
  for (const f of filters) f.setAttribute("aria-pressed", f.dataset.kind === kind);
  look(null);
  spin();
  const mine = kind;
  cards.forEach((card, i) => setTimeout(() => { if (kind === mine) show(card, i); }, quiet.matches ? 0 : 500 + i * 12));
}
for (const f of filters) f.onclick = () => {
  const next = kind === f.dataset.kind ? null : f.dataset.kind;
  if (here) go("");
  choose(next);
};
for (const a of links) {
  a.onclick = () => go(a.dataset.go);
  a.onpointerenter = (e) => { if (!here && WORK[a.dataset.go] && e.pointerType === "mouse") look(a.dataset.go, picture(a.dataset.go)); };
  a.onpointerleave = () => look(null);
}

stage.onpointerdown = (e) => { held = { from: e.clientX, goal, far: 0, card: e.target.closest(".card") }; };
addEventListener("pointermove", (e) => {
  const box = stage.getBoundingClientRect();
  if (e.pointerType === "mouse" && !quiet.matches && !stage.hidden) {
    pointer.x = Math.max(-1, Math.min(1, ((e.clientX - box.left) / box.width) * 2 - 1));
    pointer.y = Math.max(-1, Math.min(1, 1 - ((e.clientY - box.top) / box.height) * 2));
  }
  if (!held) return;
  held.far = Math.max(held.far, Math.abs(e.clientX - held.from));
  goal = held.goal + ((e.clientX - held.from) / box.width) * 360; // the whole width is one turn
});
addEventListener("pointerup", () => {
  const was = held;
  held = null;
  if (was && was.far < 6 && was.card) go(was.card.part);
});
addEventListener("pointercancel", () => { held = null; });
stage.addEventListener("wheel", (e) => { // a swipe to the side turns it too
  const side = Math.abs(e.deltaX) > Math.abs(e.deltaY);
  if (side && !e.ctrlKey) e.preventDefault();
  goal -= ((e.deltaMode ? 16 : 1) * (side ? e.deltaX : e.deltaY) * 180) / 1000 / Math.PI;
}, { passive: false });
addEventListener("resize", settle);

settle();
requestAnimationFrame(frame);
// Two turns that come to rest, as soon as the pictures are there.
Promise.all(cards.map((c) => c.decode().catch(() => {}))).then(() => { ring.hidden = false; spin(); });
}
