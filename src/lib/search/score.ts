// Pure, client-safe search scoring. No content imports: the search island
// loads a prebuilt index (see src/pages/search-index.json.ts) and ranks it here.

export const STOP = new Set([
  "how", "do", "does", "did", "what", "whats", "which", "is", "the", "a", "an", "of", "to", "in", "on", "for", "and", "or",
  "work", "works", "working", "why", "when", "are", "my", "i", "can", "with", "vs", "explain", "about", "tell", "me", "between",
  "difference", "mean", "means", "should", "use", "solana",
]);

export type SiteSearchResult = {
  id: string;
  title: string;
  category: string;
  description: string;
  route: string;
  icon: string;
  level?: string;
  score?: number;
  titleTokens: string[];
  keywordTokens: string[];
  bodyTokens: string[];
};

export function normalize(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function tokens(value: string): string[] {
  return normalize(value).split(/\s+/).filter((word) => word.length >= 2);
}

function editDistanceWithin(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost);
      rowMin = Math.min(rowMin, current[j]);
    }
    if (rowMin > max) return false;
    previous = current;
  }
  return previous[b.length] <= max;
}

function wordQuality(queryWord: string, fieldTokens: string[]): number {
  let best = 0;
  for (const candidate of fieldTokens) {
    if (candidate === queryWord) return 1;
    if (queryWord.length >= 3 && candidate.startsWith(queryWord)) best = Math.max(best, 0.76);
    if (queryWord.length >= 4 && candidate.startsWith(queryWord.slice(0, -1)) && queryWord.length <= candidate.length + 1) {
      best = Math.max(best, 0.58);
    }
    const maxDistance = queryWord.length >= 8 ? 2 : 1;
    if (queryWord.length >= 4 && editDistanceWithin(queryWord, candidate, maxDistance)) best = Math.max(best, 0.52);
  }
  return best;
}

export function scoreQuery(query: string, entry: Pick<SiteSearchResult, "title" | "titleTokens" | "keywordTokens" | "bodyTokens">): number {
  const normalizedQuery = normalize(query);
  const queryTokens = tokens(query).filter((word) => !STOP.has(word));
  if (!queryTokens.length) return 0;

  let score = 0;
  let matched = 0;
  for (const queryWord of queryTokens) {
    const title = wordQuality(queryWord, entry.titleTokens) * 10;
    const keyword = wordQuality(queryWord, entry.keywordTokens) * 5;
    const body = wordQuality(queryWord, entry.bodyTokens) * 3;
    const best = Math.max(title, keyword, body);
    if (best > 0) {
      score += best;
      matched += 1;
    }
  }

  if (!matched) return 0;
  const normalizedTitle = normalize(entry.title);
  if (normalizedQuery.length >= 3 && normalizedTitle.includes(normalizedQuery)) score += 8;
  return score + (matched / queryTokens.length) * 4;
}

/** Rank entries for a query. Empty queries return the first `limit` entries. */
export function rankEntries<T extends SiteSearchResult>(entries: T[], query: string, limit = 8): (T & { score?: number })[] {
  const queryTokens = tokens(query).filter((word) => !STOP.has(word));
  if (!queryTokens.length) return entries.slice(0, limit);
  return entries
    .map((entry) => ({ entry, score: scoreQuery(query, entry) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit)
    .map(({ entry, score }) => ({ ...entry, score }));
}
