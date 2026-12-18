// ENCOMPASS logo as three whole arrows (no blue background):
// lg-n1 green+red needle, lg-n2 pink+blue needle, lg-arrow the orange arrow.
// In the intro two more copies of the orange arrow (lg-a2, lg-a3) fly in and land on it.
// [data-arrow] elements get the orange arrow alone (the hero title uses it).
// Day: black outlines on white. Night: white outlines on black.
// Fills every element with a data-logo attribute; main.js calls ENC_LOGO.paint() when the theme changes.
(function () {
  function arrowShape(dark) {
    const bg = dark ? "#000" : "#fff", line = dark ? "#fff" : "#111";
    return `<polygon points="121,148 422,291 316,303 327,408" fill="${line}" stroke="${bg}" stroke-width="16" stroke-linejoin="miter" stroke-miterlimit="12" paint-order="stroke"/>
<polygon points="177,184 389,286 313,293" fill="#fd8c00"/><polygon points="170,195 307,302 316,378" fill="#fd8c00"/>`;
  }
  function arrowSVG(dark) {
    return `<svg class="arrow-svg" viewBox="105 132 333 292" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${arrowShape(dark)}</svg>`;
  }
  function logoSVG(dark, intro) {
    const line = dark ? "#fff" : "#111", arrow = arrowShape(dark);
    const piece = (pts, fill) => `<polygon points="${pts}" fill="${fill}" stroke="${line}" stroke-width="15" stroke-linejoin="miter" stroke-miterlimit="12" paint-order="stroke"/>`;
    return `<svg class="logo-svg" viewBox="66 66 380 380" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
<g class="lg lg-n1">${piece("255,118 236,206 282,226", "#1ad175")}${piece("222,284 195,381 250,318", "#eb191c")}</g>
<g class="lg lg-n2">${piece("364,168 284,206 286,222 318,236", "#f13ea6")}${piece("204,262 188,248 119,287 200,292", "#11b4f7")}</g>
<g class="lg lg-arrow">${arrow}</g>${intro ? `<g class="lg lg-a2">${arrow}</g><g class="lg lg-a3">${arrow}</g>` : ""}</svg>`;
  }
  function paint() {
    const dark = document.documentElement.dataset.theme === "dark";
    document.querySelectorAll("[data-logo]").forEach(el => { el.innerHTML = logoSVG(dark, !!el.closest(".intro")); });
    document.querySelectorAll("[data-arrow]").forEach(el => { el.innerHTML = arrowSVG(dark); });
  }
  window.ENC_LOGO = { svg: logoSVG, arrow: arrowSVG, paint };
  paint();
})();
