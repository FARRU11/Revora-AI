export type Plan = {
  id: "starter" | "growth" | "scale";
  name: string;
  price: number;
  tagline: string;
  popular?: boolean;
  prospects: number; // monthly AI-researched prospect limit
  features: string[];
  extendsPlan?: string;
};

// Limits are launch targets. They can change before public launch.
export const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    price: 15,
    prospects: 50,
    tagline: "For freelancers and solo founders trying outbound for the first time.",
    features: [
      "1 user",
      "50 AI-researched prospects / month",
      "100 personalised email drafts / month",
      "1 connected email account",
      "Lead scores with plain-English reasons",
      "Simple CRM pipeline and notes",
      "Unsubscribe and suppression list",
      "Email support",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    price: 30,
    prospects: 250,
    popular: true,
    tagline: "For small agencies that run outreach every week.",
    extendsPlan: "Starter",
    features: [
      "3 users",
      "250 AI-researched prospects / month",
      "600 personalised email drafts / month",
      "2 connected email accounts",
      "Automated follow-up sequences",
      "Reply tracking and campaign analytics",
      "Follow-up reminders",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    price: 100,
    prospects: 1500,
    tagline: "For growing teams that need more volume, control and support.",
    extendsPlan: "Growth",
    features: [
      "10 users with team roles",
      "1,500 AI-researched prospects / month",
      "4,000 personalised email drafts / month",
      "5 connected email accounts",
      "AI sales assistant for research and next steps",
      "CSV export of your data",
      "Priority support",
    ],
  },
];

export const faqs = [
  {
    q: "What is Revora?",
    a: "Revora is an AI sales assistant for B2B teams. You describe your ideal customer, Revora finds matching companies, researches each one, scores how well it fits, and drafts personalised emails. You review everything before anything is sent.",
  },
  {
    q: "Is Revora available today?",
    a: "Not yet. Revora is being built and early access is opening in stages. Join the early-access list and we will email you when your spot is ready. The free trial starts then.",
  },
  {
    q: "Will Revora send emails without my approval?",
    a: "No. Every message needs your approval before it goes out. Revora sends from your own connected email account, and unsubscribe requests are respected automatically.",
  },
  {
    q: "Where does the prospect data come from?",
    a: "From authorised business data providers and permitted public business information. Each lead shows its source and a confidence level. Revora does not scrape LinkedIn or guess email addresses and present them as verified.",
  },
  {
    q: "Do you guarantee leads, meetings or sales?",
    a: "No, and nobody honestly can. Revora saves you research and writing time and helps you reach better-fitting companies. Your results depend on your offer, your message and your market.",
  },
  {
    q: "Can I change or cancel my plan?",
    a: "Yes. Plans are monthly. You will be able to upgrade, downgrade or cancel at any time from your billing settings.",
  },
  {
    q: "Why is Starter only $15 a month?",
    a: "Starter has smaller monthly limits so we can keep the price low for individuals. If you outgrow it, Growth and Scale raise the limits and add team features.",
  },
];
