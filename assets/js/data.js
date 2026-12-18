// ENCOMPASS сайтын агуулга. Текст бүр { mn, en } хэлбэртэй.

// ── Ерөнхий тохиргоо ──
window.CONFIG = {
  // Сошиал хаягууд — хоосон бол харагдахгүй
  social: [
    { name: "ENCOMPASS Instagram", url: "" },          // жишээ: "https://www.instagram.com/таны_хаяг/"
    { name: "Policy by STEM", url: "https://www.instagram.com/policybystem/" },
    { name: { mn: "Судалгааны сайт", en: "Survey site" }, url: "https://encompass.stoic.education" }
  ]
};

// ── Нүүр хуудасны зургийн коллаж (эхнийх нь том) ──
// Семинарын зургууд бэлэн болмогц assets/img/ дотор хийгээд энд солиорой.
window.HERO_PHOTOS = [
  { src: "assets/img/founder.jpg", pos: "center 30%", alt: { mn: "Д. Энххүслэн", en: "Enkhkhuslen D." },
    cap: { mn: "Үүсгэн байгуулагч Д. Энххүслэн", en: "Founder Enkhkhuslen D." } },
  { src: "assets/img/posts/p1.jpg", pos: "center 20%", alt: { mn: "Policy by STEM пост: лабораторийн хүртээмж", en: "Policy by STEM post on lab access" } },
  { src: "assets/img/posts/p3.jpg", pos: "center 30%", alt: { mn: "Policy by STEM пост: COP17", en: "Policy by STEM post on COP17" } }
];

window.PILLARS = [
  { icon: "star", c: "var(--m-orange)", h: { mn: "Семинар", en: "Seminars" },
    p: { mn: "Гурван цагийн үнэгүй workshop: мэргэжлийн чиг баримжаа, дижитал ур чадвар ба AI, нөөц боломж ашиглах.", en: "A free three-hour workshop: career orientation, digital skills & AI, and finding resources." },
    a: { mn: "Хөтөлбөр үзэх →", en: "See the programme →" }, href: "#seminars" },
  { icon: "chart", c: "var(--m-blue)", h: { mn: "Судалгаа", en: "Research" },
    p: { mn: "Сурагчдын ШИМТ (шинжлэх ухаан, инженер, математик, технологи) боломж байршлаас хэрхэн хамаардгийг судалдаг.", en: "We study how students' STEM opportunities depend on where they live." },
    a: { mn: "Судалгааны тухай →", en: "About the research →" }, href: "#research" },
  { icon: "compass", c: "var(--m-red)", h: { mn: "Боломжийн сан", en: "Opportunity library" },
    p: { mn: "Хөтөлбөр, дадлага, тэмцээн, сайн дурын ажлын мэдээллийг шалгуур, хугацаа, зардлын хамт нэг дор.", en: "Programmes, internships, competitions and volunteering — with eligibility, deadlines and cost — in one place." },
    a: { mn: "Боломж хайх →", en: "Find an opportunity →" }, href: "#opportunities" }
];

// Семинарын хуваарь (минутаар)
window.AGENDA = [
  { from: "0:00", to: "0:10", min: 10, c: "var(--m-navy)", part: { mn: "Нээлт", en: "Opening" }, what: { mn: "ENCOMPASS сургалтын танилцуулга", en: "Introduction to ENCOMPASS" } },
  { from: "0:10", to: "0:50", min: 40, c: "var(--m-orange)", part: { mn: "Семинар 1", en: "Seminar 1" }, what: { mn: "Мэргэжлийн чиг баримжаа", en: "Career orientation" } },
  { from: "0:50", to: "1:40", min: 50, c: "var(--m-blue)", part: { mn: "Семинар 2", en: "Seminar 2" }, what: { mn: "Дижитал ур чадвар ба AI", en: "Digital skills & AI" } },
  { from: "1:40", to: "2:20", min: 40, c: "var(--m-red)", part: { mn: "Семинар 3", en: "Seminar 3" }, what: { mn: "Нөөц боломж ашиглах", en: "Finding & using resources" } },
  { from: "2:20", to: "2:30", min: 10, c: "var(--m-navy)", part: { mn: "Завсарлага", en: "Break" }, what: { mn: "Мэндчилгээ бичлэг, судалгаа бөглөх заавар", en: "Greeting video, survey instructions" } },
  { from: "2:30", to: "2:50", min: 20, c: "var(--m-orange)", part: { mn: "Судалгаа", en: "Survey" }, what: { mn: "Цахим системээр судалгааны асуулга бөглөх", en: "Students complete the online survey" } },
  { from: "2:50", to: "3:00", min: 10, c: "var(--m-navy)", part: { mn: "Хаалт", en: "Closing" }, what: { mn: "Дүгнэлт, дурсгалын зураг", en: "Wrap-up and group photo" } }
];

