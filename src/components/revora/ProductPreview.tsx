import { Search, Sparkles, Mail } from "lucide-react";

const rows = [
  { name: "Northwind Digital", place: "Manchester, UK", score: 92, signal: "Hiring a sales lead", source: "Company website" },
  { name: "Brightside Media", place: "Austin, US", score: 87, signal: "Launched new service page", source: "Company website" },
  { name: "Lumen Studio Co.", place: "Toronto, CA", score: 81, signal: "Growing team (6 to 14)", source: "Business directory" },
  { name: "Pixelfarm Agency", place: "Sydney, AU", score: 74, signal: "Targets e-commerce brands", source: "Company website" },
];

const scoreColor = (s: number) =>
  s >= 85 ? "bg-accent/15 text-accent" : s >= 75 ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground";

export const ProductPreview = () => (
  <div className="relative mx-auto w-full max-w-5xl">
    <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-primary-gradient opacity-20 blur-3xl" aria-hidden="true" />
    <div className="overflow-hidden rounded-2xl border border-border bg-card text-left shadow-xl">
      {/* window bar */}
      <div className="flex items-center gap-2 border-b border-border bg-secondary/60 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-red-300" />
        <span className="h-3 w-3 rounded-full bg-amber-300" />
        <span className="h-3 w-3 rounded-full bg-emerald-300" />
        <span className="ml-3 rounded-md bg-background px-3 py-1 text-xs text-muted-foreground">Prospects · Digital agencies</span>
      </div>

      <div className="grid grid-cols-1 gap-0 md:grid-cols-[1.6fr_1fr]">
        {/* lead table */}
        <div className="min-w-0 p-5">
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs text-muted-foreground sm:text-sm"><span className="sr-only">Search: </span>
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Marketing agencies, 5 to 50 people, English-speaking markets</span>
          </div>
          <ul className="divide-y divide-border">
            {rows.map((r) => (
              <li key={r.name} className="flex items-center gap-3 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-sm font-semibold text-primary">
                  {r.name[0]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{r.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {r.place} · {r.signal}
                  </p>
                </div>
                <span className="hidden rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground sm:inline">
                  {r.source}
                </span>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${scoreColor(r.score)}`}>{r.score}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* draft panel */}
        <div className="min-w-0 border-t border-border bg-secondary/40 p-5 md:border-l md:border-t-0">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-primary">
            <Sparkles className="h-4 w-4" aria-hidden="true" /> Why 92? Fits your ICP
          </div>
          <ul className="mb-4 space-y-1 text-xs text-muted-foreground">
            <li>Industry match: digital marketing agency</li>
            <li>Size match: about 12 employees</li>
            <li>Signal: hiring for a sales role</li>
          </ul>
          <div className="rounded-xl border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground shadow-sm">
            <div className="mb-2 flex items-center gap-1.5 font-semibold text-foreground">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" /> Draft email
            </div>
            Hi Sam, I saw Northwind is hiring a sales lead. Many small agencies find that outreach slows down during
            hiring, so&hellip;
          </div>
          <div className="mt-3 flex items-center justify-between rounded-lg bg-primary-gradient px-4 py-2.5 text-xs font-semibold text-primary-foreground">
            <span>Review and approve</span>
            <span aria-hidden="true">&rarr;</span>
          </div>
        </div>
      </div>
    </div>
    <p className="mt-3 text-center text-xs text-muted-foreground">
      Product preview with illustrative sample data. Not real companies or results.
    </p>
  </div>
);
