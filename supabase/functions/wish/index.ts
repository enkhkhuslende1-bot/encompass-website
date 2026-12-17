// ENCOMPASS Wishing Well: email reminders (Supabase Edge Function "wish").
//
//   POST /wish/subscribe    from the website: saves a pending wish and emails a confirmation link
//   POST /wish/confirm      from the website, when the visitor taps "Start my reminders"
//   POST /wish/unsubscribe  from the website's "Stop" button, or a mail app's one-click unsubscribe
//   POST /wish/daily        from the scheduled job (needs the x-cron-secret header): sends today's reminders
//
// Secrets (Supabase → Edge Functions → Secrets):
//   EMAIL_PROVIDER   "resend" (default) or "brevo"
//   RESEND_API_KEY / BREVO_API_KEY
//   EMAIL_FROM       e.g. "ENCOMPASS <wish@your-domain.org>" (an address on a domain verified with the provider)
//   CRON_SECRET      long random text; the same value goes into cron.sql
//   SITE_URL         optional, default https://enkhkhuslende1-bot.github.io/encompass-website/
//   ALLOWED_ORIGINS  optional, comma-separated; default is SITE_URL's origin
//   REPLY_TO         optional reply-to address
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
//
// Deploy with JWT verification off (links from emails and the scheduled job carry no login).

const DAYS = 30;               // reminders per wish
const PENDING_HOURS = 48;      // how long a confirmation link works
const BATCH = 100;             // rows per daily run (the job runs every 10 minutes from 8:00 to 9:50)
const TIME_BUDGET_MS = 110_000;

const env = (k: string, d = "") => (Deno.env.get(k) ?? "").trim() || d;
const siteUrl = () => env("SITE_URL", "https://enkhkhuslende1-bot.github.io/encompass-website/").replace(/\/*$/, "/");
const dbUrl = () => env("SUPABASE_URL").replace(/\/+$/, "");
const fnUrl = () => dbUrl() + "/functions/v1/wish";
const origins = () => env("ALLOWED_ORIGINS", new URL(siteUrl()).origin).split(",").map(s => s.trim().replace(/\/+$/, "")).filter(Boolean);

type Book = { title: string; by: string; why: string };
type Day = { date: string; head: string; sign: string; dos: string[]; donts: string[]; areas: { name: string; level: string; lv: number }[]; type: string; text: string };
type Body = { email?: unknown; wish?: unknown; lang?: unknown; blocker?: unknown; pref?: unknown; books?: unknown; website?: unknown;
  msgs?: { want?: unknown; could?: unknown; todo?: unknown }; bookList?: unknown; signs?: unknown; days?: unknown };
type Row = {
  id: string; email: string; lang: "mn" | "en"; wish: string; blocker: string; pref: "want" | "could" | "todo" | "mix";
  books_on: boolean; msgs: { want: string[]; could: string[]; todo: string[] }; book_list: Book[]; signs: string | null; days: Day[] | null;
  confirm_token: string | null; unsub_token: string; created_at: string; confirmed_at: string | null;
  last_sent_on: string | null; sent_count: number;
};

/* ───────── helpers ───────── */
const clean = (v: unknown, max: number) => typeof v === "string"
  ? Array.from(v, ch => ch < " " || ch === "\u007f" ? " " : ch).join("").replace(/\s+/g, " ").trim().slice(0, max) : "";
const list = (v: unknown, n: number, max: number) => Array.isArray(v) ? v.map(x => clean(x, max)).filter(Boolean).slice(0, n) : [];
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const EMAIL_RE = /^[^\s@<>(),;:"\[\]\\]+@[^\s@<>(),;:"\[\]\\]+\.[^\s@<>(),;:"\[\]\\]{2,}$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{24,100}$/;
const BLOCKERS = ["money", "time", "habit", "skill", "fear", "people", "clarity"];
const PREFS = ["want", "could", "todo", "mix"];
const TYPES = ["want", "could", "todo"] as const;
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600e3).toISOString();
// Ulaanbaatar is UTC+8 all year
const todayUB = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);

