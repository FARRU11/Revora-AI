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
    title: "Built",
    goal: "A working product you can sign in to, once the backend is connected (see README).",
    items: [
      { name: "Marketing site, pricing, early-access page", status: "done", detail: "Live on GitHub Pages." },
      { name: "Sample demo (/demo)", status: "demo", detail: "Fictional companies, runs only in the browser. For showing the idea without an account." },
      { name: "Accounts and private saved data", status: "done", detail: "Email sign-up and sign-in. Each user can only see their own data." },
      { name: "Lead import", status: "done", detail: "Add leads by hand or import a CSV. You bring the list; Revora does not sell lead data yet." },
      { name: "Website research and scoring with sources", status: "done", detail: "Reads each company's public homepage and scores it against your ideal customer. Every point has a reason and a source link. Rule-based, not AI." },
      { name: "Email drafts with human approval", status: "done", detail: "Template drafts you edit, approve or reject. Nothing is sent by Revora." },
      { name: "Do-not-contact list and unsubscribe link", status: "done", detail: "Blocked people are never drafted. The unsubscribe link in drafts adds people to the list automatically." },
      { name: "Plan limits", status: "done", detail: "Starter limits (50 leads, 100 drafts a month) are enforced by the database." },
    ],
  },
  {
    title: "Phase 1: smarter and more real",
    goal: "Better research and better data.",
    items: [
      { name: "AI research and writing", status: "todo", detail: "Replace the rule-based scoring and templates with AI that reads the site and writes the email. Keys stay on the server.", tool: "Gemini / Claude / OpenAI API", cost: "Usage-based, roughly cents per prospect" },
      { name: "Real company and contact data", status: "todo", detail: "Find companies automatically and get contact details.", tool: "Apollo or similar data provider", cost: "Paid plan needed for API access" },
      { name: "Email verification", status: "todo", detail: "Check addresses before showing them. Today emails are marked as not verified.", tool: "Email verification service", cost: "Pay per check" },
      { name: "Password reset and Google sign-in", status: "todo", detail: "Basic sign-in works today; recovery and social login are not built." },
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
    <SEO path="/roadmap" />
    <h1 className="text-4xl font-bold md:text-5xl">What's built, and <span className="font-serif italic text-primary">what's next</span></h1>
    <p className="mt-4 text-lg text-muted-foreground">
      Revora is early. This page shows exactly where it stands, so nobody has to guess.
    </p>
    <div className="mt-4 flex flex-wrap gap-4 text-sm">
      <span className="flex items-center gap-1.5">{icon("done")} Live</span>
      <span className="flex items-center gap-1.5">{icon("demo")} Works with limits (see note)</span>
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
      <Button asChild variant="hero"><Link to="/demo">Try the demo</Link></Button>
      <Button asChild variant="outline"><Link to="/early-access">Join early access</Link></Button>
    </div>
  </main>
);

export default Roadmap;
