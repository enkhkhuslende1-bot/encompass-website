# Wishing Well email reminders: setup

When this is set up, a visitor who leaves their email at the Wishing Well:

1. gets one email with a **Start my reminders** button (nothing else is sent until they tap it);
2. then gets **one reminder every morning at 8:00 Ulaanbaatar time** for 30 days, of the kind they picked
   (what they want / what they could have / what to do / all three in turn), plus a book every 7th day if they ticked books;
3. gets a closing email on day 31, and their wish and email are **deleted**.

Every reminder has a **Stop** link, and mail apps show their own one-click unsubscribe button. Stopping deletes the wish and email at once.
Requests that nobody confirms are deleted after 48 hours.

It uses two free services: **Supabase** (stores the wishes, runs the daily job) and **Resend** (sends the emails).
Everything is done in the browser; you don't need to install anything.

---

## What you need first

- The website live on **GitHub Pages** (repo public → Settings → Pages → `main`, `/ (root)`).
- **A domain you own** (for example `encompass.mn` or an `.org`, about $10–15 a year), with access to its DNS settings.
  Email services only deliver to other people's inboxes from a domain you have verified.
  Without one, Resend can send only to the email address you signed up with, which is enough to test everything.

## 1. Resend (sending the emails)

1. Sign up at **resend.com**.
2. **Domains → Add domain**, enter your domain, and add the DNS records it shows at the place where you bought the domain.
   Wait until the domain shows **Verified** (minutes to a few hours).
3. **API Keys → Create API key**, permission *Sending access*. Copy the key (it starts with `re_`); it is shown once.

Free plan: 100 emails a day, 3,000 a month, so up to about 90 people can be getting reminders at the same time.
To use **Brevo** instead (300 a day free), see [Using Brevo](#using-brevo-instead-of-resend) below.

## 2. Supabase project and table

1. Sign up at **supabase.com** → **New project**. Pick the region nearest Mongolia (Seoul, Tokyo or Singapore) and save the database password somewhere safe.
2. Open **SQL Editor → New query**, paste everything in [`supabase/setup.sql`](supabase/setup.sql), and press **Run**.
   This makes the `wish_subscribers` table and locks it so the website can't read it directly.

## 3. The `wish` function

1. In Supabase, open **Edge Functions → Deploy a new function → Via editor**.
2. Name it exactly **`wish`**.
3. Delete the sample code, paste everything in [`supabase/functions/wish/index.ts`](supabase/functions/wish/index.ts), and deploy.
4. In the function's settings, **turn off JWT verification** ("Verify JWT" / "Enforce JWT verification").
   The links in the emails and the daily job don't carry a login, so with it on they are refused.

(With the Supabase CLI instead: `supabase functions deploy wish --no-verify-jwt`.)

## 4. Secrets for the function

**Edge Functions → Secrets**, add:

| Name | Value |
|---|---|
| `RESEND_API_KEY` | the `re_…` key from step 1 |
| `EMAIL_FROM` | `ENCOMPASS <wish@your-domain.org>` (an address on your verified domain; for testing without a domain: `ENCOMPASS <onboarding@resend.dev>`) |
| `CRON_SECRET` | 40 or more random letters and digits (a password manager can make one). Keep a copy for step 5. |
| `SITE_URL` | only if the site isn't at `https://enkhkhuslende1-bot.github.io/encompass-website/`, e.g. once you have your own domain |
| `REPLY_TO` | optional: where replies to the reminders should go |

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are already there; don't add them.

## 5. The 8:00 daily job

1. Open [`supabase/cron.sql`](supabase/cron.sql) and replace:
   - `YOUR-PROJECT-REF` with your project's id (the part before `.supabase.co` in **Project Settings → API → Project URL**);
   - `YOUR-CRON-SECRET` with the same `CRON_SECRET` as in step 4.
2. Paste it into **SQL Editor** and **Run**.

The job runs every 10 minutes from 8:00 to 9:50 Ulaanbaatar time; each person still gets only one email a day,
so the later runs only finish anything an earlier run didn't get to.

## 6. Connect the website

On GitHub, open `assets/js/config.js`, click the pencil, and set:

```js
  wishApi: "https://YOUR-PROJECT-REF.supabase.co/functions/v1/wish"
```

Commit to `main`. GitHub Pages updates in a minute or two.

## 7. Test it

1. On the live site, make a wish and leave **your own** email.
2. Open the email, tap **Start my reminders**, then tap the button on the page that opens.
3. The first reminder comes the next morning. To get one right away, run this in **SQL Editor** (put your email in):

```sql
update public.wish_subscribers set last_sent_on = null where email = 'you@example.com';
select net.http_post(
  url     := (select decrypted_secret from vault.decrypted_secrets where name = 'wish_daily_url'),
  headers := jsonb_build_object('Content-Type', 'application/json',
             'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'wish_cron_secret')),
  body    := '{}'::jsonb, timeout_milliseconds := 120000);
```

If nothing arrives: **Edge Functions → wish → Logs** shows what went wrong, and
`select * from net._http_response order by created desc limit 5;` shows what the function answered the job. Check spam too.

## Who can see the wishes

Only people with access to the Supabase project (**Table Editor → wish_subscribers**). The website itself can't read the table.
Resend sees the email addresses and the email text, because it delivers them.

Many visitors are school students. Consider adding a line to the sign-up box asking anyone under 16 to check with a parent first.

## Using Brevo instead of Resend

Sign up at **brevo.com**, verify your domain (Senders, domains & dedicated IPs → Domains), create an API key (SMTP & API → API keys), then set these secrets instead of `RESEND_API_KEY`:

| Name | Value |
|---|---|
| `EMAIL_PROVIDER` | `brevo` |
| `BREVO_API_KEY` | the Brevo key |
| `EMAIL_FROM` | `ENCOMPASS <wish@your-domain.org>` |

## Limits you can change

In `index.ts`: `DAYS` (reminders per wish, 30), `PENDING_HOURS` (how long a confirmation link works, 48).
Secret `MAX_NEW_PER_HOUR` (default 40): new sign-ups accepted per hour, which protects your email quota from spam.
One address gets at most one confirmation email per 10 minutes and three per day.

## Stopping everything

In **SQL Editor**: `select cron.unschedule('wish-daily');` stops the daily emails. Emptying `wishApi` in `config.js` turns the email box back into calendar-only reminders.
