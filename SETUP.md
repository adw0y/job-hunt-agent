# Setup

About 30 minutes, most of it waiting on signups. Do them in order — later steps need earlier ones.

Nothing here costs money. Every service below has a free tier that this project stays inside.

---

## 1 · Your details (10 min, do this first)

Nothing sends until this is done, and `assertProfileComplete()` enforces that.

**`profile/me.ts`** — open it and replace every `todo(...)` with the real thing.

The fields that are not obvious:

- **`education.shortName`** — how you'd say it out loud to a stranger ("IIT Kgp", "BITS
  Pilani"), not the registrar's version. It goes in your sign-off and subject line.
- **`availability`** — when you can start and in what shape. This line goes into every email.
  It is the most commonly missing sentence in a student's cold email: a hiring manager's first
  disqualifying question is "can they actually start?", and an unanswered question gets the
  pessimistic answer for free.
- **`credentials`** — your 4-6 strongest items. **A number beats an adjective.** Name the
  thing you built, not the team you sat on. One line each. Four real ones beat six with two
  weak entries. These go out verbatim; nothing paraphrases them.
- **`subject`** — deliberately not interpolated with the role or company. A fixed human
  sentence cannot produce the 130-character subject line containing somebody's funding
  announcement that the interpolated version did. Lowercase and a smiley are fine if that is
  what you want: it reads as something a person typed in a hurry, which is the point.
- **`ownAddresses`** — every address that is yours, including your college one and any shared
  inbox you sit behind. The agent scrapes hiring posts at volume and will eventually find one
  you wrote. Cold-emailing yourself also starts a follow-up sequence against your own
  auto-reply, which then bumps itself for 24 days.

Check your work — this prints the actual email a founder would receive:

```bash
npx tsx scripts/check-outreach-template.mts
npx tsx scripts/check-job-outreach.mts
```

**`profile/resume.json`** — the structured resume. The tailorer rewords these bullets against
each job description under hard no-invention rules, so **whatever you write here is the
ceiling on what it can ever claim**. Anything you leave out can never appear.

**`profile/answers.json`** — reusable form answers. A blank field is left for you to fill by
hand, which is safe. A *wrong* field gets submitted, which is not.

**`profile/resume.pdf`** — drop your resume PDF at exactly this path. It is attached to every
outreach email. The recipient sees it named `Firstname_Lastname_Resume.pdf`.

---

## 2 · Accounts (15 min)

Copy the template first — every key below has its signup link beside it in the file:

```bash
cp .env.example .env.local
```

### Required

**Upstash Redis** — https://console.upstash.com → Create Database → REST API tab
Copy `KV_REST_API_URL` and `KV_REST_API_TOKEN`. This is the entire database.

**Gemini** — https://aistudio.google.com/apikey

> ⚠️ The free tier is **20 requests per day per project**, and founder outreach costs 2 per
> row. One key caps the whole system at ~8 rows a day. Create 3-5 Google Cloud projects, one
> key each, and list them comma-separated in `GEMINI_API_KEYS`. Keys from the *same* project
> share one quota and buy you nothing. The code rotates on a 429 automatically.

**Telegram** — message **@BotFather** in the Telegram app:
1. `/newbot`, pick a name and a username ending in `bot`
2. Copy the token it gives you → `TELEGRAM_BOT_TOKEN`
3. Message your own bot once (say "hi") so it may DM you
4. Open `https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates`, find `"chat":{"id":123456789` →
   `TELEGRAM_CHAT_ID`
5. `TELEGRAM_WEBHOOK_SECRET` — any random string: `openssl rand -hex 16`

**Gmail** — https://myaccount.google.com/apppasswords (needs 2-Step Verification on first)
A **16-character App Password**, not your account password. The same credentials send over
SMTP and read replies over IMAP. The IMAP side only ever reads — never marks seen, moves or
deletes.

### Optional, all free, in order of how much they help

| | Where | Free tier | What you lose without it |
|---|---|---|---|
| **Hunter.io** | hunter.io/api-keys | ~25-50/mo | Only reaches posts that publish an address |
| **Apify** | console.apify.com | $5/mo credit | LinkedIn hiring posts — the best lead source |
| **Serper** | serper.dev | 2,500 one-off | LinkedIn job pages guest search won't show |
| **Firecrawl** | firecrawl.dev | ~500 pages/mo | workatastartup and other JS-only boards |

---

## 3 · Run it locally

```bash
npm install
npm run dev
```

http://localhost:3000. Trigger a run from the **Discover** agent card rather than waiting for
a cron.

Expect few or no matches on the first run — the filters are title-anchored and deliberately
strict. Errors from individual sources are normal and are reported per source; the run
survives them.

---

## 4 · Deploy (5 min)

The crons only run once this is deployed. Vercel Hobby is free.

1. Push to GitHub. **Make the repo private** — it will contain your resume, your phone number
   and your contact list.
2. https://vercel.com/new → import the repo. Framework preset Next.js, everything else default.
3. **Environment Variables** → add every filled-in line from your `.env.local`. Leave all
   three environment checkboxes ticked.
4. Deploy, then visit `https://<your-url>/api/discover`. You should see:
   ```json
   { "ok": true, "fetched": 61, "filtered": 0, "newCount": 0, "errors": [] }
   ```
   and a Telegram message.

`vercel.json` already declares the two crons — Hobby's limit, which is why discovery runs at
03:00 UTC and everything else shares 03:47 UTC.

**Set `DASHBOARD_PASSWORD` before you deploy.** The dashboard shows your contacts, your drafts
and your mailbox state on a public `.vercel.app` URL.

---

## 5 · Turn on sending — only when you're ready

Everything above runs in **draft-only** mode. Drafts get written; nothing leaves your mailbox.

Read a few drafts on the dashboard first. Send two or three by hand. When the copy reads the
way you'd write it yourself:

```bash
JOB_SEND_MAX_PER_DAY=3        # unattended job applications
AUTO_SEND_MAX_PER_DAY=2       # unattended founder outreach
FOLLOW_UP_MAX_PER_RUN=5       # follow-up bumps
```

Start small. These add up in the same Gmail, and a personal address sending 20 cold emails a
morning gets flagged as spam regardless of how good the writing is. Set any of them back to
`0` to stop that pipeline immediately — no redeploy needed.

Check what *would* go out before it does: the funding and job send passes both support a dry
run from the dashboard, which lists every candidate row without sending.

---

## Troubleshooting

**"profile/me.ts is incomplete — refusing to send"** — working as intended. The error names
every remaining field. Or run `npx tsx scripts/check-outreach-template.mts`.

**"Gmail rejected the login"** — `GMAIL_APP_PASSWORD` must be the 16-character App Password
with 2-Step Verification enabled, not your account password.

**Discovery finds nothing** — usually correct. The filters are title-anchored and generic
boards are sparse for early-career roles. `scripts/check-filters.mts` shows exactly what
passes. If *every* source errors, check `KV_REST_API_URL`.

**An agent card pulses "running" forever** — it can't; anything older than 7 minutes is
reported dead. If a card says dead, that run was killed at Vercel's `maxDuration`.

**Apify stops returning rows** — the $5 monthly credit is spent. It fails as "no new matches",
which looks identical to a quiet day. Check the Apify console.
