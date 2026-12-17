// Дэлгэц дээгүүр алхаж, товч, мэдээ рүү заадаг үнэг.
// data-fox="survey|seminars|paper|news|join" гэсэн элементүүд рүү очно.
// Хэрэглэгч "×" дарж нууж болно (localStorage: enc-fox = off).
(function () {
  const root = document.documentElement;
  const host = document.getElementById("roamer");
  if (!host) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lang = () => (root.lang === "en" ? "en" : "mn");
  const store = (k, v) => { try { if (v !== undefined) localStorage.setItem(k, v); return localStorage.getItem(k); } catch (e) { return null; } };

  const LINES = {
    survey:   { mn: ["Судалгаагаа бөглөөрэй — хариулт чинь бодлогод хүрнэ!", "20 минут л болно, бөглөөд үз!"], en: ["Take the survey — your answers reach policymakers!", "It only takes 20 minutes!"] },
    seminars: { mn: ["Гурван цагт гурван семинар. Хараад үз!"], en: ["Three seminars in three hours — take a look!"] },
    paper:    { mn: ["Манай судалгааны өгүүлэл энд байна 📄"], en: ["Our research paper lives here 📄"] },
    news:     { mn: ["Энэ мэдээг уншаарай!", "Шинэ пост! 👀", "Энэ их сонирхолтой!"], en: ["Read this one!", "New post! 👀", "This one's really interesting!"] },
    join:     { mn: ["Бидэнтэй нэгдээч!"], en: ["Come join us!"] },
    opp:      { mn: ["Энэ боломжийг хараарай!", "Хугацаа нь хэзээ дуусах вэ? 👀"], en: ["Check out this opportunity!", "When's the deadline? 👀"] },
    wish:     { mn: ["Өнөөдрийн уншлага чинь бэлэн боллоо ✨", "Цуваагаа бүү тасал! 🔥"], en: ["Your reading for today is ready ✨", "Don't break your streak! 🔥"] },
    btn:      { mn: ["Энийг дараад үз!"], en: ["Try clicking this!"] }
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const say = key => pick((LINES[key] || LINES.btn)[lang()]);

  host.innerHTML = `<div class="rf" id="rf">
      <p class="rf-bubble" id="rf-bubble" role="status" hidden></p>
      <button class="rf-x" id="rf-x" type="button">×</button>
      <div class="rf-body" id="rf-body"><img src="assets/img/fox/fox.png" alt="" draggable="false"></div>
    </div>`;
  const rf = document.getElementById("rf"), body = document.getElementById("rf-body"), bubble = document.getElementById("rf-bubble");
  const toggle = document.getElementById("fox-toggle");

  const size = () => (innerWidth < 640 ? 62 : 84);
  let W = size(), H = W * 300 / 280;
  let x = 18, y = innerHeight - H - 14, face = 1, run = 0, sleeping = false;

  function place() {
    rf.style.setProperty("--fw", W + "px");
    rf.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    body.style.transform = `scaleX(${face})`;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wait = ms => new Promise(r => setTimeout(r, ms));

  function talk(text, ms = 3400) {
    bubble.textContent = text; bubble.hidden = false;
    // Хөөсийг дэлгэцээс гаргахгүй
    const bw = Math.min(240, innerWidth - 24);
    bubble.style.maxWidth = bw + "px";
    const left = clamp(x + W / 2 - bw / 2, 8, innerWidth - bw - 8) - x;
    bubble.style.left = left + "px";
    bubble.classList.toggle("below", y < 90);
    clearTimeout(talk.t); talk.t = setTimeout(() => (bubble.hidden = true), ms);
  }

  // Алхах: requestAnimationFrame-ээр тогтмол хурдтай
  function walkTo(tx, ty, my) {
    tx = clamp(tx, 6, innerWidth - W - 6); ty = clamp(ty, 6, innerHeight - H - 6);
    face = tx >= x ? 1 : -1; pointAt(null);
    rf.classList.add("walk"); place();
    const speed = innerWidth < 640 ? 70 : 95;
    return new Promise(res => {
      let last = performance.now();
      function step(now) {
        if (my !== run) return res(false);
        const dt = Math.min(48, now - last) / 1000; last = now;
        const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy);
        if (d < 2) { x = tx; y = ty; rf.classList.remove("walk"); place(); return res(true); }
        const s = Math.min(d, speed * dt);
        x += dx / d * s; y += dy / d * s; place();
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // Тухайн зүйл рүү бөхийж, эрхий хуруугаа гозойлгоно (дээш/доош бол бага зэрэг хазайна)
  function pointAt(pt) {
    if (!pt) { rf.style.removeProperty("--lean"); rf.classList.remove("point"); return; }
    const cy = y + H * 0.45;
    const lean = Math.max(-14, Math.min(14, (pt.y - cy) / 12)) + 8;
    rf.style.setProperty("--lean", lean.toFixed(0) + "deg");
    rf.classList.add("point");
  }

  function visible(el) {
    if (!el.offsetParent && el.getClientRects().length === 0) return null;
    const r = el.getBoundingClientRect();
    if (r.width < 20 || r.height < 16) return null;
    if (r.top < 70 || r.bottom > innerHeight - 10 || r.left < 0 || r.right > innerWidth) return null;
    return r;
  }
  function targets() {
    const list = [];
    document.querySelectorAll("[data-fox], #grid .card, .btn").forEach(el => {
      if (el.closest("#roamer, [hidden], header")) return;
      const r = visible(el); if (r) list.push({ el, r, key: el.dataset.fox || (el.classList.contains("card") ? "opp" : "btn") });
    });
    return list;
  }

  async function visit(my) {
    const list = targets(); if (!list.length) return wander(my);
    const t = pick(list), r = t.r;
    // Элементийн хажууд зогсоно; багтахгүй бол доор нь
    let tx, ty = r.top + r.height / 2 - H * 0.55;
    if (r.left > W + 16) tx = r.left - W - 4;
    else if (innerWidth - r.right > W + 16) tx = r.right + 4;
    else { tx = r.left + r.width * 0.2; ty = r.bottom - H * 0.35; }
    if (!(await walkTo(tx, ty, my))) return;
    const now = t.el.getBoundingClientRect();
    if (now.bottom < 60 || now.top > innerHeight || Math.hypot(now.left + now.width / 2 - (x + W / 2), now.top + now.height / 2 - (y + H / 2)) > 420) return; // хэрэглэгч гүйлгээд холдсон
    const target = { x: now.left + now.width / 2, y: now.top + now.height / 2 };
    face = target.x >= x + W / 2 ? 1 : -1; place();
    pointAt(target); talk(say(t.key));
    t.el.classList.add("fox-glow");
    await wait(3600);
    t.el.classList.remove("fox-glow"); pointAt(null);
  }
  async function wander(my) {
    // Ихэнхдээ дэлгэцийн доод хэсгээр, текстэн дээгүүр бага явна
    await walkTo(Math.random() * (innerWidth - W), innerHeight - H - 8 - Math.random() * innerHeight * 0.18, my);
  }
  async function idle() {
    if (Math.random() < 0.25) { sleeping = true; rf.classList.add("sleep"); await wait(5000); rf.classList.remove("sleep"); sleeping = false; }
    else await wait(1800 + Math.random() * 2600);
  }

  async function loop() {
    const my = ++run;
    while (my === run) {
      if (document.hidden || rf.hidden) { await wait(1000); continue; }
      const r = Math.random();
      if (r < 0.55) await visit(my); else if (r < 0.8) await wander(my); else await idle();
      if (my !== run) return;
      await wait(900 + Math.random() * 1400);
    }
  }

  // Дарахад үсэрч, мэндэлнэ
  body.addEventListener("click", () => {
    rf.classList.remove("hop"); void rf.offsetWidth; rf.classList.add("hop");
    if (sleeping) { rf.classList.remove("sleep"); sleeping = false; }
    talk(pick(window.ENC ? window.ENC.ui("foxHi") : ["🦊"]), 2600);
  });

  function setShown(on) {
    rf.hidden = !on; store("enc-fox", on ? "on" : "off");
    if (toggle) toggle.textContent = window.ENC ? window.ENC.ui(on ? "foxHide" : "foxShow") : "🦊";
    document.getElementById("rf-x").setAttribute("aria-label", window.ENC ? window.ENC.ui("foxHide") : "Hide");
    if (on && !reduce) loop(); else run++;
  }
  document.getElementById("rf-x").addEventListener("click", () => setShown(false));
  if (toggle) toggle.addEventListener("click", () => setShown(rf.hidden));
  // Хэл солиход товчны бичвэрийг шинэчилнэ
  new MutationObserver(() => setShown(!rf.hidden)).observe(root, { attributes: true, attributeFilter: ["lang"] });

  addEventListener("resize", () => {
    W = size(); H = W * 300 / 280;
    x = clamp(x, 6, innerWidth - W - 6); y = clamp(y, 6, innerHeight - H - 6); place();
  });

  if (reduce) { x = innerWidth - W - 16; }
  place();
  setShown(store("enc-fox") !== "off");
})();
