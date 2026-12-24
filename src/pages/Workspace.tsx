import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { Check, Copy, ExternalLink, Mail, Search, ShieldOff, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { callApi, supabase } from "@/lib/supabase";
import { cleanDomain } from "../../supabase/functions/api/lib";

// Starter plan limits. The database enforces the same numbers (see supabase/migrations).
const LIMITS = { leads: 50, drafts: 100 };

type Reason = { text: string; points: number; evidence?: string };
type Lead = {
  id: string; company: string; domain: string; contact_name: string; contact_role: string; contact_email: string;
  score: number | null; reasons: Reason[]; researched_at: string | null;
};
type Draft = {
  id: string; lead_id: string; subject: string; body: string; status: "pending" | "approved" | "rejected";
  leads: { company: string; contact_name: string; contact_email: string } | null;
};
type Icp = { industry: string; keywords: string; offer: string; sender_name: string; sender_address: string };
const emptyIcp: Icp = { industry: "", keywords: "", offer: "", sender_name: "", sender_address: "" };

const fail = (e: unknown) => toast.error(e instanceof Error ? e.message : (e as { message?: string })?.message ?? "Something went wrong.");

// ---------- Sign in / sign up ----------
const AuthForm = () => {
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const here = window.location.origin + window.location.pathname;
    try {
      if (mode === "reset") {
        const { error } = await supabase!.auth.resetPasswordForEmail(email, { redirectTo: here });
        if (error) throw error;
        // Same message whether or not the account exists, so nobody can probe for registered emails.
        toast.success("If that email has an account, a reset link is on its way.");
      } else if (mode === "in") {
        const { error } = await supabase!.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase!.auth.signUp({ email, password, options: { emailRedirectTo: here } });
        if (error) throw error;
        if (!data.session) toast.success("Check your email and click the confirmation link, then sign in.");
      }
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-4 rounded-3xl border bg-card p-6">
      <h2 className="text-2xl font-semibold">{mode === "in" ? "Sign in" : mode === "up" ? "Create your account" : "Reset your password"}</h2>
      <div className="space-y-2">
        <Label htmlFor="em">Email</Label>
        <Input id="em" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      {mode !== "reset" && <div className="space-y-2">
        <Label htmlFor="pw">Password (8+ characters)</Label>
        <Input id="pw" type="password" required minLength={8} autoComplete={mode === "in" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>}
      <Button type="submit" variant="hero" className="w-full" disabled={busy}>{mode === "in" ? "Sign in" : mode === "up" ? "Sign up" : "Email me a reset link"}</Button>
      {mode === "in" && <button type="button" className="text-sm underline" onClick={() => setMode("reset")}>Forgot password?</button>}
      <p className="text-sm text-muted-foreground">
        {mode === "in" ? "New here? " : mode === "up" ? "Already have an account? " : "Remembered it? "}
        <button type="button" className="underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>{mode === "in" ? "Create an account" : "Sign in"}</button>
        {" · "}<Link to="/demo" className="underline">Try the sample demo instead</Link>
      </p>
    </form>
  );
};

// Shown after opening the link in a password reset email.
const NewPassword = ({ onDone }: { onDone: () => void }) => {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase!.auth.updateUser({ password });
    setBusy(false);
    if (error) return fail(error);
    toast.success("Password changed. You are signed in.");
    onDone();
  };
  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-4 rounded-3xl border bg-card p-6">
      <h2 className="text-2xl font-semibold">Choose a new password</h2>
      <div className="space-y-2">
        <Label htmlFor="npw">New password (8+ characters)</Label>
        <Input id="npw" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <Button type="submit" variant="hero" className="w-full" disabled={busy}>Save new password</Button>
    </form>
  );
};

// ---------- CSV / pasted list ----------
// Accepts: company, website, name, email, role (with or without a header row).
function parseLeads(text: string) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const split = (l: string) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) ?? []).map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"').trim());
  let idx = { company: 0, website: 1, name: 2, email: 3, role: 4 };
  if (lines.length && /company|website|domain/i.test(lines[0])) {
    const h = split(lines.shift()!).map((x) => x.toLowerCase());
    const find = (re: RegExp, d: number) => { const i = h.findIndex((x) => re.test(x)); return i >= 0 ? i : d; };
    idx = { company: find(/company|organi/, 0), website: find(/website|domain|url/, 1), name: find(/name|contact/, 2), email: find(/email/, 3), role: find(/role|title/, 4) };
  }
  const rows: { company: string; domain: string; contact_name: string; contact_email: string; contact_role: string }[] = [];
  let skipped = 0;
  for (const l of lines) {
    const c = split(l);
    const domain = cleanDomain(c[idx.website] ?? "");
    const email = (c[idx.email] ?? "").toLowerCase();
    if (!domain || (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))) { skipped++; continue; }
    rows.push({ company: c[idx.company] || domain, domain, contact_name: c[idx.name] ?? "", contact_email: email, contact_role: c[idx.role] ?? "" });
  }
  return { rows, skipped };
}

