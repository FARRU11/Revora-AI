import { createClient } from "jsr:@supabase/supabase-js@2";

// Same signing as supabase/functions/api/lib.ts (kept here so this function deploys on its own).
async function sign(secret: string, id: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(id)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}

// Opened from the link in an email. The signature proves the link came from Revora for this lead.
// Plain text on purpose: Supabase serves HTML from functions as plain text on its default domain.
const page = (msg: string, status = 200) =>
  new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams;
  const id = q.get("l") ?? "";
  const sig = q.get("s") ?? "";
  const secret = Deno.env.get("UNSUB_SECRET");
  if (!secret) return page("Unsubscribe is not configured yet. Please reply to the email instead.", 500);
  if (!/^[0-9a-f-]{36}$/i.test(id) || (await sign(secret, id)) !== sig) return page("This unsubscribe link is not valid.", 400);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: lead } = await admin.from("leads").select("user_id, contact_email, domain").eq("id", id).maybeSingle();
  if (!lead) return page("You are already unsubscribed.");
  const value = (lead.contact_email || lead.domain).toLowerCase();
  const { error } = await admin.from("suppression").upsert({ user_id: lead.user_id, value }, { onConflict: "user_id,value", ignoreDuplicates: true });
  if (error) return page("Something went wrong. Please reply to the email and we will remove you.", 500);
  return page("You have been unsubscribed and will not be contacted again.");
});
