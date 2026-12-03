import { useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { plans } from "@/data/plans";

// Assumption shown to the visitor: time spent reviewing and approving one prospect with Revora.
const MINUTES_WITH_REVORA = 3;

const Field = ({
  id, label, value, min, max, step, suffix, prefix, onChange,
}: {
  id: string; label: string; value: number; min: number; max: number; step: number;
  suffix?: string; prefix?: string; onChange: (n: number) => void;
}) => (
  <div>
    <div className="mb-2 flex items-baseline justify-between">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <span className="text-sm font-semibold text-primary">
        {prefix}{value.toLocaleString()}{suffix}
      </span>
    </div>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-2 w-full cursor-pointer appearance-none rounded-full bg-secondary accent-[hsl(var(--primary))]"
    />
  </div>
);

export const SavingsCalculator = () => {
  const [prospects, setProspects] = useState(100);
  const [minutes, setMinutes] = useState(15);
  const [rate, setRate] = useState(30);

  const saved = Math.max(0, minutes - MINUTES_WITH_REVORA);
  const hoursSaved = (prospects * saved) / 60;
  const valueSaved = hoursSaved * rate;
  const plan = plans.find((p) => p.prospects >= prospects);

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-7 rounded-2xl border border-border bg-card p-7 shadow-sm">
        <Field id="prospects" label="Prospects you research each month" value={prospects} min={10} max={2000} step={10} onChange={setProspects} />
        <Field id="minutes" label="Minutes per prospect today (research + first email)" value={minutes} min={5} max={45} step={1} suffix=" min" onChange={setMinutes} />
        <Field id="rate" label="What an hour of your time is worth" value={rate} min={10} max={150} step={5} prefix="$" onChange={setRate} />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Assumes about {MINUTES_WITH_REVORA} minutes per prospect to review and approve with Revora. Move the sliders to
          match your own numbers.
        </p>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-primary/30 bg-card p-7 shadow-glow">
        <div className="space-y-6" aria-live="polite">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Estimated time saved</p>
              <p className="text-3xl font-bold" style={{ fontFamily: "'Plus Jakarta Sans', Inter, sans-serif" }}>
                {Math.round(hoursSaved).toLocaleString()} hours<span className="text-base font-medium text-muted-foreground"> / month</span>
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Worth about</p>
              <p className="text-3xl font-bold" style={{ fontFamily: "'Plus Jakarta Sans', Inter, sans-serif" }}>
                ${Math.round(valueSaved).toLocaleString()}<span className="text-base font-medium text-muted-foreground"> / month</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6">
          {plan ? (
            <p className="text-sm text-muted-foreground">
              Fits the <span className="font-semibold text-foreground">{plan.name}</span> plan (up to {plan.prospects.toLocaleString()}{" "}
              prospects) at <span className="font-semibold text-foreground">${plan.price}/month</span>.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              That is more than our Scale plan covers (1,500 prospects a month). Join early access and tell us your volume.
            </p>
          )}
          <Button asChild variant="hero" className="mt-4 h-11 w-full">
            <Link to={`/early-access?plan=${plan ? plan.id : "scale"}`}>Join early access</Link>
          </Button>
          <p className="mt-3 text-xs text-muted-foreground">
            An estimate from the numbers you entered, not a promise of results.
          </p>
        </div>
      </div>
    </div>
  );
};