function token() {
  const b = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function same(a: string, b: string) {
  if (!a || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
function json(body: unknown, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(body), { status, headers: { ...headers, "content-type": "application/json; charset=utf-8" } });
}
function corsFor(req: Request) {
  const o = req.headers.get("origin"), ok = origins();
  const h: Record<string, string> = { "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info", "Vary": "Origin" };
  if (o && (ok.includes("*") || ok.includes(o))) h["Access-Control-Allow-Origin"] = o;
  return h;
}

/* ───────── database (PostgREST with the service key) ───────── */
async function db(method: string, params: Record<string, string>, body?: unknown, prefer?: string) {
  const key = env("WISH_DB_KEY") || env("SUPABASE_SERVICE_ROLE_KEY");
  const h: Record<string, string> = { apikey: key, "content-type": "application/json" };
  if (key.startsWith("eyJ")) h.Authorization = "Bearer " + key; // legacy JWT keys; new sb_secret_ keys go in apikey only
  if (prefer) h.Prefer = prefer;
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${dbUrl()}/rest/v1/wish_subscribers${qs ? "?" + qs : ""}`, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  if (!res.ok) throw new Error(`db ${method} ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}
const ROW = "return=representation";

/* ───────── email ───────── */
async function sendEmail(m: { to: string; subject: string; html: string; text: string; unsub?: string }) {
  const provider = env("EMAIL_PROVIDER", "resend").toLowerCase();
  const from = env("EMAIL_FROM");
  if (!from) throw new Error("EMAIL_FROM is not set");
  const headers: Record<string, string> = {};
  if (m.unsub) { headers["List-Unsubscribe"] = `<${m.unsub}>`; headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click"; }
  const replyTo = env("REPLY_TO");
  let res: Response;
  if (provider === "brevo") {
    const mm = from.match(/^\s*"?(.*?)"?\s*<([^>]+)>\s*$/);
    const sender = mm ? { name: mm[1], email: mm[2] } : { email: from };
    res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST", headers: { "api-key": env("BREVO_API_KEY"), "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender, to: [{ email: m.to }], subject: m.subject, htmlContent: m.html, textContent: m.text, headers, ...(replyTo ? { replyTo: { email: replyTo } } : {}) }),
    });
  } else {
    res = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: "Bearer " + env("RESEND_API_KEY"), "content-type": "application/json" },
      body: JSON.stringify({ from, to: [m.to], subject: m.subject, html: m.html, text: m.text, headers, ...(replyTo ? { reply_to: replyTo } : {}) }),
    });
  }
  if (!res.ok) throw new Error(`${provider} ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

/* ───────── email content ───────── */
const L = {
  head: ["ENCOMPASS · ХҮСЛИЙН ХУДАГ", "ENCOMPASS · WISHING WELL"],
  type: { want: ["Чиний хүсэл", "What you want"], could: ["Чамд юу бий болох вэ", "What you could have"], todo: ["Өнөөдөр хийх зүйл", "What to do today"] },
  yourWish: ["Таны хүсэл", "Your wish"],
  do: ["Хий", "Do"], dont: ["Бүү хий", "Don't"],
  book: ["Энэ долоо хоногийн ном", "Book of the week"],
  open: ["Хүслийн худгийг нээх", "Open the Wishing Well"],
  count: (n: number) => [`${DAYS} сануулгын ${n}-р нь.`, `Reminder ${n} of ${DAYS}.`],
  why: ["Та ENCOMPASS-ын Хүслийн худагт сануулга авахыг хүсч, имэйлээ баталгаажуулсан тул энэ захидлыг илгээв.", "You get this because you asked for reminders at the ENCOMPASS Wishing Well and confirmed your email."],
  stop: ["Сануулгыг зогсоох", "Stop these reminders"],
  cSubject: ["Хүслийн худгийн сануулгаа баталгаажуулна уу", "Confirm your Wishing Well reminders"],
  cBody: ["Хэн нэгэн (магадгүй та) энэ имэйл хаягаар ENCOMPASS-ын Хүслийн худгаас өдөр бүр сануулга авахыг хүссэн байна. Эхлүүлэх бол доорх товч дээр дарна уу.",
          "Someone (we hope you) asked for daily reminders from the ENCOMPASS Wishing Well at this email address. Tap the button to start them."],
  cButton: ["Сануулгаа эхлүүлэх", "Start my reminders"],
  cIgnore: [`Хэрэв та биш бол энэ имэйлийг үл тоомсорлоорой. Юу ч илгээгдэхгүй бөгөөд хүсэлт ${PENDING_HOURS} цагийн дараа устна.`,
            `If this wasn't you, ignore this email. Nothing will be sent, and the request is deleted after ${PENDING_HOURS} hours.`],
  eSubject: [`${DAYS} хоног өнгөрлөө. Шинэ хүсэл хүсэх үү?`, `Your ${DAYS} days are up. Make a new wish?`],
  eBody: [`${DAYS} хоногийн сануулга дууслаа. Хүсэл чинь ойртсон уу? Хүссэн үедээ шинэ хүсэл хүсээрэй.`, `Your ${DAYS} days of reminders are done. Has your wish come closer? Make a new one whenever you like.`],
  eButton: ["Шинэ хүсэл хүсэх", "Make a new wish"],
  eGone: ["Таны хүсэл, имэйлийг бид жагсаалтаасаа устгалаа.", "We have deleted your wish and email from our list."],
};
const k = (r: { lang: string }) => r.lang === "en" ? 1 : 0;

