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
    page.querySelectorAll("h1:not(.logo), .part h2").forEach(words); // a logo rises as one
    wait("h1, .part h2, .next b", "");
    wait(".facts > p, .facts > a, .facts dl > div, .ask", "rises", (node, i) => i + 1);
    wait(".part > p", "rises", () => 1);
    wait(".kit li", "rises", among);
    // Only the first picture of a project: the others are there at once, so that nobody waits for them.
    const first = page.querySelector(".tour, .shots figure img, .long img");
    if (first) wait([first], first.closest(".sheet") ? "opens" : "rolls");
    // What stands right under it on the first screen fades in with it, so that there is no hard edge beside the soft one.
    wait([...page.querySelectorAll(".long img")].filter((img) => img !== first && img.getBoundingClientRect().top + scrollY < innerHeight), "fades");
    sized.observe(page); // looks at once, and again when something above changes its height
  };
})();
