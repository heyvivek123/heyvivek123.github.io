"use strict";
/* Rybbon's design system, from its Figma file ("New, Rybbon", section 1): the same names, values, icons and rules.
   It is drawn here instead of shown as a picture, so that its two modes and its parts can be tried. */
Parts.system = (() => {
const ICONS = {"screen": "M6 4.5H18C19.66 4.5 21 5.84 21 7.5V13.5C21 15.16 19.66 16.5 18 16.5H6C4.34 16.5 3 15.16 3 13.5V7.5C3 5.84 4.34 4.5 6 4.5ZM12 16.5V19.5M8.5 19.5H15.5", "laptop": "M7 5H17C18.38 5 19.5 6.12 19.5 7.5V13C19.5 14.38 18.38 15.5 17 15.5H7C5.62 15.5 4.5 14.38 4.5 13V7.5C4.5 6.12 5.62 5 7 5ZM2.5 19H21.5", "scenes": "M6.4 4H8.6C9.93 4 11 5.07 11 6.4V8.6C11 9.93 9.93 11 8.6 11H6.4C5.07 11 4 9.93 4 8.6V6.4C4 5.07 5.07 4 6.4 4ZM15.4 4H17.6C18.93 4 20 5.07 20 6.4V8.6C20 9.93 18.93 11 17.6 11H15.4C14.07 11 13 9.93 13 8.6V6.4C13 5.07 14.07 4 15.4 4ZM6.4 13H8.6C9.93 13 11 14.07 11 15.4V17.6C11 18.93 9.93 20 8.6 20H6.4C5.07 20 4 18.93 4 17.6V15.4C4 14.07 5.07 13 6.4 13ZM15.4 13H17.6C18.93 13 20 14.07 20 15.4V17.6C20 18.93 18.93 20 17.6 20H15.4C14.07 20 13 18.93 13 17.6V15.4C13 14.07 14.07 13 15.4 13Z", "copied": "M8.5 5H15.5C17.16 5 18.5 6.34 18.5 8V17.5C18.5 19.16 17.16 20.5 15.5 20.5H8.5C6.84 20.5 5.5 19.16 5.5 17.5V8C5.5 6.34 6.84 5 8.5 5ZM9 11.5H15M9 15.5H13M9.5 3.5H14.5V6.5H9.5V3.5Z", "folder": "M3.5 16.5V7.5C3.5 6.84 3.76 6.2 4.23 5.73C4.7 5.26 5.34 5 6 5H9L11.5 7.5H18C18.33 7.5 18.65 7.56 18.96 7.69C19.26 7.82 19.54 8 19.77 8.23C20 8.46 20.18 8.74 20.31 9.04C20.44 9.35 20.5 9.67 20.5 10V16.5C20.5 16.83 20.44 17.15 20.31 17.46C20.18 17.76 20 18.04 19.77 18.27C19.54 18.5 19.26 18.68 18.96 18.81C18.65 18.94 18.33 19 18 19H6C5.34 19 4.7 18.74 4.23 18.27C3.76 17.8 3.5 17.16 3.5 16.5Z", "plus": "M12 6V18M6 12H18", "minus": "M5.5 12H18.5", "close": "M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5", "out": "M7.5 16.5L16.5 7.5M16.5 15V7.5H9", "right": "M4.5 12H19.5M14 17.5L19.5 12L14 6.5", "pulse": "M3 12H7L10 5L14 19L17 12H21", "swap": "M4.5 8.5H18.5M14.5 12.5L18.5 8.5L14.5 4.5M19.5 15.5H5.5M9.5 19.5L5.5 15.5L9.5 11.5", "gear": "M4 7.5H13M18 7.5H20M4 16.5H6M11 16.5H20M18 7.5C18 8.88 16.88 10 15.5 10C14.12 10 13 8.88 13 7.5C13 6.12 14.12 5 15.5 5C16.88 5 18 6.12 18 7.5ZM11 16.5C11 17.88 9.88 19 8.5 19C7.12 19 6 17.88 6 16.5C6 15.12 7.12 14 8.5 14C9.88 14 11 15.12 11 16.5Z", "down": "M6.5 9.5L12 15L17.5 9.5", "eye": "M3 12C3 12 6.2 6 12 6C17.8 6 21 12 21 12C21 12 17.8 18 12 18C6.2 18 3 12 3 12ZM14.6 12C14.6 13.44 13.44 14.6 12 14.6C10.56 14.6 9.4 13.44 9.4 12C9.4 10.56 10.56 9.4 12 9.4C13.44 9.4 14.6 10.56 14.6 12Z", "file": "M18.5 8.5L13.5 3.5H8.5C7.7 3.5 6.94 3.82 6.38 4.38C5.82 4.94 5.5 5.7 5.5 6.5V17.5C5.5 18.3 5.82 19.06 6.38 19.62C6.94 20.18 7.7 20.5 8.5 20.5H15.5C16.3 20.5 17.06 20.18 17.62 19.62C18.18 19.06 18.5 18.3 18.5 17.5V8.5ZM13.5 3.5V8.5H18.5", "sound": "M16 9C16.74 9.83 17.15 10.89 17.15 12C17.15 13.11 16.74 14.18 16 15M18.7 6.5C20.11 7.99 20.89 9.95 20.89 12C20.89 14.05 20.11 16.01 18.7 17.5M4 9.5V14.5H7.5L12.5 18.5V5.5L7.5 9.5H4Z", "camera": "M6 6.5H12.5C14.16 6.5 15.5 7.84 15.5 9.5V14.5C15.5 16.16 14.16 17.5 12.5 17.5H6C4.34 17.5 3 16.16 3 14.5V9.5C3 7.84 4.34 6.5 6 6.5ZM15.5 11L20.5 8.2V15.8L15.5 13V11Z", "microphone": "M12 3.5C13.66 3.5 15 4.84 15 6.5V11.5C15 13.16 13.66 14.5 12 14.5C10.34 14.5 9 13.16 9 11.5V6.5C9 4.84 10.34 3.5 12 3.5ZM5.5 11.5C5.5 13.22 6.18 14.88 7.4 16.1C8.62 17.32 10.28 18 12 18M12 18C13.72 18 15.38 17.32 16.6 16.1C17.82 14.88 18.5 13.22 18.5 11.5M12 18V20.5", "second screen": "M5.6 4.5H12.9C14.34 4.5 15.5 5.66 15.5 7.1V11.4C15.5 12.84 14.34 14 12.9 14H5.6C4.16 14 3 12.84 3 11.4V7.1C3 5.66 4.16 4.5 5.6 4.5ZM18.5 9.5C19.16 9.5 19.8 9.76 20.27 10.23C20.74 10.7 21 11.34 21 12V17C21 17.66 20.74 18.3 20.27 18.77C19.8 19.24 19.16 19.5 18.5 19.5H11.5C10.84 19.5 10.2 19.24 9.73 18.77C9.26 18.3 9 17.66 9 17", "lock": "M8 10.5H16C17.66 10.5 19 11.84 19 13.5V17C19 18.66 17.66 20 16 20H8C6.34 20 5 18.66 5 17V13.5C5 11.84 6.34 10.5 8 10.5ZM8 10.5V8C8 6.94 8.42 5.92 9.17 5.17C9.92 4.42 10.94 4 12 4C13.06 4 14.08 4.42 14.83 5.17C15.58 5.92 16 6.94 16 8V10.5", "low power": "M5.6 8H15.9C17.34 8 18.5 9.16 18.5 10.6V13.9C18.5 15.34 17.34 16.5 15.9 16.5H5.6C4.16 16.5 3 15.34 3 13.9V10.6C3 9.16 4.16 8 5.6 8ZM21 11V13.5M6.3 11V13.5"};
const LOGO = ["M8.48 66.15V50.4C8.48 47.87 9.09 45.37 10.26 43.13C11.43 40.88 13.12 38.95 15.19 37.49C17.27 36.04 19.66 35.11 22.17 34.78C24.68 34.45 27.23 34.73 29.61 35.59", "M44.03 34.65V52.29C44.03 55.96 45.49 59.49 48.09 62.09C50.69 64.69 54.21 66.15 57.89 66.15C61.56 66.15 65.09 64.69 67.69 62.09C70.29 59.49 71.75 55.96 71.75 52.29", "M71.75 34.65V72.45C71.75 75.48 71.02 78.46 69.64 81.03C68.26 83.61 66.3 85.68 63.96 87.01C61.63 88.34 59.02 88.88 56.44 88.56C53.85 88.24 51.4 87.08 49.35 85.21", "M85.25 8.4V50.4M85.25 50.4C85.25 54.58 86.91 58.58 89.86 61.53C92.81 64.49 96.82 66.15 101 66.15C105.17 66.15 109.18 64.49 112.13 61.53C115.09 58.58 116.75 54.58 116.75 50.4C116.75 46.22 115.09 42.22 112.13 39.26C109.18 36.31 105.17 34.65 101 34.65C96.82 34.65 92.81 36.31 89.86 39.26C86.91 42.22 85.25 46.22 85.25 50.4Z", "M130.25 8.4V50.4M130.25 50.4C130.25 54.58 131.9 58.58 134.86 61.53C137.81 64.49 141.82 66.15 145.99 66.15C150.17 66.15 154.18 64.49 157.13 61.53C160.09 58.58 161.74 54.58 161.74 50.4C161.74 46.22 160.09 42.22 157.13 39.26C154.18 36.31 150.17 34.65 145.99 34.65C141.82 34.65 137.81 36.31 134.86 39.26C131.9 42.22 130.25 46.22 130.25 50.4Z", "M206.74 50.4C206.74 46.22 205.08 42.22 202.13 39.26C199.18 36.31 195.17 34.65 190.99 34.65C186.82 34.65 182.81 36.31 179.86 39.26C176.9 42.22 175.24 46.22 175.24 50.4C175.24 54.58 176.9 58.58 179.86 61.53C182.81 64.49 186.82 66.15 190.99 66.15C195.17 66.15 199.18 64.49 202.13 61.53C205.08 58.58 206.74 54.58 206.74 50.4Z", "M220.24 66.15V48.51C220.24 44.83 221.7 41.31 224.3 38.71C226.9 36.11 230.43 34.65 234.1 34.65C237.78 34.65 241.3 36.11 243.9 38.71C246.5 41.31 247.96 44.83 247.96 48.51V66.15"];
const COLOURS = [["surface/ground", "#eceef0", "#111215"], ["surface/card", "#f7f8f9", "#1a1c20"], ["surface/raised", "#ffffff", "#282b31"], ["surface/pill", "#f7f8f9 80%", "#1a1c20 80%"], ["surface/sunk", "#e4e7ea", "#34383f"], ["surface/veil", "#111215 50%", "#111215 50%"], ["text/ink", "#1a1d21", "#f2f4f6"], ["text/soft", "#5f6773", "#a3aab4"], ["text/faint", "#7e8590", "#6d747f"], ["text/deep", "#0f5c5c", "#7fd1c4"], ["text/danger", "#b3263e", "#ff8fa0"], ["text/on-strong", "#ffffff", "#16181c"], ["text/on-lime", "#1a1d21", "#1a1d21"], ["text/white", "#ffffff", "#ffffff"], ["action/strong", "#16181c", "#f2f4f6"], ["action/strong-hover", "#33373e", "#ffffff"], ["accent/lime", "#dcf72b", "#dcf72b"], ["line/line", "#1a1d21 14%", "#f2f4f6 16%"], ["line/rim", "#1a1d21 25%", "#1a1d21 25%"], ["line/glow", "#ffffff 75%", "#ffffff 75%"]]; // name, light, dark
const GRADIENTS = ["green", "ember", "pink", "amber", "sunset", "teal", "coral", "meadow", "lagoon", "dusk", "graphite", "violet", "garnet", "aurora", "citrus", "pine"];
const APP = [["Display", 43, 400, 1.1, -0.025], ["Title", 29, 400, 1.1, -0.024], ["Tab", 26, 400, 1.12, -0.025], ["Lead", 19, 500, 1.25, -0.018], ["Heading", 16, 500, 1.3, 0], ["Body", 15, 400, 1.4, 0], ["Button", 13, 500, 1.4, 0], ["Small", 12, 400, 1.4, 0]], WEB = [["Display", 64, 400, 1, -0.036], ["Title", 54, 400, 1.06, -0.03], ["Section", 44, 400, 1.06, -0.03], ["Heading", 32, 400, 1.14, -0.022], ["Lead", 22, 400, 1.42, 0], ["Body", 17, 400, 1.5, 0], ["Button", 17, 500, 1.4, 0], ["Small", 15, 400, 1.4, 0]]; // name, size, weight, height of a line, room between letters
const RULES = ["Low power and reduced motion: everything stands still.", "Lime means on, live or under way. It is never decoration and never text.", "Say a thing once. Say where something is, not how it works.", "One main button per page. The verb is on the button.", "Room before lines: a card holds one matter, and a row in it holds one setting."];

const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
const each = (list, draw) => list.map(draw).join("");
const upper = (name) => name[0].toUpperCase() + name.slice(1);
const chapter = (name, about, inside, kind = "") => `<section class="${kind}"><header><h3>${name}</h3><p>${about}</p></header>${inside}</section>`;
const sizes = (name, list) => `<div><h4>${name}</h4>${each(list, ([text, size, weight, line, room]) => `<p style="font: ${weight} ${size}px/${line} Urbanist; letter-spacing: ${room}em">${text}</p><small>${size} px, ${weight === 500 ? "Medium" : "Regular"}</small>`)}</div>`;
const one = (name, about, inside) => `<li><div>${inside}</div><h4>${name}</h4><p>${about}</p></li>`;
const toggle = (name, on) => `<input type="checkbox" class="switch" role="switch" aria-label="${name}"${on ? " checked" : ""}>`;
// Of the buttons in a group, the one that is pressed is chosen.
const choose = (kind, names, draw) => `<div class="${kind}" data-choose>${each(names, (name, i) => `<button type="button" aria-pressed="${!i}">${draw(name)}</button>`)}</div>`;

return (place) => {
  place.innerHTML = `<div class="sign"><svg viewBox="0 0 257 98" role="img" aria-label="rybbon">${each(LOGO, (d) => `<path d="${d}" pathLength="1"/>`)}</svg></div>`
    + chapter("Colour", "One set of names with two modes. Switch the mode, and all of this section follows.", `<div class="modes" data-modes><button type="button" aria-pressed="true">Dark</button><button type="button" aria-pressed="false">Light</button></div><div class="bands">${each([["Surface", 0, 6], ["Text", 6, 14], ["Action, accent and line", 14, 20]], ([title, from, to]) => `<div><h4>${title}</h4><ul>${each(COLOURS.slice(from, to), ([name], i) => `<li class="${i ? "" : "wide"}"><button type="button"><span><b>${name.split("/")[1]}</b><small></small></span></button></li>`)}</ul></div>`)}</div>`)
    + chapter("Orbs", "Each gradient as a ball that drifts slowly. It ripples when it is pressed or when sound goes through it.", '<ul class="orbs"></ul>')
    + '<button type="button" class="whole" aria-expanded="false">Show all of it</button><div class="rest" hidden>'
    + chapter("Components", "The parts the app is made of. Switches, rows and tabs can be tried.", `<ul class="parts">${
      one("Button", "40 px high. One main button per page.", '<div class="row"><button type="button" class="strong">Send</button><button type="button" class="white">Cancel</button><button type="button" class="danger">Remove</button></div>')
      + one("Tab", "Only the selected page is in ink.", choose("tabs-row", ["Desk", "Files", "Sound"], (name) => name))
      + one("Switch", "48 × 28. Lime is for what is on.", `<div class="row">${toggle("First switch", true)}${toggle("Second switch")}</div>`)
      + one("Slider", "For what has no steps, such as how loud.", '<input type="range" value="50" aria-label="Slider" style="--at: 50%">')
      + one("Field and list", "A round line, which turns red for an error.", '<div class="column"><input type="text" value="MacBook" aria-label="Field" autocomplete="off" spellcheck="false"><label class="select"><select aria-label="List"><option>Automatic</option><option>Always</option><option>Never</option></select>' + icon("down") + "</label></div>")
      + one("Badge and key", "The state of something, in one word.", '<div class="row"><span class="badge">Ready</span><span class="badge on">On</span><kbd>Ctrl</kbd><kbd>V</kbd></div>')}</ul>`)
    + chapter("Motion", "Two ways to move. Press one to see it.", `<div class="moves"><button type="button"><i></i><b>Spring, .7 s</b><small>What is pressed or switched</small></button><button type="button" class="glide"><i></i><b>Glide, .5 s</b><small>What appears or moves</small></button></div>`)
    + chapter("More components", "Rows, messages and what is under way.", `<ul class="parts">${one("Computer row", "52 px high. The one you chose is on a surface.", choose("computers", [["MacBook", "laptop"], ["Windows PC", "screen"]], ([name, drawing]) => `${icon(drawing)}${name}<span class="badge">Connected</span>`))
      + one("Page button", "A round button with its name below.", choose("pages", [["Desk", "screen"], ["Files", "folder"], ["Sound", "sound"]], ([name, drawing]) => `<i>${icon(drawing)}</i>${name}`))
      + one("Setting row", "The name, one short line if it is needed, and the switch.", `<label class="setting"><span><b>Main computer</b><small>Its mouse and keys work on all</small></span>${toggle("Main computer", true)}</label>`)
      + one("Message", "What just happened, on top of everything.", '<span class="message">Copied on MacBook</span>')
      + one("Confirmation", "Names the thing. The button says what it does.", '<div class="confirm"><b>Remove MacBook?</b><p>To use it again, add it with a new code.</p><div class="row"><button type="button" class="strong">Remove</button><button type="button" class="white">Cancel</button></div></div>')
      + one("Progress", "Lime again, as it is under way.", '<div class="progress"><i></i></div>')}</ul>`)
    + chapter("Gradients", "Sixteen. Each stands for one computer or scene. White words only, no shadow behind them and nothing else on top.", `<ul class="gradients">${each(GRADIENTS, (name) => `<li class="${name}">${upper(name)}</li>`)}</ul>`)
    + chapter("Text", "Urbanist. Regular for reading and titles, Medium for names and buttons, SemiBold only for the brand.", `<div class="sizes">${sizes("App", APP)}${sizes("Website", WEB)}</div>`)
    + chapter("Icons", "In a box of 24 px, with a line of 1.5 and round ends. 16 px in buttons and rows.", `<div class="icons">${each(Object.keys(ICONS), icon)}</div>`)
    + chapter("Space", "Ten steps, all of them times 4.", `<ul class="steps">${each([4, 8, 12, 16, 20, 24, 32, 48, 64, 96], (size) => `<li><i style="width: ${size}px; height: ${size}px"></i><small>${size}</small></li>`)}</ul>`)
    + chapter("Corners", "Round, and rounder the larger a thing is.", `<ul class="corners">${each([["Keys", 8], ["In a card", 18], ["Gradients", 25], ["Cards", 33], ["Buttons", 999]], ([name, size]) => `<li><i style="border-radius: ${size}px"></i><b>${name}</b><small>${size === 999 ? "full" : size}</small></li>`)}</ul>`)
    + chapter("Shadows", "Only for what floats. Never behind words.", '<ul class="shadows"><li>Small</li><li>Large</li></ul>')
    + chapter("Rules", "What keeps new pages in line with the old ones.", `<ol class="rules">${each(RULES, (rule) => `<li>${rule}</li>`)}</ol>`)
    + "</div>";

  const all = (what) => place.querySelectorAll(what);
  // A press on a ball sends a wave through it, as in the app.
  Parts.balls(place.querySelector(".orbs"), GRADIENTS, upper);
  const mode = (light) => {
    place.classList.toggle("light", light);
    all(".bands li").forEach((node, i) => {
      const value = COLOURS[i][light ? 1 : 2], [colour, part] = value.split(" ");
      const button = node.firstChild, solid = !part || parseInt(part) > 45, [r, g, b] = [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16));
      button.style.setProperty("--it", part ? `color-mix(in srgb, ${colour} ${part}, transparent)` : colour);
      button.style.setProperty("--on", solid ? (r * .3 + g * .59 + b * .11 > 135 ? "#16181c" : "#f2f4f6") : "var(--ink)");
      node.querySelector("small").textContent = value;
    });
  };
  mode(false);
  const open = ({ target }) => { const one = target.closest(".bands li"); if (one) for (const other of one.parentNode.children) other.classList.toggle("wide", other === one); };
  place.addEventListener("pointerover", open); place.addEventListener("focusin", open);
  place.onclick = ({ target }) => {
    const button = target.closest("button"), group = button?.closest("[data-choose], [data-modes]");
    if (group) for (const other of group.children) other.setAttribute("aria-pressed", other === button);
    if (group?.hasAttribute("data-modes")) mode(button === group.lastElementChild);
    if (button?.closest(".moves")) button.classList.toggle("there");
    if (button?.matches(".whole")) { // the finer parts stay folded until they are asked for
      const rest = button.nextElementSibling, open = rest.hidden;
      rest.hidden = !open;
      button.setAttribute("aria-expanded", open);
      button.textContent = open ? "Show less" : "Show all of it";
    }
  };
  place.oninput = ({ target }) => { if (target.type === "range") target.style.setProperty("--at", `${target.value}%`); };
  // The logo draws itself once.
  const sign = place.querySelector(".sign");
  new IntersectionObserver(([seen], watch) => { if (seen.isIntersecting) { sign.classList.add("seen"); watch.disconnect(); } }, { threshold: .5 }).observe(sign);
};
})();
