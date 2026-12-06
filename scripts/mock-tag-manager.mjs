import assert from "node:assert/strict";
export async function mockTagManager(context) {
  await context.route("https://www.googletagmanager.com/**", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: "window.__spcGtmTestLoaded = true;",
    }),
  );
}
export async function verifyTagManager(page) {
  await page.waitForFunction(() => window.__spcGtmTestLoaded === true);
  const state = await page.evaluate(() => ({
    scripts: [...document.scripts]
      .filter(
        (s) =>
          s.src === "https://www.googletagmanager.com/gtm.js?id=GTM-ND5MHH2S",
      )
      .map((s) => s.async),
    consent: Array.from(window.dataLayer[0]),
    events: window.dataLayer.filter((item) => item.event === "gtm.js").length,
    gtag: typeof window.gtag,
  }));
  assert.deepEqual(state.scripts, [true]);
  assert.equal(state.gtag, "function");
  assert.equal(state.events, 1);
  assert.equal(state.consent[0], "consent");
  assert.equal(state.consent[2].analytics_storage, "denied");
}
