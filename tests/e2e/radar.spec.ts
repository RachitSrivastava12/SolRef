import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { monitorPage } from "./monitor";

const NEW_ROUTES = ["/radar", "/radar/method", "/radar/transaction-v1", "/radar/alpenglow", "/research"];

test.describe("radar and research render without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const path of NEW_ROUTES) {
    test(path, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      expect(await page.title()).toMatch(/· SolRef$/);
    });
  }
  test("/radar lists every entry and hides the filter bar without JS", async ({ page }) => {
    await page.goto("/radar");
    expect(await page.locator("[data-radar-row]").count()).toBeGreaterThan(5);
    await expect(page.locator("[data-radar-filters]")).toBeHidden();
  });
});

test("no console or resource errors on radar routes", async ({ page }) => {
  const errors = monitorPage(page);
  for (const path of NEW_ROUTES) await page.goto(path, { waitUntil: "networkidle" });
  expect(errors).toEqual([]);
});

test("radar filters narrow the list and keep state in the URL", async ({ page }) => {
  await page.goto("/radar");
  const rows = page.locator("[data-radar-row]");
  const total = await rows.count();
  await page.getByRole("button", { name: "Breaking only" }).click();
  await expect(page).toHaveURL(/breaking=true/);
  const visible = await page.locator("[data-radar-row]:visible").count();
  expect(visible).toBeGreaterThan(0);
  expect(visible).toBeLessThan(total);
  for (const r of await page.locator("[data-radar-row]:visible").all()) await expect(r).toHaveAttribute("data-breaking", "true");
  await page.reload();
  await expect(page.getByRole("button", { name: "Breaking only" })).toHaveAttribute("aria-pressed", "true");
  expect(await page.locator("[data-radar-row]:visible").count()).toBe(visible);
});

test("radar entry shows a per-cluster gate timeline and separates machine checks from review", async ({ page }) => {
  await page.goto("/radar/transaction-v1");
  const table = page.getByRole("table");
  await expect(table.getByRole("columnheader", { name: "Mainnet" })).toBeVisible();
  await expect(table.locator("code", { hasText: "enable_tx_v1" })).toBeVisible();
  await expect(page.getByText("not yet expert-reviewed").first()).toBeVisible();
  // a claim outcome badge is never phrased as a review
  await expect(page.locator(".badge", { hasText: "Machine-verified" }).first()).toBeVisible();
  await expect(page.locator(".badge", { hasText: /expert/i })).toHaveCount(0);
});

test("radar RSS feed is valid XML with dated items", async ({ request }) => {
  const res = await request.get("/radar/feed.xml");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toMatch(/xml/);
  const xml = await res.text();
  expect(xml).toMatch(/^<\?xml/);
  expect((xml.match(/<item>/g) ?? []).length).toBeGreaterThan(3);
  expect(xml).toContain("<pubDate>");
});

test("theme toggle switches, persists, and is applied before first paint", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/radar");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.locator("[data-theme-toggle]").click();
  await expect(html).toHaveAttribute("data-theme", "light");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(255, 255, 255)");
  // the attribute must already be set when the first byte of body is parsed (no flash)
  await page.addInitScript(() => {
    new MutationObserver((_, obs) => {
      if (document.body) { (window as unknown as { __themeAtBody: string | null }).__themeAtBody = document.documentElement.getAttribute("data-theme"); obs.disconnect(); }
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto("/docs/pda");
  expect(await page.evaluate(() => (window as unknown as { __themeAtBody: string | null }).__themeAtBody)).toBe("light");
});

test("light theme follows the OS preference when nothing is saved", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

for (const theme of ["dark", "light"] as const) {
  test(`radar has no serious axe violations (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    for (const path of ["/radar", "/radar/transaction-v1", "/research"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${path} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
    }
  });
}
