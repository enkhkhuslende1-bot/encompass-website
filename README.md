# ENCOMPASS Залуучуудын Зөвлөл — вебсайт

Build хэрэггүй static сайт (HTML + CSS + JS). `index.html`-ийг браузерт нээхэд ажиллана.
Монгол / англи хэл, өдөр / шөнийн горимтой. Анх нээхэд логоны сумнууд хоёр талаас орж ирж логог бүтээнэ (нэг сессэд нэг удаа). Нүүрэнд тал нутгийн зураг, нийтлэлийн карусель, өдрийн ишлэл бий.

A static website (no build step) for the ENCOMPASS youth council. Open `index.html` in a browser.

## Хуудсууд / Pages
| Хаяг | Агуулга |
|---|---|
| `#home` | Нүүр: тал нутгийн hero, тоо баримт, бидний ажил, нийтлэлийн карусель, өдрийн ишлэл |
| `#about` | Бидний тухай: яагаад, хэзээ байгуулагдсан, түүх |
| `#seminars` | Семинарууд + удахгүй болох сэдвүүд |
| `#opportunities` | 59 боломж (шүүлтүүртэй) |
| `#path` | Замаа ол: зорилгоо бичихэд ном, судалгааны өгүүлэл, сургалт, боломж санал болгоно; үнэлгээ, зочдын санал |
| `#research` | Судалгаа, өгүүлэл (DOI) |
| `#team` | ENCOMPASS-ийн ард буй хүмүүс |
| `#policy` | Нийтлэл: Policy by STEM — Instagram постууд |
| `#featured` | Алдрын танхим + биднийг хаанаас олох |

## Файлууд / Files
```
index.html                  Бүтэц + монгол текст
assets/css/style.css        Загвар
assets/js/i18n.js           Англи орчуулга (data-t түлхүүрээр) + жижиг UI үгс
assets/js/quotes.js         Өдрийн урам: 30 ишлэл (QUOTES_START = эхлэх өдөр)
assets/js/data.js           Тохиргоо (сошиал), семинар, түүх, баг, постууд, алдрын танхим
assets/js/opportunities.js  59 боломж (монгол + англи)
assets/js/schools.js        Судалгаанд хамрагдсан сургуулиуд
assets/js/paths.js          "Замаа ол": 11 замын ном, сургалт, боломж, түлхүүр үгс
assets/js/ratings.js        Нэргүй од үнэлгээ
assets/js/finder.js         AI / хайлтын системээр санал, зочдын санал
assets/js/main.js           Таб, хэл, горим, intro, нийтлэлийн карусель, шүүлтүүр, "Замаа ол"
assets/js/logo.js           ENCOMPASS логоны SVG (өдөр: цагаан дээр, шөнө: хар дээр)
assets/img/logo-white.*     Логоны файл — цагаан дэвсгэртэй (өдрийн горим)
assets/img/logo-black.*     Логоны файл — хар дэвсгэртэй (шөнийн горим)
assets/img/hero-fox.png     Нүүрний зураг дахь үнэг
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


## Хүслийн худаг / Wishing Well
The Wishing Well (daily readings, streaks, email reminders) was taken off the site. Its last version, with the Supabase email setup, is kept on the `wishing-well` branch.

## Нийтлэх / Publishing
GitHub Pages: repo → Settings → Pages → `main` branch, `/ (root)`.
Free GitHub accounts can only use Pages on a **public** repository.