const selectedMonth = () => `${new Date().toISOString().slice(0, 7)}-01`;

// ---------- The app ----------
const Signed = ({ session }: { session: Session }) => {
  const db = supabase!;
  const uid = session.user.id;
  const [tab, setTab] = useState("icp");
  const [icp, setIcp] = useState<Icp>(emptyIcp);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [suppressed, setSuppressed] = useState<string[]>([]);
  const [usage, setUsage] = useState({ leads: 0, drafts: 0 });
  const [busy, setBusy] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, { subject: string; body: string }>>({});
  const [form, setForm] = useState({ company: "", website: "", name: "", email: "", role: "" });
  const [paste, setPaste] = useState("");
  const [block, setBlock] = useState("");

  const load = useCallback(async () => {
    const [i, l, d, s, u] = await Promise.all([
      db.from("icps").select("*").maybeSingle(),
      db.from("leads").select("*").order("score", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false }),
      db.from("drafts").select("*, leads(company, contact_name, contact_email)").order("created_at", { ascending: false }),
      db.from("suppression").select("value").order("created_at", { ascending: false }),
      db.from("usage").select("leads, drafts").eq("month", selectedMonth()).maybeSingle(),
    ]);
    const err = i.error ?? l.error ?? d.error ?? s.error ?? u.error;
    if (err) return fail(err);
    if (i.data) setIcp({ ...i.data, keywords: (i.data.keywords ?? []).join(", ") });
    setLeads(l.data ?? []);
    setDrafts(d.data ?? []);
    setSuppressed((s.data ?? []).map((x) => x.value));
    setUsage({ leads: u.data?.leads ?? 0, drafts: u.data?.drafts ?? 0 });
  }, [db]);
  useEffect(() => { load(); }, [load]);

  // Runs an action with a busy flag and reloads the data afterwards.
  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try { await fn(); } catch (e) { fail(e); } finally { setBusy(null); await load(); }
  };

  const saveIcp = () => run("icp", async () => {
    const { error } = await db.from("icps").upsert({
      user_id: uid, industry: icp.industry.trim(), offer: icp.offer.trim(), sender_name: icp.sender_name.trim(),
      sender_address: icp.sender_address.trim(), updated_at: new Date().toISOString(),
      keywords: icp.keywords.split(",").map((k) => k.trim()).filter(Boolean),
    });
    if (error) throw error;
    toast.success("Saved. Research a lead again to re-score it with these settings.");
  });

  const addLeads = (rows: ReturnType<typeof parseLeads>["rows"], skipped = 0) => run("add", async () => {
    const have = new Set(leads.map((l) => `${l.domain}|${l.contact_email}`));
    const fresh = rows.filter((r) => !have.has(`${r.domain}|${r.contact_email}`));
    const room = Math.max(0, LIMITS.leads - usage.leads);
    const take = fresh.slice(0, room);
    if (!take.length) { toast.error(room ? "Nothing new to add (duplicates or invalid rows)." : "Monthly lead limit reached (Starter: 50)."); return; }
    const { error } = await db.from("leads").insert(take);
    if (error) throw error;
    const notes = [skipped && `${skipped} invalid row(s) skipped`, rows.length - fresh.length && `${rows.length - fresh.length} duplicate(s) skipped`, fresh.length > take.length && `${fresh.length - take.length} over your monthly limit`].filter(Boolean);
    toast.success(`Added ${take.length} lead(s).${notes.length ? ` ${notes.join(", ")}.` : ""}`);
    setPaste(""); setTab("leads");
  });

  const addOne = (e: React.FormEvent) => {
    e.preventDefault();
    const domain = cleanDomain(form.website);
    if (!domain) return toast.error("Enter the company website, like acme.com.");
    if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) return toast.error("That email does not look right.");
    addLeads([{ company: form.company.trim() || domain, domain, contact_name: form.name.trim(), contact_email: form.email.trim().toLowerCase(), contact_role: form.role.trim() }]);
    setForm({ company: "", website: "", name: "", email: "", role: "" });
  };

  const research = (l: Lead) => run(`r${l.id}`, async () => {
    const r = await callApi("research", l.id);
    toast[r.readable ? "success" : "warning"](r.readable ? `${l.company}: score ${r.score} (${r.ai ? "AI" : "simple rules"})` : `${l.company}: could not read the website. Scored on what we have.`);
  });
  const researchAll = () => run("all", async () => {
    const todo = leads.filter((l) => !l.researched_at);
    for (const [n, l] of todo.entries()) { toast.message(`Researching ${n + 1} of ${todo.length}: ${l.company}`); await callApi("research", l.id).catch(fail); }
  });
  const draft = (l: Lead) => run(`d${l.id}`, async () => {
    const r = await callApi("draft", l.id);
    const by = r.ai ? "Draft written by AI. Check the facts before you approve it." : "Draft ready, written from a template.";
    toast.success(r.unsubscribe_link ? by : `${by} Unsubscribe link is off until UNSUB_SECRET is set.`);
    setTab("drafts");
  });
  const deleteLead = (l: Lead) => run(`x${l.id}`, async () => { const { error } = await db.from("leads").delete().eq("id", l.id); if (error) throw error; });

  const suppress = (raw: string) => run("sup", async () => {
    const v = raw.trim().toLowerCase();
    const value = v.includes("@") ? (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? v : null) : cleanDomain(v);
    if (!value) throw new Error("Enter an email (name@company.com) or a domain (company.com).");
    const { error } = await db.from("suppression").upsert({ user_id: uid, value }, { onConflict: "user_id,value", ignoreDuplicates: true });
    if (error) throw error;
    toast.success(`${value} will never be drafted or contacted. Open drafts for them were rejected.`);
    setBlock("");
  });
  const unsuppress = (value: string) => run("sup", async () => { const { error } = await db.from("suppression").delete().eq("value", value); if (error) throw error; });

  const saveDraft = (d: Draft, status: Draft["status"]) => run(`s${d.id}`, async () => {
    const e = edits[d.id] ?? { subject: d.subject, body: d.body };
    const { error } = await db.from("drafts").update({ ...e, status }).eq("id", d.id);
    if (error) throw error;
    setEdits(({ [d.id]: _, ...rest }) => rest);
  });

  const pending = drafts.filter((d) => d.status === "pending").length;

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold md:text-4xl">Revora <span className="font-serif italic text-primary">workspace</span></h1>
          <p className="mt-1 text-sm text-muted-foreground">Signed in as {session.user.email} · <button className="underline" onClick={() => db.auth.signOut()}>Sign out</button></p>
        </div>
        <div className="w-full max-w-xs space-y-2 text-xs text-muted-foreground">
          <div className="flex justify-between"><span>Leads this month</span><span>{usage.leads}/{LIMITS.leads}</span></div>
          <Progress value={(usage.leads / LIMITS.leads) * 100} className="h-1.5" />
          <div className="flex justify-between"><span>Drafts this month</span><span>{usage.drafts}/{LIMITS.drafts}</span></div>
          <Progress value={(usage.drafts / LIMITS.drafts) * 100} className="h-1.5" />
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-6 flex h-auto flex-wrap justify-start">
          <TabsTrigger value="icp">1. Ideal customer</TabsTrigger>
          <TabsTrigger value="leads">2. Leads ({leads.length})</TabsTrigger>
          <TabsTrigger value="drafts">3. Drafts {pending ? `(${pending} to review)` : `(${drafts.length})`}</TabsTrigger>
          <TabsTrigger value="sup">4. Do-not-contact ({suppressed.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="icp">
          <div className="grid gap-5 rounded-3xl border bg-card p-6 md:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="ind">Target industry</Label>
              <Input id="ind" placeholder="e.g. outdoor gear" value={icp.industry} onChange={(e) => setIcp({ ...icp, industry: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="kw">Words their website should mention (comma separated)</Label>
              <Input id="kw" placeholder="e.g. camping, wholesale, kayak" value={icp.keywords} onChange={(e) => setIcp({ ...icp, keywords: e.target.value })} /></div>
            <div className="space-y-2 md:col-span-2"><Label htmlFor="offer">What do you offer? (one line, finishes “We …”)</Label>
              <Input id="offer" placeholder="help online stores win more wholesale buyers" value={icp.offer} onChange={(e) => setIcp({ ...icp, offer: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="sn">Your name (signs the emails)</Label>
              <Input id="sn" value={icp.sender_name} onChange={(e) => setIcp({ ...icp, sender_name: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="sa">Postal address (shown in the email footer)</Label>
              <Input id="sa" placeholder="Anti-spam laws like CAN-SPAM require one" value={icp.sender_address} onChange={(e) => setIcp({ ...icp, sender_address: e.target.value })} /></div>
            <div className="md:col-span-2"><Button variant="hero" onClick={saveIcp} disabled={busy === "icp"}>Save</Button></div>
          </div>
        </TabsContent>

        <TabsContent value="leads" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={addOne} className="space-y-3 rounded-3xl border bg-card p-5">
              <h3 className="font-semibold">Add one lead</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} aria-label="Company" />
                <Input placeholder="Website (acme.com) *" required value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} aria-label="Website" />
                <Input placeholder="Contact name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-label="Contact name" />
                <Input placeholder="Contact email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-label="Contact email" />
                <Input className="sm:col-span-2" placeholder="Role (optional)" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} aria-label="Role" />
              </div>
              <Button type="submit" disabled={busy === "add"}>Add lead</Button>
            </form>
            <div className="space-y-3 rounded-3xl border bg-card p-5">
              <h3 className="font-semibold">Import a list</h3>
              <p className="text-xs text-muted-foreground">Paste CSV with columns: company, website, name, email, role. Or choose a .csv file.</p>
              <Textarea rows={4} placeholder={"company,website,name,email,role\nAcme Outdoors,acme.com,Sam Lee,sam@acme.com,Founder"} value={paste} onChange={(e) => setPaste(e.target.value)} aria-label="CSV text" />
              <div className="flex flex-wrap items-center gap-2">
                <Button onClick={() => { const p = parseLeads(paste); if (p.rows.length) addLeads(p.rows, p.skipped); else toast.error("No valid rows found. Each row needs a website."); }} disabled={!paste.trim() || busy === "add"}>Import</Button>
                <input type="file" accept=".csv,text/csv" aria-label="Choose CSV file" className="text-xs"
                  onChange={async (e) => { const f = e.target.files?.[0]; if (f) setPaste(await f.text()); e.target.value = ""; }} />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">Research reads each company's public homepage and scores it against your ideal customer. Emails are not verified.</p>
            <Button variant="outline" size="sm" onClick={researchAll} disabled={!!busy || !leads.some((l) => !l.researched_at)}><Search className="mr-1 h-4 w-4" />Research all new</Button>
          </div>

          {!leads.length ? <p className="rounded-3xl border border-dashed p-10 text-center text-muted-foreground">No leads yet. Add one or import a list.</p> : (
            <div className="grid gap-4 md:grid-cols-2">
              {leads.map((l) => {
                const blocked = suppressed.some((s) => s === l.contact_email || s === l.domain || s === l.contact_email.split("@")[1]);
                const hasDraft = drafts.some((d) => d.lead_id === l.id && d.status !== "rejected");
                return (
                  <article key={l.id} className={`rounded-3xl border bg-card p-5 ${blocked ? "opacity-60" : ""}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold">{l.company}</h3>
                        <a href={`https://${l.domain}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-muted-foreground underline">{l.domain}<ExternalLink className="h-3 w-3" /></a>
                        <p className="mt-1 truncate text-xs">{[l.contact_name, l.contact_role, l.contact_email].filter(Boolean).join(" · ") || "No contact yet"}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary">{l.score ?? "–"}</div>
                        <div className="text-[11px] text-muted-foreground">{l.score == null ? "not researched" : l.score >= 70 ? "Strong fit" : l.score >= 45 ? "Possible fit" : "Weak fit"}</div>
                      </div>
                    </div>
                    {!!l.reasons.length && (
                      <ul className="mt-3 space-y-1 text-sm">
                        {l.reasons.map((r, i) => (
                          <li key={i} className="flex gap-2">
                            <span className={`w-9 shrink-0 text-right font-mono text-xs ${r.points ? "text-primary" : "text-muted-foreground"}`}>+{r.points}</span>
                            <span className={r.points ? "" : "text-muted-foreground"}>{r.text}{r.evidence && <> <a href={r.evidence} target="_blank" rel="noopener noreferrer" className="text-xs underline">source</a></>}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {blocked ? <Badge variant="secondary"><ShieldOff className="mr-1 h-3 w-3" />Do not contact</Badge> : (
                        <>
                          <Button size="sm" variant="outline" onClick={() => research(l)} disabled={!!busy}><Search className="mr-1 h-4 w-4" />{busy === `r${l.id}` ? "Reading site…" : l.researched_at ? "Re-research" : "Research"}</Button>
                          <Button size="sm" onClick={() => (hasDraft ? setTab("drafts") : draft(l))} disabled={!!busy}><Sparkles className="mr-1 h-4 w-4" />{hasDraft ? "View draft" : "Write draft"}</Button>
                          <Button size="sm" variant="ghost" onClick={() => suppress(l.contact_email || l.domain)} disabled={!!busy}>Don't contact</Button>
                        </>
                      )}
                      <Button size="sm" variant="ghost" aria-label={`Delete ${l.company}`} onClick={() => deleteLead(l)} disabled={!!busy}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="drafts">
          {!drafts.length ? <p className="rounded-3xl border border-dashed p-10 text-center text-muted-foreground">No drafts yet. Open Leads and click “Write draft”.</p> : (
            <div className="space-y-4">
              {drafts.map((d) => {
                const e = edits[d.id] ?? { subject: d.subject, body: d.body };
                const editable = d.status === "pending";
                const to = d.leads?.contact_email ?? "";
                return (
                  <article key={d.id} className="rounded-3xl border bg-card p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm">To <strong>{d.leads?.contact_name || d.leads?.company}</strong> {to && <>&lt;{to}&gt;</>} · {d.leads?.company}</p>
                      {d.status === "approved" ? <Badge className="bg-primary">Approved</Badge> : d.status === "rejected" ? <Badge variant="secondary">Rejected</Badge> : <Badge variant="outline">Needs your review</Badge>}
                    </div>
                    <Input className="mb-2 font-medium" value={e.subject} disabled={!editable} onChange={(ev) => setEdits({ ...edits, [d.id]: { ...e, subject: ev.target.value } })} aria-label="Subject" />
                    <Textarea rows={12} value={e.body} disabled={!editable} onChange={(ev) => setEdits({ ...edits, [d.id]: { ...e, body: ev.target.value } })} aria-label="Email body" />
                    <div className="mt-3 flex flex-wrap gap-2">
                      {editable && (<>
                        <Button size="sm" onClick={() => saveDraft(d, "approved")} disabled={!!busy}><Check className="mr-1 h-4 w-4" />Approve</Button>
                        <Button size="sm" variant="outline" onClick={() => saveDraft(d, "rejected")} disabled={!!busy}><X className="mr-1 h-4 w-4" />Reject</Button>
                      </>)}
                      {d.status === "approved" && (<>
                        <Button size="sm" variant="outline" onClick={() => { navigator.clipboard?.writeText(`${d.subject}\n\n${d.body}`); toast.success("Copied."); }}><Copy className="mr-1 h-4 w-4" />Copy</Button>
                        {to && <Button size="sm" variant="outline" asChild><a href={`mailto:${to}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`}><Mail className="mr-1 h-4 w-4" />Open in email app</a></Button>}
                        <span className="self-center text-xs text-muted-foreground">Revora does not send for you yet. You send it from your own email.</span>
                      </>)}
                      {!editable && <Button size="sm" variant="ghost" onClick={() => saveDraft(d, "pending")} disabled={!!busy}>Back to review</Button>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="sup">
          <div className="rounded-3xl border bg-card p-6">
            <p className="mb-4 text-sm text-muted-foreground">Anyone here is never drafted. Add an email or a whole domain. People who click the unsubscribe link in an email are added automatically.</p>
            <form className="mb-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); suppress(block); }}>
              <Input placeholder="name@company.com or company.com" value={block} onChange={(e) => setBlock(e.target.value)} aria-label="Email or domain to block" />
              <Button type="submit" disabled={!!busy}>Add</Button>
            </form>
            {!suppressed.length ? <p className="text-sm text-muted-foreground">The list is empty.</p> : (
              <ul className="divide-y">
                {suppressed.map((x) => (
                  <li key={x} className="flex items-center justify-between py-2 text-sm"><span className="font-mono">{x}</span>
                    <Button size="sm" variant="ghost" onClick={() => unsuppress(x)} disabled={!!busy}>Remove</Button></li>
                ))}
              </ul>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
};

const Workspace = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!supabase);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((e, s) => {
      setSession(s);
      if (e === "PASSWORD_RECOVERY") setRecovering(true);
      if (e === "SIGNED_OUT") setRecovering(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <main className="container max-w-6xl py-10">
      <SEO title="Revora app" description="Sign in to your Revora workspace." noindex />
      {!supabase ? (
        <div className="mx-auto max-w-xl rounded-3xl border bg-card p-8 text-center">
          <h1 className="text-2xl font-semibold">The app backend is not connected yet</h1>
          <p className="mt-3 text-muted-foreground">Accounts and saving need a Supabase project (setup steps are in the README). You can still try the full workflow with sample data.</p>
          <Button asChild variant="hero" className="mt-5"><Link to="/demo">Try the sample demo</Link></Button>
        </div>
      ) : !ready ? null : !session ? <AuthForm /> : recovering ? <NewPassword onDone={() => setRecovering(false)} /> : <Signed session={session} />}
    </main>
  );
};

export default Workspace;
