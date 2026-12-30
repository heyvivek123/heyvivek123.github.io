"use strict";
/* What Rybbon does, to be tried on its page: the same parts as on rybbon.app, from its home.js and lock.js. Each function fills a
   place on the page. They rest while out of sight. */

const Parts = (() => {
const within = (v, least, most) => Math.min(most, Math.max(least, v));
const whenSeen = (node, seen, threshold = 0) => new IntersectionObserver((all) => seen(all.at(-1).isIntersecting), { threshold }).observe(node);

/* Numbers drawn in dots, five across and seven down */
const GLYPHS = {
  0: "01110 10001 10001 10001 10001 10001 01110", 1: "00100 01100 00100 00100 00100 00100 01110",
  2: "01110 10001 00001 00110 01000 10000 11111", 3: "01110 10001 00001 00110 00001 10001 01110",
  4: "10001 10001 10001 01111 00001 00001 00001", 5: "11111 10000 11110 00001 00001 10001 01110",
  6: "01110 10000 10000 11110 10001 10001 01110", 7: "11111 00001 00001 00010 00100 00100 00100",
  8: "01110 10001 10001 01110 10001 10001 01110", 9: "01110 10001 10001 01111 00001 00001 01110",
  "%": "11001 11001 00010 00100 01000 10011 10011",
};

function drawDots(node, text, label = text) {
  if (node.dataset.text === text) return;
  node.dataset.text = text;
  node.setAttribute("role", "img");
  node.setAttribute("aria-label", label);
  node.replaceChildren(...[...text].map((character) => {
    const rows = (GLYPHS[character] || "").split(" ");
    const glyph = svg("svg", { viewBox: rows.length > 1 ? "0 0 50 70" : "0 0 14 70" });
    rows.forEach((row, y) => [...row].forEach((dot, x) => {
      if (dot === "1") glyph.append(svg("circle", { cx: x * 10 + 5, cy: y * 10 + 5, r: 3.7 }));
    }));
    return glyph;
  }));
  return node;
}

/** One that drifts by itself, and that a finger or the mouse pushes about. If it is calm, only a press does. */
function ball(seed, look, place, calm) {
  const orb = new Orb(seed);
  orb.wear(look, null);
  orb.node.onpointerdown = (e) => orb.press(e);
  // Once when the mouse moves onto it, but not when it only rolls by under one that stands still.
  let over = false;
  orb.node.onpointermove = (e) => { if (!calm && e.pointerType === "mouse" && !over) { over = true; orb.press(e); } };
  orb.node.onpointerleave = () => { over = false; };
  whenSeen(place || orb.node, (seen) => {
    orb.node.classList.toggle("unseen", !seen); // nothing is drawn out of sight
    if (seen) Orb.go();
  });
  return orb;
}

// The three scenes that Rybbon starts with, and what someone may have added, up to the twelve there is room for. Each has its own colours.
const SCENES = [
  ["Call", "ember", 52], ["Work", "green", 67], ["Movie night", "pink", 41], ["Gaming", "lagoon", 23],
  ["Focus", "amber", 14], ["Music", "violet", 35], ["Reading", "meadow", 72], ["Podcast", "garnet", 29],
  ["Study", "teal", 11], ["Party", "citrus", 58], ["Late night", "graphite", 46], ["Streaming", "aurora", 83],
];
const scene = ([name, look, seed], place) => el("div", {}, ball(seed, look, place).node, el("b", { textContent: name }));

/** The colours of the orbs for sound, new with every visit: one of each row, so that no two look alike, in any order. */
const any = (list) => list.splice(Math.floor(Math.random() * list.length), 1)[0];
const rows = [["teal", "lagoon"], ["sunset", "ember", "amber", "citrus"], ["green", "meadow", "aurora"], ["violet", "pink", "garnet", "graphite"]];
const colours = Array.from({ length: 4 }, () => any(any(rows)));

/** Two computers and what goes from the first to the second. The button swaps them, as in the app. */
function route(texts, seed, [pc, mac], swapped) {
  const looks = { "Windows PC": pc, MacBook: mac }, node = el("div", { className: "ends" });
  let names = Object.keys(looks), turns = 0;
  if (swapped) names.reverse();
  const ends = texts.map((text, i) => {
    const end = { orb: ball(seed + i * 7.3, looks[names[i]], node, true), name: el("b", { textContent: names[i] }) };
    node.append(el("div", {}, end.orb.node, el("span", { className: "soft", textContent: text }), end.name));
    return end;
  });
  const swap = el("button", { type: "button", ariaLabel: "Swap the two computers", title: "Swap" });
  swap.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 8.5h14M14.5 4.5l4 4-4 4M19.5 15.5h-14M9.5 11.5l-4 4 4 4"/></svg>';
  swap.onclick = () => {
    names.reverse();
    swap.firstChild.style.rotate = ++turns * 180 + "deg";
    ends.forEach(({ orb, name }, i) => { orb.wear(looks[names[i]], null); name.textContent = names[i]; });
  };
  node.append(swap);
  return node;
}

const ICONS = {
  photo: '<rect x="4" y="5" width="16" height="14" rx="3.5"/><circle cx="9" cy="10" r="1.4"/><path d="M5 17l4.6-3.8 2.8 2.2 3.2-3.2 4 3.6"/>',
  page: '<path d="M7 3.5h6.5L18.5 8.5v9a3 3 0 0 1-3 3H7.5a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3zM13.5 3.8V8.5h4.7"/>',
  folder: '<path d="M3.5 8a2.5 2.5 0 0 1 2.5-2.5h3.2l2.3 2.5H18a2.5 2.5 0 0 1 2.5 2.5v6A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5z"/>',
};
const FILES = [
  ["photo", "Beach.jpg", "violet", 35], ["page", "Trip plan.pdf", "teal", 11], ["folder", "Holiday", "ember", 52], ["photo", "Garden.jpg", "green", 67],
  ["page", "Budget.xlsx", "lagoon", 23], ["photo", "Party.jpg", "pink", 41], ["folder", "Music", "garnet", 29], ["page", "Recipe.pdf", "amber", 14],
  ["photo", "Lake.jpg", "aurora", 83], ["page", "Letter.docx", "graphite", 46], ["folder", "Work", "citrus", 58], ["photo", "Forest.jpg", "meadow", 72],
];
const AROUND = 2.36; // from the middle of the ring to that of a ball in it, in balls
const FLIGHT = 900; // milliseconds
const STEP = 1.22; // from one ball to the next, in the ring as well as beside it

/** Files as balls. They go into the ring one after the other, and the number in it counts them. When it is full it starts anew.
    A press sends one there, or back, and they can be dragged as well. The ring turns as the page is scrolled. */
function sorting(node) {
  const small = () => parseFloat(getComputedStyle(node).width) < 600;
  const ring = node.querySelector(".ring"), number = ring.querySelector(".dots"), hollows = [...ring.querySelectorAll("i")], held = hollows.map(() => null);
  let timer, seen = false, size = 0, center = [0, 0], turn = 0; // how often the ring has gone round
  const files = FILES.map(([icon, name, look, seed], i) => {
    const orb = ball(seed, look, node), item = el("div", { className: "file", tabIndex: 0, role: "button" }, el("div", {}, orb.node));
    item.firstChild.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[icon]}</svg>`);
    return { orb, item, name, i, place: [0, 0], from: null, since: 0 }; // where it is, and where it flies from since when
  });
  const at = (file) => held.indexOf(file); // which hollow it is in, or -1

  /** Show which hollow is the next to get one, or none. */
  const aim = (n) => hollows.forEach((hollow, i) => hollow.classList.toggle("next", i === n));

  /** Where a hollow is, in balls from the middle. The first starts at the top, and they go round with the clock. */
  const round = (n) => (n / 12 + turn) * 2 * Math.PI;
  const spot = (n) => [Math.sin(round(n)) * AROUND, -Math.cos(round(n)) * AROUND];
  /** Where a file waits: on a large screen in two columns at the edge of the page, one half on the right and the other straight across from it. */
  function beside(i) {
    if (small()) { // in two rows below the ring, the first to leave at the ends
      const column = [0, 5, 1, 4, 2, 3][i % 6];
      return [((i < 6 ? column : 5 - column) - 2.5) * 1.166, 3.9 + (i < 6 ? 0 : 1.166)];
    }
    const right = node.offsetWidth / 2 / size - .9 - (i % 6 < 3 ? STEP : 0), down = (i % 3 - 1) * STEP;
    return i < 6 ? [right, down] : [-right, -down];
  }
  const count = () => drawDots(number, String(held.filter(Boolean).length));

  /** Put all of them where they are by now. The hollows go round, and so do the files in them. */
  function place() {
    hollows.forEach((hollow, n) => { hollow.style.translate = spot(n).map((far) => `${(far * size).toFixed(1)}px`).join(" "); });
    for (const file of files) {
      if (file.item.classList.contains("held")) continue;
      const goal = at(file) < 0 ? beside(file.i) : spot(at(file)), gone = still.matches || !file.from ? 1 : Math.min(1, (performance.now() - file.since) / FLIGHT);
      const eased = gone < .5 ? 4 * gone ** 3 : 1 - (2 - 2 * gone) ** 3 / 2;
      if (gone === 1) file.from = null;
      put(file, goal.map((far, i) => (gone === 1 ? far : file.from[i] + (far - file.from[i]) * eased)));
    }
  }
  function put(file, [right, down]) {
    file.place = [right, down];
    file.item.style.translate = [right, down].map((far, i) => `${(center[i] + (far - .5) * size).toFixed(1)}px`).join(" ");
  }

  /** From now on it belongs in that hollow, or beside the ring, and flies there. */
  function send(file, n) {
    if (at(file) >= 0) held[at(file)] = null;
    if (n >= 0) held[n] = file;
    file.from = file.place;
    file.since = performance.now();
    file.item.ariaLabel = `${file.name}, on ${n < 0 ? "MacBook. Send it" : "Windows PC. Take it back"}`;
    if (still.matches) place();
  }

  /** Have it fly to that hollow, or back out. */
  function move(file, n) {
    send(file, n);
    if (still.matches) { count(); return; }
    if (n >= 0) aim(n);
    file.item.style.zIndex = 20;
    file.item.firstChild.animate([{}, { translate: "0 -45%", scale: 1.06, offset: .45 }, {}], { duration: FLIGHT, easing: "ease-in-out" });
    setTimeout(() => {
      if (file.item.classList.contains("held")) return; // caught on its way
      file.item.style.zIndex = 1;
      count();
      if (hollows[n]?.classList.contains("next")) aim();
      const { left, top, width } = file.item.getBoundingClientRect();
      if (at(file) >= 0) file.orb.press({ clientX: left + width / 2, clientY: top + width / 2 });
    }, FLIGHT);
  }

  const middle = (one) => { const { left, top, width, height } = one.getBoundingClientRect(); return [left + width / 2, top + height / 2]; };
  const apart = (one, other) => { const [a, b] = middle(one), [x, y] = middle(other); return Math.hypot(a - x, b - y); };
  /** The free hollow nearest to a file, or -1. */
  const nearest = ({ item }) => held.flatMap((one, n) => (one && one.item !== item ? [] : [n])).sort((a, b) => apart(hollows[a], item) - apart(hollows[b], item))[0] ?? -1;
  /** The same for one that is dragged, if it is over the ring. */
  const under = (file) => (apart(ring, file.item) < ring.offsetWidth / 2 + size * .3 ? nearest(file) : -1);

  const next = (after) => { clearTimeout(timer); if (seen && !still.matches) timer = setTimeout(step, after); };
  function step() {
    // From both ends in turn, and each from its own side, so that both sides empty alike.
    const n = [0, 6, 1, 7, 2, 8, 3, 9, 4, 10, 5, 11].find((n) => !held[n]) ?? -1;
    if (n >= 0) {
      const waiting = files.filter((file) => at(file) < 0);
      const right = ((n / 12 + turn) % 1 + 1) % 1 < .4999;
      move(waiting.find((file) => file.i < 6 === right) || waiting[0], n);
      if (held.includes(null)) next(1300);
      else {
        // A last ripple goes round, as all of them are there.
        held.forEach((file, i) => setTimeout(() => { const [clientX, clientY] = middle(file.item); file.orb.press({ clientX, clientY }); }, 1300 + i * 90));
        next(4800);
      }
    } else {
      files.forEach((file, i) => setTimeout(() => { if (!file.item.classList.contains("held")) move(file, -1); }, i * 70));
      next(3400);
    }
  }

  for (const file of files) {
    const { item } = file, press = () => { move(file, at(file) < 0 ? nearest(file) : -1); next(6000); };
    let from, far, start;
    item.onpointerdown = (e) => {
      if (e.button) return;
      item.setPointerCapture(e.pointerId);
      [from, far, start] = [[e.clientX, e.clientY], 0, file.place];
      clearTimeout(timer);
    };
    item.onpointermove = (e) => {
      if (!from) return;
      const by = [e.clientX - from[0], e.clientY - from[1]];
      far = Math.max(far, Math.hypot(...by));
      if (far < 5) return;
      item.classList.add("held");
      put(file, by.map((moved, i) => start[i] + moved / size));
      item.style.zIndex = 30;
      aim(under(file));
    };
    item.onpointerup = item.onpointercancel = (e) => {
      if (!from) return;
      from = null;
      item.classList.remove("held");
      if (far < 5) { if (e.type === "pointerup") press(); else next(6000); return; }
      const n = under(file);
      send(file, n);
      item.style.zIndex = 1;
      aim();
      count();
      next(6000);
    };
    item.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(); } };
  }
  files.forEach((file) => send(file, { 0: 0, 6: 6 }[file.i] ?? -1)); // two are there already, so that it shows at once what this is
  files.forEach((file) => { file.from = null; });
  count();
  node.append(...files.map((file) => file.item));
  ride(node, { gone: 0, drift: 0, pull: .4 }, (gone) => {
    if (Math.abs(gone - turn) < 1e-5 && !files.some((file) => file.from)) return; // all of it lies still
    turn = gone;
    place();
  });
  new ResizeObserver(() => {
    size = hollows[0].offsetWidth;
    center = [ring.offsetLeft + ring.offsetWidth / 2, ring.offsetTop + ring.offsetHeight / 2];
    place();
  }).observe(node);
  whenSeen(node, (now) => { if (now !== seen) { seen = now; next(1200); } }, .4);
}

/** The two buttons beside something that goes round. While one is held, it goes that way and faster. After that it goes on that
    way as it did before. The function that comes back tells which way it goes, and whether a button is held. */
function holding(node) {
  let way = 1, held;
  for (const button of node.querySelectorAll("[data-way]")) {
    const hold = () => { way = +button.dataset.way; held = button; button.classList.add("held"); };
    const leave = () => { if (held === button) held = null; button.classList.remove("held"); };
    button.onpointerdown = (e) => {
      if (e.button) return;
      button.setPointerCapture(e.pointerId); // so that it counts as let go beside the button too
      hold();
    };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = button.onkeyup = button.onblur = leave;
    button.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hold(); } };
    button.oncontextmenu = (e) => e.preventDefault(); // a finger that stays asks for it
  }
  return () => [way, !!held];
}

/** Something that moves on by itself while it is on the screen: faster while the page is scrolled down, and back while it is
    scrolled up. place(gone) puts it where it is then. drift is how much further it gets in a second by itself, and pull how
    strongly scrolling takes it along. held tells which way it goes, and whether it goes faster now. The function that comes back puts it there again, after its size has changed. */
function ride(node, { gone, drift, pull, held = () => [1, false] }, place) {
  let speed = drift, pulled = 0, last = 0, from = 0, seen = false;
  function step(time) {
    if (!seen) return;
    const past = Math.min(.1, (time - last) / 1000);
    if (past > 0) {
      const scrolled = (scrollY - from) / past / innerHeight; // screens a second
      pulled += (within(scrolled * .9 - (scrolled < 0 ? .3 : 0), -3, 3) - pulled) * (1 - Math.exp(-past * 7));
      const [way, fast] = held();
      speed += (way * drift * (fast ? 9 : 1) - speed) * (1 - Math.exp(-past * (fast ? 5 : 2.5))); // it picks up soon, and runs out slowly
      gone += (speed + way * pull * pulled) * past;
      [last, from] = [time, scrollY];
      place(gone);
    }
    requestAnimationFrame(step);
  }
  whenSeen(node, (now) => {
    if (now === seen || still.matches) return;
    seen = now;
    [last, from, pulled] = [performance.now(), scrollY, 0];
    if (seen) requestAnimationFrame(step);
  });
  return () => { seen &&= !still.matches; place(gone); };
}

/** What is in there goes round in space, on a circle that is seen a little from above. wide is how far it is from the middle of
    that circle to its edge, in widths of the node, and deep how far away one looks at it from, in such distances: the closer,
    the smaller are those at the back. tilt is how much one looks from above. */
function orbit(node, { wide, deep, tilt, ...how }) {
  const items = [...node.children];
  let far = 0;
  const place = ride(node, how, (gone) => items.forEach((item, i) => {
    const turn = 2 * Math.PI * (gone + i / items.length), front = Math.cos(turn);
    item.style.transform = `translate3d(${(Math.sin(turn) * far).toFixed(1)}px, ${(front * far * tilt).toFixed(1)}px, ${((front - 1) * far).toFixed(1)}px)`;
    const near = Math.round((front + 1) * 100) / 200;
    if (near === item.near) return; // too little to be seen
    item.near = near;
    item.style.setProperty("--near", near);
    item.classList.toggle("back", front < -.2);
  }));
  const start = () => {
    far = node.clientWidth * wide();
    node.style.perspective = far * deep + "px";
    place();
  };
  new ResizeObserver(start).observe(node); // the first time once it is on the page
  calm.addEventListener("change", start);
}

/** Whose camera it is, and where it is used. While it is used, the two are one. */
function camera(place) {
  const pair = new Pair(), button = el("button", { type: "button" });
  let used = false;
  const wear = () => { pair.wear(["sunset", "teal"], used); button.textContent = used ? "End the call" : "Start a call"; };
  button.onclick = () => { used = !used; wear(); };
  place.append(pair.node, el("div", { className: "under" }, el("p", {}, el("span", { textContent: "Camera on" }), el("b", { textContent: "MacBook" })), button, el("p", {}, el("span", { textContent: "Used on" }), el("b", { textContent: "Windows PC" }))));
  wear();
  let shown = false;
  whenSeen(pair.node, (now) => {
    pair.node.classList.toggle("unseen", !now);
    if (now) Orb.go();
    if (now && !shown) { shown = true; setTimeout(() => { if (!used) button.click(); }, 1100); }
  }, .3);
}

/** The smaller ones: a drawing, what it is and what it does. */
const MORE = [
  ["Second screen", "Use the MacBook as a screen of the PC, or the reverse.",
    '<svg class="figure" viewBox="0 0 400 220" aria-hidden="true"><rect x="1" y="1" width="192" height="168" rx="24" pathLength="1"/><path d="M97 169v50M57 219h80" pathLength="1"/><rect x="207" y="1" width="192" height="168" rx="24" pathLength="1"/><path d="M303 169v50M263 219h80" pathLength="1"/><path d="M193 53h-54a14 14 0 0 0-14 14v36a14 14 0 0 0 14 14h54" pathLength="1"/><path d="M207 53h54a14 14 0 0 1 14 14v36a14 14 0 0 1-14 14h-54" pathLength="1"/><circle class="lit" cx="275" cy="85" r="8"/></svg>'],
  ["See the other screen", "Watch it in a small window while you work.",
    '<svg class="figure" viewBox="0 0 400 220" aria-hidden="true"><rect x="1" y="1" width="398" height="218" rx="24" pathLength="1"/><rect x="215" y="99" width="160" height="96" rx="16" pathLength="1"/><path d="M283 131l0 30 8-7 5 11 6-3-5-10 11 0z" pathLength="1"/><circle class="lit" cx="237" cy="121" r="6"/></svg>'],
  ["Copy and paste", "Copy on one, paste on the other.",
    '<svg class="figure" viewBox="0 0 400 220" aria-hidden="true"><rect x="1" y="1" width="170" height="140" rx="24" pathLength="1"/><rect x="229" y="1" width="170" height="140" rx="24" pathLength="1"/><path d="M33 39h106M33 103h62" opacity=".6" pathLength="1"/><path d="M261 39h74" opacity=".6" pathLength="1"/><path d="M184 71h32M206 61l10 10-10 10" pathLength="1"/><g class="caret"><path d="M357 60v22" pathLength="1"/></g><g class="key"><rect x="62" y="171" width="48" height="48" rx="14" pathLength="1"/><path d="M93 189a9.5 9.5 0 1 0 0 12" pathLength="1"/></g><g class="key"><rect x="290" y="171" width="48" height="48" rx="14" pathLength="1"/><path d="M306 187l8 17 8-17" pathLength="1"/></g><rect class="lit" x="33" y="65" width="82" height="12" rx="6"/><rect class="lit pasted" x="261" y="65" width="82" height="12" rx="6"/></svg>'],
  ["Quick panel", "Scenes and switches, one click away.",
    '<svg class="figure" viewBox="0 0 400 220" aria-hidden="true"><rect x="1" y="1" width="398" height="218" rx="24" pathLength="1"/><rect x="25" y="25" width="169" height="72" rx="16" pathLength="1"/><rect x="206" y="25" width="169" height="72" rx="16" pathLength="1"/><path d="M27 137h130" pathLength="1"/><rect x="327" y="124" width="48" height="26" rx="13" pathLength="1"/><path d="M27 182h180" pathLength="1"/><rect x="327" y="169" width="48" height="26" rx="13" opacity=".55" pathLength="1"/><circle class="lit" cx="362" cy="137" r="8"/></svg>'],
  ["Cursor lock", "Keeps the cursor on one computer in a game.",
    '<svg class="figure" viewBox="0 0 400 220" aria-hidden="true"><rect x="1" y="1" width="398" height="218" rx="24" pathLength="1"/><circle cx="200" cy="110" r="32" pathLength="1"/><circle cx="200" cy="110" r="58" opacity=".6" pathLength="1"/><circle class="dashed" cx="200" cy="110" r="84"/><circle class="lit" cx="200" cy="110" r="11"/></svg>'],
  ["Low power", "Rests the animations on a low battery.",
    '<svg class="figure" viewBox="0 0 400 220" aria-hidden="true"><rect x="1" y="21" width="358" height="178" rx="40" pathLength="1"/><path d="M385 82v56" pathLength="1"/><rect x="31" y="51" width="298" height="118" rx="18" opacity=".6" pathLength="1"/><rect class="lit" x="47" y="67" width="52" height="86" rx="10"/></svg>']];

/* The way of somebody who uses Rybbon for the first time. A chapter is [name, colours]; a step is [what, more, turn], where a turn is
   [when, what, more, whether it leads back]. All of it is as the app and its guide have it. */
const WAY = [
  ["Connect", "teal"],
  ["Install Rybbon", "on both computers"],
  ["Add computer", "it shows a code"],
  ["Pick the computer", "", ["Not found", "Enter its address", ""]],
  ["Enter the code", "only once", ["Not right", "Try again", "", true]],
  ["Arrange the desk", ""],
  ["Cross over", "lagoon"],
  ["Push against the edge", "", ["In a game", "Lock the cursor", ""]],
  ["You are on the other one", "", ["Lost it?", "Bring it back", "Ctrl Alt Esc", true]],
  ["Share", "ember"],
  ["Drop a file", "", ["Bad moment", "Pause it", "", true]],
  ["Share the sound", "", ["Earphones in", "The sound follows", ""]],
  ["Take a call", "pink"],
  ["Turn on a scene", ""],
  ["Share the camera", ""],
];
const FLAT = matchMedia("(max-width: 665px)");
let leave = null; // stops the journey of the page that is open

/** The line runs to the right: the buttons take it a step on or back, and it can be swiped. On a phone each step comes to the left edge, so that
    all of it is in sight. */
function journey(place) {
  let up = false;
  const text = (what, more) => `<b>${what}</b>${more ? `<span>${more}</span>` : ""}`;
  place.innerHTML = `<div class="path"><ol class="way">${WAY.map(([what, more, turn]) => {
    if (more in ORBS) return `<li class="chapter"><i class="place"></i><b>${what}</b></li>`;
    if (turn) up = !up;
    return `<li class="step"><div class="box">${text(what, more)}</div>${turn ? `<div class="turn ${up ? "up" : "down"}${turn[3] ? " again" : ""}"><div class="box"><small>${turn[0]}</small>${text(turn[1], turn[2])}</div></div>` : ""}</li>`;
  }).join("")}</ol></div><div class="onward">${[["Back", "M20 12H4M10 6l-6 6 6 6"], ["Forward", "M4 12h16M14 6l6 6-6 6"]].map(([name, to]) => `<button type="button" aria-label="${name}, along the journey"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="${to}"/></svg></button>`).join("")}</div>`;
  const path = place.firstChild, way = path.firstChild, all = [...way.children], [back, on] = place.querySelectorAll(".onward button"), stop = new AbortController();
  WAY.filter(([, look]) => look in ORBS).forEach(([, look], i) => way.querySelectorAll(".place")[i].append(ball(9 + i * 17.3, look, place, true).node));
  let spots = [], long = 1, far = 0, at = 0, frame = 0;
  const reach = () => { back.disabled = at === 0; on.disabled = at === all.length - 1; };
  function draw() {
    const done = far > 0 ? within(path.scrollLeft / far, 0, 1) : 1;
    way.style.setProperty("--done", done);
    let last = 0;
    all.forEach((one, i) => { const there = done * long >= spots[i] - 2; one.classList.toggle("on", there); if (there) last = i; });
    if (!frame) { at = last; reach(); }
  }
  function measure() {
    const first = all[0].offsetLeft;
    way.style.paddingRight = FLAT.matches ? `${Math.max(first, path.clientWidth - all.at(-1).offsetWidth - first)}px` : "";
    spots = all.map((one) => one.offsetLeft - first);
    long = spots.at(-1) || 1;
    far = path.scrollWidth - path.clientWidth;
    way.style.setProperty("--long", `${long}px`);
    if (!frame) path.scrollLeft = spots[at] / long * far; // it stays at the same step
    draw();
  }
  const rest = () => { cancelAnimationFrame(frame); frame = 0; };
  function go(to) {
    rest();
    at = within(to, 0, all.length - 1);
    reach();
    const from = path.scrollLeft, goal = spots[at] / long * far, start = performance.now(), took = still.matches ? 1 : 650 + Math.min(500, Math.abs(goal - from) * .6);
    const move = (time) => {
      const part = within((time - start) / took, 0, 1), eased = part < .5 ? 4 * part ** 3 : 1 - (2 - 2 * part) ** 3 / 2;
      path.scrollLeft = from + (goal - from) * eased;
      frame = part < 1 ? requestAnimationFrame(move) : 0;
      if (!frame) { path.scrollLeft = Math.ceil(goal); draw(); }
    };
    frame = requestAnimationFrame(move);
  }
  back.onclick = () => go(at - 1);
  on.onclick = () => go(at + 1);
  const listen = { passive: true, signal: stop.signal };
  path.addEventListener("scroll", draw, listen);
  path.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) rest(); }, listen); // a hand on it goes first
  path.addEventListener("pointerdown", rest, listen);
  FLAT.addEventListener("change", measure, listen);
  const sized = new ResizeObserver(measure);
  sized.observe(place);
  sized.observe(way);
  let begun = false;
  whenSeen(path, (now) => { if (now && !begun && !FLAT.matches && !stop.signal.aborted) { begun = true; if (at === 0) go(2); } }, .6); // the first steps show how it goes
  leave = () => { stop.abort(); sized.disconnect(); rest(); };
}

/* Booking a trip in Rove, as its screens have it: what one does, more about it, and what the screen shows. */
const TRIP = [
  ["Plan the trip", "Choose start, destination, departure time and transport preferences.", "Plan your trip: from Saket to Akshardham, leaving now, by metro or bus"],
  ["Compare routes", "Compare routes by time, fare, distance and number of changes.", "Three routes with their time, fare and changes, the fastest one chosen"],
  ["Check the journey", "See the next departure and follow each walk, ride and interchange.", "The next train in 3 minutes, and each part of the journey below it"],
  ["Book the ticket", "Set passengers, pick a payment method and slide to pay.", "Booking a ticket: one adult, paid with the travel card"],
  ["Ride with a QR ticket", "A QR ticket is ready to scan at the gate or save to the phone wallet.", "The ticket with its QR code"]];
/** One phone and the steps beside it. While it is in sight it goes through them once by itself: the ring round the number fills, and the next
    screen comes in from the side, as in an app. From the first press on it only goes where one presses. */
function steps(place) {
  place.innerHTML = `<ol>${TRIP.map(([what, more], i) => `<li><button type="button"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19"/><circle cx="20" cy="20" r="19" pathLength="1"/><text x="20" y="20">${i + 1}</text></svg><b>${what}</b></button><div><p>${more}</p></div></li>`).join("")}</ol>
    <div class="shows"><button type="button" class="device" aria-label="Next step"><span><span>${TRIP.map(([, , shows], i) => `<img src="t/step-${i + 1}.webp" width="840" height="1904" loading="lazy" decoding="async" alt="${shows}">`).join("")}</span><i></i></span></button></div>`;
  const all = [...place.querySelectorAll("li")], screens = [...place.querySelectorAll("img")], phone = place.querySelector(".device");
  let at = -1;
  function go(to) {
    if (to === at) return;
    const old = at;
    at = to;
    all.forEach((one, i) => { one.classList.toggle("on", i === to); one.classList.toggle("been", i < to); one.firstChild.setAttribute("aria-current", i === to ? "step" : "false"); });
    screens.forEach((one, i) => { one.classList.toggle("before", i < to); one.classList.toggle("after", i > to); one.classList.toggle("moves", i === to || i === old); one.setAttribute("aria-hidden", i !== to); });
  }
  const press = (to) => { place.classList.remove("runs"); go(to); };
  all.forEach((one, i) => { one.firstChild.onclick = () => press(i); });
  phone.onclick = () => press((at + 1) % TRIP.length);
  place.addEventListener("animationend", (e) => { if (e.animationName === "around" && place.classList.contains("runs")) { if (at < TRIP.length - 1) go(at + 1); else place.classList.remove("runs"); } });
  go(0);
  let begun = still.matches;
  whenSeen(phone, (now) => { if (now && !begun) { begun = true; screens.forEach((one) => { one.loading = "eager"; }); place.classList.add("runs"); } place.classList.toggle("rests", !now); }, .5);
}

/* What the designer does, and where one can see it: the skill, its picture in s, what that is, and the project it is from. */
const SKILLS = [
  ["Visual design", "visual", "The cover of Rove, a transit app for Delhi.", "rove"],
  ["Motion design", "motion", "Rybbon’s website, where each computer turns as you drag it.", "rybbon"],
  ["Video editing", "", "Freelance motion and video editor since 2023."],
  ["Branding", "branding", "Inkmation, a creative event about illustration and animation.", "inkmation"],
  ["Typography", "typography", "Script against thin capitals, in the Amplify magazine.", "amplify"],
  ["Layout design", "layout", "A spread from Amplify, 38 pages about dressing loud.", "amplify"]];
/** The skills in a large list. They pass a dot that holds in the middle of the screen, and the one at the dot is lit and steps aside for it.
    The dot goes to the one that is pointed at or chosen, and the picture of that one stands beside it. On a phone it opens under the name. */
function skills(place) {
  place.innerHTML = SKILLS.map(([name, picture, about, from]) => `<li><button type="button">${name}</button><div class="proof"><div>${picture ? `<img src="s/${picture}.webp" width="720" height="720" decoding="async" alt="">` : ""}<p>${about}${from ? ` <a href="#${from}">View project</a>` : ""}</p></div></div></li>`).join("");
  const all = [...place.children], names = all.map((one) => one.firstChild), box = place.parentNode, dot = box.querySelector("i"), count = box.querySelector("b");
  const small = matchMedia("(max-width: 665px)"), calm = matchMedia("(prefers-reduced-motion: reduce)"), two = (n) => String(n).padStart(2, "0");
  let on = -1, by = "", from = 0, seen = "";
  box.querySelector("small").textContent = two(all.length);
  const go = (to, who = "") => {
    on = to; by = who; from = scrollY;
    if (to >= 0) place.style.setProperty("--at", to);
    box.classList.toggle("lit", to >= 0);
    all.forEach((one, i) => { one.classList.toggle("on", i === to); names[i].setAttribute("aria-expanded", i === to); });
  };
  names.forEach((name, i) => {
    name.onclick = (e) => go(e.pointerType !== "mouse" && on === i && by !== "key" ? -1 : i, "press"); // a second press closes it
    name.onpointermove = (e) => { const at = `${e.screenX} ${e.screenY}`; if (e.pointerType === "mouse" && at !== seen && on !== i) go(i, "mouse"); seen = at; }; // a list that passes under a mouse at rest is not pointed at
    name.onfocus = () => { if (name.matches(":focus-visible")) go(i, "key"); };
  });
  place.onpointerleave = (e) => { if (e.pointerType === "mouse" && by === "mouse") go(-1); };
  place.onfocusout = (e) => { if (!place.contains(e.relatedTarget) && !place.matches(":hover")) go(-1); };
  go(-1);

  const lit = all.map(() => 0); let now = -1, away = 0, then = 0, awake = false;
  const look = (time) => {
    if (!awake || !place.isConnected) { then = 0; return; }
    const keep = calm.matches ? 0 : Math.exp(-Math.min(50, time - (then || time - 16)) / 90); then = time;
    if (on >= 0 && !small.matches && by !== "key" && Math.abs(scrollY - from) > 40) go(-1); // whoever scrolls on has the dot back in the middle
    const spots = names.map((name) => { const { top, height } = name.getBoundingClientRect(); return top + height / 2; }), high = names[0].offsetHeight;
    const own = dot.getBoundingClientRect(), rest = own.top + own.height / 2 - away, to = on >= 0 && !small.matches ? spots[on] - rest : 0;
    away = to + (away - to) * keep; if (Math.abs(away - to) < .1) away = to;
    dot.style.transform = away ? `translateY(${away.toFixed(2)}px)` : "";
    const y = rest + away, reach = innerHeight * .1 + high / 2, far = small.matches ? 24 : 34, gaps = spots.map((spot) => Math.abs(spot - y)), next = gaps.indexOf(Math.min(...gaps));
    if (next !== now) { now = next; count.textContent = two(now + 1); }
    names.forEach((name, i) => {
      const near = Math.max(0, 1 - gaps[i] / reach), up = near < .5 ? 2 * near * near : 1 - 2 * (1 - near) ** 2;
      lit[i] = up + (lit[i] - up) * keep;
      name.style.setProperty("--lit", lit[i].toFixed(3)); name.style.transform = `translateX(${(lit[i] * far).toFixed(2)}px)`;
    });
    requestAnimationFrame(look);
  };
  new IntersectionObserver(([e], me) => { if (!place.isConnected) { me.disconnect(); awake = false; return; } if (e.isIntersecting && !awake) { awake = true; requestAnimationFrame(look); } awake = e.isIntersecting; }, { rootMargin: "20%" }).observe(box);
}

return {
  journey, steps, skills,
  send(place) {
    place.innerHTML = `<div class="ring">${"<i></i>".repeat(12)}<p><span class="dots"></span>of 12 files<span>on Windows PC</span></p></div>`;
    sorting(place);
  },
  sound(place) { place.append(route(["Playing on", "Heard on"], 11, colours), route(["Microphone on", "Used on"], 31, colours.slice(2), true)); },
  camera,
  scenes(place) {
    const small = () => parseFloat(getComputedStyle(place).width) < 600, ring = el("div", { className: "orbit" });
    const arrow = (way, name, to) => `<button type="button" data-way="${way}" aria-label="Hold to turn the scenes to the ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${to}"/></svg></button>`;
    place.append(ring);
    place.insertAdjacentHTML("beforeend", arrow(-1, "left", "m14.5 5.5-6.5 6.5 6.5 6.5") + arrow(1, "right", "m9.5 5.5 6.5 6.5-6.5 6.5"));
    // On a narrow screen there are fewer, on a circle that is wider than the screen, so that they stay large.
    ring.append(...SCENES.slice(0, small() ? 8 : 12).map((one) => scene(one, ring)));
    orbit(ring, { wide: () => (small() ? (innerWidth < 1000 ? .66 : .4) : .47), deep: 1.9, tilt: .17, gone: 0, drift: .022, pull: .1, held: holding(place) });
  },
  dots: drawDots,
  more(place) {
    place.innerHTML = MORE.map(([name, about, drawing]) => `<li>${drawing}<h3>${name}</h3><p>${about}</p></li>`).join("");
    for (const one of place.children) whenSeen(one, (now) => now && one.classList.add("seen"), .5); // each drawing draws itself once
  },
  /** One small ball for each look, with its name. */
  balls(place, looks, named) { place.append(...looks.map((look, i) => el("li", {}, ball(5 + i * 7.3, look, place, true).node, named(look)))); },
  /** The page is closed: its balls are gone. */
  end() { leave?.(); leave = null; for (const one of [...Orb.all]) if (one.remove) one.remove(); Orb.all = []; },
};
})();
