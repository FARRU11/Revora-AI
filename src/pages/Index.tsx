import { Link } from "react-router-dom";
import {
  ArrowRight, Target, FileSearch, Gauge, Mail, Workflow, LineChart,
  ShieldCheck, UserCheck, Ban, Link2, Lock, Sparkles, Check, X, Building2, Briefcase, Rocket,
} from "lucide-react";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ProductPreview } from "@/components/revora/ProductPreview";
import { PricingPlans } from "@/components/revora/PricingPlans";
import { SavingsCalculator } from "@/components/revora/SavingsCalculator";
import { InteractiveDemo } from "@/components/revora/InteractiveDemo";
import { faqs, plans } from "@/data/plans";

const steps = [
  { n: "1", title: "Describe your ideal customer", text: "Tell Revora who you want to reach: industry, location, company size and the problem you solve." },
  { n: "2", title: "Revora finds and researches", text: "It searches authorised data sources and writes a short, sourced summary of what each company does." },
  { n: "3", title: "Review scored prospects", text: "Every lead gets a fit score with the reasons behind it, so you can decide quickly who deserves your time." },
  { n: "4", title: "Approve and send", text: "Edit the personalised draft, approve it, and send from your own email. Revora tracks replies and follow-ups." },
];

const features = [
  { icon: FileSearch, title: "Company research with sources", text: "Plain-English summaries of what a company does, who it serves and why it may need you, with the source shown." },
  { icon: Gauge, title: "Explainable lead scoring", text: "See exactly why a prospect scored 87 and not 62: industry, size, location, evidence of need and data quality." },
  { icon: Mail, title: "Personalised drafts", text: "Emails that reference real facts about the prospect. Revora never invents details to sound clever." },
  { icon: Workflow, title: "Follow-up sequences", text: "Plan follow-ups once and let Revora prepare them on schedule, for you to approve." },
  { icon: Target, title: "Simple built-in CRM", text: "Track every prospect from new to won in one pipeline, with notes, reminders and activity history." },
  { icon: LineChart, title: "Honest analytics", text: "Measured results are labelled separately from estimates, so you always know what is real." },
];

const before = [
  "Hours spent searching websites and directories",
  "Copying company details into spreadsheets",
  "Generic emails that do not mention the prospect",
  "Follow-ups that get forgotten",
  "No clear way to tell which prospects deserve your time",
];

const after = [
  "Companies that match your ideal customer, found for you",
  "Short, sourced research summaries in one place",
  "Drafts that mention real details about each company",
  "Follow-ups prepared and reminders set",
  "A fit score with reasons for every lead",
];

const audiences = [
  { icon: Building2, title: "Digital marketing agencies", text: "Our starting focus. Keep a steady flow of new client conversations without a dedicated sales team." },
  { icon: Briefcase, title: "Freelancers and consultants", text: "Spend your time on client work, not on hunting for the next lead and writing every email from scratch." },
  { icon: Rocket, title: "Founders and small sales teams", text: "Run focused outbound with a small team and a small budget, and keep every prospect organised." },
];

const roadmap = [
  {
    stage: "Building now",
    note: "Early-access product",
    items: [
      "Find companies from authorised data sources",
      "Sourced research summaries",
      "Explainable lead scores",
      "Personalised drafts you approve",
      "Simple CRM pipeline",
    ],
  },
  {
    stage: "Next",
    note: "Planned after early access",
    items: [
      "Gmail and Outlook connection",
      "Follow-up sequences and reminders",
      "Reply tracking and campaign analytics",
      "CRM sync with the tools you already use",
    ],
  },
  {
    stage: "Later",
    note: "Exploring",
    items: [
      "AI sales assistant for research and next steps",
      "Team roles and approval workflows",
      "More industries and languages",
      "Voice features, only with proper consent and legal checks",
    ],
  },
];

const principles = [
  { icon: UserCheck, title: "You approve every send", text: "Nothing is emailed without your say-so." },
  { icon: Link2, title: "Sources and confidence shown", text: "Important facts show where they came from and how sure we are." },
  { icon: Ban, title: "No scraping or guessing", text: "No LinkedIn scraping. Guessed emails are never shown as verified." },
  { icon: ShieldCheck, title: "Opt-outs respected", text: "Unsubscribes and suppression lists are built in from day one." },
  { icon: Lock, title: "Your workspace is yours", text: "Each customer's data is designed to be kept separate from every other customer's." },
  { icon: Sparkles, title: "No big promises", text: "We do not claim guaranteed leads or meetings. We save you research time." },
];

