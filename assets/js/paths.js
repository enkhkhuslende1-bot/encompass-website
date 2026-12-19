// Зам олох (Pathfinder): хүссэн мэргэжлээ бичихэд тохирох замыг санал болгоно.
// Шинэ зам, ном, сургалт нэмэхдээ доорх загварыг хуулна уу.
//  kw   = хайлтын түлхүүр үгс (англи, монгол; жижиг үсгээр, үгийн эхлэл байхад болно)
//  ecs  = opportunities.js доторх боломжийн "name" яг адилхан
//  books = { t: нэр, a: зохиогч }
//  courses = { n: нэр, url, mn?: true (Монголд байдаг) }
// Item бүр автоматаар id авна (үнэлгээнд ашиглана) — нэрийг нь өөрчилбөл үнэлгээ шинээр эхэлнэ.

window.PATHS = [
  {
    id: "eng", icon: "⚙️",
    name: { en: "Engineering", mn: "Инженер" },
    kw: ["engineer", "mechanic", "civil", "electr", "robot", "mechatron", "aerospace", "build", "construct", "mining", "pilot", "aviation", "нисгэгч", "нисэх", "инженер", "механик", "барилга", "робот", "цахилгаан", "уул уурхай", "сансар", "мехатроник"],
    why: { en: "Engineers turn maths and physics into things people use. Start building early: competitions and hands-on programmes count more than grades alone.",
           mn: "Инженер математик, физикийг хүмүүсийн хэрэглэх зүйл болгон хувиргадаг. Эртнээс бүтээж эхлээрэй: тэмцээн, гар дээр хийх хөтөлбөрүүд дүнгээс ч илүү үнэтэй." },
    ecs: ["Young Engineers Program", "CanSat тэмцээн", "Физик, инженерийн олимпиад", "Mechatronics Program", "Aerospace Program", "Young Novel Engineers Program", "National IT Project тэмцээн", "Research Science Institute (RSI)"],
    books: [{ t: "To Engineer Is Human", a: "Henry Petroski" }, { t: "The Way Things Work Now", a: "David Macaulay" }, { t: "The Design of Everyday Things", a: "Don Norman" }, { t: "Surely You're Joking, Mr. Feynman!", a: "Richard Feynman" }],
    courses: [{ n: "Германы Монгол Технологийн Их Сургууль (GMIT)", url: "https://www.gmit.edu.mn", mn: true }, { n: "MIT OpenCourseWare", url: "https://ocw.mit.edu" }, { n: "Khan Academy: Physics", url: "https://www.khanacademy.org/science/physics" }, { n: "PhET Interactive Simulations", url: "https://phet.colorado.edu" },
      { n: "Шинжлэх Ухаан Технологийн Их Сургууль (ШУТИС)", url: "https://www.must.edu.mn", mn: true }]
  },
  {
    id: "cs", icon: "💻",
    name: { en: "Computer science & AI", mn: "Компьютерийн ухаан ба AI" },
    kw: ["program", "code", "coding", "software", "developer", "computer", "comput", "ai ", "artificial", "machine learning", "data scien", "web", "app", "game", "cyber", "it ", "програм", "код", "компьютер", "хиймэл оюун", "мэдээллийн технологи", "вэб", "апп", "тоглоом", "кибер"],
    why: { en: "You can start computer science today with a laptop and free courses. Build small projects, put them online, and join a hackathon.",
           mn: "Компьютерийн ухааныг өнөөдрөөс зөөврийн компьютер, үнэгүй сургалтаар эхлүүлж болно. Жижиг төсөл хийж, онлайнд байршуулж, хакатонд оролцоорой." },
    ecs: ["Hackateen", "National IT Project тэмцээн", "Codely Coding Academy", "She Can Code", "Girls Code", "Girls Who Code", "Grow With Google", "Computer Science курсууд", "Website Development дадлага"],
    books: [{ t: "Code: The Hidden Language of Computer Hardware and Software", a: "Charles Petzold" }, { t: "Automate the Boring Stuff with Python", a: "Al Sweigart" }, { t: "Hello World: Being Human in the Age of Algorithms", a: "Hannah Fry" }, { t: "Weapons of Math Destruction", a: "Cathy O'Neil" }],
    courses: [{ n: "Монгол Улсын Их Сургууль (МУИС)", url: "https://www.num.edu.mn", mn: true }, { n: "Шинжлэх Ухаан Технологийн Их Сургууль (ШУТИС)", url: "https://www.must.edu.mn", mn: true }, { n: "CS50x (Harvard)", url: "https://cs50.harvard.edu/x/" }, { n: "freeCodeCamp", url: "https://www.freecodecamp.org" }, { n: "Elements of AI", url: "https://www.elementsofai.com" }, { n: "Khan Academy: Computing", url: "https://www.khanacademy.org/computing" }]
  },
  {
    id: "med", icon: "🩺",
    name: { en: "Medicine & health", mn: "Анагаах ухаан, эрүүл мэнд" },
    kw: ["doctor", "medic", "nurse", "health", "surgeon", "dentist", "pharma", "hospital", "psycholog", "эмч", "сувилагч", "эрүүл мэнд", "анагаах", "шүдний", "эм зүй", "эмнэлэг", "сэтгэл зүй"],
    why: { en: "Medicine is a long road built on biology, chemistry and care for people. Volunteering and first aid show you are serious long before university.",
           mn: "Анагаах ухаан бол биологи, хими, хүнд санаа тавих сэтгэл дээр тогтсон урт зам. Сайн дурын ажил, анхны тусламжийн сургалт таны хүсэл ноцтой гэдгийг харуулна." },
    ecs: ["Red Cross Council", "Pink Spot Mongolia", "Volunteer Center of Mongolia", "Lhamour Laboratory дадлага", "Science Summer Program (SSP)", "The Junior Academy"],
    books: [{ t: "Being Mortal", a: "Atul Gawande" }, { t: "The Emperor of All Maladies", a: "Siddhartha Mukherjee" }, { t: "When Breath Becomes Air", a: "Paul Kalanithi" }, { t: "The Immortal Life of Henrietta Lacks", a: "Rebecca Skloot" }],
    courses: [{ n: "Эрүүл мэндийн яам", url: "https://moh.gov.mn", mn: true }, { n: "Khan Academy: Biology", url: "https://www.khanacademy.org/science/biology" }, { n: "Khan Academy: Health & medicine", url: "https://www.khanacademy.org/science/health-and-medicine" },
      { n: "Анагаахын Шинжлэх Ухааны Үндэсний Их Сургууль (АШУҮИС)", url: "https://www.mnums.edu.mn", mn: true }]
  },
  {
    id: "sci", icon: "🔬",
    name: { en: "Research & natural sciences", mn: "Байгалийн ухаан, судалгаа" },
    kw: ["scien", "research", "physic", "chemist", "biolog", "lab", "astronom", "space", "math", "эрдэмтэн", "судлаач", "судалгаа", "физик", "хими", "биологи", "лаборатори", "одон орон", "математик"],
    why: { en: "Scientists ask questions and test them. Our survey found 54% of students have never done a hands-on experiment, so look for labs and summer programmes that let you do real work.",
           mn: "Эрдэмтэн асуулт тавьж, туршиж шалгадаг. Манай судалгаагаар сурагчдын 54% нь туршилт хийж үзээгүй. Жинхэнэ ажил хийлгэдэг лаборатори, зуны хөтөлбөр хайгаарай." },
    ecs: ["Research Science Institute (RSI)", "Science Summer Program (SSP)", "The Junior Academy", "Lhamour Laboratory дадлага", "Физик, инженерийн олимпиад", "CanSat тэмцээн", "World Space Week", "TechGirls"],
    books: [{ t: "A Short History of Nearly Everything", a: "Bill Bryson" }, { t: "Surely You're Joking, Mr. Feynman!", a: "Richard Feynman" }, { t: "The Gene: An Intimate History", a: "Siddhartha Mukherjee" }, { t: "Cosmos", a: "Carl Sagan" }],
    courses: [{ n: "Шинжлэх Ухааны Академи (ШУА)", url: "https://www.mas.ac.mn", mn: true }, { n: "MIT OpenCourseWare", url: "https://ocw.mit.edu" }, { n: "PhET Interactive Simulations", url: "https://phet.colorado.edu" }, { n: "Khan Academy: Science", url: "https://www.khanacademy.org/science" },
      { n: "Монгол Улсын Их Сургууль (МУИС)", url: "https://www.num.edu.mn", mn: true }]
  },
  {
    id: "env", icon: "🌱",
    name: { en: "Environment & climate", mn: "Байгаль орчин, уур амьсгал" },
    kw: ["environment", "climate", "ecolog", "sustainab", "energy", "farm", "agricult", "water", "nature", "байгаль", "уур амьсгал", "экологи", "тогтвортой", "эрчим хүч", "газар тариалан", "ус", "мал"],
    why: { en: "Mongolia faces air pollution, desertification and a changing climate. Youth councils and climate programmes let you work on these now, not later.",
           mn: "Монгол орон агаарын бохирдол, цөлжилт, уур амьсгалын өөрчлөлттэй тулгарч байна. Залуучуудын зөвлөл, уур амьсгалын хөтөлбөрүүдээр одооноос ажиллаж болно." },
    ecs: ["Үндэсний Байгаль Орчны Залуучуудын Зөвлөл", "Climate Youth Negotiator Programme", "Northeast Asian Youth Climate Council", "UB Oasis Youth Fellowship", "Young Urban Farmers", "Global Goals for Youth", "Junior Ranger Camp"],
    books: [{ t: "Silent Spring", a: "Rachel Carson" }, { t: "How to Avoid a Climate Disaster", a: "Bill Gates" }, { t: "Drawdown", a: "Paul Hawken (ed.)" }, { t: "Not the End of the World", a: "Hannah Ritchie" }],
    courses: [{ n: "Монгол Улсын Их Сургууль (МУИС)", url: "https://www.num.edu.mn", mn: true }, { n: "Үндэсний статистикийн хорооны мэдээллийн сан (1212.mn)", url: "https://www.1212.mn", mn: true }, { n: "En-ROADS climate simulator", url: "https://www.climateinteractive.org/en-roads/" }, { n: "Our World in Data", url: "https://ourworldindata.org" }, { n: "Khan Academy: Biology & ecology", url: "https://www.khanacademy.org/science/biology" }]
  },
  {
    id: "pol", icon: "⚖️",
    name: { en: "Policy, law & public service", mn: "Бодлого, хууль, төрийн алба" },
    kw: ["policy", "law", "lawyer", "politic", "government", "diplomat", "international relation", "un ", "public", "human rights", "бодлого", "хууль", "өмгөөлөгч", "хуульч", "улс төр", "төр", "дипломат", "олон улсын харилцаа", "хүний эрх"],
    why: { en: "Policy shapes what every school gets. Start where ENCOMPASS started: find a problem, collect data, and take it to people who can change it.",
           mn: "Бодлого сургууль бүрт юу очихыг тодорхойлдог. ENCOMPASS-ын эхэлсэн газраас эхлээрэй: асуудлаа олж, мэдээлэл цуглуулж, өөрчилж чадах хүмүүст хүргэ." },
    ecs: ["Teen Parliament", "UNESCO дадлага", "EU дадлага", "UNA зуны дадлагын хөтөлбөр", "Climate Youth Negotiator Programme", "Youth Wave клуб", "Yale Young Global Scholars"],
    books: [{ t: "Why Nations Fail", a: "Daron Acemoglu & James A. Robinson" }, { t: "Factfulness", a: "Hans Rosling" }, { t: "Poor Economics", a: "Abhijit Banerjee & Esther Duflo" }, { t: "Thinking, Fast and Slow", a: "Daniel Kahneman" }],
    courses: [{ n: "Монгол Улсын Их Хурал", url: "https://www.parliament.mn", mn: true }, { n: "Эрх зүйн мэдээллийн нэгдсэн систем (legalinfo.mn)", url: "https://legalinfo.mn", mn: true }, { n: "Үндэсний статистикийн хорооны мэдээллийн сан (1212.mn)", url: "https://www.1212.mn", mn: true }, { n: "Open Yale Courses", url: "https://oyc.yale.edu" }, { n: "Our World in Data", url: "https://ourworldindata.org" }, { n: "Policy by STEM (Instagram)", url: "https://www.instagram.com/policybystem/" }]
  },
  {
    id: "econ", icon: "📈",
    name: { en: "Economics, finance & data", mn: "Эдийн засаг, санхүү, дата" },
    kw: ["econom", "financ", "bank", "account", "invest", "statistic", "data analy", "analyst", "эдийн засаг", "санхүү", "банк", "нягтлан", "хөрөнгө оруулалт", "статистик", "шинжээч", "дата"],
    why: { en: "Economists and analysts explain the world with numbers. Statistics and a spreadsheet will take you further than you think.",
           mn: "Эдийн засагч, шинжээчид ертөнцийг тоогоор тайлбарладаг. Статистик, хүснэгтийн программ таныг бодсоноос чинь хол авч явна." },
    ecs: ["Хаан банкны дадлага", "Grow With Google", "Dealy LLC", "Student Empowerment Program", "Teen Solutions", "Gap Year дадлагын хөтөлбөр"],
    books: [{ t: "Naked Statistics", a: "Charles Wheelan" }, { t: "How Not to Be Wrong", a: "Jordan Ellenberg" }, { t: "Freakonomics", a: "Steven D. Levitt & Stephen J. Dubner" }, { t: "Poor Economics", a: "Abhijit Banerjee & Esther Duflo" }],
    courses: [{ n: "Монголбанк", url: "https://www.mongolbank.mn", mn: true }, { n: "Санхүү Эдийн Засгийн Их Сургууль (СЭЗИС)", url: "https://www.ufe.edu.mn", mn: true }, { n: "Үндэсний статистикийн хорооны мэдээллийн сан (1212.mn)", url: "https://www.1212.mn", mn: true }, { n: "Marginal Revolution University", url: "https://mru.org" }, { n: "Khan Academy: Economics", url: "https://www.khanacademy.org/economics-finance-domain" }, { n: "Google Data Analytics Certificate (Coursera)", url: "https://www.coursera.org/professional-certificates/google-data-analytics" }]
  },
  {
    id: "biz", icon: "🚀",
    name: { en: "Business & entrepreneurship", mn: "Бизнес, бизнес эрхлэлт" },
    kw: ["business", "entrepreneur", "startup", "founder", "marketing", "manage", "sales", "company", "бизнес", "компани", "стартап", "маркетинг", "менежер", "үүсгэн байгуулагч", "борлуулалт"],
    why: { en: "Founders learn by starting. Solve a small problem for real people, track what works, and find a mentor who has done it before.",
           mn: "Үүсгэн байгуулагчид эхлүүлж байж сурдаг. Жинхэнэ хүмүүсийн жижиг асуудлыг шийдэж, юу ажилласныг тэмдэглэж, туршлагатай зөвлөгч олоорой." },
    ecs: ["Teen Solutions", "Student Empowerment Program", "Dealy LLC", "Communications & Copywriting дадлага", "Grow With Google", "Global Immersion Youth Program 2026"],
    books: [{ t: "Zero to One", a: "Peter Thiel" }, { t: "The Lean Startup", a: "Eric Ries" }, { t: "Atomic Habits", a: "James Clear" }, { t: "Shoe Dog", a: "Phil Knight" }],
    courses: [{ n: "Санхүү Эдийн Засгийн Их Сургууль (СЭЗИС)", url: "https://www.ufe.edu.mn", mn: true }, { n: "Startup School (Y Combinator)", url: "https://www.startupschool.org" }, { n: "Khan Academy: Entrepreneurship", url: "https://www.khanacademy.org/college-careers-more/entrepreneurship2" }, { n: "Grow with Google", url: "https://grow.google" }]
  },
  {
    id: "edu", icon: "🍎",
    name: { en: "Teaching & education", mn: "Багш, боловсрол" },
    kw: ["teach", "educat", "school", "tutor", "professor", "багш", "боловсрол", "сургууль", "хичээл заах", "профессор"],
    why: { en: "Great teachers change whole classrooms. Tutoring younger students and running workshops, like our seminars, is the best practice you can get.",
           mn: "Сайн багш бүтэн ангийг өөрчилдөг. Дүү нартаа хичээл зааж, манай семинар шиг сургалт явуулах нь хамгийн сайн дадлага." },
    ecs: ["Equity Lab & Afterschool Mongolia дадлага", "Volunteer Center of Mongolia", "Tiny Totes клуб", "Online Mentorship Program", "Youth Wave клуб"],
    books: [{ t: "Mindset", a: "Carol S. Dweck" }, { t: "Make It Stick", a: "Peter C. Brown, Henry L. Roediger III & Mark A. McDaniel" }, { t: "Pedagogy of the Oppressed", a: "Paulo Freire" }],
    courses: [{ n: "Монгол Улсын Боловсролын Их Сургууль (МУБИС)", url: "https://www.msue.edu.mn", mn: true }, { n: "Learning How to Learn (Coursera)", url: "https://www.coursera.org/learn/learning-how-to-learn" }, { n: "Khan Academy", url: "https://www.khanacademy.org" }]
  },
  {
    id: "design", icon: "🎨",
    name: { en: "Design, architecture & arts", mn: "Дизайн, архитектур, урлаг" },
    kw: ["design", "architect", "artist", "art ", "fashion", "film", "music", "animat", "illustrat", "ux", "photo", "draw", "paint", "зурах", "зураг", "дизайн", "архитектур", "зураач", "урлаг", "загвар", "кино", "хөгжим", "анимэйшн", "гэрэл зураг"],
    why: { en: "Designers solve problems people can see and touch. Keep a portfolio from today: every poster, sketch and project counts.",
           mn: "Дизайнер хүмүүсийн харж, хүрч болох асуудлыг шийддэг. Өнөөдрөөс портфолио цуглуулж эхлээрэй: зурагт хуудас, ноорог, төсөл бүр тоологдоно." },
    ecs: ["Design Studio", "GerHub зуны дадлага", "Website Development дадлага", "Communications & Copywriting дадлага", "World Space Week"],
    books: [{ t: "The Design of Everyday Things", a: "Don Norman" }, { t: "Steal Like an Artist", a: "Austin Kleon" }, { t: "Thinking with Type", a: "Ellen Lupton" }],
    courses: [{ n: "Соёл Урлагийн Их Сургууль (СУИС)", url: "https://www.msua.edu.mn", mn: true }, { n: "Canva Design School", url: "https://www.canva.com/designschool/" }, { n: "Google UX Design Certificate (Coursera)", url: "https://www.coursera.org/professional-certificates/google-ux-design" }, { n: "Khan Academy: Arts & humanities", url: "https://www.khanacademy.org/humanities" }]
  },
  {
    id: "media", icon: "📰",
    name: { en: "Journalism, media & writing", mn: "Сэтгүүл зүй, медиа, бичих" },
    kw: ["journal", "writer", "writing", "media", "reporter", "author", "communicat", "social media", "content", "сэтгүүл", "зохиолч", "бичих", "медиа", "сурвалжлагч", "контент", "олон нийтийн сүлжээ"],
    why: { en: "Writers and reporters help people understand what matters. Write every week, publish somewhere, and ask for edits.",
           mn: "Зохиолч, сурвалжлагч хүмүүст юу чухал болохыг ойлгуулдаг. Долоо хоног бүр бичиж, хаа нэг газар нийтэлж, засвар хүсээрэй." },
    ecs: ["Mongolian Teen Journalist клуб", "Communications & Copywriting дадлага", "Эмэгтэйчүүдийн цахим хамгааллын хөтөлбөр", "Youth Wave клуб", "Sociology Summer School"],
    books: [{ t: "On Writing Well", a: "William Zinsser" }, { t: "Bird by Bird", a: "Anne Lamott" }, { t: "Factfulness", a: "Hans Rosling" }],
    courses: [{ n: "МОНЦАМЭ мэдээллийн агентлаг", url: "https://www.montsame.mn", mn: true }, { n: "Монгол Улсын Их Сургууль (МУИС)", url: "https://www.num.edu.mn", mn: true }, { n: "Khan Academy: Grammar", url: "https://www.khanacademy.org/humanities/grammar" }, { n: "Open Yale Courses", url: "https://oyc.yale.edu" }]
  }
];

// Бүх замд тохирох ерөнхий зөвлөмж
window.PATH_COMMON = {
  books: [{ t: "Atomic Habits", a: "James Clear" }, { t: "Mindset", a: "Carol S. Dweck" }],
  courses: [{ n: "ЭЕШ: Боловсролын үнэлгээний төв (eec.mn)", url: "https://www.eec.mn", mn: true }, { n: "GRIT EDU: хөдөөгийн сурагчдад тэтгэлгийн зөвлөгөө (grit.mn)", url: "https://grit.mn/", mn: true }, { n: "Learning How to Learn (Coursera)", url: "https://www.coursera.org/learn/learning-how-to-learn" }, { n: "Khan Academy", url: "https://www.khanacademy.org" }, { n: "IELTS preparation (British Council)", url: "https://takeielts.britishcouncil.org" }]
};
