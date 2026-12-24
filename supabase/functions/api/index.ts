import { createClient } from "jsr:@supabase/supabase-js@2";
import Anthropic from "npm:@anthropic-ai/sdk@1.25.0";
import { aiEmail, aiScore } from "./ai.ts";
import { draftEmail, extractSite, isPrivateIp, scoreLead, sign, type Icp, type Lead, type Research } from "./lib.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// Fetch one public web page for research. Refuses private addresses and limits time and size.
// shortcut: DNS is checked before fetching but not pinned, so a hostile DNS server could still rebind. Fine for a
// logged-in beta, move fetching to an isolated service before opening sign-up widely.
async function assertPublic(host: string) {
  const ips = [...(await Deno.resolveDns(host, "A").catch(() => [])), ...(await Deno.resolveDns(host, "AAAA").catch(() => []))];
  if (!ips.length) throw new Error("domain did not resolve");
  if (ips.some(isPrivateIp)) throw new Error("address not allowed");
}

async function fetchSite(domain: string): Promise<Research> {
  let lastErr = "unreachable";
  for (const scheme of ["https", "http"]) {
    try {
      let url = `${scheme}://${domain}/`;
      for (let hop = 0; hop < 4; hop++) {
        const u = new URL(url);
        if (!/^https?:$/.test(u.protocol)) throw new Error("bad redirect");
        await assertPublic(u.hostname);
        const res = await fetch(u, {
          redirect: "manual",
          signal: AbortSignal.timeout(8000),
          headers: { "User-Agent": "RevoraBot/0.1 (research on request of a Revora user)", Accept: "text/html" },
        });
        if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
          url = new URL(res.headers.get("location")!, u).toString();
          continue;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        if (!(res.headers.get("content-type") ?? "").includes("html")) throw new Error("not a web page");
        const reader = res.body!.getReader();
        const chunks: Uint8Array[] = [];
        let size = 0;
        while (size < 300_000) {
          const { done, value } = await reader.read();
          if (done || !value) break;
          chunks.push(value);
          size += value.length;
        }
        await reader.cancel().catch(() => {});
        return extractSite(new TextDecoder().decode(new Uint8Array(chunks.flatMap((c) => [...c]))), u.toString());
      }
      throw new Error("too many redirects");
    } catch (e) {
      lastErr = e instanceof Error ? e.message : "unreachable";
    }
  }
  throw new Error(lastErr);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  // Everything runs as the signed-in user, so row-level security applies to every query.
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) return json({ error: "Please sign in." }, 401);

  let body: { action?: string; lead_id?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  if (!body.lead_id || !/^[0-9a-f-]{36}$/i.test(body.lead_id)) return json({ error: "Missing lead." }, 400);

  const { data: lead } = await db.from("leads").select("*").eq("id", body.lead_id).maybeSingle();
  if (!lead) return json({ error: "Lead not found." }, 404);
  const { data: icpRow } = await db.from("icps").select("*").maybeSingle();
  const icp: Icp = { industry: "", keywords: [], offer: "", sender_name: "", sender_address: "", ...icpRow };

  // Runs one paid AI call, or returns null so the caller keeps the free rules: no key, limit reached, or the AI failed.
  const tryAi = async <T>(fn: (client: Anthropic) => Promise<T>): Promise<T | null> => {
    const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (!apiKey) return null;
    try {
      const { data: allowed, error } = await db.rpc("take_ai_call");
      if (error) throw new Error(error.message);
      return allowed === true ? await fn(new Anthropic({ apiKey, timeout: 30_000, maxRetries: 1 })) : null;
    } catch (e) {
      console.error("AI step failed, using rules:", e instanceof Error ? e.message : e);
      return null;
    }
  };

  if (body.action === "research") {
    let research: Research | null = null;
    let err: string | undefined;
    try {
      research = await fetchSite(lead.domain);
    } catch (e) {
      err = e instanceof Error ? e.message : "unreachable";
    }
    const site = research;
    const ai = site && await tryAi((c) => aiScore(c, lead as Lead, icp, site));
    const { score, reasons } = ai ?? scoreLead(lead as Lead, icp, research, err);
    const { error } = await db.from("leads").update({
      research, score, reasons, researched_at: new Date().toISOString(),
    }).eq("id", lead.id);
    if (error) return json({ error: error.message }, 400);
    return json({ score, reasons, readable: !!research, ai: !!ai });
  }

  if (body.action === "draft") {
    if (!icp.sender_name.trim()) return json({ error: "Add your name under “Ideal customer” first. It signs the email." }, 400);
    const secret = Deno.env.get("UNSUB_SECRET");
    const unsub = secret
      ? `${Deno.env.get("SUPABASE_URL")}/functions/v1/unsubscribe?l=${lead.id}&s=${await sign(secret, lead.id)}`
      : undefined;
    const site = lead.research as Research | null;
    const d = draftEmail(lead as Lead, icp, site, unsub);
    // The database refuses this insert when the person is on the do-not-contact list or the monthly limit is used up.
    const { data, error } = await db.from("drafts").insert({ lead_id: lead.id, ...d }).select().single();
    if (error) return json({ error: error.message }, 400);
    // The template is saved first, so a blocked person never costs an AI call and a failed AI call still leaves a draft.
    const ai = site && await tryAi((c) => aiEmail(c, lead as Lead, icp, site));
    if (!ai) return json({ draft: data, unsubscribe_link: !!unsub, ai: false });
    const { data: better, error: saveError } = await db.from("drafts")
      .update(draftEmail(lead as Lead, icp, site, unsub, ai)).eq("id", data.id).select().single();
    return json({ draft: better ?? data, unsubscribe_link: !!unsub, ai: !saveError });
  }

  return json({ error: "Unknown action." }, 400);
});
