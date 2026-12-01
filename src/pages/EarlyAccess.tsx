import { FormEvent, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2 } from "lucide-react";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { plans } from "@/data/plans";

// Set ONE of these at build time (see README):
//   VITE_WAITLIST_ENDPOINT  e.g. a Formspree URL, submissions are posted as JSON
//   VITE_CONTACT_EMAIL      opens the visitor's email app with the details filled in
const ENDPOINT = import.meta.env.VITE_WAITLIST_ENDPOINT as string | undefined;
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL as string | undefined;

const selectClass =
  "flex h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const EarlyAccess = () => {
  const [params] = useSearchParams();
  const initialPlan = plans.some((p) => p.id === params.get("plan")) ? (params.get("plan") as string) : "growth";
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    if (data.website_hp) return; // honeypot: bots fill this in

    if (ENDPOINT) {
      setStatus("sending");
      try {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name: data.name, email: data.email, company: data.company, plan: data.plan, notes: data.notes }),
        });
        if (!res.ok) throw new Error("bad response");
        setStatus("done");
        form.reset();
      } catch {
        setStatus("error");
        setMessage("Something went wrong and your request was not sent. Please try again in a moment.");
      }
      return;
    }

    if (CONTACT_EMAIL) {
      const body = `Name: ${data.name}\nEmail: ${data.email}\nCompany: ${data.company || "-"}\nPlan interest: ${data.plan}\n\n${data.notes || ""}`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Revora early access")}&body=${encodeURIComponent(body)}`;
      setStatus("done");
      return;
    }

    setStatus("error");
    setMessage("Early-access signup is not connected yet, so nothing was sent. Please check back soon.");
  };

  return (
    <main className="bg-hero">
      <SEO title="Join early access | Revora" description="Join the Revora early-access list and get a 14-day free trial when your spot opens." />
      <div className="container grid items-start gap-12 py-16 md:py-24 lg:grid-cols-[1fr_1.1fr]">
        <div className="max-w-lg">
          <h1 className="text-4xl md:text-5xl">
            Get <span className="text-gradient">early access</span> to Revora
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Revora is being built right now. Join the list and we will email you when your spot opens. Your 14-day free
            trial starts then.
          </p>
          <ul className="mt-8 space-y-3 text-sm">
            {[
              "No payment details needed to join",
              "You approve every email before it is sent",
              "Early members help shape what we build next",
            ].map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span className="text-muted-foreground">{t}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-lg md:p-8">
          {status === "done" ? (
            <div className="py-10 text-center" role="status">
              <CheckCircle2 className="mx-auto h-12 w-12 text-accent" aria-hidden="true" />
              <h2 className="mt-4 text-2xl">{ENDPOINT ? "You're on the list" : "Almost there"}</h2>
              <p className="mt-2 text-muted-foreground">
                {ENDPOINT
                  ? "Thanks for your interest. We will email you when your spot opens."
                  : "Your email app should have opened with your details. Press send there to join the list."}
              </p>
              <Button asChild variant="outline" className="mt-6">
                <Link to="/">Back to home</Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-5" noValidate={false}>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Your name</Label>
                  <Input id="name" name="name" required maxLength={80} autoComplete="name" placeholder="Alex Morgan" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Work email</Label>
                  <Input id="email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="company">Company or website <span className="font-normal text-muted-foreground">(optional)</span></Label>
                <Input id="company" name="company" maxLength={120} autoComplete="organization" placeholder="Acme Digital" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="plan">Plan you are most interested in</Label>
                <select id="plan" name="plan" defaultValue={initialPlan} className={selectClass}>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} - ${p.price}/month
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">What do you sell, and who do you want to reach? <span className="font-normal text-muted-foreground">(optional)</span></Label>
                <Textarea id="notes" name="notes" rows={3} maxLength={500} placeholder="e.g. SEO services for dental clinics in the UK" />
              </div>

              {/* honeypot field, hidden from people */}
              <div className="hidden" aria-hidden="true">
                <label>Leave blank<input name="website_hp" tabIndex={-1} autoComplete="off" /></label>
              </div>

              {status === "error" && (
                <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                  {message}
                </p>
              )}

              <Button type="submit" variant="hero" className="h-12 w-full text-base" disabled={status === "sending"}>
                {status === "sending" ? (<><Loader2 className="h-4 w-4 animate-spin" /> Sending...</>) : "Join early access"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                We will only use your details to contact you about Revora early access.
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
};

export default EarlyAccess;
