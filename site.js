"use strict";
{
// A picture that opens large when it is pressed.
const large = (img) => `<button class="large" aria-haspopup="dialog">${img}</button>`;
const shot = (name, about) => `<figure>${large(`<img src="w/${name}.webp" alt="${about}">`)}</figure>`;
const ARROW = '<svg viewBox="0 0 82.3 72" fill="none" stroke="currentColor" aria-hidden="true"><path d="M.5 30.6h61.2L40.1 9l7.3-7.3L81.7 36 47.4 70.3 40.1 63l21.6-21.6H.5z"/></svg>';
// A chapter of a project's page.
const part = (name, about) => `<div class="part"><h2>${name}</h2><p>${about}</p></div>`;
/** One feature in the joined grid: what it does on top, and its words under it. */
const cell = (name, about, what, wide) => `<li class="${wide}"><div class="crossbox"><div class="stage" data-part="${what}"></div></div><h3>${name}</h3><p>${about}</p></li>`;
// Why a project was made, one choice in it, and what came of it.
const idea = (why, choice, result) => told("The idea", { Why: why, Choice: choice, Result: result });
const told = (name, lines) => `<div class="part"><h2>${name}</h2><dl class="idea">${Object.entries(lines).map(([what, value]) => `<div><dt>${what}</dt><dd>${value}</dd></div>`).join("")}</dl></div>`;
// The magazine in its own order: what opens it, then its four trends, each under its name
const TRENDS = [["Floral Frenzy", 2, 6, 4, 0], ["Hyper Color Pop", 6, 11, 12, 0], ["Dreamform Exaggerations", 11, 15, 22, 0], ["Jungle Chaos", 15, 18, 30, 0]]; // from which sheet, up to which, the page it starts on
const Trends = (sheets) => [`<nav class="trends" aria-label="The four trends">${TRENDS.map(([name, from, , page], i) => `<button data-to="${i}"><span class="cover4"><img src="a/${from}.webp" width="2400" height="1697" loading="lazy" decoding="async" alt=""></span><b>${name}</b><small>${page}</small></button>`).join("")}</nav>`,
  `<div class="spreads">${sheets.slice(0, 2).join("")}</div>`, ...TRENDS.map(([name, from, to, page]) => `<section class="trend"><h2>${name}<small>${page}–${page + (to - from) * 2 - 1}</small></h2><div class="spreads led">${sheets.slice(from, to).join("")}</div></section>`)];
document.addEventListener("click", (event) => { const to = event.target.closest(".trends button"); if (to) document.querySelectorAll(".trend")[to.dataset.to].scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
const HINT = '<p class="hint">Press a picture to see it larger</p>'; // on a phone, where they are small
// One long page, cut into pieces that load as you come to them.
const long = (from, wide, pieces, first = 0) => `<div class="long">${pieces.map(([about, high], i) => large(`<img src="${from}/${first + i}.webp" width="${wide}" height="${high}" loading="lazy" decoding="async" alt="${about}">`)).join("")}</div>`;
// The pages of Rybbon that one can go through, and what is said about each.
const TOUR = {
  desk: "Move the laptop to the other side, and the cursor crosses there.",
  files: "Drop files or a folder in the ring. They arrive in Downloads.",
  sound: "Hear your PC through the MacBook’s earphones, or the reverse.",
  camera: "Use the MacBook’s camera in a call on Windows.",
  scenes: "Set sound and microphone for a call in one press.",
};
// On its page each project has its own logo for a title, drawn after its artwork, in its own colours. All are of one height; this is how wide each is for it.
const LOGOS = { rybbon: 257 / 98, amplify: 600 / 242, inkmation: 600 / 189, rove: 600 / 177, ardent: 1288 / 262 };
const logo = (n) => `<span class="said">${WORK[n].name}</span><span class="word"><span><img src="l/${n}.svg" alt="" style="aspect-ratio:${LOGOS[n].toFixed(3)}"></span></span>`;
const WORK = {
  rybbon: { name: "Rybbon", facts: { Role: "Idea, design, motion and website", For: "Mac and Windows", Now: "Free and live", Year: "2026" }, kinds: ["Motion", "Visual", "Product"], short: "One mouse and keyboard for your Mac and PC. Sound, camera and files cross over too.", about: "One mouse and keyboard for your Mac and PC. Sound, camera and files cross over too.", link: '<a href="https://rybbon.app" target="_blank" rel="noopener">rybbon.app</a>', shots: [
    '<div data-part="desks"></div>',
    `<p class="hook">Two computers on one desk, acting like strangers.</p>`,
    idea("My PC and MacBook shared nothing, and every fix was one more hassle. So I made one app.", "Each computer is an orb, so you see at a glance where sound goes.", "A free app. Sound even follows your earphones when you plug them in elsewhere."),
    part("Try the app", TOUR.desk),
    `<div class="tour"><div class="hold"><div class="tabs">${Object.keys(TOUR).map((page) => `<button data-page="${page}" aria-pressed="${page === "desk"}">${page}</button>`).join("")}</div><div class="window"></div></div></div>`,
    part("Then and now", "From flat cards to orbs. Drag the line to compare."), '<div data-part="versions"></div>',
    `<ol class="reasons"><li><h3>Files as orbs</h3><dl><div><dt>At first</dt><dd>A card, graphs and a list.</dd></div><div><dt>Now</dt><dd>One ring, an orb for each file.</dd></div><div><dt>Why</dt><dd>You see everything in one place.</dd></div></dl></li><li><h3>One name for one action</h3><dl><div><dt>At first</dt><dd>Five names for moving the cursor.</dd></div><div><dt>Now</dt><dd>Two, used everywhere.</dd></div><div><dt>Why</dt><dd>An action is learned once.</dd></div></dl></li></ol>`,
    part("User journey", "From installing to the first call."), '<div class="journey" data-part="journey"></div>',
    part("Features", "Drag or press to try."), `<ul class="feats">${[cell("Send files", "Straight across your own network. Nothing is uploaded.", "send", "wide"),
      cell("Share sound", "One pair of earphones and one microphone for both.", "sound", ""),
      cell("Share camera", "The MacBook’s camera, in a call on Windows.", "camera", ""),
      cell("Switch scenes", "Sound and microphone set for a call, work or a film.", "scenes", "wide")].join("")}</ul><ul class="more" data-part="more"></ul>`,
    part("Privacy", "Only the computers you paired can connect."), '<div data-part="vault"></div>',
    part("Website", "Try each feature as you read, on a computer or a phone."), `<div class="show">${shot("website-dark", "The first screen of rybbon.app")}` +
    `<div class="phones">${["The website on a phone", "Sending files, on a phone", "Sharing sound, on a phone"].map((about, i) => `<div class="phone"><img src="w/phone-${i}.webp" alt="${about}"></div>`).join("")}</div></div>`,
    part("Design system", "One set of parts for the app and the website, kept in Figma."), '<div class="system" data-part="system"></div>'] },
  amplify: { name: "Amplify", facts: { Role: "Everything: concept, trends, writing, layouts and cover", Year: "November 2025" }, kinds: ["Motion", "Visual"], short: "A trend forecast magazine for spring and summer 2027, about dressing loud.", about: "A trend forecast magazine for spring and summer 2027, about dressing loud. Drag or press a page to turn it, or scroll down to see them all.", shots: ['<div class="mag"></div>', idea("A trend forecasting project: what will people wear in spring and summer 2027? My answer is maximalism.", "The magazine is as loud as the clothes in it, with whole pages of red, blue and yellow and large script titles.", "Four trends, each followed from its prints to its silhouettes, textures and fabrics."), HINT, ...Trends(["Cover and contents", "Creative imagination", "Floral frenzy", "Botanical garden silhouettes", "Texture garden", "Fabric finds", "Hyper color pop", "Color riot", "Chromatic sculptures", "Tactile chromatics", "Fabrics for hyper color pop", "Dreamform exaggerations", "Abstract prints", "Abstracted contours", "Surreal fabric and unreal surfaces", "Jungle chaos", "Wild silhouettes", "Jungle fabric and untamed textures"]
    .map((about, i) => `<figure class="sheet">${large(`<img src="a/${i}.webp" width="2400" height="1697" loading="lazy" decoding="async" alt="${about}">`)}</figure>`))] },
  inkmation: { name: "Inkmation", facts: { Role: "Event branding", With: "Kunal Kachwaha", At: "Tetrix", Year: "2026" }, kinds: ["Visual"], short: "Branding for a creative event about illustration, animation and visual storytelling.", about: "Branding for a creative event about illustration, animation and visual storytelling. It grew from one idea: every great story begins with a single stroke of ink.", shots: [HINT, shot("../k/cover", "The Inkmation logo over a wall of drawings"), told("The idea", { Challenge: "Give an illustration and animation event one visual voice across every touchpoint.", Outcome: "A logo, mascot, event graphics, merch and promotions that all start from a single stroke of ink." }), ...Inkmation(part, large)] },
  ardent: { name: "Ardent Club", facts: { Role: "Brand identity", Kind: "Personal project", Year: "2026" }, kinds: ["Visual"], short: "A brand identity for a golf lifestyle and athleisure brand.", about: "A brand identity for a golf lifestyle and athleisure brand, inspired by private clubs and quiet luxury.", shots: [HINT, ...Ardent.page(part, large, told)] },
  rove: { name: "Rove", facts: { Role: "From wireframes to finished screens", Kind: "Personal project" }, kinds: ["Product"], short: "A transit app for quick and easy planning, paying and riding across Delhi.", about: "Rove is a Delhi metro and bus app concept that brings planning, ticketing and live updates into one clear, accessible user experience.", shots: [HINT, long("t", 1920, [["The Rove logo behind the app’s home screen", 1507], ["A transit app for quick and easy planning, paying and riding across Delhi", 2020], ["Simplifying metro and bus travel across Delhi: plan and pay", 1236]]),
    told("The idea", { Problem: "A daily commute can mean checking one place for metro routes, another for bus numbers, and queuing to top up a card. We assume the friction comes from switching between tools, comparing fares by hand and hearing about delays too late. These are design assumptions, still to be tested with commuters.", Hypothesis: "If routes, fares, tickets, recharge and delay alerts live in one app, with large quick actions, a clear route comparison and step-by-step journey details, commuters will plan and pay with less effort and less uncertainty." }),
    part("Journey &amp; booking", "From choosing where to go to scanning the ticket at the gate, in five steps."), '<div class="trip" data-part="steps"></div>', part("From wireframe to screen", "The home screen and the ticket, first as a wireframe and then finished."), '<div class="wires" data-part="wires"></div>',
    long("t", 1920, [["The steps from understanding the task to the prototype, above the home screen", 3290]], 3), long("t", 1920, [["The logo and the app’s navigation bar", 1309], ["Colours and typefaces: Poppins and DM Sans", 956], ["Four opportunity areas", 948], ["The home screen on a phone", 948], ["Solutions, with the route results and the ticket screen", 2430], ["Wire framing: the layout skeleton of the key screens", 368], ["A wall of wireframes", 1328], ["Eighteen icons", 1029], ["The dark splash screen", 1248], ["Splash, log in, home and search", 2704], ["The route results on a phone", 1079]], 5), long("t", 1920, [["Commuting Delhi made easy, with the journey details", 1079], ["Wallet, travel alerts, station details, active trip and profile", 3244], ["The ticket with its QR code", 1440]], 17)] },
};
// The page about the designer. It opens as a project does, and stands before the first one.
const ABOUT = { name: "About", facts: { Studying: "Bachelor’s in design, NSUT", "Based in": "Delhi" }, about: "I design brands, magazines, motion and apps. I made Amplify, a whole magazine, and Rybbon, a free app that makes a Mac and a Windows PC work as one.", after: '<div class="ask"><a href="mailto:viveksagars11@gmail.com">Write to me</a><a href="vivek-sagar-resume.pdf" target="_blank" rel="noopener">Resume</a><a href="https://www.linkedin.com/in/vivek-s-58764a26a/" target="_blank" rel="noopener">LinkedIn</a><a href="https://www.behance.net/viveksagar8" target="_blank" rel="noopener">Behance</a></div>', title: "Hi, I’m Vivek", lead: "I’m a visual designer in Delhi, studying design at NSUT.", portrait: '<div class="portrait"><img src="about/vivek.webp" width="1060" height="1325" alt="Vivek by the sea, looking to the side"></div>', shots: [
  `<div class="lists">${[["Experience", [["2023–now", "Motion and video editor", "Freelance, Delhi"], ["2025–now", "Visual designer", "Tetrix, Delhi"]]], ["Education", [["2027", "B.Des.", "Netaji Subhas University of Technology"], ["2022", "Class XII", "St. Mary’s Christian School"]]]].map(([name, lines]) => `<section><h2>${name}</h2><ul>${lines.map((line) => (Array.isArray(line) ? `<li class="when"><small>${line[0]}</small><span>${line[1]}<i>${line[2]}</i></span></li>` : `<li>${line}</li>`)).join("")}</ul></section>`).join("")}</div>`,
  '<section class="skills"><h2>Skills</h2><b aria-hidden="true">01</b><i aria-hidden="true"></i><ul data-part="skills"></ul><small aria-hidden="true"></small></section>',
  `<section class="likes"><h2>Interests</h2><ul>${["Music", "Movies", "New tech"].map((one) => `<li>${one}</li>`).join("")}</ul></section>`,
  `<div class="tools"><h2>Tools</h2><ul class="kit">${["Figma", "After Effects", "Illustrator", "Photoshop", "Canva"].map((tool) => `<li><button aria-expanded="false"><img src="i/${tool.toLowerCase().replace(" ", "-")}.svg" alt=""><span>${tool}</span></button></li>`).join("")}<li><a href="https://claude.com/download" target="_blank" rel="noopener"><img src="i/claude.svg" alt=""><span>Claude</span></a></li></ul></div>`,
  '<div class="music"><h2>Listening to</h2><iframe title="Spotify: a song" data-testid="embed-iframe" style="border-radius:12px" src="https://open.spotify.com/embed/track/35EfXlRKogBr1RvrkFBMHr?utm_source=generator&theme=0&si=8d0cefb6cf5645c9" width="100%" height="152" frameborder="0" allowfullscreen allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe></div>'] };
// The page with every piece on it, see wall.js. Its panel lies on top of the projects.
const WALL = { name: "Wall", about: `${Wall.many} pieces from five projects, in one place.` };
const pageOf = (part) => (part === "about" ? ABOUT : part === "wall" ? WALL : Play.has(part) ? Play.about(part) : WORK[part]); // Play and what is in it, see play.js
// The magazine's pages, front and back of each sheet. Two are plain red.
const PAGES = Array.from({ length: 38 }, (_, i) => (i === 1 || i === 37 ? null : `m/${i}.webp`));

// The pages by the colour of their paper. A pile never has the same one twice.
const COLOURS = { white: [2, 3, 4, 5, 7, 10, 11, 14, 15, 17, 20, 21, 22, 25, 27, 32, 33, 35, 36], blue: [6, 18, 23, 28, 29, 34], red: [8, 13, 26, 30], yellow: [9, 19, 24, 31] };

/* One way of moving on the whole site: softly off, and a long way to its rest. soft() is the same curve as a number. */
const SOFT = "cubic-bezier(.3, 0, .1, 1)", soft = (x) => { let low = 0, high = 1; for (let i = 0; i < 20; i++) { const u = (low + high) / 2; if (.9 * u * (1 - u) ** 2 + .3 * u * u * (1 - u) + u ** 3 < x) low = u; else high = u; } return 3 * low * low * (1 - low) + low ** 3; };
const NAMES = Object.keys(WORK), TOTAL = NAMES.length, MAIL = "mailto:viveksagars11@gmail.com";
// A phone in a small film: pieces of the app one by one, then the page of the project itself comes up and stays (peep). Each piece has its second, place and size.
const PIECES = [["map", .1, 112, 318, 262, 96], ["ticket", .4, 178, 402, 192, 281], ["train", .5, 16, 292, 222, 67], ["route", .8, 128, 470, 246, 85], ["delay", 1.2, 34, 388, 186, 79], ["diverted", 1.4, 52, 540, 190, 80]];
const picture = (name, x, y, wide, high) => `<image href="t/${name}.webp" x="${x}" y="${y}" width="${wide}" height="${high}"/>`;
const PHONE = `<div class="main hand"><svg viewBox="0 0 512 1054" aria-hidden="true">
  <defs><linearGradient id="metal"><stop stop-color="#7d9cc0"/><stop offset=".012" stop-color="#4f7fb0"/><stop offset=".988" stop-color="#4f7fb0"/><stop offset="1" stop-color="#7d9cc0"/></linearGradient><clipPath id="glass"><rect width="390" height="844" rx="44"/></clipPath></defs>
  <path d="M-5 216q0-3 3-3h6v37h-6q-3 0-3-3zM-5 292q0-3 3-3h6v74h-6q-3 0-3-3zM-5 391q0-3 3-3h6v75h-6q-3 0-3-3zM517 317q0-3-3-3h-6v127h6q3 0 3-3z" fill="#8fa6c4"/>
  <rect width="512" height="1054" rx="78" fill="url(#metal)"/><rect x="6" y="6" width="500" height="1042" rx="72"/>
  <g transform="translate(24 25) scale(1.19)"><g clip-path="url(#glass)">${PIECES.map(([name, , ...place]) => picture(name, ...place)).join("")}</g></g></svg>
  <div class="peep"><div></div></div><svg viewBox="0 0 512 1054" aria-hidden="true"><path d="M154 20h204v5q-6 0-6 6v10a24 24 0 0 1-24 24H184a24 24 0 0 1-24-24V31q0-6-6-6z"/><rect x="215" y="11" width="82" height="5" rx="2.5" fill="#1b1b1d"/><circle cx="186" cy="40" r="7" fill="#101820"/><circle cx="186" cy="40" r="2.5" fill="#34566e"/></svg></div>`;
// The one thing on each slide: the project's main screen, or the magazine's pages in a pile.
/* A laptop as a real thing in space: a base with keys, a lid that turns on its hinge, and both are a pile of thin plates, so that they have an edge. */
const KEYS = [["esc", 1.5], ..."F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12".split(" ").map((k) => [k, 1]), ["", 1]], ROWS = [KEYS,
  [..."` 1 2 3 4 5 6 7 8 9 0 - =".split(" ").map((k) => [k, 1]), ["delete", 1.5]], [["tab", 1.5], ..."QWERTYUIOP[]\\".split("").map((k) => [k, 1])],
  [["caps lock", 1.8], ..."ASDFGHJKL;'".split("").map((k) => [k, 1]), ["return", 1.7]], [["shift", 2.3], ..."ZXCVBNM,./".split("").map((k) => [k, 1]), ["shift", 2.2]],
  [["fn", 1], ["control", 1], ["option", 1], ["command", 1.25], ["", 5.25], ["command", 1.25], ["option", 1], ["", .92], ["", .92], ["", .91]]];
const typed = ROWS.map((keys, row) => { // each row is 14.5 keys wide
  let x = 0;
  const high = row ? 54 : 34, y = row ? 44 + (row - 1) * 60 : 4;
  return keys.map(([name, wide]) => {
    const w = wide * 1000 / 14.5, left = x, one = name.length === 1;
    x += w;
    return `<rect x="${(left + 3).toFixed(1)}" y="${y}" width="${(w - 6).toFixed(1)}" height="${high}" rx="8" fill="url(#key)"/>${name ? `<text x="${(left + w / 2).toFixed(1)}" y="${y + high / 2 + (one ? 7 : 4)}" font-size="${one ? 20 : row ? 11 : 12}">${name === "&" ? "&amp;" : name}</text>` : ""}`;
  }).join("");
}).join("");
const plates = (n, name) => Array.from({ length: n }, (_, i) => `<i class="${name}" style="--n:${i}"></i>`).join("");
const LAPTOP = `<div class="main lap"><div class="body">
  <div class="base">${plates(18, "slab")}<div class="deck"><svg viewBox="0 0 1200 800" aria-hidden="true"><defs><linearGradient id="key" x2="0" y2="1"><stop stop-color="#26282c"/><stop offset="1" stop-color="#141518"/></linearGradient><pattern id="holes" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="1.7" fill="#2b2d31"/></pattern></defs>
    <rect x="34" y="62" width="50" height="352" fill="url(#holes)"/><rect x="1116" y="62" width="50" height="352" fill="url(#holes)"/>
    <rect x="93" y="56" width="1014" height="362" rx="14" fill="#0b0c0d"/><g transform="translate(100 60)" fill="#c9ccd1" text-anchor="middle">${typed}</g>
    <rect x="368" y="452" width="464" height="306" rx="16" fill="#5a5d63" stroke="#46494e" stroke-width="2"/><rect x="370" y="454" width="460" height="302" rx="15" fill="url(#pad)"/><defs><linearGradient id="pad" x2="1" y2="1"><stop stop-color="#6e7278"/><stop offset="1" stop-color="#5c5f65"/></linearGradient></defs></svg><div class="shine"></div></div></div>
  <div class="lid"><div class="back"></div>${plates(4, "slab")}<div class="front"><div class="screen"><img src="w/desk-laptop.webp" srcset="w/desk-laptop-small.webp 1440w, w/desk-laptop.webp 2880w" sizes="(max-width: 665px) 90vw, 60vw" alt=""></div><div class="dim"></div></div></div></div></div>`;
/* Stickers that land one by one: place of the middle and turn, first on a wide slide, then on a high one, and the size of each. They are small files, so none is shown larger than it is. */
const STICKERS = [["desk", 76, 32, 47, 9, 73, 28, 58], ["eye", 29, 25, 38, -11, 34, 22, 48], ["busy", 50, 47, 51, -5, 45, 47, 74], ["tetrix", 80, 70, 35, 8, 78, 66, 44], ["ears", 21, 56, 31, -9, 18, 65, 37], ["club", 62, 79, 31, 12, 80, 85, 34], ["drawer", 42, 80, 30, -8, 48, 71, 35]];
const GOODS = `<div class="main goods">${STICKERS.map(([name, x, y, wide, turn, x2, y2, wide2], i) => `<img src="k/${name}.webp" alt="" data-at="${.1 + i * .45}" style="--x:${x}%;--y:${y}%;--w:${wide}cqmin;--x2:${x2}%;--y2:${y2}%;--w2:${wide2}cqmin;--r:${turn}deg;--far:${.5 + i * .4}">`).join("")}</div>`;
const MAIN = { play: Wall.panel, rybbon: LAPTOP, amplify: '<div class="pile"></div>', inkmation: GOODS, rove: PHONE, ardent: Ardent.main };
/** What a page starts with: its title, its facts and its pictures. */
let turned = 0, gone = []; // counts the pages that were asked for; what fades the one that is left
function opening(part) {
  const { name, kinds, about, facts, link = "", after = "", shots } = pageOf(part);
  if (part !== "wall" && Play.has(part)) return Play.page(part);
  if (part === "wall") return `<header>${Play.back}<h1>Wall</h1></header><div class="orders-bar"><div class="orders" role="group" aria-label="Order"></div><span>${Wall.many} pieces</span></div><div class="wall"></div>`;
  if (part === "about") return `<header class="me"><div class="facts"><h1>${ABOUT.title}</h1><p>${ABOUT.lead}</p><p>${about}</p>${after}</div>${ABOUT.portrait}</header><div class="shots">${shots.join("")}</div>`;
  return `<header>${LOGOS[part] ? `<h1 class="logo">${logo(part)}</h1>` : `<h1>${name}</h1>`}<div class="facts"><p>${about}</p>${link}<dl>${Object.entries({ ...(kinds && { Work: kinds.join(", ") }), ...facts }).map(([what, value]) => `<div><dt>${what}</dt><dd>${value}</dd></div>`).join("")}</dl>${after}</div></header><div class="shots">${shots.join("")}</div>`;
}
const quiet = matchMedia("(prefers-reduced-motion: reduce)"), body = document.body;
const find = (what) => document.querySelector(what);
const slides = find(".slides"), piece = find(".piece"), menu = find(".menu"), list = find(".list"), cta = find(".cta"), title = find(".title"), tuck = find(".tuck");
let at = 0, here = "", magazine = null, running = null; // which slide is in front (the home page from the start), and which project is open

slides.innerHTML = '<section class="slide hero"><div><h1 class="greeting"><span>Hi, I’m Vivek,</span> <span>a visual designer</span> <span>based in Delhi.</span></h1></div></section>'
  + NAMES.map((n, i) => `<section class="slide panel" aria-label="${WORK[n].name}" style="z-index: ${i + 1}"><div><p class="corner"><span>(${i + 1})</span> ${WORK[n].kinds.join(", ")}</p>${MAIN[n]}<div class="intro"><h2>${WORK[n].name}</h2><p>${WORK[n].short} <a href="#${n}">View project <svg viewBox="0 0 11 8" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 4h10M7 1l3 3-3 3"/></svg></a></p></div></div></section>`).join("")
  + `<section class="slide panel" aria-label="Play" style="z-index: ${TOTAL + 1}"><div><p class="corner">For you to try</p>${MAIN.play}<div class="intro"><h2>Play</h2><p>${Play.about("play").about} <a href="#play">Play <svg viewBox="0 0 11 8" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 4h10M7 1l3 3-3 3"/></svg></a></p></div></div></section>`;
const all = [...slides.children], pile = find(".pile"), piled = [...slides.children].indexOf(pile.closest(".slide"));
find(".list ol").innerHTML = NAMES.map((n, i) => `<li><a href="#${n}"><span>0${i + 1}</span>${WORK[n].name}<img src="bar-${n}.webp" alt="" loading="lazy" draggable="false"></a></li>`).join("");
/** The menu: a card for each page, see deck.js */
const CARDS = [["home", "Home"], ...NAMES.map((n) => [n, WORK[n].name]), ["play", "Play"], ["about", "About"]];
menu.innerHTML = `<nav class="shelf" aria-label="Pages">${CARDS.map(([n, name], i) => `<a class="card" href="#${n === "home" ? "" : n}"${n === "home" ? " data-home" : ""}><span class="held"><span class="look">${n === "about" ? `<span class="who"><img src="about/vivek.webp" alt="" draggable="false"><span>${ABOUT.about}</span>${Object.entries(ABOUT.facts).map(([what, value]) => `<small>${what}</small><span>${value}</span>`).join("")}</span>` : i ? '<span class="view"></span>' : '<span class="reeled"></span><span class="says"></span>'}</span><span class="name"><b>${name}</b></span>${WORK[n] ? `<i>0${i}</i>` : ""}</span></a>`).join("")}</nav>`;
const deck = Deck(menu, () => here ? [piece, find(".side")] : [slides, find(".side")], () => here ? CARDS.findIndex(([n]) => n === (Play.has(here) ? "play" : here)) : at, (...given) => hang(...given));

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
      const at = soft(k / 40), rest = 1 - at;
      return { opacity: Math.min(1, at * 12), transform: `translateX(${side * rest}%) rotate(${turned * rest}deg) scale(${1 + rest / 3})` };
    });
    const leaf = img.animate(frames, { duration: 1300, delay: 250 + i * 1000, endDelay: (4 - i) * 1000, fill: "both" }); // one by one: the next comes when the last one lies
    leaf.pause();
    return leaf;
  });
  fresh = true;
}
/** The lid of the laptop swings up in one move, and its screen wakes on the way and lights the keys. Going away it shuts again. The parts answer as one animation. */
function lift(s) {
  const how = { duration: 1690, delay: 260, easing: SOFT, fill: "both" };
  const parts = [s.querySelector(".lid").animate([{ transform: "rotateX(-90deg)" }, { transform: "rotateX(14deg)" }], how), s.querySelector(".dim").animate([{ opacity: 1 }, { opacity: 1, offset: .45 }, { opacity: 0 }], how), s.querySelector(".shine").animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1 }], how)];
  const each = (what) => (...given) => { for (const part of parts) part[what](...given); };
  each("pause")();
  return { play: each("play"), finish: each("finish"), reverse: each("reverse"), set playbackRate(rate) { for (const part of parts) part.playbackRate = rate; }, set currentTime(time) { for (const part of parts) part.currentTime = time; } };
}
// A single picture rises from below while its slide comes closer.
const rises = all.map((s) => {
  if (s.querySelector(".lap")) return lift(s);
  if (s.querySelector(".cast")) return null;
  if (s.querySelector(".ar-hang")) return Ardent.lower(s);
  const rise = s.querySelector(".main:not(.goods)")?.animate([{ transform: "translateY(30%)", opacity: 0 }, { opacity: 1, offset: .6 }, { transform: "none", opacity: 1 }], { duration: 1300, delay: 195, easing: SOFT, fill: "both" });
  rise?.pause();
  return rise;
});
// Parts that come one after another, each in its place at once and quickly there.
const comes = all.map((s) => [...s.querySelectorAll("[data-at]")].map((node) => {
  const come = node.animate([{ opacity: 0, scale: .82 }, { opacity: 1, offset: .2 }, { opacity: 1, scale: 1 }], { duration: 1500, delay: 350 + node.dataset.at * 290, easing: SOFT, fill: "both" });
  come.pause();
  return come;
}));
// The film on the phone. A piece is there from one moment to the next, and at the end the first page of the project comes up over them.
const film = find(".hand"), filmed = all.indexOf(film.closest(".slide")), LONG = 3.1, peep = film.querySelector(".peep > div");
const reel = [...[...film.querySelectorAll("g > g > image")].map((node, i) => [node, [{ opacity: 0 }, { opacity: 0, offset: PIECES[i][1] / LONG }, { opacity: 1, offset: (PIECES[i][1] + .35) / LONG }, { opacity: 1 }]]),
  [peep, [{ transform: "translateY(101%)" }, { transform: "translateY(101%)", offset: 2.2 / LONG, easing: SOFT }, { transform: "none" }]]]
  .map(([node, frames]) => {
    const part = node.animate(frames, { duration: LONG * 1300, fill: "both" });
    part.pause();
    if (quiet.matches) part.cancel();
    return part;
  });