window.SEMINARS = [
  { n: "01", c: "var(--m-orange)", time: "0:10–0:50",
    h: { mn: "Мэргэжлийн чиг баримжаа", en: "Career orientation" },
    p: { mn: "Өөрийн үнэт зүйлс, хүсэл эрмэлзэл, давуу талаа тодорхойлж, \"амжилт\" гэж юу болохыг өөрийн хэлээр тодорхойлно.", en: "Students identify their values, ambitions and strengths, and define \"success\" in their own words." },
    goals: { mn: ["Амжилтыг өөрийн хэлээр тодорхойлох", "Үнэт зүйлсээ таньж мэдэх", "Хэвшмэл бус амьдралын замналуудыг судлах", "Цаашдын нэг тодорхой алхам тодорхойлох"],
             en: ["Define success in their own words", "Get to know their own values", "Explore unconventional life paths", "Name one concrete next step"] },
    acts: [
      { s: { mn: "~5 мин", en: "~5 min" }, h: { mn: "\"Амжилт гэж юу вэ?\" — Нэргүй хуудас", en: "\"What is success?\" — anonymous cards" }, p: { mn: "Амжилтын тухай өөрийн тодорхойлолтыг нэргүйгээр бичиж, бүгдийнхийг нийтэд харуулна.", en: "Everyone writes their own definition of success anonymously; all answers are shown to the room." } },
      { s: { mn: "~15 мин", en: "~15 min" }, h: { mn: "Үнэт зүйлсийн картууд", en: "Value cards" }, p: { mn: "~20 картыг \"Маш чухал / Дунд зэрэг / Тийм ч чухал биш\" гэж ангилж, эцэст нь 5-ыг сонгоно.", en: "Sort ~20 cards into \"very / somewhat / not very important\", then pick a final five." } },
      { s: { mn: "~10 мин", en: "~10 min" }, h: { mn: "\"Хэн ч хэлээгүй, гэтэл хийдэг зүйлс\"", en: "\"Things I do that no one asked me to\"" }, p: { mn: "Шаардлагагүй ч өөрөө хийдэг зүйлээ 3 минут бичиж, хосоороо хуваалцана.", en: "Three minutes of solo writing about what you do without being asked, then share in pairs." } },
      { s: { mn: "Хэлэлцүүлэг", en: "Discussion" }, h: { mn: "\"Хоёр зам\" — Дүрд тоглох", en: "\"Two paths\" — role play" }, p: { mn: "Нэг дүрийн хоёр өөр, аль аль нь бодитой замналыг бүлгээр хэлэлцэж, үнэт зүйлстэй нь харьцуулна.", en: "Small groups discuss two different but equally real paths for one character and compare them with their values." } }
    ] },
  { n: "02", c: "var(--m-blue)", time: "0:50–1:40",
    h: { mn: "Дижитал ур чадвар ба AI", en: "Digital skills & AI" },
    p: { mn: "AI яаж ажилладаг, хэзээ хэрэглэх, хэзээ хэрэглэхгүй байх, хүний харилцааны давуу тал болон технологийн нөлөөг ойлгоно.", en: "How AI works, when to use it and when not to, the strengths of human connection, and technology's impact." },
    goals: { mn: ["AI яаж бүтдэгийг ойлгох — шидтэй биш", "AI-н байгаль орчин, нийгмийн зардлыг мэдэх", "AI-аар бүтээсэн агуулгыг таних", "Хүний харилцааны давуу талыг ухамсарлах"],
             en: ["Understand how AI works — it's not magic", "Know AI's environmental and social costs", "Recognise AI-generated content", "Value what human connection does best"] },
    acts: [
      { s: { mn: "Танилцуулга", en: "Intro" }, h: { mn: "\"Autocomplete, тархи биш\"", en: "\"Autocomplete, not a brain\"" }, p: { mn: "AI шинэ зүйл бүтээдэггүй — интернетийн мэдээлэлд тулгуурлан дараагийн үгийг таамагладаг загвар таних хэрэгсэл.", en: "AI doesn't create from nothing — it predicts the next word from internet data. A pattern-matching tool, not a brain." } },
      { s: { mn: "Хэлэлцүүлэг", en: "Discussion" }, h: { mn: "Ус, эрчим хүчний \"баримт хуудас\"", en: "Water & energy \"fact sheet\"" }, p: { mn: "AI-н нөөцийн зарцуулалтыг харуулсан хуудсаар хэлэлцэнэ: өөрөө бодож болох зүйлд хэрэглэх нь зүйтэй юу?", en: "A printed sheet on AI's resource use sparks the question: should we use it for things we could think through ourselves?" } },
      { s: { mn: "Тоглоом", en: "Game" }, h: { mn: "\"AI мөн үү?\"", en: "\"Is it AI?\"" }, p: { mn: "AI болон хүний бүтээсэн зураг, текстийг ялгана: хэт жигд бичвэр, хуурамч гар, ерөнхийлсөн мэдрэмж.", en: "Tell AI and human images and texts apart: too-smooth writing, odd hands, generic feeling." } },
      { s: { mn: "Дадлага", en: "Practice" }, h: { mn: "Муу prompt → Сайн prompt", en: "Bad prompt → good prompt" }, p: { mn: "Ерөнхий асуултыг нарийн, нөхцөл байдлаа тодорхой хэлсэн prompt болгож бичнэ.", en: "Turn a vague question into a specific prompt that clearly states your own situation." } }
    ] },
  { n: "03", c: "var(--m-red)", time: "1:40–2:20",
    h: { mn: "Нөөц олох, ашиглах", en: "Finding & using resources" },
    p: { mn: "Жинхэнэ амжилттай сурагчдын туршлагаар суралцаж, өөрийн нөхцөлд тохирсон боломжуудыг тодорхойлно.", en: "Learn from real students' journeys and identify opportunities that fit your own situation." },
    goals: { mn: ["Жинхэнэ амжилтын кейс судалгаатай ажиллах", "\"Боломж байхгүй\" биш — \"мэдэхгүй\" байсныг ухамсарлах", "Өөрийн нөхцөлд тохирсон нөөцийг тодорхойлох", "Нэг нөөцийг долоо хоногт судлах амлалт өгөх"],
             en: ["Work with real success case studies", "Realise it was \"didn't know\", not \"no opportunity\"", "Identify resources that fit your situation", "Commit to exploring one resource this week"] },
    acts: [
      { s: { mn: "Гол үйл ажиллагаа", en: "Main activity" }, h: { mn: "Кейс судалгааны картууд", en: "Case study cards" }, p: { mn: "Бодит сурагчдын түүхийг \"Бэрхшээл → Нөөц → Хийсэн зүйл → Үр дүн → Зөвлөгөө\" бүтцээр ярилцана.", en: "Real students' stories, discussed as Challenge → Resource found → Action → Result → Advice." } },
      { s: { mn: "Өрсөлдөөн", en: "Competition" }, h: { mn: "\"Нөөц хайгч\" уралдаан", en: "\"Resource hunter\" race" }, p: { mn: "Хязгаарлагдмал дата, тодорхой зорилготой нөхцөлд 5 минутад аль болох олон нөөц жагсаана.", en: "Given limited data and a clear goal, list as many resources as you can in five minutes." } },
      { s: { mn: "Дадлага", en: "Practice" }, h: { mn: "\"Дараагийн кейс судалгаа\"", en: "\"The next case study\"" }, p: { mn: "Гурван жилийн дараа таны тухай кейс бичвэл юу гэж байх вэ? Хийсэн биш, хийх зүйлээ бичнэ.", en: "If someone wrote your case study three years from now, what would it say? Write what you will do." } },
      { s: { mn: "Идэвхтэй хайлт", en: "Active search" }, h: { mn: "QR код — Нөөц судлах", en: "QR codes — explore resources" }, p: { mn: "Тэтгэлэг, олимпиад, үнэгүй курс руу хөтлөх QR кодуудыг 3 минут судалж, олсноо хуваалцана.", en: "Scan QR codes linking to scholarships, olympiads and free courses for three minutes, then share what you found." } }
    ] }
];

