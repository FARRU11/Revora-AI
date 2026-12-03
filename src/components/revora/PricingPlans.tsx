import { useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { plans } from "@/data/plans";

// Annual billing = pay for 10 months, get 12 (two months free).
const ANNUAL_MONTHS_CHARGED = 10;

const money = (n: number) => `$${Number.isInteger(n) ? n.toLocaleString() : n.toFixed(2)}`;

export const PricingPlans = () => {
  const [annual, setAnnual] = useState(false);

  return (
    <div>
      <div className="mb-10 flex flex-col items-center gap-2">
        <div role="group" aria-label="Billing period" className="inline-flex rounded-full border border-border bg-card p-1 shadow-sm">
          {[
            { label: "Monthly", value: false },
            { label: "Yearly", value: true },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={annual === o.value}
              onClick={() => setAnnual(o.value)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                annual === o.value ? "bg-primary-gradient text-primary-foreground shadow-md" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <p className="text-sm font-medium text-accent">Pay yearly and get 2 months free</p>
      </div>

      <div className="grid items-stretch gap-6 lg:grid-cols-3">
        {plans.map((p) => {
          const yearly = p.price * ANNUAL_MONTHS_CHARGED;
          const perMonth = annual ? yearly / 12 : p.price;
          const perProspect = (annual ? yearly / 12 : p.price) / p.prospects;
          return (
            <div
              key={p.id}
              className={`relative flex flex-col rounded-2xl border bg-card p-7 ${
                p.popular ? "border-primary shadow-glow lg:-mt-3 lg:mb-3" : "border-border shadow-sm"
              }`}
            >
              {p.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary-gradient px-3 py-1 text-xs font-semibold text-primary-foreground shadow-md">
                  Most popular
                </span>
              )}

              <h3 className="text-xl">{p.name}</h3>
              <p className="mt-1 min-h-[3rem] text-sm text-muted-foreground">{p.tagline}</p>

              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-5xl font-bold tracking-tight" style={{ fontFamily: "'Plus Jakarta Sans', Inter, sans-serif" }}>
                  {money(perMonth)}
                </span>
                <span className="text-muted-foreground">/ month</span>
              </div>
              <p className="mt-1 min-h-[1.25rem] text-xs text-muted-foreground">
                {annual ? `Billed ${money(yearly)} per year (save ${money(p.price * 12 - yearly)})` : "Billed monthly, cancel any time"}
              </p>
              <p className="mt-3 inline-flex w-fit rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                About {money(Number(perProspect.toFixed(2)))} per researched prospect
              </p>

              <Button asChild variant={p.popular ? "hero" : "outline"} className="mt-6 h-12 w-full">
                <Link to={`/early-access?plan=${p.id}`}>Join early access</Link>
              </Button>
              <p className="mt-2 text-center text-xs text-muted-foreground">14-day free trial when early access opens</p>

              <ul className="mt-6 space-y-3 text-sm">
                {p.extendsPlan && <li className="font-medium text-foreground">Everything in {p.extendsPlan}, plus:</li>}
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span className="text-muted-foreground">{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
        All plans include human approval before any email is sent. No setup fees and no contracts. Limits are launch
        targets and may change before public launch. Prices are in US dollars.
      </p>
    </div>
  );
};
