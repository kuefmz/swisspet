import { mockTagManager, verifyTagManager } from "./mock-tag-manager.mjs";
import serverChromium from "@sparticuz/chromium";
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const base = process.env.TEST_ORIGIN || "http://127.0.0.1:3000";
mkdirSync("test-results", { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.CHROMIUM_PATH || (await serverChromium.executablePath()),
  args: serverChromium.args,
});
const checks = [];
for (const viewport of [
  { width: 1440, height: 1000 },
  { width: 390, height: 844 },
  { width: 320, height: 740 },
]) {
  const context = await browser.newContext({ viewport });
  await mockTagManager(context);
  const page = await context.newPage();
  for (const path of [
    "/",
    "/en/",
    "/de/",
    "/fr/contact/",
    "/en/blog/",
    "/fr/conseils/identification-animal-cremation/",
    "/it/animale-morto-cosa-fare/",
    "/it/costi/",
    "/en/missing-page/",
  ]) {
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto(base + path);
    await page.waitForLoadState("networkidle");
    await verifyTagManager(page);
    if (["/", "/en/", "/de/"].includes(path)) {
      assert.equal(await page.locator("#quote form").count(), 1);
      assert.ok(await page.locator("#quote #name").isEnabled());
      assert.ok(await page.locator('#quote button[type="submit"]').isEnabled());
      assert.equal(await page.locator("#quote-unavailable").count(), 0);
      assert.ok(await page.locator(".draft-explanation").isVisible());
    }
    if (["/", "/en/", "/de/"].includes(path)) {
      assert.equal(await page.locator(".language-cards").count(), 0);
      assert.equal(await page.locator(".languages a").count(), 4);
      const animalPhotos = page.locator(
        ".personal-hero img, .memory-section img",
      );
      assert.equal(await animalPhotos.count(), 2);
      await animalPhotos.last().scrollIntoViewIfNeeded();
      await page.waitForFunction(() =>
        [
          ...document.querySelectorAll(
            ".personal-hero img, .memory-section img",
          ),
        ].every((img) => img.complete && img.naturalWidth > 0),
      );
      await page.evaluate(() => window.scrollTo(0, 0));
      assert.ok(
        await page.locator(".hero-call a[href='tel:+41772653306']").count(),
      );
      assert.ok(
        await page
          .locator(".personal-copy a[href^='https://wa.me/41772653306']")
          .count(),
      );
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      `${path} overflow ${viewport.width}`,
    );
    assert.deepEqual(errors, [], `${path} JS errors`);
    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      axe.violations.map((v) => ({
        id: v.id,
        help: v.help,
        nodes: v.nodes.map((n) => n.target),
      })),
      [],
      `${path} axe ${viewport.width}`,
    );
    if (path === "/en/")
      await page.screenshot({
        path: `test-results/home-${viewport.width}.png`,
        fullPage: true,
      });
    if (path === "/en/") {
      for (const selector of [
        ".planner",
        ".start-here",
        ".personal-options",
        ".human-contact",
      ]) {
        await page.locator(selector).scrollIntoViewIfNeeded();
        await page.waitForTimeout(120);
        const clear = await page.evaluate(() => {
          const button = document.querySelector(".whatsapp-floating");
          if (
            !button ||
            button.hidden ||
            getComputedStyle(button).display === "none"
          )
            return true;
          const a = button.getBoundingClientRect();
          const contentBottom = document.body.getBoundingClientRect().bottom;
          return ![
            ...document.querySelectorAll(
              "a:not(.whatsapp-floating),button,input,select,textarea,summary",
            ),
          ].some((control) => {
            const b = control.getBoundingClientRect();
            return (
              b.width > 0 &&
              b.height > 0 &&
              a.left < b.right &&
              a.right > b.left &&
              a.top < Math.min(b.bottom, contentBottom) &&
              a.bottom > b.top
            );
          });
        });
        assert.ok(
          clear,
          `WhatsApp does not obstruct ${selector} at ${viewport.width}px`,
        );
      }
    }
    checks.push(
      `${viewport.width}px ${path}: Analytics consent/loader policy checked (Google mocked), no horizontal overflow, no page JS errors, no automated WCAG AA violations`,
    );
  }
  await context.close();
}
const reduced = await browser.newContext({ reducedMotion: "reduce" });
await mockTagManager(reduced);
const reducedPage = await reduced.newPage();
await reducedPage.goto(base + "/en/");
assert.equal(
  await reducedPage
    .locator(".personal-copy")
    .evaluate((el) => getComputedStyle(el).animationName),
  "none",
);
checks.push("Reduced-motion preference disables the headline animation.");
await reduced.close();
const nojs = await browser.newContext({
  javaScriptEnabled: false,
  viewport: { width: 390, height: 844 },
});
const page = await nojs.newPage();
await page.goto(base + "/de/hund-kremieren/");
assert.ok(await page.locator("h1").textContent());
await page.getByRole("link", { name: "Français", exact: true }).click();
assert.ok(page.url().endsWith("/fr/cremation-chien/"));
assert.equal(await page.locator("html").getAttribute("lang"), "fr");
checks.push(
  "JavaScript disabled: German dog guide renders and language link reaches equivalent French guide with lang=fr.",
);
await nojs.close();
await browser.close();
writeFileSync(
  "docs/browser-results.md",
  `# Browser checks\n\nChecked ${new Date().toISOString()} against the local production build in headless Chromium.\n\n${checks.map((s) => "- " + s).join("\n")}\n\nScreenshots are local test artifacts in test-results/. Automated accessibility checks do not establish full WCAG compliance. Human screen-reader, mobile-device and production field-performance checks remain pending. WhatsApp occupies a reserved bottom rail; clipped offscreen content is excluded from collision checks. Without direct-delivery credentials, homepage and contact forms offer explicit device-only WhatsApp drafts; the server refuses collection. Owner-supplied call/WhatsApp channels are configured. Configured fixture mode is checked separately in configured-browser-results.md.\n`,
);
console.log(checks.join("\n"));
