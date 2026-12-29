"use strict";
/* The cursor of the Rybbon page: one of its orbs, in another colour each time the page opens. It gets small over what can be
   pressed, so that one can read it, and ripples at a press. */
const Ball = (() => {
  const LOOKS = Object.keys(ORBS).filter((look) => !["graphite", "garnet", "pine", "offline"].includes(look)); // these are too dark or grey to be found on a dark page
  const root = document.documentElement, PRESS = "a, button:enabled, select, input, label, [role=button], .viewer img";
  const touch = matchMedia("(any-hover: none)"), real = (e) => e.pointerType === "mouse" && !touch.matches; // a phone at times tells of a mouse that is not there
  let mouse = null, last = ""; // where it was last, on any page, so that the orb is there at once
  addEventListener("pointermove", (e) => { mouse = real(e) ? { x: e.clientX, y: e.clientY } : null; }, { capture: true, passive: true });

  /** frame is the window with the app, which has a mouse of its own. Gives back how to stop. */
  return function roll(frame, viewer) {
    const stop = new AbortController(), on = (what, act, node = window) => node.addEventListener(what, act, { signal: stop.signal, passive: true });
    const rest = LOOKS.filter((look) => look !== last), orb = new Orb(Math.random() * 50), place = el("div", { className: "ball", ariaHidden: "true" }, orb.node);
    last = rest[Math.floor(Math.random() * rest.length)];
    orb.wear(last, null, true);
    const light = Light(ORBS[last]); // of the colour of the orb
    let inside = null; // the page in the frame
    function show(over) {
      root.classList.toggle("faced", !!mouse);
      inside?.documentElement.classList.toggle("faced", !!mouse);
      light.near(mouse);
      if (!mouse) return place.remove();
      const home = viewer.open ? viewer : document.body; // an open picture lies over all of the page
      if (place.parentNode !== home) { home.append(place); Orb.go(); }
      place.style.translate = `${mouse.x}px ${mouse.y}px`;
      place.classList.toggle("over", !!(over || document.elementFromPoint(mouse.x, mouse.y))?.closest(PRESS));
    }
    const press = () => { if (mouse) { place.classList.add("down"); orb.press(); } }, free = () => place.classList.remove("down"), gone = () => { mouse = null; show(); };
    on("pointermove", () => show());
    on("scroll", () => show());
    on("click", () => setTimeout(() => { if (!stop.signal.aborted) show(); })); // what was pressed may have opened or closed something
    on("pointerdown", press);
    on("pointerup", free);
    on("pointercancel", free);
    on("pointerleave", gone, root);
    on("load", () => {
      inside = frame.contentDocument;
      inside.head.append(Object.assign(inside.createElement("style"), { textContent: ".faced, .faced * { cursor: none !important; }" }));
      const from = (e) => { // the frame is shown smaller than it is
        const box = frame.getBoundingClientRect(), scale = box.width / frame.offsetWidth;
        mouse = real(e) ? { x: box.left + e.clientX * scale, y: box.top + e.clientY * scale } : null;
        show(e.target.closest ? e.target : null);
      };
      on("pointermove", from, inside);
      on("pointerdown", press, inside);
      on("pointerup", free, inside);
      on("pointerleave", gone, inside.documentElement);
    }, frame);
    show();
    return () => { stop.abort(); light.end(); orb.remove(); place.remove(); root.classList.remove("faced"); };
  };
})();

/* Safari does not tell of the mouse while its window is not in front: then the cursor of a page would stay behind, so it goes. */
addEventListener("blur", () => setTimeout(() => { if (!document.hasFocus()) document.documentElement.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" })); }));
