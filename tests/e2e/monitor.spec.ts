import { test, expect } from "@playwright/test";
import { monitorPage } from "./monitor";

// Guards the guard: the error monitor must report missing resources and
// exceptions, so the "no console errors" tests cannot pass vacuously.
test("error monitor detects missing resources and exceptions", async ({ page }) => {
  const errors = monitorPage(page);
  await page.goto("/docs/pda");
  await page.evaluate(() => {
    const img = document.createElement("img");
    img.src = "/definitely-missing.png";
    document.body.append(img);
    setTimeout(() => { throw new Error("injected"); });
  });
  await expect.poll(() => errors.join("\n")).toContain("HTTP 404");
  await expect.poll(() => errors.join("\n")).toContain("exception: injected");
});
