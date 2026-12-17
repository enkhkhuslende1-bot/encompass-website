// Нэргүй үнэлгээ (1–5 од). Нэр хадгалахгүй, зөвхөн дундажийг харуулна.
// claude.ai дээр: бүх зочдын үнэлгээ нийтийн мэдээллийн санд (ratings/<зочны нууц id>) хадгалагдана.
// Бусад газар (жишээ нь GitHub Pages): үнэлгээ тухайн төхөөрөмжид л хадгалагдана.
window.Ratings = (() => {
  const KEY = "enc-ratings";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } };
  const local = read();
  const valid = v => Number.isInteger(v) && v >= 1 && v <= 5;
  let mode = "local";            // "local" | "shared"
  let canWrite = true, ready = false, doc = null, mine = { ...local }, agg = {}, note = "";
  let writing = Promise.resolve();
  const subs = new Set();
  const emit = () => subs.forEach(f => { try { f(); } catch (e) {} });

  function recompute(docs) {
    agg = {};
    docs.forEach(d => {
      const items = (d.data() || {}).items;
      if (!items || typeof items !== "object") return;
      for (const [k, v] of Object.entries(items)) if (valid(v)) { (agg[k] ||= { sum: 0, n: 0 }); agg[k].sum += v; agg[k].n++; }
    });
  }

  async function init() {
    if (!window.claude || typeof window.claude.use !== "function") return;
    try {
      const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
      if (!db || !user) return;
      const uid = await user.id();
      if (!uid) return;
      const w = await user.can("data.write");
      if (w === false) canWrite = false;
      doc = db.doc("ratings/" + uid);
      mode = "shared"; emit();
      const timer = setTimeout(() => { if (!ready) { note = "slow"; emit(); } }, 10000);
      db.collection("ratings").onSnapshot(snap => {
        recompute(snap.docs);
        const me = snap.docs.find(d => d.id === uid);
        if (!snap.metadata.fromCache) {
          if (!ready) {
            ready = true; clearTimeout(timer); note = "";
            const stored = me ? { ...((me.data() || {}).items || {}) } : {};
            // Энэ төхөөрөмжид өмнө нь өгсөн үнэлгээг нэг удаа нийтийн санд нэмнэ
            const merged = { ...local, ...stored };
            mine = merged;
            if (canWrite && Object.keys(local).some(k => stored[k] !== local[k])) save();
          } else if (me) mine = { ...((me.data() || {}).items || {}) };
        }
        emit();
      }, () => { clearTimeout(timer); mode = "local"; mine = { ...local, ...mine }; emit(); });
    } catch (e) { mode = "local"; emit(); }
  }

  function save() {
    const body = { items: { ...mine } };
    writing = writing.then(() => doc.set(body)).catch(e => {
      if (e && e.code === "invalid_argument") canWrite = false;
      note = "fail"; Object.assign(local, mine); persistLocal(); emit();
    });
  }
  const persistLocal = () => { try { localStorage.setItem(KEY, JSON.stringify(local)); } catch (e) {} };

  function rate(id, v) {
    if (!valid(v)) return;
    mine[id] = v; local[id] = v; persistLocal();
    if (mode === "shared" && ready && canWrite && doc) save();
    else if (mode === "shared" && !canWrite) note = "fail";
    emit();
  }

  function get(id) {
    if (mode === "shared" && ready) { const a = agg[id] || { sum: 0, n: 0 }; return { avg: a.n ? a.sum / a.n : 0, n: a.n, mine: mine[id] || 0 }; }
    const m = mine[id] || 0; // зөвхөн энэ төхөөрөмжийн үнэлгээ
    return { avg: m, n: m ? 1 : 0, mine: m };
  }

  setTimeout(init, 0);
  return { get, rate, on: f => subs.add(f), get mode() { return mode; }, get note() { return note; }, get canShare() { return mode === "shared" && canWrite; } };
})();
