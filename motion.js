"use strict";
/* What moves into its place as it comes into sight: once for each opening of a page, and never for those who asked for less motion. */
const Motion = (() => {
  let stop = null;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const LONGEST = 2200; // by then the slowest is in its place

  /** Each word of a title rises by itself. It stays the same text. */
  function words(title) {
    title.replaceChildren(...title.textContent.split(" ").flatMap((word, i) => {
      const line = document.createElement("span"), inner = document.createElement("span");
      line.className = "word";
      line.style.setProperty("--nth", i);
      inner.textContent = word;
      line.append(inner);
      return i ? [" ", line] : [line];
    }));
  }

  /** plain: something else shows the page, so the pictures and what is on the first screen are simply there. */
  return function motion(page, plain = false) {
    stop?.();
    stop = null;
    if (calm.matches) return;
    let waiting = [], frame = 0;
    const come = async (node) => {
      node.loading = "eager"; // rolled up, it would never load by itself
      if (node.tagName === "IMG" && !node.complete) await new Promise((done) => { node.onload = node.onerror = done; }); // it unrolls once it is there
      node.classList.add("comes");
      node.offsetWidth;
      node.classList.remove("waits");
      setTimeout(() => node.classList.remove("comes", "rolls", "opens", "rises", "fades"), LONGEST);
    };
    // By its place on the page: what is rolled up counts as out of sight for the browser's own way to tell.
    const look = () => {
      frame = 0;
      waiting = waiting.filter((node) => {
        const { top, bottom } = node.getBoundingClientRect();
        if (top > innerHeight * .93) return true;
        if (bottom < 0) node.classList.remove("waits", "rolls", "opens", "rises", "fades"); // passed already, so it is simply there on the way back
        else come(node);
        return false;
      });
      if (!waiting.length) stop?.();
    };
    const soon = () => { frame ||= requestAnimationFrame(look); }, sized = new ResizeObserver(soon);
    addEventListener("scroll", soon, { passive: true });
    stop = () => { removeEventListener("scroll", soon); sized.disconnect(); cancelAnimationFrame(frame); };
    const wait = (which, kind, order = () => 0) => (typeof which === "string" ? page.querySelectorAll(which) : which).forEach((node, i) => {
      if (plain && (node.tagName === "IMG" || node.getBoundingClientRect().top + scrollY < innerHeight)) return;
      node.style.setProperty("--nth", order(node, i));
      if (kind) node.classList.add(kind);
      node.classList.add("waits");
      waiting.push(node);
    });
    const among = (node) => [...node.parentNode.children].indexOf(node);
    const own = !!page.querySelector(".me"); // the page about the designer moves by itself, see me.js
    page.querySelectorAll(own ? ".part h2" : "h1:not(.logo), .part h2").forEach(words); // a logo rises as one
    wait(own ? ".part h2" : "h1, .part h2", "");
    if (!own) wait(".facts > p, .facts > a, .facts dl > div", "rises", (node, i) => i + 1);
    wait(".part > p", "rises", () => 1);
    // Only the first picture of a project: the others are there at once, so that nobody waits for them.
    const first = page.querySelector(".tour, .shots figure img, .long img");
    if (first && !first.matches(".grows")) wait([first], first.closest(".sheet") ? "opens" : "rolls");
    // What stands right under it on the first screen fades in with it, so that there is no hard edge beside the soft one.
    wait([...page.querySelectorAll(".long img")].filter((img) => img !== first && img.getBoundingClientRect().top + scrollY < innerHeight), "fades");
    sized.observe(page); // looks at once, and again when something above changes its height
  };
})();

/** The window with the app comes up as a small card with round corners and grows. In the middle of the screen it stands still, and its sides
    move apart as one scrolls on, until it reaches from edge to edge. Only with a mouse and with room, and not for those who asked for less
    motion: the others see it as it is. Gives back how to stop. */
