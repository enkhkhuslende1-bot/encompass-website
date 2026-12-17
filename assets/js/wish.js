// Хүслийн худаг: зоос дээр хүслээ бичээд худаг руу шиднэ → асуултаар саадаа олно →
// сануулгын төрлөө сонгоно → (хүсвэл) имэйл үлдээнэ → 30 хоногийн сануулгыг календарьт нэмнэ.
// Хүсэл зөвхөн энэ төхөөрөмж дээр хадгалагдана. Имэйл үлдээвэл л ENCOMPASS багт (зөвхөн эзэмшигч, редактор) харагдана.
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lang = () => (window.ENC && window.ENC.lang) || "mn";
  const T = (mn, en) => lang() === "en" ? en : mn;
  const use = n => (window.claude && typeof window.claude.use === "function") ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  const str = (v, max) => typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
  const KEY = "enc-wish";
  const load = () => { try { const w = JSON.parse(localStorage.getItem(KEY) || "null"); return w && w.wish ? w : null; } catch (e) { return null; } };
  const save = w => { try { localStorage.setItem(KEY, JSON.stringify(w)); } catch (e) {} };

  /* ───────── Саад (blockers) ───────── */
  const B = {
    money:   { icon: "🪙", mn: "Мөнгө", en: "Money",
      d: ["Хүсэлд чинь зардал гарах бөгөөд одоохондоо мөнгө чинь хүрэлцэхгүй байгаа юм шиг байна. Үнэгүй хувилбар, тэтгэлэг, багахан хуримтлал эндээс эхэлнэ.", "This wish costs something, and money feels short right now. Free versions, scholarships and small savings are where you start."] },
    time:    { icon: "⏳", mn: "Цаг хугацаа", en: "Time",
      d: ["Хүсэл чинь тодорхой ч өдөр чинь дүүрэн байна. Өдөрт 15 минут ч гэсэн тогтмол гаргавал хангалттай.", "You know what you want, but your days are full. Fifteen steady minutes a day is enough to begin."] },
    habit:   { icon: "🔁", mn: "Тууштай байдал", en: "Consistency",
      d: ["Эхлэх нь чамд амархан, үргэлжлүүлэх нь хэцүү. Жижиг, өдөр бүрийн алхам, сануулга хамгийн их тусална.", "Starting is easy for you; keeping going is the hard part. Small daily steps and reminders will help most."] },
    skill:   { icon: "🧠", mn: "Мэдлэг, ур чадвар", en: "Know-how",
      d: ["Юу хүсэж байгаагаа мэдэж байгаа ч яаж хийхээ хараахан сураагүй байна. Нэг ном, нэг сургалт, нэг жижиг туршилтаас эхэл.", "You know what you want but not yet how to do it. One book, one course and one small try will get you moving."] },
    fear:    { icon: "🦊", mn: "Өөртөө итгэх итгэл", en: "Confidence",
      d: ["Чамайг зогсоож буй зүйл бол \"би чадахгүй байх\" гэсэн бодол. Чи бодсоноосоо илүү бэлэн байна. Эхний алхам нь жижиг байхад л болно.", "What stops you is the thought \"I'm not good enough yet\". You are more ready than you think, and the first step can be tiny."] },
    people:  { icon: "🤝", mn: "Дэмжлэг, хүрээлэл", en: "Support",
      d: ["Ойр хавьд чинь энэ замаар явсан хүн цөөхөн байна. Зөвлөгч, ижил сонирхолтой найз, клуб олох нь гол түлхүүр.", "Few people around you have walked this path. Finding a mentor, a friend with the same goal or a club is the key."] },
    clarity: { icon: "🧭", mn: "Тодорхой төлөвлөгөө", en: "A clear plan",
      d: ["Хүсэл чинь том ч хаанаас эхлэхээ мэдэхгүй байна. Түүнийг жижиг, тодорхой алхмуудад хуваахад бүх зүйл амар болно.", "Your wish is big but you are not sure where to begin. Breaking it into small, clear steps makes everything easier."] }
  };
  /* ───────── Асуултууд ───────── */
  const Q = [
    { q: ["Энэ хүслээ бодоход хамгийн түрүүнд юу санаа зовоодог вэ?", "When you picture this wish, what is your first worry?"],
      a: [[["Үнэтэй байх", "It costs too much"], { money: 2 }], [["Хаанаас эхлэхээ мэдэхгүй", "I don't know where to start"], { clarity: 2 }],
          [["Дундуур нь орхих вий", "I'll give up halfway"], { habit: 2 }], [["Би хангалттай сайн биш", "I'm not good enough yet"], { fear: 2 }], [["Цаг алга", "I don't have time"], { time: 2 }]] },
    { q: ["Үүнийг өмнө нь хэдэн удаа эхлүүлж байсан бэ?", "How many times have you started on this before?"],
      a: [[["Хэзээ ч, энэ шинэ санаа", "Never, it's new"], { clarity: 1 }], [["Хэд хэдэн удаа, тэгээд зогссон", "A few times, then I stopped"], { habit: 2 }],
          [["Одоо хийж байна", "I'm working on it now"], { skill: 1 }], [["Байнга хойш тавьдаг", "I keep putting it off"], { fear: 1, habit: 1 }]] },
    { q: ["Өнөөдөр энэ хүсэлдээ 300,000₮ авбал юу өөрчлөгдөх вэ?", "If you got ₮300,000 (about $90) for this wish today, what would change?"],
      a: [[["Бүх зүйл! Шууд эхэлнэ", "Everything! I'd start right away"], { money: 3 }], [["Бага зэрэг тусална", "It would help a little"], { money: 1 }],
          [["Тийм ч их өөрчлөгдөхгүй", "Not much, honestly"], { skill: 1, clarity: 1 }]] },
    { q: ["Хүрээллээс чинь хэн нь үүнийг хийж чаддаг вэ?", "Who around you knows how to do this?"],
      a: [[["Хэн ч үгүй", "No one"], { people: 2 }], [["Нэг хүн бий, гэхдээ асууж зүрхлээгүй", "Someone, but I haven't asked"], { fear: 1, people: 1 }],
          [["Надад тусалдаг хүн бий", "Someone already helps me"], {}]] },
    { q: ["Аль нь чамтай хамгийн их таарч байна?", "Which sounds most like you?"],
      a: [[["Намайг замаас гаргахгүй байх хүн хэрэгтэй", "I need someone to keep me on track"], { habit: 1, people: 1 }], [["Яаж хийхийг сурах хэрэгтэй", "I need to learn how"], { skill: 2 }],
          [["Тодорхой төлөвлөгөө хэрэгтэй", "I need a clear plan"], { clarity: 2 }], [["Өөртөө итгэх хэрэгтэй", "I need to believe I can"], { fear: 2 }], [["Илүү их цаг хэрэгтэй", "I need more hours in the day"], { time: 2 }]] },
    { q: ["Утсаа нээхэд хамгийн түрүүнд юу хийдэг вэ?", "What do you do first when you pick up your phone?"],
      a: [[["Сошиалаа гүйлгэнэ", "Scroll social media"], { habit: 1, time: 1 }], [["Мессеж хариулна", "Answer messages"], { time: 1 }],
          [["Ямар нэг зүйл сурна, уншина", "Learn or read something"], { skill: 1 }], [["Хийх зүйлсийн жагсаалтаа харна", "Check my to-do list"], {}]] },
    { q: ["Хэзээ гэхэд биелээсэй гэж хүсэж байна?", "When would you like this wish to come true?"], key: "when",
      a: [[["Энэ долоо хоногт", "This week"], {}, "week"], [["Энэ жил", "This year"], {}, "year"], [["Хэзээ нэгэн цагт", "Someday"], { clarity: 1 }, "someday"]] }
  ];
  /* ───────── Сануулгын загварууд (AI ажиллахгүй үед) ───────── */
  const W = w => `“${w}”`;
  const TPL = {
    want: [
      [w => `Өнөөдөр ч гэсэн чиний хүсэл хэвээрээ: ${W(w)}. Битгий март.`, w => `Your wish still stands today: ${W(w)}. Don't forget it.`],
      [w => `${W(w)} гэдэг чинь чамд яагаад чухал вэ? Нэг өгүүлбэрээр бичээд үз.`, w => `Why does ${W(w)} matter to you? Write it down in one sentence.`],
      [w => `Чи худагт ${W(w)} гэсэн зоос шидсэн. Түүнийг биелүүлэх хүн бол чи өөрөө.`, w => `You tossed a coin for ${W(w)}. The one who makes it real is you.`],
      [w => `Өнөө өглөө ${W(w)}-ийг бодоод нэг удаа инээмсэглээрэй.`, w => `Think of ${W(w)} this morning and smile once.`],
      [w => `Том хүсэл ч, жижиг хүсэл ч адилхан үнэ цэнэтэй. ${W(w)} — чиний хүсэл.`, w => `Big wish or small, it counts. ${W(w)} is yours.`]
    ],
    could: [
      [w => `Төсөөл: ${W(w)} биелчихсэн. Өглөө сэрээд хамгийн түрүүнд юу мэдрэх вэ?`, w => `Picture it: ${W(w)} has come true. What's the first thing you feel when you wake up?`],
      [w => `Чи үүнийг биелүүлчихээд дүү нартаа яаж хийснээ ярьж байна гэж төсөөл.`, w => `Imagine telling younger students how you made ${W(w)} happen.`],
      [w => `Өдөр бүрийн жижиг алхмууд чинь нийлээд ${W(w)} болж байна. Нэг жилийн дараах өөрийгөө хар.`, w => `All your small steps are adding up to ${W(w)}. See yourself a year from now.`],
      [w => `${W(w)} биелэхэд чамаас болж хэн баярлах вэ? Тэр хүний царайг төсөөл.`, w => `Who will be proud of you when ${W(w)} comes true? Picture their face.`],
      [w => `Чи үүнийг аль хэдийн хийж чадах хүн. ${W(w)} бол зүгээр л цаг хугацааны асуудал.`, w => `You are already someone who can do this. ${W(w)} is only a matter of time.`]
    ],
    todo: {
      money: [["Өнөөдөр хүслийнхээ үнэгүй эсвэл хямд хувилбарыг хай.", "Today, look for a free or cheaper version of your wish."], ["Энэ долоо хоногт хэдэн төгрөг хуримтлуулахаа шийд.", "Decide how much you will save this week."], ["Тэтгэлэг эсвэл тусламжийн нэг хөтөлбөр олоод тэмдэглэ.", "Find one scholarship or support programme and note it."], ["Өнөөдөр нэг шаардлагагүй зардлаа алгас.", "Skip one unneeded expense today."], ["Нэг жижиг орлогын санаа бич: хичээл заах, зарах, туслах.", "Write one small way to earn: tutoring, selling, helping."]],
      time: [["Өнөөдөр хүсэлдээ 15 минут гарга. Таймер тавь.", "Give your wish 15 minutes today. Set a timer."], ["Маргаашийнхаа хуваарьт нэг цагийг тэмдэглэ.", "Block one slot in tomorrow's schedule."], ["Цаг их иддэг нэг зүйлээ өнөөдөр 30 минутаар багасга.", "Cut 30 minutes from one time-eater today."], ["Унтахаасаа өмнө маргаашийн хамгийн чухал нэг ажлаа бич.", "Before bed, write tomorrow's single most important task."], ["Хүсэлтэйгээ холбоотой нэг ажлыг 5 минутад хийгээд дуусга.", "Finish one 5-minute task linked to your wish."]],
      habit: [["Өнөөдөр хамгийн жижиг алхмаа хий. Нэг л зүйл.", "Do the tiniest step today. Just one thing."], ["Хуанли дээр өнөөдрийг тэмдэглэ. Гинжээ бүү тасал.", "Mark today on your calendar. Don't break the chain."], ["Өдрийн 10 аяга ус уу. Жижиг амлалтаа биелүүл.", "Drink 10 glasses of water today. Keep a small promise."], ["Хүслээ нэг найздаа хэлээд долоо хоног бүр асуулга.", "Tell one friend your wish and ask them to check on you weekly."], ["Өчигдрийн хийснээ 1 минутаар илүү давт.", "Repeat yesterday's step, one minute longer."]],
      skill: [["Хүсэлтэйгээ холбоотой нэг видео хичээл үз.", "Watch one lesson video about your wish."], ["\"Замаа ол\" хэсгээс нэг ном сонгоод 10 хуудас унш.", "Pick a book on the \"Find your path\" page and read 10 pages."], ["Өнөөдөр сурсан нэг зүйлээ өөрийн үгээр бич.", "Write one thing you learned today in your own words."], ["Жижиг туршилт хий: алдах нь ч сургамж.", "Try a small experiment. Mistakes count as learning."], ["Чамаас нэг алхам түрүүлсэн хүнээс нэг асуулт асуу.", "Ask one question to someone a step ahead of you."]],
      fear: [["Өнөөдөр чадсан нэг зүйлээ бич.", "Write down one thing you did well today."], ["Айдас төрүүлдэг ч жижигхэн нэг алхам хий.", "Take one small step that feels a little scary."], ["\"Би чадна, учир нь…\" гэж эхэлсэн 3 өгүүлбэр бич.", "Write 3 sentences that start with \"I can, because…\"."], ["Хүслээ чангаар нэг удаа хэлээд үз.", "Say your wish out loud once."], ["Алдааг сурах арга гэж үзээд өнөөдөр нэгийг зориуд хий.", "Treat a mistake as practice and make one on purpose."]],
      people: [["Энэ замаар явсан нэг хүнийг олоод дага.", "Find and follow one person who has walked this path."], ["Хүсэлтэйгээ холбоотой клуб, бүлэгт нэгд.", "Join a club or group linked to your wish."], ["Багш эсвэл ахлах ангийнханаасаа зөвлөгөө асуу.", "Ask a teacher or an older student for advice."], ["Ижил хүсэлтэй найзтайгаа хамт эхлэх төлөвлөгөө гарга.", "Plan to start together with a friend who wants the same."], ["\"Боломжууд\" хэсгээс нэг хөтөлбөр сонгоод өргөдлийн хугацааг тэмдэглэ.", "Pick a programme on the \"Opportunities\" page and note its deadline."]],
      clarity: [["Хүслээ 3 жижиг алхамд хуваа.", "Break your wish into 3 small steps."], ["\"Биелсэн\" гэж юуг хэлэх вэ? Нэг өгүүлбэрээр тодорхойл.", "Define what \"done\" looks like in one sentence."], ["Эхний алхмаа энэ долоо хоногийн аль өдөр хийхээ шийд.", "Choose which day this week you'll take the first step."], ["Хүслээ биелүүлсэн хүний түүхийг нэгийг унш.", "Read one story of someone who did what you wish for."], ["Өнөөдөр нэг асуулт хариул: \"Надад яг юу хэрэгтэй вэ?\"", "Answer one question today: \"What exactly do I need?\""]]
    }
  };
  const tplMsgs = (wish, top) => {
    const k = lang() === "en" ? 1 : 0;
    return { want: TPL.want.map(f => f[k](wish)), could: TPL.could.map(f => f[k](wish)),
      todo: [...TPL.todo[top], ...TPL.todo.habit.filter(() => top !== "habit").slice(0, 2)].map(x => x[k]), steps: TPL.todo[top].slice(0, 3).map(x => x[k]), books: [] };
  };
  async function aiMsgs(wish, top, when) {
    const sample = await use("sample"); if (!sample) return null;
    const L = lang() === "en" ? "English" : "Mongolian (Cyrillic)";
    const v = await sample.json(`A teenager in Mongolia made this wish: """${wish}"""
A short quiz suggests the main thing in the way is: ${B[top].en}. They want it: ${when || "someday"}.
Write encouraging, concrete, kind reminder messages for them, in ${L}. Use "you". Keep each under 160 characters. No emojis.
Return only JSON: {"want": [7 strings reminding them what they wish for and why it matters],
"could": [7 strings helping them vividly picture life after the wish came true, present tense, e.g. "You've read so many books, and now you use that knowledge to open doors for yourself."],
"todo": [7 small, specific actions for one day each, matched to the wish and to the blocker; e.g. "Drink 10 glasses of water today."],
"steps": [3 first steps for this week],
"books": [3 real books that fit this wish: {"title": string, "author": string, "why": string}]}
Only recommend books that really exist.`, { modelTier: "default" });
    const arr = (a, n) => Array.isArray(a) ? a.map(x => str(x, 220)).filter(Boolean).slice(0, n) : [];
    const o = v && typeof v === "object" ? v : {};
    const m = { want: arr(o.want, 7), could: arr(o.could, 7), todo: arr(o.todo, 7), steps: arr(o.steps, 3),
      books: (Array.isArray(o.books) ? o.books : []).slice(0, 3).map(b => ({ title: str(b && b.title, 160), by: str(b && b.author, 120), why: str(b && b.why, 220) })).filter(b => b.title) };
    return m.want.length && m.could.length && m.todo.length ? m : null;
  }
  // Номын санал: AI байхгүй бол "Замаа ол"-ын жагсаалтаас
  function pathBooks(wish) {
    const t = " " + wish.toLowerCase() + " ", P = window.PATHS || [];
    const p = P.find(x => x.kw.some(k => t.includes(k.trim()))) || null;
    const list = [...(p ? p.books : []), ...((window.PATH_COMMON || {}).books || [])];
    return list.slice(0, 3).map(b => ({ title: b.t, by: b.a, why: "" }));
  }

  /* ───────── Өнөөдрийн сануулга ───────── */
  const TYPES = ["want", "could", "todo"];
  const dayIdx = w => Math.max(0, Math.floor((Date.now() - (w.created || Date.now())) / 864e5));
  function messageFor(w, d) {
    const type = w.pref === "mix" ? TYPES[d % 3] : w.pref;
    const list = (w.msgs && w.msgs[type]) || [];
    return { type, text: list.length ? list[Math.floor((w.pref === "mix" ? d / 3 : d)) % list.length] : "" };
  }
  const TYPE_LABEL = { want: ["Чиний хүсэл", "What you want"], could: ["Чамд юу бий болох вэ", "What you could have"], todo: ["Өнөөдөр хийх зүйл", "What to do today"], mix: ["Бүгдийг ээлжлэн", "All three, one a day"] };

  /* ───────── Календарь (.ics) ───────── */
  function ics(w) {
    const pad = n => String(n).padStart(2, "0");
    const escI = s => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    const fold = line => { const out = []; let cur = "", bytes = 0; for (const ch of line) { const b = new TextEncoder().encode(ch).length; if (bytes + b > 73) { out.push(cur); cur = " " + ch; bytes = 1 + b; } else { cur += ch; bytes += b; } } out.push(cur); return out.join("\r\n"); };
    const now = new Date(), stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ENCOMPASS//Wishing Well//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:ENCOMPASS " + T("Хүслийн худаг", "Wishing Well")];
    const start = Math.max(dayIdx(w), 0) + 1;
    for (let i = 0; i < 30; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 + i, 8, 0, 0);
      const ds = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T080000`;
      const de = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T081500`;
      const m = messageFor(w, start + i), label = TYPE_LABEL[m.type][lang() === "en" ? 1 : 0];
      const rd = window.Reading.reading(w, localDate(d), lang());
      let desc = (rd.sign ? rd.sign + "\n\n" : "") + T("Хий: ", "Do: ") + rd.dos.join(", ") + "\n" + T("Бүү хий: ", "Don't: ") + rd.donts.join(", ") +
        "\n\n" + label + ": " + m.text + "\n\n" + T("Таны хүсэл: ", "Your wish: ") + w.wish;
      if (w.booksOn && w.books && w.books.length && i % 7 === 6) { const b = w.books[Math.floor(i / 7) % w.books.length]; desc += "\n\n" + T("Энэ долоо хоногийн ном: ", "Book of the week: ") + b.title + (b.by ? " — " + b.by : ""); }
      lines.push("BEGIN:VEVENT", `UID:wish-${w.created}-${i}@encompass`, `DTSTAMP:${stamp}`, `DTSTART:${ds}`, `DTEND:${de}`,
        fold("SUMMARY:" + escI("✨ " + rd.head)), fold("DESCRIPTION:" + escI(desc)),
        "BEGIN:VALARM", "ACTION:DISPLAY", fold("DESCRIPTION:" + escI(rd.head)), "TRIGGER:PT0M", "END:VALARM", "END:VEVENT");
    }
    lines.push("END:VCALENDAR");
    return lines.join("\r\n") + "\r\n";
  }
  async function downloadIcs(w, msgEl) {
    const data = ics(w), filename = "encompass-wish-reminders.ics";
    const dl = await use("downloads");
    if (dl) { try { await dl.save({ filename, data }); msgEl.textContent = T("Файлаа нээгээд календарьтаа нэмээрэй.", "Open the file to add it to your calendar."); return; } catch (e) { /* fall through */ } }
    try {
      const url = URL.createObjectURL(new Blob([data], { type: "text/calendar" }));
      const a = Object.assign(document.createElement("a"), { href: url, download: filename }); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      msgEl.textContent = T("Файлаа нээгээд календарьтаа нэмээрэй.", "Open the file to add it to your calendar.");
    } catch (e) { msgEl.textContent = T("Татаж авч чадсангүй.", "The download didn't work."); }
  }

  /* ───────── Имэйл (зөвхөн ENCOMPASS баг харна) ───────── */
  // config.js-д wishApi байвал Supabase функц руу илгээнэ (баталгаажуулах имэйл очно); үгүй бол claude.ai-ийн өгөгдлийн сан руу.
  const API = () => String((window.ENC_CONFIG && window.ENC_CONFIG.wishApi) || "").replace(/\/+$/, "");
  async function post(path, body) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
    try {
      const r = await fetch(API() + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal });
      let data = null; try { data = await r.json(); } catch (e) {}
      return { status: r.status, data: data || {} };
    } finally { clearTimeout(timer); }
  }
  async function saveRemote(w, hp) {
    if (API()) {
      const R = window.Reading, base = R.ubDate(w.created), days = [];
      for (let i = 1; i <= 31; i++) { const rd = R.reading(w, R.addDays(base, i), w.lang), m = messageFor(w, i); days.push({ ...rd, type: m.type, text: m.text }); }
      const r = await post("/subscribe", { email: w.email, wish: w.wish, blocker: w.top, pref: w.pref, books: !!w.booksOn, lang: w.lang,
        signs: R.label(w, w.lang), days,
        msgs: { want: w.msgs.want, could: w.msgs.could, todo: w.msgs.todo }, bookList: w.books || [], website: hp || "" });
      return r.status === 200 && r.data.ok ? "sent" : r.status === 429 ? "busy" : "local";
    }
    const [db, user] = await Promise.all([use("db"), use("user")]);
    if (!db || !user) return "local";
    const uid = await user.id(); if (!uid) return "local";
    if ((await user.can("data.write")) === false) return "local";
    await db.doc("wishes/" + uid).set({ email: w.email, wish: w.wish, blocker: w.top, pref: w.pref, books: !!w.booksOn, lang: w.lang,
      created: new Date(w.created).toISOString(), msgs: { want: w.msgs.want, could: w.msgs.could, todo: w.msgs.todo }, bookList: w.books || [] });
    return "team";
  }

  /* ───────── Имэйл дэх холбоос: баталгаажуулах / зогсоох ───────── */
  // Холбоос дарахад шууд биш, товч дарсны дараа л хүсэлт илгээнэ (имэйлийн шүүлтүүр холбоосыг өөрөө нээдэг).
  let link = null;
  (() => {
    const q = new URLSearchParams(location.search), kind = q.get("wish"), t = q.get("t");
    if ((kind === "confirm" || kind === "stop") && t) {
      link = { kind, t, state: "ready" };
      try { history.replaceState(null, "", location.pathname + (location.hash || "#wish")); } catch (e) {}
    }
  })();
  const LINK = {
    confirm: { title: ["Сануулгаа эхлүүлэх үү?", "Start your reminders?"], body: ["Товч дээр дарвал маргаашаас эхлэн өглөө бүр 8:00-д имэйл ирнэ.", "Tap the button and an email will arrive every morning at 8:00, starting tomorrow."],
      btn: ["Сануулгаа эхлүүлэх", "Start my reminders"], ok: ["Баталгаажлаа! Маргааш өглөө 8:00-д анхны сануулга ирнэ. ✨", "You're in! Your first reminder arrives tomorrow at 8:00. ✨"],
      gone: ["Энэ холбоос аль хэдийн ашиглагдсан, эсвэл 48 цагийн хугацаа нь дууссан байна. Хүслээ дахин хүсээд шинэ холбоос аваарай.", "This link was already used or has expired (after 48 hours). Make your wish again to get a new link."] },
    stop: { title: ["Сануулгаа зогсоох уу?", "Stop your reminders?"], body: ["Зогсоовол таны хүсэл, имэйлийг жагсаалтаас устгана.", "Stopping deletes your wish and email from our list."],
      btn: ["Сануулгыг зогсоох", "Stop my reminders"], ok: ["Зогслоо. Таны хүсэл, имэйлийг устгалаа.", "Done. Your wish and email have been deleted."], gone: ["", ""] },
    err: ["Одоохондоо холбогдож чадсангүй. Түр хүлээгээд дахин оролдоорой.", "We couldn't reach the server. Wait a moment and try again."],
    off: ["Имэйл сануулга энэ хуудсанд тохируулагдаагүй байна.", "Email reminders aren't set up on this page."]
  };
  function renderLink() {
    const root = $("wish-app"); if (!root) return;
    let box = $("wish-link");
    if (!link) { if (box) box.remove(); return; }
    if (!box) { box = Object.assign(document.createElement("div"), { id: "wish-link", className: "wish-link glass" }); box.setAttribute("role", "status"); root.parentNode.insertBefore(box, root); }
    const k = lang() === "en" ? 1 : 0, L = LINK[link.kind], s = link.state;
    const text = !API() ? LINK.off[k] : s === "ok" ? L.ok[k] : s === "gone" ? L.gone[k] : s === "err" ? LINK.err[k] : L.body[k];
    const showBtn = API() && (s === "ready" || s === "err" || s === "busy");
    box.innerHTML = `<h3>${esc(L.title[k])}</h3><p>${esc(text)}</p>
      <p class="wish-row">${showBtn ? `<button class="btn${link.kind === "confirm" ? " hot" : ""}" type="button" id="wish-link-go"${s === "busy" ? " disabled" : ""}>${esc(s === "busy" ? T("Түр хүлээнэ үү…", "One moment…") : L.btn[k])}</button>` : ""}
      ${s === "ready" || s === "busy" ? "" : `<button class="btn ghost small" type="button" id="wish-link-x">${esc(T("Хаах", "Close"))}</button>`}</p>`;
    const go = $("wish-link-go"); if (go) go.addEventListener("click", linkGo);
    const x = $("wish-link-x"); if (x) x.addEventListener("click", () => { link = null; renderLink(); });
  }
  async function linkGo() {
    link.state = "busy"; renderLink();
    let r = null; try { r = await post(link.kind === "confirm" ? "/confirm" : "/unsubscribe", { t: link.t }); } catch (e) { r = null; }
    link.state = r && r.status === 200 && r.data.ok ? "ok" : r && (r.status === 404 || r.status === 400) ? "gone" : "err";
    if (link.state === "ok" && link.kind === "stop") { const w = load(); if (w && w.emailState) { delete w.emailState; save(w); } }
    renderLink();
  }

  /* ───────── Дэлгэц ───────── */
  let st = { step: "write", wish: "", qi: 0, scores: {}, when: "", top: "", msgs: null, aiState: "idle" };
  const coinBack = txt => `<div class="coin-face coin-back"><span>${esc(txt || T("Хүслээ энд бич…", "Write your wish…"))}</span></div>`;
  function stageHTML() {
    return `<div class="well-stage" id="well-stage">
      <img class="well-img" src="assets/img/wish/well.jpg" alt="${esc(T("Зоосоор дүүрсэн чулуун худаг", "A stone wishing well full of coins"))}">
      <div class="coin" id="coin" aria-hidden="true"><div class="coin-in"><img class="coin-face coin-front" src="assets/img/wish/coin.png" alt="">${coinBack(st.wish)}</div></div>
      <div class="well-fx" id="well-fx" aria-hidden="true"></div>
    </div>`;
  }
  function todayCard(w) {
    const k = lang() === "en" ? 1 : 0, today = localDate(), m = messageFor(w, dayIdx(w)), rd = window.Reading.reading(w, today, lang());
    const signs = window.Reading.label(w, lang()), done = (w.done || []).includes(today), n = streak(w);
    const dots = Array.from({ length: 7 }, (_, i) => { const d = localDate(new Date(Date.now() - (6 - i) * 864e5)); return `<i class="${(w.done || []).includes(d) ? "on" : ""}${i === 6 ? " now" : ""}"></i>`; }).join("");
    return `<article class="wish-today glass" id="wish-today">
      <div class="rd-top"><small>${esc(T("Өнөөдөр чамд", "Today for you"))}</small>${signs ? `<span class="rd-signs">${esc(signs)}</span>` : ""}</div>
      <p class="wish-today-msg">${esc(rd.head)}</p>
      ${rd.sign ? `<p class="rd-sign">${esc(rd.sign)}</p>` : ""}
      <ul class="rd-areas">${rd.areas.map(a => `<li class="lv${a.lv}"><b>${esc(a.name)}</b><span>${esc(a.level)}</span></li>`).join("")}</ul>
      <div class="rd-dd"><div><h4>${esc(T("Хий", "Do"))}</h4><ul>${rd.dos.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div><h4>${esc(T("Бүү хий", "Don't"))}</h4><ul>${rd.donts.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></div>
      <div class="rd-wish"><small>${esc(TYPE_LABEL[m.type][k])}</small><p>${esc(m.text)}</p><p class="wish-today-wish">${esc(T("Таны хүсэл: ", "Your wish: "))}<b>${esc(w.wish)}</b></p></div>
      <div class="rd-streak"><button class="btn small${done ? " is-done" : " hot"}" type="button" id="wish-did" aria-pressed="${done}">${done ? "✓ " + esc(T("Өнөөдөр хийлээ", "Done for today")) : esc(T("Өнөөдрийн алхмаа хийлээ", "I did today's step"))}</button>
        <span class="rd-dots" aria-hidden="true">${dots}</span><b>${n ? esc(T(`${n} өдөр дараалан 🔥`, `${n}-day streak 🔥`)) : esc(T("Цуваагаа эхлүүл", "Start your streak"))}</b></div>
    </article>`;
  }
  function localDate(d = new Date()) { const p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; }
  function streak(w) {
    const set = new Set(w.done || []); let n = 0, t = Date.now();
    if (!set.has(localDate(new Date(t)))) t -= 864e5; // today not ticked yet: count up to yesterday
    while (set.has(localDate(new Date(t)))) { n++; t -= 864e5; }
    return n;
  }
  // Төрсөн өдөр → орд, жилийн амьтан. Төрсөн өдрийг зөвхөн энэ төхөөрөмж дээр хадгална.
  function signFields(bday, year) {
    return `<div class="wish-signs"><label class="wish-email"><span>${esc(T("Төрсөн өдөр (өдрийн уншлагад)", "Birthday (for your daily reading)"))}</span>
        <input type="date" name="bday" min="1950-01-01" max="${localDate()}" value="${esc(bday || "")}"></label>
      <label class="wish-email" data-yr hidden><span>${esc(T("Жилийн амьтан", "Year animal"))}</span><select name="byear"></select></label>
      <p class="wish-small" data-chip></p></div>`;
  }
  function wireSigns(f, year) {
    const inp = f.bday, sel = f.byear, wrap = f.querySelector("[data-yr]"), chip = f.querySelector("[data-chip]"), R = window.Reading;
    const upd = keep => {
      const p = R.profileFrom(inp.value);
      if (!p) { wrap.hidden = true; chip.textContent = T("Заавал биш. Зөвхөн орд, жилийн амьтныг тань ашиглана.", "Optional. Only your sign and year animal are used."); return; }
      const opts = [p.year]; if (p.earlyYear) opts.push(p.year - 1);
      const cur = keep && opts.includes(+sel.value) ? +sel.value : (year && opts.includes(year) ? year : p.year);
      sel.innerHTML = opts.map((y, i) => `<option value="${y}"${y === cur ? " selected" : ""}>${esc(R.yearName(y, lang()))}${lang() === "en" ? " year" : " жил"}${i ? esc(T(" (Цагаан сараас өмнө төрсөн бол)", " (if born before Tsagaan Sar)")) : ""}</option>`).join("");
      wrap.hidden = opts.length < 2;
      chip.textContent = R.label({ sun: p.sun, year: cur }, lang());
    };
    inp.addEventListener("change", () => upd(false)); inp.addEventListener("input", () => upd(false)); sel.addEventListener("change", () => upd(true));
    upd(true);
  }
  function readSigns(f) {
    const p = window.Reading.profileFrom(f.bday.value);
    return p ? { bday: f.bday.value, sun: p.sun, year: +(f.byear.value || p.year) } : { bday: "", sun: "", year: 0 };
  }
  let render = function () {
    const root = $("wish-app"); if (!root) return;
    const saved = load();
    if (st.step === "write" && saved && !st.fresh) { st.step = "done"; st.saved = saved; }
    if (st.step === "write") {
      root.innerHTML = `<div class="wish-grid">${stageHTML()}
        <form class="wish-form glass" id="wish-form">
          <label for="wish-in"><b>${esc(T("Зоосон дээр хүслээ бич", "Write your wish on the coin"))}</b><small>${esc(T("Том ч бай, жижиг ч бай: ерөнхийлөгч болох эсвэл нарны тос авах.", "Big or small: becoming president, or just buying sunscreen."))}</small></label>
          <textarea id="wish-in" maxlength="120" rows="3" placeholder="${esc(T("Би … хүсэж байна", "I wish…"))}">${esc(st.wish)}</textarea>
          <div class="wish-row"><span class="wish-count" id="wish-count">${st.wish.length}/120</span><button class="btn hot" type="submit" id="toss">${esc(T("Зоосоо шидэх", "Toss the coin"))} 🪙</button></div>
          <p class="wish-priv">${esc(T("Хүсэл чинь зөвхөн энэ төхөөрөмж дээр хадгалагдана.", "Your wish stays on this device."))}</p>
        </form></div>`;
      const inp = $("wish-in"), coin = $("coin");
      inp.addEventListener("input", () => { st.wish = inp.value; $("wish-count").textContent = inp.value.length + "/120"; coin.querySelector(".coin-back span").textContent = inp.value || T("Хүслээ энд бич…", "Write your wish…"); coin.classList.toggle("show-back", !!inp.value.trim()); fit(); });
      inp.addEventListener("focus", () => coin.classList.add("show-back"));
      coin.classList.toggle("show-back", !!st.wish.trim()); fit();
      $("wish-form").addEventListener("submit", e => { e.preventDefault(); const v = str(inp.value, 120); if (!v) { inp.focus(); return; } st.wish = v; toss(); });
      return;
    }
    if (st.step === "quiz") {
      const q = Q[st.qi];
      root.innerHTML = `<div class="wish-quiz glass">
        <div class="wish-prog">${Q.map((_, i) => `<i class="${i < st.qi ? "done" : i === st.qi ? "on" : ""}"></i>`).join("")}</div>
        <small>${esc(T("Юу саад болж байна вэ?", "What's in the way?"))} · ${st.qi + 1} / ${Q.length}</small>
        <h3>${esc(q.q[lang() === "en" ? 1 : 0])}</h3>
        <div class="wish-opts">${q.a.map((o, i) => `<button type="button" class="wish-opt" data-opt="${i}">${esc(o[0][lang() === "en" ? 1 : 0])}</button>`).join("")}</div>
        ${st.qi ? `<button type="button" class="linkish wish-back" id="wish-back">← ${esc(T("Буцах", "Back"))}</button>` : ""}
      </div>`;
      root.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => answer(+b.dataset.opt)));
      const bk = $("wish-back"); if (bk) bk.addEventListener("click", () => { st.qi--; st.hist.pop(); recount(); render(); });
      root.querySelector(".wish-opt").focus({ preventScroll: true });
      return;
    }
    if (st.step === "result") {
      const b = B[st.top], k = lang() === "en" ? 1 : 0, m = st.msgs || tplMsgs(st.wish, st.top);
      root.innerHTML = `<div class="wish-result">
        <article class="wish-block glass"><small>${esc(T("Чамайг зогсоож буй зүйл", "What's in the way"))}</small>
          <h3><span aria-hidden="true">${b.icon}</span> ${esc(b[lang()])}</h3><p>${esc(b.d[k])}</p>
          <h4>${esc(T("Энэ долоо хоногийн эхний алхмууд", "First steps this week"))}</h4>
          <ol class="wish-steps">${m.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
          ${st.aiState === "loading" ? `<p class="wish-ai">${esc(T("Таны хүсэлд тохирсон сануулгуудыг бэлдэж байна…", "Writing reminders made for your wish…"))}</p>` : ""}
        </article>
        <form class="wish-prefs glass" id="wish-prefs">
          <h3>${esc(T("Ямар сануулга авмаар байна?", "Which reminders would you like?"))}</h3>
          <div class="wish-choices">${["mix", "want", "could", "todo"].map(t => `<label class="wish-choice"><input type="radio" name="pref" value="${t}"${t === "mix" ? " checked" : ""}><span><b>${esc(TYPE_LABEL[t][k])}</b><small>${esc(PREF_HINT[t][k])}</small></span></label>`).join("")}</div>
          ${signFields(st.bday, st.byear)}
          <label class="check"><input type="checkbox" name="books" checked> <span>${esc(T("Номын санал ч бас илгээгээрэй", "Also send me book recommendations"))}</span></label>
          <label class="wish-email"><span>${esc(T("Имэйл (заавал биш)", "Email (optional)"))}</span><input type="email" name="email" maxlength="200" autocomplete="email" placeholder="name@example.com"></label>
          <label class="check small"><input type="checkbox" name="consent"> <span>${esc(T("Миний имэйл, хүслийг ENCOMPASS баг сануулга илгээхэд ашиглахыг зөвшөөрч байна. Үүнийг зөвхөн баг харна.", "I agree that the ENCOMPASS team may use my email and wish to send me reminders. Only the team can see them."))}</span></label>
          <label class="wish-hp" aria-hidden="true">Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label>
          <div class="wish-row"><button class="btn" type="submit">${esc(T("Хүслээ хадгалах", "Save my wish"))} ✨</button><span id="wish-msg" role="status"></span></div>
        </form></div>`;
      $("wish-prefs").addEventListener("submit", finish); wireSigns($("wish-prefs"), st.byear);
      return;
    }
    if (st.step === "done") {
      const w = st.saved || load(); if (!w) { st.step = "write"; render(); return; }
      const k = lang() === "en" ? 1 : 0;
      root.innerHTML = `<div class="wish-done">
        <div class="wish-done-top">${todayCard(w)}
          <div class="wish-cal glass"><h3>${esc(T("Өдөр бүр сануулга ав", "Get a reminder every day"))}</h3>
            <p>${esc(T("Дараагийн 30 хоногийн сануулгыг (өглөө бүр 8:00) утас, компьютерийнхоо календарьт нэмээрэй.", "Add the next 30 days of reminders (8:00 every morning) to your phone or computer calendar."))}</p>
            <button class="btn" type="button" id="wish-ics">${esc(T("Календарьт нэмэх", "Add to my calendar"))} 📅</button><p class="wish-small" id="wish-ics-msg" role="status"></p>
            ${w.emailState ? `<p class="wish-small">${esc(EMAIL_STATE[w.emailState][k])}</p>` : ""}
            <details class="wish-signs-edit"${w.sun ? "" : " open"}><summary>${esc(w.sun ? T("Миний орд", "My signs") : T("Төрсөн өдрөө нэмж уншлагаа хувийн болго", "Add your birthday for a personal reading"))}</summary>
              <form id="wish-signs-form">${signFields(w.bday, w.year)}<button class="btn small" type="submit">${esc(T("Хадгалах", "Save"))}</button></form></details></div></div>
        ${w.booksOn && w.books && w.books.length ? `<div class="wish-books"><h3>${esc(T("Чамд зориулсан ном", "Books for your wish"))}</h3><ul>${w.books.map(b => `<li class="glass"><a href="https://openlibrary.org/search?q=${encodeURIComponent(b.title + " " + (b.by || ""))}" target="_blank" rel="noopener"><b>${esc(b.title)}</b> ↗</a>${b.by ? `<small>${esc(b.by)}</small>` : ""}${b.why ? `<p>${esc(b.why)}</p>` : ""}</li>`).join("")}</ul></div>` : ""}
        <p class="wish-again"><button class="btn ghost small" type="button" id="wish-new">${esc(T("Шинэ хүсэл хүсэх", "Make a new wish"))}</button> <a class="btn ghost small" href="#path">${esc(T("Замаа олох", "Find your path"))} →</a></p>
      </div>`;
      $("wish-ics").addEventListener("click", () => downloadIcs(w, $("wish-ics-msg")));
      $("wish-did").addEventListener("click", () => {
        const t = localDate(), d = new Set(w.done || []); d.has(t) ? d.delete(t) : d.add(t);
        w.done = [...d].sort().slice(-400); save(w); st.saved = w; render();
        const b = $("wish-did"); if (b) b.focus({ preventScroll: true });
      });
      const sf = $("wish-signs-form"); wireSigns(sf, w.year);
      sf.addEventListener("submit", e => { e.preventDefault(); Object.assign(w, readSigns(sf)); save(w); st.saved = w; render(); });
      $("wish-new").addEventListener("click", () => { st = { step: "write", wish: "", qi: 0, scores: {}, when: "", top: "", msgs: null, aiState: "idle", fresh: true }; render(); });
    }
  }
  const PREF_HINT = { mix: ["Өдөр бүр ээлжилнэ: хүсэл → ирээдүй → хийх зүйл", "Rotates daily: your wish → your future → today's task"], want: ["Хүслээ, яагаад чухлыг нь сануулна", "Reminds you what you wish for and why"],
    could: ["Биелсэн өдрөө төсөөлөхөд тусална", "Helps you picture life once it comes true"], todo: ["Өдөр бүр нэг жижиг даалгавар", "One small task each day"] };
  const EMAIL_STATE = { team: ["Имэйлийг тань ENCOMPASS багт хүргэлээ.", "Your email was passed to the ENCOMPASS team."],
    sent: ["Имэйлээ шалгаад, баталгаажуулах холбоос дээр дарна уу (48 цагийн дотор). Тэгвэл өглөө бүр 8:00-д сануулга ирнэ. Spam хавтсаа ч шалгаарай.", "Check your inbox and tap the confirmation link within 48 hours. Then a reminder arrives every morning at 8:00. Check your spam folder too."],
    busy: ["Яг одоо олон хүсэлт ирсэн байна. Хэсэг хугацааны дараа дахин оролдоорой, эсвэл календарийн сануулгыг ашиглаарай.", "Lots of wishes are arriving right now. Try again later, or use the calendar reminders."], local: ["Имэйлийг тань энд хадгалж чадсангүй. Календарийн сануулгыг ашиглаарай.", "We couldn't save your email here. Use the calendar reminders instead."] };
  function fit() {
    const s = document.querySelector("#coin .coin-back span"); if (!s) return;
    const n = (s.textContent || "").length; s.style.fontSize = n > 80 ? "0.78em" : n > 45 ? "0.95em" : n > 20 ? "1.15em" : "1.4em";
  }
  function toss() {
    const coin = $("coin"), stage = $("well-stage"), fx = $("well-fx");
    document.getElementById("toss").disabled = true;
    coin.classList.add("show-back");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const done = () => { st.step = "quiz"; st.qi = 0; st.scores = {}; st.hist = []; render(); $("wish-app").scrollIntoView({ behavior: "smooth", block: "start" }); };
    if (reduce) { setTimeout(done, 300); return; }
    // зоос эргэлдэж худгийн ус руу унана
    const sr = stage.getBoundingClientRect(), cr = coin.getBoundingClientRect();
    const tx = sr.left + sr.width * .555 - (cr.left + cr.width / 2), ty = sr.top + sr.height * .46 - (cr.top + cr.height / 2);
    coin.style.setProperty("--tx", tx + "px"); coin.style.setProperty("--ty", ty + "px");
    coin.classList.add("tossing");
    setTimeout(() => {
      coin.classList.add("gone");
      fx.innerHTML = `<i class="ripple"></i><i class="ripple r2"></i><i class="ripple r3"></i>` + Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2 + Math.random() * .3, d = 60 + Math.random() * 170;
        return `<b class="burst" style="--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d * .7 - 40).toFixed(0)}px;--r:${(Math.random() * 360).toFixed(0)}deg;--s:${(.6 + Math.random() * .9).toFixed(2)};--c:${i % 3 ? "#f6c731" : "#f4a3c4"};animation-delay:${(Math.random() * .15).toFixed(2)}s">★</b>`;
      }).join("") + `<p class="well-say">${esc(T("Хүсэл чинь худагт унлаа ✨", "Your wish is in the well ✨"))}</p>`;
    }, 1500);
    setTimeout(done, 3300);
  }
  function recount() {
    st.scores = {}; st.when = "";
    (st.hist || []).forEach((oi, qi) => { const o = Q[qi].a[oi]; Object.entries(o[1]).forEach(([k, v]) => st.scores[k] = (st.scores[k] || 0) + v); if (o[2]) st.when = o[2]; });
  }
  function answer(i) {
    st.hist = st.hist || []; st.hist[st.qi] = i; st.hist.length = st.qi + 1; recount();
    if (st.qi < Q.length - 1) { st.qi++; render(); return; }
    const order = ["habit", "clarity", "skill", "fear", "money", "time", "people"];
    st.top = order.reduce((best, k) => (st.scores[k] || 0) > (st.scores[best] || 0) ? k : best, order[0]);
    st.msgs = tplMsgs(st.wish, st.top); st.aiState = "loading"; st.step = "result"; render();
    const key = st.wish + st.top;
    aiMsgs(st.wish, st.top, st.when).then(m => { if (m && st.step === "result" && st.wish + st.top === key) st.msgs = m; }).catch(() => {})
      .finally(() => { if (st.step === "result" && st.wish + st.top === key) { st.aiState = "done"; const f = $("wish-prefs"); const keep = f ? new FormData(f) : null; render(); if (keep) restore(keep); } });
  }
  function restore(fd) {
    const f = $("wish-prefs"); if (!f) return;
    f.querySelectorAll("[name=pref]").forEach(r => r.checked = r.value === fd.get("pref"));
    f.books.checked = fd.get("books") === "on"; f.email.value = fd.get("email") || ""; f.consent.checked = fd.get("consent") === "on";
    f.bday.value = fd.get("bday") || ""; wireSigns(f, +fd.get("byear") || 0);
  }
  async function finish(e) {
    e.preventDefault();
    const f = e.target, msg = $("wish-msg"), email = str(f.email.value, 200);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = T("Имэйл хаяг буруу байна.", "That email doesn't look right."); return; }
    if (email && !f.consent.checked) { msg.textContent = T("Имэйлээр сануулга авахын тулд зөвшөөрлийн нүдийг чагтална уу.", "Tick the consent box to get email reminders."); return; }
    const m = st.msgs || tplMsgs(st.wish, st.top);
    const w = { wish: st.wish, top: st.top, when: st.when, pref: f.pref.value, booksOn: f.books.checked, lang: lang(), created: Date.now(), ...readSigns(f), done: [],
      msgs: { want: m.want, could: m.could, todo: m.todo }, books: m.books && m.books.length ? m.books : pathBooks(st.wish) };
    f.querySelector("button[type=submit]").disabled = true;
    if (email) {
      msg.textContent = T("Хадгалж байна…", "Saving…");
      let state = "local"; try { state = await saveRemote({ ...w, email }, f.website ? f.website.value : ""); } catch (err) { state = "local"; }
      w.emailState = state;
    }
    save(w); st.saved = w; st.step = "done"; render();
    $("wish-app").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  // Нүүр хуудасны "Өнөөдөр чамд" мөр
  function renderTeaser() {
    const el = $("today-teaser"); if (!el) return;
    const w = load();
    if (!w) {
      el.innerHTML = `<small>${esc(T("Өдрийн уншлага", "Your daily reading"))}</small><b>${esc(T("Хүслээ худагт шидээд өдөр бүр зөвхөн чамд зориулсан уншлага, сануулга аваарай.", "Toss a wish into the well and get a reading made just for you, every day."))}</b><span>${esc(T("Худаг руу", "To the well"))} →</span>`;
      return;
    }
    const rd = window.Reading.reading(w, localDate(), lang()), signs = window.Reading.label(w, lang()), n = streak(w), done = (w.done || []).includes(localDate());
    el.innerHTML = `<small>${esc(T("Өнөөдөр чамд", "Today for you"))}${signs ? " · " + esc(signs) : ""}</small><b>${esc(rd.head)}</b>
      <span>${done ? "✓ " + esc(T("Өнөөдөр хийлээ", "Done today")) : esc(T("Уншлагаа нээх", "Open your reading"))}${n ? ` · ${esc(T(`${n} өдөр дараалан`, `${n}-day streak`))} 🔥` : ""} →</span>`;
  }
  const _render = render;
  render = function () { _render(); renderTeaser(); };
  window.renderWish = () => { renderLink(); render(); };
  renderLink();
  render();
})();
