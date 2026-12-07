import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const origin = process.env.TEST_ORIGIN || "http://localhost:3000";
const routes = JSON.parse(readFileSync("src/content/routes.json", "utf8"));
const contact = JSON.parse(readFileSync("src/content/business.json", "utf8"));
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
    assert.ok(
      html.includes(`href="tel:${contact.phone}"`),
      path + " configured call number",
    );
    const whatsappLinks = [
      ...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g),
    ];
    assert.ok(whatsappLinks.length > 0, path + " configured WhatsApp");
    for (const match of whatsappLinks) {
      const link = new URL(match[1].replace(/&amp;/g, "&"));
      assert.equal(link.pathname, "/" + contact.whatsapp.slice(1));
      assert.ok(
        link.searchParams.get("text").includes(`SPC-${l.toUpperCase()}`),
      );
    }
    if (id === "home") {
      assert.ok(html.includes('id="quote"'), path + " quote section");
      assert.ok(
        html.includes('class="form-notice draft-explanation"'),
        path + " private WhatsApp draft explanation",
      );
    }
    if (id === "contact") {
      assert.ok(html.includes("<form"), path + " enabled draft form");
      assert.ok(
        html.includes('class="form-notice draft-explanation"'),
        path + " explicit draft delivery",
      );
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
const sitemapResponse = await fetch(origin + "/sitemap.xml");
assert.equal(sitemapResponse.status, 200);
assert.match(
  sitemapResponse.headers.get("content-type") || "",
  /(?:application|text)\/xml/,
);
const sitemap = await sitemapResponse.text();
const canonicalUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (match) => match[1],
);
assert.equal(
  new Set(canonicalUrls).size,
  canonicalUrls.length,
  "no duplicate sitemap entries",
);
const llmsResponse = await fetch(origin + "/llms.txt");
assert.equal(llmsResponse.status, 200);
assert.match(
  llmsResponse.headers.get("content-type") || "",
  /text\/plain; charset=utf-8/,
);
const llms = await llmsResponse.text();
assert.match(llms, /^# Swiss Pet Cremation\n\n> /);
assert.match(llms, /does not operate a crematorium or veterinary practice/);
const llmsUrls = [...llms.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(
  (match) => match[1],
);
assert.equal(
  new Set(llmsUrls).size,
  llmsUrls.length,
  "no duplicate llms links",
);
assert.deepEqual(
  new Set(llmsUrls),
  new Set([
    ...canonicalUrls,
    "https://swisspetcremation.ch/sitemap.xml",
    "https://swisspetcremation.ch/robots.txt",
  ]),
);
for (const locale of Object.keys(routes))
  assert.ok(llms.includes(`(${locale}-CH)`));
const robotsResponse = await fetch(origin + "/robots.txt");
assert.equal(robotsResponse.status, 200);
assert.match(robotsResponse.headers.get("content-type") || "", /text\/plain/);
const robots = await robotsResponse.text();
assert.match(robots, /User-Agent: \*/i);
assert.match(robots, /Allow: \//);
assert.match(robots, /Disallow: \/api\//);

assert.equal(
  canonicalUrls.length,
  1 +
    Object.values(routes).reduce(
      (total, pages) =>
        total +
        Object.keys(pages).filter(
          (id) => !["privacy", "legal", "terms"].includes(id),
        ).length,
      0,
    ),
);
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
const report = `# Local SEO validation\n\nChecked ${new Date().toISOString()}. Tested production build at ${origin}.\n\n- ${count}/${count} translated pages return 200 and initial HTML contains one H1, unique title/description, correct lang, self canonical, reciprocal hreflang and equivalent language links.\n- ${canonicalUrls.length} canonical sitemap URLs (root plus non-draft translated pages). Legal drafts excluded and noindex.\n- JSON-LD parses; no LocalBusiness claims.\n- Unsupported locale and unknown paths return 404. Missing trailing slash redirects 308. Query duplicates get X-Robots-Tag noindex.\n- Missing form credentials: direct-delivery API returns 503; homepage offers an enabled, device-only WhatsApp draft without claiming a sent/saved request. Owner-supplied call/WhatsApp number and four-language message references verified.\n- robots.txt returns plain text, permits public crawling, excludes /api/ and points to the production sitemap.\n- llms.txt returns UTF-8 plain text, describes the independent information role, and links all ${canonicalUrls.length} canonical public URLs across four languages; no draft or API links.\n\nProduction DNS, HTTPS, Search Console, indexing, field performance and live Sheets access remain unverified. Preview access protection must be configured at the host.\n\nRoutes tested:\n${results.map((p) => "- " + p).join("\n")}\n`;
writeFileSync("docs/seo-validation.md", report);
console.log(
  `PASS: ${count} translated routes, sitemap.xml, robots.txt, llms.txt, metadata, 404s, redirects, readiness.`,
);
