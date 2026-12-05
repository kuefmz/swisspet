import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const origin = process.env.TEST_ORIGIN || "http://localhost:3000";
const routes = JSON.parse(readFileSync("src/content/routes.json", "utf8"));
let count = 0;
const titles = new Set(),
  descriptions = new Set();
const results = [];
for (const [l, pages] of Object.entries(routes))
  for (const [id, slug] of Object.entries(pages)) {
    const path = `/${l}/${slug ? slug + "/" : ""}`;
    const r = await fetch(origin + path);
    assert.equal(r.status, 200, path);
    const html = await r.text();
    assert.ok(html.includes(`<html lang="${l}"`), path + " lang");
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, path + " h1");
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    const description = html.match(
      /<meta name="description" content="([^"]*)"/,
    )?.[1];
    assert.ok(title && description);
    assert.ok(!titles.has(title), path + " unique title");
    assert.ok(!descriptions.has(description), path + " unique description");
    titles.add(title);
    descriptions.add(description);
    assert.ok(
      html.includes(
        `rel="canonical" href="https://swisspetcremation.ch${path}"`,
      ),
      path + " canonical",
    );
    for (const [target, targetPages] of Object.entries(routes)) {
      const s = targetPages[id];
      const targetPath = `/${target}/${s ? s + "/" : ""}`;
      assert.ok(
        html.includes(
          `hrefLang="${target}-CH" href="https://swisspetcremation.ch${targetPath}"`,
        ),
        path + " hreflang " + target,
      );
      assert.ok(
        html.includes(`href="${targetPath}"`),
        path + " language link " + target,
      );
    }
    const xdefault = id === "home" ? "/" : `/en/${routes.en[id]}/`;
    assert.ok(
      html.includes(
        `hrefLang="x-default" href="https://swisspetcremation.ch${xdefault}"`,
      ),
    );
    assert.ok(!html.includes("wa.me/"), path + " unconfigured WhatsApp");
    if (id === "contact") {
      assert.ok(!html.includes("<form"), path + " disabled form");
    }
    if (["privacy", "legal", "terms"].includes(id))
      assert.match(html, /<meta name="robots" content="noindex, follow"/);
    // Parse only public JSON-LD script blocks; no author/ratings/facility claims.
    for (const match of html.matchAll(
      /<script type="application\/ld\+json">(.*?)<\/script>/g,
    )) {
      const data = JSON.parse(match[1]);
      assert.ok(data["@graph"]);
      assert.ok(!match[1].includes("LocalBusiness"));
    }
    count++;
    results.push(path);
  }
const sitemap = await (await fetch(origin + "/sitemap.xml")).text();
assert.equal((sitemap.match(/<loc>/g) || []).length, 49);
for (const l of Object.keys(routes))
  for (const id of ["privacy", "legal", "terms"])
    assert.ok(!sitemap.includes(`/${l}/${routes[l][id]}/</loc>`));
for (const path of ["/es/", "/de/unknown/", "/en/nonexistent/", "/de/a/b/"])
  assert.equal((await fetch(origin + path)).status, 404, path);
assert.equal((await fetch(origin + "/de", { redirect: "manual" })).status, 308);
assert.match(
  (await fetch(origin + "/en/?arbitrary=duplicate")).headers.get(
    "x-robots-tag",
  ) || "",
  /noindex/,
);
assert.equal(
  (
    await fetch(origin + "/api/enquiries/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    })
  ).status,
  503,
);
assert.match(
  await (await fetch(origin + "/robots.txt")).text(),
  /Sitemap: https:\/\/swisspetcremation.ch\/sitemap.xml/,
);
const report = `# Local SEO validation\n\nChecked ${new Date().toISOString()}. Tested production build at ${origin}.\n\n- ${count}/60 translated pages return 200 and initial HTML contains one H1, unique title/description, correct lang, self canonical, reciprocal hreflang and equivalent language links.\n- 49 canonical sitemap URLs (root + 48 non-draft translated pages). Legal drafts excluded and noindex.\n- JSON-LD parses; no LocalBusiness claims.\n- Unsupported locale and unknown paths return 404. Missing trailing slash redirects 308. Query duplicates get X-Robots-Tag noindex.\n- Missing credentials: form absent and API returns 503; WhatsApp hidden.\n- robots.txt points to production sitemap.\n\nProduction DNS, HTTPS, Search Console, indexing, field performance and live Sheets access remain unverified. Preview access protection must be configured at the host.\n\nRoutes tested:\n${results.map((p) => "- " + p).join("\n")}\n`;
writeFileSync("docs/seo-validation.md", report);
console.log(
  `PASS: ${count} translated routes, sitemap, metadata, 404s, redirects, readiness.`,
);