function Grow(node) {
  const roomy = matchMedia("(min-width: 900px) and (min-height: 480px) and (hover: hover) and (prefers-reduced-motion: no-preference)"), stop = new AbortController();
  const hold = node.querySelector(".hold"), tabs = node.querySelector(".tabs"), card = node.querySelector(".window");
  const between = (from, to, way) => from + (to - from) * way, part = (value) => Math.min(1, Math.max(0, value));
  let now = -1, frame = 0;
  const goal = () => { // from 0 to 1 it comes up, from 1 to 2 it stands still and opens
    const top = parseFloat(getComputedStyle(hold).top), above = node.getBoundingClientRect().top - top, open = innerHeight * .4;
    return above > 0 ? part(1 - above / hold.offsetHeight) : 1 + part(-above / open);
  };
  const step = () => {
    const to = goal();
    now = now < 0 || Math.abs(to - now) < .001 ? to : now + (to - now) * .3; // a wheel moves in steps, this does not
    const up = part(now), out = part(now - 1), wide = between(between(.34, .56, up), 1, out), high = between(between(.6, .78, up), 1, out), full = out === 1;
    card.style.scale = full ? "" : high.toFixed(4);
    card.style.translate = full ? "" : `0 ${(-tabs.offsetHeight / 2 * (1 - out)).toFixed(1)}px`; // in the middle, until its names need their place
    card.style.clipPath = full ? "" : `inset(0 ${((1 - wide / high) * 50).toFixed(3)}% round ${(22 * (1 - out)).toFixed(1)}px)`;
    card.style.willChange = now === to ? "" : "scale, translate, clip-path"; // at rest it is drawn anew, so that its words are sharp
    hold.classList.toggle("full", out > .97);
    frame = now === to ? 0 : requestAnimationFrame(step);
  };
  const soon = () => { if (roomy.matches) frame ||= requestAnimationFrame(step); }, sized = new ResizeObserver(soon);
  const fit = () => {
    node.classList.toggle("grows", roomy.matches);
    if (roomy.matches) return step();
    cancelAnimationFrame(frame); frame = 0; now = -1;
    Object.assign(card.style, { scale: "", translate: "", clipPath: "", willChange: "" });
  };
  addEventListener("scroll", soon, { passive: true, signal: stop.signal });
  addEventListener("resize", soon, { signal: stop.signal });
  roomy.addEventListener("change", fit, { signal: stop.signal });
  sized.observe(node);
  fit();
  return () => { stop.abort(); sized.disconnect(); cancelAnimationFrame(frame); };
}

/** The logo of the next project is a thin outline until one has come to it. Then its colour runs through it in
    one stroke: along each letter and round its curves, and on to the next one. Without a footer it only stops the one before. */