function layout(lang: number, inner: string, foot: string) {
  return `<!doctype html><html lang="${lang ? "en" : "mn"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#e9f3f6">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e9f3f6;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:#03678b;color:#ffffff;padding:16px 24px;font:600 12px/1.4 Arial,Helvetica,sans-serif;letter-spacing:.14em">${esc(L.head[lang])} <span style="color:#f6c731">★</span></td></tr>
<tr><td style="padding:28px 24px 24px;color:#0b0b0b;font:16px/1.6 Georgia,'Times New Roman',serif">${inner}</td></tr>
<tr><td style="padding:16px 24px;background:#f6f6f1;color:#555555;font:12px/1.6 Arial,Helvetica,sans-serif">${foot}</td></tr>
</table></td></tr></table></body></html>`;
}
const button = (href: string, label: string) =>
  `<p style="margin:24px 0 4px"><a href="${esc(href)}" style="display:inline-block;background:#f6c731;color:#0b0b0b;text-decoration:none;font:700 15px/1 Arial,Helvetica,sans-serif;padding:14px 22px;border-radius:999px">${esc(label)}</a></p>`;

function messageFor(r: Row, d: number) {
  const type = r.pref === "mix" ? TYPES[d % 3] : r.pref;
  const l = (r.msgs && r.msgs[type]) || [];
  const text = l.length ? l[Math.floor(r.pref === "mix" ? d / 3 : d) % l.length] : "";
  return { type, text };
}
const stopLink = (r: Row) => `${siteUrl()}?wish=stop&t=${encodeURIComponent(r.unsub_token)}#wish`;
const oneClick = (r: Row) => `${fnUrl()}/unsubscribe?t=${encodeURIComponent(r.unsub_token)}`;

