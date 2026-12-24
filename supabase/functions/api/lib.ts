// Pure logic for the Revora API: no Deno or network calls here, so it can be tested with Node.

export type Icp = { industry: string; keywords: string[]; offer: string; sender_name: string; sender_address: string };
export type Lead = { id: string; company: string; domain: string; contact_name: string; contact_role: string; contact_email: string };
export type Research = { url: string; title: string; description: string; text: string; signals: string[]; fetched_at: string };
export type Reason = { text: string; points: number; evidence?: string };

export function cleanDomain(input: string): string | null {
  const s = input.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#:]/)[0];
  return /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(s) && s.length <= 253 ? s : null;
}

export function isPrivateIp(ip: string): boolean {
  const v = ip.toLowerCase();
  const m4 = v.match(/^(?:::ffff:)?(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (m4) {
    const [a, b] = [Number(m4[1]), Number(m4[2])];
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  return v === "::" || v === "::1" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe8") ||
    v.startsWith("fe9") || v.startsWith("fea") || v.startsWith("feb");
}

const SIGNALS: [string, RegExp][] = [
  ["Hiring", /we(?:'|’)re hiring|now hiring|open (?:roles|positions)|join our team/i],
  ["Recently funded", /\b(?:raised \$|series [a-c]\b|seed round|funding round)/i],
  ["New launch", /\b(?:introducing|just launched|now available|new launch)\b/i],
  ["Shopify store", /shopify/i],
];

const decode = (s: string) => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export function extractSite(html: string, url: string): Research {
  const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/\s+/g, " ").trim();
  const tag = html.match(/<meta[^>]+name=["']description["'][^>]*>/i)?.[0] ?? "";
  const description = decode(tag.match(/content=["']([^"']*)["']/i)?.[1] ?? "").replace(/\s+/g, " ").trim();
  const text = decode(
    html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, " ").replace(/<[^>]+>/g, " "),
  ).replace(/\s+/g, " ").trim().slice(0, 8000);
  const haystack = `${title} ${description} ${text}`;
  return {
    url,
    title: title.slice(0, 200),
    description: description.slice(0, 300),
    text,
    signals: SIGNALS.filter(([, re]) => re.test(haystack)).map(([name]) => name),
    fetched_at: new Date().toISOString(),
  };
}

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);

// Every point has a plain-English reason, and website matches point to the page they came from.
export function scoreLead(lead: Lead, icp: Icp, r: Research | null, fetchError?: string): { score: number; reasons: Reason[] } {
  const reasons: Reason[] = [];
  const add = (text: string, points: number, evidence?: string) => reasons.push({ text, points, evidence });
  const hay = r ? `${r.title} ${r.description} ${r.text}`.toLowerCase() : "";

  if (r) add(`Read the public website ${lead.domain}`, 10, r.url);
  else add(`Could not read ${lead.domain}${fetchError ? ` (${fetchError})` : ""}`, 0);

  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(lead.contact_email)) add("Has a contact email (not verified)", 10);
  else add("No contact email on file", 0);

  const ind = words(icp.industry);
  if (!ind.length) add("No target industry set", 0);
  else if (r && ind.some((w) => hay.includes(w))) add(`Website mentions your target industry “${icp.industry}”`, 20, r.url);
  else add(`Website does not mention “${icp.industry}”`, 0);

  const kws = icp.keywords.map((k) => k.trim().toLowerCase()).filter(Boolean);
  if (kws.length) {
    const each = Math.round(40 / kws.length);
    const missing: string[] = [];
    for (const k of kws) {
      if (r && hay.includes(k)) add(`Website mentions “${k}”`, each, r.url);
      else missing.push(k);
    }
    if (missing.length) add(`Website does not mention: ${missing.join(", ")}`, 0);
  }

  let sig = 0;
  for (const s of r?.signals ?? []) {
    if ((s === "Hiring" || s === "Recently funded") && sig < 20) {
      add(`Signal on the website: ${s.toLowerCase()}`, 10, r!.url);
      sig += 10;
    }
  }
  const score = Math.min(100, reasons.reduce((a, x) => a + x.points, 0));
  return { score, reasons };
}

export function draftEmail(lead: Lead, icp: Icp, r: Research | null, unsubUrl?: string, ai?: { subject: string; message: string }) {
  const first = lead.contact_name.split(" ")[0] || "there";
  const hook = r?.signals.includes("Hiring")
    ? `I saw on ${lead.domain} that ${lead.company} is hiring, which often means growth is a priority.`
    : r?.signals.includes("Recently funded")
      ? `I saw ${lead.company} mentions recent funding on ${lead.domain}. Congratulations.`
      : r?.description
        ? `I was reading about ${lead.company} on ${lead.domain} (“${r.description.slice(0, 120).trim()}”).`
        : `I came across ${lead.company} while looking at companies like yours.`;
  const offer = icp.offer.trim().replace(/^we\s+/i, "") || "help teams like yours find and reach better-fit customers";
  const footer = [
    icp.sender_address.trim() && icp.sender_address.trim(),
    unsubUrl ? `Don't want emails like this? Unsubscribe: ${unsubUrl}` : 'Don\'t want emails like this? Reply "unsubscribe" and you won\'t hear from us again.',
  ].filter(Boolean).join("\n");
  return {
    subject: ai?.subject ?? `Quick idea for ${lead.company}`,
    body: `Hi ${first},\n\n${ai?.message ?? `${hook}\n\nWe ${offer}.\n\nWould a 15-minute call next week be useful? If not, no problem at all.`}\n\nBest,\n${icp.sender_name}\n\n---\n${footer}`,
  };
}

// Signed token for the public unsubscribe link: only the server can produce a valid one for a lead id.
export async function sign(secret: string, id: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(id)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}
