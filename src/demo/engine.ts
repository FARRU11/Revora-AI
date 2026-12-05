// Revora demo engine.
// Everything here runs in the browser. There is NO real AI, NO real company data and NO email sending yet.
// Companies are fictional samples. Scoring and drafts are rule-based templates that stand in for the
// future AI step, so the full workflow can be tried honestly today.

export type ICP = {
  industry: string;
  country: string;
  minSize: number;
  maxSize: number;
  signals: string[]; // e.g. "hiring sales", "uses Shopify"
  offer: string; // what the user sells, one line
  senderName: string;
};

export type Company = {
  id: string;
  name: string;
  domain: string;
  industry: string;
  country: string;
  employees: number;
  signals: string[];
  contactName: string;
  contactRole: string;
  email: string;
  about: string;
};

export type Reason = { text: string; points: number };
export type Scored = Company & { score: number; reasons: Reason[] };

export type DraftStatus = "pending" | "approved" | "rejected";
export type Draft = {
  id: string;
  companyId: string;
  subject: string;
  body: string;
  status: DraftStatus;
  createdAt: number;
};

export const INDUSTRIES = ["E-commerce", "SaaS", "Marketing agency", "Logistics", "Healthcare clinic", "Real estate"];
export const COUNTRIES = ["United States", "United Kingdom", "UAE", "Pakistan", "Germany", "Canada"];
export const SIGNALS = [
  "Hiring sales staff",
  "Recently raised funding",
  "Uses Shopify",
  "Launched a new product",
  "No outbound team",
  "Expanding to new markets",
];

// Fictional sample companies. All domains use the reserved .example TLD so nothing points to a real business.
const FIRST = ["Northwind", "Bluecrest", "Larkspur", "Ironleaf", "Saltmarsh", "Copperfield", "Brightpath", "Fernhill", "Oakvale", "Riverstone", "Silverbay", "Tallgrass", "Westmoor", "Kestrel", "Juniper", "Harborview"];
const SUFFIX: Record<string, string[]> = {
  "E-commerce": ["Goods", "Home Store", "Outfitters", "Supply Co"],
  SaaS: ["Labs", "Cloud", "Software", "Analytics"],
  "Marketing agency": ["Media", "Creative", "Growth Studio", "Digital"],
  Logistics: ["Freight", "Logistics", "Couriers", "Haulage"],
  "Healthcare clinic": ["Clinic", "Health", "Dental", "Physio"],
  "Real estate": ["Realty", "Properties", "Homes", "Estates"],
};
const PEOPLE = [["Sara", "Head of Growth"], ["Omar", "Founder"], ["Lena", "Sales Director"], ["Daniel", "CEO"], ["Ayesha", "Marketing Manager"], ["Tom", "Operations Lead"], ["Mei", "Co-founder"], ["Bilal", "Business Development Manager"]];

// Small seeded random so the same search returns the same sample list (feels stable in a demo).
function rng(seed: number) {
  return () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}
function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export function findCompanies(icp: ICP, count = 12): Company[] {
  const r = rng(hash(icp.industry + icp.country + icp.signals.join()) || 7);
  const out: Company[] = [];
  const used = new Set<string>();
  while (out.length < count) {
    const first = FIRST[Math.floor(r() * FIRST.length)];
    // Most companies match the chosen industry/country; some don't, so scoring has something to explain.
    const industry = r() < 0.8 ? icp.industry : INDUSTRIES[Math.floor(r() * INDUSTRIES.length)];
    const suffixes = SUFFIX[industry];
    const name = `${first} ${suffixes[Math.floor(r() * suffixes.length)]}`;
    if (used.has(name)) continue;
    used.add(name);
    const country = r() < 0.75 ? icp.country : COUNTRIES[Math.floor(r() * COUNTRIES.length)];
    const employees = Math.max(2, Math.round(Math.exp(r() * Math.log(800))));
    const signals = SIGNALS.filter(() => r() < 0.35);
    const [contactName, contactRole] = PEOPLE[Math.floor(r() * PEOPLE.length)];
    const slug = name.toLowerCase().replace(/[^a-z]+/g, "");
    out.push({
      id: slug,
      name,
      domain: `${slug}.example`,
      industry,
      country,
      employees,
      signals,
      contactName,
      contactRole,
      email: `${contactName.toLowerCase()}@${slug}.example`,
      about: `${name} is a ${employees}-person ${industry.toLowerCase()} business based in ${country}.`,
    });
  }
  return out;
}

