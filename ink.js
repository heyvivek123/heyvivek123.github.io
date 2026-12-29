"use strict";
/* What only the Inkmation page has: the brand taken apart, so that each piece of it can be looked at and played with. All of it is
   cut out of the slides of the project. */
const Inkmation = (() => {
  const SIZE = {"s00":[281,425],"s01":[309,309],"s02":[393,284],"s03":[105,140],"s04":[305,306],"s05":[209,304],"s06":[226,271],"s07":[321,325],"s08":[353,233],"s09":[396,336],"s10":[351,318],"s11":[475,428],"s12":[349,332],"s13":[224,185],"s14":[340,502],"s15":[513,435],"s16":[456,322],"s17":[337,316],"zizi":[491,536],"chrome":[590,646],"logo-a":[629,214],"logo-b":[301,470],"logo-c":[629,215],"type":[2005,331],"p0":[676,954],"p1":[676,954],"p3":[405,505],"p4":[405,505],"p5":[405,505],"p6":[405,505],"p7":[405,505],"p8":[405,505],"p9":[405,505],"p10":[405,505],"ea":[684,410],"eb":[670,410],"ec":[477,553],"ed":[417,562],"ee":[422,562],"ef":[417,562],"eg":[453,554]}; // of each picture in k/
  const LETTERS = [[0.15,0.91,4.69,21.45],[7.43,0.91,4.99,21.45],[14.96,0.91,5.09,21.45],[22.64,0.91,4.54,21.45],[29.83,0.91,4.94,21.45],[37.31,0.91,4.54,21.45],[44.14,0.91,5.39,21.45],[52.02,0.91,5.19,21.45],[59.8,0.91,1.8,21.45],[64.34,0.91,4.29,21.45],[71.27,0.91,4.89,21.45],[78.7,0.91,4.59,21.45],[85.94,0.91,6.18,21.45],[94.66,0.91,5.19,21.45],[0.15,38.37,6.18,22.05],[8.83,38.37,4.74,22.05],[16.16,38.37,6.73,22.05],[25.59,38.37,4.89,22.05],[33.07,38.37,4.54,22.05],[40.15,38.37,5.54,22.05],[48.03,38.37,5.74,22.05],[56.41,38.37,4.79,22.05],[63.79,38.37,7.38,22.05],[73.62,38.37,6.13,22.05],[82.29,38.37,5.04,22.05],[89.88,38.37,5.39,22.05],[0.25,75.53,0.95,23.26],[1.55,75.53,2.09,23.26],[3.89,75.53,3.84,23.26],[7.98,75.53,1.8,23.26],[10.02,75.53,1.95,23.26],[12.27,75.53,3.74,23.26],[16.31,75.53,1.8,23.26],[18.4,75.53,2.34,23.26],[21.0,75.53,1.9,23.26],[23.59,75.53,0.7,23.26],[24.74,75.53,2.89,23.26],[27.93,75.53,2.89,23.26],[31.27,75.53,0.7,23.26],[32.57,75.53,0.7,23.26]]; // where each pair of letters stands in type.webp, in hundredths of it
  const INKS = [["Sky orange", "#F99300", "Primary"], ["Rusty brown", "#A33614", "Primary"], ["Citric citron", "#FEFFC3", "Secondary"], ["Sporty brown", "#462C25", "Secondary"], ["Matte blue-green", "#53B3A3", "Accent"], ["White", "#FFFFFF", "Secondary"]];
  // Row by row, each with how far it leans
  const STICKERS = [[["s02", -4, "A cat with one eye, half of it in a window"], ["s05", 3, "I’m locking in"], ["s01", 2, "I am not mad, just overstimulated"], ["s03", -6, "The Tetrix logo"], ["s04", 5, "Creative club member"], ["s06", -3, "Hyperfocus on, off"], ["s00", 3, "Born to art, forced to work"]],
    [["s08", 3, "Hello, my name is"], ["s11", -2, "Zizi at a desk with a computer"], ["s07", 4, "Emotional support headphones"], ["s10", -4, "Suddenly, my motivation has completely vanished"], ["s13", 6, "You can do this!"], ["s12", -2, "Zizi in a drawing program"]],
    [["s16", -3, "I love doing nothing"], ["s17", 4, "I’m a drawer"], ["s15", -2, "Multitasking"], ["s14", 3, "Chrome with a drawing tablet"], ["s09", -4, "Chrome with headphones"]]];
  const POSTERS = [["p0", "Chrome falling through a ring of tickets"], ["p3", "Early bird tickets are now live"], ["p4", "Illustrathon, a challenge in two rounds"], ["p5", "Call for sponsors"], ["p7", "Chrome with a sheet of light"], ["p1", "Chrome and Zizi in front of an explosion"], ["p6", "The main poster for social media"], ["p8", "Call for exhibitors"], ["p9", "See you at Inkmation"], ["p10", "Animation screening"]];
  const PHOTOS = [[["a", "Three people hold up their drawings"], ["b", "The team on the stage, behind the logo"], ["c", "Stamps and ink pads on a table"]], [["d", "Drawing at a table"], ["e", "The figurine of Zizi"], ["f", "A group in the photo frame with Zizi"], ["g", "A board in the shape of a cat, full of drawings and notes"]]];
  const pic = (n, about, more = "") => `<img src="k/${n}.webp" width="${SIZE[n][0]}" height="${SIZE[n][1]}" loading="lazy" decoding="async" alt="${about}"${more}>`;
  const who = (n, name, about) => `<li><div class="plinth">${pic(n, name)}</div><h3>${name}</h3><p>${about}</p></li>`;
  return (part, large) => [
    part("Identity", "The logo in a wide and a tall form, six colours, and the typeface Armfight."),
    `<div class="inkbrand"><ul class="marks"><li>${pic("logo-a", "The logo in one line")}</li><li>${pic("logo-b", "The logo in three lines")}</li><li>${pic("logo-c", "The logo in rusty brown")}</li></ul>
    <ul class="inks">${INKS.map(([name, hex, use]) => `<li style="--ink: ${hex}"${/^#[FE5]/.test(hex) ? "" : ' class="deep"'}><small>${use}</small><b>${name}</b><span>${hex}</span></li>`).join("")}</ul>
    <div class="armfight"><p>Armfight</p><div role="img" aria-label="The letters and figures of the typeface Armfight" style="aspect-ratio: ${SIZE.type.join(" / ")}">${LETTERS.map(([x, y, w, h]) => `<i style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--w:${(1e4 / w).toFixed(1)}%;--h:${(1e4 / h).toFixed(1)}%;--l:${(x / (100 - w) * 100).toFixed(2)}%;--t:${(y / (100 - h) * 100).toFixed(2)}%"></i>`).join("")}</div></div></div>`,
    part("Characters", "Zizi and Chrome, on the posters, on the stickers and as a figurine."),
    `<ul class="cast">${who("zizi", "Zizi", "Tetrix’s curious little troublemaker, born from ideas, experiments, and beautifully messy design journeys.")}${who("chrome", "Chrome", "Inkmation’s creative catalyst, where stories, illustrations, and worlds beyond reality come to life.")}</ul>`,
    part("Posters", "Two main posters, and eight for calls and announcements."),
    `<div class="posters">${POSTERS.map(([n, about]) => large(pic(n, about))).join("")}</div>`,
    part("Stickers", 'Eighteen, with Zizi, Chrome and the Tetrix logo.<span class="grab"> Pick one up and move it.</span>'),
    `<div class="stickers">${STICKERS.map((row) => `<div>${row.map(([n, lean, about]) => pic(n, about, ` draggable="false" style="--wide: ${SIZE[n][0]}; --lean: ${lean}deg"`)).join("")}</div>`).join("")}</div>`,
    part("The event", "24 and 25 January 2026, at Collative in Saket."),
    `<div class="event">${large('<img src="k/banner.webp" width="2400" height="1060" loading="lazy" decoding="async" alt="The banner of the event">')}${PHOTOS.map((row) => `<div>${row.map(([n, about]) => large(pic("e" + n, about)).replace("<button", `<button style="--as: ${(SIZE["e" + n][0] / SIZE["e" + n][1]).toFixed(3)}" data-n="${n}"`)).join("")}</div>`).join("")}</div>`,
  ];
})();

/** Its parts move once as they come into sight, and the stickers can be moved about. */
Parts.stick = (piece) => {
  const all = (what) => [...piece.querySelectorAll(what)], still = matchMedia("(prefers-reduced-motion: reduce)").matches, end = new AbortController(), { signal } = end;
  new MutationObserver((_, me) => { if (!piece.querySelector(".stickers")) { me.disconnect(); end.abort(); } }).observe(piece, { childList: true });
  const once = (node, share, then) => {
    const watch = new IntersectionObserver((seen) => { if (seen.at(-1).isIntersecting) { watch.disconnect(); then(node); } }, { threshold: share });
    watch.observe(node); signal.addEventListener("abort", () => watch.disconnect());
  };
  const SOFT = "cubic-bezier(.3, 0, .1, 1)";
  if (!still) {
    for (const row of all(".inks")) { row.classList.add("closed"); once(row, .4, () => row.classList.remove("closed")); }
    // The characters come up from behind the line they plinth on.
    for (const plinth of all(".plinth")) { plinth.classList.add("beneath"); once(plinth, .45, () => plinth.classList.remove("beneath")); }
    // The posters lie on one pile, and are dealt to their places.
    const box = piece.querySelector(".posters"), cards = [...box.children], wide = matchMedia("(min-width: 700px)").matches;
    const pile = () => cards.map((card, i) => ({ transform: `translate(${box.clientWidth / 2 - card.offsetLeft - card.offsetWidth / 2}px, ${box.clientHeight / 2 - card.offsetTop - card.offsetHeight / 2}px) rotate(${[-7, 5, -3, 8, -5, 3, -9, 6, -2, 4][i]}deg)` }));
    if (wide) {
      let held = [];
      const lay = () => { held.forEach((a) => a.cancel()); held = pile().map((from, i) => cards[i].animate([from, { transform: "none" }], { duration: 1100, delay: i * 35, easing: SOFT, fill: "backwards" })); held.forEach((a) => { a.pause(); a.currentTime = 0; }); };
      const sized = new ResizeObserver(lay); sized.observe(box); signal.addEventListener("abort", () => sized.disconnect());
      once(box, .45, () => { sized.disconnect(); if (!held.length) lay(); held.forEach((a) => a.play()); });
    }
    const stuck = (img, i) => { img.classList.remove("unstuck"); img.animate([{ opacity: 0, scale: 1.22 }, { opacity: 1, scale: 1 }], { duration: 420, delay: i * 70, easing: "cubic-bezier(.3, 0, .2, 1)", fill: "backwards" }); };
    for (const img of all(".stickers img")) img.classList.add("unstuck");
    if (wide) for (const row of all(".stickers > div")) once(row, .3, () => [...row.children].forEach(stuck)); else for (const img of all(".stickers img")) once(img, .3, () => stuck(img, 0));
  }
  // With a mouse a sticker follows the hand, leans the way it is moved, and glides on a little when let go. It stays inside.
  const box = piece.querySelector(".stickers"); let top = 1;
  box.addEventListener("pointerdown", (e) => {
    const img = e.target.closest("img");
    if (!img || e.pointerType === "touch" || e.button) return;
    e.preventDefault();
    img.setPointerCapture(e.pointerId); img.getAnimations().forEach((a) => a.effect?.getKeyframes().some((k) => "translate" in k) && a.finish());
    const was = { x: +img.dataset.x || 0, y: +img.dataset.y || 0 }, room = box.getBoundingClientRect(), own = img.getBoundingClientRect();
    const keep = (x, y) => [Math.min(Math.max(x, was.x + room.left - own.left), was.x + room.right - own.right), Math.min(Math.max(y, was.y + room.top - own.top), was.y + room.bottom - own.bottom)];
    let now = [was.x, was.y], speed = [0, 0], last = e;
    const start = { x: e.clientX, y: e.clientY + scrollY }, done = new AbortController(), on = (what, act) => img.addEventListener(what, act, { signal: done.signal });
    img.style.zIndex = ++top; img.classList.add("inhand");
    const put = ([x, y]) => { img.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; Object.assign(img.dataset, { x, y }); };
    on("pointermove", (m) => {
      const t = Math.max(8, m.timeStamp - last.timeStamp); speed = [(m.clientX - last.clientX) / t, (m.clientY - last.clientY) / t]; last = m;
      put(now = keep(was.x + m.clientX - start.x, was.y + m.clientY + scrollY - start.y));
      img.style.setProperty("--sway", `${Math.min(9, Math.max(-9, speed[0] * 7)).toFixed(1)}deg`);
    });
    const drop = (up) => {
      done.abort(); img.classList.remove("inhand"); img.style.removeProperty("--sway");
      if (still || up.timeStamp - last.timeStamp > 80 || Math.hypot(...speed) < .15) return;
      const from = img.style.translate, to = keep(now[0] + speed[0] * 130, now[1] + speed[1] * 130);
      put(to); img.animate([{ translate: from }, { translate: img.style.translate }], { duration: 550, easing: "cubic-bezier(.1, .6, .2, 1)" });
    };
    on("pointerup", drop); on("pointercancel", drop);
  }, { signal });
};
