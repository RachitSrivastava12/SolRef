import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { monitorPage } from "./monitor";

const claims = JSON.parse(readFileSync("verification/snapshot/claims.json", "utf8")).results as { outcome: string }[];

test("homepage says what SolRef is and leads with search", async ({ page, baseURL }) => {
  const errors = monitorPage(page);
  const external: string[] = [];
  page.on("request", (r) => { const u = new URL(r.url()); if (u.protocol.startsWith("http") && u.host !== new URL(baseURL!).host) external.push(u.hostname); });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/How Solana works/);
  await page.getByRole("button", { name: /Search concepts, SIMDs/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  // no third-party requests (the old page called a public mainnet RPC on every visit)
  expect(external.filter((h) => !h.endsWith("vercel-insights.com"))).toEqual([]);
  expect(errors).toEqual([]);
});

test("mainnet state panel is derived and links each row to Radar", async ({ page }) => {
  await page.goto("/");
  const rows = page.locator(".state__row");
  await expect(rows).toHaveCount(5);
  for (const row of await rows.all()) await expect(row.locator("a")).toHaveAttribute("href", /^\/radar\/[a-z0-9-]+$/);
});

test("trust numbers match the verification snapshot", async ({ page }) => {
  await page.goto("/");
  const verified = claims.filter((c) => c.outcome === "verified").length;
  await expect(page.locator(".trust")).toContainText(`${verified} of ${claims.length} claims machine-verified`);
  await expect(page.locator(".trust")).toContainText("0 of 47 pages expert-reviewed");
});
