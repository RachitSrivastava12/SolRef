// Global ⌘K search, mounted on demand by src/scripts/search-loader.ts. The index is fetched
// lazily the first time the palette opens, so pages ship no content for search.
import { useCallback, useEffect, useRef, useState } from "react";
import CommandSearch from "./CommandSearch";
import { rankEntries, type SiteSearchResult } from "../lib/search/score";

let indexPromise: Promise<SiteSearchResult[]> | null = null;
function loadIndex() {
  indexPromise ??= fetch("/search-index.json")
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .catch((error) => { indexPromise = null; throw error; });
  return indexPromise;
}

export default function SearchIsland() {
  const [open, setOpen] = useState(() => {
    const pending = typeof window !== "undefined" && window.__solrefSearchPending === true;
    if (pending) window.__solrefSearchPending = false;
    return pending;
  });
  const [index, setIndex] = useState<SiteSearchResult[] | null>(null);
  const [failed, setFailed] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);

  const show = useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setOpen(true);
    loadIndex().then(setIndex, () => setFailed(true));
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    returnFocus.current?.focus?.();
  }, []);

  // Opened on mount (first request): start loading the index.
  useEffect(() => {
    if (open) loadIndex().then(setIndex, () => setFailed(true));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) close(); else show();
      } else if (e.key === "/" && !open && !(e.target as HTMLElement)?.closest?.("input,textarea,[contenteditable]")) {
        e.preventDefault(); show();
      } else if (e.key === "Escape" && open) close();
    };
    const onClick = (e: MouseEvent) => {
      const trigger = (e.target as HTMLElement | null)?.closest?.("[data-open-search]");
      if (trigger) { e.preventDefault(); show(); }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    // Warm the index on hover/focus of a trigger for an instant first open.
    const warm = (e: Event) => { if ((e.target as HTMLElement | null)?.closest?.("[data-open-search]")) loadIndex().catch(() => {}); };
    document.addEventListener("pointerover", warm, { passive: true });
    document.addEventListener("focusin", warm);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerover", warm);
      document.removeEventListener("focusin", warm);
    };
  }, [open, show, close]);

  const search = useCallback((q: string, limit: number) => (index ? rankEntries(index, q, limit) : []), [index]);

  if (!open) return null;
  return <CommandSearch onClose={close} search={search} loading={!index && !failed} />;
}
