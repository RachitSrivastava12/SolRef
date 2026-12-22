import type { Page } from "@playwright/test";

/**
 * Collects every browser-side failure on a page: console errors, uncaught
 * exceptions, failed requests (DNS/TLS/abort) and HTTP >= 400 responses.
 *
 * The only exemption is Vercel Web Analytics' script (/_vercel/insights/*),
 * and only when testing a local static server, where that path cannot exist.
 * Against a Vercel deployment (E2E_BASE_URL set) nothing is exempt, so a
 * missing analytics script there fails the test.
 */
export const IS_REMOTE = Boolean(process.env.E2E_BASE_URL);
const LOCAL_ONLY_EXEMPT = /^\/_vercel\/insights\//;

function exempt(url: string) {
  if (IS_REMOTE) return false;
  try { return LOCAL_ONLY_EXEMPT.test(new URL(url).pathname); } catch { return false; }
}

export function monitorPage(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    // Chrome reports failed loads as console errors too. The request listeners
    // below record those with their URL, so only the exempt URL is skipped here.
    if (exempt(m.location().url)) return;
    errors.push(`console: ${m.text()} (${m.location().url || page.url()})`);
  });
  page.on("pageerror", (e) => errors.push(`exception: ${e.message} (${page.url()})`));
  page.on("requestfailed", (r) => {
    if (!exempt(r.url())) errors.push(`request failed: ${r.url()} ${r.failure()?.errorText ?? ""}`);
  });
  page.on("response", (r) => {
    if (r.status() >= 400 && !exempt(r.url())) errors.push(`HTTP ${r.status()}: ${r.url()}`);
  });
  return errors;
}