/** The top of the page itself, small, behind the glass: so opening it is only coming closer. It has a room of its own, so that nothing else on the site finds it. */
function small(peep, film) {
  const inside = peep.attachShadow({ mode: "open" }), sheet = find('link[href^="style.css"]').cloneNode(), page = el("article", { className: "piece", inert: true });
  page.innerHTML = opening("rove");
  [...page.querySelectorAll(".long img")].slice(3).forEach((img) => img.remove());
  page.querySelectorAll(".part, .trip").forEach((node) => node.remove());
  page.style.cssText = "position: absolute; top: 5.478%; left: 50%; width: calc(100vw - 2 * var(--frame) - var(--taken, 0px)); margin: 0; translate: -50%; transform-origin: 50% 0"; // as wide as the page is, and right under the notch: see Handset
  inside.append(sheet, page);
  const fit = () => { const column = page.querySelector(".shots").offsetWidth; if (column) page.style.scale = String(inPhone(film.offsetHeight / 2108, column)); };
  const sized = new ResizeObserver(fit);
  sized.observe(film); sized.observe(page);
  sheet.onload = fit;
}
small(peep, film);
/** What is on a slide comes in, or goes the way it came. */
const signs = Dots(all[0], find(".room"));
/** The home page and its card are one: the film itself hangs in the card while the menu is open, and moves with it, and the sentence too. */
const stage = menu.querySelector(".reeled"), words = menu.querySelector(".says"), room = find(".room");
words.append(all[0].querySelector(".greeting").cloneNode(true)); words.innerHTML = words.innerHTML.replaceAll("h1", "div");
/** k is how far the menu is open, box where the card is in it (x, y, w, h), and size how large the page is by now. */
function hang(k, { x, y, w, h, size, all, card }) {
  if (signs.node && signs.node.parentNode !== stage) stage.append(signs.node);
  const W = room.clientWidth, H = room.clientHeight, at = room.getBoundingClientRect(), mix = (a, b) => a + (b - a) * k, low = W < H, step = 15;
  const left = (at.left - all.left) * size, top = (at.top - all.top) * size, middle = low ? [.6, .4] : [.7, .46]; // where the film has its middle, see dots.js
  const small = low ? card.width / W : card.width / (Math.min(W, H) * .86), scale = mix(size, small);
  const across = mix(left + middle[0] * W * size, card.width * (low ? .56 : .5)), down = mix(top + middle[1] * H * size, card.height * .42);
  for (const node of [stage, words]) Object.assign(node.style, { width: `${W}px`, height: `${H}px` }); // before the sentence is measured
  const text = words.firstChild, long = text.offsetWidth || 1, big = mix(size, Math.min(1, (card.width - 2 * step) / long * .94)), edge = parseFloat(getComputedStyle(text).left) || step;
  stage.style.transform = `translate(${(across - middle[0] * W * scale).toFixed(2)}px, ${(down - middle[1] * H * scale).toFixed(2)}px) scale(${scale.toFixed(5)})`;
  stage.style.setProperty("--soft", `${(Math.min(1, k * 2.5) * 22).toFixed(2)}%`); // on the page the panel ends it at the right, in the card nothing does
  words.style.transform = `translate(${mix(left, step - edge * big).toFixed(2)}px, ${(mix(top + H * size, h - step + edge * big) - H * big).toFixed(2)}px) scale(${big.toFixed(5)})`;
}
/** Back on its page. */
function unhang() { if (signs.node && signs.node.parentNode === stage) { all[0].querySelector(".greeting").before(signs.node); signs.draw(); } }
/** The cards of the menu live: each has what its slide has, whole from the start, and it moves while the menu is open and the card is in sight. */
const lives = CARDS.map(([n], i) => {
  const card = menu.querySelectorAll(".card")[i], view = card.querySelector(".view"), eased = SOFT, ever = (node, frames, duration) => { const a = node.animate(frames, { duration, easing: "linear", iterations: Infinity }); a.cancel(); return a; };
  if (!view && i) return null;
  if (!i) return { card, start: () => signs.start(true), stop: signs.stop }; // the film and the sentence of the page itself, see hang
  view.innerHTML = MAIN[n].replace(/(id="|url\(#|href="#)([\w-]+)/g, "$1$2-card"); // names of its own for its colours
  if (n === "play") return { card, start() { Wall.cast(view.querySelector(".cast"), true); }, stop() {} };
  if (n === "amplify") { // its first page lies there already, and the others land on it, the cover last. A while later comes another round
    const own = view.querySelector(".pile"), any = () => Math.random() * 2 - 1, kinds = ["white", "blue", "yellow", "red"];
    let timer = 0, left = [], round = 0;
    const lay = (src, turned) => { const leaf = el("div", { className: "leaf", innerHTML: `<img src="${src}" alt="">` }); leaf.style.cssText = `--i:1;--x:${any()};--y:${any() * 5}%;--turn:${turned}deg`; own.append(leaf); return leaf.firstChild; };
    const page = (kind) => PAGES[COLOURS[kind][round % COLOURS[kind].length]];
    const begin = () => { clearTimeout(timer); own.replaceChildren(); left = [...kinds.slice(1), ""]; lay(page("white"), 14); };
    const next = async () => {
      if (!left.length) { round++; left = [...kinds, ""]; }
      const kind = left.shift(), img = lay(kind ? page(kind) : PAGES[0], 25 + any() * 15), side = any() * 50, turned = any() * 10;
      const land = img.animate(Array.from({ length: 41 }, (_, k) => { const at = soft(k / 40), rest = 1 - at; return { opacity: Math.min(1, at * 12), transform: `translateX(${side * rest}%) rotate(${turned * rest}deg) scale(${1 + rest / 3})` }; }), { duration: 1170, fill: "both" });
      land.pause();
      await img.decode().catch(() => {});
      if (!img.isConnected) return;
      land.play();
      if (own.children.length > 6) { const old = own.firstChild; old.animate({ opacity: [1, 0] }, { duration: 400, delay: 900, fill: "both" }).finished.then(() => old.remove(), () => {}); }
      timer = setTimeout(next, left.length ? 260 : 6000);
    };
    begin();
    if (quiet.matches) lay(PAGES[0], 22);
    return { card, fresh: begin, start() { clearTimeout(timer); timer = setTimeout(next, 200); }, stop() { clearTimeout(timer); } };
  }
  let parts;
  if (n === "rybbon") { // the lid goes down a little and up again, and the screen with it
    parts = [ever(view.querySelector(".lid"), [{ transform: "rotateX(14deg)", easing: eased }, { transform: "rotateX(-58deg)", offset: .3, easing: eased }, { transform: "rotateX(14deg)", offset: .65 }, { transform: "rotateX(14deg)" }], 5200),
      ever(view.querySelector(".dim"), [{ opacity: 0, easing: eased }, { opacity: .85, offset: .3, easing: eased }, { opacity: 0, offset: .65 }, { opacity: 0 }], 5200)];
  } else if (n === "inkmation") { // one sticker is there, and the others come after it as they do on the slide
    const others = [...view.querySelectorAll(".goods img")].filter((img) => !img.src.includes("busy"));
    parts = others.map((img, k) => { const a = img.animate([{ opacity: 0, scale: .82 }, { opacity: 1, offset: .55 }, { opacity: 1, scale: 1 }], { duration: 910, delay: 100 + k * 80, easing: SOFT, fill: "both" }); if (quiet.matches) a.finish(); else a.pause(); return a; });
    return { card, fresh() { for (const a of parts) { a.pause(); a.currentTime = 0; } }, start() { for (const a of parts) if (a.playState !== "finished") a.play(); }, stop() { for (const a of parts) if (a.playState === "running") a.pause(); } };
  } else if (n === "ardent") { // the two tags swing a little, each in its own time
    parts = [...view.querySelectorAll(".ar-hang img")].map((img, i) => ever(img, Array.from({ length: 25 }, (_, k) => ({ transform: `rotate(${((i ? -1.7 : 1.9) * Math.sin(k / 12 * Math.PI)).toFixed(3)}deg)` })), 3600 + i * 500));
  } else { // the page goes down, the app is there, and the page comes up again
    const peep = view.querySelector(".peep > div");
    parts = [ever(peep, [{ transform: "none" }, { transform: "none", offset: .2, easing: eased }, { transform: "translateY(101%)", offset: .4 }, { transform: "translateY(101%)", offset: .7, easing: eased }, { transform: "none", offset: .9 }, { transform: "none" }], 5600)];
    small(peep, view.querySelector(".hand"));
  }
  return { card, start() { for (const a of parts) a.play(); }, stop() { for (const a of parts) a.pause(); }, rest() { for (const a of parts) a.cancel(); } };
}).filter(Boolean);
const sight = new IntersectionObserver((seen) => { for (const { target, isIntersecting } of seen) { const life = lives.find((l) => l.card === target); life.seen = isIntersecting; live(); } }, { root: menu.querySelector(".shelf") });
for (const life of lives) sight.observe(life.card);
let awake = false; // whether the menu is open, and all has come to its place
function live(on = awake) {
  awake = on;
  if (body.classList.contains("open") && !(on && !lives[0].seen)) lives[0].start(); else if (here || at || on) lives[0].stop();
  for (const life of lives.slice(1)) { const go = on && life.seen && !quiet.matches; if (go !== !!life.goes) { life.goes = go; if (go) life.start(); else life.stop(); } }
}
let said = false;
/** The sentence of the home page, the first time it is seen: a dark block stands for each word, and one after another they give way to them. */
function say() {
  if (said) return;
  said = true;
  if (quiet.matches) return;
  const lines = [...all[0].querySelector(".greeting").children], covers = [], move = (node, from, duration, delay) => node.animate({ opacity: [from, 1 - from] }, { duration, delay, easing: "cubic-bezier(.33, 1, .68, 1)", fill: "both" });
  for (const line of lines) line.replaceChildren(...line.textContent.split(" ").flatMap((text, i) => {
    const word = el("i", {}, el("s", { textContent: text }), el("b", { ariaHidden: "true" }));
    covers.push(word.lastChild);
    move(word, 0, 260, 0);
    return i ? [" ", word] : [word];
  }));
  const moves = covers.flatMap((cover, i) => [move(cover, 1, 520, 420 + i * 120), move(cover.previousSibling, 0, 520, 420 + i * 120)]);
  moves.at(-1).finished.then(() => { for (const cover of covers) cover.remove(); for (const m of moves) m.cancel(); }, () => {});
}
function enter(index, on) {
  if (!index) { if (on) { signs.start(); say(); } else signs.stop(); return; }
  if (on) shown.add(index);
  if (index === piled) { heap(on); return; }
  if (index === TOTAL + 1) { Wall.cast(all[index].querySelector(".cast"), on); return; }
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
let lying = false;
async function heap(on) {
  if (!on) { if (!fresh) for (const a of leaves) a.reverse(); return; }
  if (!fresh) deal();
  if (lying) { fresh = false; for (const a of leaves) a.finish(); return; } // the cover has just come back to it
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
  goal.x = Math.min(1, e.clientX / slides.clientWidth * 2 - 1); // from the middle of what is left beside the panel
  goal.y = e.clientY / innerHeight * 2 - 1;
  follows ||= requestAnimationFrame(follow);
});

/** The window of Rybbon itself, with two made-up computers in it. It rests while out of sight. Gives back what loads and what ends it. */
function run(place) {
  const frame = el("iframe", { title: "Rybbon, running on this page with two made-up computers" }); // empty until load()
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
  const tabs = [...place.previousElementSibling.children], words = place.closest(".tour").previousElementSibling.querySelector("p");
  const mark = (page) => { for (const tab of tabs) tab.setAttribute("aria-pressed", tab.dataset.page === page); if (TOUR[page]) words.textContent = TOUR[page]; };
  for (const tab of tabs) tab.onclick = () => { mark(tab.dataset.page); inside()?.go(tab.dataset.page); };
  frame.onload = () => {
    if (!frame.src) return;
    tell();
    frame.classList.add("ready");
    const now = tabs.find((tab) => tab.ariaPressed === "true").dataset.page;
    if (now !== "desk") inside()?.go(now); // pressed before it was there
    frame.contentDocument.addEventListener("click", () => setTimeout(() => mark([...frame.contentDocument.querySelectorAll("[id^=page-]")].find((page) => page.offsetWidth)?.id.slice(5))));
  };
  place.append(frame);
  sized.observe(place);
  seen.observe(place);
  return { load() { frame.src = "app/demo/index.html"; }, end() { sized.disconnect(); seen.disconnect(); } };
}
list.addEventListener("dragstart", (e) => e.preventDefault());
/** Which project the button opens: the next one, or the one in front. */
const aim = () => here ? (NAMES.indexOf(here) + 1) % TOTAL : Math.min(Math.max(at, 1), TOTAL) - 1;
/** The line under the names at the top goes to the one that is on. */
const cells = find(".cells");
function underline() {
  const on = cells.querySelector("[aria-current]");
  cells.style.setProperty("--x", `${on ? on.offsetLeft : 0}px`);
  cells.style.setProperty("--w", on ? on.offsetWidth : 0);
}
new ResizeObserver(underline).observe(cells);
document.fonts?.ready.then(underline);
/** The address says where one is: the home page, the work or a project. So Back and a reload lead to the same place. */
function mark() {
  const hash = here ? `#${here}` : at ? "#work" : "";
  if (location.hash !== hash) history.pushState({ at }, "", location.pathname + location.search + hash);
  else if (!here) history.replaceState({ at }, "");
}
/** With more projects than fit, the list fades out where it goes on. */
function ends() {
  const over = list.scrollWidth - list.clientWidth; // on a phone they are a row
  list.classList.toggle("before", over > 1 && list.scrollLeft > 2); list.classList.toggle("after", over > 1 && list.scrollLeft < over - 2);
  const more = list.scrollHeight - list.clientHeight;
  list.classList.toggle("above", more > 1 && list.scrollTop > 2); list.classList.toggle("below", more > 1 && list.scrollTop < more - 2);
}
list.addEventListener("scroll", ends, { passive: true });
new ResizeObserver(ends).observe(list);
/** With more projects than fit, the list glides to the one that is on, but only once the page has changed: Safari puts a list that moves by itself in the wrong place meanwhile. */
let gliding = 0;
function listed() {
  cancelAnimationFrame(gliding);
  const row = list.scrollWidth > list.clientWidth + 1, [size, seen, start0, long, scroll] = row ? ["scrollWidth", "clientWidth", "offsetLeft", "offsetWidth", "scrollLeft"] : ["scrollHeight", "clientHeight", "offsetTop", "offsetHeight", "scrollTop"];
  if (list[size] <= list[seen] + 1 || document.documentElement.dataset.moving) return;
  const on = list.querySelector("[aria-current=true]"), from = list[scroll], way = Math.min(Math.max(on ? on[start0] + on[long] / 2 - list[seen] / 2 : 0, 0), list[size] - list[seen]) - from;
  if (Math.abs(way) < 1) return;
  if (quiet.matches) { list[scroll] = from + way; return; }
  let start = 0;
  const glide = (now) => { start ||= now; const t = Math.min(1, (now - start) / 600); list[scroll] = from + way * soft(t); if (t < 1) gliding = requestAnimationFrame(glide); };
  gliding = requestAnimationFrame(glide);
}
for (const kind of ["wheel", "touchstart", "pointerdown"]) list.addEventListener(kind, () => cancelAnimationFrame(gliding), { passive: true });
/** What stands at the side belongs to the slide in front, or to the open project. */
function tell() {
  const n = here ? NAMES.indexOf(here) + 1 : at;
  [...list.querySelectorAll("li")].forEach((li, i) => li.setAttribute("aria-current", i + 1 === n));
  listed();
  NAMES.forEach((name, i) => { const card = menu.querySelector(`.card[href="#${name}"]`); if (i + 1 === n) card.setAttribute("aria-current", "true"); else card.removeAttribute("aria-current"); }); // the menu marks the same one
  const word = WORK[here] ? "Next" : "View", what = !here && at > TOTAL ? "Play" : here || at ? WORK[NAMES[aim()]].name : "Work"; // the button says what it opens
  cta.innerHTML = `<span><small>${word}</small> <b>${what}</b></span>${ARROW}`;
  cta.classList.toggle("start", !here && !at);
  document.querySelectorAll(".cells a[href='#about'], .cells a[href='#play'], .card[href='#about'], .card[href='#play']").forEach((a) => { if (here ? a.hash === `#${Play.has(here) ? "play" : here}` : at > TOTAL && a.hash === "#play") a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  for (const [where, on] of [["home", !here && !at], ["work", !!WORK[here] || !here && !!at && at <= TOTAL]]) document.querySelectorAll(`[data-${where}]`).forEach((a) => { if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  underline();
}

/** Where each panel is. Those up to the one in front lie on each other, the older ones further back, so that their upper edges show. The
    others wait at the sides, turned a little: one at the right, the next at the left. */
function stack(old = at) {
  all.forEach((s, i) => {
    s.classList.toggle("on", i === at);
    if (!i) return;
    s.classList.toggle("away", i > at);
    s.style.setProperty("--deep", Math.max(0, at - i));
    s.style.setProperty("--from", i % 2 ? 1 : -1);
    s.style.setProperty("--wait", `${Math.max(0, at > old ? i - old - 1 : old - i) * 117}ms`); // more than one at a time: one after another
    s.inert = i !== at;
  });
}
const lap = find(".slides .lap");
const shown = new Set(); // the panels on which everything has come in already
/** Bring a slide to the front. */
function slide(to) {
  bring((to + all.length) % all.length); // the last is followed by the home page
}
/** The home page, which is where one arrives. */
const home = () => bring(0);
function bring(to) {
  if (to === at) return;
  const old = at;
  at = to;
  if (!old || !to) enter(0, !to);
  for (const n of shown) if (n > to) shown.delete(n); // it comes in anew next time
  stack(old);
  if (to && !shown.has(to)) enter(to, true);
  tell();
  mark();
}
/** Open a project. The address says which one, so that Back works and a project can be sent to somebody. */
const COLOUR = { rybbon: "#4fb9cf", amplify: "#e03a3a", inkmation: "#f08a2c", rove: "#a7f07e", ardent: "#a9b06a" }; // the light at the edge has the colour of where it leads
/** The pictures further down come one after another once the page stands, so that a quick scroll finds them there. */
async function ahead(pictures) {
  if (navigator.connection?.saveData) return;
  for (const one of pictures) {
    if (!one.isConnected) return;
    if (one.complete && one.naturalWidth) continue;
    one.fetchPriority = "low"; one.loading = "eager";
    await new Promise((done) => { one.addEventListener("load", done, { once: true }); one.addEventListener("error", done, { once: true }); if (one.complete && one.naturalWidth) done(); setTimeout(done, 5000); });
  }
}

let moving = null; // the change from one page to another that is under way
let crossing = 0; // to which side one goes, while it is asked for at an edge
/* Back and Forward lead to where one was on the page, and not to its top. Each step of the history has a number, and each number a place. */
const spots = new Map(); let place = 0, spot = 0, steps = Date.now();
function came() {
  if (history.state?.id) { place = history.state.id; spot = spots.get(place) || 0; return; }
  place = ++steps; spot = 0; history.replaceState({ ...history.state, id: place }, "");
}
// A reload keeps the place too. Left to itself, the browser looks for it before the page stands, and ends elsewhere.
history.scrollRestoration = "manual";
try { const [id, y] = JSON.parse(sessionStorage.getItem("spot")) || []; if (id && id === history.state?.id) spots.set(id, y); } catch {}
const keep = () => { try { sessionStorage.setItem("spot", JSON.stringify([place, here ? Math.round(scrollY) : 0])); } catch {} };
addEventListener("pagehide", keep); document.addEventListener("visibilitychange", () => { if (document.hidden) keep(); });
addEventListener("scroll", () => { if (here && here === going && !body.classList.contains("open")) spots.set(place, scrollY); }, { passive: true });
let going = ""; // the page that is asked for, which is not there yet while the old one fades
let projects = false; // Work was pressed on the wall: then a project comes, and not the panel of the wall
function open(part, first = false, work = false, dark = false) {
  const own = projects; projects = false;
  going = part;
  const held = part === "rove" && !here && NAMES[at - 1] === part && !quiet.matches && !body.classList.contains("open") ? phoneOf(all[at]) : null; // the phone one presses is the one that comes closer
  if (held && !dark) { // its panel turns black first, as what is around the phone is black
    slides.classList.add("dark");
    setTimeout(() => { if (going === part && !here) open(part, first, work, true); slides.classList.remove("dark"); }, 200);
    return;
  }
  const calm = quiet.matches || body.classList.contains("open") || spot > 0; // a card of the menu that grows is arrival enough
  // What goes along from one page to the next: the cover of the magazine, or the pieces of the wall. All else fades around it.
  const shownWell = (node) => { const r = node?.getBoundingClientRect(); return r && r.width && r.bottom > 0 && r.top < innerHeight ? node : null; }, still = quiet.matches || body.classList.contains("open") || spot > 0;
  const cover = still ? null : part === "amplify" ? shownWell(here === "wall" ? piece.querySelector(".wall.heaped [data-cover] img") : !here && at === piled ? pile.querySelector(".leaf:last-child img") : null) : null;
  const closes = !still && !part && !first && here === "amplify" && magazine?.closed && shownWell(magazine.home) ? magazine : null;
  const pieces = still ? null : !part && !first && !own && here === "wall" ? Wall.rects(piece) : part === "wall" && here === "play" ? Wall.rects(piece) : null;
  if (cover) cover.style.viewTransitionName = "lead";
  const front = closes?.cover(); if (front) front.style.viewTransitionName = "lead";
  let lead = null, changing = false, waiting = null; // the panel that comes in only once the page has changed
  const change = () => {
    let walls = false;
    if (cover) cover.style.viewTransitionName = "";
    lying = !!closes; Wall.from = pieces;
    if (viewer.open) viewer.close();
    magazine?.remove();
    if (here) Parts.end();
    running?.();
    running = null;
    magazine = null;
    if (!part && here) { all[at].classList.remove("on"); at = first ? 0 : own ? (at && at <= TOTAL ? at : 1) : Play.has(here) ? TOTAL + 1 : NAMES.indexOf(here) + 1 || at || +work; stack(); }
    const from = NAMES.indexOf(here);
    here = part;
    body.classList.toggle("page", !!part);
    body.classList.toggle("home", !part);
    body.classList.toggle("walled", part === "wall"); body.classList.toggle("played", !!part && part !== "wall" && Play.has(part));
    body.classList.toggle("cover", part === "amplify"); // the site gets the red edge of the magazine
    piece.hidden = !part;
    piece.replaceChildren();
    title.setAttribute("aria-label", part ? "Vivek Sagar, menu" : "Design portfolio, menu");
    document.title = part ? `${pageOf(part).name}, Vivek Sagar` : "Vivek Sagar, designer";
    if (part) {
      const { name, kinds } = pageOf(part), next = NAMES[(NAMES.indexOf(part) + 1) % TOTAL];
      piece.innerHTML = `${opening(part)}
        ${Play.has(part) ? "" : `<footer class="end"><div class="hold"><div class="stay"><div class="low"><a class="next" href="#${next}"><small>${kinds ? "Next" : "First"} project</small><b class="logo">${logo(next)}</b>${ARROW}</a><nav aria-label="Elsewhere"><a href="https://www.linkedin.com/in/vivek-s-58764a26a/" target="_blank" rel="noopener">LinkedIn</a><a href="https://www.behance.net/viveksagar8" target="_blank" rel="noopener">Behance</a><a href="vivek-sagar-resume.pdf" target="_blank" rel="noopener">Resume</a><a href="${MAIL}">Email</a></nav></div></div></div></footer>`}`; // Play and what is in it end without one
      const pages = piece.querySelector(".mag");
      for (const place of piece.querySelectorAll("[data-part]")) Parts[place.dataset.part](place);
      if (WORK[part]) Parts.words(piece);
      if (part === "wall") walls = true;
      if (part === "rybbon") Parts.arrive(piece);
      if (part === "amplify") Parts.climb(piece);
      if (part === "inkmation") Parts.stick(piece);
      if (part === "about") Parts.me(piece);
      if (part === "ardent") { const rest = Ardent.live(piece), back = Prop(part, viewer), clear = calm ? () => {} : Roll(way, piece.querySelector(".shots img")); running = () => { rest(); back(); clear(); }; }
      const app = piece.querySelector(".window");
      if (app) { // it is loaded once the ring has opened, so that it does not hold it up
        const demo = run(app), back = Ball(app.querySelector("iframe"), viewer), rest = Grow(piece.querySelector(".tour")), later = calm && !quiet.matches && setTimeout(demo.load, 1000), clear = quiet.matches ? demo.load() : later ? () => clearTimeout(later) : Opening(demo.load);
        running = () => { demo.end(); back(); rest(); clear?.(); };
      }
      if (part === "inkmation") { const rest = Eye(piece.querySelector(".shots"), viewer), dry = Ink(), clear = calm ? () => {} : Curtain(piece.querySelector("img[width], .shots img")); running = () => { rest(); dry(); clear(); }; }
      if (part === "rove") { const rest = Line(from), back = Prop(part, viewer), clear = calm ? () => {} : Handset(piece, piece.querySelector(".long img"), held); running = () => { rest(); back(); clear(); }; }
      if (part === "amplify") running = Prop(part, viewer);
      if (pages) { magazine = new Magazine(pages, PAGES, name, ease, !!cover || !!way); if (cover) { lead = magazine.cover(cover.currentSrc); lead.style.viewTransitionName = "lead"; } }
    }
    if (part) { shown.clear(); deal(); signs.stop(); Motion(piece, !!WORK[part]); } else if (changing && at && !pieces && !closes) { waiting = all[at]; waiting.classList.add("holds"); } else enter(at, true);
    const low = piece.querySelector(".end"); if (low) { Pour(low); Rise(low); }
    scrollTo(0, 0);
    if (walls) running = Wall.open(piece); else if (part && Play.has(part)) running = Play.open(piece, part);
    if (spot && part) scrollTo(0, spot);
    if (closes) { lead = pile.querySelector(".leaf:last-child img"); lead.style.viewTransitionName = "lead"; }
    lying = false; Wall.from = null;
    tell();
    if (WORK[part]) { hint(); setTimeout(ahead, 2500, [...piece.querySelectorAll('img[loading="lazy"]')]); }
  };
  // From one page to another each project comes in its own way, see cross.js. From and to the start it comes closer or goes away.
  const way = here && part && !Play.has(here) && !Play.has(part) ? crossing || (NAMES[(NAMES.indexOf(here) + 1) % TOTAL] === part || NAMES.indexOf(part) > NAMES.indexOf(here) ? 1 : -1) : 0, root = document.documentElement;
  crossing = 0;
  const names = () => { // only when it begins: until then the one before may still be under way
    root.classList.toggle("back", !part);
    root.classList.toggle("cross", !!way);
    root.classList.toggle("leftward", way < 0);
    root.dataset.to = part && (way || WORK[part] || part === "about") ? part : part && Play.has(part) ? "wall" : "";
    root.dataset.from = here && Play.has(here) ? "wall" : here; // the edge of Amplify goes with its page
    root.classList.toggle("lifted", !!(cover || closes));
  };
  const flat = here === "rybbon" ? Parts.still : here === "amplify" && !closes && magazine?.still ? () => magazine.still() : part && !here && at === 0 && !body.classList.contains("open") ? signs.still : null;
  if (flat && part !== here && /Apple/.test(navigator.vendor) && !quiet.matches) { // see there
    const mine = ++turned;
    // While the page of Amplify still turns, a press waits for it: cut short, Safari shows nothing at all for a moment.
    const turning = here === "amplify" && root.dataset.moving ? moving.finished.catch(() => {}) : Promise.resolve();
    turning.then(() => mine === turned && flat()).then(() => { if (mine === turned) leave(); });
  } else if (part && !here && all[at].contains(lap) && /Apple/.test(navigator.vendor) && !quiet.matches && !body.classList.contains("open")) { // it goes first, for the same reason
    const mine = ++turned;
    lap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: "ease" }).finished.then(() => { if (mine === turned) { lap.style.opacity = 0; go(); } }, () => {});
  } else { turned++; leave(); }
  /** The page of Rybbon takes Safari a moment to build, in which nothing moves. So what is there goes before it. */
  function back() { for (const fade of gone) fade.cancel(); gone = []; for (const panel of all) panel.classList.remove("leaves"); }
  function leave() {
    if (part !== "rybbon" || here === part || cover || quiet.matches || !/Apple/.test(navigator.vendor) || body.classList.contains("open")) return go();
    const mine = turned;
    back();
    if (!here) for (const panel of all) panel.classList.toggle("leaves", panel !== all[at]); // covered by the one in front, so that Safari has less to fade
    const fades = gone = [piece, ...all, find("body > .curtain")].filter(Boolean).map((node) => node.animate({ opacity: [0] }, { duration: 260, easing: "ease", fill: "forwards" }));
    fades[0].finished.then(() => { if (mine === turned) go(); else for (const fade of fades) fade.cancel(); }, () => {});
  }
  function go() {
  names();
  if (document.startViewTransition && !pieces && !quiet.matches && !body.classList.contains("open")) {
    let sheet = null; changing = true;
    const move = document.startViewTransition(() => { back(); change(); if (part === "amplify" && !cover) sheet = Sheet(way < 0); }); // a quicker press skips it
    move.ready.then(() => sheet?.start(), () => sheet?.clear());
    move.finished.finally(() => { sheet?.clear(); if (lead) lead.style.viewTransitionName = ""; if (cover) magazine?.uncover?.(); });
    // Safari draws what stands in space flat while a page changes, and begins its movements anew after it. So what is on a panel comes after that.
    move.finished.finally(() => {
      const panel = waiting; lap.style.opacity = "";
      if (!panel) return;
      panel.classList.remove("holds");
      if (here || all[at] !== panel) return;
      if (panel.contains(lap)) lap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: "ease" });
      enter(at, true);
    });
    root.dataset.moving = "yes"; moving = move;
    move.ready.catch(() => {});
    move.finished.finally(() => { if (moving === move) { delete root.dataset.moving; setTimeout(listed, 60); } });
  } else { back(); change(); }
  }
}

/** A picture at a size where its words can be read, to be moved about. It opens at the place that was pressed. */
let opened = 0; // when a picture was last pressed open
const viewer = find(".viewer"), sheet = viewer.querySelector(".sheet");
function enlarge(button, e) {
  const from = button.querySelector("img"), covers = (r) => { if (!button.closest(".ar-club")) return r; const s = Math.max(r.width / from.naturalWidth, r.height / from.naturalHeight), width = from.naturalWidth * s, height = from.naturalHeight * s; return { left: r.left + (r.width - width) / 2, top: r.top + (r.height - height) * parseFloat(getComputedStyle(from).objectPosition.split(" ")[1]) / 100, width, height }; }, box = covers(from.getBoundingClientRect());
  const x = e.detail ? (e.clientX - box.left) / box.width : .5, y = e.detail ? (e.clientY - box.top) / box.height : 0;
  sheet.innerHTML = `<img src="${from.src}" alt="${from.alt}">`;
  viewer.showModal(); opened = performance.now();
  // Three times as wide as on a phone, and never past what the picture holds
  const whole = button.closest(".posters, .passes, .rails, .event, .ar-club"), ratio = whole ? from.naturalHeight / from.naturalWidth : box.height / box.width; // these are seen whole
  const wide = whole ? Math.min(from.naturalWidth, sheet.clientWidth, sheet.clientHeight / ratio) : Math.min(from.naturalWidth || 2400, Math.max(sheet.clientWidth, Math.min(2400, box.width * 3)));
  Object.assign(sheet.firstChild.style, { width: `${wide}px`, height: `${wide * ratio}px` });
  sheet.scrollTo(x * wide - sheet.clientWidth / 2, y * wide * ratio - sheet.clientHeight / 2);
  if (quiet.matches) return;
  // It grows out of its place, and goes back into it.
  const img = sheet.firstChild, close = viewer.querySelector("button"), black = "rgb(14 13 13)", clear = "rgb(14 13 13 / 0)"; let all = [];
  // In the row of the club a picture is larger than its frame: it starts as what is seen of it there.
  const frame = button.closest(".ar-club") && button.getBoundingClientRect();
  const cut = (a) => frame ? { clipPath: a ? `inset(${[(frame.top - a.top) / a.height, (a.left + a.width - frame.right) / a.width, (a.top + a.height - frame.bottom) / a.height, (frame.left - a.left) / a.width].map((v) => `${(v * 100).toFixed(2)}%`).join(" ")})` : "inset(0)" } : {};
  const move = (direction) => {
    all.forEach((a) => a.cancel());
    const a = covers(from.getBoundingClientRect()), z = img.getBoundingClientRect(), go = (node, frames, more) => node.animate(frames, { duration: 715, easing: SOFT, fill: "both", direction, ...more });
    all = [go(img, [{ transform: `translate(${a.left - z.left}px, ${a.top - z.top}px) scale(${a.width / z.width}, ${a.height / z.height})`, transformOrigin: "0 0", ...cut(a) }, { transform: "none", transformOrigin: "0 0", ...cut() }]), go(viewer, [{ backgroundColor: clear, borderColor: clear }, { backgroundColor: black, borderColor: black }], { easing: "ease" }), go(close, [{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }])];
    return Promise.all(all.map((a) => a.finished));
  };
  viewer.classList.add("grown"); from.style.visibility = "hidden";
  tidy = () => { all.forEach((a) => a.cancel()); from.style.visibility = ""; viewer.classList.remove("grown"); shut = tidy = null; };
  shut = () => { shut = () => {}; move("reverse").then(() => viewer.close(), () => {}); };
  move("normal").catch(() => {});
}
/** A double page of the magazine leaves its place, folds a little at its middle on the way, as paper does, and lies there large. It goes back the way it came. */
let shut = null, tidy = null, nearer = null; // sends it back, leaves nothing of it behind, and on a touch screen brings it nearer
function unfold(button, e) {
  const from = button.querySelector("img"), box = from.getBoundingClientRect(), ratio = box.height / box.width;
  sheet.innerHTML = `<img src="${from.src}" alt="${from.alt}">`;
  viewer.classList.add("opens");
  viewer.showModal(); opened = performance.now();
  const img = sheet.firstChild, close = viewer.querySelector("button"), W = sheet.clientWidth, H = sheet.clientHeight;
  const most = from.naturalWidth || 2400, edge = wide.matches ? 60 : 0, w = Math.min(most, W - edge, (H - 60) / ratio); // both its sides, whole
  Object.assign(img.style, { width: `${w}px`, height: `${w * ratio}px`, visibility: "hidden" });
  const touch = !wide.matches || matchMedia("(hover: none)").matches, note = touch && el("p", { className: "note", textContent: "Press to look closer" });
  if (note) viewer.append(note);
  let near = false, done = false;
  nearer = touch && ((e) => { // one side of it, whole; the next press shows both again
    if (!done) return;
    const was = img.getBoundingClientRect(), x = e.detail ? (e.clientX - was.left) / was.width : .5, y = e.detail ? (e.clientY - was.top) / was.height : .5;
    near = !near;
    const to = near ? Math.min(most, H > W ? W * 2 : W) : w; // upright it is the side that was pressed, as wide as the screen
    Object.assign(img.style, { width: `${to}px`, height: `${to * ratio}px` });
    sheet.scrollTo(x < .5 ? 0 : to, y * to * ratio - H / 2);
    const now = img.getBoundingClientRect();
    img.animate([{ transform: `translate(${was.left - now.left}px, ${was.top - now.top}px) scale(${was.width / now.width})`, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], { duration: 650, easing: SOFT });
    note.classList.toggle("gone", near);
  });
  const over = el("div", { className: "lift", innerHTML: '<div class="book"><i></i><i></i></div>' }), book = over.firstChild, [left, right] = book.children;
  left.style.backgroundImage = right.style.backgroundImage = `url("${from.src}")`;
  book.style.perspective = `${w * 1.8}px`;
  from.style.visibility = "hidden";
  viewer.append(over);
  let all = [];
  const move = (direction) => {
    all.forEach((a) => a.cancel());
    const to = img.getBoundingClientRect(), at = from.getBoundingClientRect(), s = at.width / to.width, room = over.getBoundingClientRect();
    const head = Math.max(find(".top")?.getBoundingClientRect().bottom || 0, button.closest(".trend")?.firstChild.getBoundingClientRect().bottom || 0), foot = wide.matches ? innerHeight : find(".side").getBoundingClientRect().top;
    const above = at.top < head ? head - room.top : 0, under = at.bottom > foot ? room.bottom - foot : 0; // it comes out from under the title and the bar, and does not jump over them
    const x = at.left + at.width / 2 - to.left - to.width / 2, y = at.top + at.height / 2 - to.top - to.height / 2;
    Object.assign(book.style, { left: `${to.left - room.left}px`, top: `${to.top - room.top}px`, width: `${to.width}px`, height: `${to.height}px`, visibility: "" });
    img.style.visibility = "hidden";
    const fold = (t) => 40 * Math.sin(Math.PI * t ** .7) ** 1.5 || 0;
    const go = (node, look) => node.animate(Array.from({ length: 41 }, (_, i) => look(i / 40)), { duration: 845, easing: SOFT, fill: "both", direction });
    all = [go(over, (t) => ({ clipPath: `inset(${above * Math.max(0, 1 - t * 2.5)}px 0 ${under * Math.max(0, 1 - t * 2.5)}px)` })), go(book, (t) => ({ transform: `translate(${x * (1 - t)}px, ${y * (1 - t)}px) scale(${s + (1 - s) * t})` })),
      go(left, (t) => ({ transform: `rotateY(${fold(t)}deg)`, filter: `brightness(${1 - fold(t) / 260})` })), go(right, (t) => ({ transform: `rotateY(${-fold(t)}deg)`, filter: `brightness(${1 - fold(t) / 130})` })),
      go(viewer, (t) => ({ backgroundColor: `rgb(14 13 13 / ${Math.min(1, t * 1.5)})` })), ...[close, note].filter(Boolean).map((node) => go(node, (t) => ({ opacity: Math.max(0, t * 3 - 2) })))];
    return Promise.all(all.map((a) => a.finished));
  };
  tidy = () => { all.forEach((a) => a.cancel()); from.style.visibility = ""; over.remove(); if (note) note.remove(); viewer.classList.remove("opens"); shut = tidy = nearer = null; };
  shut = () => { shut = () => {}; done = false; if (near) note.remove(); move("reverse").then(() => viewer.close(), () => {}); };
  move("normal").then(() => { img.style.visibility = ""; book.style.visibility = "hidden"; done = true; }, () => {});
}
viewer.addEventListener("cancel", (e) => { if (shut) { e.preventDefault(); shut(); } });
viewer.addEventListener("wheel", (e) => { if (shut && wide.matches && viewer.classList.contains("opens")) e.preventDefault(); }, { passive: false }); // the page behind stays where it is
piece.addEventListener("click", (e) => { const button = e.target.closest(".large"); if (button) (button.closest(".sheet") && !quiet.matches ? unfold : enlarge)(button, e); });
piece.addEventListener("click", (e) => e.target.closest(".kit button")?.focus()); // Safari does not do this by itself, and a phone has no pointer to show a name with
viewer.addEventListener("click", (e) => { if (performance.now() - opened < 450 && !e.target.closest("button")) return; /* the second half of a double click */ if (nearer && e.target.closest("img")) nearer(e); else if (e.target.closest("img, button")) shut ? shut() : viewer.close(); });
viewer.addEventListener("close", () => { tidy?.(); sheet.replaceChildren(); });

/** Slow, fast, slow: the curve of "ease-in-out". */
function ease(t) {
  let u = t;
  for (let i = 0; i < 6; i++) u -= (1.26 * u * (1 - u) ** 2 + 1.74 * u * u * (1 - u) + u ** 3 - t) / (1.26 * (1 - u) ** 2 + .96 * u * (1 - u) + 1.26 * u * u);
  return 3 * u * u * (1 - u) + u ** 3;
}

function show(on) {
  if (on === body.classList.contains("open")) return;
  const anew = menu.hidden; // not if it was still closing
  if (on) { menu.hidden = false; menu.offsetWidth; }
  menu.classList.toggle("shut", !on);
  body.classList.toggle("open", on);
  body.classList.toggle("still", on);
  title.setAttribute("aria-expanded", on);
  for (const n of [slides, piece]) n.inert = on;
  reach();
  if (on) { if (anew) lives.forEach((life) => { if (!quiet.matches) life.fresh?.(); }); live(false); deck.open(() => live(true)); }
  else { live(false); if (!here && !at) signs.start(true); deck.close(() => { unhang(); menu.hidden = true; lives.forEach((life) => life.rest?.()); }); } // gone in the same moment, so that nothing of it shows once more
}
/** The panel goes away to the right and comes back. Its room is the number --open in the styles, so that all beside it moves with it. */
const wide = matchMedia("(min-width: 666px)"), root = document.documentElement; // on a phone the panel is the bar at the bottom, and stays
function reach() { // the keyboard passes by what is out of sight
  const away = wide.matches && root.classList.contains("tucked");
  find(".side").inert = away || body.classList.contains("open");
  find(".cells").inert = away;
}
tuck.onclick = () => {
  const away = root.classList.toggle("tucked");
  tuck.setAttribute("aria-expanded", !away);
  tuck.title = away ? "Show the panel" : "Hide the panel";
  reach();
};
wide.addEventListener("change", reach);
const step = (way) => slide(at + way, way);

/** From a page to the work, or to the home page. */
function leave(work) {
  history.pushState(null, "", location.pathname + location.search + (work ? "#work" : ""));
  came();
  open("", !work, work);
}
document.addEventListener("click", (e) => {
  const link = e.target.closest("a[href^='#']");
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return; // a new tab or window is up to the browser
  const to = link.hash.slice(1), index = NAMES.indexOf(to) + 1;
  if (link.closest(".list") && !here && at && (index !== at || e.detail > 1)) { e.preventDefault(); slide(index); return; } // from the home page it opens at once; in the work the first press shows its slide, the next one opens it
  if (!to || to === "work") {
    e.preventDefault();
    const first = !to; // home is a page of its own, work is the project where one was, or the first
    if (here) { projects = !first && Play.has(here); leave(!first); } else { if (first) home(); else if (!at || at > TOTAL) slide(1); }
    show(false);
  } else if (to === here) { scrollTo(0, 0); show(false); }
  else if (body.classList.contains("open")) { location.hash = to; read(); } // at once, so that the card grows into the page
});
cta.onclick = () => {
  if (!here && at > TOTAL) location.hash = "play";
  else if (here || at) location.hash = NAMES[aim()];
  else slide(1);
};
title.onclick = () => show(!body.classList.contains("open"));
const read = () => { came(); const to = location.hash.slice(1), part = pageOf(to) ? to : "", work = to === "work";
  if (part !== going) { open(part, !work, work); show(false); }
  else if (!part && !here) { if (!work) home(); else if (!at) slide(1); }
};
addEventListener("hashchange", read);
addEventListener("popstate", read);

// One swipe or one notch of the wheel is one slide.
let last = 0, size = 0, rolled = 0, moved = 0;
slides.addEventListener("wheel", (e) => {
  if (e.ctrlKey) return;
  e.preventDefault();
  // The steps of a swipe only get smaller. A larger one, a while after the last slide, is a new swipe. How fast they come says little.
  const by = (e.deltaMode ? 16 : 1) * (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY), far = Math.abs(by);
  const again = e.timeStamp - moved > 700 && (e.timeStamp - last > 300 || far > size * 1.6 + 4 || (far >= 100 && far >= size));
  last = e.timeStamp;
  size = again ? far : Math.max(far, size * .8);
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
  if (Math.abs(far) > 36 && !at && !wide.matches && far === y) { if (y > 0) slide(1); else show(true); } // on a phone a swipe up on the home page opens the stack of projects, and one down the menu
  else if (Math.abs(far) > 36) step(Math.sign(far));
  else if (Math.hypot(x, y) < 6 && was.main) cta.click();
});
addEventListener("pointercancel", () => { held = null; });
addEventListener("keydown", (e) => {
  if (document.querySelector("dialog[open]")) return;
  if (e.key === "Escape") { if (body.classList.contains("open")) { show(false); title.focus(); } else if (here !== "play" && here && Play.has(here)) location.hash = "play"; else if (here) leave(here !== "about" || !!at); }
  if (here || body.classList.contains("open") || e.metaKey || e.ctrlKey || e.altKey) return;
  const way = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
  if (way) { e.preventDefault(); if (!e.repeat) step(way); }
});

const beside = (way) => { // what lies past the left or the right edge of an open page; the home page and the panels have nothing there
  if (!here || body.classList.contains("open") || viewer.open) return null;
  const index = NAMES.indexOf(here), name = NAMES[!WORK[here] ? (way > 0 ? 0 : TOTAL - 1) : (index + way + TOTAL) % TOTAL];
  return { part: name, name: WORK[name].name, colour: COLOUR[name] };
};
const hint = Edges(beside, (way) => {
  const to = beside(way);
  if (!to) return;
  crossing = way;
  location.hash = to.part;
});
if (!quiet.matches) addEventListener("load", () => setTimeout(Opening.early, 600)); // the ring of Rybbon
menu.classList.add("shut");
body.className = "home";
if (location.hash === "#work") at = Math.min(TOTAL + 1, history.state?.at || 1); // where one was before a reload
deal();
stack();
tell();
read();
if (!here) { if (window.Intro) { window.introFilm = signs; Intro.then(() => enter(at, true)); } else enter(at, true); }
}
