import { mockTagManager, verifyTagManager } from "./mock-tag-manager.mjs";
import { chromium } from "@playwright/test";
import serverChromium from "@sparticuz/chromium";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
const base = process.env.TEST_ORIGIN;
const browser = await chromium.launch({
  executablePath: await serverChromium.executablePath(),
  headless: true,
  args: serverChromium.args,
});
const checks = [];
for (const viewport of [
  { width: 1440, height: 1000 },
  { width: 390, height: 844 },
  { width: 320, height: 740 },
])
  for (const l of ["de", "fr", "it", "en"]) {
    const ui = JSON.parse(readFileSync(`src/content/${l}.json`)).ui;
    const routes = JSON.parse(readFileSync("src/content/routes.json"));
    const context = await browser.newContext({ viewport });
    await mockTagManager(context);
    const page = await context.newPage();
    let writes = 0;
    let firstToken = "";
    await page.route("**/api/enquiry-token/", (route) => {
      const data = route.request().postDataJSON();
      return data.name
        ? route.fulfill({ status: 200, json: { token: "test-retry-token" } })
        : route.fulfill({
            status: 422,
            json: {
              errors: ["name", "email", "municipality", "animal", "message"],
            },
          });
    });
    await page.route("**/api/enquiries/", async (route) => {
      writes++;
      const data = route.request().postDataJSON();
      if (!firstToken) firstToken = data.token;
      assert.equal(data.token, firstToken);
      assert.equal(data.petName, "Milo");
      assert.equal(data.weight, "12.5");
      assert.equal(data.interest, "individual");
      if (writes === 1)
        await route.fulfill({ status: 502, json: { error: "test-only" } });
      else await route.fulfill({ status: 200, json: { success: true } });
    });
    await page.goto(base + `/${l}/${routes[l].contact}/`);
    await page.waitForLoadState("networkidle");
    await verifyTagManager(page);
    await page.getByRole("button", { name: ui.submit }).click();
    await page.locator(".error-summary").waitFor({ state: "visible" });
    assert.equal(
      await page.locator("#name").getAttribute("aria-invalid"),
      "true",
    );
    await page.waitForFunction(() =>
      document.activeElement?.classList.contains("error-summary"),
    );
    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      axe.violations.map((v) => v.id),
      [],
      `${l} configured axe ${viewport.width}`,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const wa = page.locator(".whatsapp-floating");
    assert.equal(await wa.count(), 1);
    assert.equal(
      new URL(await wa.getAttribute("href")).pathname,
      "/41000000000",
    );
    for (const field of [
      "name",
      "email",
      "municipality",
      "animal",
      "message",
      "preferredLanguage",
    ]) {
      const control = page.locator("#" + field);
      await control.scrollIntoViewIfNeeded();
      await page.waitForTimeout(100);
      assert.ok(
        !(await wa.isVisible()),
        `${field} shortcut hidden while form visible`,
      );
    }
    await page.locator("#name").fill("Mock name");
    await page.locator("#email").fill("mock@example.invalid");
    await page.locator("#municipality").fill("3000 Bern");
    await page.locator("#animal").selectOption("dog");
    await page.locator("#petName").fill("Milo");
    await page.locator("#weight").fill("12.5");
    await page.locator("#interest").selectOption("individual");
    await page.locator("#message").fill("Dedicated browser mock only");
    await page.getByRole("button", { name: ui.submit }).click();
    await page.getByRole("status").filter({ hasText: ui.failure }).waitFor();
    assert.equal(await page.locator("#name").inputValue(), "Mock name");
    assert.equal(await page.locator("#petName").inputValue(), "Milo");
    assert.equal(await page.locator("#weight").inputValue(), "12.5");
    assert.equal(
      await page.locator("#message").inputValue(),
      "Dedicated browser mock only",
    );
    await page.getByRole("button", { name: ui.submit }).dblclick();
    await page.getByRole("status").filter({ hasText: ui.success }).waitFor();
    assert.equal(writes, 2);
    assert.ok(await page.getByRole("button", { name: ui.submit }).isDisabled());
    await page.locator("footer").scrollIntoViewIfNeeded();
    await page.waitForTimeout(100);
    assert.ok(!(await wa.isVisible()), "shortcut hidden while footer visible");
    if (l === "en" && viewport.width === 390)
      await page.screenshot({
        path: "test-results/contact-configured-390.png",
        fullPage: true,
      });
    checks.push(
      `${viewport.width}px ${l}: labelled form, no axe violations/overflow, failure preserves values, retry reuses token, double-click guarded, WhatsApp clear of controls/footer.`,
    );
    await context.close();
  }
