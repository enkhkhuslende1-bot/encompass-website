# ENCOMPASS Залуучуудын Зөвлөл — вебсайт

Build хэрэггүй static сайт (HTML + CSS + JS). `index.html`-ийг браузерт нээхэд ажиллана.
Монгол / англи хэл, өдөр / шөнийн горимтой. Сайт дээр алхаж буй үнэг, өдөр бүрийн урам өгөх ишлэлтэй.

A static website (no build step) for the ENCOMPASS youth council. Open `index.html` in a browser.

## Хуудсууд / Pages
| Хаяг | Агуулга |
|---|---|
| `#home` | Нүүр: танилцуулга, тоо баримт, баг, Policy by STEM, алдрын танхим |
| `#about` | Бидний тухай: яагаад, хэзээ байгуулагдсан, түүх |
| `#seminars` | Семинарууд + удахгүй болох сэдвүүд |
| `#opportunities` | 59 боломж (шүүлтүүртэй) |
| `#path` | Замаа ол: зорилгоо бичихэд ном, судалгааны өгүүлэл, сургалт, боломж санал болгоно; үнэлгээ, зочдын санал |
| `#wish` | Хүслийн худаг: зоосон дээр хүслээ бичиж шиднэ, асуулт, өдрийн уншлага (орд + жилийн амьтан), цуваа, сануулга, календарь (.ics) |
| `#research` | Судалгаа, өгүүлэл (DOI) |
| `#team` | ENCOMPASS-ийн ард буй хүмүүс |
| `#policy` | Policy by STEM — Instagram постууд |
| `#featured` | Алдрын танхим + биднийг хаанаас олох |

## Файлууд / Files
```
index.html                  Бүтэц + монгол текст
assets/js/config.js         Тохиргоо: имэйл сануулгын функцийн хаяг (wishApi)
assets/css/style.css        Загвар
assets/js/i18n.js           Англи орчуулга (data-t түлхүүрээр) + жижиг UI үгс
assets/js/quotes.js         Өдрийн урам: 30 ишлэл (QUOTES_START = эхлэх өдөр)
assets/js/data.js           Тохиргоо (сошиал), семинар, түүх, баг, постууд, алдрын танхим
assets/js/opportunities.js  59 боломж (монгол + англи)
assets/js/schools.js        Судалгаанд хамрагдсан сургуулиуд
assets/js/paths.js          "Замаа ол": 11 замын ном, сургалт, боломж, түлхүүр үгс
assets/js/ratings.js        Нэргүй од үнэлгээ
assets/js/finder.js         AI / хайлтын системээр санал, зочдын санал
assets/js/wish.js           Хүслийн худаг
assets/js/reading.js        Өдрийн уншлага: орд, жилийн амьтан → "Хий / Бүү хий", өдрийн төлөв
assets/js/main.js           Таб, хэл, горим, одод, шүүлтүүр, "Замаа ол"
assets/js/roamer.js         Алхаж буй үнэг
assets/img/fox/             Үнэгний зурагнууд (өдөр бүр солигдоно)
assets/img/wish/            Худаг, зоос
supabase/                   Имэйл сануулга: өгөгдлийн сан, өдөр бүрийн ажил, Edge Function (EMAIL-SETUP.md-г үз)
```

## Түгээмэл засвар / Common edits
- **ENCOMPASS Instagram:** `data.js` → `CONFIG.social` доторх хоосон `url`
- **Шинэ Instagram пост:** `assets/img/posts/`-д зураг нэмээд `data.js` → `POSTS`
- **Алдрын танхим:** `data.js` → `MENTIONS`
- **Багийн гишүүд:** `data.js` → `TEAM`
- **Шинэ ишлэл:** `quotes.js`
- **Шинэ ном, сургалт, академи:** `paths.js`
- **Англи текст:** `i18n.js`

## claude.ai дээр ба бусад газар / On claude.ai vs. elsewhere
Some features use claude.ai's artifact services when the site runs there, and fall back elsewhere (e.g. GitHub Pages):

| Feature | On claude.ai | Elsewhere |
|---|---|---|
| Star ratings, visitor suggestions | Shared between visitors | Saved on each device only |
| "Picked for your answer" | Claude with web search | Open Library + OpenAlex search |
| Wishing well email sign-up | Saved privately for the team | Daily reminder emails once `wishApi` is set in `config.js`; otherwise calendar reminders only |

Daily reminder emails run on Supabase + Resend (or Brevo). Setup, step by step: **[EMAIL-SETUP.md](EMAIL-SETUP.md)**.

## Нийтлэх / Publishing
GitHub Pages: repo → Settings → Pages → `main` branch, `/ (root)`.
Free GitHub accounts can only use Pages on a **public** repository.