const Pour = (() => {
  const TIME = 2000, BAND = 3, NEAR = [[1, 0, 1], [0, 1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [2, 1, Math.sqrt(5)], [1, 2, Math.sqrt(5)], [2, -1, Math.sqrt(5)], [1, -2, Math.sqrt(5)]].flatMap(([x, y, d]) => [[x, y, d], [-x, -y, d]]);
  let stop;

  const picture = async (text) => {
    const url = URL.createObjectURL(new Blob([text], { type: "image/svg+xml" })), image = new Image();
    try { image.src = url; await image.decode(); return image; } finally { URL.revokeObjectURL(url); }
  };
  /** The same drawing as a line of one pixel. What is drawn with thick strokes gets the line around all of them together. */
  const outline = (text, wide, high) => {
    const svg = new DOMParser().parseFromString(text, "image/svg+xml").documentElement, one = svg.viewBox.baseVal.width / wide, thick = +svg.getAttribute("stroke-width");
    svg.setAttribute("width", wide * 2); svg.setAttribute("height", high * 2);
    if (thick) {
      const inside = svg.innerHTML;
      svg.innerHTML = `<mask id="m" maskUnits="userSpaceOnUse" x="-50%" y="-50%" width="200%" height="200%"><g stroke="#fff">${inside}</g><g stroke="#000" stroke-width="${thick - 2 * one}">${inside}</g></mask><rect x="-50%" y="-50%" width="200%" height="200%" fill="#f5f1ea" stroke="none" mask="url(#m)"/>`;
    } else svg.querySelectorAll("path").forEach((path) => { path.setAttribute("fill", "none"); path.setAttribute("stroke", "#f5f1ea"); path.setAttribute("stroke-width", one); });
    return new XMLSerializer().serializeToString(svg);
  };

  /** When the colour gets to each point, from 0 to 1: how far it is from the left end of its letter, without leaving the letter. */
  const times = (data, W, H) => {
    const N = W * H, kind = new Uint8Array(N), of = new Int32Array(N).fill(-1), far = new Float32Array(N).fill(Infinity), when = new Float32Array(N).fill(-1), done = new Uint8Array(N), parts = [];
    for (let i = 0; i < N; i++) if (data[i * 4 + 3] > 90) kind[i] = data[i * 4] > 215 && data[i * 4 + 1] > 200 ? 2 : 1; // the light edge of a letter is apart from the letter
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
      const from = y * W + x;
      if (!kind[from] || of[from] >= 0) continue;
      const part = { from, left: x, right: x, size: 0 }, todo = [from];
      of[from] = parts.length;
      while (todo.length) {
        const i = todo.pop(), px = i % W;
        part.size++; part.right = Math.max(part.right, px);
        for (const j of [px && i - 1, px < W - 1 && i + 1, i - W, i + W]) if (j > 0 && j < N && kind[j] === kind[i] && of[j] < 0) { of[j] = parts.length; todo.push(j); }
      }
      parts.push(part);
    }
    const rings = [];
    for (const { from } of parts) { far[from] = 0; (rings[0] ||= []).push(from); }
    for (let r = 0; r < rings.length; r++) for (let k = 0; k < (rings[r]?.length || 0); k++) {
      const i = rings[r][k], x = i % W, d = far[i];
      if (done[i]) continue; // it was reached on a shorter way
      done[i] = 1;
      for (const [dx, dy, by] of NEAR) {
        const j = i + dy * W + dx, to = d + by;
        if (x + dx < 0 || x + dx >= W || j < 0 || j >= N || of[j] !== of[i] || done[j] || to >= far[j]) continue;
        far[j] = to;
        (rings[to | 0] ||= []).push(j);
      }
    }
    // Pieces of the way, each as long as BAND: a stroke is a row of them, and where it forks there are two beside each other.
    const node = new Int32Array(N).fill(-1), nodes = [];
    for (let s = 0; s < N; s++) {
      if (of[s] < 0 || node[s] >= 0 || parts[of[s]].size <= 40) continue;
      const me = { part: of[s], band: far[s] / BAND | 0, size: 0, beside: new Set() }, todo = [s];
      node[s] = nodes.length;
      while (todo.length) {
        const i = todo.pop(), x = i % W;
        me.size++;
        for (const j of [x && i - 1, x < W - 1 && i + 1, i - W, i + W]) {
          if (!(j > 0 && j < N) || of[j] !== of[i]) continue;
          if (node[j] < 0 && (far[j] / BAND | 0) === me.band) { node[j] = nodes.length; todo.push(j); }
          else if (node[j] >= 0 && node[j] !== nodes.length) { me.beside.add(node[j]); nodes[node[j]].beside.add(nodes.length); }
        }
      }
      nodes.push(me);
    }
    // One pen goes through all of them: along a stroke to its end, round a curve, and then on from the last fork. Of two ways it takes the shorter first.
    const reach = (from) => {
      const met = new Set([from]);
      for (const n of met) for (const next of nodes[n].beside) if (nodes[next].start === undefined) met.add(next);
      return met.size;
    };
    let sum = 0;
    for (const part of parts) {
      if (part.size <= 40) continue;
      const pile = [[node[part.from], -1]];
      while (pile.length) {
        const [n, before] = pile.pop(), me = nodes[n];
        if (me.start !== undefined) continue;
        me.start = sum; me.back = before > me.band;
        sum += me.long = BAND * Math.min(1, me.size / (BAND * 8));
        const ways = [...me.beside].filter((next) => nodes[next].start === undefined);
        if (ways.length > 1) ways.sort((a, b) => reach(b) - reach(a));
        for (const next of ways) pile.push([next, me.band]);
      }
    }
    for (let i = 0; i < N; i++) if (node[i] >= 0) {
      const { start, long, back, band } = nodes[node[i]], way = far[i] / BAND - band;
      when[i] = (start + (back ? 1 - way : way) * long) / sum;
    }
    for (let ring = 0; ring < 5; ring++) { // the edge around it, and specks, go with what is beside them
      const last = when.slice();
      for (let i = W; i < N - W; i++) if (last[i] < 0) when[i] = Math.max(last[i - 1], last[i + 1], last[i - W], last[i + W]);
    }
    return [when, 4 / sum];
  };

  return (end) => {
    stop?.abort();
    if (!end || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    stop = new AbortController();
    const { signal } = stop, img = end.querySelector(".word img"), host = img.parentNode;
    let paint, near = false, frame = 0;
    const plain = () => { cancelAnimationFrame(frame); seen.disconnect(); host.classList.remove("pours"); host.querySelector("canvas")?.remove(); };
    const run = () => {
      let began = 0;
      const step = (now) => {
        began ||= now;
        const t = Math.min(1, (now - began) / TIME);
        if (t === 1) return plain(); // from now on it is the logo itself
        paint(t < .5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3); // slowly off, fast, and slowly to its end
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    const seen = new IntersectionObserver(([{ isIntersecting }]) => { if (isIntersecting) { near = true; seen.disconnect(); if (paint) run(); } }, { threshold: 1, rootMargin: "0px 0px -30px" });
    signal.addEventListener("abort", plain);
    host.classList.add("pours");
    (async () => {
      const text = await (await fetch(img.src, { signal })).text(), wide = img.offsetWidth, high = img.offsetHeight, W = Math.round(wide * 2), H = Math.round(high * 2);
      const [full, line] = await Promise.all([img.decode().then(() => img), picture(outline(text, wide, high))]);
      if (signal.aborted) return;
      const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H }), pen = canvas.getContext("2d", { willReadFrequently: true });
      const read = (image) => { pen.clearRect(0, 0, W, H); pen.drawImage(image, 0, 0, W, H); return pen.getImageData(0, 0, W, H).data; };
      const thin = read(line), whole = read(full), [when, SOFT] = times(whole, W, H), out = pen.createImageData(W, H), to = out.data;
      paint = (t) => {
        for (let i = 0, p = 0; i < when.length; i++, p += 4) {
          const k = when[i] < 0 ? 0 : Math.min(1, Math.max(0, (t * (1 + SOFT) - when[i]) / SOFT)), a = whole[p + 3] * k, b = thin[p + 3] * (1 - k), sum = a + b;
          if (sum) for (let c = 0; c < 3; c++) to[p + c] = (whole[p + c] * a + thin[p + c] * b) / sum;
          to[p + 3] = sum;
        }
        pen.putImageData(out, 0, 0);
      };
      paint(0);
      host.append(canvas);
      if (near) run();
    })().catch(plain); // then it is simply there
    seen.observe(host);
  };
})();

/** The footer gets up from the lower edge of the window as far as one has scrolled through the space at the end of the page. */
function Rise(foot) {
  if (!foot || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const stay = foot.querySelector(".stay"), low = stay.firstElementChild, stop = new AbortController(), sized = new ResizeObserver(() => place());
  const place = () => {
    if (!foot.isConnected) { stop.abort(); sized.disconnect(); return; }
    const { top, height } = foot.getBoundingClientRect(), edge = innerHeight - parseFloat(getComputedStyle(stay).bottom), left = 1 - Math.min(1, Math.max(0, (edge - top) / (height - 1)));
    low.style.translate = `0 ${(left ** Math.min(2, height / stay.offsetHeight) * 101).toFixed(2)}%`; // it slows down as it arrives, and is never faster than the page, so that it covers nothing
  };
  addEventListener("scroll", place, { passive: true, signal: stop.signal });
  addEventListener("resize", place, { signal: stop.signal });
  sized.observe(foot.parentNode);
  place();
}
