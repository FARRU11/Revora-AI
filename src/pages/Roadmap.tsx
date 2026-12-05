import { Link } from "react-router-dom";
import { CheckCircle2, Circle, CircleDashed } from "lucide-react";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";

type Status = "done" | "demo" | "todo";
type Item = { name: string; status: Status; detail: string; tool?: string; cost?: string };

// Honest status of the product. "demo" = works in the browser demo with sample data / rules, not production-ready.
// Costs are rough starting estimates to check before buying anything.
const phases: { title: string; goal: string; items: Item[] }[] = [
  {
    title: "Now: working demo",
    goal: "Show the full workflow so stakeholders and judges can try it.",
    items: [
      { name: "Marketing site, pricing, early-access page", status: "done", detail: "Live on GitHub Pages." },
      { name: "Ideal customer profile form", status: "demo", detail: "Works. Saved in the browser only." },
      { name: "Prospect search", status: "demo", detail: "Returns fictional sample companies, not real ones." },
      { name: "Lead scoring with plain-English reasons", status: "demo", detail: "Transparent rule-based score. The AI research step comes later." },
      { name: "Email drafts with human approval", status: "demo", detail: "Template drafts you can edit, approve or reject." },
      { name: "Do-not-contact (suppression) list", status: "demo", detail: "Blocks drafts for listed emails and domains." },
      { name: "Plan usage limits", status: "demo", detail: "Counters shown using Starter limits." },
    ],
  },
  {
    title: "Phase 1: real accounts and real AI",
    goal: "First paying users can sign in and get genuinely researched leads.",
    items: [
      { name: "Backend, database and logins", status: "todo", detail: "Save users, prospects, drafts and suppression lists securely.", tool: "Supabase or Firebase", cost: "Free tier to start" },
      { name: "AI research and writing", status: "todo", detail: "Read each company's website and write the score reasons and email. Keys stay on the server.", tool: "Gemini / Claude / OpenAI API", cost: "Usage-based, roughly cents per prospect" },
      { name: "Real company and contact data", status: "todo", detail: "Find real businesses and verified work emails.", tool: "Apollo or similar data provider", cost: "Paid plan needed for API access" },
      { name: "Website reader", status: "todo", detail: "Fetch public company pages for the AI to read.", tool: "Server function + fetch / scraping API", cost: "Free to low" },
      { name: "CSV import of your own lead list", status: "todo", detail: "Bring existing leads in." },
    ],
  },
  {
    title: "Phase 2: sending and compliance",
    goal: "Approved emails go out safely and legally.",
    items: [
      { name: "Connect Gmail / Outlook", status: "todo", detail: "Send from the user's own inbox after approval.", tool: "Google & Microsoft OAuth (app verification needed)", cost: "Free, but verification takes time" },
      { name: "Unsubscribe links and reply detection", status: "todo", detail: "Add opt-outs to the suppression list automatically." },
      { name: "Sending limits and deliverability checks", status: "todo", detail: "Daily caps, SPF/DKIM checks and warm-up guidance to protect domains." },
      { name: "Legal review", status: "todo", detail: "Privacy policy, terms and anti-spam rules (CAN-SPAM, GDPR, PECA) checked by a lawyer.", cost: "Professional fee" },
    ],
  },
  {
    title: "Phase 3: growth features and billing",
    goal: "Match the Growth and Scale plans.",
    items: [
      { name: "Payments and subscriptions", status: "todo", detail: "Monthly/yearly plans and the 14-day trial.", tool: "Paddle or Lemon Squeezy (works from Pakistan)", cost: "% per transaction" },
      { name: "Follow-up sequences", status: "todo", detail: "Scheduled follow-ups, still approved by a human." },
      { name: "Analytics", status: "todo", detail: "Opens, replies and meetings per campaign." },
      { name: "Teams and roles", status: "todo", detail: "3–10 users per workspace." },
      { name: "AI assistant, CSV export, more integrations (CRMs)", status: "todo", detail: "Scale plan extras, added one API at a time." },
    ],
  },
];

const icon = (s: Status) =>
  s === "done" ? <CheckCircle2 className="h-5 w-5 text-primary" /> : s === "demo" ? <CircleDashed className="h-5 w-5 text-amber-600" /> : <Circle className="h-5 w-5 text-muted-foreground" />;

const Roadmap = () => (
  <main className="container max-w-4xl py-14">
    <SEO title="Revora roadmap: what's built and what's next" description="An honest status of Revora: what works today, what is demo-only, and what is needed to finish the product." />
    <h1 className="text-4xl font-bold md:text-5xl">What's built, and <span className="font-serif italic text-primary">what's next</span></h1>
    <p className="mt-4 text-lg text-muted-foreground">
      Revora is early. This page shows exactly where it stands, so nobody has to guess.
    </p>
    <div className="mt-4 flex flex-wrap gap-4 text-sm">
      <span className="flex items-center gap-1.5">{icon("done")} Live</span>
      <span className="flex items-center gap-1.5">{icon("demo")} Works in the demo (sample data)</span>
      <span className="flex items-center gap-1.5">{icon("todo")} Still to build</span>
    </div>

    <div className="mt-10 space-y-10">
      {phases.map((p) => (
        <section key={p.title}>
          <div className="container px-0">
            <h2 className="text-2xl font-semibold">{p.title}</h2>
            <p className="mb-4 text-muted-foreground">{p.goal}</p>
            <ul className="divide-y rounded-3xl border bg-card">
              {p.items.map((i) => (
                <li key={i.name} className="flex gap-3 p-4">
                  <span className="mt-0.5">{icon(i.status)}</span>
                  <div className="flex-1">
                    <p className="font-medium">{i.name}</p>
                    <p className="text-sm text-muted-foreground">{i.detail}</p>
                    {(i.tool || i.cost) && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {i.tool && <>Likely tool: <strong>{i.tool}</strong></>}{i.tool && i.cost && " · "}{i.cost && <>Cost: {i.cost}</>}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </div>

    <p className="mt-10 text-xs text-muted-foreground">Tools and costs are early estimates and will be confirmed before anything is bought.</p>
    <div className="mt-6 flex flex-wrap gap-3">
      <Button asChild variant="hero"><Link to="/app">Try the demo</Link></Button>
      <Button asChild variant="outline"><Link to="/early-access">Join early access</Link></Button>
    </div>
  </main>
);

export default Roadmap;
