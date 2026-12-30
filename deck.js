/** The menu: the page one is on becomes a card, its right edge comes in, and the cards of the other pages rush in and stand beside it. The
    row follows the mouse, or a finger. A card that is chosen grows until it is the page.
    live() gives what the page is made of, current() the number of its card. The first card, the home page, is no picture of it but the thing itself, which home() lays out. Gives back how to open and close. */
function Deck(menu, live, current, home) {
  const row = menu.querySelector(".shelf"), cards = [...row.children], boxes = cards.map((c) => c.firstElementChild), calm = matchMedia("(prefers-reduced-motion: reduce)"), mouse = matchMedia("(hover: hover)");
  const part = (v) => Math.min(1, Math.max(0, v)), between = (a, b, k) => a + (b - a) * k;
  let now = 0, frame = 0, set = null, aim = null, gliding = 0, ending = null; // how far it is open, from 0 to 1

  /** Softly off, and then a long way to its rest: cubic-bezier(.3, 0, .1, 1), as everywhere on the site */
  const rush = (x) => {
    let low = 0, high = 1;
    for (let i = 0; i < 22; i++) { const u = (low + high) / 2; if (.9 * u * (1 - u) ** 2 + .3 * u * u * (1 - u) + u ** 3 < x) low = u; else high = u; }
    return 3 * low * low * (1 - low) + low ** 3;
  };

  /** Where everything lies, measured while nothing is moved. The card of the page is brought to the middle, or the row stays where it was. */
  const measure = (stay) => {
    const kept = row.scrollLeft;
    clear();
    const i = Math.max(0, current()), card = cards[i];
    row.scrollLeft = stay ? kept : card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2;
    const bar = parseFloat(getComputedStyle(row).paddingTop), { left, top, width, height } = row.getBoundingClientRect(), all = { left, top: top + bar, width, height: height - bar }, place = card.getBoundingClientRect();
    const next = cards[i + 1]?.getBoundingClientRect(), last = cards[i - 1]?.getBoundingClientRect(); // how far the others go: all of them out of sight, also if the row stands elsewhere
    set = { i, all, bar, place, right: Math.max(width, next ? left + width - next.left : 0), left: Math.max(width, last ? last.right - left : 0), width: place.width, parts: live().filter((n) => n.offsetWidth).map((node) => ({ node, at: node.getBoundingClientRect() })) };
    cards.forEach((c, n) => c.classList.toggle("live", n === i));
    if (i) { const card = cards[0].getBoundingClientRect(); home(1, { x: card.left, y: card.top, w: card.width, h: card.height, size: 1, all, card }); }
  };
  const clear = () => {
    for (const { node } of set?.parts || []) Object.assign(node.style, { transform: "", transformOrigin: "", clipPath: "", visibility: "" });
    for (const box of boxes) box.removeAttribute("style");
    set = null;
  };
  const draw = (k) => {
    const { i, all, bar, place, width, parts } = set, x = between(all.left, place.left, k), y = between(all.top, place.top, k), w = between(all.width, place.width, k), h = between(all.height, place.height, k), size = h / all.height;
    boxes.forEach((box, n) => {
      if (n !== i) { box.style.transform = k === 1 ? "" : `translateX(${((1 - k) * (n < i ? -set.left : set.right + (n - i) * width * .3)).toFixed(1)}px)`; return; }
      Object.assign(box.style, { left: `${x - place.left}px`, top: `${y - place.top}px`, width: `${w}px`, height: `${h}px` });
      box.style.setProperty("--line", part(k * 12).toFixed(3));
      box.style.setProperty("--in", part((k - .42) / .3).toFixed(3)); // the page goes over into its card
    });
    if (!i) { // what is behind the bar at the top goes with the first bit of the way
      home(k, { x, y, w, h, size, all, card: place });
      boxes[0].style.clipPath = `inset(${(-bar * (1 - part(k * 14))).toFixed(1)}px 0 0)`;
    }
    for (const { node, at } of parts) { // the page itself: smaller, and cut off at the right
      const left = all.left - at.left, top = all.top - at.top;
      node.style.transformOrigin = `${left}px ${top}px`;
      node.style.transform = `translate(${(x - all.left).toFixed(2)}px, ${(y - all.top).toFixed(2)}px) scale(${size.toFixed(5)})`;
      node.style.clipPath = `inset(${top.toFixed(1)}px ${(at.width - left - w / size).toFixed(1)}px ${(at.height - top - all.height).toFixed(1)}px ${left.toFixed(1)}px)`;
      node.style.visibility = k > .8 || (!i && node === parts[0].node) ? "hidden" : "";
    }
  };

  const go = (to, time, done) => {
    cancelAnimationFrame(frame); cancelAnimationFrame(gliding); gliding = 0; aim = null;
    const from = now, began = performance.now();
    const step = (at) => {
      const t = calm.matches ? 1 : part((at - began) / time);
      now = t === 1 ? to : between(from, to, rush(t));
      draw(now);
      if (t < 1) { frame = requestAnimationFrame(step); return; }
      frame = 0; ending = null;
      done?.();
    };
    ending = done;
    if (calm.matches) step(began); else { draw(now); frame = requestAnimationFrame(step); }
  };

  // The row goes with the mouse: at the left edge one sees its beginning, at the right edge its end.
  const glide = () => {
    const far = aim - row.scrollLeft;
    if (aim === null || Math.abs(far) < 1) { gliding = 0; return; }
    row.scrollLeft += Math.abs(far * .1) < 1 ? Math.sign(far) : far * .1;
    gliding = requestAnimationFrame(glide);
  };
  row.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !mouse.matches || now < 1) return;
    const { left, width } = row.getBoundingClientRect();
    aim = part((e.clientX - left - width * .12) / (width * .76)) * (row.scrollWidth - row.clientWidth);
    if (calm.matches) return; // then one scrolls it
    gliding ||= requestAnimationFrame(glide);
  });
  row.addEventListener("wheel", (e) => {
    aim = null;
    if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    e.preventDefault();
    row.scrollLeft += (e.deltaMode ? 16 : 1) * e.deltaY;
  }, { passive: false });
  addEventListener("resize", () => { if (!set) return; const open = menu.classList.contains("shut") ? 0 : 1; cancelAnimationFrame(frame); now = open; measure(); if (open) draw(1); else clear(); const done = ending; ending = null; done?.(); }); // a window that changes its size meanwhile ends the way at once

  return {
    open(done) { if (!now) measure(); go(1, 850, done); },
    /** Closes into the page that is there now, which is another one if a card was chosen. */
    close(done) {
      if (!set || now === 1 || set.i !== Math.max(0, current()) || live().some((n) => n.offsetWidth && !set.parts.some((p) => p.node === n))) measure(true);
      go(0, 750, () => { clear(); done(); });
    },
  };
}
