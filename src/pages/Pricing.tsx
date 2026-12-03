import { SEO } from "@/components/SEO";
import { PricingPlans } from "@/components/revora/PricingPlans";
import { Check, Minus } from "lucide-react";
import { plans } from "@/data/plans";

const rows: { label: string; values: (string | boolean)[] }[] = [
  { label: "Users", values: ["1", "3", "10"] },
  { label: "AI-researched prospects / month", values: ["50", "250", "1,500"] },
  { label: "Personalised email drafts / month", values: ["100", "600", "4,000"] },
  { label: "Connected email accounts", values: ["1", "2", "5"] },
  { label: "Lead scores with reasons", values: [true, true, true] },
  { label: "CRM pipeline and notes", values: [true, true, true] },
  { label: "Unsubscribe and suppression list", values: [true, true, true] },
  { label: "Follow-up sequences", values: [false, true, true] },
  { label: "Reply tracking and campaign analytics", values: [false, true, true] },
  { label: "AI sales assistant", values: [false, false, true] },
  { label: "CSV export", values: [false, false, true] },
  { label: "Support", values: ["Email", "Email", "Priority"] },
];

const Cell = ({ v }: { v: string | boolean }) =>
  typeof v === "string" ? (
    <span className="font-medium">{v}</span>
  ) : v ? (
    <Check className="mx-auto h-4 w-4 text-accent" aria-label="Included" />
  ) : (
    <Minus className="mx-auto h-4 w-4 text-muted-foreground/50" aria-label="Not included" />
  );

const Pricing = () => (
  <main>
    <SEO
      title="Pricing | Revora"
      description="Revora plans start at $15 a month. Starter $15, Growth $30, Scale $100. 14-day free trial when early access opens."
    />
    <section className="bg-hero">
      <div className="container py-16 md:py-24">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h1 className="text-4xl md:text-5xl">
            Pricing that <span className="text-gradient">makes sense</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Three simple plans, paid monthly or yearly. Every plan keeps you in control of what gets sent.
          </p>
        </div>
        <PricingPlans />
      </div>
    </section>

    <section className="container pb-20 pt-16 md:pb-28 md:pt-24">
      <h2 className="mb-8 text-center text-2xl md:text-3xl">Compare plans</h2>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="px-5 py-4 text-left font-medium text-muted-foreground">Feature</th>
              {plans.map((p) => (
                <th key={p.id} className="px-5 py-4 text-center">
                  <div className="text-base font-semibold">{p.name}</div>
                  <div className="text-xs font-normal text-muted-foreground">${p.price} / month</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-border last:border-0">
                <td className="px-5 py-3.5 text-muted-foreground">{r.label}</td>
                {r.values.map((v, i) => (
                  <td key={i} className="px-5 py-3.5 text-center">
                    <Cell v={v} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  </main>
);

export default Pricing;
