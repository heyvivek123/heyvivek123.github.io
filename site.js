"use strict";
{
const shot = (name, about) => `<figure><img src="w/${name}.webp" alt="${about}"></figure>`;
// A chapter of a project's page.
const part = (name, about) => `<div class="part"><h2>${name}</h2><p>${about}</p></div>`;
// One long page, cut into pieces that load as you come to them.
const long = (from, wide, pieces) => `<div class="long">${pieces.map(([about, high], i) => `<img src="${from}/${i}.webp" width="${wide}" height="${high}" loading="lazy" decoding="async" alt="${about}">`).join("")}</div>`;
// The pages of Rybbon that one can go through, and what is said about each.
const TOUR = {
  desk: "Place each screen as it stands on your desk. Move the laptop to the other side, and the cursor crosses there.",
  files: "Drop files or a whole folder on a computer. They arrive in its Downloads folder.",
  sound: "Hear your PC through the MacBook’s earphones, or the other way round.",
  camera: "Use the MacBook’s camera in a call on Windows. It is only on while a program uses it.",
  scenes: "Set where sound and the microphone go for calls, work and films, in one press.",
};
const WORK = {
  rybbon: { name: "Rybbon", kinds: ["Motion", "Visual", "Product"], short: "One mouse and keyboard for your Mac and PC. Sound, camera and files cross over too.", about: "One mouse and keyboard for your Mac and PC. Sound, camera, files and whole screens cross over too.", link: '<a href="https://rybbon.app" target="_blank" rel="noopener">rybbon.app</a>', shots: [
    part("Try the app", TOUR.desk),
    `<div class="tour"><div class="tabs">${Object.keys(TOUR).map((page) => `<button data-page="${page}" aria-pressed="${page === "desk"}">${page}</button>`).join("")}</div><div class="window"></div></div>`,
    part("Moving orbs", "Every computer is a ball of colour. It never stands still and never looks the same twice. Press one, or take it and throw it."), '<div class="live" role="img" aria-label="Balls of colour drifting around"></div>',
    part("Website", "rybbon.app shows each feature by letting you use it: a tray that turns, a ring you scroll and computers you can move."), shot("website-dark", "The first screen of rybbon.app"),
    part("On a phone", "The website has its own form there, with the same orbs to press."),
    `<div class="phones">${["The website on a phone", "Sending files, on a phone", "Sharing sound, on a phone"].map((about, i) => `<div class="phone"><img src="w/phone-${i}.webp" alt="${about}"></div>`).join("")}</div>`,
    part("Icon", "The name is the icon: six round letters in one thick line."), '<div class="plate"><img src="w/icon.webp" alt="Rybbon’s icon"></div>'] },
  amplify: { name: "Amplify", kinds: ["Motion", "Visual"], short: "A trend forecast magazine for spring and summer 2027, about dressing loud.", about: "A trend forecast magazine for spring and summer 2027, about dressing loud. Drag or press a page to turn it, or scroll down to see them all.", shots: ['<div class="mag"></div>', ...["Cover and contents", "Creative imagination", "Floral frenzy", "Botanical garden silhouettes", "Texture garden", "Fabric finds", "Hyper color pop", "Color riot", "Chromatic sculptures", "Tactile chromatics", "Fabrics for hyper color pop", "Dreamform exaggerations", "Abstract prints", "Abstracted contours", "Surreal fabric and unreal surfaces", "Jungle chaos", "Wild silhouettes", "Jungle fabric and untamed textures"]
    .map((about, i) => `<figure class="sheet"><img src="a/${i}.webp" width="2400" height="1697" loading="lazy" decoding="async" alt="${about}"></figure>`)] },
  inkmation: { name: "Inkmation", kinds: ["Visual"], short: "Branding for a creative event about illustration, animation and visual storytelling.", about: "Inkmation is a creative event centered around illustration, animation, and visual storytelling. The branding was built around the idea that every great story begins with a single stroke of ink and comes alive through imagination.", shots: [shot("../k/cover", "The Inkmation logo over a wall of drawings"), long("k", 2400, [["Logos and colours", 900], ["Colour palette", 1692], ["The Armfight typeface", 702], ["The logo in a burst of yellow and orange", 858], ["The characters Zizi and Chrome", 1314], ["Three large posters", 1176], ["Eight smaller posters", 1260], ["Stickers", 1440], ["The event banner", 1104], ["Pictures from the event", 1782]])] },
  rove: { name: "Rove", kinds: ["Product"], short: "A transit app for quick and easy planning, paying and riding across Delhi.", about: "Rove is a Delhi metro and bus app concept that brings planning, ticketing and live updates into one clear, accessible user experience.", shots: [long("t", 1920, [["The Rove logo behind the app’s home screen", 1507], ["A transit app for quick and easy planning, paying and riding across Delhi", 2020], ["Simplifying metro and bus travel across Delhi: plan and pay", 1236], ["The steps from understanding the task to the prototype, above the home screen", 3290], ["Problem understanding and hypothesis", 1052], ["The logo and the app’s navigation bar", 1309], ["Colours and typefaces: Poppins and DM Sans", 956], ["Four opportunity areas", 948], ["The home screen on a phone", 948], ["Solutions, with the route results and the ticket screen", 2430], ["Wire framing: the layout skeleton of the key screens", 368], ["A wall of wireframes", 1328], ["Eighteen icons", 1029], ["The dark splash screen", 1248], ["Splash, log in, home and search", 2704], ["The route results on a phone", 1079], ["Journey and booking in five steps, from planning the trip to the QR ticket", 3244], ["Commuting Delhi made easy, with the journey details", 1079], ["Wallet, travel alerts, station details, active trip and profile", 3244], ["The ticket with its QR code", 1440]])] },
};
// The magazine's pages, front and back of each sheet. Two are plain red.
const PAGES = Array.from({ length: 38 }, (_, i) => (i === 1 || i === 37 ? null : `m/${i}.webp`));

// The pages by the colour of their paper. A pile never has the same one twice.
const COLOURS = { white: [2, 3, 4, 5, 7, 10, 11, 14, 15, 17, 20, 21, 22, 25, 27, 32, 33, 35, 36], blue: [6, 18, 23, 28, 29, 34], red: [8, 13, 26, 30], yellow: [9, 19, 24, 31] };

const NAMES = Object.keys(WORK), TOTAL = NAMES.length;
// A phone on its side in a small film: pieces of the app one by one, its logo, then the app itself. Each piece has its second, place and size.
const PIECES = [["map", .1, 112, 318, 262, 96], ["ticket", .4, 178, 402, 192, 281], ["train", .5, 16, 292, 222, 67], ["route", .8, 128, 470, 246, 85], ["delay", 1.2, 34, 388, 186, 79], ["diverted", 1.4, 52, 540, 190, 80]];
const picture = (name, x, y, wide, high) => `<image href="t/${name}.webp" x="${x}" y="${y}" width="${wide}" height="${high}"/>`;
const PHONE = `<div class="main hand"><svg viewBox="0 0 512 1054" aria-hidden="true">
  <defs><linearGradient id="metal"><stop stop-color="#7d9cc0"/><stop offset=".012" stop-color="#4f7fb0"/><stop offset=".988" stop-color="#4f7fb0"/><stop offset="1" stop-color="#7d9cc0"/></linearGradient><clipPath id="glass"><rect width="390" height="844" rx="44"/></clipPath></defs>
  <path d="M-5 216q0-3 3-3h6v37h-6q-3 0-3-3zM-5 292q0-3 3-3h6v74h-6q-3 0-3-3zM-5 391q0-3 3-3h6v75h-6q-3 0-3-3zM517 317q0-3-3-3h-6v127h6q3 0 3-3z" fill="#8fa6c4"/>
  <rect width="512" height="1054" rx="78" fill="url(#metal)"/><rect x="6" y="6" width="500" height="1042" rx="72"/>
  <g transform="translate(24 25) scale(1.19)"><g clip-path="url(#glass)">${PIECES.map(([name, , ...place]) => picture(name, ...place)).join("")}
    <g class="splash"><rect width="390" height="844" fill="#171d16"/>${picture("logo", 93, 361, 204, 68)}</g>
    <g class="app"><rect width="390" height="844" fill="#fff"/>${picture("home", 0, 40, 390, 884)}</g></g></g>
  <path d="M154 20h204v5q-6 0-6 6v10a24 24 0 0 1-24 24H184a24 24 0 0 1-24-24V31q0-6-6-6z"/><rect x="215" y="11" width="82" height="5" rx="2.5" fill="#1b1b1d"/><circle cx="186" cy="40" r="7" fill="#101820"/><circle cx="186" cy="40" r="2.5" fill="#34566e"/></svg></div>`;
// The one thing on each slide: the project's main screen, or the magazine's pages in a pile.
/* A laptop with the app on it, which comes together part by part: each part has its second, then its place in the picture of the app. */
const PARTS = [[.55, 455, 290, 271, 285], [.9, 726, 290, 284, 285], [1.25, 140, 95, 290, 210], [1.6, 1035, 95, 345, 760], [1.95, 140, 760, 890, 95], [2.3, 0, 0, 140, 875], [2.3, 140, 0, 900, 95], [2.65, 0, 0, 1400, 875]];
const LAPTOP = `<div class="main lap"><svg viewBox="-150 0 2300 1345" aria-hidden="true">
  <defs><linearGradient id="silver" x2="0" y2="1"><stop stop-color="#d5d9df"/><stop offset=".25" stop-color="#a5abb4"/><stop offset="1" stop-color="#4e535b"/></linearGradient><clipPath id="glass-wide"><rect x="40" y="46" width="1920" height="1200" rx="26"/></clipPath></defs>
  <rect width="2000" height="1300" rx="66" fill="#a9afb8"/><rect x="6" y="6" width="1988" height="1294" rx="60"/><circle cx="1000" cy="26" r="6" fill="#26303a"/>
  <g clip-path="url(#glass-wide)"><image data-at=".2" href="w/desk-empty.webp" x="40" y="46" width="1920" height="1200"/>${PARTS.map(([second, x, y, wide, high]) => `<g data-at="${second}"><svg x="${40 + x * 48 / 35}" y="${46 + y * 48 / 35}" width="${wide * 48 / 35}" height="${high * 48 / 35}" viewBox="${x} ${y} ${wide} ${high}"><image href="w/desk-dark.webp" width="1400" height="875"/></svg></g>`).join("")}</g>
  <path d="M-150 1284h2300v10q0 46-56 46H-94q-56 0-56-46z" fill="url(#silver)"/><path d="M850 1284h300q0 20-24 20H874q-24 0-24-20z" fill="#6d737c"/></svg></div>`;
/* Stickers that land one by one: place of the middle and turn, first on a wide slide, then on a high one, and the size of each. */
const STICKERS = [["desk", 80, 35, 56, 9, 74, 27, 66], ["eye", 24, 23, 46, -11, 27, 22, 54], ["busy", 47, 47, 62, -5, 44, 48, 86], ["tetrix", 84, 74, 44, 8, 80, 68, 52], ["ears", 15, 58, 37, -9, 17, 68, 42], ["club", 63, 81, 38, 12, 80, 87, 38], ["drawer", 41, 83, 35, -8, 47, 72, 40]];
const GOODS = `<div class="main goods">${STICKERS.map(([name, x, y, wide, turn, x2, y2, wide2], i) => `<img src="k/${name}.webp" alt="" data-at="${.1 + i * .45}" style="--x:${x}%;--y:${y}%;--w:${wide}cqmin;--x2:${x2}%;--y2:${y2}%;--w2:${wide2}cqmin;--r:${turn}deg;--far:${.5 + i * .4}">`).join("")}</div>`;
const MAIN = { rybbon: LAPTOP, amplify: '<div class="pile"></div>', inkmation: GOODS, rove: PHONE };
const quiet = matchMedia("(prefers-reduced-motion: reduce)"), body = document.body;
const find = (what) => document.querySelector(what);
const slides = find(".slides"), piece = find(".piece"), menu = find(".menu"), list = find(".list"), cta = find(".cta"), title = find(".title");
let at = 0, here = "", magazine = null, drifting = null, running = null, playing = 0; // which slide is in front, and which project is open

slides.innerHTML = '<section class="slide hero"><div><h1 class="tagline">Designer</h1></div></section>'
  + NAMES.map((n) => `<section class="slide" aria-label="${WORK[n].name}"><div>${MAIN[n]}<div class="intro"><h2>${WORK[n].name}</h2><p>${WORK[n].short}<br><a href="#${n}">View project <svg viewBox="0 0 11 8" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 4h10M7 1l3 3-3 3"/></svg></a></p></div></div></section>`).join("");
const all = [...slides.children], pile = find(".pile"), piled = [...slides.children].indexOf(pile.closest(".slide"));
find(".list ol").innerHTML = NAMES.map((n, i) => `<li><a href="#${n}"><span>0${i + 1}</span>${WORK[n].name}</a></li>`).join("");
find(".kinds").innerHTML = ["Motion", "Visual", "Product"].map((k) => `<li>${k}</li>`).join("");
menu.innerHTML = `<div class="hello"><a class="go" href="#rybbon"><span>See my work</span><svg viewBox="0 0 82.3 72" fill="none" stroke="currentColor" aria-hidden="true"><path d="M.5 30.6h61.2L40.1 9l7.3-7.3L81.7 36 47.4 70.3 40.1 63l21.6-21.6H.5z"/></svg></a><h2>Motion Visual Product</h2><p>I’m Vivek. I work on how things move, how they look and how they are built. Rybbon is mine from the first idea to the app that people install.</p>
  <div class="nums">${NAMES.map((n, i) => `<a href="#${n}"><i>0</i><b>${i + 1}</b><span>/${WORK[n].name}</span></a>`).join("")}</div></div>
  <div class="three"><a href="#rybbon">See how Rybbon looks<img src="w/desk-dark.webp" alt=""></a><a href="#amplify">Leaf through Amplify<img src="a/1.webp" alt=""></a><a href="#inkmation">Step into Inkmation<img src="k/cover.webp" alt=""></a></div>
  <div class="low">${find(".cells").innerHTML.replace(/^(.*?<\/a>){2}/s, "")}</div>`;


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
  const rise = s.querySelector(".main:not(.goods)")?.animate([{ transform: "translateY(66.6%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 1500, easing: "cubic-bezier(.3333, 1, .6667, 1)", fill: "both" });
  rise?.pause();
  return rise;
});
// Parts that come one after another, each in its place at once and quickly there.
const comes = all.map((s) => [...s.querySelectorAll("[data-at]")].map((node) => {
  const come = node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: node.dataset.at * 1000, easing: "ease-in-out", fill: "both" });
  come.pause();
  return come;
}));
// The film on the phone: how much each part shows, and at which second. A piece is there from one moment to the next.
const film = find(".hand"), filmed = all.indexOf(film.closest(".slide")), LONG = 6.8;
const reel = [...[...film.querySelectorAll("g > g > image")].slice(0, PIECES.length).map((node, i) => [node, [[0, 0], [PIECES[i][1], 0], [PIECES[i][1], 1], [2.25, 1], [2.25, 0], [LONG, 0]]]),
  [film.querySelector(".splash"), [[0, 0], [2.25, 0], [2.7, 1], [LONG, 1]]], [film.querySelector(".splash image"), [[0, 1], [3.3, 1], [3.45, 0], [LONG, 0]]],
  [film.querySelector(".app"), [[0, 0], [3.4, 0], [3.85, 1], [LONG, 1]]]]
  .map(([node, marks]) => {
    const part = node.animate(marks.map(([second, opacity]) => ({ opacity, offset: second / LONG })), { duration: LONG * 1000, iterations: Infinity });
    part.pause();
    if (quiet.matches) part.cancel();
    return part;
  });
