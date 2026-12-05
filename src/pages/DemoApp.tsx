import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, Mail, RotateCcw, Search, ShieldOff, Sparkles, X, Info } from "lucide-react";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  COUNTRIES, INDUSTRIES, SIGNALS, type DemoState, type Draft, type ICP, emptyState,
  draftEmail, findCompanies, isSuppressed, loadState, saveState, scoreCompany, scoreLabel,
} from "@/demo/engine";

// Demo uses Starter plan limits so people can see how usage limits will work.
const LIMITS = { prospects: 50, drafts: 100 };

const defaultIcp: ICP = {
  industry: "E-commerce",
  country: "United States",
  minSize: 5,
  maxSize: 200,
  signals: ["Hiring sales staff", "Uses Shopify"],
  offer: "help online stores win more wholesale buyers with personalised outreach",
  senderName: "",
};

const selectCls = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

const DemoApp = () => {
  const [state, setState] = useState<DemoState>(() => loadState());
  const [icp, setIcp] = useState<ICP>(state.icp ?? defaultIcp);
  const [tab, setTab] = useState(state.companies.length ? "prospects" : "profile");
  const [newSuppress, setNewSuppress] = useState("");

  useEffect(() => saveState(state), [state]);
  const update = (fn: (s: DemoState) => DemoState) => setState((s) => fn(s));

  const runSearch = () => {
    const left = LIMITS.prospects - state.usage.prospects;
    if (left <= 0) return toast.error("Monthly prospect limit reached (Starter plan: 50).");
    const found = findCompanies(icp, Math.min(12, left)).map((c) => scoreCompany(c, icp)).sort((a, b) => b.score - a.score);
    update((s) => ({ ...s, icp, companies: found, drafts: [], usage: { ...s.usage, prospects: s.usage.prospects + found.length } }));
    setTab("prospects");
    toast.success(`Found ${found.length} sample companies and scored them.`);
  };

  const makeDraft = (id: string) => {
    const c = state.companies.find((x) => x.id === id);
    if (!c || !state.icp) return;
    if (isSuppressed(c.email, state.suppressed)) return toast.error(`${c.email} is on your suppression list. No draft created.`);
    if (state.drafts.some((d) => d.companyId === id)) return setTab("drafts");
    if (state.usage.drafts >= LIMITS.drafts) return toast.error("Monthly draft limit reached (Starter plan: 100).");
    const d: Draft = { id: crypto.randomUUID?.() ?? String(Date.now()), companyId: id, status: "pending", createdAt: Date.now(), ...draftEmail(c, state.icp) };
    update((s) => ({ ...s, drafts: [d, ...s.drafts], usage: { ...s.usage, drafts: s.usage.drafts + 1 } }));
    toast.success(`Draft ready for ${c.name}. Review it in Drafts.`);
  };

  const setDraft = (id: string, patch: Partial<Draft>) =>
    update((s) => ({ ...s, drafts: s.drafts.map((d) => (d.id === id ? { ...d, ...patch } : d)) }));

  const addSuppress = (v: string) => {
    const x = v.trim().toLowerCase().replace(/^.*@(?=.*@)/, "");
    if (!x || state.suppressed.includes(x)) return;
    update((s) => ({ ...s, suppressed: [x, ...s.suppressed] }));
    setNewSuppress("");
    toast.success(`${x} will never be contacted.`);
  };

  const pending = state.drafts.filter((d) => d.status === "pending").length;
  const byId = useMemo(() => Object.fromEntries(state.companies.map((c) => [c.id, c])), [state.companies]);

  return (
    <main className="container max-w-6xl py-10">
      <SEO title="Revora demo: try the workflow" description="Try Revora's prospecting workflow with sample data: ideal customer profile, lead scoring with reasons, drafts with human approval and a suppression list." />

      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-50 p-4 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>Working demo with sample data.</strong> Companies, people and emails are fictional (domains end in <code>.example</code>).
          Scoring and drafts use simple rules that stand in for the AI step, and nothing is sent. Your data stays in this browser.{" "}
          <Link to="/roadmap" className="underline">See what's still needed for the full product →</Link>
        </p>
      </div>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold md:text-4xl">Revora <span className="font-serif italic text-primary">workspace</span></h1>
          <p className="mt-1 text-muted-foreground">Describe your ideal customer → find & score → draft → you approve.</p>
        </div>
        <div className="w-full max-w-xs space-y-2 text-xs text-muted-foreground">
          <div className="flex justify-between"><span>Prospects (Starter)</span><span>{state.usage.prospects}/{LIMITS.prospects}</span></div>
          <Progress value={(state.usage.prospects / LIMITS.prospects) * 100} className="h-1.5" />
          <div className="flex justify-between"><span>Drafts (Starter)</span><span>{state.usage.drafts}/{LIMITS.drafts}</span></div>
          <Progress value={(state.usage.drafts / LIMITS.drafts) * 100} className="h-1.5" />
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-6 flex h-auto flex-wrap justify-start">
          <TabsTrigger value="profile">1. Ideal customer</TabsTrigger>
          <TabsTrigger value="prospects">2. Prospects {state.companies.length ? `(${state.companies.length})` : ""}</TabsTrigger>
          <TabsTrigger value="drafts">3. Drafts {pending ? `(${pending} to review)` : ""}</TabsTrigger>
          <TabsTrigger value="suppression">4. Do-not-contact ({state.suppressed.length})</TabsTrigger>
        </TabsList>

        {/* 1. ICP */}
        <TabsContent value="profile">
          <div className="grid gap-5 rounded-3xl border bg-card p-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="ind">Industry</Label>
              <select id="ind" className={selectCls} value={icp.industry} onChange={(e) => setIcp({ ...icp, industry: e.target.value })}>
                {INDUSTRIES.map((x) => <option key={x}>{x}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cty">Country</Label>
              <select id="cty" className={selectCls} value={icp.country} onChange={(e) => setIcp({ ...icp, country: e.target.value })}>
                {COUNTRIES.map((x) => <option key={x}>{x}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Company size (employees)</Label>
              <div className="flex items-center gap-2">
                <Input type="number" min={1} value={icp.minSize} onChange={(e) => setIcp({ ...icp, minSize: +e.target.value || 1 })} aria-label="Minimum employees" />
                <span>to</span>
                <Input type="number" min={1} value={icp.maxSize} onChange={(e) => setIcp({ ...icp, maxSize: +e.target.value || 1 })} aria-label="Maximum employees" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sender">Your name (signs the emails)</Label>
              <Input id="sender" placeholder="e.g. Farrukh" value={icp.senderName} onChange={(e) => setIcp({ ...icp, senderName: e.target.value })} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Buying signals to look for</Label>
              <div className="flex flex-wrap gap-2">
                {SIGNALS.map((s) => {
                  const on = icp.signals.includes(s);
                  return (
                    <button key={s} type="button" aria-pressed={on}
                      onClick={() => setIcp({ ...icp, signals: on ? icp.signals.filter((x) => x !== s) : [...icp.signals, s] })}
                      className={`rounded-full border px-3 py-1.5 text-sm transition ${on ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary"}`}>
                      {on && <Check className="mr-1 inline h-3 w-3" />}{s}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="offer">What do you offer? (one line)</Label>
              <Input id="offer" value={icp.offer} onChange={(e) => setIcp({ ...icp, offer: e.target.value })} />
            </div>
            <div className="flex flex-wrap gap-3 md:col-span-2">
              <Button variant="hero" onClick={runSearch}><Search className="mr-2 h-4 w-4" />Find & score prospects</Button>
              <Button variant="outline" onClick={() => { setState(emptyState); setIcp(defaultIcp); setTab("profile"); }}>
                <RotateCcw className="mr-2 h-4 w-4" />Reset demo
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* 2. Prospects */}
        <TabsContent value="prospects">
          {!state.companies.length ? (
            <Empty text="No prospects yet. Fill in your ideal customer first." action={() => setTab("profile")} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {state.companies.map((c) => {
                const l = scoreLabel(c.score);
                const blocked = isSuppressed(c.email, state.suppressed);
                const drafted = state.drafts.some((d) => d.companyId === c.id);
                return (
                  <article key={c.id} className={`rounded-3xl border bg-card p-5 ${blocked ? "opacity-60" : ""}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{c.name} <Badge variant="outline" className="ml-1 text-[10px]">sample</Badge></h3>
                        <p className="text-xs text-muted-foreground">{c.domain} · {c.industry} · {c.country} · {c.employees} staff</p>
                        <p className="mt-1 text-xs">{c.contactName}, {c.contactRole}</p>
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${l.tone === "good" ? "text-primary" : l.tone === "ok" ? "text-amber-600" : "text-muted-foreground"}`}>{c.score}</div>
                        <div className="text-[11px] text-muted-foreground">{l.label}</div>
                      </div>
                    </div>
                    <ul className="mt-3 space-y-1 text-sm">
                      {c.reasons.map((r, i) => (
                        <li key={i} className="flex gap-2">
                          <span className={`w-9 shrink-0 text-right font-mono text-xs ${r.points ? "text-primary" : "text-muted-foreground"}`}>+{r.points}</span>
                          <span className={r.points ? "" : "text-muted-foreground"}>{r.text}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {blocked ? (
                        <Badge variant="secondary"><ShieldOff className="mr-1 h-3 w-3" />On do-not-contact list</Badge>
                      ) : (
                        <>
                          <Button size="sm" onClick={() => makeDraft(c.id)}>
                            <Sparkles className="mr-1 h-4 w-4" />{drafted ? "View draft" : "Draft email"}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => addSuppress(c.email)}>Don't contact</Button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* 3. Drafts */}
        <TabsContent value="drafts">
          {!state.drafts.length ? (
            <Empty text="No drafts yet. Pick a prospect and click “Draft email”." action={() => setTab("prospects")} />
          ) : (
            <div className="space-y-4">
              {state.drafts.map((d) => {
                const c = byId[d.companyId];
                if (!c) return null;
                const blocked = isSuppressed(c.email, state.suppressed);
                const mailto = `mailto:${c.email}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`;
                return (
                  <article key={d.id} className="rounded-3xl border bg-card p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm">To <strong>{c.contactName}</strong> &lt;{c.email}&gt; · {c.name} · score {c.score}</p>
                      <StatusBadge s={d.status} />
                    </div>
                    <Input className="mb-2 font-medium" value={d.subject} disabled={d.status !== "pending"} onChange={(e) => setDraft(d.id, { subject: e.target.value })} aria-label="Subject" />
                    <Textarea rows={11} value={d.body} disabled={d.status !== "pending"} onChange={(e) => setDraft(d.id, { body: e.target.value })} aria-label="Email body" />
                    <div className="mt-3 flex flex-wrap gap-2">
                      {d.status === "pending" && (
                        <>
                          <Button size="sm" onClick={() => setDraft(d.id, { status: "approved" })}><Check className="mr-1 h-4 w-4" />Approve</Button>
                          <Button size="sm" variant="outline" onClick={() => setDraft(d.id, { status: "rejected" })}><X className="mr-1 h-4 w-4" />Reject</Button>
                        </>
                      )}
                      {d.status === "approved" && !blocked && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => { navigator.clipboard?.writeText(`${d.subject}\n\n${d.body}`); toast.success("Copied."); }}>
                            <Copy className="mr-1 h-4 w-4" />Copy
                          </Button>
                          <Button size="sm" variant="outline" asChild><a href={mailto}><Mail className="mr-1 h-4 w-4" />Open in email app</a></Button>
                          <span className="self-center text-xs text-muted-foreground">Sample address. Real sending comes later.</span>
                        </>
                      )}
                      {blocked && <Badge variant="secondary"><ShieldOff className="mr-1 h-3 w-3" />Blocked: on do-not-contact list</Badge>}
                      {d.status !== "pending" && (
                        <Button size="sm" variant="ghost" onClick={() => setDraft(d.id, { status: "pending" })}>Back to review</Button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* 4. Suppression */}
        <TabsContent value="suppression">
          <div className="rounded-3xl border bg-card p-6">
            <p className="mb-4 text-sm text-muted-foreground">
              Anyone on this list is never drafted or emailed. Add an email (<code>name@company.com</code>) or a whole domain (<code>company.com</code>).
              In the full product, unsubscribe replies and links are added here automatically.
            </p>
            <form className="mb-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); addSuppress(newSuppress); }}>
              <Input placeholder="email or domain" value={newSuppress} onChange={(e) => setNewSuppress(e.target.value)} aria-label="Email or domain to block" />
              <Button type="submit">Add</Button>
            </form>
            {!state.suppressed.length ? <p className="text-sm text-muted-foreground">The list is empty.</p> : (
              <ul className="divide-y">
                {state.suppressed.map((x) => (
                  <li key={x} className="flex items-center justify-between py-2 text-sm">
                    <span className="font-mono">{x}</span>
                    <Button size="sm" variant="ghost" onClick={() => update((s) => ({ ...s, suppressed: s.suppressed.filter((y) => y !== x) }))}>Remove</Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </main>
  );
};

const Empty = ({ text, action }: { text: string; action: () => void }) => (
  <div className="rounded-3xl border border-dashed p-10 text-center text-muted-foreground">
    <p>{text}</p>
    <Button variant="link" onClick={action}>Go there →</Button>
  </div>
);

const StatusBadge = ({ s }: { s: Draft["status"] }) =>
  s === "approved" ? <Badge className="bg-primary">Approved</Badge> : s === "rejected" ? <Badge variant="secondary">Rejected</Badge> : <Badge variant="outline">Needs your review</Badge>;

export default DemoApp;
