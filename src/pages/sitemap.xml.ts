import type { APIRoute } from "astro";
import { allPages } from "../lib/pages";

// Kept at /sitemap.xml (the URL robots.txt and search consoles already know).
export const GET: APIRoute = ({ site }) => {
  const loc = (path: string) => (path === "/" ? site!.href : new URL(path, site).href);
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allPages()
    .map((p) => `  <url><loc>${loc(p.path)}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ""}</url>`)
    .join("\n")}\n</urlset>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
