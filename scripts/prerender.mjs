// Runs after `vite build`. The site is a single-page app, so crawlers and AI bots that do not run JavaScript
// would see an empty page, and GitHub Pages would answer deep links like /pricing with HTTP 404.
// This writes a real HTML file per page (title, description, canonical, structured data, readable text),
// plus sitemap.xml, llms.txt and a noindex 404.html. React replaces the static text when it loads.
import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const bundled = await build({ entryPoints: ["src/data/seo.ts"], bundle: true, format: "esm", write: false });
const { pages, jsonLd, plans, faqs, pageUrl } = await import("data:text/javascript;base64," + Buffer.from(bundled.outputFiles[0].text).toString("base64"));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const template = readFileSync("dist/index.html", "utf8");
const url = pageUrl;

const setMeta = (html, attr, name, value) => {
  const re = new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`index.html is missing <meta ${attr}="${name}">`);
  return html.replace(re, `$1${esc(value)}$2`);
};

const planHtml = () =>
  plans
    .map((p) => `<h3>${esc(p.name)}: $${p.price} a month</h3><p>${esc(p.tagline)}${p.extendsPlan ? ` Everything in ${esc(p.extendsPlan)}, plus:` : ""}</p><ul>${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>`)
    .join("");
const faqHtml = () => faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("");

function bodyFor(path) {
  const p = pages[path];
  const nav = Object.keys(pages).map((k) => `<a href="${url(k)}">${esc(pages[k].h1)}</a>`).join(" · ");
  const extra =
    path === "/" ? `<h2>Plans</h2>${planHtml()}<h2>Frequently asked questions</h2>${faqHtml()}` : path === "/pricing" ? planHtml() : "";
  return `<main style="max-width:46rem;margin:0 auto;padding:3rem 1.5rem;font-family:system-ui,sans-serif;line-height:1.6"><h1>${esc(p.h1)}</h1><p>${esc(p.lead)}</p>${extra}<nav>${nav}</nav></main>`;
}

function render(path) {
  const p = pages[path];
  let html = template.replace(/<title>.*?<\/title>/, `<title>${esc(p.title)}</title>`);
  for (const [attr, name, v] of [
    ["name", "description", p.description],
    ["property", "og:title", p.title],
    ["property", "og:description", p.description],
    ["property", "og:url", url(path)],
    ["name", "twitter:title", p.title],
    ["name", "twitter:description", p.description],
  ])
    html = setMeta(html, attr, name, v);
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url(path)}$2`);
  const ld = jsonLd(path);
  if (ld) html = html.replace("</head>", `<script type="application/ld+json" id="structured-data-json-ld">${JSON.stringify(ld)}</script></head>`);
  return html.replace('<div id="root"></div>', `<div id="root">${bodyFor(path)}</div>`);
}

const write = (file, text) => {
  mkdirSync(file.split("/").slice(0, -1).join("/"), { recursive: true });
  writeFileSync(file, text);
};

for (const path of Object.keys(pages)) write(path === "/" ? "dist/index.html" : `dist/${path.slice(1)}/index.html`, render(path));

// Unknown URLs: the app shows its "not found" page. Keep it out of search results.
write("dist/404.html", template.replace(/(<meta name="robots" content=")[^"]*(")/, "$1noindex$2"));

write(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(pages)
    .map((k) => `  <url><loc>${url(k)}</loc></url>`)
    .join("\n")}\n</urlset>\n`,
);

// llms.txt: a plain-text summary for AI assistants. Built from the same data as the site, so it cannot drift.
write(
  "dist/llms.txt",
  `# Revora

> ${pages["/"].lead}

## Status
- Early access. The product is not generally available yet and Revora has no customers to cite.
- The live demo at ${url("/demo")} uses fictional sample companies and rule-based scoring in place of AI. Nothing is sent.
- What is built and what is still to build: ${url("/roadmap")}

## Plans (launch targets, may change before public launch)
${plans.map((p) => `- ${p.name}: $${p.price}/month. ${p.tagline} ${p.extendsPlan ? `Everything in ${p.extendsPlan}, plus: ` : ""}${p.features.join("; ")}.`).join("\n")}
- 14-day free trial when early access opens.

## Pages
${Object.keys(pages).map((k) => `- [${pages[k].h1}](${url(k)}): ${pages[k].description}`).join("\n")}

## Questions and answers
${faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n")}
`,
);
console.log(`prerendered ${Object.keys(pages).length} pages, 404.html, sitemap.xml, llms.txt`);
