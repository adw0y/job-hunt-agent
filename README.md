# Job Hunt Agent

A personal job-hunting system. It scrapes ~15 sources every morning, filters for the roles you
actually want, works out who posted them, drafts a tailored application to that person, and
tracks every thread through to a reply.

**It does not apply for you.** Drafts are written automatically; sending waits for your click
until you explicitly raise the caps in `.env.local`. That is the default on purpose — see
[Sending](#sending) below.

```
 15 sources ──▶ filter ──▶ dedupe ──▶ Redis
                                       │
                                       ├─ find the contact   (email in the post → Hunter)
                                       ├─ tailor the resume  (Gemini, no invention)
                                       ├─ draft the email    (template, never a model)
                                       └─ follow up          (day 3 / 10 / 24, stops on reply)
```

---

## Setup

**→ [SETUP.md](SETUP.md)** is the walkthrough. Roughly 30 minutes, mostly waiting on signups.

The short version:

```bash
npm install
cp .env.example .env.local     # then fill it in — every key has a signup link beside it
# fill in profile/me.ts, profile/resume.json, profile/answers.json
# drop your resume at profile/resume.pdf
npm run dev                    # http://localhost:3000
```

---

## Who it thinks you are

**One file: [`profile/me.ts`](profile/me.ts).** Your name, credentials, sign-off, subject
lines and availability live there and nowhere else. Every email template reads from it.

If you find a name, a college, a metric or an address hardcoded anywhere in `lib/` or `app/`,
that is a bug — it means a template stopped reading the profile. The upstream project this
forks from had that data spread across eight modules, which is how it ended up sending emails
that greeted the recipient correctly and signed off as the wrong person.

Nothing in `me.ts` is ever shown to a model as something it may rewrite. Gemini tailors resume
bullets against a job description under hard no-invention rules; it never touches your figures.

Three other files carry your details:

| File | What it feeds |
|---|---|
| `profile/me.ts` | Every outreach email — intro, credentials, sign-off, subject, availability |
| `profile/resume.json` | The resume tailorer and the generated PDF |
| `profile/answers.json` | The Google Form pre-filler |
| `profile/resume.pdf` | The attachment on every outreach email |

Run `npx tsx scripts/check-outreach-template.mts` to see exactly what your cold email says
before anyone else does.

### Tracks — one email per role family

A VC fund and an AI-engineering team do not want to read the same five bullets. Each family
gets its own intro and its own credentials, drawn from the same CV — what changes is which
true things lead.

| Track | Roles that route here | Leads with |
|---|---|---|
| `product` | PM, APM, product ops, product analyst, **AI PM** | Blinkit, Dream11, CARS24 |
| `consulting` | consulting, **strategy, operations**, program mgmt, business analyst | Alpha Consults, Marico, Rapido |
| `vc` | VC, PE, investment, M&A, deal advisory | Harvard Business School, CARS24 |
| `founders-office` | founder's office, chief of staff, CEO's office, generalist | Quiet, Blinkit, IIT KGP |
| `ai` | AI/ML engineer, GenAI, LLM, computer vision | Blinkit VLM, Quiet on-device |
| `data` | data analyst, data science, analytics, BI | Dream11 holdout cohorts, HBS panel |
| `growth` | growth, GTM, partnerships, marketing | Toddle, Dream11, Marico |
| `engineering` | SWE, backend, frontend, SDE, DevOps | Blinkit, Quiet, Toddle |

Two routing rules earn their keep: **"AI Product Manager" goes to `product`, not `ai`** (it's a
product role that happens to be about AI), and **strategy + operations + business analysis all
share `consulting`** — they hire for the same thing, and four near-identical emails would drift
apart.

A title the categoriser can't resolve — a LinkedIn post headline rather than a job title, which
is most of them — falls back to the general-purpose email. That's deliberate: the broad pitch
beats a confident guess at the wrong family.

Tracks live in `profile/me.ts`; the routing lives in `lib/job-category.ts`. There is **one**
answer to "what family is this role", and `scripts/check-tracks.mts` pins it — including a
check that no category silently falls through to the generic email.

---

## What it targets

Set in [`lib/filters.ts`](lib/filters.ts), and the test file **is** the spec — read
`scripts/check-filters.mts` to see every title that must pass and must be rejected.

- **Functions** — product/PM/APM, founder's office, CEO's office, chief of staff, strategy,
  operations, growth, GTM, partnerships, generalist, data/analytics, VC, AI/ML, software.
- **Stage** — internships, or early-career full-time. Senior / Staff / Principal / Lead /
  Head-of / VP / Director are rejected, and that bank is what holds the line.
- **Location** — internships anywhere; **full-time roles must be remote**. The asymmetry is
  deliberate: a full-time on-site role abroad is a visa application, not a job application.
  Rows needing relocation are flagged by `needsRelocation`, not discarded.

One exception, the **pitch path**: a senior posting that publishes an email address is a
person worth writing to about an internship, so it survives the seniority reject and gets
different copy — asking about an internship rather than applying to the advertised role.

---

## Sending

Three independent caps, each also a kill switch. **All default to 0.**

| Variable | Controls |
|---|---|
| `JOB_SEND_MAX_PER_DAY` | Unattended job applications |
| `AUTO_SEND_MAX_PER_DAY` | Unattended founder outreach |
| `FOLLOW_UP_MAX_PER_RUN` | Follow-up bumps |

Set them to `0` — or leave them unset — and every draft still gets written and waits on the
dashboard. Raise one and that pipeline starts sending unattended the next morning.

Before anything is mailed, it must clear all of:

1. A **named person** to greet. No name, no draft — never "Hi there".
2. An address that **belongs to that person** (`addressLooksLikePerson`). This is the check
   that stopped `Hi Paolo,` going to `booking@weroad.com`.
3. **Trusted provenance** — the address was in the post itself, came from Hunter, or you added
   it. A scraped page address is not enough.
4. The domain **matches the company** for Hunter-found addresses.
5. Not one of **your own addresses** (`ME.ownAddresses`).
6. The posting is still **recent** — 21 days for jobs.
7. A **complete profile**. `assertProfileComplete()` throws rather than let an email go out
   with `TODO:` in the signature.
8. **Paced** — sends are spaced seconds apart, never in a burst.

Replies and bounces are detected over IMAP and close the follow-up sequence before the next
bump. Read-only: nothing is marked seen, moved or deleted.

---

## The dashboard

| Route | |
|---|---|
| `/` | Agent cards with live run state, plus tracked applications |
| `/mail` | Thread timelines — sent, bumped, replied, bounced |
| `/jobs` | Everything discovery found |
| `/funding` | Newly funded startups and their drafts |
| `/linkedin` | Who accepted your invitations |
| `/paste` | Paste any hiring post → contact + draft |
| `/database` | Raw rows |

Protect it with `DASHBOARD_PASSWORD`. It shows your contacts, your drafts and your mailbox
state on a public URL.

---

## Costs

Everything is on a free tier.

| | Free allowance | Runs out as |
|---|---|---|
| Vercel Hobby | 2 cron jobs | — (this is why 4 agents share one 09:17 invocation) |
| Upstash Redis | 10k commands/day | Dashboard errors |
| Gemini | **20 requests/day per project** | Drafting stops — pool several keys |
| Hunter | ~25-50 searches/month | Falls back to addresses in the post |
| Apify | $5/month | Silently "no new matches" — the worst failure mode here |
| Serper | 2,500 one-off | LinkedIn coverage thins |
| Firecrawl | ~500 pages/month | JS-only boards drop out |

---

## Tests

29 scripts under `scripts/`, no network and no API spend for 23 of them:

```bash
npx tsx scripts/check-filters.mts           # which roles count — this file IS the spec
npx tsx scripts/check-job-outreach.mts      # the application email contract
npx tsx scripts/check-outreach-template.mts # renders your actual cold email
npx tsx scripts/check-tracks.mts            # per-family email routing
```

The five that need credentials (`check-imap`, `check-mailer`, `check-outreach`,
`check-firecrawl`, `check-funding-news`) fail with a clear message until you add keys.

---

## Credits

Forked from [`shivaych/pm-hunt-agent`](https://github.com/shivaych/pm-hunt-agent). The
architecture, the source integrations and most of the hard-won comments are that project's.

What this fork changed: identity centralised into `profile/me.ts`, the targeting widened from
internships-only to internships-plus-early-career-full-time, the location gate opened beyond
India, an availability line added to every email, sending switched to off-by-default, and the
WhatsApp bridge dropped.
