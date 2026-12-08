import { createClient } from "jsr:@supabase/supabase-js@2";
import { sign } from "../api/lib.ts";

// Public page opened from the link in an email. The signature proves the link came from Revora for this lead.
const page = (msg: string, status = 200) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Unsubscribe</title><body style="font-family:system-ui,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1rem"><p>${msg}</p></body>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );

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
