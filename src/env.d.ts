/// <reference types="astro/client" />

interface Window {
  /** Set by the search loader when a reader asks to open ⌘K before the palette module has loaded. */
  __solrefSearchPending?: boolean;
}