export function confirmEmail(r: Row) {
  const i = k(r), link = `${siteUrl()}?wish=confirm&t=${encodeURIComponent(r.confirm_token || "")}#wish`;
  // No visitor-written text here: a stranger could type someone else's address.
  return {
    subject: L.cSubject[i],
    html: layout(i, `<p style="margin:0">${esc(L.cBody[i])}</p>${button(link, L.cButton[i])}`, esc(L.cIgnore[i])),
    text: `${L.cBody[i]}\n\n${L.cButton[i]}: ${link}\n\n${L.cIgnore[i]}\n`,
  };
}
const lvColor = ["#11865a", "#444444", "#d7222a"];
function readingHtml(day: Day) {
  const cell = (a: Day["areas"][number]) => `<td style="padding:8px 10px;border:1px solid #e3e3dc;border-radius:10px;font:12px/1.4 Arial,Helvetica,sans-serif;color:#666666">${esc(a.name)}<br><b style="font-size:14px;color:${lvColor[a.lv] || "#444444"}">${esc(a.level)}</b></td>`;
  return `${day.sign ? `<p style="margin:12px 0 0;font:15px/1.5 Arial,Helvetica,sans-serif;color:#222222">${esc(day.sign)}</p>` : ""}
${day.areas.length ? `<table role="presentation" cellpadding="0" cellspacing="6" style="margin:14px -6px 0"><tr>${day.areas.map(cell).join("")}</tr></table>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;font:14px/1.6 Arial,Helvetica,sans-serif"><tr>
<td valign="top" width="50%" style="padding-right:8px"><b style="font-size:12px;letter-spacing:.12em;text-transform:uppercase">%DO%</b><br>${day.dos.map(esc).join("<br>")}</td>
<td valign="top" width="50%"><b style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#d7222a">%DONT%</b><br>${day.donts.map(esc).join("<br>")}</td></tr></table>`;
}
export function dailyEmail(r: Row, d: number, today = "") {
  const i = k(r), day = (r.days || []).find(x => x.date === today) || null;
  const m = day && day.text ? { type: day.type as (typeof TYPES)[number], text: day.text } : messageFor(r, d), label = L.type[m.type][i];
  const book = r.books_on && r.book_list.length && d % 7 === 6 ? r.book_list[Math.floor(d / 7) % r.book_list.length] : null;
  const bookUrl = book ? "https://openlibrary.org/search?q=" + encodeURIComponent(book.title + " " + (book.by || "")) : "";
  const wishPart = `<p style="margin:0 0 10px;color:#d7222a;font:700 12px/1.4 Arial,Helvetica,sans-serif;letter-spacing:.14em;text-transform:uppercase">${esc(label)}</p>
<p style="margin:0;font:italic 22px/1.45 Georgia,'Times New Roman',serif">${esc(m.text)}</p>`;
  const inner = (day ? `${r.signs ? `<p style="margin:0 0 8px;color:#03678b;font:600 12px/1.4 Arial,Helvetica,sans-serif;letter-spacing:.06em">${esc(r.signs)}</p>` : ""}
<p style="margin:0;font:italic 26px/1.35 Georgia,'Times New Roman',serif">${esc(day.head)}</p>
${readingHtml(day).replace("%DO%", esc(L.do[i])).replace("%DONT%", esc(L.dont[i]))}
<div style="border-top:1px dashed #d6d6cf;margin:20px 0 16px"></div>
${wishPart.replace("font:italic 22px", "font:italic 18px")}` : wishPart) + `
<p style="margin:22px 0 0;color:#444444;font-size:14px"><b>${esc(L.yourWish[i])}:</b> ${esc(r.wish)}</p>
${book ? `<p style="margin:14px 0 0;font-size:14px"><b>${esc(L.book[i])}:</b> <a href="${esc(bookUrl)}" style="color:#03678b">${esc(book.title)}</a>${book.by ? " — " + esc(book.by) : ""}${book.why ? `<br><span style="color:#555555">${esc(book.why)}</span>` : ""}</p>` : ""}
${button(siteUrl() + "#wish", L.open[i])}`;
  const foot = `${esc(L.count(d + 1)[i])} ${esc(L.why[i])}<br><a href="${esc(stopLink(r))}" style="color:#03678b">${esc(L.stop[i])}</a>`;
  const readingText = day ? `${r.signs ? r.signs + "\n\n" : ""}${day.head}\n\n${day.sign ? day.sign + "\n\n" : ""}${day.areas.map(a => `${a.name}: ${a.level}`).join(" · ")}\n${L.do[i]}: ${day.dos.join(", ")}\n${L.dont[i]}: ${day.donts.join(", ")}\n\n` : "";
  return {
    subject: day ? `✨ ${day.head}` : `✨ ${label} · ${i ? "Wishing Well" : "Хүслийн худаг"}`,
    html: layout(i, inner, foot),
    text: `${readingText}${label.toUpperCase()}\n\n${m.text}\n\n${L.yourWish[i]}: ${r.wish}\n${book ? `\n${L.book[i]}: ${book.title}${book.by ? " — " + book.by : ""}\n${bookUrl}\n` : ""}\n${L.open[i]}: ${siteUrl()}#wish\n\n${L.count(d + 1)[i]} ${L.why[i]}\n${L.stop[i]}: ${stopLink(r)}\n`,
    unsub: oneClick(r),
  };
}
export function endEmail(r: Row) {
  const i = k(r);
  return {
    subject: L.eSubject[i],
    html: layout(i, `<p style="margin:0">${esc(L.eBody[i])}</p><p style="margin:16px 0 0;color:#444444;font-size:14px"><b>${esc(L.yourWish[i])}:</b> ${esc(r.wish)}</p>${button(siteUrl() + "#wish", L.eButton[i])}`, esc(L.eGone[i])),
    text: `${L.eBody[i]}\n\n${L.yourWish[i]}: ${r.wish}\n\n${L.eButton[i]}: ${siteUrl()}#wish\n\n${L.eGone[i]}\n`,
  };
}