window.TOPICS = [
  ["A", { mn: "Хүн ам зүй", en: "Demographics" }, 4],
  ["B", { mn: "Газар зүйн байршил, шилжилт", en: "Location & mobility" }, 24],
  ["C", { mn: "Гэр бүлийн дэмжлэг, нийгэм-эдийн засаг", en: "Family support & socio-economic status" }, 14],
  ["D", { mn: "Бага ангийн боломж (1–5-р анги)", en: "Primary school opportunities (grades 1–5)" }, 12],
  ["E", { mn: "ШИМТ сонирхлын замнал (6–9-р анги)", en: "STEM interest pathway (grades 6–9)" }, 26],
  ["F", { mn: "Сургуулийн ШИМТ дэд бүтэц", en: "School STEM infrastructure" }, 14],
  ["G", { mn: "Багшлах чанар ба материал", en: "Teaching quality & materials" }, 9],
  ["H", { mn: "Багшийн тогтвортой байдал", en: "Teacher stability" }, 3],
  ["I", { mn: "Сурагчийн оролцоо, мэдээлэл зүй", en: "Student engagement & IT" }, 14],
  ["J", { mn: "Хиймэл оюун ухаан", en: "Artificial intelligence" }, 10],
  ["K", { mn: "Үр дүн, хүлээлт, мэргэжлийн чиг баримжаа", en: "Outcomes, expectations & career direction" }, 16]
];

