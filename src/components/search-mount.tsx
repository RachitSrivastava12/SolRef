import { createRoot } from "react-dom/client";
import SearchIsland from "./SearchIsland";

/** Mount the ⌘K palette on demand (see src/scripts/search-loader.ts). */
export function mount() {
  const host = document.createElement("div");
  host.id = "search-root";
  document.body.appendChild(host);
  createRoot(host).render(<SearchIsland />);
}
