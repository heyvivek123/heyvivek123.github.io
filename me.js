"use strict";
/* How the page about the designer comes: its lines draw themselves, the text rises from behind them line by line, the
   frames of the boxes are drawn and then filled, and in the list of skills the one in the middle of the screen is lit.
   Each part does it once, as it comes into sight. When it is done, the page is as it was written. Without motion all of it simply stands there. */
Parts.me = (piece) => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const SOFT = "cubic-bezier(.3, 0, .1, 1)", end = new AbortController(), { signal } = end, root = document.documentElement;
  const one = (what, from = piece) => from.querySelector(what), all = (what, from = piece) => [...from.querySelectorAll(what)];
  const head = one(".me"), gone = () => !head.isConnected;
  new MutationObserver((_, me) => { if (gone()) { me.disconnect(); end.abort(); } }).observe(piece, { childList: true });
  // All of it is moved from here, by one clock: left to itself, Safari begins anew when a change of page ends, and draws some parts apart from others.
  // Text is moved by plain values, on whole pixels: so it is never put on a layer of its own, and does not jump as it comes to rest.
  const led = new Map(), texts = new Set(), dot = 1 / (devicePixelRatio || 1); let then = 0, running = false;
  const soft = (t) => { let a = 0, b = 1, k = t; for (let i = 0; i < 18; i++) { const x = 3 * .3 * k * (1 - k) ** 2 + 3 * .1 * k * k * (1 - k) + k ** 3; if (x < t) a = k; else b = k; k = (a + b) / 2; } return 3 * k * k * (1 - k) + k ** 3; }; // the same curve as SOFT
  const run = () => { if (!running) { running = true; requestAnimationFrame(lead); } };
  const lead = (now) => {
    const passed = Math.min(40, now - (then || now)); then = now;
    for (const [m, long] of led) { const at = m.currentTime + passed; if (at >= long || gone()) { led.delete(m); m.finish(); } else m.currentTime = at; }
    for (const text of texts) {
      text.at += passed;
      const way = Math.min(1, Math.max(0, (text.at - text.delay) / text.long)), left = Math.round((1 - soft(way)) * text.far / dot) * dot;
      if (way === 1 || gone()) { texts.delete(text); text.node.style.transform = ""; text.done(); } else text.node.style.transform = `translateY(${left}px)`;
    }
    if (led.size || texts.size) requestAnimationFrame(lead); else { then = 0; running = false; }
  };
  let waits = 1; // how much of the pauses is kept: little of them if somebody has scrolled there quickly, so that the screen is not empty
  const move = (node, frames, duration, delay = 0, easing = SOFT) => {
    delay *= waits;
    const m = node.animate(frames, { duration, delay, easing, fill: "both" });
    m.pause(); m.currentTime = 0;
    led.set(m, duration + delay); run();
    return m;
  };
  const lift = (node, far, long, delay) => new Promise((done) => { node.style.transform = `translateY(${far}px)`; texts.add({ node, far, long, delay: delay * waits, at: 0, done }); run(); });

  /** Its text comes up line by line from behind an edge. */
  async function rise(node, delay = 0, step = 90) {
    const text = node.textContent, words = text.split(" ").map((word) => el("span", { textContent: word })), rows = [];
    node.replaceChildren(...words.flatMap((word, i) => (i ? [" ", word] : [word])));
    for (const word of words) { const y = word.offsetTop; if (rows.at(-1)?.y !== y) rows.push({ y, words: [] }); rows.at(-1).words.push(word.textContent); }
    const inner = rows.map(({ words: own }) => el("span", { textContent: own.join(" ") }));
    node.replaceChildren(...inner.map((line) => el("span", { className: "me-line" }, line)));
    node.style.visibility = "";
    await Promise.all(inner.map((line, i) => lift(line, line.offsetHeight * 1.18, 1000, delay + i * step)));
    node.textContent = text;
  }
  /** The line above a part is drawn from the left. */
  function rule(part, delay = 0) {
    const line = el("i", { className: "me-rule" });
    part.append(line);
    move(line, [{ transform: "scaleX(0)" }, { transform: "none" }], 1200, delay).finished.then(() => { line.remove(); part.classList.remove("me-unruled"); }, () => {});
  }
  /** The frame around some boxes and the lines between them are drawn, starting at the top left. */
  function frame(place, cells, delay = 0) {
    const at = place.getBoundingClientRect(), look = { color: getComputedStyle(place).color }, wide = parseFloat(getComputedStyle(place).getPropertyValue("--drawn")) || .5;
    const boxes = cells.map((cell) => { const b = cell.getBoundingClientRect(); return { l: b.left - at.left, t: b.top - at.top, r: b.right - at.left, b: b.bottom - at.top }; });
    const l = Math.min(...boxes.map((b) => b.l)) + wide / 2, t = Math.min(...boxes.map((b) => b.t)) + wide / 2, r = Math.max(...boxes.map((b) => b.r)) - wide / 2, b = Math.max(...boxes.map((x) => x.b)) - wide / 2;
    const paths = [[`M${l} ${t}H${r}V${b}`, 0], [`M${l} ${t}V${b}H${r}`, 0]];
    for (const x of new Set(boxes.map((box) => box.l).filter((x) => x > l + 2))) paths.push([`M${x} ${t}V${b}`, (x - l) / (r - l)]);
    for (const y of new Set(boxes.map((box) => box.t).filter((y) => y > t + 2))) paths.push([`M${l} ${y}H${r}`, .3]);
    place.insertAdjacentHTML("beforeend", `<svg class="me-frame" width="${at.width}" height="${at.height}" aria-hidden="true">${paths.map(([d]) => `<path d="${d}" pathLength="1" stroke-width="${wide}" stroke="${look.color}"/>`).join("")}</svg>`);
    const svg = place.lastElementChild, moves = [...svg.children].map((path, i) => move(path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], paths[i][1] ? 600 : 1200, delay + paths[i][1] * 700));
    return Promise.all(moves.map((m) => m.finished)).then(() => { place.classList.remove("me-unframed"); svg.remove(); }, () => {});
  }

  // Until its turn each part is hidden, but has its place.
  const hide = (nodes) => nodes.forEach((node) => { node.style.visibility = "hidden"; });
  const ask = one(".ask"), portrait = one(".portrait"), kit = one(".kit"), song = one(".music iframe"), names = all(".skills li button");
  for (const who of all(".when span")) who.replaceChildren(el("b", { textContent: who.firstChild.textContent }), who.lastChild);
  const ruled = all(".lists section, .skills, .likes, .tools, .music");
  ruled.forEach((part) => part.classList.add("me-unruled"));
  [ask, portrait, kit].forEach((place) => place.classList.add("me-unframed"));
  hide([...all(".me .facts > p, .me .ask a, .portrait > *, .lists h2, .skills h2, .likes h2, .tools h2, .music h2, .when small, .when b, .when i, .likes li, .kit img"), ...names, song]);

  /** Each does its part once it is well in sight. */
  const turn = (node, act, share = .88) => {
    let done = false; // one time only: Safari can forget to end a listener that ends with two signals
    const look = () => {
      if (done || gone()) return;
      const y = node.getBoundingClientRect().top, small = innerWidth < 666;
      if (y < innerHeight * (small ? 1 : share) || scrollY + innerHeight > root.scrollHeight - 4) { done = true; removeEventListener("scroll", look); removeEventListener("resize", look); waits = y < innerHeight * .7 ? .2 : small ? .5 : 1; act(); waits = 1; }
    };
    addEventListener("scroll", look, { signal, passive: true }); addEventListener("resize", look, { signal });
    look();
  };
  const top = (part, delay = 0) => { rule(part, delay); rise(one("h2", part), delay + 250); };

  {
    const name = one("h1", head);
    name.replaceChildren(...name.textContent.split(" ").flatMap((word, i) => { const own = el("span", { className: "word" }, el("span", { textContent: word })); return i ? [" ", own] : [own]; }));
    [...name.children].forEach((word, i) => lift(word.firstChild, word.offsetHeight * 1.3, 1040, i * 90));
    const [hello, about] = all(".me .facts > p"), boxes = [...ask.children];
    rise(hello, 150); rise(about, 300);
    frame(portrait, [portrait], 150);
    [...portrait.children].forEach((own) => (own.tagName === "IMG" ? (own.style.visibility = "", move(own, [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }], 1300, 700)) : rise(own, 1000)));
    frame(ask, boxes, 500);
    boxes.forEach((box, i) => {
      if (i) return rise(box, 850 + i * 130);
      box.style.visibility = ""; // the first one is filled from the left
      move(box, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], 900, 650).finished.then((m) => { m.cancel(); }, () => {});
    });
    let first = 550; // what is on the first screen comes after what is above it
    all(".lists section").forEach((part, n) => turn(part, () => {
      const from = first + n * 160; top(part, from);
      all(".when", part).forEach((line, i) => { const at = from + 380 + i * 170; rise(one("small", line), at); rise(one("b", line), at); rise(line.lastElementChild.lastElementChild, at + 90); });
    }));
    turn(one(".skills"), () => top(one(".skills"), first));
    names.forEach((name) => turn(name, () => rise(name, first ? first + 300 : 60), .92));
    turn(one(".likes"), () => { top(one(".likes")); all(".likes li").forEach((like, i) => rise(like, 380 + i * 130)); });
    turn(one(".tools"), () => {
      top(one(".tools"));
      const icons = all("img", kit);
      icons.forEach((icon, i) => { icon.style.visibility = ""; move(icon, [{ transform: "translateY(110%)", clipPath: "inset(0 0 110% 0)" }, { transform: "none", clipPath: "inset(0 0 0% 0)" }], 900, 700 + i * 90).finished.then((m) => m.cancel(), () => {}); });
      frame(kit, [...kit.children], 300);
    });
    turn(one(".music"), () => { top(one(".music")); song.style.visibility = ""; move(song, [{ clipPath: "inset(0 0 100% 0 round 12px)" }, { clipPath: "inset(0 0 0% 0 round 12px)" }], 1200, 450).finished.then((m) => m.cancel(), () => {}); });
    first = 0;

    // While one scrolls, the skill nearest to the middle of the screen is lit. A mouse on the list comes first.
    const list = one(".skills ul"), rows = [...list.children]; let frame1 = 0;
    const light = () => {
      frame1 = 0;
      const box = list.getBoundingClientRect(), middle = innerHeight * .5, near = box.top < middle + 40 && box.bottom > middle - 40;
      const best = near ? rows.reduce((a, b) => (Math.abs(b.firstChild.getBoundingClientRect().top + 28 - middle) < Math.abs(a.firstChild.getBoundingClientRect().top + 28 - middle) ? b : a)) : null;
      rows.forEach((row) => row.classList.toggle("me-near", row === best)); list.classList.toggle("me-nearing", near);
    };
    addEventListener("scroll", () => { frame1 ||= requestAnimationFrame(light); }, { signal, passive: true });
  }
};