window.AIMAG_EN = {
  "Архангай": "Arkhangai", "Баян-Өлгий": "Bayan-Ölgii", "Баянхонгор": "Bayankhongor", "Булган": "Bulgan", "Говь-Алтай": "Govi-Altai",
  "Говьсүмбэр": "Govisümber", "Дархан-Уул": "Darkhan-Uul", "Дорноговь": "Dornogovi", "Дорнод": "Dornod", "Дундговь": "Dundgovi",
  "Завхан": "Zavkhan", "Налайх дүүрэг": "Nalaikh district", "Орхон": "Orkhon", "Сэлэнгэ": "Selenge", "Сүхбаатар": "Sükhbaatar",
  "Төв": "Töv", "Увс": "Uvs", "Улаанбаатар": "Ulaanbaatar", "Ховд": "Khovd", "Хэнтий": "Khentii", "Өвөрхангай": "Övörkhangai", "Өмнөговь": "Ömnögovi"
};

// ── Бидний түүх (Бидний тухай хуудас) ──
window.STORY = [
  { when: { mn: "10-р анги", en: "Grade 10" },
    p: { mn: "Хүүхдүүдэд физик, англи хэл зааж эхэлж, сургуулийн амралтаараа хөдөө орон нутагт очиж хичээл заадаг болсон.", en: "Our founder started tutoring younger students in physics and English, and spent school breaks teaching in the provinces." } },
  { when: { mn: "2024.06–10", en: "Jun–Oct 2024" },
    p: { mn: "Мотоциклоор 21 аймгийн 34 сумын сургуульд очиж англи хэл, математик, физикийн хичээл зааж, лабораторийн туршилт хийсэн. Эдгээр сургууль ENCOMPASS-ийн туршилтын сургууль болсон.", en: "She rode a motorcycle to 34 soum schools across all 21 provinces, teaching English, maths and physics with hands-on labs. These schools became the ENCOMPASS pilot." } },
  { when: { mn: "2025.03", en: "Mar 2025" },
    p: { mn: "ENCOMPASS үндэсний залуучуудын зөвлөл байгуулагдаж, 107 сургуулийг хамарсан судалгаа эхэлсэн.", en: "The ENCOMPASS National Youth Council was founded and the 107-school survey began." } },
  { when: { mn: "2025–2026", en: "2025–2026" },
    p: { mn: "134 сурагч манлайлагч өөрсдийн сургуульд гурван семинар (AI, нөөц боломж, мэргэжил) хийж, судалгаа цуглуулсан: 107 сургуулийн 2,567 сурагч. Нийт 320 гаруй семинараар 4,000 гаруй сурагчид хүрсэн.", en: "134 student leads ran three seminars in their own schools — on AI, finding resources and careers — and collected the survey: 2,567 students in 107 schools. In total, 320+ seminars reached 4,000+ students." } },
  { when: { mn: "2026.09.24", en: "24 Sep 2026" },
    p: { mn: "Засгийн газрын цахим портал gov.mn манай Дархан-Уулын 18-р сургуульд хийсэн судалгаа, сургалтын талаар мэдээлсэн.", en: "The government portal gov.mn featured our survey and training at School No. 18 in Darkhan-Uul." } },
  { when: { mn: "2026.10", en: "Oct 2026" },
    p: { mn: "\"Location, School, or Family?\" өгүүлэл Сиднейн их сургуулийн Social Work & Policy Studies сэтгүүлд илгээгдэж, хянагдаж байна. Препринт нь Zenodo-д нээлттэй.", en: "Our paper \"Location, School, or Family?\" was submitted to Social Work & Policy Studies (University of Sydney) and is under review. The preprint is open on Zenodo." } }
];

