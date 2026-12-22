import { test, expect } from "@playwright/test";

const ROUTES = ["/docs", "/deep-dives", "/learn", "/innovations", "/lifecycle", "/sandwich", "/resources"];

test.describe("ported routes render without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const path of ROUTES) {
    test(path, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      expect(await page.title()).toMatch(/· SolRef$/);
      expect((await page.locator("main").innerText()).split(/\s+/).length).toBeGreaterThan(60);
    });
  }
  test("/docs shows every category group without JS", async ({ page }) => {
    await page.goto("/docs");
    expect(await page.locator("[data-cat-group]:visible").count()).toBeGreaterThan(5);
  });
});

test("no console errors across ported routes", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(`${page.url()}: ${m.text()}`); });
  page.on("response", (r) => { if (r.status() >= 400 && !new URL(r.url()).pathname.startsWith("/_vercel/")) errors.push(`${r.status()} ${r.url()}`); });
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  for (const path of ROUTES) await page.goto(path, { waitUntil: "networkidle" });
  expect(errors).toEqual([]);
});

test("/docs category filter works and keeps ?cat= in the URL", async ({ page }) => {
  await page.goto("/docs");
  await page.locator('[data-cat-filter="MEV"]').click();
  await expect(page).toHaveURL(/\?cat=MEV$/);
  await expect(page.locator('[data-cat-group="MEV"]')).toBeVisible();
  await expect(page.locator('[data-cat-group="Consensus"]')).toBeHidden();
  await expect(page.locator('[data-cat-filter="MEV"]')).toHaveAttribute("aria-pressed", "true");
  await page.goto("/docs?cat=Consensus");
  await expect(page.locator('[data-cat-group="MEV"]')).toBeHidden();
  await expect(page.locator('[data-cat-group="Consensus"]')).toBeVisible();
});

test("legacy breadcrumb link /docs?cat=<tag> still filters", async ({ page }) => {
  await page.goto("/docs/pda");
  await page.locator(".crumb a").nth(1).click();
  await expect(page).toHaveURL(/\/docs\?cat=/);
  expect(await page.locator("[data-cat-group]:visible").count()).toBe(1);
});

test("lifecycle stepper is interactive", async ({ page }) => {
  await page.goto("/lifecycle");
  await expect(page.locator("astro-island").first()).not.toHaveAttribute("ssr", /.*/);
  const before = await page.locator("main").innerText();
  await page.locator("main button").nth(3).click();
  await expect.poll(() => page.locator("main").innerText()).not.toBe(before);
});

test("sandwich simulator responds to its controls", async ({ page }) => {
  await page.goto("/sandwich");
  await expect(page.locator("astro-island").first()).not.toHaveAttribute("ssr", /.*/);
  const slider = page.locator("main input[type=range]").first();
  const before = await page.locator("main").innerText();
  await slider.focus();
  for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowRight");
  await expect.poll(() => page.locator("main").innerText()).not.toBe(before);
});

test("commitment explorer on /innovations switches state", async ({ page }) => {
  await page.goto("/innovations");
  const island = page.locator("astro-island").filter({ hasText: "processed" }).first();
  await island.scrollIntoViewIfNeeded();
  await expect(island).not.toHaveAttribute("ssr", /.*/);
  await island.getByRole("button", { name: /finalized/i }).click();
  await expect(island).toContainText("same state as confirmed");
});

test("sitemap lists every reference and track URL", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs.length).toBe(56);
  expect(locs).toContain("https://www.solref.fun/docs/alpenglow");
  expect(locs).toContain("https://www.solref.fun/deep-dives/execution-hot-path");
  expect(locs.every((l) => !l.endsWith("/") || l === "https://www.solref.fun/")).toBe(true);
});
