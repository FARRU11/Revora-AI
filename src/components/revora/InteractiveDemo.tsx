import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Mail, Play, RotateCcw, Search, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";

type Lead = { name: string; place: string; score: number; why: string[]; source: string };
type Scenario = { id: string; label: string; icp: { industry: string; size: string; where: string; title: string }; leads: Lead[]; draft: string };

// Illustrative sample data. Companies are fictional.
const scenarios: Scenario[] = [
  {
    id: "agency",
    label: "Marketing agencies, UK",
    icp: { industry: "Digital marketing agencies", size: "5 to 50 employees", where: "United Kingdom", title: "Founder or Head of Growth" },
    leads: [
      { name: "Northwind Digital", place: "Manchester", score: 92, why: ["Industry match", "About 12 employees", "Hiring a sales role"], source: "Company website" },
      { name: "Harbour & Pine Media", place: "Bristol", score: 85, why: ["Industry match", "About 20 employees", "New service page"], source: "Company website" },
      { name: "Lumen Studio", place: "Leeds", score: 78, why: ["Industry match", "About 8 employees", "No recent signal"], source: "Business directory" },
    ],
    draft: "Hi Sam, I saw Northwind Digital is hiring a sales role. Many small agencies find outreach slows while they hire. We help agencies keep a steady flow of conversations going. Worth a short chat?",
  },
  {
    id: "it",
    label: "IT service providers, US",
    icp: { industry: "Managed IT service providers", size: "10 to 100 employees", where: "United States", title: "Owner or Sales Director" },
    leads: [
      { name: "Cobalt Systems Group", place: "Denver", score: 90, why: ["Industry match", "About 35 employees", "Opened a second office"], source: "Company website" },
      { name: "Redwood IT Partners", place: "Austin", score: 83, why: ["Industry match", "About 60 employees", "Posted 3 sales jobs"], source: "Company website" },
      { name: "Beacon Tech Services", place: "Columbus", score: 74, why: ["Industry match", "About 15 employees", "No recent signal"], source: "Business directory" },
    ],
    draft: "Hi Jordan, congratulations on opening the second Cobalt Systems office. Teams growing into a new area often need a faster way to find local businesses. Would a quick look at how we do that be useful?",
  },
  {
    id: "recruit",
    label: "Recruitment agencies, Canada",
    icp: { industry: "Recruitment and staffing agencies", size: "5 to 40 employees", where: "Canada", title: "Managing Director" },
    leads: [
      { name: "Maple Talent Partners", place: "Toronto", score: 88, why: ["Industry match", "About 18 employees", "Hiring recruiters"], source: "Company website" },
      { name: "Northern Staffing Co.", place: "Calgary", score: 81, why: ["Industry match", "About 25 employees", "New tech vertical"], source: "Company website" },
      { name: "Lakeside Recruiting", place: "Ottawa", score: 72, why: ["Industry match", "About 9 employees", "No recent signal"], source: "Business directory" },
    ],
    draft: "Hi Priya, I noticed Maple Talent Partners is hiring recruiters, which usually means more client demand to win. We help agencies find and prepare new client prospects faster. Open to a short conversation?",
  },
];

const steps = [
  { label: "Describe", icon: Target },
  { label: "Find", icon: Search },
  { label: "Score", icon: Sparkles },
  { label: "Approve", icon: Mail },
];

