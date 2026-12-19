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
  const LOGO = () => window.ENC_LOGO ? window.ENC_LOGO.svg(root.dataset.theme === "dark") : "";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;


  /* ───────────── Theme ───────────── */
  function setTheme(t) {
    root.dataset.theme = t; store("enc-theme", t);
    document.querySelectorAll("[data-set-theme]").forEach(b => b.setAttribute("aria-pressed", b.dataset.setTheme === t));
    if (window.ENC_LOGO) window.ENC_LOGO.paint();
    if (window.ENC_ARTS) window.ENC_ARTS.build();
  }
  /* Theme and language changes cross-fade (View Transitions where the browser has them, a colour fade otherwise) */
  function smooth(fn) {
    if (reduced) return fn();
    if (document.startViewTransition) return document.startViewTransition(fn);
    root.classList.add("swap"); fn(); setTimeout(() => root.classList.remove("swap"), 520);
  }
  document.querySelectorAll("[data-set-theme]").forEach(b => b.addEventListener("click", () => { if (root.dataset.theme !== b.dataset.setTheme) smooth(() => setTheme(b.dataset.setTheme)); }));

  /* ───────────── Intro: the logo pieces fly in and join, then the page opens ───────────── */
  (function intro() {
    const el = $("intro");
    if (!root.classList.contains("intro-on")) { el.remove(); return; }
    const timers = [];
    const done = () => { timers.forEach(clearTimeout); el.classList.add("out"); root.classList.remove("intro-on"); placeTags(); setTimeout(() => el.remove(), 700); };
    requestAnimationFrame(() => el.classList.add("go"));
    timers.push(setTimeout(() => el.classList.add("formed"), reduced ? 0 : 2650));
    timers.push(setTimeout(done, reduced ? 1400 : 4600));
    $("intro-skip").addEventListener("click", done);
    addEventListener("keydown", function k(e) { if (e.key === "Escape") { done(); removeEventListener("keydown", k); } });
  })();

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
  document.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => { if (b.dataset.lang !== lang) smooth(() => setLang(b.dataset.lang)); }));

  /* ───────────── Nav (үндсэн нэр + нөгөө хэлээр жижиг) ───────────── */
  // top: shown in the header menu; the rest are reached from the footer and the page arrows
  const NAV = [
    { id: "home", mn: "Нүүр", en: "Home", top: false },
    { id: "about", mn: "Бидний тухай", en: "About" },
    { id: "seminars", mn: "Семинар", en: "Seminars" },
    { id: "opportunities", mn: "Боломжууд", en: "Opportunities" },
    { id: "path", mn: "Замаа ол", en: "Find your path" },
    { id: "research", mn: "Судалгаа", en: "Research" },
    { id: "team", mn: "Баг", en: "Team" },
    { id: "policy", mn: "Нийтлэл", en: "Articles" },
    { id: "featured", mn: "Алдрын танхим", en: "Hall of Fame", top: false }
  ];
  function renderNav() {
    $("nav-list").innerHTML = NAV.filter(n => n.top !== false).map(n => `<li><a href="#${n.id}">${esc(n[lang])}</a></li>`).join("")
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
    // Хуудас солиход: шинэ хуудасны эхэнд очно
    if (el) el.scrollIntoView(); else scrollTo(0, 0);
    if (view === "home") requestAnimationFrame(() => { placeTags(); if (window.ENC_ARTS) window.ENC_ARTS.move(false, false); });
  }
  addEventListener("hashchange", route);
  window.ENC = { get lang() { return lang; }, ui: k => ui(k) };

  /* ───────────── Home renders ───────────── */
  /* About pillars: small square tiles in the banner's shapes */
  const ICON = {
    star: c => `<svg viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" fill="var(--m-navy)"/><path d="M0,44A22,22 0 0 1 44,44Z" fill="${c}"/><circle cx="22" cy="13" r="6" fill="${c}"/></svg>`,
    chart: c => `<svg viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" fill="var(--m-navy)"/><rect x="7" y="24" width="8" height="14" fill="${c}"/><rect x="18" y="16" width="8" height="22" fill="${c}"/><rect x="29" y="7" width="8" height="31" fill="${c}"/></svg>`,
    compass: c => `<svg viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" fill="var(--m-navy)"/><path d="M0,0H44A44,44 0 0 1 0,44Z" fill="${c}"/><circle cx="31" cy="31" r="5" fill="#fff"/></svg>`
  };
  /* Hero: labels beside the four flags on the road */
  const STEPS = () => [[{ mn: "Судалгаа", en: "Research" }, { mn: "107 сургууль", en: "107 schools" }], [{ mn: "Семинар", en: "Seminars" }, { mn: "320+ семинар", en: "320+ seminars" }],
    [{ mn: "Боломж", en: "Opportunities" }, { mn: `${(window.OPPORTUNITIES || []).length} хөтөлбөр`, en: `${(window.OPPORTUNITIES || []).length} programmes` }], [{ mn: "Бодлого", en: "Policy" }, { mn: "Судалгааны өгүүлэл", en: "Research paper" }]];
  function placeTags() {
    const host = $("tags"); if (!host || host.closest("[hidden]")) return;
    const box = host.getBoundingClientRect(), st = STEPS();
    host.innerHTML = [...document.querySelectorAll(".hero .mk")].map(g => {
      const i = +g.dataset.i, r = g.querySelector(".post").getBoundingClientRect(), f = g.querySelector(".flag").getBoundingClientRect();
      return `<div class="tag glass${i % 2 ? " l" : ""}" style="left:${((i % 2 ? r.left - 16 : f.right + 6) - box.left).toFixed(0)}px;top:${(f.top - box.top).toFixed(0)}px"><b><i>0${i + 1}</i>${esc(L(st[i][0]))}</b><span>${esc(L(st[i][1]))}</span></div>`;
    }).join("");
  }
  let tagT; addEventListener("resize", () => { clearTimeout(tagT); tagT = setTimeout(() => { placeTags(); if (window.ENC_ARTS) window.ENC_ARTS.move(false, false); }, 120); });

  /* Articles: three copies of the list so it loops; the card that comes to the middle pops */
  const ARTS = () => [...(window.POSTS || []).filter(p => !/p5/.test(p.img)).map(p => ({ ...p, src: "@policybystem" })),
    ...(window.MENTIONS || []).filter(m => m.img).map(m => ({ ...m, src: m.pill })),
    ...(window.LINKS || []).filter(l => /doi\.org/.test(l.url)).map(l => ({ ...l, src: "Zenodo · DOI" }))];
  window.ENC_ARTS = (function () {
    let cur = 0, n = 0, t = 0;
    const gap = 26;
    function build() {
      const list = ARTS(), track = $("arts-track"); n = list.length; if (!track || !n) return;
      const card = (a, k) => `<a class="art${a.img ? "" : " art-paper"}" href="${esc(a.url)}" target="_blank" rel="noopener" data-lb="arts" data-i="${k % n}"${k < n || k >= 2 * n ? ' tabindex="-1" aria-hidden="true"' : ""}>
        <span class="art-img"${a.img ? ` style="background-image:url('${esc(a.img)}')"` : ""}>${a.img ? "" : (window.ENC_LOGO ? window.ENC_LOGO.svg(false) : "")}<span class="art-src glass">${esc(a.src)}</span></span>
        <span class="art-body"><h3>${esc(L(a.h))}</h3><span class="art-cat">${esc(L(a.cat))}</span></span></a>`;
      track.innerHTML = [0, 1, 2].map(r => list.map((a, i) => card(a, r * n + i)).join("")).join("");
      $("arts-dots").innerHTML = list.map((_, i) => `<i${i === 0 ? ' class="on"' : ""}></i>`).join("");
      if (!cur) cur = n + 1;
      move(false, false);
    }
    function move(anim = true, pop = true) {
      const track = $("arts-track"); if (!track || !track.children.length || track.closest("[hidden]")) return;
      const cards = track.children, cw = cards[0].offsetWidth, vw = track.parentElement.clientWidth;
      track.style.transition = anim && !reduced ? "" : "none";
      track.style.transform = `translateX(${(vw / 2 - cur * (cw + gap) - cw / 2).toFixed(1)}px)`;
      [...cards].forEach((c, i) => { c.classList.toggle("on", i === cur); c.classList.remove("pop"); });
      if (pop && !reduced) { void cards[cur].offsetWidth; cards[cur].classList.add("pop"); }
      [...$("arts-dots").children].forEach((d, i) => d.classList.toggle("on", i === cur % n));
      if (!anim) void track.offsetWidth;
    }
    function step(d) {
      cur += d; move();
      clearTimeout(t); t = setTimeout(() => { if (cur < n || cur >= 2 * n) { cur = n + ((cur % n) + n) % n; move(false, false); } }, 600);
    }
    $("arts-prev").addEventListener("click", () => step(-1));
    $("arts-next").addEventListener("click", () => step(1));
    // swipe on phones
    let x0 = null;
    $("arts-track").addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
    $("arts-track").addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); });
    return { build, move };
  })();
  function renderStory() {
    $("story").innerHTML = (window.STORY || []).map(s => `<li><b>${esc(L(s.when))}</b><p>${esc(L(s.p))}</p></li>`).join("");
    $("soon-grid").innerHTML = (window.SOON || []).map((s, i) => `<article class="soon-card"><span>${String(i + 4).padStart(2, "0")} · ${lang === "en" ? "Planned topic" : "Төлөвлөж буй сэдэв"}</span><h4>${esc(L(s.h))}</h4><p>${esc(L(s.p))}</p></article>`).join("");
  }
  /* Seminar photos under "Our work": eight at a time, the arrows turn the page; each photo sits in a banner-colour frame */
  const GAL_N = 8, FRAMES = ["navy", "orange", "red", "blue"];
  let galPage = 0;
  function renderGallery(dir = 0) {
    const g = window.GALLERY || [], host = $("gal"); if (!host) return;
    const pages = Math.max(1, Math.ceil(g.length / GAL_N));
    galPage = (galPage + pages) % pages;
    host.innerHTML = g.slice(galPage * GAL_N, galPage * GAL_N + GAL_N).map((p, k) => {
      const i = galPage * GAL_N + k;
      return `<button class="gph fr-${FRAMES[i % 4]}${dir ? (dir > 0 ? " in-r" : " in-l") : ""}" type="button" data-lb="gal" data-i="${i}" style="--d:${k * 40}ms">
        <span class="gph-pic"><img src="${p.img}" alt="${esc(L(p.place))}, ${esc(L(p.school))}" loading="lazy" decoding="async" width="476" height="297"></span>
        <span class="gph-cap"><b>${esc(L(p.place))}</b><span>${esc(L(p.school))}</span></span></button>`;
    }).join("");
    $("gal-pg").textContent = `${galPage + 1} / ${pages}`;
    $("gal-prev").disabled = $("gal-next").disabled = pages < 2;
  }
  $("gal-prev").addEventListener("click", () => { galPage--; renderGallery(-1); });
  $("gal-next").addEventListener("click", () => { galPage++; renderGallery(1); });
  (function () {
    let x0 = null;
    $("gal").addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
    $("gal").addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { galPage += dx < 0 ? 1 : -1; renderGallery(dx < 0 ? 1 : -1); } });
  })();

  /* Viewer: seminar photos and articles open large; ‹ › step through the same set */
  const VIEW = {
    gal: () => (window.GALLERY || []).map(p => {
      const v = p.vol || [];
      return { img: p.img, k: lang === "en" ? "Seminar" : "Семинар", h: L(p.place), s: L(p.school),
        more: `<p class="lb-vol"><b>${lang === "en" ? "Volunteers who led it" : "Семинар заасан сайн дурынхан"}</b>${v.length ? esc(v.join(", ")) : `<span class="ph">${lang === "en" ? "Names coming soon" : "Нэрс удахгүй нэмэгдэнэ"}</span>`}</p>` };
    }),
    arts: () => ARTS().map(a => ({ img: a.img, k: L(a.cat), h: L(a.h), s: a.src, url: a.url })),
    posts: () => (window.POSTS || []).map(a => ({ img: a.img, k: L(a.cat), h: L(a.h), s: "@policybystem", url: a.url }))
  };
  const viewer = (function () {
    const dlg = $("lb"); let set = "", cur = 0, list = [];
    function show() {
      const it = list[cur]; if (!it) return;
      $("lb-pic").innerHTML = it.img ? `<img src="${esc(it.img)}" alt="${esc(it.h)}">` : `<span class="lb-logo">${LOGO()}</span>`;
      $("lb-pic").classList.toggle("paper", !it.img);
      $("lb-k").textContent = it.k || ""; $("lb-h").textContent = it.h || ""; $("lb-s").textContent = it.s || "";
      const link = it.url ? `<a class="btn" href="${esc(it.url)}" target="_blank" rel="noopener">${/instagram/.test(it.url) ? (lang === "en" ? "Open on Instagram" : "Instagram-аас үзэх") : /doi\.org/.test(it.url) ? (lang === "en" ? "Read the paper" : "Өгүүллийг унших") : (lang === "en" ? "Open the source" : "Эх сурвалжийг нээх")} ↗</a>` : "";
      $("lb-more").innerHTML = (it.more || "") + link;
      $("lb-n").textContent = `${cur + 1} / ${list.length}`;
    }
    function open(s, i) {
      set = s; list = VIEW[s](); cur = i; show();
      if (!dlg.open) dlg.showModal();
    }
    const step = d => { cur = (cur + d + list.length) % list.length; show(); };
    $("lb-prev").addEventListener("click", () => step(-1));
    $("lb-next").addEventListener("click", () => step(1));
    $("lb-x").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
    document.addEventListener("click", e => {
      const el = e.target.closest("[data-lb]"); if (!el || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); open(el.dataset.lb, +el.dataset.i);
    });
    return { refresh: () => { if (dlg.open) { list = VIEW[set](); show(); } } };
  })();

  function renderHome() {
    renderStory(); renderGallery(); window.ENC_ARTS.build(); placeTags();
    $("pillars").innerHTML = PILLARS.map(p => `<div class="pillar glass">${ICON[p.icon](p.c)}<h3>${esc(L(p.h))}</h3><p>${esc(L(p.p))}</p><a href="${p.href}">${esc(L(p.a))}</a></div>`).join("");
    $("sems").innerHTML = SEMINARS.map(s => `<article class="sem glass" style="--c:${s.c}">
      <div><div class="num">${s.n}</div><h3>${esc(L(s.h))}</h3><p>${esc(L(s.p))}</p>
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
    "Үргэлж нээлттэй": "Rolling", "2027 оны зун": "Summer 2027", "Хархорин, Өвөрхангай": "Kharkhorin, Övörkhangai", "Бүтэн цаг (21 хоног)": "Full-time (21 days)", "Сар бүр": "Monthly", "Зун": "Summer", "Улирал бүр": "Every season", "Жил бүр": "Every year",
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

  /* Opportunity cards start folded: field, type, name, organisation, deadline and cost.
     A click (or Enter on the title) unfolds the rest; each card opens on its own. */
  const openOpp = new Set();
  function card(o, k) {
    const fl = FIELDS.find(f => f.id === o.f) || {}, en = lang === "en";
    /* deadline, and cost when free, already show on the folded card */
    const rows = [["who", O(o, "who")], ["cost", isFree(o) ? "" : tr(o.cost)], ["loc", tr(o.loc)], ["time", tr(o.time)]].filter(r => r[1])
      .map(([k, v]) => `<dt>${ui(k)}</dt><dd>${esc(v)}</dd>`).join("");
    const note = O(o, "note");
    const foot = o.link ? `<a class="go" href="${esc(o.link)}" target="_blank" rel="noopener">${esc(tr(o.ll) || ui("details"))} →</a>`
      : o.contact ? `<p class="contact"><b>${ui("contact")}:</b> ${esc(o.contact)}</p>` : "";
    const open = openOpp.has(o.name), id = "opp-" + k;
    const quick = [o.due ? `<span><b>${ui("due")}:</b> ${esc(tr(o.due))}</span>` : "", isFree(o) ? `<span class="free">${esc(tr(o.cost))}</span>` : ""].join("");
    return `<article class="card${open ? " open" : ""}" data-opp="${esc(o.name)}">
      <div class="top"><span class="fld"><i class="f-${o.f}"></i>${esc(en ? fl.en : fl.name)}</span><span class="type">${esc(tr(o.t))}</span></div>
      <h3><button class="card-tg" type="button" aria-expanded="${open}" aria-controls="${id}">${esc(O(o, "name"))}</button></h3>${O(o, "org") ? `<p class="org">${esc(O(o, "org"))}</p>` : ""}
      ${quick ? `<p class="card-quick">${quick}</p>` : ""}
      <div class="card-body" id="${id}"${open ? "" : " inert"}><div><dl>${rows}</dl>${note ? `<p class="note">${esc(note)}</p>` : ""}${foot}</div></div>
      <span class="card-more" aria-hidden="true"><span>${open ? (en ? "Less" : "Хураах") : (en ? "More" : "Дэлгэрэнгүй")}</span><i></i></span></article>`;
  }
  function toggleOpp(c) {
    const open = !c.classList.contains("open"), en = lang === "en";
    c.classList.toggle("open", open);
    c.querySelector(".card-tg").setAttribute("aria-expanded", String(open));
    c.querySelector(".card-body").inert = !open;
    c.querySelector(".card-more span").textContent = open ? (en ? "Less" : "Хураах") : (en ? "More" : "Дэлгэрэнгүй");
    open ? openOpp.add(c.dataset.opp) : openOpp.delete(c.dataset.opp);
  }
  function renderOpps() {
    $("type").innerHTML = `<option value="">${ui("allTypes")}</option>` + types.map(t => `<option value="${esc(t)}">${esc(tr(t))}</option>`).join("");
    $("type").value = state.t; $("free").checked = !!state.free;
    $("chips").innerHTML = [{ id: "", name: ui("all"), en: ui("all") }, ...FIELDS].map(f =>
      `<button class="chip" type="button" data-f="${f.id}" aria-pressed="${f.id === state.f}">${f.id ? `<i class="f-${f.id}"></i>` : ""}${esc(lang === "en" ? f.en : f.name)}</button>`).join("");
    const q = state.q.trim().toLowerCase();
    const list = OPPS.filter(o => (!state.f || o.f === state.f) && (!state.t || o.t === state.t) && (!state.free || isFree(o)) &&
      (!q || [o.name, o.org, o.note, o.who, o.t, o.loc, o.en && Object.values(o.en).join(" ")].join(" ").toLowerCase().includes(q)));
    $("grid").innerHTML = list.length ? list.slice(0, state.limit).map((o, k) => card(o, k)).join("")
      : `<div class="empty">${ui("empty")}</div>`;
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
  $("grid").addEventListener("click", e => {
    const c = e.target.closest(".card"); if (!c || e.target.closest(".card-body")) return;
    if (e.target.closest(".card-tg") || !getSelection().toString()) toggleOpp(c);
  });

  /* ───────────── Research ───────────── */
  const S = window.SCHOOLS || [], byA = {};
  S.forEach(s => { (byA[s.a] ||= { list: [] }).list.push(s); });
  const aName = a => lang === "en" ? (AIMAG_EN[a] || a) : a;
  function renderResearch() {
    $("sch").innerHTML = Object.entries(byA).sort((a, b) => aName(a[0]).localeCompare(aName(b[0]), lang)).map(([a, v]) =>
      `<div><h4>${esc(aName(a))}</h4>${v.list.slice().sort((x, y) => x.s.localeCompare(y.s, "mn", { numeric: true })).map(s => `<p>${esc(s.s)}</p>`).join("")}</div>`).join("");
  }
  const nums = { schools: S.length, opps: OPPS.length };
  document.querySelectorAll("[data-n]").forEach(el => { if (nums[el.dataset.n]) el.textContent = fmt(nums[el.dataset.n]); });

  /* ───────────── Team ───────────── */
  function renderTeam() {
    $("members").innerHTML = (window.TEAM || []).map(m => {
      const name = L(m.name), empty = !name && !m.photo;
      return `<article class="member glass${empty ? " empty-slot" : ""}">
        <div class="ph">${m.photo ? `<img src="${esc(m.photo)}" alt="${esc(name)}">` : `<span class="ghost">${LOGO()}</span>`}</div>
        <div class="m-txt"><h3>${esc(name || (m.photo ? L(m.role) : ui("member")))}</h3>${name || !m.photo ? `<p class="role">${esc(L(m.role) || ui("soon"))}</p>` : ""}
        ${m.bio && L(m.bio) ? `<p class="bio">${esc(L(m.bio))}</p>` : ""}
        ${L(m.quote) ? `<p>“${esc(L(m.quote))}”</p>` : ""}</div></article>`;
    }).join("");
  }

  /* ───────────── Unread-style tiles ───────────── */
  function tileHTML(t) {
    let url = t.url;
    if (t.configKey) url = ((CFG.social || []).find(s => L(s.name) === t.configKey || s.name === t.configKey) || {}).url;
    if (!url) return "";
    const media = t.img ? `<img src="${esc(t.img)}" alt="" loading="lazy">`
      : `<div class="cover ${t.cover || "cv-teal"}">${t.coverMascot ? `<span class="cover-logo">${LOGO()}</span>` : esc(t.coverText || "")}</div>`;
    return `<a class="tile ${t.size || ""}" href="${esc(url)}" target="_blank" rel="noopener" >${media}
      ${t.pill ? `<span class="pill top">${esc(L(t.pill))} ↗</span>` : ""}
      <div class="cap"><span class="cat">${esc(L(t.cat))}</span><h3>${esc(L(t.h))}</h3>${t.meta ? `<span class="meta">${esc(L(t.meta))}</span>` : ""}</div></a>`;
  }
  function renderTiles() {
    $("posts").innerHTML = (window.POSTS || []).map(p => tileHTML({ ...p, pill: "Instagram" })).join("");
    [...$("posts").children].forEach((el, i) => { el.dataset.lb = "posts"; el.dataset.i = i; });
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
    return `<div class="rate" data-rid="${esc(id)}"><span class="rate-btns" role="group" aria-label="${esc(pf.rate)}">${btns}</span>${r.n ? `<span class="rate-avg">${r.avg.toFixed(1)} · ${esc(pf.rated(r.n))}</span>` : ""}</div>`;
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
    if (pfAI.st === "loading") { el.innerHTML = `<div class="pf-ai-head"><h3>${esc(pf.aiTitle)}</h3></div><p class="pf-loading"><span class="spin" aria-hidden="true"></span>${esc(pf.loading)}</p>`; return; }
    if (pfAI.st === "fail" || !pfAI.data) { el.innerHTML = ""; return; }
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
      /* Mongolian universities, offices and programmes first, then the rest */
      const allC = [...p.courses, ...PC.courses.filter(c => !p.courses.some(x => x.n === c.n))];
      const courses = [...allC.filter(c => c.mn), ...allC.filter(c => !c.mn)];
      const col = (h, items) => `<section class="pf-col glass"><h3>${esc(h)}</h3><ul>${items.join("")}</ul></section>`;
      head = `<div class="pf-head"><span class="pf-icon" aria-hidden="true">${p.icon}</span><div><small>${esc(pf.match)}${pfQuery ? " · " + esc(pf.search(pfQuery)) : ""}</small><h3>${esc(L(p.name))}</h3><p>${esc(L(p.why))}</p></div></div>`;
      curated = `<div class="pf-ai-head pf-cur-head"><h3>${esc(pf.curTitle)}</h3><small>${esc(pf.curLead)}</small><a class="pf-opps" href="#opportunities">${esc(pf.open)} →</a></div>
      <div class="pf-cols">
        ${col(pf.ecs, ecs.map(o => pfItem("e", o)))}
        ${col(pf.books, [...p.books.map(b => pfItem("b", b)), ...PC.books.filter(b => !p.books.some(x => x.t === b.t)).map(b => pfItem("b", b))])}
        ${col(pf.courses, courses.map(c => pfItem("c", c)))}
      </div>
      ${more.length ? `<p class="pf-also">${esc(pf.also)} ${more.map(m => `<button type="button" class="chip" data-path="${m.id}">${m.icon} ${esc(L(m.name))}</button>`).join(" ")}</p>` : ""}`;
    }
    out.innerHTML = head + `<div class="pf-cur">` + curated + `</div><div id="pf-ai" class="pf-ai"></div>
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
      </section>`;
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

  function renderAll() { renderNav(); renderHome(); renderOpps(); renderTeam(); renderTiles(); renderSocial(); renderPath(); viewer.refresh(); }

  setTheme(root.dataset.theme === "dark" ? "dark" : "light");
  setLang(lang);
  route();

  // Hero lockup: spread the motto's letters so it is exactly as wide as ENCOMPASS, as on the banner
  (function fitMotto() {
    const name = document.querySelector(".lockup-name"), motto = document.querySelector(".lockup-motto");
    if (!name || !motto) return;
    const fit = () => {
      motto.style.letterSpacing = "0px";
      const want = name.getBoundingClientRect().width, have = motto.scrollWidth, n = motto.textContent.trim().length;
      if (!want || n < 2) return;
      motto.style.letterSpacing = Math.max(0, (want - have) / (n - 1)) + "px";
    };
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    window.addEventListener("resize", () => { clearTimeout(fit.t); fit.t = setTimeout(fit, 120); });
    new MutationObserver(fit).observe(root, { attributes: true, attributeFilter: ["lang"] });
  })();

  // Hero mosaic: the shapes take turns, one at a time, to turn a quarter about their own square
  /* Inner pages: a strip of banner tiles across the top of every tab, a different pattern on each */
  (function tileBands() {
    const C = ["var(--m-navy)", "var(--m-orange)", "var(--m-red)", "var(--m-blue)"];
    const QC = { tl: "M0,0H100A100,100 0 0 1 0,100Z", tr: "M100,0V100A100,100 0 0 1 0,0Z", br: "M100,100H0A100,100 0 0 1 100,0Z", bl: "M0,100V0A100,100 0 0 1 100,100Z" };
    const HC = { b: "M0,100A50,50 0 0 1 100,100Z", t: "M100,0A50,50 0 0 1 0,0Z", l: "M0,0A50,50 0 0 1 0,100Z", r: "M100,100A50,50 0 0 1 100,0Z" };
    const TR = ["0,0 100,0 0,100", "0,0 100,0 100,100", "0,0 0,100 100,100", "100,0 100,100 0,100"];
    document.querySelectorAll(".view:not([data-view=home])").forEach((v, k) => {
      let seed = 7 + k * 101;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const pick = a => a[Math.floor(rnd() * a.length)];
      let out = "", prev = -1, face = -9;
      for (let x = 0; x < 30; x++) {
        let bg; do bg = rnd() < .12 && prev !== 4 ? 4 : Math.floor(rnd() * 4); while (bg === prev); prev = bg;
        const bgc = bg === 4 ? "var(--m-bg)" : C[bg];
        let fg; do fg = Math.floor(rnd() * 4); while (fg === bg);
        const f = C[fg], t = rnd();
        let shape, still = "";
        if (t < .3) shape = `<path d="${pick(Object.values(QC))}" fill="${f}"/>`;
        else if (t < .55) shape = `<path d="${pick(Object.values(HC))}" fill="${f}"/>`;
        else if (t < .75) shape = `<polygon points="${pick(TR)}" fill="${f}"/>`;
        else if (t < .88) { shape = `<circle cx="50" cy="50" r="38" fill="${f}"/>`; still = " still"; }
        else if (t < .94 && bg !== 2 && x - face > 11) { face = x; shape = `<circle cx="50" cy="50" r="42" fill="var(--m-red)"/><circle cx="36" cy="44" r="6" fill="var(--m-navy)"/><circle cx="64" cy="44" r="6" fill="var(--m-navy)"/>`; still = " still"; }
        else shape = `<path d="${pick(Object.values(HC))}" fill="${f}"/>`;
        out += `<g transform="translate(${x * 100 - .4} -.4) scale(1.008)"><rect width="100" height="100" fill="${bgc}"/><g class="r${still}"><rect width="100" height="100" fill="none"/>${shape}</g></g>`;
      }
      v.insertAdjacentHTML("afterbegin", `<svg class="vband" viewBox="0 0 3000 100" preserveAspectRatio="xMinYMid slice" aria-hidden="true" focusable="false">${out}</svg>`);
    });
  })();

  /* One shape at a time turns a quarter in whichever tile picture is on screen (home hero or a tab's strip) */
  (function turnTiles() {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let queue = [], art = null;
    const visible = el => { const r = el.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
    const turn = () => {
      if (document.hidden || still.matches || root.classList.contains("intro-on")) return;
      const now = [...document.querySelectorAll(".hero-art, .vband")].find(visible);
      if (!now) return;
      if (now !== art) { art = now; queue = []; }
      if (!queue.length) queue = [...art.querySelectorAll(".r:not(.still)")].filter(visible).sort(() => Math.random() - .5);
      const el = queue.pop(); if (!el) return;
      const a = (+el.dataset.a || 0) + (Math.random() < .5 ? 90 : -90);
      el.dataset.a = a; el.style.transform = `rotate(${a}deg)`;
    };
    setTimeout(() => setInterval(turn, 1100), 1800);
  })();
}
