import type { APIRoute } from "astro";
import { radarEntries, statusMeta } from "../../lib/radar";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// RSS 2.0. Only entries with a dated event (activation or release), newest first.
export const GET: APIRoute = async ({ site }) => {
  const entries = (await radarEntries()).filter((e) => e.derived.date).sort((a, b) => b.derived.date!.localeCompare(a.derived.date!));
  const items = entries.map((e) => {
    const url = new URL(`/radar/${e.data.id}`, site).href;
    return `    <item>
      <title>${esc(e.data.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(e.derived.date!).toUTCString()}</pubDate>
      <category>${esc(e.data.category)}</category>
      <description>${esc(`${statusMeta(e).label}. ${e.data.summary}`)}</description>
    </item>`;
  }).join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>SolRef Radar</title>
    <link>${new URL("/radar", site).href}</link>
    <atom:link href="${new URL("/radar/feed.xml", site).href}" rel="self" type="application/rss+xml" />
    <description>Verified changes to Solana's protocol and developer tooling, and what they mean for your code.</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
