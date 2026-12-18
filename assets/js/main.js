{
  const root = document.documentElement;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = n => n.toLocaleString("en-US");
  const store = (k, v) => { try { v === undefined ? 0 : localStorage.setItem(k, v); return localStorage.getItem(k); } catch (e) { return null; } };

  let lang = root.lang === "en" ? "en" : "mn";
  const L = x => (x && typeof x === "object" && !Array.isArray(x)) ? (x[lang] ?? x.mn ?? "") : (x ?? "");
  const ui = k => window.UI[lang][k];
  const CFG = window.CONFIG || {};
  const MASCOT = "assets/img/fox/fox.png", FOX_LAB = "assets/img/fox/fox-lab.png";

  /* ───────────── Stars ───────────── */
  // Тогтмол санамсаргүй тоо (од бүр ачаалах бүрт нэг байрлалд байна)
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const starPath = (x, y, r) => {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r;
      d += (i ? "L" : "M") + (x + rr * Math.cos(a)).toFixed(1) + " " + (y + rr * Math.sin(a)).toFixed(1);
    }
    return d + "Z";
  };
  const sparkle = (x, y, r) => `M${x} ${y - r}Q${x + r * .15} ${y - r * .15} ${x + r} ${y}Q${x + r * .15} ${y + r * .15} ${x} ${y + r}Q${x - r * .15} ${y + r * .15} ${x - r} ${y}Q${x - r * .15} ${y - r * .15} ${x} ${y - r}Z`;

  function drawSky() {
    const svg = $("sky"), w = innerWidth, h = innerHeight, dark = root.dataset.theme === "dark", r = rng(7);
    const n = Math.round(w * h / (dark ? 16000 : 22000));
    const cols = dark ? ["#f6c731", "#ffe28a", "#f6c731"] : ["#f7c948", "#f4a3c4", "#ffd979"];
    // Twinkling stars sit in their own layer without the glow filter, so animating them stays cheap.
    let out = `<g class="sky-move">`;
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, s = 3 + r() * (dark ? 8 : 10), c = cols[i % cols.length], o = (dark ? .5 : .5) + r() * .45;
      const anim = `--o:${o.toFixed(2)};--d:${(2.6 + r() * 4).toFixed(1)}s;--dl:-${(r() * 6).toFixed(1)}s`;
      out += r() < .7
        ? `<path class="tw" style="${anim}" d="${starPath(x, y, s)}" fill="${c}" stroke="${c}" stroke-width="${(s / 4).toFixed(1)}" stroke-linejoin="round"/>`
        : `<path class="tw sp" style="${anim}" d="${sparkle(x, y, s)}" fill="${c}"/>`;
    }
    out += "</g>";
    if (dark) {
      // a shooting star now and then
      out += `<defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff4c2" stop-opacity="0"/><stop offset="1" stop-color="#fff4c2"/></linearGradient>
        <filter id="glow" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
      [[.78, .06, 0], [.42, .12, 6.5]].forEach(([a, b, dl]) => { const x = a * w, y = b * h;
        out += `<g class="shoot" style="--sdl:${dl}s"><line x1="${(x - 120).toFixed(0)}" y1="${(y - 50).toFixed(0)}" x2="${x.toFixed(0)}" y2="${y.toFixed(0)}" stroke="url(#sg)" stroke-width="2" stroke-linecap="round"/></g>`; });
      out += `<g filter="url(#glow)" class="sky-move">`;
    } else out += "<g>";
    if (dark) { // tiny dust
      for (let i = 0; i < n * 1.5; i++) out += `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h).toFixed(0)}" r="${(r() * 1.2 + .4).toFixed(1)}" fill="#fff4c2" opacity="${(r() * .5 + .2).toFixed(2)}"/>`;
      // a small constellation in the top-right
      const c = [[.62, .16], [.68, .1], [.74, .18], [.8, .12], [.86, .2], [.91, .14]].map(([a, b]) => [a * w, b * h]);
      out += `<polyline points="${c.map(p => p.join(",")).join(" ")}" fill="none" stroke="#f6c731" stroke-opacity=".35" stroke-width="1.2"/>`;
      c.forEach(([x, y]) => out += `<path d="${starPath(x, y, 6)}" fill="#ffe28a" stroke="#ffe28a" stroke-width="1.5" stroke-linejoin="round"/>`);
    }
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = out + "</g>";
  }
  // Star tiles for bands and covers
  function tile(colors, seed, size = 240, count = 9) {
    const r = rng(seed); let s = "";
    for (let i = 0; i < count; i++) {
      const x = 12 + r() * (size - 24), y = 12 + r() * (size - 24), rad = 4 + r() * 9, c = colors[i % colors.length];
      s += `<path d='${starPath(x, y, rad)}' fill='${c}' stroke='${c}' stroke-width='${(rad / 4).toFixed(1)}' stroke-linejoin='round'/>`;
    }
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'>${s}</svg>`)}")`;
  }
  root.style.setProperty("--stars-y", tile(["#f6c731", "#f6c731", "#ffe28a"], 3));
  root.style.setProperty("--stars-band", tile(["#f6c731", "#ffe28a"], 9, 380, 6));
  root.style.setProperty("--stars-p", tile(["#f6c731", "#f4a3c4"], 11));
  root.style.setProperty("--stars-t", tile(["#03678b", "#d7222a", "#03678b"], 5, 220, 7));

  /* ───────────── Theme ───────────── */
  function setTheme(t) {
    root.dataset.theme = t; store("enc-theme", t);
    document.querySelectorAll("[data-set-theme]").forEach(b => b.setAttribute("aria-pressed", b.dataset.setTheme === t));
    drawSky();
  }
  document.querySelectorAll("[data-set-theme]").forEach(b => b.addEventListener("click", () => setTheme(b.dataset.setTheme)));
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(drawSky, 150); });
  // stars drift a little with the mouse (desktop only)
  if (matchMedia("(pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let raf = 0;
    addEventListener("pointermove", e => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0;
        root.style.setProperty("--mx", ((e.clientX / innerWidth) - .5).toFixed(3)); root.style.setProperty("--my", ((e.clientY / innerHeight) - .5).toFixed(3)); });
    }, { passive: true });
  }

  /* ───────────── Language ───────────── */
  const MN = {}; // original Mongolian HTML, captured once
  document.querySelectorAll("[data-t]").forEach(el => { MN[el.dataset.t] ??= el.innerHTML; });
  document.querySelectorAll("[data-tp]").forEach(el => { MN["p:" + el.dataset.tp] = el.placeholder; });
  document.querySelectorAll("[data-ta]").forEach(el => { MN["a:" + el.dataset.ta] = el.alt; });
  function setLang(l) {
    lang = l; root.lang = l; store("enc-lang", l);
    const pick = k => l === "en" ? (window.EN[k] ?? MN[k]) : MN[k];
    document.querySelectorAll("[data-t]").forEach(el => el.innerHTML = pick(el.dataset.t));
    document.querySelectorAll("[data-tp]").forEach(el => el.placeholder = l === "en" ? window.EN[el.dataset.tp] : MN["p:" + el.dataset.tp]);
    document.querySelectorAll("[data-ta]").forEach(el => el.alt = l === "en" ? window.EN[el.dataset.ta] : MN["a:" + el.dataset.ta]);
    document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === l));
    document.querySelectorAll("[data-set-theme]").forEach(b => b.setAttribute("aria-label", b.dataset.setTheme === "dark" ? ui("night") : ui("day")));
    document.title = l === "en" ? "ENCOMPASS Youth Council" : "ENCOMPASS Залуучуудын Зөвлөл";
    renderAll();
  }
  document.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => { if (b.dataset.lang !== lang) setLang(b.dataset.lang); }));

  /* ───────────── Nav (үндсэн нэр + нөгөө хэлээр жижиг) ───────────── */
  const NAV = [
    { id: "home", mn: "Нүүр", en: "Home" },
    { id: "about", mn: "Бидний тухай", en: "About" },
    { id: "seminars", mn: "Семинар", en: "Seminars" },
    { id: "opportunities", mn: "Боломжууд", en: "Opportunities" },
    { id: "path", mn: "Замаа ол", en: "Find your path" },
    { id: "research", mn: "Судалгаа", en: "Research" },
    { id: "team", mn: "Баг", en: "Team" },
    { id: "policy", mn: "Policy by STEM", en: "Policy by STEM" },
    { id: "featured", mn: "Алдрын танхим", en: "Hall of Fame" }
  ];
  function renderNav() {
    $("nav-list").innerHTML = NAV.map(n => `<li><a href="#${n.id}">${esc(n[lang])}</a></li>`).join("")
      + `<li class="nav-join"><a href="#join">${lang === "en" ? "Join the council" : "Бидэнтэй нэгдэх"}</a></li>`;
    // Хуудас бүрийн доор: өмнөх / дараагийн хуудас
    document.querySelectorAll(".view").forEach(v => {
      const i = NAV.findIndex(n => n.id === v.dataset.view), prev = NAV[i - 1], next = NAV[i + 1];
      let pg = v.querySelector(":scope > .pager");
      if (!pg) { pg = document.createElement("nav"); pg.className = "pager wrap"; v.appendChild(pg); }
      pg.setAttribute("aria-label", lang === "en" ? "Pages" : "Хуудас");
      pg.innerHTML = (prev ? `<a class="prev" href="#${prev.id}"><small>${lang === "en" ? "Previous" : "Өмнөх"}</small><span>← ${esc(prev[lang])}</span></a>` : "<span></span>")
        + `<span class="dots">${NAV.map(n => `<i${n.id === v.dataset.view ? ' class="on"' : ""}></i>`).join("")}</span>`
        + (next ? `<a class="next" href="#${next.id}"><small>${lang === "en" ? "Next" : "Дараагийн"}</small><span>${esc(next[lang])} →</span></a>` : "<span></span>");
    });
    markNav();
  }
  function markNav() {
    const h = location.hash.slice(1) || "home";
    const v = (document.querySelector(".view:not([hidden])") || {}).dataset;
    const cur = v ? v.view : h;
    document.querySelectorAll('#nav-list a').forEach(a => {
      if (a.getAttribute("href").slice(1) === cur) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    // Утсан дээр: идэвхтэй цэсийг харагдах хэсэгт гүйлгэнэ
    const ul = $("nav-list"), on = ul.querySelector("[aria-current]");
    if (on && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = on.parentElement.offsetLeft - (ul.clientWidth - on.parentElement.offsetWidth) / 2;
  }

  /* ───────────── Өдрийн урам ───────────── */
  const Q = window.QUOTES || [];
  const today = new Date();
  const dayNo = Math.floor((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - Date.UTC(2026, 0, 1)) / 864e5);
  const start = Math.floor((Date.parse(window.QUOTES_START || "2026-01-01") ) / 864e5) - Math.floor(Date.UTC(2026, 0, 1) / 864e5);
  let qi = (((dayNo - start) % Q.length) + Q.length) % Q.length;
  // Өдөр бүр өөр үнэг (assets/img/fox/)
  const FOXES = ["fox-study", "fox-math", "fox-lab", "fox-sleep", "fox-cry", "fox"];
  const FOX_ALT = { "fox-study": ["Ном барьсан үнэг", "Fox holding a book"], "fox-math": ["Математик бодож буй үнэг", "Fox doing maths"], "fox-lab": ["Эрдэмтэн үнэг", "Scientist fox"],
    "fox-sleep": ["Номон дээрээ унтсан үнэг", "Fox asleep on a book"], "fox-cry": ["Уйлсан ч хичээлээ хийж буй үнэг", "Fox crying but still studying"], "fox": ["ENCOMPASS-ийн үнэг", "The ENCOMPASS fox"] };
  function renderQuote() {
    const q = Q[qi]; if (!q) return;
    $("motd-q").innerHTML = esc(q[lang] || q.en).replace(/\*([^*]+)\*/g, "<em>$1</em>");
    $("motd-by").textContent = q.by ? `— ${L(q.by)}` : "";
    const fx = FOXES[qi % FOXES.length], img = $("motd-fox");
    if (!img.src.endsWith(`/${fx}.png`)) img.src = `assets/img/fox/${fx}.png`;
    img.alt = FOX_ALT[fx][lang === "en" ? 1 : 0];
  }
  $("motd-next").addEventListener("click", () => { qi = (qi + 1) % Q.length; renderQuote(); });

  /* ───────────── Router ───────────── */
  const VIEWS = ["home", "about", "seminars", "opportunities", "path", "research", "team", "policy", "featured"];
  const menu = $("menu"), nav = $("nav");
  menu.addEventListener("click", () => menu.setAttribute("aria-expanded", nav.classList.toggle("open")));
  function route() {
    const h = location.hash.slice(1) || "home";
    const el = h !== "home" && !VIEWS.includes(h) ? document.getElementById(h) : null;
    const host = el && el.closest(".view");
    const view = VIEWS.includes(h) ? h : host ? host.dataset.view : "home";
    document.querySelectorAll(".view").forEach(v => v.hidden = v.dataset.view !== view);
    markNav();
    nav.classList.remove("open"); menu.setAttribute("aria-expanded", false);
    // Хуудас солиход: шинэ хуудасны эхэнд (цэсний доор) очно
    const mh = document.querySelector(".masthead"), top = mh.offsetTop + mh.offsetHeight;
    if (el) el.scrollIntoView();
    else if (view === "home") scrollTo(0, 0);
    else if (scrollY > top) scrollTo(0, top);
  }
  addEventListener("hashchange", route);
  window.ENC = { get lang() { return lang; }, ui: k => ui(k) };

  /* ───────────── Home renders ───────────── */
  const ICON = {
    star: c => `<svg viewBox="0 0 44 44"><path d="${starPath(22, 23, 19)}" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/></svg>`,
    chart: c => `<svg viewBox="0 0 44 44"><rect x="4" y="22" width="9" height="18" rx="3" fill="${c}"/><rect x="17.5" y="12" width="9" height="28" rx="3" fill="${c}"/><rect x="31" y="4" width="9" height="36" rx="3" fill="${c}"/></svg>`,
    compass: c => `<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="none" stroke="${c}" stroke-width="4"/><path d="M29 15l-4.5 9.5L15 29l4.5-9.5z" fill="${c}"/></svg>`
  };
  function renderCollage() {
    $("collage").innerHTML = (window.HERO_PHOTOS || []).slice(0, 3).map((p, i) =>
      `<figure class="ph ph${i}"><img src="${esc(p.src)}" alt="${esc(L(p.alt))}" style="object-position:${p.pos || "center"}"${i ? ' loading="lazy"' : ""}>${p.cap ? `<figcaption class="glass">${esc(L(p.cap))}</figcaption>` : ""}</figure>`).join("");
  }
  function mini(t) {
    const media = t.img ? `<img src="${esc(t.img)}" alt="" loading="lazy" style="object-position:${t.pos || "center"}">`
      : `<div class="cover ${t.cover || "cv-teal"}">${t.coverMascot ? `<img src="${MASCOT}" alt="">` : esc(t.coverText || "")}</div>`;
    const ext = /^https?:/.test(t.url);
    return `<a class="tile mini" href="${esc(t.url)}"${ext ? ' target="_blank" rel="noopener"' : ""} data-fox="news">${media}<div class="cap"><h3>${esc(L(t.h))}</h3>${t.cat ? `<span class="meta">${esc(L(t.cat))}</span>` : ""}</div></a>`;
  }
  function renderPeek() {
    const team = [{ img: "assets/img/founder.jpg", pos: "center 30%", url: "#team", h: { mn: "Д. Энххүслэн", en: "Enkhkhuslen D." }, cat: { mn: "Үүсгэн байгуулагч", en: "Founder" } },
      ...(window.TEAM || []).slice(0, 1).map(m => ({ img: m.photo, url: "#team", cover: "cv-cream", coverMascot: !m.photo, h: L(m.name) ? m.name : { mn: "Багийн гишүүн", en: "Team member" }, cat: L(m.role) ? m.role : { mn: "Удахгүй", en: "Coming soon" } }))];
    $("peek-team").innerHTML = team.map(mini).join("");
    $("peek-ig").innerHTML = (window.POSTS || []).filter(p => !/p5/.test(p.img)).slice(0, 3).map(p => mini({ ...p, url: "#policy" })).join("");
    $("peek-hof").innerHTML = (window.MENTIONS || []).slice(0, 2).map(m => mini({ ...m, cat: m.pill })).join("");
  }
  function renderStory() {
    $("story").innerHTML = (window.STORY || []).map(s => `<li><b>${esc(L(s.when))}</b><p>${esc(L(s.p))}</p></li>`).join("");
    $("soon-grid").innerHTML = (window.SOON || []).map((s, i) => `<article class="soon-card"><span>${String(i + 4).padStart(2, "0")} · ${lang === "en" ? "Planned topic" : "Төлөвлөж буй сэдэв"}</span><h4>${esc(L(s.h))}</h4><p>${esc(L(s.p))}</p></article>`).join("");
  }
  function renderHome() {
    renderCollage(); renderPeek(); renderStory();
    $("pillars").innerHTML = PILLARS.map(p => `<div class="pillar glass">${ICON[p.icon](p.c)}<h3>${esc(L(p.h))}</h3><p>${esc(L(p.p))}</p><a href="${p.href}">${esc(L(p.a))}</a></div>`).join("");
    const total = AGENDA.reduce((s, a) => s + a.min, 0);
    $("timeline").innerHTML = AGENDA.map(a => `<div style="width:${a.min / total * 100}%;background:${a.c}">${a.min >= 40 ? esc(L(a.part)) : ""}</div>`).join("");
    $("agenda").innerHTML = AGENDA.map(a => `<tr><td>${a.from}–${a.to}</td><td><span class="dot" style="background:${a.c}"></span>${esc(L(a.part))}</td><td>${esc(L(a.what))}</td></tr>`).join("");
    $("sems").innerHTML = SEMINARS.map(s => `<article class="sem glass" style="--c:${s.c}">
      <div><div class="num">${s.n}</div><h3>${esc(L(s.h))}</h3><p class="meta">${s.time}</p><p>${esc(L(s.p))}</p>
      <ul class="goals">${L(s.goals).map(g => `<li>${esc(g)}</li>`).join("")}</ul></div>
      <div class="acts">${s.acts.map(a => `<div class="act"><small>${esc(L(a.s))}</small><h4>${esc(L(a.h))}</h4><p>${esc(L(a.p))}</p></div>`).join("")}</div>
    </article>`).join("");
    $("topics").innerHTML = TOPICS.map(([k, n, c]) => `<div class="topic glass"><b>${k}</b><span>${esc(L(n))}<small>${c} ${ui("vars")}</small></span></div>`).join("");
    renderResearch();
  }

  /* ───────────── Opportunities ───────────── */
  const OPPS = window.OPPORTUNITIES || [], FIELDS = window.FIELDS || [];
  const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const PH = {
    "Үргэлж нээлттэй": "Rolling", "Сар бүр": "Monthly", "Зун": "Summer", "Улирал бүр": "Every season", "Жил бүр": "Every year",
    "Улаанбаатар": "Ulaanbaatar", "Танхим ба цахим": "In person & online", "Цахим": "Online", "Хаанаас ч": "Anywhere", "Хаана ч": "Anywhere",
    "АНУ": "USA", "Будапешт, Унгар": "Budapest, Hungary", "Улаанбаатар (олон улсад нээлттэй)": "Ulaanbaatar (open internationally)",
    "Үнэгүй": "Free", "Тодорхойгүй": "Not specified", "Ихэнхдээ сургууль даадаг": "Usually covered by school", "Тэтгэлэг авах боломжтой": "Scholarships available",
    "650 евро (санхүүжилт хүсэх боломжтой)": "€650 (funding available on application)", "Санхүүгийн тусламж хүсэх боломжтой": "Financial aid available",
    "Хагас цаг": "Part-time", "Бүтэн цаг": "Full-time", "7 хоногт 5–7 цаг": "5–7 hrs / week",
    "Вебсайт": "Website", "Курсууд": "Courses", "Facebook пост": "Facebook post", "Instagram пост": "Instagram post", "Бүртгэлийн форм": "Registration form", "Өргөдлийн форм": "Application form", "Удирдамж (PDF)": "Guidelines (PDF)", "Facebook постер": "Facebook poster",
    "Дадлага": "Internship", "Тэмцээн": "Competition", "Хөтөлбөр": "Program", "Сургалт": "Course", "Клуб": "Club", "Хуралдаан": "Conference", "Сайн дурын ажил": "Volunteering"
  };
  const tr = v => {
    if (lang !== "en" || !v) return v;
    if (PH[v]) return PH[v];
    let m = v.match(/^(\d+)-р сарын (\d+)$/); if (m) return `${M[m[1] - 1]} ${m[2]}`;
    if (/р сар$/.test(v)) return v.replace(/-р сар$/, "").replace(/\d+/g, n => M[n - 1]);
    return v;
  };
  const O = (o, k) => lang === "en" && o.en && o.en[k] !== undefined ? o.en[k] : o[k];
  const isFree = o => o.cost === "Үнэгүй";
  const PAGE = 12;
  const state = { f: "", q: "", t: "", free: false, limit: PAGE };
  try { const sv = JSON.parse(store("enc-filter") || "{}"); ["f", "t", "free"].forEach(k => { if (k in sv) state[k] = sv[k]; }); } catch (e) {}
  const types = [...new Set(OPPS.map(o => o.t))];
  if (!types.includes(state.t)) state.t = "";

  function card(o) {
    const fl = FIELDS.find(f => f.id === o.f) || {};
    const rows = [["due", tr(o.due)], ["who", O(o, "who")], ["cost", tr(o.cost)], ["loc", tr(o.loc)], ["time", tr(o.time)]].filter(r => r[1])
      .map(([k, v]) => `<dt>${ui(k)}</dt><dd${k === "cost" && isFree(o) ? ' class="free"' : ""}>${esc(v)}</dd>`).join("");
    const note = O(o, "note");
    const foot = o.link ? `<a class="go" href="${esc(o.link)}" target="_blank" rel="noopener">${esc(tr(o.ll) || ui("details"))} →</a>`
      : o.contact ? `<p class="contact"><b>${ui("contact")}:</b> ${esc(o.contact)}</p>` : "";
    return `<article class="card glass">
      <div class="top"><span class="fld"><i class="f-${o.f}"></i>${esc(lang === "en" ? fl.en : fl.name)}</span><span class="type">${esc(tr(o.t))}</span></div>
      <h3>${esc(O(o, "name"))}</h3>${O(o, "org") ? `<p class="org">${esc(O(o, "org"))}</p>` : ""}
      <dl>${rows}</dl>${note ? `<p class="note">${esc(note)}</p>` : ""}${foot}</article>`;
  }
  function renderOpps() {
    $("type").innerHTML = `<option value="">${ui("allTypes")}</option>` + types.map(t => `<option value="${esc(t)}">${esc(tr(t))}</option>`).join("");
    $("type").value = state.t; $("free").checked = !!state.free;
    $("chips").innerHTML = [{ id: "", name: ui("all"), en: ui("all") }, ...FIELDS].map(f =>
      `<button class="chip" type="button" data-f="${f.id}" aria-pressed="${f.id === state.f}">${f.id ? `<i class="f-${f.id}"></i>` : ""}${esc(lang === "en" ? f.en : f.name)}</button>`).join("");
    const q = state.q.trim().toLowerCase();
    const list = OPPS.filter(o => (!state.f || o.f === state.f) && (!state.t || o.t === state.t) && (!state.free || isFree(o)) &&
      (!q || [o.name, o.org, o.note, o.who, o.t, o.loc, o.en && Object.values(o.en).join(" ")].join(" ").toLowerCase().includes(q)));
    $("grid").innerHTML = list.length ? list.slice(0, state.limit).map(card).join("")
      : `<div class="empty"><img src="${FOX_LAB}" alt="">${ui("empty")}</div>`;
    $("count").textContent = ui("count")(list.length, OPPS.length);
    const left = list.length - state.limit;
    $("more").hidden = left <= 0; $("more").textContent = ui("more")(left);
    store("enc-filter", JSON.stringify({ f: state.f, t: state.t, free: state.free }));
  }
  const set = (k, v) => { state[k] = v; state.limit = PAGE; renderOpps(); };
  $("chips").addEventListener("click", e => { const b = e.target.closest(".chip"); if (b) set("f", b.dataset.f); });
  $("q").addEventListener("input", e => set("q", e.target.value));
  $("type").addEventListener("change", e => set("t", e.target.value));
  $("free").addEventListener("change", e => set("free", e.target.checked));
  $("more").addEventListener("click", () => { state.limit += PAGE; renderOpps(); });

  /* ───────────── Research ───────────── */
  const S = window.SCHOOLS || [], byA = {};
  S.forEach(s => { (byA[s.a] ||= { n: 0, list: [] }); byA[s.a].n += s.n; byA[s.a].list.push(s); });
  const aName = a => lang === "en" ? (AIMAG_EN[a] || a) : a;
  function renderResearch() {
    const areas = Object.entries(byA).sort((a, b) => b[1].n - a[1].n), max = areas[0] ? areas[0][1].n : 1;
    $("bars").innerHTML = areas.map(([a, v]) => `<div class="bar"><span>${esc(aName(a))}</span><div class="track"><div class="fill" style="width:${Math.max(v.n / max * 100, .6)}%"></div></div><span class="n">${fmt(v.n)}</span></div>`).join("");
    $("sch").innerHTML = Object.entries(byA).sort((a, b) => aName(a[0]).localeCompare(aName(b[0]), lang)).map(([a, v]) =>
      `<div><h4>${esc(aName(a))}</h4>${v.list.slice().sort((x, y) => y.n - x.n).map(s => `<p><span>${esc(s.s)}</span><span>${s.n}</span></p>`).join("")}</div>`).join("");
  }
  const nums = { schools: S.length, students: S.reduce((t, s) => t + s.n, 0), opps: OPPS.length };
  document.querySelectorAll("[data-n]").forEach(el => { if (nums[el.dataset.n]) el.textContent = fmt(nums[el.dataset.n]); });

  /* ───────────── Team ───────────── */
  function renderTeam() {
    $("members").innerHTML = (window.TEAM || []).map(m => {
      const name = L(m.name), empty = !name && !m.photo;
      return `<article class="member glass${empty ? " empty-slot" : ""}">
        <div class="ph">${m.photo ? `<img src="${esc(m.photo)}" alt="${esc(name)}">` : `<img class="ghost" src="${MASCOT}" alt="">`}</div>
        <h3>${esc(name || (m.photo ? L(m.role) : ui("member")))}</h3>${name || !m.photo ? `<p class="role">${esc(L(m.role) || ui("soon"))}</p>` : ""}
        ${m.bio && L(m.bio) ? `<p class="bio">${esc(L(m.bio))}</p>` : ""}
        ${L(m.quote) ? `<p>“${esc(L(m.quote))}”</p>` : ""}</article>`;
    }).join("");
  }

  /* ───────────── Unread-style tiles ───────────── */
  function tileHTML(t) {
    let url = t.url;
    if (t.configKey) url = ((CFG.social || []).find(s => L(s.name) === t.configKey || s.name === t.configKey) || {}).url;
    if (!url) return "";
    const media = t.img ? `<img src="${esc(t.img)}" alt="" loading="lazy">`
      : `<div class="cover ${t.cover || "cv-teal"}">${t.coverMascot ? `<img src="${MASCOT}" alt="">` : esc(t.coverText || "")}</div>`;
    return `<a class="tile ${t.size || ""}" href="${esc(url)}" target="_blank" rel="noopener" data-fox="news">${media}
      ${t.pill ? `<span class="pill top">${esc(L(t.pill))} ↗</span>` : ""}
      <div class="cap"><span class="cat">${esc(L(t.cat))}</span><h3>${esc(L(t.h))}</h3>${t.meta ? `<span class="meta">${esc(L(t.meta))}</span>` : ""}</div></a>`;
  }
  function renderTiles() {
    $("posts").innerHTML = (window.POSTS || []).map(p => tileHTML({ ...p, pill: "Instagram" })).join("");
    $("mentions").innerHTML = (window.MENTIONS || []).map(tileHTML).join("");
    $("links").innerHTML = (window.LINKS || []).map(tileHTML).join("");
  }

  function renderSocial() {
    $("social").innerHTML = (CFG.social || []).filter(s => s.url).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(L(s.name))}</a></li>`).join("")
      + `<li><a href="#featured">${lang === "en" ? "Where to find us" : "Биднийг хаанаас олох"}</a></li>`;
  }

  /* ───────────── Замаа ол / Pathfinder ───────────── */
  const PATHS = window.PATHS || [], PC = window.PATH_COMMON || { books: [], courses: [] }, R = window.Ratings;
  const slug = t => String(t).toLowerCase().normalize("NFKD").replace(/[^a-z0-9\u0400-\u04ff]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  let pfQuery = "", pfPick = null;
  function match(q) {
    const t = " " + q.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ") + " ";
    const hit = k => { k = k.trim(); return k.length <= 2 ? t.includes(" " + k + " ") : k.length <= 4 ? t.includes(" " + k) : t.includes(k); };
    return PATHS.map(p => ({ p, s: p.kw.filter(hit).length })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => x.p);
  }
  const stars = id => {
    const r = R ? R.get(id) : { avg: 0, n: 0, mine: 0 }, pf = ui("pf");
    const btns = [1, 2, 3, 4, 5].map(v => `<button type="button" class="${v <= r.mine ? "on" : ""}" data-rate="${esc(id)}" data-v="${v}" aria-label="${esc(pf.star(v))}" aria-pressed="${v === r.mine}">★</button>`).join("");
    return `<div class="rate" data-rid="${esc(id)}"><span class="rate-btns" role="group" aria-label="${esc(pf.rate)}">${btns}</span><span class="rate-avg">${r.n ? `${r.avg.toFixed(1)} · ${esc(pf.rated(r.n))}` : esc(pf.noRate)}</span></div>`;
  };
  function pfItem(kind, x) {
    const id = kind + "-" + slug(kind === "e" ? x.name : kind === "b" ? x.t : x.n);
    if (kind === "b") return `<li class="pf-item"><div><b>${esc(x.t)}</b><small>${esc(x.a)}</small></div>${stars(id)}</li>`;
    if (kind === "c") return `<li class="pf-item"><div><a href="${esc(x.url)}" target="_blank" rel="noopener"><b>${esc(x.n)}</b> ↗</a>${x.mn ? `<small class="pf-mn">${esc(ui("pf").local)}</small>` : ""}</div>${stars(id)}</li>`;
    const o = x, link = o.link ? `<a href="${esc(o.link)}" target="_blank" rel="noopener"><b>${esc(O(o, "name"))}</b> ↗</a>` : `<b>${esc(O(o, "name"))}</b>`;
    return `<li class="pf-item"><div>${link}<small>${esc([tr(o.t), O(o, "org"), tr(o.due)].filter(Boolean).join(" · "))}</small></div>${stars(id)}</li>`;
  }
  let pfAI = { st: "idle", key: "", data: null }, pfAbort = null, pfCur = null;
  const curPath = () => pfPick ? PATHS.find(p => p.id === pfPick) : (pfQuery ? match(pfQuery)[0] : null);
  function runAI() {
    const p = curPath(), goal = pfQuery || (p ? L(p.name) : "");
    if (!goal || !window.Finder) return;
    const key = goal + "|" + lang + "|" + (p ? p.id : "");
    if (pfAI.key === key && pfAI.st !== "fail") { renderAI(); return; }
    if (pfAbort) pfAbort.abort();
    pfAbort = new AbortController();
    pfAI = { st: "loading", key, data: null }; renderAI();
    const enWords = p ? p.name.en.replace(/&/g, " ") : goal;
    const q = enWords + (/mongol|монгол/i.test(goal) ? " Mongolia" : "");
    const sig = pfAbort.signal;
    window.Finder.find(goal, lang, p ? p.name.en : "", q, sig)
      .then(d => { if (sig.aborted) return; pfAI = { st: d ? "done" : "fail", key, data: d }; renderAI(); })
      .catch(() => { if (sig.aborted) return; pfAI = { st: "fail", key, data: null }; renderAI(); });
  }
  const pfLine = (kind, x) => {
    const id = kind + "-" + slug(x.title);
    const head = x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener"><b>${esc(x.title)}</b> ↗</a>` : `<b>${esc(x.title)}</b>`;
    const sub = [x.by, x.year].filter(Boolean).join(" · ");
    return `<li class="pf-item"><div>${head}${sub ? `<small>${esc(sub)}</small>` : ""}${x.why ? `<small class="pf-why">${esc(x.why)}</small>` : ""}</div>${stars(id)}</li>`;
  };
  function renderAI() {
    const el = $("pf-ai"); if (!el) return;
    const pf = ui("pf");
    if (pfAI.st === "idle") { el.innerHTML = ""; return; }
    if (pfAI.st === "loading") { el.innerHTML = `<div class="pf-ai-head"><h3>${esc(pf.aiTitle)}</h3></div><p class="pf-loading"><img src="assets/img/fox/fox-study.png" alt="">${esc(pf.loading)}</p>`; return; }
    if (pfAI.st === "fail" || !pfAI.data) { el.innerHTML = `<div class="pf-ai-head"><h3>${esc(pf.aiTitle)}</h3></div><p class="pf-loading">${esc(pf.aiFail)} <button type="button" class="linkish" id="pf-retry">${esc(pf.retry)}</button></p>`; return; }
    const d = pfAI.data, col = (h, list, kind) => list.length ? `<section class="pf-col glass"><h3>${esc(h)}</h3><ul>${list.map(x => pfLine(kind, x)).join("")}</ul></section>` : "";
    el.innerHTML = `<div class="pf-ai-head"><h3>${esc(pf.aiTitle)}${d.field ? ` · <span>${esc(d.field)}</span>` : ""}</h3></div>
      <div class="pf-cols">${col(pf.books, d.books, "b")}${col(pf.papers, d.papers, "p")}${col(pf.resources, d.resources, "c")}</div>
      ${/^ai/.test(d.src) ? `<p class="pf-check">${esc(pf.check)}</p>` : ""}`;
  }
  function renderVisitors() {
    const el = $("pf-vis-list"); if (!el || !window.Suggest) return;
    const pf = ui("pf"), p = curPath(), list = window.Suggest.list(p ? p.id : "any");
    el.innerHTML = list.length ? `<ul class="pf-vis-ul">${list.map(x => {
      const head = x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener"><b>${esc(x.title)}</b> ↗</a>` : `<b>${esc(x.title)}</b>`;
      const del = (x.owner === "me" || window.Suggest.isOwner) ? `<button type="button" class="linkish pf-del" data-del="${esc(x.id)}" data-own="${esc(x.owner)}">${esc(pf.remove)}</button>` : "";
      return `<li class="pf-item"><div><span class="pf-kind">${esc(pf.kinds[x.kind])}</span> ${head}${x.by ? `<small>${esc(x.by)}</small>` : ""}${x.note ? `<small class="pf-why">${esc(x.note)}</small>` : ""}</div><div class="pf-row">${stars("s-" + x.id)}${del}</div></li>`;
    }).join("")}</ul>` : `<p class="pf-empty">${esc(pf.visEmpty)}</p>`;
  }
  function renderPath() {
    const pf = ui("pf");
    $("pf-try").innerHTML = `<span>${esc(pf.try)}</span>` + pf.ex.map(e => `<button type="button" class="chip" data-ex="${esc(e)}">${esc(e)}</button>`).join("");
    $("pf-note").textContent = R ? (R.mode === "shared" && R.canShare ? pf.shared : pf.local2) + (R.note === "fail" ? " " + pf.fail : "") : "";
    const out = $("pf-out");
    if (!pfQuery && !pfPick) { out.innerHTML = ""; return; }
    const found = pfPick ? [PATHS.find(p => p.id === pfPick)] : match(pfQuery);
    const p = found[0], more = found.slice(1, 3);
    let head = "", curated;
    if (!p) curated = `<p class="pf-none">${esc(pf.none)}</p><div class="pf-paths">${PATHS.map(x => `<button type="button" class="chip" data-path="${x.id}">${x.icon} ${esc(L(x.name))}</button>`).join("")}</div>`;
    else {
      const ecs = p.ecs.map(n => OPPS.find(o => o.name === n)).filter(Boolean);
      const loc = /mongol|монгол/i.test(pfQuery);
      const courses = loc ? [...p.courses.filter(c => c.mn), ...p.courses.filter(c => !c.mn)] : p.courses;
      const col = (h, items) => `<section class="pf-col glass"><h3>${esc(h)}</h3><ul>${items.join("")}</ul></section>`;
      head = `<div class="pf-head"><span class="pf-icon" aria-hidden="true">${p.icon}</span><div><small>${esc(pf.match)}${pfQuery ? " · " + esc(pf.search(pfQuery)) : ""}</small><h3>${esc(L(p.name))}</h3><p>${esc(L(p.why))}</p></div></div>`;
      curated = `<div class="pf-ai-head pf-cur-head"><h3>${esc(pf.curTitle)}</h3><small>${esc(pf.curLead)}</small></div>
      <div class="pf-cols">
        ${col(pf.ecs, ecs.map(o => pfItem("e", o)))}
        ${col(pf.books, [...p.books.map(b => pfItem("b", b)), ...PC.books.filter(b => !p.books.some(x => x.t === b.t)).map(b => pfItem("b", b))])}
        ${col(pf.courses, [...courses.map(c => pfItem("c", c)), ...PC.courses.filter(c => !p.courses.some(x => x.n === c.n)).map(c => pfItem("c", c))])}
      </div>
      ${more.length ? `<p class="pf-also">${esc(pf.also)} ${more.map(m => `<button type="button" class="chip" data-path="${m.id}">${m.icon} ${esc(L(m.name))}</button>`).join(" ")}</p>` : ""}`;
    }
    out.innerHTML = head + `<div id="pf-ai" class="pf-ai"></div><div class="pf-cur">` + curated + `</div>
      <section class="pf-vis" id="pf-vis">
        <div class="pf-ai-head"><h3>${esc(pf.visTitle)}${p ? ` · <span>${esc(L(p.name))}</span>` : ""}</h3><small>${esc(pf.visLead)}</small></div>
        <div id="pf-vis-list"></div>
        <details class="pf-add glass"><summary>${esc(pf.addTitle)}</summary>
          <form id="pf-add-form" class="pf-add-form">
            <label>${esc(pf.f.kind)}<select name="kind">${["book", "paper", "opp", "course"].map(k => `<option value="${k}">${esc(pf.kinds[k])}</option>`).join("")}</select></label>
            <label>${esc(pf.f.title)}<input name="title" required maxlength="160"></label>
            <label>${esc(pf.f.by)}<input name="by" maxlength="120"></label>
            <label>${esc(pf.f.url)}<input name="url" type="url" maxlength="400" placeholder="https://"></label>
            <label class="wide">${esc(pf.f.note)}<input name="note" maxlength="280"></label>
            <div class="wide pf-add-row"><button class="btn small" type="submit">${esc(pf.f.send)}</button><span id="pf-add-msg" role="status"></span></div>
          </form>
        </details>
      </section>
      <p class="pf-more"><a class="btn ghost small" href="#opportunities">${esc(pf.open)} →</a></p>`;
    renderAI(); renderVisitors(); runAI();
  }
  function refreshStars() {
    document.querySelectorAll("#pf-out .rate").forEach(el => { el.outerHTML = stars(el.dataset.rid); });
    const pf = ui("pf");
    $("pf-note").textContent = R ? (R.mode === "shared" && R.canShare ? pf.shared : pf.local2) + (R.note === "fail" ? " " + pf.fail : "") : "";
  }
  if (R) R.on(refreshStars);
  if (window.Suggest) window.Suggest.on(renderVisitors);
  $("pf-form").addEventListener("submit", e => { e.preventDefault(); pfQuery = $("pf-q").value.trim().slice(0, 200); pfPick = null; renderPath(); });
  $("path").addEventListener("submit", e => {
    if (e.target.id !== "pf-add-form") return;
    e.preventDefault();
    const f = e.target, pf = ui("pf"), msg = $("pf-add-msg"), p = curPath();
    const url = f.url.value.trim();
    if (url && !/^https:\/\//i.test(url)) { msg.textContent = pf.f.https; return; }
    window.Suggest.add({ kind: f.kind.value, title: f.title.value, by: f.by.value, url, note: f.note.value, path: p ? p.id : "any" })
      .then(r => { msg.textContent = r === "local" ? pf.f.savedLocal : pf.f.saved; f.reset(); renderVisitors(); })
      .catch(() => { msg.textContent = pf.f.fail; });
  });
  $("path").addEventListener("click", e => {
    const ex = e.target.closest("[data-ex]"), pp = e.target.closest("[data-path]"), st = e.target.closest("[data-rate]"), del = e.target.closest("[data-del]");
    if (ex) { $("pf-q").value = ex.dataset.ex; pfQuery = ex.dataset.ex; pfPick = null; renderPath(); }
    else if (pp) { pfPick = pp.dataset.path; renderPath(); $("pf-out").scrollIntoView({ behavior: "smooth", block: "start" }); }
    else if (st && R) { R.rate(st.dataset.rate, +st.dataset.v); }
    else if (del && window.Suggest) { const it = window.Suggest.list().find(x => x.id === del.dataset.del && x.owner === del.dataset.own); if (it) window.Suggest.remove(it).catch(() => {}); }
    else if (e.target.id === "pf-retry") { pfAI.key = ""; runAI(); }
  });

  function renderAll() { renderNav(); renderQuote(); renderHome(); renderOpps(); renderTeam(); renderTiles(); renderSocial(); renderPath(); }

  setTheme(root.dataset.theme === "dark" ? "dark" : "light");
  setLang(lang);
  route();
}
