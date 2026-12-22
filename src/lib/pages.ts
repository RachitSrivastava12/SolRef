// Single source of page metadata for <head>, the sitemap and OG cards.
import { concepts } from "./concepts";
import { chapters } from "./chapters";
import { parse as parseYaml } from "yaml";

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  /** Short section label used on OG cards. */
  eyebrow: string;
  lastmod?: string | null;
}

/** Plain-text summary for meta tags: strips inline markdown and trims to ~158 chars on a word boundary. */
export function summary(text: string, max = 158): string {
  const plain = text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[`*_]/g, "").replace(/\s+/g, " ").trim();
  return plain.length > max ? `${plain.slice(0, max - 3).replace(/\s+\S*$/, "")}…` : plain;
}

export const STATIC_PAGES: PageMeta[] = [
  { path: "/", title: "SolRef", eyebrow: "Solana engineering reference", description: "An independent, source-verified reference for Solana engineers: protocol internals, runtime, consensus, networking, fees and current upgrade status." },
  { path: "/docs", title: "Reference", eyebrow: "Reference", description: "Every SolRef concept page by topic: frontier upgrades, core infrastructure, consensus, networking, data flow, programs, MEV and economics." },
  { path: "/deep-dives", title: "Deep study tracks", eyebrow: "Guides", description: "Ordered learning tracks through Solana's execution hot path, consensus and finality, runtime, networking, state and fees." },
  { path: "/learn", title: "Learning path", eyebrow: "Guides", description: "An ordered route through Solana internals: eight tracks from core foundations to the protocol frontier." },
  { path: "/labs", title: "Labs", eyebrow: "Labs", description: "Interactive widgets for Proof of History, Sealevel scheduling, priority fees and Tower lockouts — each linked to its reference page." },
  { path: "/innovations", title: "Protocol systems", eyebrow: "Reference", description: "The mechanisms behind Solana throughput — clock, consensus, propagation, parallel execution — and the current protocol changes." },
  { path: "/lifecycle", title: "Transaction lifecycle", eyebrow: "Labs", description: "Step a Solana transaction from local signature to Alpenglow finality, with the trigger that advances each stage." },
  { path: "/sandwich", title: "Sandwich attack simulator", eyebrow: "Labs", description: "Set slippage and attacker size to see the value a sandwich extracts and how protection changes it." },
  { path: "/radar", title: "Radar", eyebrow: "Radar", description: "What changed on Solana and what it means for your code: protocol upgrades, feature gates, SIMDs and SDK releases, with status verified against chain and registries." },
  { path: "/radar/method", title: "How SolRef verifies claims", eyebrow: "Radar · Method", description: "How the verification engine checks feature gates on-chain, reads package registries and SIMDs, and why machine verification is kept separate from expert review." },
  { path: "/research", title: "Research", eyebrow: "Research", description: "Frontier Solana engineering: consensus and client architecture, execution research, networking and cryptography, labelled live, proposed or research." },
  { path: "/resources", title: "Resources", eyebrow: "Resources", description: "Official Solana references, frameworks, RPC and infrastructure providers, explorers and technical reading." },
];

export const conceptPages: PageMeta[] = concepts.map((c) => ({
  path: `/docs/${c.id}`, title: c.title, eyebrow: `Reference · ${c.tag}`, description: summary(c.desc), lastmod: c.lastReviewed,
}));

export const chapterPages: PageMeta[] = chapters.map((c) => ({
  path: `/deep-dives/${c.id}`, title: c.title, eyebrow: `Guide · ${c.domain}`, description: summary(c.outcome), lastmod: c.lastReviewed,
}));

const radarFiles = import.meta.glob<string>("../../content/radar/*.md", { eager: true, query: "?raw", import: "default" });
export const radarPages: PageMeta[] = Object.values(radarFiles).map((raw) => {
  const d = parseYaml(raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)![1]);
  return { path: `/radar/${d.id}`, title: d.title, eyebrow: "Radar", description: summary(d.summary), lastmod: String(d.updated).slice(0, 10) };
}).sort((a, b) => a.path.localeCompare(b.path));

/** Every indexable page, in sitemap order. Extended as new sections (Radar, Research) land. */
export function allPages(): PageMeta[] {
  return [...STATIC_PAGES, ...conceptPages, ...chapterPages, ...radarPages];
}

export function pageMeta(path: string): PageMeta {
  const meta = allPages().find((p) => p.path === path);
  if (!meta) throw new Error(`No page metadata registered for ${path}`);
  return meta;
}

/** OG image path for a page path ("/" → /og/index.png, "/docs/pda" → /og/docs/pda.png). */
export function ogImagePath(path: string): string {
  return `/og/${path === "/" ? "index" : path.slice(1)}.png`;
}
