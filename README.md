# Revora

**AI prospecting and personalised outreach for B2B teams.** Revora finds companies that fit your ideal customer,
researches them, scores them and drafts personalised emails. You approve every message.

This repository is the Revora marketing website: landing page, pricing and an early-access sign-up page.
The product itself is still in development.

**🔗 Live site:** https://farru11.github.io/health-gear-hub/ *(the address changes if the repository is renamed to `revora`, see below)*

## Plans

| Plan | Price | For |
| --- | --- | --- |
| Starter | $15 / month | Freelancers and solo founders |
| Growth | $30 / month | Small agencies (most popular) |
| Scale | $100 / month | Growing teams |

All plans include a 14-day free trial (when early access opens) and human approval before any email is sent.
Plan limits are launch targets. Edit them in [`src/data/plans.ts`](src/data/plans.ts); the pricing cards,
comparison table and FAQ read from that one file.

## Stack

Vite, React, TypeScript, Tailwind CSS, shadcn/ui, React Router.

## Run locally

```bash
npm install
npm run dev        # http://localhost:8080
```

## Collect early-access sign-ups (important)

The site has no backend, so the sign-up form needs one of these set. Until you set one, the form shows an honest
"not connected yet" message and sends nothing.

1. **Formspree (recommended):** create a free form at formspree.io, then set the repository variable
   `VITE_WAITLIST_ENDPOINT` to its URL (`https://formspree.io/f/...`).
2. **Email:** set `VITE_CONTACT_EMAIL` and the form opens the visitor's email app, addressed to you.

Set variables in **Settings > Secrets and variables > Actions > Variables**, then re-run the deploy workflow.
For local testing copy `.env.example` to `.env`.

## Deploy to GitHub Pages

1. **Settings > Pages > Source: GitHub Actions.**
2. Push to `main`. `.github/workflows/deploy.yml` builds with the right base path and publishes the site.

## Rename the repository to `revora`

**Settings > General > Repository name > `revora` > Rename.** The site then moves to
`https://farru11.github.io/revora/` automatically on the next deploy (re-run the workflow once).
The old `health-gear-hub` Pages address stops working after a rename.
