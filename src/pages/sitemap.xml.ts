import type { APIRoute } from "astro";
import { concepts } from "../lib/concepts";
import { chapters } from "../lib/chapters";

// Kept at /sitemap.xml (the URL robots.txt and search consoles already know).
const STATIC = ["/", "/docs", "/deep-dives", "/learn", "/labs", "/innovations", "/lifecycle", "/sandwich", "/resources"];

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href.replace(/\/$/, "") || site!.href;
  const entries: { loc: string; lastmod?: string }[] = [
    ...STATIC.map((path) => ({ loc: url(path) })),
    ...concepts.map((c) => ({ loc: url(`/docs/${c.id}`), lastmod: c.lastReviewed ?? undefined })),
    ...chapters.map((c) => ({ loc: url(`/deep-dives/${c.id}`), lastmod: c.lastReviewed ?? undefined })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map((e) => `  <url><loc>${e.loc}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}</url>`)
    .join("\n")}\n</urlset>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