/* ───────── actions ───────── */
async function subscribe(req: Request, cors: Record<string, string>) {
  const o = req.headers.get("origin");
  if (o && !cors["Access-Control-Allow-Origin"]) return json({ error: "origin" }, 403, cors);
  const b = await req.json().catch(() => null) as Body | null;
  if (!b || typeof b !== "object") return json({ error: "bad_request" }, 400, cors);
  if (b.website) return json({ ok: true }, 200, cors); // hidden field only bots fill in

  const email = clean(b.email, 200).toLowerCase();
  const wish = clean(b.wish, 200);
  const msgs = { want: list(b.msgs?.want, 7, 220), could: list(b.msgs?.could, 7, 220), todo: list(b.msgs?.todo, 7, 220) };
  if (!EMAIL_RE.test(email) || !wish || !msgs.want.length || !msgs.could.length || !msgs.todo.length) return json({ error: "bad_request" }, 400, cors);
  const days: Day[] = (Array.isArray(b.days) ? b.days : []).slice(0, 31).map((x: Record<string, unknown> | null) => {
    const o = x || {};
    const areas = (Array.isArray(o.areas) ? o.areas : []).slice(0, 4).map((a: Record<string, unknown> | null) => ({ name: clean(a?.name, 20), level: clean(a?.level, 20), lv: [0, 1, 2].includes(a?.lv as number) ? a?.lv as number : 1 })).filter(a => a.name && a.level);
    return { date: /^\d{4}-\d{2}-\d{2}$/.test(String(o.date)) ? String(o.date) : "", head: clean(o.head, 160), sign: clean(o.sign, 240), dos: list(o.dos, 3, 50), donts: list(o.donts, 3, 50),
      areas, type: typeof o.type === "string" && TYPES.includes(o.type as (typeof TYPES)[number]) ? o.type : "want", text: clean(o.text, 220) };
  }).filter((x: Day) => x.date && x.head);
  const book_list: Book[] = (Array.isArray(b.bookList) ? b.bookList : []).slice(0, 3)
    .map((x: Record<string, unknown> | null) => ({ title: clean(x?.title, 160), by: clean(x?.by, 120), why: clean(x?.why, 220) })).filter((x: Book) => x.title);

  // Limits: one confirmation email per address per 10 minutes and 3 per day; a cap on all new requests per hour.
  const recent: { created_at: string }[] = await db("GET", { select: "created_at", email: "eq." + email, created_at: "gt." + hoursAgo(24), order: "created_at.desc", limit: "3" });
  if (recent.length >= 3 || (recent[0] && Date.parse(recent[0].created_at) > Date.now() - 10 * 60e3)) return json({ ok: true }, 200, cors);
  const cap = Number(env("MAX_NEW_PER_HOUR", "40"));
  const lastHour: unknown[] = await db("GET", { select: "id", confirmed_at: "is.null", created_at: "gt." + hoursAgo(1), limit: String(cap) });
  if (lastHour.length >= cap) return json({ error: "busy" }, 429, cors);

  const row = {
    email, wish, msgs, book_list, days, signs: clean(b.signs, 80) || null,
    lang: b.lang === "en" ? "en" : "mn",
    blocker: typeof b.blocker === "string" && BLOCKERS.includes(b.blocker) ? b.blocker : "clarity",
    pref: typeof b.pref === "string" && PREFS.includes(b.pref) ? b.pref : "mix",
    books_on: !!b.books,
    confirm_token: token(), unsub_token: token(),
  };
  const [saved]: Row[] = await db("POST", { select: "*" }, row, ROW);
  try {
    await sendEmail({ to: email, ...confirmEmail(saved) });
  } catch (e) {
    console.error("confirm email failed", saved.id, String(e));
    await db("DELETE", { id: "eq." + saved.id });
    return json({ error: "email" }, 502, cors);
  }
  return json({ ok: true }, 200, cors);
}

