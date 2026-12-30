"use strict";
/* The band that is pressed grows into its page, and the page folds back into its band. */
(() => {
  const put = (node, name) => { if (node) node.style.viewTransitionName = name; };
  const key = (img) => `t-${img.src.match(/([\w-]+)\.webp/)?.[1]}`;
  const name = (band, on) => { put(band, on ? "band" : ""); put(band.querySelector(".logo"), on ? "logo" : ""); const wide = +getComputedStyle(band).getPropertyValue("--o") > .6; for (const img of band.querySelectorAll(".art img")) put(img, on && wide ? key(img) : ""); };
  const find = (url) => url && [...document.querySelectorAll(".band")].find((b) => b.pathname === new URL(url).pathname);
  let top = null; const look = () => { top = document.querySelector(".top"); }, clear = () => { put(top, "none"); put(top.querySelector(".mark"), "none"); for (const img of top.querySelectorAll(".tart img")) put(img, "none"); };
  addEventListener("pageswap", (e) => {
    look();
    sessionStorage.removeItem("far"); if (!e.viewTransition) return;
    const band = find(e.activation?.entry?.url), r = band?.getBoundingClientRect(), seen = r && r.bottom > 0 && r.top < innerHeight;
    if (top) { if (seen || scrollY > innerHeight * .6) clear(); if (!seen && scrollY > innerHeight * .6) sessionStorage.setItem("far", "1"); }
    if (top && !seen && e.activation?.navigationType === "push") for (const img of top.querySelectorAll(".tart img")) put(img, "none");
    if (seen) name(band, true);
  });
  addEventListener("pagereveal", (e) => {
    look();
    const far = sessionStorage.getItem("far"); sessionStorage.removeItem("far");
    if (!e.viewTransition) return; if (top) { if (far) clear(); return; }
    const band = !far && find(window.navigation?.activation?.from?.url); if (!band) return;
    document.documentElement.style.setProperty("--turn", getComputedStyle(band).backgroundColor); name(band, true); e.viewTransition.finished.then(() => name(band, false));
  });
})();
