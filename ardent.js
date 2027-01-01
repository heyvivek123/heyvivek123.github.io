"use strict";
/* What only Ardent Club has: its slide, its page and what moves on it. The pictures are in g/. */
const Ardent = (() => {
  const SOFT = "cubic-bezier(.3, 0, .1, 1)", calm = matchMedia("(prefers-reduced-motion: reduce)");
  const SIZE = { cover: [2400, 1698], signs: [2400, 1698], poster: [1536, 2122], clubhouse: [1461, 2122], cart: [2000, 1849], course: [1497, 2122], loafers: [1499, 2070], driver: [1499, 2122], "ball-moss": [1087, 1446], magazine: [1500, 1809], shirt: [1499, 2122], polo: [1498, 2122], cap: [1373, 1146], vest: [1400, 1796], letter: [1300, 1842], "tag-ivory": [900, 2695], "tag-moss": [900, 2695] };
  const pic = (n, about) => `<img src="g/${n}.webp" width="${SIZE[n][0]}" height="${SIZE[n][1]}" loading="lazy" decoding="async" draggable="false" alt="${about}">`;
  const drawn = (n, about) => `<img src="g/${n}.svg" loading="lazy" draggable="false" alt="${about}">`;
  const TAGS = '<img src="g/tag-ivory.webp" width="900" height="2695" draggable="false" alt=""><img src="g/tag-moss.webp" width="900" height="2695" draggable="false" alt="">';
  /** The two tags of the slide and of the card in the menu. */
  const main = `<div class="main ar-hang">${TAGS}</div>`;
  /** The pictures of the club: name, which height of it is seen, and what it shows. See carousel.js */
  const CLUB = [["clubhouse", 82, "The clubhouse", "The clubhouse, with a golf bag in green and ivory"], ["signs", 50, "The signs", "A signpost: The Restaurant, The Golf Grounds, Club Ardent, Exit"], ["ball-moss", 42, "The ball", "A golf ball with Ardent on it"], ["cart", 62, "The golf cart", "A dark green golf cart with Ardent on its seat"], ["poster", 58, "The poster", "A poster on a green wall"], ["driver", 72, "The driver", "A driver in front of a ball with the name on it"], ["course", 36, "On the course", "Two golfers, seen from a golf cart"], ["loafers", 32, "On the green", "Loafers, a club and a ball on the green"]];
  const club = (large) => `<div class="ar-club keen-slider" data-parallax-carousel data-drag-speed="0.502" role="group" aria-roledescription="carousel" aria-label="The club" tabindex="0">${CLUB.map(([n, y, name, about], i) => `<figure class="ar-card" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${CLUB.length}">${large(`<span class="media" style="--y: ${y}%">${pic(n, about)}</span>`)}<figcaption>${name}</figcaption></figure>`).join("")}</div>`;
  const page = (part, large, told) => [
    `<figure>${large(pic("cover", "The Ardent Club logo over a golf course in the evening"))}</figure>`,
    told("The idea", { Inspiration: "The culture of private clubs, vintage golf and modern tailoring: refined athleticism, and elegance that does not shout.", Choice: "Elegant type, muted natural tones, cinematic pictures and very little branding.", Result: "An identity that feels timeless and selective, from a hang tag to the signs on the course." }),
    part("Logo", "Four directions first, then the script that stayed. The two letters in an oval are its short form."),
    `<div class="ar-brand"><ul class="ar-logos"><li><img src="l/ardent.svg" loading="lazy" draggable="false" alt="Ardent Club, in script"></li><li>${drawn("mark", "The letters A and C in an oval")}</li></ul>
    <ol class="ar-tried">${["Ardent, in a serif", "Ardent, in capitals", "The Ardent Club, with The in script", "The Ardent Club, with Club in script"].map((about, i) => `<li>${drawn(`idea-${i + 1}`, about)}</li>`).join("")}</ol></div>`,
    part("Colour and type", "Three quiet colours. A narrow serif for what is said aloud, and a plain sans for the rest."),
    `<div class="ar-brand"><ul class="ar-inks">${[["Moss green", "#3B4620", "#EEEDC9"], ["Ivory", "#EEEDC9", "#1d240e"], ["Noir", "#000000", "#EEEDC9"]].map(([name, hex, on]) => `<li style="--ink: ${hex}; --on: ${on}"><b>${name}</b><span>${hex}</span></li>`).join("")}</ul>
    <ul class="ar-types"><li>${drawn("aa-1", "Aa")}<b>Instrument Serif</b><span>Regular</span></li><li>${drawn("aa-2", "Aa")}<b>Neue Montreal</b><span>Regular</span></li></ul></div>`,
    part("Apparel", "The name stays small: on a chest, a back, a label, a cap."),
    `<div class="ar-wear">${large(pic("polo", "A dark green knitted polo with an ivory collar and the Ardent label"))}${large(pic("shirt", "The back of a white shirt with Ardent Club under the collar"))}${large(pic("cap", "A light cap with Ardent Club on a dark green oval"))}<div>${large(pic("vest", "A knitted vest in ivory with Ardent on the chest"))}</div></div>`,
    part("Tags", 'Two hang tags on a cord.<span class="grab"> Give them a push.</span>'),
    `<div class="ar-tags">${pic("tag-ivory", "The hang tag in ivory")}${pic("tag-moss", "The hang tag in moss green")}</div>`,
    part("Print", "An invitation to the club, and the cover of the magazine."),
    `<div class="ar-print"><div class="ar-post"><div class="ar-letter"><svg viewBox="0 0 1719 1334" aria-hidden="true"><path fill="#e3e2ae" d="M0 639.6C9.7 585.4 35.2 473 59.2 456.700C89.300 436.300 780.400 1.900 828.300 0C876.300-1.900 1671.700 432.600 1697.100 456.700C1717.400 476 1720 586.700 1718.700 639.600V1334H0Z"/></svg><div>${large(pic("letter", "A letter from Ardent Club that invites its reader to the club"))}</div><svg viewBox="0 0 1717 1223" aria-hidden="true"><path fill="#f7f6df" stroke="#cfcea6" stroke-width="4" d="M.5.5H191L845 464 1535 .5H1716.500V1222.500H.5Z"/></svg><img src="g/mark.svg" loading="lazy" draggable="false" alt=""></div></div><div>${large(pic("magazine", "The magazine: a golf course by a lake, with Ardent in script across it"))}</div></div>`,
    part("The club", 'The same calm voice on the course, in the clubhouse and on the way there.<span class="grab"> Drag to look around.</span>'),
    club(large),
  ];

  /** On its slide the tags are let down on their cords, and swing until they hang still. Going away they are pulled up again. The parts answer as one animation. */
  function lower(s) {
    const parts = [...s.querySelectorAll(".ar-hang img")].map((img, i) => img.animate(Array.from({ length: 61 }, (_, k) => {
      const t = k / 60, down = 1 - (1 - Math.min(1, t * 1.9)) ** 3, still = Math.sin(Math.PI * Math.min(1, t * 3) / 2);
      return { transform: `translateY(${((down - 1) * 104).toFixed(3)}%) rotate(${((i ? -4.2 : 3.4) * Math.cos(t * 13) * still * (1 - t) ** 2).toFixed(3)}deg)` };
    }), { duration: 3000, delay: 200 + i * 180, fill: "both" }));
    const each = (what) => (...given) => { for (const part of parts) part[what](...given); };
    each("pause")();
    return { play: each("play"), finish: each("finish"), reverse() { for (const part of parts) { part.playbackRate = -2.4; part.play(); } }, set playbackRate(rate) { for (const part of parts) part.playbackRate = rate; }, set currentTime(time) { for (const part of parts) part.currentTime = time; } };
  }

  /** Its page. Gives back how to stop. */
  function live(piece) {
    const still = calm.matches, end = new AbortController(), { signal } = end;
    const once = (node, share, then) => { const watch = new IntersectionObserver((seen) => { if (seen.at(-1).isIntersecting) { watch.disconnect(); then(node); } }, { threshold: share }); watch.observe(node); signal.addEventListener("abort", () => watch.disconnect()); };
    const wait = (what, share) => { if (!still) for (const node of piece.querySelectorAll(what)) { node.classList.add("waiting"); once(node, share, () => node.classList.remove("waiting")); } };
    wait(".ar-logos", .5); wait(".ar-inks", .4); wait(".ar-post", .55);
    // The tags are pendulums: let go at first, and pushed by the pointer that passes.
    const place = piece.querySelector(".ar-tags"), tags = [...place.children].map((node, i) => ({ node, turn: still ? 0 : i ? -7 : 8, speed: 0, slow: 4.6 - i * .5 }));
    let frame = 0, then = 0, was = null;
    const show = (t) => { t.node.style.rotate = `${t.turn.toFixed(3)}deg`; };
    function swing(now) {
      const d = Math.min(.034, (now - then) / 1000 || .016); then = now;
      let moves = false;
      for (const t of tags) { for (let k = 0; k < 2; k++) { t.speed += (-t.slow * t.slow * t.turn - .85 * t.speed) * d / 2; t.turn += t.speed * d / 2; } if (Math.abs(t.turn) < .02 && Math.abs(t.speed) < .1) t.turn = t.speed = 0; else moves = true; show(t); }
      frame = moves ? requestAnimationFrame(swing) : 0;
    }
    const go = () => { if (!frame) { then = 0; frame = requestAnimationFrame(swing); } };
    tags.forEach(show);
    if (!still) {
      once(place, .35, go);
      const push = (t, by) => { t.speed = Math.max(-60, Math.min(60, t.speed + by)); go(); };
      place.addEventListener("pointermove", (e) => {
        if (was && e.pointerType === "mouse") { const t = tags.find(({ node }) => node === e.target); if (t) push(t, -(e.clientX - was) * .35); }
        was = e.clientX;
      }, { signal, passive: true });
      place.addEventListener("pointerleave", () => { was = null; }, { signal });
      place.addEventListener("click", (e) => { const t = tags.find(({ node }) => node === e.target); if (t) { const r = t.node.getBoundingClientRect(); push(t, e.clientX < r.left + r.width / 2 ? -34 : 34); } }, { signal });
    }
    const club = piece.querySelector(".ar-club"); if (!still) parallaxCarousel(club);
    return () => { end.abort(); cancelAnimationFrame(frame); club.parallaxCarouselCleanup?.(); };
  }
  return { main, page, lower, live };
})();
