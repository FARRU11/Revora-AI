import { faqs, plans } from "./plans";
export { faqs, plans };

// Single source for page titles, descriptions and structured data.
// Used by the pages (client side) and by scripts/prerender.mjs (static HTML for crawlers and AI bots).
export const SITE = "https://farru11.github.io/Revora-AI"; // shortcut: change when a custom domain is connected

// GitHub Pages serves /pricing as /pricing/ (via redirect), so that is the canonical form.
export const pageUrl = (path: string) => (path === "/" ? `${SITE}/` : `${SITE}${path}/`);

export type PageSeo = { title: string; description: string; h1: string; lead: string };

export const pages: Record<string, PageSeo> = {
  "/": {
    title: "Revora | AI prospecting and personalised outreach for B2B teams",
    description:
      "Revora finds companies that fit your ideal customer, researches them, scores them and drafts personalised emails. You approve every message. Plans from $15 a month.",
    h1: "Find better prospects. Write outreach that sounds human.",
    lead: "Revora is an AI prospecting and outreach tool for B2B teams. You describe your ideal customer, Revora finds matching companies, researches each one, scores the fit with plain-English reasons and drafts personalised emails. You review and approve every message before anything is sent. Revora is in early access and is not generally available yet.",
  },
  "/pricing": {
    title: "Pricing | Revora",
    description: "Revora plans start at $15 a month. Starter $15, Growth $30, Scale $100. 14-day free trial when early access opens.",
    h1: "Pricing that makes sense",
    lead: "Revora has three plans, paid monthly or yearly: Starter at $15 a month, Growth at $30 and Scale at $100. Limits are launch targets and may change before public launch. Every plan keeps a human approval step before any email is sent.",
  },
  "/early-access": {
    title: "Join early access | Revora",
    description: "Join the Revora early-access list and get a 14-day free trial when your spot opens.",
    h1: "Get early access to Revora",
    lead: "Revora is being built right now. Join the list and we will email you when your spot opens. Your 14-day free trial starts then.",
  },
  "/roadmap": {
    title: "Revora roadmap: what's built and what's next",
    description: "An honest status of Revora: what works today, what is demo-only, and what is needed to finish the product.",
    h1: "What's built, and what's next",
    lead: "Revora is early. This page lists what is live, what only works in the demo with sample data, and what is still to build: accounts, real AI research, real company data, email sending, legal review and billing.",
  },
  "/demo": {
    title: "Revora demo: try the workflow",
    description:
      "Try Revora's prospecting workflow with sample data: ideal customer profile, lead scoring with reasons, drafts with human approval and a suppression list.",
    h1: "Revora workspace demo",
    lead: "A working demo of the Revora workflow using fictional sample companies: describe your ideal customer, find and score prospects with plain-English reasons, edit and approve email drafts, and manage a do-not-contact list. Nothing is sent.",
  },
};

const faqLd = {
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

// Only describes what is true today: no ratings, reviews or customer counts.
export function jsonLd(path: string): object | undefined {
  if (path !== "/") return undefined;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE}/#org`, name: "Revora", url: `${SITE}/`, sameAs: ["https://github.com/FARRU11/Revora-AI"] },
      { "@type": "WebSite", "@id": `${SITE}/#site`, url: `${SITE}/`, name: "Revora", publisher: { "@id": `${SITE}/#org` } },
      {
        "@type": "SoftwareApplication",
        name: "Revora",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description: pages["/"].description,
        publisher: { "@id": `${SITE}/#org` },
        offers: plans.map((p) => ({
          "@type": "Offer",
          name: p.name,
          price: p.price,
          priceCurrency: "USD",
          availability: "https://schema.org/PreOrder",
        })),
      },
      faqLd,
    ],
  };
}