// ── Удахгүй: судалгааны үр дүнгээс төрсөн семинарууд ── (сэдэв эцэслэгдмэгц энд засна)
window.SOON = [
  { h: { mn: "Лабораторигүй ч шинжлэх ухаан", en: "Science without a lab" },
    p: { mn: "Ахлах ангийн сурагчдын 54% нь лабораторигүй, эсвэл тоног төхөөрөмж, бодисгүй өрөөтэй гэж хариулсан. Гар доорх зүйлээр туршилт хийх арга.", en: "54% of high schoolers we surveyed have no lab, or a room with no equipment or chemicals. Hands-on experiments with what's at hand." } },
  { h: { mn: "Хаана амьдрах нь юуг өөрчилдөг вэ", en: "What changes with where you live" },
    p: { mn: "Байршил, шилжилт сурагчийн боломжид хэрхэн нөлөөлж буйг манай датагаар.", en: "What our data shows about location, moving schools and access to opportunity." } },
  { h: { mn: "Багш ба суралцах орчин", en: "Teachers and the learning environment" },
    p: { mn: "Багшлах чанар, багшийн тогтвортой байдал, сурагчийн оролцоо, хүлээлтийн талаарх үр дүнгээс.", en: "Built from our findings on teaching quality, teacher stability and student engagement." } }
];

// ── Баг ── (photo хоосон бол сахиус үнэг харагдана)
window.TEAM = [
  { name: { mn: "", en: "" },
    role: { mn: "Хамтран үүсгэн байгуулагч", en: "Co-founder" },
    bio: { mn: "ENCOMPASS-ын судалгааны вэбсайтыг (encompass.stoic.education) бүтээсэн. Түүний түүх манай \"Нөөц олох, ашиглах\" семинарын кейс судалгааны картуудын нэг. Ширээний теннисний тамирчин.",
           en: "Built the ENCOMPASS survey website (encompass.stoic.education). Her story is one of the real-student case-study cards in our \"Finding & using resources\" seminar. She is also a table tennis athlete." },
    quote: { mn: "", en: "" }, photo: "assets/img/team/cofounder.jpg" },
  { name: { mn: "Ө. Баярмагнай", en: "Bayarmagnai Usukhgerel" },
    role: { mn: "Дата шинжээч", en: "Data analyst" },
    bio: { mn: "\"Location, School, or Family?\" судалгааны өгүүлэлд хувь нэмэр оруулсан: суурь мэдээллийг судалж, судалгааны датаг хэрхэн ашиглаж, өгүүлэлдээ шингээхийг тодорхойлоход тусалсан.",
           en: "Contributed to our research paper \"Location, School, or Family?\": he researched background information and worked out how to use the survey data and build it into the paper." },
    quote: { mn: "", en: "" }, photo: "assets/img/team/bayarmagnai.jpg" }
];