// Transparent scoring: every point has a plain-English reason the user can read.
export function scoreCompany(c: Company, icp: ICP): Scored {
  const reasons: Reason[] = [];
  if (c.industry === icp.industry) reasons.push({ text: `Works in ${c.industry}, your target industry`, points: 30 });
  else reasons.push({ text: `Industry is ${c.industry}, not your target (${icp.industry})`, points: 0 });
  if (c.country === icp.country) reasons.push({ text: `Based in ${c.country}, your target market`, points: 20 });
  else reasons.push({ text: `Based in ${c.country}, outside your target market`, points: 0 });
  if (c.employees >= icp.minSize && c.employees <= icp.maxSize)
    reasons.push({ text: `${c.employees} employees fits your ${icp.minSize}–${icp.maxSize} range`, points: 20 });
  else reasons.push({ text: `${c.employees} employees is outside your ${icp.minSize}–${icp.maxSize} range`, points: 0 });
  const matched = c.signals.filter((s) => icp.signals.includes(s));
  matched.forEach((s) => reasons.push({ text: `Signal: ${s.toLowerCase()}`, points: Math.round(30 / Math.max(1, icp.signals.length)) }));
  if (icp.signals.length && !matched.length) reasons.push({ text: "None of your buying signals were found", points: 0 });
  const score = Math.min(100, reasons.reduce((a, b) => a + b.points, 0));
  return { ...c, score, reasons };
}

export function scoreLabel(score: number) {
  if (score >= 70) return { label: "Strong fit", tone: "good" as const };
  if (score >= 45) return { label: "Possible fit", tone: "ok" as const };
  return { label: "Weak fit", tone: "low" as const };
}

// Template draft. In the real product this becomes an AI call that reads the company's website.
export function draftEmail(c: Scored, icp: ICP): Pick<Draft, "subject" | "body"> {
  const hook = c.signals.includes("Hiring sales staff")
    ? `I noticed ${c.name} is hiring for sales, which usually means pipeline is a priority right now.`
    : c.signals.includes("Recently raised funding")
      ? `Congratulations on the recent funding round at ${c.name}.`
      : c.signals.includes("Launched a new product")
        ? `I saw ${c.name} recently launched something new, which is always a good moment to find more buyers.`
        : c.signals.includes("Expanding to new markets")
          ? `It looks like ${c.name} is expanding into new markets.`
          : `I came across ${c.name} while looking at ${c.industry.toLowerCase()} teams in ${c.country}.`;
  const offer = icp.offer.trim() || "help teams like yours find and reach better-fit customers";
  return {
    subject: `Quick idea for ${c.name}`,
    body: `Hi ${c.contactName},

${hook}

We ${offer.replace(/^we\s+/i, "")}. For a ${c.employees}-person team, that could save hours each week.

Would a 15-minute call next week be useful? If not, no problem at all.

Best,
${icp.senderName || "Your name"}

---
Don't want emails like this? Reply "unsubscribe" and you won't hear from us again.`,
  };
}

// ----- Local storage (demo only: data stays in this browser) -----
const KEY = "revora-demo-v1";
export type DemoState = {
  icp: ICP | null;
  companies: Scored[];
  drafts: Draft[];
  suppressed: string[]; // emails or domains
  usage: { prospects: number; drafts: number };
};
export const emptyState: DemoState = { icp: null, companies: [], drafts: [], suppressed: [], usage: { prospects: 0, drafts: 0 } };

export function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...emptyState, ...JSON.parse(raw) } : emptyState;
  } catch {
    return emptyState;
  }
}
export function saveState(s: DemoState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable: demo still works for this visit */
  }
}

export function isSuppressed(email: string, list: string[]) {
  const e = email.toLowerCase();
  const domain = e.split("@")[1] ?? "";
  return list.some((x) => x === e || x === domain);
}
