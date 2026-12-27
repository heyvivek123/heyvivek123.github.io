"use strict";
{
const shot = (name, about) => `<figure><img src="w/${name}.webp" alt="${about}"></figure>`;
// A chapter of a project's page.
const part = (name, about) => `<div class="part"><h2>${name}</h2><p>${about}</p></div>`;
const WORK = {
  rybbon: { name: "Rybbon", kinds: ["Motion", "Visual", "Product"], about: "One mouse and keyboard for your Mac and PC. Sound, camera, files and whole screens cross over too.", link: '<a href="https://rybbon.app" target="_blank" rel="noopener">rybbon.app</a>', shots: [
    shot("desk-dark", "Rybbon’s Desk page"), shot("camera-dark", "The Camera page"), shot("second-screen-dark", "A second screen on the Desk page"),
    part("Moving orbs", "Every computer is a ball of colour. It never stands still and never looks the same twice."), '<div class="live" role="img" aria-label="Balls of colour drifting around"></div>', shot("sound-dark", "The Sound page"), shot("scenes-dark", "Orbs stand for scenes"),
    part("Sending files", "Drop a file and it becomes a ball that flies into the ring of the other computer, with its progress around it."), shot("files-dark", "The Files page"),
    part("Website", "rybbon.app shows each feature by letting you use it: a tray that turns, a ring you scroll and computers you can move."), shot("website-dark", "The first screen of rybbon.app"), shot("website-parts-dark", "Four parts of the website"),
    `<div class="phones">${["The website on a phone", "Sending files, on a phone", "Sharing sound, on a phone"].map((about, i) => `<div class="phone"><img src="w/phone-${i}.webp" alt="${about}"></div>`).join("")}</div>`,
    part("Icon", "The name is the icon: six round letters in one thick line."), '<div class="plate"><img src="w/icon.webp" alt="Rybbon’s icon"></div>'] },
  amplify: { name: "Amplify", kinds: ["Motion", "Visual"], about: "A trend forecast magazine for spring and summer 2027, about dressing loud. Drag or press a page to turn it, or scroll down to see them all.", shots: ['<div class="mag"></div>', ...["Cover and contents", "Creative imagination", "Floral frenzy", "Botanical garden silhouettes", "Texture garden", "Fabric finds", "Hyper color pop", "Color riot", "Chromatic sculptures", "Tactile chromatics", "Fabrics for hyper color pop", "Dreamform exaggerations", "Abstract prints", "Abstracted contours", "Surreal fabric and unreal surfaces", "Jungle chaos", "Wild silhouettes", "Jungle fabric and untamed textures"]
    .map((about, i) => `<figure class="sheet"><img src="a/${i}.webp" width="2400" height="1697" loading="lazy" decoding="async" alt="${about}"></figure>`)] },
};
// The magazine's pages, front and back of each sheet. Two are plain red.
const PAGES = Array.from({ length: 38 }, (_, i) => (i === 1 || i === 37 ? null : `m/${i}.webp`));

// The pages by the colour of their paper. A pile never has the same one twice.
const COLOURS = { white: [2, 3, 4, 5, 7, 10, 11, 14, 15, 17, 20, 21, 22, 25, 27, 32, 33, 35, 36], blue: [6, 18, 23, 28, 29, 34], red: [8, 13, 26, 30], yellow: [9, 19, 24, 31] };

const NAMES = Object.keys(WORK), TOTAL = NAMES.length;
// The one thing on each slide: the project's main screen, or the magazine's pages in a pile.
const MAIN = { rybbon: '<img class="main" src="w/desk-dark.webp" alt="">', amplify: '<div class="pile"></div>' };
const quiet = matchMedia("(prefers-reduced-motion: reduce)"), body = document.body;
const find = (what) => document.querySelector(what);
const slides = find(".slides"), piece = find(".piece"), menu = find(".menu"), list = find(".list"), cta = find(".cta"), title = find(".title");
let at = 0, here = "", magazine = null, drifting = null, playing = 0; // which slide is in front, and which project is open

slides.innerHTML = '<section class="slide hero"><div><h1 class="tagline">Designer</h1></div></section>'
  + NAMES.map((n) => `<section class="slide" aria-label="${WORK[n].name}"><div>${MAIN[n]}<h2>${WORK[n].name}</h2></div></section>`).join("");
const all = [...slides.children], pile = find(".pile"), piled = [...slides.children].indexOf(pile.closest(".slide"));
find(".list ol").innerHTML = NAMES.map((n, i) => `<li><a href="#${n}"><span>0${i + 1}</span>${WORK[n].name}</a></li>`).join("");
find(".kinds").innerHTML = ["Motion", "Visual", "Product"].map((k) => `<li>${k}</li>`).join("");
menu.innerHTML = `<div class="hello"><a href="#rybbon">See my work<svg viewBox="0 0 48 40" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 15h28V2l18 18-18 18V25H1z"/></svg></a><h2>Designer</h2><div><p>I’m Vivek. I work on how things move, how they look and how they are built.</p><p>Rybbon is mine from the first idea to the app that people install.</p></div></div>
  <div class="three"><a href="#rybbon">See how Rybbon looks<img src="w/desk-dark.webp" alt=""></a><a href="#amplify">Leaf through Amplify<img src="a/1.webp" alt=""></a><a href="https://rybbon.app" target="_blank" rel="noopener">Visit rybbon.app<img src="w/website-dark.webp" alt=""></a></div>
  <div class="low">${find(".cells").innerHTML.replace(/^.*<\/button>/s, "")}</div>`;


let leaves = [], fresh = false; // how each page of the pile lands, and whether they still wait
/** Another pile: a page of each colour by chance and the cover on top, each lying its own way. */
function deal() {
  const any = () => Math.random() * 2 - 1, one = (from) => from.splice(Math.floor(Math.random() * from.length), 1)[0];
  const rest = Object.keys(COLOURS), last = one(rest.filter((c) => c !== "red")), colours = rest.filter((c) => c !== last); // the cover has a red edge, so the red page never lies right under it
  const names = [...[1, 2, 3].map(() => one(colours)), last].map((c) => PAGES[one([...COLOURS[c]])]).concat(PAGES[0]);
  for (const a of leaves) a.cancel();
  pile.innerHTML = names.map((name, i) => `<div class="leaf" style="--i:${i + 1};--x:${any()};--y:${any() * 5}%;--turn:${25 + any() * 15}deg"><img src="${name}" alt=""></div>`).join("");
  leaves = [...pile.querySelectorAll("img")].map((img, i) => {
    // From larger, turned and at one side to its place. It can be seen long before it lies still.
    const side = any() * 50, turned = any() * 10, frames = Array.from({ length: 41 }, (_, k) => {
      const at = 1 - (1 - k / 40) ** 3, rest = (1 - at) ** 3;
      return { opacity: Math.min(1, (at * 2) ** 3), transform: `translateX(${side * rest}%) rotate(${turned * rest}deg) scale(${1 + rest / 3})` };
    });
    const leaf = img.animate(frames, { duration: 1250, delay: i * 500, endDelay: (4 - i) * 500, fill: "both" });
    leaf.pause();
    return leaf;
  });
  fresh = true;
}
// A single picture rises from below while its slide comes closer.
const rises = all.map((s) => {
  const rise = s.querySelector(".main")?.animate([{ transform: "translateY(66.6%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 1500, easing: "cubic-bezier(.3333, 1, .6667, 1)", fill: "both" });
  rise?.pause();
  return rise;
});
/** What is on a slide comes in, or goes the way it came. */
function enter(index, on) {
  if (index === piled) { heap(on); return; }
  const rise = rises[index];
  if (!rise) return;
  if (!on) { rise.reverse(); return; }
  rise.playbackRate = 1;
  rise.currentTime = 0;
  if (quiet.matches) rise.finish(); else rise.play();
}
/** The pages land one after another, or go the way they came. */
async function heap(on) {
  if (!on) { if (!fresh) for (const a of leaves) a.reverse(); return; }
  if (!fresh) deal();
  const mine = leaves;
  await Promise.all([...pile.querySelectorAll("img")].map((img) => img.decode().catch(() => {})));
  if (mine !== leaves || at !== piled || here) return;
  fresh = false;
  for (const a of leaves) if (quiet.matches) a.finish(); else a.play();
}
// The pictures follow the pointer a little, the upper pages of the pile more than the lower ones.
const goal = { x: 0, y: 0 }, now = { x: 0, y: 0 };
let follows = 0;
const follow = () => {
  now.x += (goal.x - now.x) * .1;
  now.y += (goal.y - now.y) * .1;
  slides.style.setProperty("--mx", now.x.toFixed(4));
  slides.style.setProperty("--my", now.y.toFixed(4));
  follows = Math.hypot(goal.x - now.x, goal.y - now.y) > .001 ? requestAnimationFrame(follow) : 0;
};
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || quiet.matches || here) return;
  goal.x = e.clientX / innerWidth * 2 - 1;
  goal.y = e.clientY / innerHeight * 2 - 1;
  if (at) follows ||= requestAnimationFrame(follow);
});

/** Balls of colour that drift around a place, off its edges and off each other. Gives back what ends it. */
function drift(place) {
  const balls = [["ember", .2, .42, .3], ["violet", .47, .24, .2], ["teal", .77, .5, .36], ["pink", .46, .76, .16], ["green", .06, .86, .11]].map(([look, x, y, size], i) => {
    const orb = new Orb(7 + i * 19), way = i * 2.4 + .6;
    orb.wear(look);
    place.append(orb.node);
    return { orb, x, y, size, vx: Math.cos(way) * .035, vy: Math.sin(way) * .035 }; // everything is a part of the place's width
  });
  let last = 0, frame = 0;
  const step = (now) => {
    const wide = place.clientWidth, high = place.clientHeight / wide, passed = last ? Math.min(.05, (now - last) / 1000) : 0;
    last = now;
    balls.forEach((a, i) => {
      a.x += a.vx * passed;
      a.y += a.vy * passed;
      const r = a.size / 2;
      if (a.x < r) { a.x = r; a.vx = Math.abs(a.vx); } else if (a.x > 1 - r) { a.x = 1 - r; a.vx = -Math.abs(a.vx); }
      if (a.y < r) { a.y = r; a.vy = Math.abs(a.vy); } else if (a.y > high - r) { a.y = high - r; a.vy = -Math.abs(a.vy); }
      for (const b of balls.slice(i + 1)) {
        const dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy) || .001, over = r + b.size / 2 + .006 - far;
        if (over <= 0) continue;
        const nx = dx / far, ny = dy / far, ma = a.size ** 2, mb = b.size ** 2, all = ma + mb; // a large one gives way less
        a.x -= nx * over * mb / all; a.y -= ny * over * mb / all;
        b.x += nx * over * ma / all; b.y += ny * over * ma / all;
        const hit = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (hit > 0) { a.vx -= 2 * hit * mb / all * nx; a.vy -= 2 * hit * mb / all * ny; b.vx += 2 * hit * ma / all * nx; b.vy += 2 * hit * ma / all * ny; }
      }
      const speed = Math.hypot(a.vx, a.vy) || .001, calm = 1 + (.035 / speed - 1) * Math.min(1, passed); // back to the usual pace
      a.vx *= calm;
      a.vy *= calm;
    });
    for (const { orb, x, y, size } of balls) orb.node.style.cssText += `;width:${size * 100}%;transform:translate(${(x - size / 2) * wide}px,${(y - size / 2) * wide}px)`;
    if (!quiet.matches) frame = requestAnimationFrame(step);
  };
  const seen = new IntersectionObserver(([{ isIntersecting }]) => { // out of sight it costs nothing
    cancelAnimationFrame(frame);
    Orb.asleep = !isIntersecting;
    last = 0;
    if (isIntersecting) { Orb.go(); frame = requestAnimationFrame(step); }
  });
  seen.observe(place);
  return () => { seen.disconnect(); cancelAnimationFrame(frame); for (const { orb } of balls) orb.remove(); };
}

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
  enter(at, false);
  at = to;
  enter(at, true);
  tell();
}
/** Open a project. The address says which one, so that Back works and a project can be sent to somebody. */
function open(part) {
  const change = () => {
    magazine?.remove();
    drifting?.();
    drifting = null;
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
      const pages = piece.querySelector(".mag");
      const live = piece.querySelector(".live");
      if (live) drifting = drift(live);
      if (pages) magazine = new Magazine(pages, PAGES, name, ease);
    }
    if (part) deal(); else enter(at, true);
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
slides.addEventListener("pointerdown", (e) => { held = { x: e.clientX, y: e.clientY, main: e.target.closest(".main, .leaf") }; });
addEventListener("pointerup", (e) => {
  const was = held;
  held = null;
  if (!was || here) return;
  const x = was.x - e.clientX, y = was.y - e.clientY, far = Math.abs(x) > Math.abs(y) ? x : y;
  if (Math.abs(far) > 36) step(Math.sign(far));
  else if (Math.hypot(x, y) < 6 && was.main) { stop(); cta.click(); }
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
deal();
all[0].classList.add("on");
tell();
read();
// It leafs through the projects by itself until somebody does something.
if (!here && !quiet.matches) playing = setInterval(() => { if (!document.hidden && !body.classList.contains("open")) slide(at + 1, 1); }, 7500);
}