// ── Policy by STEM Instagram постууд ── (url-д постын холбоосыг тавьбал шууд тэр пост руу орно)
window.POSTS = [
  { img: "assets/img/posts/p1.jpg", size: "big", url: "https://www.instagram.com/policybystem/",
    cat: { mn: "Судалгааны дата", en: "Research data" },
    h: { mn: "Хэдэн сурагч лабораторид хандах боломжтой вэ? Ахлах ангийн сурагчдын 54% нь лабораторигүй, эсвэл тоног төхөөрөмж, бодисгүй өрөөтэй гэж хариулсан", en: "How many students have access to labs? 54% of Mongolian high schoolers report no lab at all, or a room with no equipment or chemicals" } },
  { img: "assets/img/posts/p3.jpg", url: "https://www.instagram.com/policybystem/",
    cat: { mn: "Уур амьсгал · COP17", en: "Climate · COP17" },
    h: { mn: "Монгол Улс 2026 онд дэлхийн томоохон арга хэмжээг зохион байгуулна", en: "Mongolia set to host a major global event in 2026" } },
  { img: "assets/img/posts/p4.jpg", url: "https://www.instagram.com/policybystem/",
    cat: { mn: "Улсын Их Хурал", en: "State Great Khural" },
    h: { mn: "Let's Talk: Шинэ Улсын Их Хурал · 11-р сарын 07", en: "Let's Talk: the new State Great Khural · November 07" } },
  { img: "assets/img/posts/p2.jpg", url: "https://www.instagram.com/policybystem/",
    cat: { mn: "Сэтгэл зүй ба улс төр", en: "Psychology & politics" },
    h: { mn: "Улс төрд \"priming\" хэрхэн ажилладаг вэ, яагаад анхаарах ёстой вэ?", en: "How does \"priming\" work in politics — and why should we be aware of it?" } },
  { img: "assets/img/posts/p5.jpg", url: "https://www.instagram.com/policybystem/",
    cat: { mn: "Танилцуулга", en: "Introduction" },
    h: { mn: "Policy by STEM-д тавтай морил", en: "Welcome to Policy by STEM" } }
];

// ── Алдрын танхим: биднийг дурдсан газрууд ──
window.MENTIONS = [
  { url: "https://www.gov.mn/foreigner/news/n/a7e1", img: "assets/img/banner.jpg", pill: "gov.mn",
    cat: { mn: "Засгийн газрын цахим портал", en: "Government of Mongolia portal" },
    h: { mn: "\"ENCOMPASS-ЛУУЖИН\" үндэсний судалгаа, сургалт", en: "\"ENCOMPASS\" national survey and training" },
    meta: { mn: "Дархан-Уул, 18-р сургууль · 2026.09.24", en: "Darkhan-Uul School No. 18 · 24 Sep 2026" } },
  { url: "https://www.facebook.com/share/p/1dWjAqPud6/", cover: "cv-yellow", coverText: "Facebook", pill: "Facebook",
    cat: { mn: "Facebook нийтлэл", en: "Facebook post" },
    h: { mn: "Биднийг дурдсан нийтлэл", en: "A post featuring ENCOMPASS" } }
];

// ── Биднийг өөр хаанаас олох ──
window.LINKS = [
  { size: "wide", url: "https://doi.org/10.5281/zenodo.24304294", cover: "cv-cream", coverText: "Zenodo", pill: "DOI",
    cat: { mn: "Судалгааны өгүүлэл", en: "Research paper" },
    h: { mn: "Location, School, or Family? Монгол ахлах ангийн сурагчдын боловсролын ялгаа", en: "Location, School, or Family? Educational Differences Among Mongolian High School Students" },
    meta: { mn: "10.5281/zenodo.24304294", en: "10.5281/zenodo.24304294" } },
  { url: "https://encompass.stoic.education", cover: "cv-teal", coverMascot: true, pill: { mn: "Судалгаа", en: "Survey" },
    cat: { mn: "Судалгааны платформ", en: "Survey platform" },
    h: { mn: "Судалгаанд оролцох", en: "Take the survey" } },
  { url: "https://www.instagram.com/policybystem/", img: "assets/img/posts/p1.jpg", pill: "Instagram",
    cat: { mn: "@policybystem", en: "@policybystem" },
    h: { mn: "Policy by STEM — бодлого, дата, залуус", en: "Policy by STEM — policy, data, youth" } },
  { configKey: "ENCOMPASS Instagram", cover: "cv-dark", coverText: "@encompass", pill: "Instagram",
    cat: { mn: "Instagram", en: "Instagram" },
    h: { mn: "ENCOMPASS Залуучуудын Зөвлөл", en: "ENCOMPASS Youth Council" } }
];

