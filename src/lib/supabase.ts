import { createClient } from "@supabase/supabase-js";

// Set these two in your GitHub repo variables (see README). Both are safe to expose: the database
// protects every user's data with row-level security, not with a secret key.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase = url && key ? createClient(url, key) : null;

// Calls the "api" server function and turns its error body into a readable message.
export async function callApi(action: "research" | "draft", lead_id: string) {
  const { data, error } = await supabase!.functions.invoke("api", { body: { action, lead_id } });
  if (error) {
    let msg = error.message;
    try {
      msg = (await (error as { context: Response }).context.json()).error ?? msg;
    } catch { /* keep the generic message */ }
    throw new Error(msg);
  }
  return data;
}
