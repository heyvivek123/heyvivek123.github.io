"use strict";
/* What the site itself takes over from a project while its page is open. Amplify gives its red edge (see .cover in the styles),
   Rybbon the light where the cursor crosses from one screen to the next (Light, called by cursor.js), Inkmation the stroke of ink
   (Ink), and Rove the metro line with a train (Line). Each gives back how to stop. */

/** On the page of Rybbon the lines of the site light up where the mouse comes near: those around the page, but for the one at the bottom,
    and those of the menu and the panel. The line to the panel, the edge between two screens, flares as one crosses it. */
const Rim = (() => {
  const REACH = 150, root = document.documentElement, body = document.body, find = (what) => document.querySelector(what), wide = matchMedia("(min-width: 666px)"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const place = el("div", { className: "rims", ariaHidden: "true" }), lines = ["top", "left", "right", "bar", "tuck", "panel"].map((name) => { const ray = document.createElement("i"), node = el("div", { className: `rim ${name === "top" || name === "bar" ? "flat" : ""}` }, ray); place.append(node); return { name, node, ray }; });
  let mouse = null, on = false, frame = 0, side = 0;
  body.append(place);
  /** Where each line is now, as x, y and length, or nothing while it is not to be seen. */
  function places() {
    const edge = parseFloat(getComputedStyle(root).getPropertyValue("--frame")) || 15, w = root.clientWidth - 2 * edge, h = root.clientHeight - 2 * edge, right = edge + w, open = body.classList.contains("open");
    const tuck = find(".tuck").getBoundingClientRect(), panel = find(".side").getBoundingClientRect().left, bar = Math.floor(tuck.bottom) - .5, shown = !open && panel < right - 1;
    return { top: [edge, edge, w], left: [edge, edge, h], right: [right, edge, h], bar: [edge, bar, w], tuck: open ? null : [tuck.left, edge, bar - edge], panel: shown ? [panel, edge, h] : null };
  }
  function light() {
    frame = 0;
    const at = on && mouse && wide.matches && !find(".viewer").open ? places() : null;
    for (const { name, node, ray } of lines) {
      const line = at?.[name];
      if (!line) { node.style.opacity = 0; continue; }
      const flat = name === "top" || name === "bar", [x, y, long] = line, along = flat ? mouse.x - x : mouse.y - y, off = Math.hypot(flat ? mouse.y - y : mouse.x - x, Math.max(0, -along, along - long));
      node.style.opacity = Math.max(0, 1 - off / REACH).toFixed(3);
      node.style.transform = `translate(${x}px, ${y}px)`;
      node.style[flat ? "width" : "height"] = `${long}px`;
      ray.style.translate = flat ? `${along}px 0` : `0 ${along}px`;
    }
    const now = at?.panel ? Math.sign(mouse.x - at.panel[0]) || 1 : 0, across = lines.at(-1).ray;
    if (side && now && now !== side && !calm.matches) across.animate([{ scale: 1, filter: "brightness(1)" }, { scale: 1.5, filter: "brightness(1.7)", offset: .25 }, { scale: 1, filter: "brightness(1)" }], { duration: 700, easing: "ease-out" });
    side = now;
  }
  const near = (to) => { mouse = to; if (on) frame ||= requestAnimationFrame(light); };
  return { near, start(colour) { on = true; place.style.setProperty("--ray", colour); }, stop() { near(null); on = false; } };
})();

/** The line to the panel on the page of Rybbon, on a phone: without a mouse the light goes along it by itself now and then, see the
    styles. With one, the lines have the colour of the orb. */
function Light(colours) {
  const light = el("div", { className: "light", ariaHidden: "true" }, document.createElement("i"));
  const rich = (colour) => { const [r, g, b] = colour.match(/\w\w/g).map((n) => parseInt(n, 16)); return (Math.max(r, g, b) - Math.min(r, g, b)) * (.4 + Math.max(r, g, b) / 255); };
  const ray = colours.slice(0, 4).sort((a, b) => rich(b) - rich(a))[0]; // the fullest colour of the orb
  light.style.setProperty("--ray", ray);
  document.querySelector(".side").prepend(light);
  Rim.start(ray);
  return {
    near(mouse) { light.classList.toggle("led", !!mouse); Rim.near(mouse); }, // from the cursor, which also knows of the mouse in the window with the app
    end() { light.remove(); Rim.stop(); },
  };
}

/** The straight lines around the page become strokes of a pen. Each part of the frame holds its own, so that they move along with it.
    Each is drawn three times, a little different, and these take turns a few times a second, as in a film of ink drawings. */
function Ink() {
  const body = document.body, find = (what) => document.querySelector(what), flat = matchMedia("(max-width: 665px)"), calm = matchMedia("(prefers-reduced-motion: reduce)"), places = [], TAKES = 3, PACE = 190;
  /** A stroke from one point to the next: it sways a little, presses more and less, and ends thin. take is which of its drawings this is. */
  function stroke([x1, y1, x2, y2], seed, take) {
    const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let other = seed * 7 + take * 7919 + 1;
    const shake = () => take && ((other = other * 16807 % 2147483647) / 2147483647 - .5);
    for (let i = 0; i < 4; i++) shake();
    const long = Math.hypot(x2 - x1, y2 - y1), n = Math.max(3, Math.round(long / 38)), nx = (y1 - y2) / long, ny = (x2 - x1) / long, one = [], two = [], turn = chance() * 6;
    for (let i = 0; i < 5; i++) chance();
    for (let i = 0; i <= n; i++) {
      const u = i / n, off = Math.sin(u * long / 170 + turn) * 1.1 + (chance() - .5) * 1.3 + shake() * 1.7, half = Math.max(.35, .5 + chance() * .9 + (i < 2 ? .4 : 0) + shake() * .6) * (i === n ? .25 : 1), x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u;
      one.push([x + nx * (off + half), y + ny * (off + half)]);
      two.unshift([x + nx * (off - half), y + ny * (off - half)]);
    }
    const p = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`, run = (points) => points.slice(1).map((to, i) => `Q${p(...points[i])} ${p((points[i][0] + to[0]) / 2, (points[i][1] + to[1]) / 2)}`).join("") + `L${p(...points.at(-1))}`;
    return `M${p(...one[0])}${run(one)}L${p(...two[0])}${run(two)}Z`;
  }
  /** lines gives, for the size of its place, where the strokes go; wait is when each place begins, in seconds. */
  function put(place, wait, lines) {
    const ink = el("span", { className: "ink", ariaHidden: "true" });
    place.append(ink);
    places.push({ ink, draw() {
      const w = ink.clientWidth, h = ink.clientHeight;
      ink.innerHTML = w && h ? `<svg width="${w}" height="${h}">${Array.from({ length: TAKES }, (_, take) => `<g>${lines(w, h).map((l, i) => `<path d="${stroke(l, 97 + wait * 1000 + i * 31, take)}" style="--from:${l[0] > l[2] + 9 ? "100%" : "0%"} ${l[1] > l[3] + 9 ? "100%" : "0%"};--line:${Math.abs(l[2] - l[0]) > Math.abs(l[3] - l[1]) ? "0 1" : "1 0"};--wait:${(wait + i * .13).toFixed(2)}s"/>`).join("")}</g>`).join("")}</svg>` : "";
    } });
  }
  put(find(".frame"), .1, (w, h) => [[-3, 0, w + 4, 0], [w, -4, w, h + 3], [w + 3, h, -4, h], [0, h + 4, 0, -3]]);
  put(find(".top"), .35, (w, h) => [[0, h, w + 3, h]]);
  put(find(".tuck"), .5, (w, h) => [[0, -2, 0, h + 3]]);
  put(find(".cells"), .55, (w, h) => [[0, -2, 0, h + 3]]);
  put(find(".side"), .65, (w, h) => [flat.matches ? [0, 0, w, 0] : [0, -2, 0, h + 3]]);
  const draw = () => places.forEach((p) => p.draw());
  let drawn = false;
  const size = new ResizeObserver(() => { if (drawn) body.classList.add("dry"); draw(); drawn = true; }); // at another size they are there at once
  let now = 0;
  const film = setInterval(() => { if (calm.matches || document.hidden) return; now = (now + 1) % TAKES; places.forEach((p) => { p.ink.dataset.take = now; }); }, PACE);
  body.classList.add("inked");
  size.observe(find(".frame"));
  size.observe(find(".side"));
  return () => { clearInterval(film); size.disconnect(); places.forEach((p) => p.ink.remove()); body.classList.remove("inked", "dry"); };
}

/** The list of projects is a metro line. The train comes from the station one was at. */
function Line(from) {
  const body = document.body, stops = [...document.querySelectorAll(".list li")], here = stops.find((li) => li.querySelector('[href="#rove"]')), start = stops[Math.max(0, from)] || stops[0], list = document.querySelector(".list");
  list.style.setProperty("--trip", `${start.offsetLeft - here.offsetLeft}px, ${start.offsetTop - here.offsetTop}px`); // down the column, or along the row on a phone
  list.style.setProperty("--time", `${.5 + .3 * (Math.abs(stops.indexOf(here) - stops.indexOf(start)))}s`);
  body.classList.add("lined");
  return () => body.classList.remove("lined");
}
