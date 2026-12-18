// Hero ribbon: the white band over the photo carries the name and the motto,
// which run slowly along it. The band is drawn once the intro has finished.
// Text follows the language; with reduced motion it stays still.
(function () {
  const root = document.documentElement;
  const svgs = [...document.querySelectorAll(".ribbon")];
  if (!svgs.length) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const words = () => {
    const en = root.lang === "en", E = window.EN || {};
    return [
      "ENCOMPASS MONGOLIA",
      (en ? E["intro.motto"] : "Боловсролд тэгш боломжийг бүтээе") || "",
      (en ? E["tagline"] : "Залуучуудын Зөвлөл") || ""
    ].filter(Boolean).map(w => w.toUpperCase());
  };
  const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const unitHTML = () => words().map(w => `${esc(w)}<tspan class="dot"> ✦ </tspan>`).join("");

  const state = svgs.map(svg => ({ svg, a: svg.querySelector('[data-part="a"]'), b: svg.querySelector('[data-part="b"]'),
    lenA: svg.querySelector(".band-a").getTotalLength(), lenB: svg.querySelector(".band-b").getTotalLength(), unit: 0 }));
  // The text on part a runs one curve past the joint, so the letter that sits on the joint is never lost

  function fill() {
    const html = unitHTML();
    state.forEach(s => {
      if (s.svg.getBoundingClientRect().width === 0) return; // hidden at this width: filled on resize
      s.a.innerHTML = html;
      const one = s.a.parentNode.getComputedTextLength();
      if (!one) return;
      s.unit = one;
      const reps = Math.ceil((s.lenA + s.lenB) / one) + 2;
      s.a.innerHTML = s.b.innerHTML = html.repeat(reps);
      place(s, offset);
    });
  }
  let offset = 0;
  function place(s, o) {
    const u = s.unit || 1, x = -(((o % u) + u) % u);
    s.a.setAttribute("startOffset", x);
    s.b.setAttribute("startOffset", x - s.lenA);
  }

  // Run only while the hero is on screen and the tab is visible
  let on = false, last = 0, raf = 0;
  const SPEED = 38; // user units per second
  function tick(t) {
    if (last) offset += (t - last) / 1000 * SPEED;
    last = t;
    state.forEach(s => { if (s.svg.getBoundingClientRect().width) place(s, offset); });
    raf = requestAnimationFrame(tick);
  }
  function run() {
    const want = on && !still.matches && !document.hidden;
    if (want && !raf) { last = 0; raf = requestAnimationFrame(tick); }
    if (!want && raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  const hero = svgs[0].closest(".hero");
  if ("IntersectionObserver" in window && hero) new IntersectionObserver(e => { on = e[0].isIntersecting; run(); }).observe(hero);
  else on = true;
  document.addEventListener("visibilitychange", run);
  still.addEventListener && still.addEventListener("change", run);

  // Draw the band when the intro is gone
  function start() { svgs.forEach(s => s.classList.add("go")); setTimeout(run, 1400); }
  if (root.classList.contains("intro-on")) {
    const mo = new MutationObserver(() => { if (!root.classList.contains("intro-on")) { mo.disconnect(); start(); } });
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
  } else start();

  new MutationObserver(fill).observe(root, { attributes: true, attributeFilter: ["lang"] });
  window.addEventListener("resize", () => { clearTimeout(fill.t); fill.t = setTimeout(fill, 200); });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fill);
  fill();
})();