const Index = () => (
  <main>
    <SEO
      title="Revora | AI prospecting and personalised outreach for B2B teams"
      description="Revora finds companies that fit your ideal customer, researches them, scores them and drafts personalised emails. You approve every message. Plans from $15 a month."
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Revora",
        applicationCategory: "BusinessApplication",
        description: "AI-assisted B2B prospecting and outreach platform.",
        offers: plans.map((p) => ({ "@type": "Offer", name: p.name, price: p.price, priceCurrency: "USD" })),
      }}
    />

    {/* Hero */}
    <section className="relative overflow-hidden bg-hero">
      <div className="blob -left-24 top-0 h-[26rem] w-[26rem] bg-[#D8EEE4] dark:bg-[#2F7F68]/20" aria-hidden="true" />
      <div className="blob -right-24 top-40 h-[28rem] w-[28rem] bg-[#E8EFF4] dark:bg-[#8FB8C8]/10" style={{ animationDelay: "-3s" }} aria-hidden="true" />
      <div className="container relative pb-16 pt-16 text-center md:pb-24 md:pt-24">
        <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" /> Early access is open
        </span>

        <h1 className="animate-fade-up delay-100 mx-auto mt-6 max-w-4xl text-4xl sm:text-6xl lg:text-7xl">
          Find better prospects.
          <br />
          Write outreach that sounds <span className="font-hand text-[1.15em] text-primary">human.</span>
        </h1>

        <p className="animate-fade-up delay-200 mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Revora finds companies that fit your ideal customer, researches each one, and drafts personalised emails.
          You review and approve every message.
        </p>

        <div className="animate-fade-up delay-300 mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild variant="hero" className="h-12 px-8 text-base">
            <Link to="/early-access">
              Join early access <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-12 px-8 text-base">
            <Link to="/app">Try the live demo</Link>
          </Button>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Plans from $15 a month. 14-day free trial when we open.</p>

        <div className="mt-14 md:mt-20">
          <ProductPreview />
        </div>
      </div>
    </section>

    {/* How it works */}
    <section id="how-it-works" className="py-20 md:py-28">
      <div className="container">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-base font-medium text-primary">How it works</p>
        <h2 className="mt-3 text-3xl md:text-4xl">From “who should I contact?” to a ready-to-send email</h2>
        <p className="mt-4 text-muted-foreground">Four simple steps, with you in control the whole way.</p>
      </div>
      <ol className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((s) => (
          <li key={s.n} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-gradient text-base font-bold text-primary-foreground shadow-md">
              {s.n}
            </span>
            <h3 className="mt-5 text-lg">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
          </li>
        ))}
      </ol>
      </div>
    </section>

    {/* Interactive demo */}
    <section id="demo" className="bg-secondary/50 py-20 md:py-28">
      <div className="container">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-base font-medium text-primary">Try it</p>
          <h2 className="mt-3 text-3xl md:text-4xl">See Revora work in under a minute</h2>
          <p className="mt-4 text-muted-foreground">Pick an example and click through, or press play.</p>
        </div>
        <InteractiveDemo />
      </div>
    </section>

    {/* Features */}
    <section id="features" className="py-20 md:py-28">
      <div className="container">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-base font-medium text-primary">Features</p>
          <h2 className="mt-3 text-3xl md:text-4xl">Everything you need to prospect, in one place</h2>
          <p className="mt-4 text-muted-foreground">
            Built first for small digital marketing agencies, with a flexible foundation for other industries.
          </p>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="hover-lift rounded-2xl border border-border bg-card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </div>
      </div>
    </section>

    {/* Without vs with */}
    <section className="bg-secondary/50 py-20 md:py-28">
      <div className="container">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-base font-medium text-primary">Why Revora</p>
        <h2 className="mt-3 text-3xl md:text-4xl">Less research and typing. More real conversations.</h2>
      </div>
      <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-7">
          <h3 className="text-lg text-muted-foreground">Prospecting today</h3>
          <ul className="mt-5 space-y-3.5">
            {before.map((t) => (
              <li key={t} className="flex items-start gap-3 text-sm text-muted-foreground">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-destructive/70" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-primary/30 bg-card p-7 shadow-glow">
          <h3 className="text-lg text-primary">With Revora</h3>
          <ul className="mt-5 space-y-3.5">
            {after.map((t) => (
              <li key={t} className="flex items-start gap-3 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
      </div>
    </section>

    {/* Who it's for */}
    <section className="py-20 md:py-28">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-base font-medium text-primary">Who it's for</p>
          <h2 className="mt-3 text-3xl md:text-4xl">Built for people who sell, without a big sales team</h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {audiences.map(({ icon: Icon, title, text }) => (
            <div key={title} className="hover-lift rounded-2xl border border-border bg-card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Principles */}
    <section className="bg-secondary/50 py-20 md:py-28">
      <div className="container">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-base font-medium text-primary">Built to be trusted</p>
        <h2 className="mt-3 text-3xl md:text-4xl">AI that helps, with you in charge</h2>
        <p className="mt-4 text-muted-foreground">The principles we are building Revora around.</p>
      </div>
      <div className="mt-14 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {principles.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base" style={{ fontFamily: "Inter, sans-serif" }}>{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </div>
      </div>
    </section>

    {/* Roadmap */}
    <section id="roadmap" className="py-20 md:py-28">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-base font-medium text-primary">Roadmap</p>
          <h2 className="mt-3 text-3xl md:text-4xl">Where Revora is heading</h2>
          <p className="mt-4 text-muted-foreground">We build in small steps and tell you plainly what is ready and what is not.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {roadmap.map((col, i) => (
            <div key={col.stage} className={`rounded-2xl border bg-card p-6 ${i === 0 ? "border-primary/40 shadow-glow" : "border-border"}`}>
              <div className="flex items-baseline justify-between">
                <h3 className="text-lg">{col.stage}</h3>
                <span className="text-xs text-muted-foreground">{col.note}</span>
              </div>
              <ul className="mt-5 space-y-3">
                {col.items.map((t) => (
                  <li key={t} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                    <Check className={`mt-0.5 h-4 w-4 shrink-0 ${i === 0 ? "text-accent" : "text-muted-foreground/40"}`} aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">The roadmap can change. Nothing here is a delivery date.</p>
      </div>
    </section>

    {/* Savings calculator */}
    <section id="calculator" className="bg-secondary/50 py-20 md:py-28">
      <div className="container">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="text-base font-medium text-primary">Time calculator</p>
        <h2 className="mt-3 text-3xl md:text-4xl">What could your time be worth?</h2>
        <p className="mt-4 text-muted-foreground">Enter your own numbers to see a simple estimate and the plan that fits.</p>
      </div>
      <SavingsCalculator />
      </div>
    </section>

    {/* Pricing */}
    <section id="pricing" className="py-20 md:py-28">
      <div className="container">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-base font-medium text-primary">Pricing</p>
          <h2 className="mt-3 text-3xl md:text-4xl">Simple plans that grow with you</h2>
          <p className="mt-4 text-muted-foreground">Start small and upgrade when you need more. No contracts.</p>
        </div>
        <PricingPlans />
      </div>
    </section>

    {/* FAQ */}
    <section id="faq" className="bg-secondary/50 py-20 md:py-28">
      <div className="container max-w-3xl">
      <div className="text-center">
        <p className="text-base font-medium text-primary">FAQ</p>
        <h2 className="mt-3 text-3xl md:text-4xl">Questions, answered honestly</h2>
      </div>
      <Accordion type="single" collapsible className="mt-10 space-y-3">
        {faqs.map((f, i) => (
          <AccordionItem key={f.q} value={`q${i}`}>
            <AccordionTrigger className="text-left text-base font-medium">{f.q}</AccordionTrigger>
            <AccordionContent className="leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      </div>
    </section>

    {/* Final CTA */}
    <section className="container pb-20 md:pb-28">
      <div className="relative overflow-hidden rounded-3xl bg-foreground px-6 py-16 text-center text-background shadow-xl md:px-16">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <h2 className="relative text-3xl text-background md:text-4xl">Be among the first to try Revora</h2>
        <p className="relative mx-auto mt-4 max-w-xl text-background/80">
          Join the early-access list. We will email you when your spot is ready, and your 14-day free trial starts then.
        </p>
        <Button asChild size="default" className="relative mt-8 h-12 bg-primary px-8 text-base font-semibold text-primary-foreground hover:bg-primary/90 hover:scale-105">
          <Link to="/early-access">Join early access</Link>
        </Button>
      </div>
    </section>
  </main>
);

export default Index;
