"use strict";
{
const shot = (name, about) => `<figure><img src="w/${name}.webp" alt="${about}"></figure>`;
const WORK = {
  app: { name: "Rybbon", kinds: ["Visual", "Product"], about: "One mouse and keyboard for your Mac and PC. Sound, camera, files and whole screens cross over too.", first: shot("desk", "Rybbon’s Desk page"), more: [shot("sound-dark", "The Sound page"), shot("camera", "The Camera page"), shot("second-screen-dark", "A second screen on the Desk page"), shot("scenes", "The Scenes page")] },
  orbs: { name: "Moving orbs", kinds: ["Motion", "Visual"], about: "Every computer in Rybbon is a ball of colour. It drifts while nothing happens and answers when sound plays or you press it. Try it.", first: '<div class="live"></div>', more: [shot("scenes", "Orbs stand for scenes")] },
  files: { name: "Sending files", kinds: ["Motion", "Product"], about: "Drop a file and it becomes a ball that flies into the ring of the other computer, with its progress around it.", first: shot("files-dark", "The Files page, dark"), more: [shot("files", "The Files page, light")] },
  site: { name: "Website", kinds: ["Motion", "Visual", "Product"], about: "rybbon.app shows each feature by letting you use it: a tray that turns, a ring you scroll and computers you can move.", first: shot("website-dark", "The first screen of rybbon.app"), more: [shot("website-parts", "Four parts of the website"), shot("website-phone", "The website on phones")] },
  look: { name: "Icon", kinds: ["Visual"], about: "One rounded stroke makes the first letter of Rybbon.", first: '<div class="plate" style="background:#ff6b3d"><img src="w/icon.png" alt="Rybbon’s icon"></div>', more: ['<div class="plate" style="background:#a9ccff"><img src="w/icon.png" alt=""></div>'] },
};
const KINDS = ["app","orbs","files","site","app","orbs","files","site","app","orbs","look","app","orbs","app","site","orbs","app","look","files","app","orbs","site","app","app"];
const stage = document.querySelector(".stage"), ring = document.querySelector(".ring"), caption = document.querySelector(".about-it"), piece = document.querySelector(".piece");
const links = [...document.querySelectorAll("[data-go]")], filters = [...document.querySelectorAll("[data-kind]")], quiet = matchMedia("(prefers-reduced-motion: reduce)");
const TILT = -19, REST = .055; // how far it leans, and degrees each frame when nobody touches it
let spin = 0, speed = REST, up = null, here = "", kind = null, held = null;

const cards = [...KINDS, ...KINDS].map((part, i) => {
  const face = Object.assign(new Image(), { className: "face", src: `c/${i % KINDS.length}.webp`, alt: "", draggable: false });
  const card = { part, node: document.createElement("div"), face, at: 0, out: false };
  card.node.className = "card";
  card.node.append(face);
  card.node.onpointerenter = (e) => { if (!held && e.pointerType === "mouse") raise(card); };
  ring.append(card.node);
  return card;
});

/** Give those that are shown an equal place in the ring. */
function settle() {
  const wide = stage.clientWidth, small = wide < 700;
  ring.style.setProperty("--far", Math.min(wide * (small ? .36 : .345), innerHeight * .60) + "px");
  ring.style.setProperty("--w", Math.min(wide * (small ? .22 : .155), innerHeight * .235) + "px");
  const shown = cards.filter((c) => !c.out);
  shown.forEach((c, i) => { c.at = (i * 360) / shown.length; });
  for (const c of cards) {
    c.node.classList.toggle("out", c.out);
    c.node.style.setProperty("--at", c.at + "deg");
    c.node.style.transform = `rotateY(${c.at}deg) translateZ(var(--far)) rotateY(90deg)`;
  }
}

/** Bring one out of the ring. */
function raise(card) {
  if (up === card) return;
  if (up) up.face.style.transform = "";
  up = card;
  caption.classList.toggle("idle", !card);
  caption.children[0].textContent = card ? WORK[card.part].name : "Drag to turn the ring. Press a card to open it.";
  caption.children[1].textContent = card ? WORK[card.part].kinds.join(", ") : "";
  if (card) face(card);
}
/** It stands in the middle of the ring, upright and towards us. */
function face({ face, at }) {
  const turn = ((((-90 - at - spin) % 360) + 540) % 360) - 180, back = -90;
  face.style.transform = `rotateY(${back}deg) translateZ(calc(var(--far) * -1)) rotateY(${turn - back}deg) translateY(${face.clientHeight * -.62}px) rotateX(${-TILT}deg) scale(var(--big))`;
}
/** The card of that work which is nearest to us. */
const nearest = (part) => cards.filter((c) => c.part === part && !c.out).sort((a, b) => Math.cos(((b.at + spin) * Math.PI) / 180) - Math.cos(((a.at + spin) * Math.PI) / 180))[0] || null;

function frame() {
  if (!stage.hidden && !document.hidden) {
    speed += ((up || held || quiet.matches ? 0 : REST) - speed) * (up ? .2 : .04);
    if (Math.abs(speed) > .002) {
      spin = (spin + speed) % 360;
      if (up) face(up);
    }
    ring.style.transform = `rotateX(${TILT}deg) rotateY(${spin}deg)`;
  }
  requestAnimationFrame(frame);
}

/** Open a piece of work, or the ring again. */
function go(part) {
  if (part === here) { if (!part) choose(null); return; }
  const from = WORK[part] && !here ? (up?.part === part ? up : nearest(part)) : null;
  if (from) from.face.style.viewTransitionName = "piece";
  const change = () => {
    if (from) from.face.style.viewTransitionName = "";
    here = part;
    stage.hidden = Boolean(part);
    piece.hidden = !part;
    raise(null);
    fill(part);
    for (const a of links) a.setAttribute("aria-current", a.dataset.go === part && Boolean(part));
    scrollTo(0, part && innerWidth <= 860 ? piece.offsetTop : 0);
  };
  if (document.startViewTransition && !quiet.matches) document.startViewTransition(change); else change();
}
function fill(part) {
  for (const orb of [...Orb.all]) orb.remove();
  if (!part) return piece.replaceChildren();
  if (part === "me") {
    piece.innerHTML = '<div class="me"><p>I’m Vivek. I work on how things move, how they look and how they are built.</p><p>Rybbon is mine from the first idea to the app that people install.</p></div>';
    return;
  }
  const { name, kinds, about, first, more } = WORK[part], order = Object.keys(WORK), next = order[(order.indexOf(part) + 1) % order.length];
  piece.innerHTML = `<header><p>${about}</p><dl><h1>${name}</h1>${kinds.length ? `<dt>Category.</dt><dd>${kinds.join(", ")}</dd>` : ""}${part === "app" ? "" : "<dt>Project.</dt><dd>Rybbon</dd>"}</dl></header><div class="shots">${first}${more.join("")}</div><div class="next"><button data-to="">All work</button><button data-to="${next}">${WORK[next].name}</button></div>`;
  piece.querySelector(".shots").firstElementChild.classList.add("first");
  const live = piece.querySelector(".live");
  if (live) [["ember", 4, 14, 44], ["violet", 42, -14, 32], ["teal", 61, 32, 50], ["pink", 36, 62, 25]].forEach(([look, left, top, width], i) => {
    const orb = new Orb(7 + i * 19);
    orb.wear(look);
    orb.node.style.cssText += `;left:${left}%;top:${top}%;width:${width}%`;
    orb.node.onpointerdown = (e) => orb.press(e);
    live.append(orb.node);
  });
}
piece.onclick = (e) => { const to = e.target.closest("[data-to]"); if (to) go(to.dataset.to); };

/** Only one kind of work: the others leave the ring, and it closes up again. */
function choose(next) {
  kind = next;
  for (const f of filters) f.setAttribute("aria-pressed", f.dataset.kind === kind);
  for (const c of cards) c.out = Boolean(kind) && !WORK[c.part].kinds.includes(kind);
  raise(null);
  settle();
}
for (const f of filters) f.onclick = () => {
  const next = kind === f.dataset.kind ? null : f.dataset.kind;
  if (here) go("");
  choose(next);
};
for (const a of links) {
  a.onclick = () => go(a.dataset.go);
  a.onpointerenter = () => { if (!here && WORK[a.dataset.go]) raise(nearest(a.dataset.go)); };
  a.onpointerleave = () => { if (!here) raise(null); };
}

stage.onpointerdown = (e) => { held = { x: e.clientX, last: e.clientX, card: cards.find((c) => c.node === e.target.closest(".card")), far: 0 }; };
addEventListener("pointermove", (e) => {
  if (!held) { if (up && e.target instanceof Element && e.target.closest(".stage") && !e.target.closest(".card")) raise(null); return; }
  held.far = Math.max(held.far, Math.abs(e.clientX - held.x));
  if (held.far < 6) return;
  if (up) raise(null);
  stage.classList.add("held");
  speed = (e.clientX - held.last) * .16;
  held.last = e.clientX;
});
addEventListener("pointerup", () => {
  const was = held;
  held = null;
  stage.classList.remove("held");
  if (was && was.far < 6 && was.card) go(was.card.part);
});
addEventListener("pointercancel", () => { held = null; stage.classList.remove("held"); });
stage.addEventListener("wheel", (e) => { raise(null); speed += Math.max(-3, Math.min(3, (e.deltaY + e.deltaX) * .012)); }, { passive: true });
addEventListener("resize", settle);

// All cards lie on one pile and fan out into the ring.
settle();
const places = cards.map((c) => c.node.style.transform);
if (!quiet.matches) {
  for (const c of cards) { c.node.style.transition = "none"; c.node.style.transform = "rotateY(-60deg) translateZ(var(--far)) rotateY(90deg)"; }
  ring.offsetWidth;
  setTimeout(() => cards.forEach((c, i) => { c.node.style.transition = ""; c.node.style.transform = places[i]; }), 350);
}
raise(cards[0]); raise(null);
requestAnimationFrame(frame);
}
