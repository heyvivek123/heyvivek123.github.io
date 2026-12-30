"use strict";
/* One idea carries the page: a stack of five colours. Scrolling opens them one after another. */
(() => {
  const stack = document.querySelector(".stack"), hello = document.querySelector(".hello"), bands = [...document.querySelectorAll(".band")];
  const N = bands.length, soft = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), lift = bands.map(() => 0), want = bands.map(() => 0);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let at = 0, aim = 0, H = 0, room = 1, going = 0;
  let intro = 0;
  const TOP = .075, SHUT = .07, REST = .09;               // shares of the window: the bar, a closed band, a closed band at the start
  /** Each colour rests open for a while: the way between two is the middle of the scroll between them. */
  const hold = (t) => { const k = Math.floor(t), f = t - k; return k + soft((f - .3) / .7); };
  function draw() {
    const rest = REST + (.185 - REST) * soft(intro), t = hold(at), open = bands.map((_, i) => Math.max(0, 1 - Math.abs(t - i - 1))), start = Math.max(0, 1 - t);
    const shut = SHUT + (rest - SHUT) * start, first = 1 - N * rest, big = 1 - TOP - (N - 1) * SHUT, extra = lift.reduce((a, b) => a + b, 0) * .035;
    const sizes = open.map((o, i) => shut + (big - shut) * o + lift[i] * .035);
    const head = Math.max(TOP, first * start + TOP * (1 - start) - extra * start), over = sizes.reduce((a, b) => a + b, head) - 1, most = open.indexOf(Math.max(...open));
    if (start <= 0) sizes[most] -= over;                   // the stack always fills the window
    else { const o = sizes.reduce((a, b) => a + b, head) - 1; sizes[N - 1] -= o; }
    hello.style.setProperty("--h", (head * H).toFixed(2)); hello.style.setProperty("--gone", (1 - start).toFixed(4)); hello.style.setProperty("--in", intro.toFixed(3));
    bands.forEach((b, i) => { b.style.setProperty("--h", (sizes[i] * H).toFixed(2)); b.style.setProperty("--o", open[i].toFixed(4)); });
  }
  const read = () => { aim = Math.max(0, Math.min(N, (scrollY - stack.offsetTop) / room)); wake(); };
  function size() { H = document.querySelector(".stage").clientHeight; room = (stack.offsetHeight - H) / (N + .3); read(); at = aim; draw(); }
  function step() {
    at += (aim - at) * (calm.matches ? 1 : .16); let moves = Math.abs(aim - at) > .0004;
    lift.forEach((v, i) => { lift[i] += (want[i] - v) * .16; if (Math.abs(want[i] - lift[i]) > .002) moves = true; else lift[i] = want[i]; });
    if (!moves) at = aim; draw(); going = moves ? requestAnimationFrame(step) : 0;
  }
  const wake = () => { if (!going) going = requestAnimationFrame(step); };
  bands.forEach((b, i) => {
    b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { want[i] = 1; wake(); } });
    b.addEventListener("pointerleave", () => { want[i] = 0; wake(); });
    b.addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || +b.style.getPropertyValue("--o") > .6) return; e.preventDefault(); scrollTo({ top: stack.offsetTop + (i + 1) * room + 1, behavior: "smooth" }); });
    b.addEventListener("focus", () => { if (b.matches(":focus-visible")) scrollTo({ top: stack.offsetTop + (i + 1) * room + 1 }); });
  });
  addEventListener("scroll", read, { passive: true }); addEventListener("resize", size); size();
  /* On arrival the five share the window. Then they step back for the sentence. */
  if (!at && !calm.matches && !window.navigation?.activation?.from?.url?.startsWith(location.origin)) {
    intro = 1; draw(); let from = 0;
    const settle = (now) => { from ||= now + 650; intro = Math.max(0, Math.min(1, 1 - (now - from) / 1100)); draw(); if (intro) requestAnimationFrame(settle); };
    requestAnimationFrame(settle);
  }
  stack.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && !calm.matches) stack.style.setProperty("--mx", (e.clientX / innerWidth * 2 - 1).toFixed(3)); }, { passive: true });
})();
