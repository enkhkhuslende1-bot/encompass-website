// Өдрийн уншлага: төрсөн өдрөөс орд (баруун зурхай) ба жилийн амьтан, махбодыг гаргаад
// хүсэл, саад тотгортой нь хослуулж өдөр бүр өөр, гэхдээ тухайн хүнд тогтмол уншлага үүсгэнэ.
// Daily reading: sun sign + Mongolian year animal/element from a birthday, mixed with the wish and blocker.
// Same person + same date → same reading (seeded), so the site, the email and the calendar agree.
(() => {
  /* ───────── Орд / Sun signs ───────── */
  const SUN = [
    { k: "aries", sym: "♈\uFE0E", mn: "Хонины орд", en: "Aries", from: [3, 21], t: ["бусад бодож дуусахаас өмнө чи эхэлчихдэг", "you start before others finish thinking"] },
    { k: "taurus", sym: "♉\uFE0E", mn: "Үхрийн орд", en: "Taurus", from: [4, 20], t: ["чи бууж өгөхгүйгээрээ ялдаг", "you win by not quitting"] },
    { k: "gemini", sym: "♊\uFE0E", mn: "Ихрийн орд", en: "Gemini", from: [5, 21], t: ["сониуч зан чинь чиний хөдөлгүүр", "your curiosity is your engine"] },
    { k: "cancer", sym: "♋\uFE0E", mn: "Мэлхийн орд", en: "Cancer", from: [6, 21], t: ["чи хайртай хүмүүсийнхээ төлөө хамгийн сайн ажилладаг", "you work best for the people you care about"] },
    { k: "leo", sym: "♌\uFE0E", mn: "Арслангийн орд", en: "Leo", from: [7, 23], t: ["чи оролдож буйгаа харуулахдаа хамгийн их гэрэлтдэг", "you shine brightest when you're seen trying"] },
    { k: "virgo", sym: "♍\uFE0E", mn: "Охины орд", en: "Virgo", from: [8, 23], t: ["нарийн зүйлс бол чиний супер хүч", "details are your superpower"] },
    { k: "libra", sym: "♎\uFE0E", mn: "Жинлүүрийн орд", en: "Libra", from: [9, 23], t: ["тэнцвэртэй үедээ чи хамгийн тунгалаг боддог", "you think most clearly when things feel balanced"] },
    { k: "scorpio", sym: "♏\uFE0E", mn: "Хилэнцийн орд", en: "Scorpio", from: [10, 23], t: ["чи хэний ч бодсоноос гүн рүү ордог", "you go deeper than anyone expects"] },
    { k: "sagittarius", sym: "♐\uFE0E", mn: "Нумын орд", en: "Sagittarius", from: [11, 22], t: ["чи шинэ газар очиж байж өсдөг", "you grow by going somewhere new"] },
    { k: "capricorn", sym: "♑\uFE0E", mn: "Матарын орд", en: "Capricorn", from: [12, 22], t: ["чи удаан бүтээдэг ч бүтээсэн чинь удаан тогтдог", "you build slowly, and what you build lasts"] },
    { k: "aquarius", sym: "♒\uFE0E", mn: "Хумхын орд", en: "Aquarius", from: [1, 20], t: ["чиний сонин санаанууд л хамгийн хэрэгтэй нь байдаг", "your odd ideas are the useful ones"] },
    { k: "pisces", sym: "♓\uFE0E", mn: "Загасны орд", en: "Pisces", from: [2, 19], t: ["бусдын анзаараагүйг чи мэдэрдэг", "you feel what others miss"] }
  ];
  /* ───────── Жилийн амьтан / Year animals (rat = 0) ───────── */
  const ANIMAL = [
    { k: "rat", mn: "хулгана", attr: "хулгана", en: "Rat", t: ["боломжийг хурдан олж хардаг", "quick to spot a chance"] },
    { k: "ox", mn: "үхэр", attr: "үхэр", en: "Ox", t: ["бусад яарах үед тайван, тогтвортой", "steady while others rush"] },
    { k: "tiger", mn: "бар", attr: "бар", en: "Tiger", t: ["шинэ орчинд зоригтой", "brave in new places"] },
    { k: "rabbit", mn: "туулай", attr: "туулай", en: "Rabbit", t: ["эелдэг, болгоомжтой", "kind and careful"] },
    { k: "dragon", mn: "луу", attr: "луу", en: "Dragon", t: ["том төлөвлөгөө, түүнээс ч том эрч хүч", "big plans and even bigger energy"] },
    { k: "snake", mn: "могой", attr: "могой", en: "Snake", t: ["хөдлөхөөсөө өмнө сайн боддог", "thinks it through before moving"] },
    { k: "horse", mn: "морь", attr: "морин", en: "Horse", t: ["хөдөлгөөнд байхдаа хамгийн аз жаргалтай", "happiest in motion"] },
    { k: "sheep", mn: "хонь", attr: "хонин", en: "Sheep", t: ["бүтээлч, зөөлөн", "creative and gentle"] },
    { k: "monkey", mn: "бич", attr: "бичин", en: "Monkey", t: ["сэргэлэн, асуудал шийдэгч", "a clever problem-solver"] },
    { k: "rooster", mn: "тахиа", attr: "тахиа", en: "Rooster", t: ["шударга, цэгцтэй", "honest and organised"] },
    { k: "dog", mn: "нохой", attr: "нохой", en: "Dog", t: ["хүмүүс, зорилгодоо үнэнч", "loyal to people and goals"] },
    { k: "pig", mn: "гахай", attr: "гахай", en: "Pig", t: ["өгөөмөр, бууж өгдөггүй", "generous and never gives up"] }
  ];
  // Махбод: оны сүүлийн цифрээр. Тэгш он: цагаан, хар…; сондгой он: цагаагчин, харагчин…
  const ELEMENT = [
    { k: "metal", c: ["цагаан", "цагаагчин"], en: "Metal" }, { k: "water", c: ["хар", "харагчин"], en: "Water" },
    { k: "wood", c: ["хөх", "хөхөгчин"], en: "Wood" }, { k: "fire", c: ["улаан", "улаагчин"], en: "Fire" }, { k: "earth", c: ["шар", "шарагчин"], en: "Earth" }
  ];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function sunOf(month, day) {
    // the sign whose start date is the latest one on or before (month, day)
    let best = SUN.find(s => s.k === "capricorn");
    let bestKey = -1;
    for (const s of SUN) { const key = s.from[0] * 100 + s.from[1]; if (key <= month * 100 + day && key > bestKey) { best = s; bestKey = key; } }
    return best;
  }
  const animalIdx = year => (((year - 4) % 12) + 12) % 12;
  // Profile from "YYYY-MM-DD". The year animal follows the Gregorian year; people born before
  // Tsagaan Sar (late Jan to Feb) may belong to the previous year, so the page lets them switch.
  function profileFrom(dateStr, useYear) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || ""); if (!m) return null;
    const y = +m[1], mo = +m[2], d = +m[3]; if (y < 1900 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    const year = useYear || y;
    return { sun: sunOf(mo, d).k, year, earlyYear: mo <= 2 && !useYear };
  }
  function yearName(year, lang) {
    const a = ANIMAL[animalIdx(year)], e = ELEMENT[Math.floor((((year % 10) + 10) % 10) / 2)], odd = year % 2 !== 0;
    return lang === "en" ? `${e.en} ${a.en}` : `${cap(e.c[odd ? 1 : 0])} ${a.attr}`;
  }
  const sunInfo = k => SUN.find(s => s.k === k) || null;
  const animalOf = year => ANIMAL[animalIdx(year)];
  function label(p, lang) {
    if (!p) return "";
    const s = sunInfo(p.sun), parts = [];
    if (s) parts.push(`${s.sym} ${lang === "en" ? s.en : s.mn}`);
    if (p.year) parts.push(lang === "en" ? `${yearName(p.year, "en")} year` : `${yearName(p.year, "mn")} жил`);
    return parts.join(" · ");
  }

  /* ───────── Үгийн сан / Text banks ───────── */
  const HEAD = [
    ["Хийх гэж буйгаа хэн нэгэнд хэл. Нууц төлөвлөгөө ургадаггүй.", "Tell someone what you're about to do. Secret plans don't grow."],
    ["Чамд илүү их урам биш, илүү жижиг эхний алхам хэрэгтэй.", "You don't need more motivation. You need a smaller first step."],
    ["Өнөөдөр бүгдийн бодож буй асуултыг асуусан хүн ялна.", "Today rewards whoever asks the question everyone is thinking."],
    ["Нэг ажлаа дуусгаад дараагийнхаа эхлүүл.", "Finish one thing before you start another."],
    ["Ирээдүйн чи өнөө орой 9 цагт юу хийхийг чинь харж байна.", "Your future self is watching what you do at 9 tonight."],
    ["Өнөөдөр бүх зүйлд хариу өгөх албагүй. Харин зорилгодоо өг.", "Not everything needs a reply today. Your goal does."],
    ["Өнөөдөр харьцуулалт чанга дуугарна. Дууг нь багасга.", "Comparison is loud today. Turn it down."],
    ["Төлөвлөгөөний уйтгартай хувилбар нь л ажилладаг.", "The boring version of the plan is the one that works."],
    ["Чи хараахан асуугаагүй хэн нэгэн \"тийм\" гэх байсан.", "Someone you haven't asked yet would say yes."],
    ["Олны өмнө анхлан суралцагч байхыг өөртөө зөвшөөр.", "You're allowed to be a beginner in public."],
    ["Амралт бол төлөвлөгөөний нэг хэсэг, түүнээс завсарлага биш.", "Rest is part of the plan, not a break from it."],
    ["Өнөөдөр эхлэхэд тохиромжтой. Даваа гарагийг бүү хүлээ.", "Today is good for starting. Don't wait for a Monday."],
    ["Чиний хүссэн хаалга түгжээтэй биш, зүгээр л хүнд.", "The door you want isn't locked. It's just heavy."],
    ["Бичиж тэмдэглэ. Санах ой чинь төлөвлөгч биш.", "Write it down. Your memory is not a planner."],
    ["Оролдлогын тухай арван бичлэгээс нэг оролдлого илүү ихийг заана.", "One try teaches more than ten videos about trying."],
    ["Өглөөгөө хамгаал. Үлдсэн өдрийг тэр шийднэ.", "Protect your morning. It decides the rest."],
    ["Өнөөдөр хурдаас чанар чухал.", "Today, quality beats speed."],
    ["Боломжийн мэдээг групптээ хамгийн түрүүнд хуваалцдаг найз нь бай.", "Be the friend who brings the opportunity to the group chat."],
    ["Өнөөдрийн \"үгүй\" бол шийдвэр биш, мэдээлэл.", "A no today is information, not a verdict."],
    ["Нэг жижиг булан цэгцэл. Толгой чинь дагаад цэгцэрнэ.", "Tidy one small space. Your head will follow."],
    ["Эргэлзээ чинь хэлж байгаагаас чи илүү ойрхон байна.", "You're closer than your doubts say."],
    ["Бага ярьж, ажлаа хий.", "Say less. Do the thing."],
    ["Бэлэн болсон гэж бодохоосоо өмнө санал хүс.", "Ask for feedback before you feel ready for it."],
    ["Эрч хүч чинь төсөв. Зорилготойгоор зарцуул.", "Your energy is a budget. Spend it on purpose."],
    ["Өчигдрийн сайн дадлаа давт. Гол нууц ердөө л энэ.", "Repeat yesterday's good habit. That's the whole trick."],
    ["Өнөөдөр тав тухаас илүү зориг ялна.", "Today favours courage over comfort."],
    ["Өнөөдөр итгэлтэй байхаас илүү сониуч байх нь чамайг хол авч явна.", "Today, curiosity takes you further than certainty."],
    ["Анхаарал сарниулдаг нэг зүйлээ устга. Тэр зайг хоосон үлдээ.", "Delete one distraction. Leave the space empty."],
    ["Төлөвлөгөөгөө өөрчилж болно. Харин зогсож болохгүй.", "You can change the plan. You can't stop moving."],
    ["Хуваалцахаас айж буй зүйл чинь хэн нэгэнд хэрэгтэй байна.", "Someone needs the thing you're scared to share."],
    ["Жижиг, төгс бус ахиц ч ахиц хэвээр.", "Small, messy progress still counts."],
    ["Утас чинь хүсэхээс эрт унт.", "Go to bed earlier than your phone wants you to."],
    ["Арван хуудас унш. Дараа нь цааш унших эсэхээ шийд.", "Read ten pages. Then decide if you want more."],
    ["Зоригтой байхын тулд чанга байх албагүй.", "You don't have to be loud to be brave."],
    ["Өнөөдөр хэцүү ч зөв сонголтоо хий.", "Today, pick the harder right option."],
    ["Хүсэл чинь хэтэрхий том биш. Алхам чинь л том байж магадгүй.", "Your wish isn't too big. Your step might be."]
  ];
  const DO = [
    ["Эрт босох", "Early alarms"], ["Номын сан", "Libraries"], ["Дахин асуух", "Asking twice"], ["Ус", "Water"], ["Жагсаалт", "Lists"],
    ["Удаан алхах", "Long walks"], ["Цаасан тэмдэглэл", "Paper notes"], ["Шинэ үг", "New words"], ["Хуучин найз", "Old friends"],
    ["Цэвэр ширээ", "A clean desk"], ["Аудио ном", "Audiobooks"], ["Нарны гэрэл", "Sunlight"], ["Өдрийн тэмдэглэл", "Journaling"],
    ["Сунгалт", "Stretching"], ["Чимээгүй цаг", "Quiet hours"], ["Багшаас асуух", "Asking a teacher"], ["Хуанли", "Calendars"],
    ["Жижиг ялалт", "Small wins"], ["Өглөөний цай", "Breakfast"], ["Сайн дурын ажил", "Volunteering"], ["Англи подкаст", "English podcasts"],
    ["Анхны ноорог", "First drafts"], ["Талархал", "Gratitude"], ["Эрт унтах", "An early night"], ["Нээлттэй асуулт", "Open questions"],
    ["Шинэ замаар явах", "A new route home"], ["Гар бичмэл төлөвлөгөө", "Handwritten plans"], ["Нэг зорилт", "One priority"]
  ];
  const DONT = [
    ["Утсаа эцэсгүй гүйлгэх", "Doomscrolling"], ["Зөвшөөрөл хүлээх", "Waiting for permission"], ["Бусадтай харьцуулах", "Comparing timelines"],
    ["Өглөөний цай алгасах", "Skipping breakfast"], ["Хов жив", "Gossip"], ["Төгс анхны ноорог", "Perfect first drafts"], ["Энержи ундаа", "Energy drinks"],
    ["Бүх зүйлд \"тийм\" гэх", "Saying yes to everything"], ["Шөнийн шийдвэр", "Late-night decisions"], ["Мессежийг хэт бодох", "Overthinking texts"],
    ["Шалтаг", "Excuses"], ["Олон ажил зэрэг хийх", "Multitasking"], ["Хуучин мессеж дахин унших", "Rereading old messages"],
    ["Шөнөжин цээжлэх", "Cramming"], ["Биеэ үл тоох", "Ignoring your body"], ["Даваа гарагийг хүлээх", "Waiting for Monday"],
    ["Хийснээ нуух", "Hiding your work"], ["Хэт их кофе", "Too much caffeine"], ["Өөрийгөө муулах", "Negative self-talk"],
    ["Онлайнаар маргах", "Arguing online"], ["Сэрүүлгээ хойшлуулах", "The snooze button"]
  ];
  const BLOCK = {
    money: { d: [["Үнэгүй сургалт", "Free courses"], ["Тэтгэлгийн жагсаалт", "Scholarship lists"], ["Хадгаламжийн сав", "A savings jar"]], n: [["Гэнэтийн худалдан авалт", "Impulse buys"], ["Төлбөртэй богино зам", "Paid shortcuts"]] },
    time: { d: [["15 минутын цаг", "15-minute blocks"], ["\"Үгүй\" гэж хэлэх", "Saying no"], ["Цаг хэмжигч", "Timers"]], n: [["Эцэсгүй жагсаалт", "Endless to-do lists"], ["Орондоо утас", "Phones in bed"]] },
    habit: { d: [["Тасралтгүй өдрүүд", "Streaks"], ["Өдөр бүр нэг цагт", "Same time every day"], ["Өчүүхэн зорилго", "Tiny goals"]], n: [["\"Бүгд эсвэл юу ч үгүй\"", "All-or-nothing"], ["Хоёр удаа дараалан алгасах", "Skipping twice"]] },
    skill: { d: [["Заавар бичлэг", "Tutorials"], ["Дасгал бодлого", "Practice problems"], ["Мэргэжилтнээс асуух", "Asking an expert"]], n: [["Зөвхөн харж суух", "Only watching"], ["Ойлгосон дүр эсгэх", "Pretending to understand"]] },
    fear: { d: [["Гараа өргөх", "Raising your hand"], ["Ямар ч байсан илгээх", "Sending it anyway"], ["Олны өмнөх жижиг оролдлого", "Small public tries"]], n: [["Бэлэн болохыг хүлээх", "Waiting to feel ready"], ["Эргэлзээний эргүүлэг", "Self-doubt spirals"]] },
    people: { d: [["Клуб", "Clubs"], ["Зөвлөгчид бичих", "Messaging a mentor"], ["Хамт суралцах найз", "Study buddies"]], n: [["Ганцаараа тэмцэх", "Going it alone"], ["Хортой групп чат", "Toxic group chats"]] },
    clarity: { d: [["Оюуны зураглал", "Mind maps"], ["Нэг хуудас төлөвлөгөө", "One-page plans"], ["Дараагийн алхмаа бичих", "Writing the next step"]], n: [["Бүрхэг зорилго", "Vague goals"], ["Эцэсгүй судлах", "Researching forever"]] }
  };
  const AREAS = [["Хичээл", "Study"], ["Эрч хүч", "Energy"], ["Зориг", "Courage"], ["Харилцаа", "Friends"]];
  const LEVELS = [["Таатай", "Good"], ["Тогтвортой", "Steady"], ["Сорилттой", "Tricky"]];
  const APPLY = [
    ["Өнөөдөр үүнийгээ хүсэлдээ зориул.", "Put that toward your wish today."], ["Өнөө өглөө үүндээ түшиглэ.", "Lean on it this morning."],
    ["Өнөөдөр үүнийгээ бүү нуу.", "Don't hide it today."], ["Яг одоо энэ чиний давуу тал.", "Right now, that's your edge."]
  ];

  /* ───────── Seeded random ───────── */
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function pickN(r, arr, n, avoid) { const pool = arr.filter(x => !avoid || !avoid.includes(x)), out = []; while (out.length < n && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); return out; }
  const dayNum = dateStr => Math.floor(Date.parse(dateStr + "T00:00:00Z") / 864e5);

  // w: { wish, top, sun, year, created } ; dateStr: "YYYY-MM-DD" ; lang: "mn" | "en"
  function reading(w, dateStr, lang) {
    const k = lang === "en" ? 1 : 0, r = rng(hash([w.wish, w.top, w.sun, w.year, dateStr].join("|")));
    // headlines walk through the whole list before repeating, starting at a person-specific offset
    const start = hash((w.wish || "") + (w.sun || "")) % HEAD.length;
    const head = HEAD[(start + dayNum(dateStr) * 7) % HEAD.length][k];
    const b = BLOCK[w.top] || BLOCK.clarity;
    const dos = [...pickN(r, b.d, 1), ...pickN(r, DO, 2)].map(x => x[k]);
    const donts = [...pickN(r, b.n, 1), ...pickN(r, DONT, 2)].map(x => x[k]);
    const areas = AREAS.map(a => { const x = r(); return { name: a[k], level: (x < .45 ? LEVELS[0] : x < .82 ? LEVELS[1] : LEVELS[2])[k], lv: x < .45 ? 0 : x < .82 ? 1 : 2 }; });
    let sign = "";
    const s = sunInfo(w.sun), useAnimal = w.year && (!s || dayNum(dateStr) % 2 === 1), apply = APPLY[Math.floor(r() * APPLY.length)][k];
    if (useAnimal) { const a = animalOf(w.year); sign = (k ? `${yearName(w.year, "en")} year: ${a.t[1]}. ` : `${yearName(w.year, "mn")} жилд төрсөн чи: ${a.t[0]}. `) + apply; }
    else if (s) sign = `${k ? s.en : s.mn}: ${s.t[k]}. ${apply}`;
    return { date: dateStr, head, sign, dos, donts, areas };
  }
  // Ulaanbaatar date (UTC+8) for an instant
  const ubDate = (t = Date.now()) => new Date(t + 8 * 3600e3).toISOString().slice(0, 10);
  const addDays = (dateStr, n) => new Date(Date.parse(dateStr + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);

  window.Reading = { SUN, ANIMAL, profileFrom, yearName, label, sunInfo, animalOf, reading, ubDate, addDays };
})();