for (const locale of ["de", "fr", "it", "en"]) {
  const ui = JSON.parse(readFileSync(`src/content/${locale}.json`)).ui;
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  await mockTagManager(context);
  const page = await context.newPage();
  let attempts = 0;
  let token = "";
  await page.route("**/api/enquiry-token/", (route) => {
    const data = route.request().postDataJSON();
    assert.equal(data.formPage, "home");
    assert.equal(data.purpose, "quote");
    assert.equal(data.locale, locale);
    return route.fulfill({
      status: 200,
      json: { token: "quote-fixture-retry" },
    });
  });
  await page.route("**/api/enquiries/", (route) => {
    attempts++;
    const data = route.request().postDataJSON();
    assert.equal(data.formPage, "home");
    assert.equal(data.purpose, "quote");
    assert.equal(data.petName, "Milo");
    assert.equal(data.weight, "12.5");
    assert.equal(data.municipality, "3000 Bern");
    if (!token) token = data.token;
    assert.equal(data.token, token);
    return attempts === 1
      ? route.fulfill({ status: 502, json: { error: "test-only" } })
      : route.fulfill({ status: 200, json: { success: true } });
  });
  await page.goto(base + `/${locale}/`);
  await verifyTagManager(page);
  await page.locator("#quote #name").fill("Local quote fixture");
  await page.locator("#quote #email").fill("quote@example.invalid");
  await page.locator("#quote #municipality").fill("3000 Bern");
  await page.locator("#quote #animal").selectOption("dog");
  await page.locator("#quote #petName").fill("Milo");
  await page.locator("#quote #weight").fill("12.5");
  await page.locator("#quote #message").fill("Local mocked pricing question");
  await page.getByRole("button", { name: ui.quoteSubmit, exact: true }).click();
  await page.getByRole("status").filter({ hasText: ui.failure }).waitFor();
  assert.equal(
    await page.locator("#quote #name").inputValue(),
    "Local quote fixture",
  );
  assert.equal(await page.locator("#quote #weight").inputValue(), "12.5");
  await page
    .getByRole("button", { name: ui.quoteSubmit, exact: true })
    .dblclick();
  await page.getByRole("status").filter({ hasText: ui.quoteSuccess }).waitFor();
  assert.equal(attempts, 2);
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  assert.deepEqual(
    axe.violations.map((v) => v.id),
    [],
    locale + " homepage quote accessibility",
  );
  checks.push(
    `${locale} homepage quote: validated fields, home/quote payload, failure preserves values, safe retry/double-click and accessible confirmed-success state (mock only).`,
  );
  await context.close();
}
const noJs = await browser.newContext({
  javaScriptEnabled: false,
  viewport: { width: 390, height: 844 },
});
const noJsPage = await noJs.newPage();
const routeMap = JSON.parse(readFileSync("src/content/routes.json"));
for (const language of ["de", "fr", "it", "en"]) {
  await noJsPage.goto(base + `/${language}/${routeMap[language].contact}/`);
  assert.equal(await noJsPage.locator("form").getAttribute("method"), "post");
  assert.ok(await noJsPage.locator("#name").isDisabled());
  assert.ok(await noJsPage.locator("form button[type=submit]").isDisabled());
  assert.ok(await noJsPage.locator("noscript").textContent());
}
await noJs.close();
checks.push(
  "JavaScript disabled, all four languages: form fields and submit stay disabled; method=POST prevents enquiry values in URLs.",
);
await browser.close();
writeFileSync(
  "docs/configured-browser-results.md",
  `# Configured fixture browser checks\n\nChecked ${new Date().toISOString()}. Local-only fixture build; all form endpoints intercepted, no Google requests and no live rows. Test number is synthetic and never in production configuration.\n\n${checks.map((s) => "- " + s).join("\n")}\n\nThis validates browser behaviour with mocked responses, not Google delivery. Actual device safe areas, assistive technology and live configured integration still require launch verification.\n`,
);
console.log(checks.join("\n"));
