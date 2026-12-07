import { chromium } from "@playwright/test";
import serverChromium from "@sparticuz/chromium";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { mockTagManager } from "./mock-tag-manager.mjs";
const base = process.env.TEST_ORIGIN;
const browser = await chromium.launch({
  headless: true,
  executablePath: await serverChromium.executablePath(),
  args: serverChromium.args,
});
const checks = [];
for (const locale of ["de", "fr", "it", "en"]) {
  const u = JSON.parse(readFileSync(`src/content/${locale}.json`)).ui;
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  await mockTagManager(context);
  const page = await context.newPage();
  await page.goto(base + `/${locale}/?email=private@example.invalid`);
  await page.locator(".analytics-consent").waitFor();
  assert.equal(
    await page.locator('script[src*="googletagmanager.com"]').count(),
    0,
  );
  assert.ok(
    await page.locator(".whatsapp-floating").isVisible(),
    "Shortcut stays visible beside consent",
  );
  assert.ok(
    await page.evaluate(() => {
      const panel = document
        .querySelector(".analytics-consent")
        .getBoundingClientRect();
      const shortcut = document
        .querySelector(".whatsapp-floating")
        .getBoundingClientRect();
      return panel.bottom <= shortcut.top;
    }),
    "Consent controls remain above the persistent shortcut",
  );
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  assert.deepEqual(
    axe.violations.map((v) => v.id),
    [],
    locale + " consent accessibility",
  );
  await page
    .getByRole("button", { name: u.analyticsDecline, exact: true })
    .click();
  await page.reload();
  await page.waitForLoadState("networkidle");
  assert.equal(await page.locator(".analytics-consent").count(), 0);
  assert.equal(
    await page.locator('script[src*="googletagmanager.com"]').count(),
    0,
  );
  await page
    .getByRole("button", { name: u.analyticsSettings, exact: true })
    .click();
  await page
    .getByRole("button", { name: u.analyticsAccept, exact: true })
    .click();
  await page.waitForFunction(() => window.__spcGtmTestLoaded === true);
  await page
    .locator('.personal-copy a[data-event="whatsapp_click"]')
    .click({ trial: true });
  await page
    .locator('.personal-copy a[data-event="whatsapp_click"]')
    .evaluate((a) => {
      a.addEventListener("click", (e) => e.preventDefault(), { once: true });
      a.click();
    });
  const queue = await page.evaluate(() =>
    window.dataLayer.map((item) => Array.from(item)),
  );
  assert.equal(
    queue.filter((x) => x[0] === "event" && x[1] === "page_view").length,
    1,
  );
  assert.equal(
    queue.filter((x) => x[0] === "event" && x[1] === "whatsapp_click").length,
    1,
  );
  assert.ok(!JSON.stringify(queue).includes("private@example.invalid"));
  await page
    .getByRole("button", { name: u.analyticsSettings, exact: true })
    .click();
  await page
    .getByRole("button", { name: u.analyticsDecline, exact: true })
    .click();
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("spc-analytics-consent-v1")).choice ===
        "denied" &&
      !document.querySelector('script[src*="googletagmanager.com"]'),
  );
  checks.push(
    `${locale}: no Google before consent or after decline/reload, accessible mobile consent, optional acceptance loads one GA tag, one clean page view and WhatsApp event, withdrawal unloads Google.`,
  );
  await context.close();
}
await browser.close();
writeFileSync(
  "docs/analytics-validation.md",
  `# Analytics browser validation\n\nChecked ${new Date().toISOString()} on the local production build, with Google mocked. These checks do not verify receipt inside the private GA4 property.\n\n${checks.map((x) => "- " + x).join("\n")}\n`,
);
console.log(checks.join("\n"));
