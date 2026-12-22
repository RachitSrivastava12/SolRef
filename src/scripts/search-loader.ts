// Loads the ⌘K search palette (React) only when a reader first asks for it,
// so reference pages ship almost no JavaScript by default.
let booted: Promise<void> | null = null;
let mounted = false;

declare global { interface Window { __solrefSearchPending?: boolean } }

function boot(openNow: boolean) {
  // The palette reads this flag when it mounts, so an open request made while
  // the module is still downloading is never lost.
  if (openNow) window.__solrefSearchPending = true;
  booted ??= import("../components/search-mount").then((m) => { m.mount(); mounted = true; });
}

window.addEventListener("keydown", (e) => {
  if (mounted) return; // the palette handles its own shortcuts once mounted
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); boot(true); }
  else if (e.key === "/" && !(e.target as HTMLElement)?.closest?.("input,textarea,[contenteditable]")) { e.preventDefault(); boot(true); }
});
document.addEventListener("click", (e) => {
  if (mounted) return;
  if ((e.target as HTMLElement | null)?.closest?.("[data-open-search]")) { e.preventDefault(); boot(true); }
});
const warm = (e: Event) => { if ((e.target as HTMLElement | null)?.closest?.("[data-open-search]")) boot(false); };
document.addEventListener("pointerover", warm, { passive: true });
document.addEventListener("focusin", warm);