const badge = (s: number) => (s >= 85 ? "bg-accent/15 text-accent" : s >= 75 ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground");

export const InteractiveDemo = () => {
  const [sid, setSid] = useState(scenarios[0].id);
  const [step, setStep] = useState(0);
  const [approved, setApproved] = useState(false);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number>();
  const sc = scenarios.find((s) => s.id === sid)!;

  const stop = () => {
    window.clearInterval(timer.current);
    setPlaying(false);
  };
  useEffect(() => stop, []);

  const pick = (id: string) => { stop(); setSid(id); setStep(0); setApproved(false); };
  const go = (n: number) => { stop(); setStep(n); if (n < 3) setApproved(false); };
  const play = () => {
    stop();
    setApproved(false);
    setStep(0);
    setPlaying(true);
    let n = 0;
    timer.current = window.setInterval(() => {
      n += 1;
      setStep(n);
      if (n >= 3) stop();
    }, 1700);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Choose an example">
        {scenarios.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={sid === s.id}
            onClick={() => pick(s.id)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              sid === s.id ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        {/* step tabs */}
        <div className="flex border-b border-border bg-secondary/50" role="tablist" aria-label="Demo steps">
          {steps.map(({ label, icon: Icon }, i) => (
            <button
              key={label}
              role="tab"
              aria-selected={step === i}
              onClick={() => go(i)}
              className={`flex flex-1 items-center justify-center gap-2 px-2 py-3.5 text-xs font-semibold transition-colors sm:text-sm ${
                step === i ? "bg-card text-primary shadow-[inset_0_-2px_0_hsl(var(--primary))]" : i < step ? "text-accent" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {i < step ? <Check className="h-4 w-4" aria-hidden="true" /> : <Icon className="h-4 w-4" aria-hidden="true" />}
              <span className="hidden sm:inline">{i + 1}.</span> {label}
            </button>
          ))}
        </div>

        <div className="min-h-[340px] p-6 md:p-8" role="tabpanel" aria-live="polite">
          {step === 0 && (
            <div>
              <h3 className="text-xl">Describe your ideal customer</h3>
              <p className="mt-1 text-sm text-muted-foreground">Four short answers are enough to start.</p>
              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  ["Industry", sc.icp.industry],
                  ["Company size", sc.icp.size],
                  ["Location", sc.icp.where],
                  ["Who to reach", sc.icp.title],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-border bg-background px-4 py-3">
                    <dt className="text-xs text-muted-foreground">{k}</dt>
                    <dd className="mt-0.5 text-sm font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {step === 1 && (
            <div>
              <h3 className="text-xl">Revora finds matching companies</h3>
              <p className="mt-1 text-sm text-muted-foreground">Every result shows where it came from.</p>
              <ul className="mt-6 divide-y divide-border rounded-xl border border-border">
                {sc.leads.map((l) => (
                  <li key={l.name} className="flex items-center gap-3 px-4 py-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-sm font-semibold text-primary">{l.name[0]}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{l.name}</p>
                      <p className="text-xs text-muted-foreground">{l.place}</p>
                    </div>
                    <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted-foreground">Source: {l.source}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 className="text-xl">Each lead gets a score, with reasons</h3>
              <p className="mt-1 text-sm text-muted-foreground">So you know who deserves your time and why.</p>
              <ul className="mt-6 space-y-3">
                {sc.leads.map((l) => (
                  <li key={l.name} className="rounded-xl border border-border px-4 py-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-sm font-semibold">{l.name}</p>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${badge(l.score)}`}>{l.score} / 100</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-primary-gradient" style={{ width: `${l.score}%` }} />
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">{l.why.join(" · ")}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {step === 3 && (
            <div>
              <h3 className="text-xl">You review and approve every email</h3>
              <p className="mt-1 text-sm text-muted-foreground">The draft uses real details. You can edit it before anything is sent.</p>
              <div className="mt-6 rounded-xl border border-border bg-background p-5">
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-muted-foreground"><Mail className="h-3.5 w-3.5" aria-hidden="true" /> Draft to {sc.leads[0].name}</p>
                <p className="text-sm leading-relaxed">{sc.draft}</p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button variant="hero" onClick={() => setApproved(true)} disabled={approved}>
                  {approved ? "Approved" : "Approve and send"}
                </Button>
                {approved && (
                  <p role="status" className="text-sm text-muted-foreground">
                    This is a demo, so nothing was sent. In Revora this is where you stay in control.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-border bg-secondary/40 px-6 py-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={play} disabled={playing}>
              {playing ? "Playing..." : <><Play className="mr-1.5 h-4 w-4" /> Play demo</>}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => pick(sid)} aria-label="Reset demo"><RotateCcw className="h-4 w-4" /></Button>
          </div>
          <Button asChild variant="hero" size="sm"><Link to="/early-access">Get this for your business</Link></Button>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">Interactive demo with illustrative sample data. Companies shown are fictional.</p>
    </div>
  );
};
