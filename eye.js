"use strict";
/* The cursor of the Inkmation page: the face from the Tetrix logo, in the opposite colour of whatever it is over. Its eye turns
   to what there is to see, and opens wide over what can be pressed. */
const FACE = `<svg viewBox="98 90 780 780" fill="#fff"><path fill-rule="evenodd" d="M833 480C833 668 680 815 488 815S142 668 142 480C142 335 203 215 270 153Q302 125 313 172Q322 225 331 310Q400 272 488 272T645 310Q654 225 663 172Q674 125 706 153C773 215 833 335 833 480ZM300 488C352 408 412 357 488 357S624 408 672 488C624 562 562 604 488 604S352 562 300 488Z"/>
    <clipPath id="lids"><path d="M300 488C352 408 412 357 488 357S624 408 672 488C624 562 562 604 488 604S352 562 300 488Z"/></clipPath><g clip-path="url(#lids)"><ellipse/></g></svg>`;
const Eye = (() => {
  const SIZE = 48, still = matchMedia("(prefers-reduced-motion: reduce)"), root = document.documentElement;
  let mouse = null; // where it was last, on any page, so that the face is there at once
  addEventListener("pointermove", (e) => { mouse = (e.pointerType === "mouse" && !matchMedia("(any-hover: none)").matches) ? { x: e.clientX, y: e.clientY } : null; }, { capture: true, passive: true });
  const face = document.createElement("div");
  face.className = "face";
  face.ariaHidden = "true";
  // The eye is a hole in the face, and the pupil is seen only inside it.
  face.innerHTML = FACE;
  const pupil = face.querySelector("ellipse");

  /** Let it look at the middle of what is in sight of this part of the page. Gives back how to stop. */
  return function look(content, viewer) {
    const stop = new AbortController(), on = (what, act, node = window) => node.addEventListener(what, act, { signal: stop.signal, passive: true });
    const now = { x: 0, y: 0, open: 0 };
    let frame = 0;
    function turn() {
      frame = 0;
      root.classList.toggle("faced", !!mouse);
      if (!mouse) return face.remove();
      const place = viewer.open ? viewer : document.body; // an open picture lies over all of the page
      if (face.parentNode !== place) place.append(face);
      // It points with the tip of its left ear. At the edges it moves aside, so that all of it stays in sight.
      const left = Math.max(Math.min(12, mouse.x), mouse.x + SIZE - root.clientWidth), top = Math.max(Math.min(3, mouse.y), mouse.y + SIZE - innerHeight);
      face.style.translate = `${mouse.x - left}px ${mouse.y - top}px`;
      const box = content.getBoundingClientRect(), middle = (Math.max(box.top, 0) + Math.min(box.bottom, innerHeight)) / 2;
      const x = box.left + box.width / 2 - mouse.x + left - SIZE / 2, y = middle - mouse.y + top - SIZE / 2, far = Math.hypot(x, y) || 1, pull = still.matches ? 0 : Math.min(1, far / 160);
      const over = document.elementFromPoint(mouse.x, mouse.y)?.closest("a, button:enabled, .viewer img, .stickers img");
      const want = { x: x / far * pull * (over ? 82 : 105), y: y / far * pull * (over ? 42 : 58), open: over ? 1 : 0 };
      let moving = false;
      for (const part in want) {
        const rest = want[part] - now[part];
        if (!still.matches && Math.abs(rest) > (part === "open" ? .02 : 1)) { now[part] += rest * .28; moving = true; } else now[part] = want[part];
      }
      for (const [name, value] of Object.entries({ cx: 486 + now.x, cy: 481 + now.y, rx: 52 + 26 * now.open, ry: 60 + 28 * now.open })) pupil.setAttribute(name, value.toFixed(1));
      if (moving) frame = requestAnimationFrame(turn);
    }
    const wake = () => { frame ||= requestAnimationFrame(turn); };
    on("pointermove", () => { cancelAnimationFrame(frame); turn(); }); // at once, so that it keeps up with the hand
    on("pointerdown", wake);
    on("scroll", wake);
    on("click", wake);
    on("keyup", wake);
    on("pointerleave", () => { mouse = null; wake(); }, root);
    wake();
    return () => { stop.abort(); cancelAnimationFrame(frame); face.remove(); root.classList.remove("faced"); };
  };
})();
