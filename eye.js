"use strict";
/* The cursor of the Inkmation page: the face from the Tetrix logo. Its eye turns to what there is to see, and opens wide
   over what can be pressed. It is a real cursor, given a new picture whenever the eye has moved, so it never lags behind. */
const Eye = (() => {
  const FACE = new Path2D("M833 480C833 668 680 815 488 815S142 668 142 480C142 335 203 215 270 153Q302 125 313 172Q322 225 331 310Q400 272 488 272T645 310Q654 225 663 172Q674 125 706 153C773 215 833 335 833 480Z");
  const LIDS = new Path2D("M300 488C352 408 412 357 488 357S624 408 672 488C624 562 562 604 488 604S352 562 300 488Z");
  const SIZE = 48, UNIT = 780 / SIZE; // how much of the drawing is one pixel
  const LIGHT = "#f5f1ea", DARK = "#0e0d0d", drawn = new Map();
  const pen = document.createElement("canvas").getContext("2d");

  /** The face with its pupil this far from the middle and this wide open. */
  function draw(x, y, open) {
    const key = [x, y, open].join(), scale = 2 / UNIT;
    if (!drawn.has(key)) {
      pen.canvas.width = pen.canvas.height = SIZE * 2; // this also wipes it
      pen.setTransform(scale, 0, 0, scale, -98 * scale, -90 * scale);
      pen.lineWidth = 60;
      pen.lineJoin = "round";
      pen.strokeStyle = pen.fillStyle = DARK;
      pen.stroke(FACE);
      pen.fillStyle = LIGHT;
      pen.fill(FACE);
      pen.save();
      pen.clip(LIDS);
      pen.fillStyle = DARK;
      pen.fill(LIDS);
      pen.fillStyle = LIGHT;
      pen.beginPath();
      pen.ellipse(486 + x, 481 + y, 52 + 26 * open, 60 + 28 * open, 0, 0, 7);
      pen.fill();
      pen.restore();
      drawn.set(key, `image-set(url(${pen.canvas.toDataURL()}) 2x)`);
    }
    return drawn.get(key);
  }

  /** Let it look at the middle of what is in sight of this part of the page. Gives back how to stop. */
  return function look(content) {
    const stop = new AbortController(), on = (what, act) => addEventListener(what, act, { signal: stop.signal, passive: true });
    let mouse = null, now = { x: 0, y: 0, open: 0 }, shown = "", frame = 0;
    function turn() {
      frame = 0;
      // It points with the tip of its left ear. At the edges it moves aside, because a browser shows an arrow for a cursor that reaches out of the window.
      const left = Math.round(Math.max(Math.min(12, mouse.x), mouse.x + SIZE - document.documentElement.clientWidth)), top = Math.round(Math.max(Math.min(3, mouse.y), mouse.y + SIZE - innerHeight));
      const box = content.getBoundingClientRect(), middle = (Math.max(box.top, 0) + Math.min(box.bottom, innerHeight)) / 2;
      const x = box.left + box.width / 2 - mouse.x + left - SIZE / 2, y = middle - mouse.y + top - SIZE / 2, far = Math.hypot(x, y) || 1, pull = Math.min(1, far / 160);
      const over = document.elementFromPoint(mouse.x, mouse.y)?.closest("a, button:enabled, .viewer img");
      const want = { x: x / far * pull * (over ? 82 : 105), y: y / far * pull * (over ? 42 : 58), open: over ? 1 : 0 };
      let still = true;
      for (const part in want) {
        const rest = want[part] - now[part];
        if (Math.abs(rest) > (part === "open" ? .1 : 4)) { now[part] += rest * .28; still = false; } else now[part] = want[part];
      }
      const picture = draw(Math.round(now.x / UNIT * 2) * UNIT / 2, Math.round(now.y / UNIT * 2) * UNIT / 2, Math.round(now.open * 4) / 4); // in steps of half a pixel
      const next = `${picture} ${left} ${top}`;
      if (next !== shown) { document.documentElement.style.setProperty("--face", shown ? `${next}, ${shown}` : next); shown = next; } // the one before stands in while the new one loads
      if (!still) frame = requestAnimationFrame(turn);
    }
    const wake = (e) => { if (e.pointerType) mouse = e.pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : null; if (mouse) frame ||= requestAnimationFrame(turn); };
    on("pointermove", wake);
    on("pointerdown", wake);
    on("scroll", wake);
    return () => { stop.abort(); cancelAnimationFrame(frame); document.documentElement.style.removeProperty("--face"); };
  };
})();
