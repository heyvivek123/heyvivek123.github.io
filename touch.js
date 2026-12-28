"use strict";
/* What the site itself takes over from a project while its page is open. Amplify gives its red edge (see .cover in the styles),
   Rybbon the light where the cursor crosses from one screen to the next (Light, called by cursor.js), Inkmation the stroke of ink
   (Ink), and Rove the metro line with a train (Line). Each gives back how to stop. */

/** The line between the page and the panel is the edge between two screens: it lights up near the cursor, and most as it crosses. */
function Light(colours) {
  const side = document.querySelector(".side"), ray = document.createElement("i"), light = el("div", { className: "light", ariaHidden: "true" }, ray), calm = matchMedia("(prefers-reduced-motion: reduce)"), flat = matchMedia("(max-width: 665px)");
  let was = 0;
  const rich = (colour) => { const [r, g, b] = colour.match(/\w\w/g).map((n) => parseInt(n, 16)); return (Math.max(r, g, b) - Math.min(r, g, b)) * (.4 + Math.max(r, g, b) / 255); };
  light.style.setProperty("--ray", colours.slice(0, 4).sort((a, b) => rich(b) - rich(a))[0]); // the fullest colour of the orb
  side.prepend(light);
  return {
    near(mouse) { // without a mouse the light goes by itself now and then, see the styles
      light.classList.toggle("led", !!mouse);
      if (!mouse) return void (was = 0);
      const box = side.getBoundingClientRect(), far = flat.matches ? mouse.y - box.top : mouse.x - box.left, way = Math.sign(far) || 1;
      light.style.setProperty("--at", `${flat.matches ? mouse.x - box.left : mouse.y - box.top}px`);
      light.style.setProperty("--near", Math.max(0, 1 - Math.abs(far) / 150).toFixed(3));
      if (was && way !== was && !calm.matches) ray.animate([{ scale: 1, filter: "brightness(1)" }, { scale: 1.5, filter: "brightness(1.7)", offset: .25 }, { scale: 1, filter: "brightness(1)" }], { duration: 700, easing: "ease-out" });
      was = way;
    },
    end() { light.remove(); },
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
      ink.innerHTML = w && h ? `<svg width="${w}" height="${h}">${Array.from({ length: TAKES }, (_, take) => `<g>${lines(w, h, ink.getBoundingClientRect()).map((l, i) => `<path d="${stroke(l, 97 + wait * 1000 + i * 31, take)}" style="--from:${l[0] > l[2] + 9 ? "100%" : "0%"} ${l[1] > l[3] + 9 ? "100%" : "0%"};--line:${Math.abs(l[2] - l[0]) > Math.abs(l[3] - l[1]) ? "0 1" : "1 0"};--wait:${(wait + i * .13).toFixed(2)}s"/>`).join("")}</g>`).join("")}</svg>` : "";
    } });
  }
  put(find(".frame"), .1, (w, h) => [[-3, 0, w + 4, 0], [w, -4, w, h + 3], [w + 3, h, -4, h], [0, h + 4, 0, -3]]);
  put(find(".top"), .35, (w, h) => [[0, h, w + 3, h]]);
  put(find(".tuck"), .5, (w, h) => [[0, -2, 0, h + 3]]);
  put(find(".cells"), .55, (w, h, box) => flat.matches ? [...document.querySelectorAll(".cells > a")].map((a) => { const x = a.getBoundingClientRect().left - box.left; return [x, -2, x, h + 3]; }) : [[0, -2, 0, h + 3]]);
  put(find(".side"), .65, (w, h, box) => { const x = find(".list").getBoundingClientRect().right - box.left; return flat.matches ? [[0, 0, w, 0], [x, -2, x, h + 3]] : [[0, -2, 0, h + 3]]; });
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
  const body = document.body, stops = [...document.querySelectorAll(".list li")], here = stops.at(-1), start = stops[Math.max(0, from)] || stops[0], list = document.querySelector(".list");
  list.style.setProperty("--trip", `${start.offsetTop - here.offsetTop}px`);
  list.style.setProperty("--time", `${.5 + .3 * (stops.length - 1 - stops.indexOf(start))}s`);
  body.classList.add("lined");
  return () => body.classList.remove("lined");
}