/** What is on a slide comes in, or goes the way it came. */
function enter(index, on) {
  if (index === piled) { heap(on); return; }
  if (index === filmed && !quiet.matches) for (const part of reel) { if (on) { part.currentTime = 0; part.play(); } else part.pause(); }
  if (on) for (const come of comes[index]) { come.currentTime = 0; if (quiet.matches) come.finish(); else come.play(); }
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

/** The window of Rybbon itself, with two made-up computers in it. It rests while out of sight. Gives back what ends it. */
function run(place) {
  const frame = el("iframe", { title: "Rybbon, running on this page with two made-up computers", src: "app/demo/index.html" });
  let near = true, scale = 1;
  const inside = () => (frame.contentDocument?.readyState === "complete" ? frame.contentWindow.demo : null);
  const tell = () => inside()?.seen(near, scale);
  const sized = new ResizeObserver(() => { // as wide as the app is on a computer, made smaller to fit; a phone gets the app's own narrow form
    const wide = place.clientWidth, across = wide < 600 ? wide : Math.max(1400, wide);
    scale = wide / across;
    Object.assign(frame.style, { width: `${across}px`, height: `${place.clientHeight / scale}px`, scale: String(scale) });
    tell();
  });
  const seen = new IntersectionObserver((all) => { near = all.at(-1).isIntersecting; tell(); });
  // The names above it turn its pages, and follow when one is turned in the app itself.
  const tabs = [...place.previousElementSibling.children], words = place.parentNode.previousElementSibling.querySelector("p");
  const mark = (page) => { for (const tab of tabs) tab.setAttribute("aria-pressed", tab.dataset.page === page); if (TOUR[page]) words.textContent = TOUR[page]; };
  for (const tab of tabs) tab.onclick = () => { mark(tab.dataset.page); inside()?.go(tab.dataset.page); };
  frame.onload = () => {
    tell();
    frame.classList.add("ready");
    const now = tabs.find((tab) => tab.ariaPressed === "true").dataset.page;
    if (now !== "desk") inside()?.go(now); // pressed before it was there
    frame.contentDocument.addEventListener("click", () => setTimeout(() => mark([...frame.contentDocument.querySelectorAll("[id^=page-]")].find((page) => page.offsetWidth)?.id.slice(5))));
  };
  place.append(frame);
  sized.observe(place);
  seen.observe(place);
  return () => { sized.disconnect(); seen.disconnect(); };
}
/** Balls of colour that drift around a place, off its edges and off each other. They answer to a press, and can be taken and thrown.
    Gives back what ends it. */
function drift(place) {
  const balls = [["ember", .2, .42, .3], ["violet", .47, .24, .2], ["teal", .77, .5, .36], ["pink", .46, .76, .16], ["green", .06, .86, .11]].map(([look, x, y, size], i) => {
    const orb = new Orb(7 + i * 19), way = i * 2.4 + .6;
    orb.wear(look);
    place.append(orb.node);
    return { orb, x, y, size, vx: Math.cos(way) * .035, vy: Math.sin(way) * .035 }; // everything is a part of the place's width
  });
  if (!quiet.matches) for (const ball of balls) {
    const { node } = ball.orb, spot = (e) => { const { left, top, width } = place.getBoundingClientRect(); return [(e.clientX - left) / width, (e.clientY - top) / width]; };
    node.onpointerdown = (e) => {
      if (e.button) return;
      node.setPointerCapture(e.pointerId);
      ball.orb.press(e);
      const [x, y] = spot(e);
      ball.held = { by: [x - ball.x, y - ball.y], x, y };
    };
    node.onpointermove = (e) => { if (ball.held) [ball.held.x, ball.held.y] = spot(e); };
    node.onpointerup = node.onpointercancel = () => { ball.held = null; }; // it keeps the speed of the hand
  }
  let last = 0, frame = 0, knocked = 0;
  const step = (now) => {
    const wide = place.clientWidth, high = place.clientHeight / wide, passed = last ? Math.min(.05, (now - last) / 1000) : 0;
    last = now;
    balls.forEach((a, i) => {
      if (a.held) [a.vx, a.vy] = [(a.held.x - a.held.by[0] - a.x) * 14, (a.held.y - a.held.by[1] - a.y) * 14]; // after the hand, a little behind it
      else { const most = Math.min(1, 1.2 / (Math.hypot(a.vx, a.vy) || 1)); a.vx *= most; a.vy *= most; } // no throw is too fast to follow
      a.x += a.vx * passed;
      a.y += a.vy * passed;
      const r = a.size / 2;
      if (a.x < r) { a.x = r; a.vx = Math.abs(a.vx); } else if (a.x > 1 - r) { a.x = 1 - r; a.vx = -Math.abs(a.vx); }
      if (a.y < r) { a.y = r; a.vy = Math.abs(a.vy); } else if (a.y > high - r) { a.y = high - r; a.vy = -Math.abs(a.vy); }
      for (const b of balls.slice(i + 1)) {
        const dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy) || .001, over = r + b.size / 2 + .006 - far;
        if (over <= 0) continue;
        const nx = dx / far, ny = dy / far, ma = a.size ** 2 * (a.held ? 2 : 1), mb = b.size ** 2 * (b.held ? 2 : 1), all = ma + mb; // a large one gives way less
        a.x -= nx * over * mb / all; a.y -= ny * over * mb / all;
        b.x += nx * over * ma / all; b.y += ny * over * ma / all;
        const hit = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (hit > .2 && now - knocked > 350) for (const { orb } of [a, b]) { const { left, top, width } = place.getBoundingClientRect(); knocked = now; orb.press({ clientX: left + (a.x + nx * r) * width, clientY: top + (a.y + ny * r) * width }); } // a hard knock goes through both
        if (hit > 0) { a.vx -= 2 * hit * mb / all * nx; a.vy -= 2 * hit * mb / all * ny; b.vx += 2 * hit * ma / all * nx; b.vy += 2 * hit * ma / all * ny; }
      }
      const speed = Math.hypot(a.vx, a.vy) || .001, calm = 1 + (.035 / speed - 1) * Math.min(1, passed); // back to the usual pace
      a.vx *= calm;
      a.vy *= calm;
    });
    for (const a of balls) { const r = a.size / 2; a.x = Math.max(r, Math.min(1 - r, a.x)); a.y = Math.max(r, Math.min(high - r, a.y)); } // also when others push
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
function open(part, first = false) {
  const change = () => {
    magazine?.remove();
    drifting?.();
    drifting = null;
    running?.();
    running = null;
    magazine = null;
    if (!part && here) { all[at].classList.remove("on"); at = first ? 0 : NAMES.indexOf(here) + 1; all.forEach((s, i) => { s.classList.remove("before", "after"); s.classList.toggle("on", i === at); }); }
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
      const app = piece.querySelector(".window");
      if (app) running = run(app);
      if (pages) magazine = new Magazine(pages, PAGES, name, ease);
    }
    if (part) deal(); else enter(at, true);
    scrollTo(0, 0);
    tell();
  };
  document.documentElement.classList.toggle("back", !part || (!!here && NAMES.indexOf(here) - NAMES.indexOf(part) === 1));
  if (document.startViewTransition && !quiet.matches && !body.classList.contains("open")) document.startViewTransition(change).ready.catch(() => {}); else change(); // a quicker press skips it
}

/** Slow, fast, slow: the curve of "ease-in-out". */
function ease(t) {
  let u = t;
  for (let i = 0; i < 6; i++) u -= (1.26 * u * (1 - u) ** 2 + 1.74 * u * u * (1 - u) + u ** 3 - t) / (1.26 * (1 - u) ** 2 + .96 * u * (1 - u) + 1.26 * u * u);
  return 3 * u * u * (1 - u) + u ** 3;
}

function show(on, fast = false) {
  if (on === body.classList.contains("open")) return;
  if (on) { menu.hidden = false; menu.offsetWidth; }
  menu.classList.toggle("fast", fast);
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
    const first = !link.matches("[data-work]"); // home is the first page, work is where one was
    if (here) { history.pushState(null, "", location.pathname); open("", first); } else if (first) { stop(); slide(0); }
    show(false, true);
  } else if (to === here) { show(false, true); scrollTo(0, 0); }
  else if (body.classList.contains("open")) { location.hash = to; setTimeout(show, 60, false, true); }
});
cta.onclick = () => {
  if (here) location.hash = NAMES[(NAMES.indexOf(here) + 1) % TOTAL];
  else if (at) location.hash = NAMES[at - 1];
  else step(1);
};
title.onclick = () => show(!body.classList.contains("open"));
const read = () => { const to = location.hash.slice(1), part = WORK[to] ? to : ""; if (part !== here) { stop(); open(part); show(false, true); } };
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
