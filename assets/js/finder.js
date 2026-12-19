// Замаа ол: (1) хариулт бүрт AI / хайлтын системээр ном, судалгааны өгүүлэл, сургалт олно,
// (2) зочид өөрсдөө ном, боломж, сургалт санал болгоно (нэргүй).
(() => {
  const use = n => (window.claude && typeof window.claude.use === "function") ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  const str = (v, max) => typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
  const https = u => { const s = str(u, 400); return /^https:\/\/[^\s"'<>]+$/i.test(s) ? s : ""; };

  /* ───────────── AI / хайлтын систем ───────────── */
  async function ai(goal, lang, hint, signal) {
    const sample = await use("sample");
    if (!sample) return null;
    let web = false;
    try { const lim = await sample.limits(); web = !!(lim && lim.webSearch); } catch (e) {}
    const L = lang === "en" ? "English" : "Mongolian (Cyrillic)";
    const prompt = `You help high-school students in Mongolia plan their future. A student wrote their goal:
"""${goal}"""
${hint ? `It seems closest to the field: ${hint}.` : ""}
Recommend things that fit THIS goal specifically.
Return only JSON of this shape:
{"field": string,
 "books": [{"title": string, "author": string, "why": string}],
 "papers": [{"title": string, "authors": string, "year": number, "url": string, "why": string}],
 "resources": [{"name": string, "url": string, "why": string}]}
Rules:
- 5 books, 4 research papers, 5 resources.
- Only real items that exist. If you are not sure something is real, leave it out.
- Papers: real, readable for a motivated teenager, ideally open access; "url" must be an https DOI link (https://doi.org/...) or the paper's https page.
- Resources: courses, academies, programmes, competitions or communities a student in Mongolia can actually join (online or in Mongolia); "url" must be https.
- Put Mongolia first: Mongolian universities, government offices, programmes, competitions, clubs and Mongolian-language materials that really exist, then international ones a student in Mongolia can use online.
- "field" and every "why" (one short sentence) are written in ${L}. Keep titles and names in their original language.`;
    const v = await sample.json(prompt, { webSearch: web, modelTier: "default", signal });
    return { src: web ? "ai-web" : "ai", ...clean(v) };
  }
  function clean(v) {
    const o = v && typeof v === "object" ? v : {};
    const arr = a => Array.isArray(a) ? a.slice(0, 8) : [];
    return {
      field: str(o.field, 80),
      books: arr(o.books).map(b => ({ title: str(b && b.title, 160), by: str(b && b.author, 120), why: str(b && b.why, 240), url: "https://openlibrary.org/search?q=" + encodeURIComponent(str(b && b.title, 160) + " " + str(b && b.author, 120)) })).filter(b => b.title),
      papers: arr(o.papers).map(p => ({ title: str(p && p.title, 220), by: str(p && p.authors, 160), year: Number.isInteger(p && p.year) ? p.year : "", url: https(p && p.url), why: str(p && p.why, 240) })).filter(p => p.title),
      resources: arr(o.resources).map(r => ({ title: str(r && r.name, 160), url: https(r && r.url), why: str(r && r.why, 240) })).filter(r => r.title)
    };
  }
  // AI ажиллахгүй үед: Open Library (ном), OpenAlex (судалгааны өгүүлэл)
  async function search(q, signal) {
    const get = async url => { const r = await fetch(url, { signal }); if (!r.ok) throw new Error(r.status); return r.json(); };
    const [ol, oa] = await Promise.allSettled([
      get(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=6&fields=title,author_name,first_publish_year,key`),
      get(`https://api.openalex.org/works?search=${encodeURIComponent(q)}&per-page=5&sort=cited_by_count:desc&filter=is_oa:true&select=display_name,publication_year,doi,authorships,open_access`)
    ]);
    const books = ol.status === "fulfilled" ? (ol.value.docs || []).map(d => ({ title: str(d.title, 160), by: str((d.author_name || []).slice(0, 2).join(", "), 120),
      year: Number.isInteger(d.first_publish_year) ? d.first_publish_year : "", why: "", url: typeof d.key === "string" && /^\/works\/OL\w+$/.test(d.key) ? "https://openlibrary.org" + d.key : "" })).filter(b => b.title) : [];
    const papers = oa.status === "fulfilled" ? (oa.value.results || []).map(w => ({ title: str(w.display_name, 220),
      by: str((w.authorships || []).slice(0, 3).map(a => a && a.author && a.author.display_name).filter(Boolean).join(", "), 160),
      year: Number.isInteger(w.publication_year) ? w.publication_year : "", url: https(w.doi) || https(w.open_access && w.open_access.oa_url), why: "" })).filter(p => p.title) : [];
    if (!books.length && !papers.length) return null;
    return { src: "search", field: "", books, papers, resources: [] };
  }
  async function find(goal, lang, hint, searchQ, signal) {
    try { const r = await ai(goal, lang, hint, signal); if (r && (r.books.length || r.papers.length || r.resources.length)) return r; }
    catch (e) { if (signal && signal.aborted) throw e; }
    try { return await search(searchQ, signal); } catch (e) { if (signal && signal.aborted) throw e; return null; }
  }

  /* ───────────── Зочдын санал (нэргүй) ───────────── */
  const KINDS = ["book", "paper", "opp", "course"], KEY = "enc-suggest";
  let items = [], local = [], mode = "local", ready = false, canWrite = true, isOwner = false, uid = null, db = null;
  const subs = new Set(), emit = () => subs.forEach(f => { try { f(); } catch (e) {} });
  try { local = JSON.parse(localStorage.getItem(KEY) || "[]"); if (!Array.isArray(local)) local = []; } catch (e) { local = []; }
  const valid = x => x && typeof x === "object" && KINDS.includes(x.kind) && str(x.title, 160) && str(x.id, 40);
  const norm = (x, owner) => ({ id: str(x.id, 40), kind: x.kind, title: str(x.title, 160), by: str(x.by, 120), url: https(x.url), path: str(x.path, 20), note: str(x.note, 280), owner });
  let mine = [];
  async function init() {
    const [d, user] = await Promise.all([use("db"), use("user")]);
    if (!d || !user) { items = local.filter(valid).map(x => norm(x, "me")); emit(); return; }
    try {
      uid = await user.id(); if (!uid) throw 0;
      isOwner = !!(await user.isOwner());
      if ((await user.can("data.write")) === false) canWrite = false;
      db = d; mode = "shared"; emit();
      db.collection("suggestions").onSnapshot(snap => {
        const all = [];
        snap.docs.forEach(doc => { const list = (doc.data() || {}).items; if (Array.isArray(list)) list.slice(0, 60).filter(valid).forEach(x => all.push(norm(x, doc.id === uid ? "me" : doc.id))); });
        const me = snap.docs.find(x => x.id === uid);
        if (!snap.metadata.fromCache) { ready = true; mine = me && Array.isArray((me.data() || {}).items) ? me.data().items.filter(valid).map(x => ({ ...x })) : []; }
        items = all; emit();
      }, () => { mode = "local"; items = local.filter(valid).map(x => norm(x, "me")); emit(); });
    } catch (e) { mode = "local"; items = local.filter(valid).map(x => norm(x, "me")); emit(); }
  }
  let writing = Promise.resolve();
  function add(x) {
    const it = { id: Math.random().toString(36).slice(2, 12), kind: KINDS.includes(x.kind) ? x.kind : "book", title: str(x.title, 160), by: str(x.by, 120), url: https(x.url), path: str(x.path, 20), note: str(x.note, 280), at: new Date().toISOString().slice(0, 10) };
    if (!it.title) return Promise.reject(new Error("title"));
    if (mode === "shared" && ready && canWrite) {
      mine = [...mine, it].slice(-40);
      const body = { items: mine.map(m => ({ ...m })) };
      writing = writing.then(() => db.doc("suggestions/" + uid).set(body)).catch(e => { if (e && e.code === "invalid_argument") canWrite = false; throw e; });
      return writing;
    }
    local = [...local, it].slice(-40);
    try { localStorage.setItem(KEY, JSON.stringify(local)); } catch (e) {}
    if (mode !== "shared") { items = local.map(x => norm(x, "me")); emit(); }
    return Promise.resolve("local");
  }
  function remove(item) {
    if (item.owner === "me" && mode !== "shared") {
      local = local.filter(x => x.id !== item.id); try { localStorage.setItem(KEY, JSON.stringify(local)); } catch (e) {}
      items = local.map(x => norm(x, "me")); emit(); return Promise.resolve();
    }
    if (!db) return Promise.resolve();
    if (item.owner === "me") { mine = mine.filter(x => x.id !== item.id); return (writing = writing.then(() => db.doc("suggestions/" + uid).set({ items: mine.map(m => ({ ...m })) }))); }
    if (!isOwner) return Promise.resolve();
    // Эзэмшигч зохисгүй саналыг устгана
    const ref = db.doc("suggestions/" + item.owner);
    return ref.get().then(s => { const list = (s.exists && Array.isArray((s.data() || {}).items)) ? s.data().items.filter(x => x && x.id !== item.id).map(x => ({ ...x })) : []; return ref.set({ items: list }); });
  }
  setTimeout(init, 0);
  window.Finder = { find };
  window.Suggest = {
    list: path => items.filter(x => !path || x.path === path || x.path === "any"),
    add, remove, on: f => subs.add(f),
    get shared() { return mode === "shared" && canWrite; }, get isOwner() { return isOwner; }
  };
})();
