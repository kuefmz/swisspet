import { chromium } from "@playwright/test";
import serverChromium from "@sparticuz/chromium";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { mockTagManager, verifyTagManager } from "./mock-tag-manager.mjs";
const base = process.env.TEST_ORIGIN;
const browser = await chromium.launch({
  executablePath: await serverChromium.executablePath(),
  headless: true,
  args: serverChromium.args,
});
const checks = [];
for (const locale of ["de", "fr", "it", "en"]) {
  const ui = JSON.parse(readFileSync(`src/content/${locale}.json`)).ui;
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  await mockTagManager(context);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const page = await context.newPage();
  let requests = 0;
  await page.route("**/api/enquir**", (route) => {
    requests++;
    return route.fulfill({
      status: 500,
      json: { error: "must not be called" },
    });
  });
  await page.goto(base + `/${locale}/`);
  await verifyTagManager(page);
  assert.ok(await page.locator("#quote #name").isEnabled());
  await page
    .getByRole("button", { name: ui.quotePrepare, exact: true })
    .click();
  await page.locator(".error-summary").waitFor();
  assert.equal(
    await page.locator("#name").getAttribute("aria-invalid"),
    "true",
  );
  await page.locator("#name").fill("Private Owner");
  await page.locator("#email").fill("private-owner@example.invalid");
  await page.locator("#municipality").fill("3000 Bern");
  await page.locator("#animal").selectOption("dog");
  await page.locator("#petName").fill("<Milo>");
  await page.locator("#weight").fill("12.5");
  await page
    .getByRole("button", { name: ui.quotePrepare, exact: true })
    .click();
  await page.locator(".quote-draft").waitFor();
  const draft = await page.locator("#quote-draft-text").inputValue();
  await page.getByRole("button", { name: ui.quoteCopy, exact: true }).click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    draft,
  );
  assert.ok(draft.includes("<Milo>"));
  assert.ok(draft.includes("private-owner@example.invalid"));
  assert.equal(await page.locator(".quote-draft script").count(), 0);
  assert.equal(requests, 0);
  const wa = await page
    .locator('.quote-draft a[data-event="whatsapp_click"]')
    .getAttribute("href");
  assert.ok(wa.startsWith("https://wa.me/41772653306?"));
  assert.ok(!decodeURIComponent(wa).includes("Private Owner"));
  assert.ok(!decodeURIComponent(wa).includes("<Milo>"));
  assert.ok(
    !(await page.evaluate(() => JSON.stringify(localStorage))).includes(
      "private-owner",
    ),
  );
  assert.equal(await page.locator("header").count(), 1);
  const queue = await page.evaluate(() => JSON.stringify(window.dataLayer));
  assert.ok(!queue.includes("private-owner"));
  assert.ok(!queue.includes("form_saved"));
  await page.locator("#weight").fill("14");
  assert.equal(
    await page.locator(".quote-draft").count(),
    0,
    "Editing invalidates old draft",
  );
  const planner = page.locator(".planner");
  assert.equal(await planner.locator("progress").getAttribute("value"), "0");
  await planner.locator("input[type=checkbox]").nth(0).check();
  await planner.locator("input[type=checkbox]").nth(2).check();
  assert.equal(await planner.locator("progress").getAttribute("value"), "2");
  await page
    .getByRole("button", { name: ui.plannerReset, exact: true })
    .click();
  assert.equal(await planner.locator("progress").getAttribute("value"), "0");
  await page.emulateMedia({ media: "print" });
  assert.ok(await page.locator(".planner").isVisible());
  assert.ok(
    !(await page.locator("#quote").isVisible()),
    "Printed planner excludes private form details",
  );
  await page.emulateMedia({ media: "screen" });
  await page.reload();
  await verifyTagManager(page);
  assert.equal(await page.locator("#name").inputValue(), "");
  assert.equal(await planner.locator("progress").getAttribute("value"), "0");
  checks.push(
    `${locale}: enabled draft validates, makes no submission request, keeps private data out of WhatsApp URLs and analytics, requires manual send; planner toggles/reset and stores no choices.`,
  );
  const contactSlug = {
    de: "kontakt",
    fr: "contact",
    it: "contatti",
    en: "contact",
  }[locale];
  await page.goto(base + `/${locale}/${contactSlug}/`);
  assert.ok(await page.locator("#name").isEnabled());
  assert.ok(await page.locator(".draft-explanation").isVisible());
  assert.equal(requests, 0);
  checks.push(
    `${locale}: contact-page form is enabled with explicit local draft delivery.`,
  );
  await context.close();
}
await browser.close();
writeFileSync(
  "docs/draft-planner-validation.md",
  `# Local draft and planner checks\n\nChecked ${new Date().toISOString()} with Google mocked. No live spreadsheet writes or WhatsApp messages.\n\n${checks.map((x) => "- " + x).join("\n")}\n`,
);
console.log(checks.join("\n"));
