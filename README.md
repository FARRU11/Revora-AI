<div align="center">

# Revora

**AI prospecting and personalised outreach for B2B teams.**
Find companies that fit your ideal customer, research them, score them, and draft personalised emails.
**You approve every message.**

[**Live site**](https://farru11.github.io/Revora-AI/) · [**Try the demo**](https://farru11.github.io/Revora-AI/demo/) · [**Roadmap**](https://farru11.github.io/Revora-AI/roadmap/) · [**Pricing**](https://farru11.github.io/Revora-AI/pricing/)

![Status](https://img.shields.io/badge/status-early%20access-0f5a43)
![Demo](https://img.shields.io/badge/demo-sample%20data-b45309)
![Stack](https://img.shields.io/badge/stack-React%20%2B%20TypeScript-1f2937)

</div>

---

## What this is

Revora is an early-stage startup. This repository contains its **website** and a **working product demo**.
The full product (real accounts, AI research and email sending) is still being built.

> **Honest by design.** The demo uses fictional companies (`.example` domains) and simple rules in place of AI.
> Nothing is sent, and all data stays in your browser. The [roadmap](https://farru11.github.io/Revora-AI/roadmap/)
> lists what is live, what is demo-only and what is still to build.

## The workflow

| Step | What happens |
| --- | --- |
| **1. Ideal customer** | Choose industry, country, company size and buying signals. |
| **2. Find and score** | Prospects get a 0–100 score, with a plain-English reason for every point. |
| **3. Draft** | Personalised email drafts you can edit. |
| **4. Approve** | Nothing moves forward until a human approves or rejects it. |
| **5. Protect** | A do-not-contact list blocks anyone you add, by email or domain. |

## Plans

Limits are launch targets and may change. They live in [`src/data/plans.ts`](src/data/plans.ts), which feeds the
pricing cards, comparison table, FAQ, structured data and `llms.txt`.

| Plan | Price | Best for |
| --- | --- | --- |
| Starter | $15 / month | Freelancers and solo founders |
| Growth | $30 / month | Small agencies |
| Scale | $100 / month | Growing teams |

All plans include human approval before any email is sent, and a 14-day free trial when early access opens.

## Tech stack

Vite · React · TypeScript · Tailwind CSS · shadcn/ui · React Router

## Getting started

```bash
npm install
npm run dev          # http://localhost:8080
npm run build        # production build + static pages for search engines
```

## Project layout

```
src/
  pages/        Home, Pricing, Early access, Roadmap, Demo (/demo), real app (/app)
  demo/         Demo engine: sample data, scoring, drafts, suppression list
  data/         plans.ts (plans, FAQ) and seo.ts (titles, descriptions, structured data)
  components/   Site layout and UI components
scripts/
  prerender.mjs Writes per-page HTML, sitemap.xml and llms.txt after the build
```

## Connect the backend

The real app (`/app`) needs a free Supabase project for accounts, saved data and the server functions.
Until it is connected, `/app` explains that and points to the sample demo at `/demo`.

1. Create a project at supabase.com (free tier is enough to start). Name it `revora` and save the database password.
2. Install the database and functions. Ask Claude to do it for you, or do it by hand:
   - SQL Editor: paste and run [`supabase/migrations/20261208000000_init.sql`](supabase/migrations/20261208000000_init.sql).
   - Deploy `supabase/functions/api` normally, and `supabase/functions/unsubscribe` with JWT verification **off**
     (it is opened from email links): `supabase functions deploy unsubscribe --no-verify-jwt`.
3. Add a secret named `UNSUB_SECRET` (any long random text) under **Edge Functions > Secrets**. It signs the unsubscribe links.
4. **Authentication > URL Configuration:** set Site URL to `https://farru11.github.io/Revora-AI/` and add
   `https://farru11.github.io/Revora-AI/**` to Redirect URLs.
5. In this repo, **Settings > Secrets and variables > Actions > Variables**, add `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` (the publishable key), then re-run the deploy workflow.

6. Optional, paid: real AI scoring and emails. Run
   [`supabase/migrations/20261224000000_ai_calls.sql`](supabase/migrations/20261224000000_ai_calls.sql), deploy `api` again,
   then add your Anthropic API key as a secret named `ANTHROPIC_API_KEY` under **Edge Functions > Secrets**. Never put it in this
   repo or in a `VITE_` variable. Without the key, the app keeps using the free rules. The migration caps AI calls per month;
   also set a spend limit in the Anthropic Console.

Test the backend rules any time with `npm run test:backend`.

Known limits: Supabase's built-in sign-up emails are rate limited (add your own email sender before real launch),
and Revora does not send emails itself yet. Approved drafts are copied or opened in your own email app.

## Setup checklist

<details>
<summary><strong>1. Collect early-access sign-ups</strong></summary>

The site has no backend, so the sign-up form needs one of these. Until one is set, the form says it is not
connected and sends nothing.

- **Formspree (recommended):** create a free form at formspree.io and set the repository variable
  `VITE_WAITLIST_ENDPOINT` to its URL (`https://formspree.io/f/...`).
- **Email:** set `VITE_CONTACT_EMAIL` and the form opens the visitor's email app, addressed to you.

Set variables under **Settings > Secrets and variables > Actions > Variables**, then re-run the deploy workflow.
For local testing, copy `.env.example` to `.env`.

</details>

<details>
<summary><strong>2. Deploy to GitHub Pages</strong></summary>

1. Go to **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Push to `main`. `.github/workflows/deploy.yml` builds the site and publishes it.

</details>

<details>
<summary><strong>3. Search and AI visibility</strong></summary>

The build writes a real HTML page per route, `sitemap.xml` and `llms.txt`. After the first deploy, add the site
to Google Search Console and Bing Webmaster Tools and submit the sitemap. If you connect a custom domain, change
`SITE` in [`src/data/seo.ts`](src/data/seo.ts).

</details>

## Before collecting real emails

The privacy notice and terms on the site are drafts. Have them reviewed by a legal professional first.

## Status

Early access. No customers yet, and no claims of results. Feedback is welcome through the
[early-access page](https://farru11.github.io/Revora-AI/early-access/).
