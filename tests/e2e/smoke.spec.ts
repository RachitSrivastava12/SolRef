import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PAGES = ["/", "/docs/proof-of-history", "/docs/pda", "/deep-dives/consensus-finality", "/labs"];

test.describe("static HTML without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const path of PAGES) {
    test(`${path} renders content, metadata and canonical`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeAttached();
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toBe(`https://www.solref.fun${path === "/" ? "" : path}`);
      await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
      const words = (await page.locator("main").innerText()).split(/\s+/).length;
      expect(words).toBeGreaterThan(150);
    });
  }

  test("unknown URL returns a real 404", async ({ page }) => {
    const res = await page.goto("/docs/does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  });
});

test("no console errors on key pages", async ({ page }) => {
  const errors: string[] = [];
  // Vercel Analytics' script only exists on Vercel's edge (/_vercel/*).
  page.on("console", (m) => { if (m.type() === "error" && !m.location().url.includes("/_vercel/") && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on("response", (r) => { if (r.status() >= 400 && !new URL(r.url()).pathname.startsWith("/_vercel/")) errors.push(`${r.status()} ${r.url()}`); });
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of PAGES) await page.goto(path, { waitUntil: "networkidle" });
  expect(errors).toEqual([]);
});

test("⌘K search opens, finds a concept and navigates", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard shortcut is a desktop affordance; mobile covered below");
  await page.goto("/docs/pda");
  await page.keyboard.press("ControlOrMeta+k");
  const input = page.getByRole("combobox", { name: /search/i });
  await expect(input).toBeFocused();
  await input.fill("frontrunning");
  await expect(page.getByRole("option").first()).toContainText(/MEV|Sandwich/i);
  await input.press("Enter");
  await page.waitForURL(/\/(docs\/(mev|sandwich)|sandwich)/);
});

test("search button opens the palette; Escape closes it and restores focus", async ({ page, isMobile }) => {
  await page.goto("/docs/pda");
  if (isMobile) {
    await page.getByRole("button", { name: "Menu" }).click();
    await page.locator("[data-mobile-menu]").getByRole("button", { name: /search/i }).click();
  } else {
    await page.getByRole("button", { name: /search/i }).first().click();
  }
  const input = page.getByRole("combobox", { name: /search/i });
  await expect(input).toBeVisible();
  await input.fill("lookup table");
  await expect(page.getByRole("option").first()).toContainText(/Lookup/i);
  await page.keyboard.press("Escape");
  await expect(input).toBeHidden();
});

test("mobile menu toggles and exposes navigation", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Menu" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("[data-mobile-menu]").getByRole("link", { name: "Docs" })).toBeVisible();
  await page.locator("[data-mobile-menu]").getByRole("link", { name: "Docs" }).click();
  await page.waitForURL("**/docs");
});

test("PoH lab hydrates and responds to interaction", async ({ page }) => {
  await page.goto("/labs#poh");
  const lab = page.locator("#poh");
  await expect(lab.locator("astro-island")).not.toHaveAttribute("ssr", /.*/);
  await lab.getByRole("button", { name: "Step" }).click();
  await lab.getByRole("button", { name: "Step" }).click();
  await expect(lab).toContainText("#5");
});

test("fee lab on the concept page is interactive", async ({ page }) => {
  await page.goto("/docs/priority-fees");
  await page.locator("#lab").scrollIntoViewIfNeeded();
  // client:visible islands drop the `ssr` attribute once hydrated.
  await expect(page.locator("#lab astro-island")).not.toHaveAttribute("ssr", /.*/);
  const slider = page.locator("#lab input[type=range]").first();
  await expect(slider).toBeVisible();
  const before = await page.locator("#lab").innerText();
  await slider.focus();
  for (let i = 0; i < 10; i++) await page.keyboard.press("ArrowRight");
  await expect.poll(async () => page.locator("#lab").innerText()).not.toBe(before);
});

test("copy button copies the code example", async ({ page, context, browserName, isMobile }) => {
  test.skip(isMobile || browserName !== "chromium", "clipboard permission is desktop Chromium only");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/pda");
  await page.getByRole("button", { name: "Copy code" }).click();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip.length).toBeGreaterThan(50);
  expect(clip).toBe(await page.locator("#concept-code").innerText());
});

test("skip link moves focus to main content", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard");
  await page.goto("/docs/pda");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("TOC scroll-spy highlights the visible section", async ({ page, isMobile }) => {
  test.skip(isMobile, "TOC is hidden on mobile");
  await page.goto("/docs/proof-of-history");
  await page.evaluate(() => document.getElementById("mistakes")!.scrollIntoView({ block: "start" }));
  await expect(page.locator('[data-toc] a[href="#mistakes"]')).toHaveClass(/\bon\b/);
});

// Pre-existing violations measured identically on the original Vite site
// (docs/solref-2.0/progress.md, "Accessibility baseline"). The design-system
// work must remove them; until then any NEW rule, or more nodes than the
// baseline, fails the build.
import baseline from "./a11y-baseline.json" with { type: "json" };

for (const path of PAGES) {
  test(`axe: no new serious/critical violations on ${path}`, async ({ page }, info) => {
    await page.goto(path, { waitUntil: "networkidle" });
    const results = await new AxeBuilder({ page }).analyze();
    const allowed = (baseline as Record<string, Record<string, Record<string, number>>>)[info.project.name]?.[path] ?? {};
    const regressions = results.violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .filter((v) => v.nodes.length > (allowed[v.id] ?? 0))
      .map((v) => `${v.id}: ${v.nodes.length} node(s) (baseline ${allowed[v.id] ?? 0}) — ${v.help}`);
    expect(regressions).toEqual([]);
  });
}