/* Seminar photos from @encompass_youth_council posts (photo part only), shown under "Our work" */
window.GALLERY = [
  { img: "assets/img/seminars/s01.jpg", place: { mn: "Увс аймаг", en: "Uvs province" }, school: { mn: "Тэс сумын ЕБС", en: "Tes soum school" } },
  { img: "assets/img/seminars/s02.jpg", place: { mn: "Ховд аймаг", en: "Khovd province" }, school: { mn: "Жаргалант сумын ЕБС-ийн 1-р сургууль", en: "Jargalant soum School No. 1" } },
  { img: "assets/img/seminars/s03.jpg", place: { mn: "Говь-Алтай аймаг", en: "Govi-Altai province" }, school: { mn: "Эрдэнэ сумын В.Шаравын нэрэмжит ЕБС", en: "V. Sharav School, Erdene soum" } },
  { img: "assets/img/seminars/s04.jpg", place: { mn: "Баян-Өлгий аймаг", en: "Bayan-Ölgii province" }, school: { mn: "ЕБ-ын 2-р сургууль", en: "School No. 2" } },
  { img: "assets/img/seminars/s05.jpg", place: { mn: "Төв аймаг", en: "Töv province" }, school: { mn: "Батсүмбэр сумын ЕБС", en: "Batsümber soum school" } },
  { img: "assets/img/seminars/s06.jpg", place: { mn: "Говь-Алтай аймаг", en: "Govi-Altai province" }, school: { mn: "Баян-Уул ЕБС", en: "Bayan-Uul school" } },
  { img: "assets/img/seminars/s07.jpg", place: { mn: "Говь-Алтай аймаг", en: "Govi-Altai province" }, school: { mn: "ЕБ-ын 1-р сургууль", en: "School No. 1" } },
  { img: "assets/img/seminars/s08.jpg", place: { mn: "Баянгол дүүрэг", en: "Bayangol district" }, school: { mn: "93-р сургууль", en: "School No. 93" } },
  { img: "assets/img/seminars/s09.jpg", place: { mn: "Баянзүрх дүүрэг", en: "Bayanzürkh district" }, school: { mn: "33-р сургууль", en: "School No. 33" } },
  { img: "assets/img/seminars/s10.jpg", place: { mn: "Сүхбаатар дүүрэг", en: "Sükhbaatar district" }, school: { mn: "6-р сургууль", en: "School No. 6" } },
  { img: "assets/img/seminars/s11.jpg", place: { mn: "Хан-Уул дүүрэг", en: "Khan-Uul district" }, school: { mn: "114-р сургууль", en: "School No. 114" } },
  { img: "assets/img/seminars/s12.jpg", place: { mn: "Налайх дүүрэг", en: "Nalaikh district" }, school: { mn: "119-р сургууль", en: "School No. 119" } },
  { img: "assets/img/seminars/s13.jpg", place: { mn: "Баянгол дүүрэг", en: "Bayangol district" }, school: { mn: "Ганзам 20-р сургууль", en: "Ganzam School No. 20" } },
  { img: "assets/img/seminars/s14.jpg", place: { mn: "Баянзүрх дүүрэг", en: "Bayanzürkh district" }, school: { mn: "44-р сургууль", en: "School No. 44" } },
  { img: "assets/img/seminars/s15.jpg", place: { mn: "Налайх дүүрэг", en: "Nalaikh district" }, school: { mn: "Голомт сургууль", en: "Golomt School" } },
  { img: "assets/img/seminars/s16.jpg", place: { mn: "Хан-Уул дүүрэг", en: "Khan-Uul district" }, school: { mn: "32-р сургууль", en: "School No. 32" } },
  { img: "assets/img/seminars/s17.jpg", place: { mn: "Сонгинохайрхан дүүрэг", en: "Songinokhairkhan district" }, school: { mn: "Ирээдүй сургууль", en: "Ireedui School" } }
];
