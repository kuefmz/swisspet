import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const config = JSON.parse(readFileSync("src/content/business.json"));
export async function mockTagManager(context) {
  await context.route("https://www.googletagmanager.com/**", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: "window.__spcGtmTestLoaded = true;",
    }),
  );
  await context.route("https://*.google-analytics.com/**", (route) =>
    route.fulfill({ status: 204, body: "" }),
  );
}
export async function verifyTagManager(page) {
  if ((await page.title()).includes("Page not found")) return;
  const banner = page.locator(".analytics-consent");
  await page.waitForFunction(
    () =>
      document.querySelector(".analytics-consent") ||
      localStorage.getItem("spc-analytics-consent-v1"),
  );
  if (await banner.count()) {
    assert.equal(
      await page.locator('script[src*="googletagmanager.com"]').count(),
      0,
      "No Google load before consent",
    );
    await banner.locator("button").last().click();
  }
  await page.waitForFunction(() => window.__spcGtmTestLoaded === true);
  const state = await page.evaluate(() => ({
    scripts: [...document.scripts]
      .filter((s) => s.src.includes("googletagmanager.com"))
      .map((s) => s.src),
    queue: window.dataLayer.map((item) => Array.from(item)),
  }));
  assert.deepEqual(state.scripts, [
    `https://www.googletagmanager.com/gtag/js?id=${config.googleAnalyticsId}`,
  ]);
  assert.equal(state.queue.filter((x) => x[0] === "config").length, 1);
  assert.equal(
    state.queue.filter((x) => x[0] === "event" && x[1] === "page_view").length,
    1,
  );
  assert.equal(state.queue[0][2].analytics_storage, "denied");
  assert.equal(state.queue[1][2].analytics_storage, "granted");
}
