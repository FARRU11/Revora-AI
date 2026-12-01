import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { plans } from "@/data/plans";

export const PricingPlans = () => (
  <div>
    <div className="grid items-stretch gap-6 lg:grid-cols-3">
      {plans.map((p) => (
        <div
          key={p.id}
          className={`relative flex flex-col rounded-2xl border bg-card p-7 ${
            p.popular ? "border-primary shadow-glow lg:-mt-3 lg:mb-3" : "border-border shadow-sm"
          }`}
        >
          {p.popular && (
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary-gradient px-3 py-1 text-xs font-semibold text-white shadow-md">
              Most popular
            </span>
          )}

          <h3 className="text-xl">{p.name}</h3>
          <p className="mt-1 min-h-[3rem] text-sm text-muted-foreground">{p.tagline}</p>

          <div className="mt-5 flex items-baseline gap-1">
            <span className="text-5xl font-bold tracking-tight" style={{ fontFamily: "Outfit, Inter, sans-serif" }}>
              ${p.price}
            </span>
            <span className="text-muted-foreground">/ month</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">14-day free trial when early access opens</p>

          <Button asChild variant={p.popular ? "hero" : "outline"} className="mt-6 h-12 w-full">
            <Link to={`/early-access?plan=${p.id}`}>Join early access</Link>
          </Button>

          <ul className="mt-7 space-y-3 text-sm">
            {p.extendsPlan && (
              <li className="font-medium text-foreground">Everything in {p.extendsPlan}, plus:</li>
            )}
            {p.features.map((f) => (
              <li key={f} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span className="text-muted-foreground">{f}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
    <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
      All plans include human approval before any email is sent. Plans are monthly and can be cancelled any time. Limits
      are launch targets and may change before public launch. Prices are in US dollars.
    </p>
  </div>
);
