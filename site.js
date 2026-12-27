"use strict";
{
const shot = (name, about) => `<figure><img src="w/${name}.webp" alt="${about}"></figure>`;
// A chapter of a project's page.
const part = (name, about) => `<div class="part"><h2>${name}</h2><p>${about}</p></div>`;
const WORK = {
  rybbon: { name: "Rybbon", kinds: ["Motion", "Visual", "Product"], about: "One mouse and keyboard for your Mac and PC. Sound, camera, files and whole screens cross over too.", link: '<a href="https://rybbon.app" target="_blank" rel="noopener">rybbon.app</a>', shots: [
    shot("desk", "Rybbon’s Desk page"), shot("sound-dark", "The Sound page"), shot("camera", "The Camera page"), shot("second-screen-dark", "A second screen on the Desk page"),
    part("Moving orbs", "Every computer is a ball of colour. It drifts while nothing happens and answers when sound plays or you press it. Try it."), '<div class="live"></div>', shot("scenes", "Orbs stand for scenes"),
    part("Sending files", "Drop a file and it becomes a ball that flies into the ring of the other computer, with its progress around it."), shot("files-dark", "The Files page, dark"), shot("files", "The Files page, light"),
    part("Website", "rybbon.app shows each feature by letting you use it: a tray that turns, a ring you scroll and computers you can move."), shot("website-dark", "The first screen of rybbon.app"), shot("website-parts", "Four parts of the website"),
    `<div class="phones">${["The website on a phone", "Sending files, on a phone", "Sharing sound, on a phone"].map((about, i) => `<div class="phone"><img src="w/phone-${i}.webp" alt="${about}"></div>`).join("")}</div>`,
    part("Icon", "The name is the icon: six round letters in one thick line."), '<div class="plate" style="background:#ff6b3d"><img src="w/icon.webp" alt="Rybbon’s icon"></div>', '<div class="plate" style="background:#a9ccff"><img src="w/icon.webp" alt=""></div>'] },
  amplify: { name: "Amplify", kinds: ["Motion", "Visual"], about: "A trend forecast magazine for spring and summer 2027, about dressing loud. Drag or press a page to turn it, or scroll down to see them all.", shots: ['<div class="mag"></div>', ...["Cover and contents", "Creative imagination", "Floral frenzy", "Botanical garden silhouettes", "Texture garden", "Fabric finds", "Hyper color pop", "Color riot", "Chromatic sculptures", "Tactile chromatics", "Fabrics for hyper color pop", "Dreamform exaggerations", "Abstract prints", "Abstracted contours", "Surreal fabric and unreal surfaces", "Jungle chaos", "Wild silhouettes", "Jungle fabric and untamed textures"]
    .map((about, i) => `<figure class="sheet"><img src="a/${i}.webp" width="2400" height="1697" loading="lazy" decoding="async" alt="${about}"></figure>`)] },
};
// The magazine's pages, front and back of each sheet. Two are plain red.
const PAGES = Array.from({ length: 38 }, (_, i) => (i === 1 || i === 37 ? null : `m/${i}.webp`));

const NAMES = Object.keys(WORK), TOTAL = NAMES.length;
// What floats on each slide. --i is the order in which things land, --r how they lie.
const window_ = (name, i, style) => `<div class="shot drop" style="--i:${i};${style}"><img src="w/${name}.webp" alt=""></div>`;
const page = (n, i, style) => `<img class="drop" src="m/${n}.webp" alt="" style="--i:${i};width:min(38cqw,52cqh);${style}">`;
const ART = {
  rybbon: window_("scenes", 0, "--r:-24deg;width:58cqw;left:22%;top:20%") + window_("sound-dark", 1, "--r:-18deg;width:58cqw;left:28%;top:24%") + window_("camera", 2, "--r:-12deg;width:58cqw;left:34%;top:29%") + window_("second-screen-dark", 3, "--r:-6deg;width:58cqw;left:40%;top:35%"),
  amplify: page(31, 0, "--r:-22deg;left:26%;top:12%") + page(23, 1, "--r:-9deg;left:34%;top:11%") + page(13, 2, "--r:5deg;left:43%;top:14%") + page(0, 3, "--r:16deg;left:52%;top:16%"),
};
const quiet = matchMedia("(prefers-reduced-motion: reduce)"), body = document.body;
const find = (what) => document.querySelector(what);
const slides = find(".slides"), piece = find(".piece"), menu = find(".menu"), list = find(".list"), cta = find(".cta"), title = find(".title");
let at = 0, here = "", magazine = null, playing = 0; // which slide is in front, and which project is open

slides.innerHTML = '<section class="slide hero"><h1 class="tagline">Designer</h1></section>'
  + NAMES.map((n) => `<section class="slide" aria-label="${WORK[n].name}"><div class="art">${ART[n]}</div><div class="words"><h2>${WORK[n].name}</h2><p>${WORK[n].about}</p></div></section>`).join("");
const all = [...slides.children];
find(".list ol").innerHTML = NAMES.map((n, i) => `<li><a href="#${n}"><span>0${i + 1}</span>${WORK[n].name}</a></li>`).join("");
find(".kinds").innerHTML = ["Motion", "Visual", "Product"].map((k) => `<li>${k}</li>`).join("");
menu.innerHTML = `<div class="hello"><a href="#rybbon">See my work<svg viewBox="0 0 48 40" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 15h28V2l18 18-18 18V25H1z"/></svg></a><h2>Designer</h2><div><p>I’m Vivek. I work on how things move, how they look and how they are built.</p><p>Rybbon is mine from the first idea to the app that people install.</p></div></div>
  <div class="three"><a href="#rybbon">See how Rybbon looks<img src="w/desk.webp" alt=""></a><a href="#amplify">Leaf through Amplify<img src="a/1.webp" alt=""></a><a href="https://rybbon.app" target="_blank" rel="noopener">Visit rybbon.app<img src="w/website-dark.webp" alt=""></a></div>
  <div class="low">${find(".cells").innerHTML.replace(/^.*<\/button>/s, "")}</div>`;

const clear = () => { for (const orb of [...Orb.all]) orb.remove(); };

/** What stands at the side belongs to the slide in front, or to the open project. */
function tell() {
  const n = here ? NAMES.indexOf(here) + 1 : at, kinds = n ? WORK[NAMES[n - 1]].kinds : ["Motion", "Visual", "Product"];
  [...list.querySelectorAll("li")].forEach((li, i) => li.setAttribute("aria-current", i + 1 === n));
  list.style.setProperty("--at", n);
  for (const k of document.querySelectorAll(".kinds li")) k.classList.toggle("on", kinds.includes(k.textContent));
  find(".big").textContent = n || TOTAL;
  find(".of").textContent = n ? `/${TOTAL}` : "";
  cta.textContent = here ? "Next" : "View";
  cta.setAttribute("aria-label", here ? "Next project" : n ? `View ${WORK[NAMES[n - 1]].name}` : "View the first project");
}

/** Bring a slide to the front. The old one goes back and the new one comes from in front, or the other way round. */
function slide(to, way = to > at ? 1 : -1) {
  to = (to + all.length) % all.length;
  if (to === at) return;
  const old = all[at], next = all[to];
  if (!next.classList.contains("on") && getComputedStyle(next).opacity < .02) { // it waits on the right side
    next.classList.add("now");
    next.classList.toggle("after", way > 0);
    next.classList.toggle("before", way < 0);
    next.offsetWidth;
    next.classList.remove("now");
  }
  old.classList.remove("on");
  old.classList.add(way > 0 ? "before" : "after");
  next.classList.remove("before", "after");
  next.classList.add("on");
  at = to;
  tell();
}
/** Open a project. The address says which one, so that Back works and a project can be sent to somebody. */
function open(part) {
  const change = () => {
    clear();
    magazine?.remove();
    magazine = null;
    if (!part && here) { all[at].classList.remove("on"); at = NAMES.indexOf(here) + 1; all.forEach((s, i) => { s.classList.remove("before", "after"); s.classList.toggle("on", i === at); }); }
    here = part;
    body.classList.toggle("page", !!part);
    body.classList.toggle("home", !part);
    piece.hidden = !part;
    piece.replaceChildren();
    document.title = part ? `${WORK[part].name}, Vivek Sagar` : "Vivek Sagar, designer";
    if (part) {
      const { name, kinds, about, link = "", shots } = WORK[part];
      piece.innerHTML = `<header><h1>${name}</h1><div class="facts"><p>${about}</p><ul>${kinds.map((k) => `<li>${k}</li>`).join("")}</ul>${link}</div></header><div class="shots">${shots.join("")}</div>`;
      const pages = piece.querySelector(".mag"), live = piece.querySelector(".live");
      if (pages) magazine = new Magazine(pages, PAGES, name, ease);
      if (live) [["ember", 4, 14, 44], ["violet", 42, -14, 32], ["teal", 61, 32, 50], ["pink", 36, 62, 25]].forEach(([look, left, top, width], i) => { // balls of colour that answer a press
        const orb = new Orb(7 + i * 19);
        orb.wear(look);
        orb.node.style.cssText += `;left:${left}%;top:${top}%;width:${width}%`;
        orb.node.onpointerdown = (e) => orb.press(e);
        live.append(orb.node);
      });
    }
    scrollTo(0, 0);
    tell();
  };
  if (document.startViewTransition && !quiet.matches && !body.classList.contains("open")) document.startViewTransition(change).ready.catch(() => {}); else change(); // a quicker press skips it
}

/** Slow, fast, slow: the curve of "ease-in-out". */
function ease(t) {
  let u = t;
  for (let i = 0; i < 6; i++) u -= (1.26 * u * (1 - u) ** 2 + 1.74 * u * u * (1 - u) + u ** 3 - t) / (1.26 * (1 - u) ** 2 + .96 * u * (1 - u) + 1.26 * u * u);
  return 3 * u * u * (1 - u) + u ** 3;
}

function show(on) {
  if (on === body.classList.contains("open")) return;
  if (on) { menu.hidden = false; menu.offsetWidth; }
  menu.classList.toggle("up", !on);
  body.classList.toggle("open", on);
  body.classList.toggle("still", on);
  title.setAttribute("aria-expanded", on);
  for (const n of [slides, piece, find(".side"), find(".logo")]) n.inert = on;
}
const stop = () => { clearInterval(playing); playing = 0; };
const step = (way) => { stop(); slide(at + way, way); };

document.addEventListener("click", (e) => {
  const link = e.target.closest("a[href^='#']");
  if (!link) return;
  const to = link.hash.slice(1), index = NAMES.indexOf(to) + 1;
  if (link.closest(".list") && !here) { e.preventDefault(); stop(); slide(index); return; } // the first press shows its slide
  if (!to) {
    e.preventDefault();
    if (here) { history.pushState(null, "", location.pathname); open(""); }
    if (link.matches(".logo") || !link.matches("[data-work]")) { stop(); slide(0); }
    show(false);
  } else if (to === here) { show(false); scrollTo(0, 0); }
  else if (body.classList.contains("open")) { location.hash = to; setTimeout(show, 60, false); }
});
cta.onclick = () => {
  if (here) location.hash = NAMES[(NAMES.indexOf(here) + 1) % TOTAL];
  else if (at) location.hash = NAMES[at - 1];
  else step(1);
};
title.onclick = find("[data-about]").onclick = () => show(!body.classList.contains("open"));
const read = () => { const to = location.hash.slice(1), part = WORK[to] ? to : ""; if (part !== here) { stop(); open(part); show(false); } };
addEventListener("hashchange", read);
addEventListener("popstate", read);

// One swipe or one notch of the wheel is one slide.
let last = 0, size = 0, rolled = 0, moved = 0;
slides.addEventListener("wheel", (e) => {
  if (e.ctrlKey) return;
  e.preventDefault();
  // The rest of a swipe only gets slower. Something faster, a while after the last slide, is a new one.
  const by = (e.deltaMode ? 16 : 1) * (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY), since = e.timeStamp - last;
  const speed = Math.abs(by) / Math.max(8, since), again = e.timeStamp - moved > 700 && (since > 140 || speed > size * 2.5 + .6 || (speed >= size && Math.abs(by) >= 100));
  last = e.timeStamp;
  size = again ? speed : Math.min(size, speed);
  if (again) rolled = 0;
  if (rolled === null) return;
  rolled += by;
  if (Math.abs(rolled) < 24) return;
  const way = Math.sign(rolled);
  rolled = null;
  moved = e.timeStamp;
  step(way);
}, { passive: false });
let held = null;
slides.addEventListener("pointerdown", (e) => { held = { x: e.clientX, y: e.clientY, art: e.target.closest(".art") }; });
addEventListener("pointerup", (e) => {
  const was = held;
  held = null;
  if (!was || here) return;
  const x = was.x - e.clientX, y = was.y - e.clientY, far = Math.abs(x) > Math.abs(y) ? x : y;
  if (Math.abs(far) > 36) step(Math.sign(far));
  else if (Math.hypot(x, y) < 6 && was.art) { stop(); cta.click(); }
});
addEventListener("pointercancel", () => { held = null; });
addEventListener("keydown", (e) => {
  if (e.key === "Escape") { if (body.classList.contains("open")) { show(false); title.focus(); } else if (here) { history.pushState(null, "", location.pathname); open(""); } }
  if (here || body.classList.contains("open") || e.metaKey || e.ctrlKey || e.altKey) return;
  const way = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
  if (way) { e.preventDefault(); if (!e.repeat) step(way); }
});

menu.classList.add("up");
body.className = "home";
all[0].classList.add("on");
tell();
read();
// It leafs through the projects by itself until somebody does something.
if (!here && !quiet.matches) playing = setInterval(() => { if (!document.hidden && !body.classList.contains("open")) slide(at + 1, 1); }, 7500);
}
