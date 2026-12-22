import type { APIRoute } from "astro";
import { buildSearchIndex } from "../lib/searchIndex";

// Built once at build time; fetched lazily by the ⌘K search island.
export const GET: APIRoute = () =>
  new Response(JSON.stringify(buildSearchIndex()), { headers: { "Content-Type": "application/json" } });
