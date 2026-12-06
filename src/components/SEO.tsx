import { useEffect } from "react";
import { jsonLd, pageUrl, pages } from "@/data/seo";

type SEOProps = { path?: string; title?: string; description?: string; noindex?: boolean };

const setAttr = (selector: string, create: () => HTMLElement, attr: string, value: string) => {
  let el = document.head.querySelector(selector) as HTMLElement | null;
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
};
const meta = (key: "name" | "property", name: string, content: string) =>
  setAttr(`meta[${key}="${name}"]`, () => {
    const el = document.createElement("meta");
    el.setAttribute(key, name);
    return el;
  }, "content", content);

// Pass `path` for a known page (title, description, canonical and structured data come from src/data/seo.ts).
export const SEO = ({ path, title, description, noindex }: SEOProps) => {
  const page = path ? pages[path] : undefined;
  const t = title ?? page?.title ?? "Revora";
  const d = description ?? page?.description;

  useEffect(() => {
    document.title = t;
    if (d) {
      meta("name", "description", d);
      meta("property", "og:description", d);
      meta("name", "twitter:description", d);
    }
    meta("property", "og:title", t);
    meta("name", "twitter:title", t);
    meta("name", "robots", noindex ? "noindex" : "index, follow, max-image-preview:large");
    if (path) {
      const url = pageUrl(path);
      setAttr('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }), "href", url);
      meta("property", "og:url", url);
    }

    let ld = document.getElementById("structured-data-json-ld");
    if (!ld) {
      ld = document.createElement("script");
      ld.setAttribute("type", "application/ld+json");
      ld.id = "structured-data-json-ld";
      document.head.appendChild(ld);
    }
    ld.textContent = path && jsonLd(path) ? JSON.stringify(jsonLd(path)) : "";
  }, [t, d, path, noindex]);

  return null;
};
