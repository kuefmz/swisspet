import { chromium } from "@playwright/test";
import serverChromium from "@sparticuz/chromium";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: await serverChromium.executablePath(),
  headless: true,
  args: serverChromium.args,
});
const checks = [];
for (const width of [320, 390, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(process.env.TEST_ORIGIN + "/en/");
  const shortcut = page.locator(".whatsapp-floating");
  assert.ok(await shortcut.isVisible());
  await page.locator(".consent-actions button").first().click();
  assert.ok(await shortcut.isVisible());
  await page.screenshot({ path: `test-results/compact-${width}.png` });
  await page.locator("#quote").scrollIntoViewIfNeeded();
  assert.ok(await shortcut.isVisible());
  await page.locator("#message").focus();
  assert.ok(
    await page.evaluate(() => {
      const field = document.querySelector("#message").getBoundingClientRect();
      return field.bottom <= document.body.getBoundingClientRect().bottom;
    }),
    "Focused form field remains above the contact rail",
  );
  await page.locator("footer").scrollIntoViewIfNeeded();
  await page.evaluate(() =>
    document.body.scrollTo({
      top: document.body.scrollHeight,
      behavior: "instant",
    }),
  );
  assert.ok(await shortcut.isVisible());
  assert.ok(
    await page.evaluate(() => document.body.scrollTop > 0),
    "All page content scrolls inside the reserved rail",
  );
  assert.ok(
    await page.evaluate(() => {
      const footer = document.querySelector("footer").getBoundingClientRect();
      const body = document.body.getBoundingClientRect();
      return footer.bottom <= body.bottom + 1;
    }),
    "Footer can be scrolled fully clear of shortcut",
  );
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  checks.push(
    `${width}px: shortcut stays visible at consent, quote form and footer; focused message field and footer clear the bottom rail; no horizontal overflow.`,
  );
  await page.close();
}
await browser.close();
writeFileSync(
  "docs/persistent-contact-validation.md",
  "# Persistent contact and compact layout\n\nLocal production build checked 2026-12-07. No messages or enquiries submitted.\n\n" +
    checks.map((x) => "- " + x).join("\n") +
    "\n\nPrint action removed; section padding reduced from 58px to 36px and large grid gaps tightened. The new configured Google deployment returns missing-doGet error HTML; direct SPC saving is not verified.\n",
);
console.log(checks.join("\n"));
