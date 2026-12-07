# Testing and remaining production checks

Tests run against this repository on 2026-12-05, Node 24.22.0+, Next.js 16.5.0. See the generated `seo-validation.md`, `browser-results.md` and `configured-browser-results.md` for current actual outcomes.

## Commands

- `npm run build`: production compilation and static page generation, no credentials required.
- `npm run typecheck`: TypeScript, including tests.
- `npm run lint`: Next.js, TypeScript and accessibility lint rules. Plain anchor links are an intentional exception for minimal-JS full-document language navigation.
- `npm test`: twelve tests for route/content completeness, server validation, source metadata, signed idempotency tokens, safe cell values, WhatsApp messages, missing credentials, failure/success confirmation and Google adapter behaviour using an in-process mock. No Google account or live sheet involved.
- `bash scripts/check-local.sh`: starts a local production server, audits all translated routes and sitemap, then runs browser checks with bundled headless Chromium. Uses a random local port, configurable by `SPC_PORT`. Logs and screenshots are ignored local artifacts.
- `bash scripts/check-configured.sh`: isolated `.next-configured` fixture build, synthetic operator and phone, mock Sheets URL; browser intercepts token/submission calls. Never use these fixture environment values for deployment. All four language forms tested at desktop and two mobile widths. The test build remains noindex.

The initial attempt to download a Playwright-managed browser was blocked by the environment's network policy. A dev-only bundled Chromium package allowed actual local browser checks. The production website does not load it.

## Meaningful checks

Initial HTML is inspected over HTTP, not just inferred from React components. Metadata uniqueness, HTML language, canonical URLs, hreflang and equivalent navigation are audited for each of 88 translated routes. The root homepage plus 76 non-draft translated pages make 77 sitemap entries. Twelve legal pages remain noindex drafts. Unknown locale and path checks assert real 404 statuses, not merely error text. Missing slash asserts 308. Query duplicates assert a noindex header. Missing credentials assert no visible form and a 503 API response.

Browser checks include no-JavaScript navigation, page errors, horizontal overflow, axe WCAG AA rules, desktop/mobile screenshots, failure-preserved inputs and retry-token reuse. Double-clicks are guarded in the browser. Mock adapter checks assert RAW append, exact dedicated tab and 22-column contract, confirmed-ID deduplication, authentication failure, rate limiting, append failure and recovery. No existing spreadsheet rows are modified by tests.

## Limits

Automated accessibility checks do not prove full WCAG 2.2 AA compliance. Human keyboard, screen-reader, zoom and actual-device testing remains required. Browser response mocks establish UI behaviour, not Google delivery. Apps Script locking is implemented with Google's ScriptLock; true parallel calls, timeout ambiguity and Google quotas need verification against a dedicated test deployment, not the live Websiteli sheet.

No production deployment, DNS/TLS check, live Google authentication/destination verification, Search Console verification or live WhatsApp recipient verification was performed. No guaranteed field CWV or SEO ranking results are claimed. Core Web Vitals require production measurement and representative traffic.

## Follow-up verification on 2026-12-06

GitHub Actions run 47595722456 passed the production build, type check, lint, ten automated tests, 60-route SEO audit and both browser suites on a clean runner. The test scripts now create their temporary directories themselves.

A subsequent local build and configured browser run also verified the strengthened no-JavaScript fallback in all four languages: form controls stay disabled until hydration, and an explicit POST method prevents personal values appearing in a URL. Local lint, type checking and all ten automated tests passed with that change. No live Google Sheet was read or written.

## Discovery and contact update on 2026-12-06

The owner supplied the public Swiss phone number, now the default for call and WhatsApp links. The HTTP SEO audit verifies that number, localised WhatsApp references and all three discovery files: sitemap.xml, robots.txt and llms.txt. The sitemap and llms.txt share the same public-route allowlist, excluding legal drafts and API endpoints.

The Websiteli-specific repository and connected spreadsheet were inspected with owner authorisation. Only spreadsheet metadata and header rows were read. The dedicated SPC tab was created and its 22 headers read back; no fabricated enquiry was appended. Existing-tab setup is tested to preserve all data and refuse mismatched headers. Native spreadsheet rendering and Apps Script deployment require a Google browser sign-in, which is currently unavailable. The live form connection remains incomplete until deployment and server-side configuration are verified.

## Code configuration and Websiteli endpoint follow-up

Non-secret settings now come from `src/content/business.json`; no feature-switch or contact environment variables are needed for publication. Tests use isolated in-memory configuration or a temporary configuration file that the browser-test script restores on exit. Server authentication secrets remain outside the repository.

The existing Websiteli form endpoint was located in its named GitHub repository and checked read-only (HTTP 200 JSON health response). The website is configured to use that exact endpoint, with an explicit SPC request type. Additional routing tests verify that existing Websiteli requests are delegated unchanged and only SPC submissions reach the new namespaced handler. The live Google-side SPC update is still not installed or verified; no test lead was posted to it.

## GA4 and homepage update — 2026-12-06

The direct GA4 installation replaces the active GTM loader while retaining the old container ID for future migration. VM tests verify the configured measurement ID, one page view, consent ordering, ad-signal denial, clean URLs, no full referrer/enquiry values, allowed contact events, withdrawal guarding, and refusal to measure arbitrary paths. The browser suite additionally checks first visit, refusal persistence, acceptance, withdrawal and translated mobile consent controls with mocked Google scripts. It cannot establish receipt inside the private Analytics account. The homepage now leads with photography on mobile and offers three clear routes to useful information/contact. No operator credentials or service-provider facts have been invented.

## 2026-12-07 redesign, notebook and on-device tools

The production build includes 88 translated routes and 77 canonical sitemap URLs. New checks verify five articles per language, explicit sources, publication/review dates, unique metadata and reciprocal equivalent links. Responsive browser/axe tests include a blog index and a translated article. The on-device draft suite verifies validation, no server submission, private data absent from wa.me URLs/analytics/storage, actual copy-to-clipboard, invalidation after editing and clearing on reload. Planner checks verify progress, reset and non-persistence. Google scripts are mocked in local browser tests. No WhatsApp message or live spreadsheet lead is fabricated. Native-language editorial review, real-device/screen-reader review, production field metrics, Search Console/AI-feature settings and direct Google delivery remain unverified.
