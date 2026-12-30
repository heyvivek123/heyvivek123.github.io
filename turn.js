"use strict";
/* The band that is pressed grows into its page, and the page folds back into its band.
   Growing: the top of the next page is laid over this one, moves into place, and then the real page takes over. */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), EASE = "cubic-bezier(.5,0,.1,1)", LONG = 750, pages = new Map();
  const file = (src) => src.match(/([\w-]+)\.\w+$/)?.[1], box = (n) => { const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
  const cut = (r) => `inset(${Math.max(0, r.y)}px 0 ${Math.max(0, innerHeight - r.y - r.h)}px 0)`;
  const page = (href) => { if (!pages.has(href)) pages.set(href, fetch(href).then((r) => r.text()).then((t) => new DOMParser().parseFromString(t, "text/html"))); return pages.get(href); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  /** The way from one box to another, about the middle, so a tilt stays as it is. */
  const way = (from, to) => ({ translate: `${from.x + from.w / 2 - to.x - to.w / 2}px ${from.y + from.h / 2 - to.y - to.h / 2}px`, scale: String(from.w / to.w) });
  const still = { translate: "0px 0px", scale: "1" };
  let busy = false, cover = null;
  const clear = () => { cover?.remove(); cover = null; busy = false; };

  async function lay(band) {
    const doc = await page(band.href), host = document.createElement("div"), root = host.attachShadow({ mode: "open" }), sheets = [...doc.querySelectorAll("link[rel=stylesheet]")].map((l) => l.getAttribute("href"));
    host.style.cssText = "position:fixed;inset:0;z-index:90;visibility:hidden"; host.setAttribute("aria-hidden", "true");
    const links = sheets.map((href) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; return l; });
    const body = document.createElement("div"); body.className = doc.body.className; body.style.cssText = "position:absolute;inset:0;overflow:hidden";
    body.append(doc.querySelector(".bar").cloneNode(true), doc.querySelector(".top").cloneNode(true));
    const ready = links.map((l) => new Promise((r) => { l.onload = l.onerror = r; }));
    root.append(...links, body); document.body.append(host); cover = host;
    await Promise.all([...ready, ...[...body.querySelectorAll("img")].map((i) => i.decode().catch(() => {}))]);
    return { host, body };
  }
  async function grow(band) {
    busy = true; const laid = await Promise.race([lay(band).catch(() => null), wait(1200)]);
    if (!laid) { location.href = band.href; return; }
    const { host, body } = laid, from = box(band), logo = band.querySelector(".logo"), mark = body.querySelector(".mark"), wide = +getComputedStyle(band).getPropertyValue("--o") > .6;
    const old = band.cloneNode(true), wrap = document.createElement("div"), next = band.closest(".next"), time = { duration: LONG, easing: EASE, fill: "both" };
    wrap.className = next ? "next" : ""; wrap.style.cssText = `position:absolute;left:0;right:0;top:${from.y}px;height:${from.h}px;z-index:1;--mx:${getComputedStyle(band).getPropertyValue("--mx") || 0}`;
    old.removeAttribute("href"); old.style.background = "none"; old.querySelector(".logo").style.visibility = "hidden"; wrap.append(old); body.querySelector(".top").append(wrap);
    mark.animate([way(box(logo), box(mark)), still], time);
    const mine = [...band.querySelectorAll(".art img")], copies = [...old.querySelectorAll(".art img")];
    for (const pic of body.querySelectorAll(".tart img")) {
      const k = wide ? mine.findIndex((m) => file(m.src) === file(pic.src)) : -1;
      if (k < 0) { pic.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay: 350, fill: "both" }); continue; }
      copies[k].style.visibility = "hidden"; pic.animate([way(box(mine[k]), box(pic)), still], time);
    }
    wrap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "both" });
    for (const n of body.querySelectorAll(".bar,.lead,.top dl")) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay: 400, fill: "both" });
    host.style.visibility = ""; await host.animate([{ clipPath: cut(from) }, { clipPath: "inset(0px 0 0px 0)" }], time).finished;
    location.href = band.href; setTimeout(clear, 6000);
  }
  addEventListener("click", (e) => {
    const band = e.target.closest?.("a.band"); if (!band || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm.matches) return;
    e.preventDefault(); if (!busy) grow(band);
  });
  for (const kind of ["pointerover", "touchstart", "focusin"]) addEventListener(kind, (e) => { const band = e.target.closest?.("a.band"); if (band && !calm.matches) page(band.href); }, { passive: true });

  /* The way back. A page left from its top leaves a note of where everything stood. */
  const top = document.querySelector(".top");
  addEventListener("pagehide", () => {
    if (!top || scrollY > innerHeight * .6) return;
    sessionStorage.setItem("fold", JSON.stringify({ path: location.pathname, at: Date.now(), c: getComputedStyle(top).backgroundColor, mark: box(top.querySelector(".mark")), pics: [...top.querySelectorAll(".tart img")].map((i) => ({ src: i.src, ...box(i) })) }));
  });
  function fold() {
    const note = JSON.parse(sessionStorage.getItem("fold") || "null"); sessionStorage.removeItem("fold");
    if (top || !note || calm.matches || Date.now() - note.at > 4000) return;
    const band = [...document.querySelectorAll(".stack .band")].find((b) => b.pathname === note.path); if (!band) return;
    const div = document.createElement("div"), logo = band.querySelector(".logo"), put = (src, r, cls) => { const i = new Image(); i.decoding = "sync"; i.src = src; i.className = cls; i.style.cssText = `position:absolute;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;object-fit:contain`; div.append(i); return i; };
    div.style.cssText = `position:fixed;inset:0;z-index:90;pointer-events:none;background:${note.c}`; div.setAttribute("aria-hidden", "true"); cover = div; const mine = cover;
    const pics = note.pics.map((p) => put(p.src, p, "")), mark = put(logo.src, note.mark, ""); mark.style.filter = getComputedStyle(logo).filter;
    document.body.append(div);
    requestAnimationFrame(() => requestAnimationFrame(async () => {
      const to = box(band), l = box(logo), time = { duration: LONG, easing: EASE, fill: "both" };
      if (to.y > innerHeight || to.y + to.h < 0) { await div.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "both" }).finished; mine.remove(); return; }
      for (const p of pics) p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "both" });
      mark.animate([still, way(l, note.mark)], time); await div.animate([{ clipPath: "inset(0px 0 0px 0)" }, { clipPath: cut(to) }], time).finished;
      await div.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "both" }).finished; mine.remove();
    }));
  }
  addEventListener("pageshow", (e) => { if (e.persisted) { clear(); fold(); } });
  fold();
})();