async function readToken(req: Request) {
  const q = new URL(req.url).searchParams.get("t");
  if (q) return q;
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  return b && typeof b.t === "string" ? b.t : "";
}

async function confirm(req: Request, cors: Record<string, string>) {
  const t = await readToken(req);
  if (!TOKEN_RE.test(t)) return json({ error: "bad_token" }, 400, cors);
  const rows: Row[] = await db("PATCH", { confirm_token: "eq." + t, confirmed_at: "is.null", created_at: "gt." + hoursAgo(PENDING_HOURS), select: "id,email,lang" },
    { confirmed_at: new Date().toISOString(), confirm_token: null, last_sent_on: todayUB() }, ROW);
  if (!rows.length) return json({ error: "expired" }, 404, cors);
  // one wish per address: the newly confirmed one replaces any older one
  await db("DELETE", { email: "eq." + rows[0].email, id: "neq." + rows[0].id });
  return json({ ok: true, lang: rows[0].lang }, 200, cors);
}

async function unsubscribe(req: Request, cors: Record<string, string>) {
  const t = await readToken(req);
  if (!TOKEN_RE.test(t)) return json({ error: "bad_token" }, 400, cors);
  await db("DELETE", { unsub_token: "eq." + t });
  return json({ ok: true }, 200, cors);
}

async function daily(req: Request, cors: Record<string, string>) {
  if (!same(req.headers.get("x-cron-secret") || "", env("CRON_SECRET"))) return json({ error: "unauthorized" }, 401, cors);
  const started = Date.now(), today = todayUB(), gap = Number(env("SEND_GAP_MS", "600"));
  await db("DELETE", { confirmed_at: "is.null", created_at: "lt." + hoursAgo(PENDING_HOURS) });
  const due = `(last_sent_on.is.null,last_sent_on.lt.${today})`;
  const rows: Row[] = await db("GET", { select: "*", confirmed_at: "not.is.null", or: due, order: "confirmed_at.asc", limit: String(BATCH) });
  let sent = 0, ended = 0, failed = 0, skipped = 0;
  for (const r of rows) {
    if (Date.now() - started > TIME_BUDGET_MS) break;
    // claim the row first so two overlapping runs can't both email the same person
    const claimed: unknown[] = await db("PATCH", { id: "eq." + r.id, or: due, select: "id" }, { last_sent_on: today }, ROW);
    if (!claimed.length) { skipped++; continue; }
    try {
      if (r.sent_count >= DAYS) {
        await sendEmail({ to: r.email, ...endEmail(r) });
        await db("DELETE", { id: "eq." + r.id });
        ended++;
      } else {
        await sendEmail({ to: r.email, ...dailyEmail(r, r.sent_count, today) });
        await db("PATCH", { id: "eq." + r.id }, { sent_count: r.sent_count + 1 });
        sent++;
      }
    } catch (e) {
      console.error("reminder failed", r.id, String(e));
      await db("PATCH", { id: "eq." + r.id }, { last_sent_on: r.last_sent_on }).catch(() => {});
      failed++;
    }
    if (gap > 0) await sleep(gap);
  }
  return json({ ok: true, today, due: rows.length, sent, ended, failed, skipped }, 200, cors);
}

export async function handle(req: Request): Promise<Response> {
  const cors = corsFor(req);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  const action = new URL(req.url).pathname.split("/").filter(Boolean).pop();
  try {
    if (req.method !== "POST") return json({ error: "method" }, 405, cors);
    if (action === "subscribe") return await subscribe(req, cors);
    if (action === "confirm") return await confirm(req, cors);
    if (action === "unsubscribe") return await unsubscribe(req, cors);
    if (action === "daily") return await daily(req, cors);
    return json({ error: "not_found" }, 404, cors);
  } catch (e) {
    console.error(action, String(e));
    return json({ error: "server" }, 500, cors);
  }
}

Deno.serve(handle);
