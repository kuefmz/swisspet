# Swiss Pet Cremation

[Visit Swiss Pet Cremation](https://swisspetcremation.ch/).

Four-language independent information and referral website for Switzerland. Next.js 16.5 App Router, React 19.3, TypeScript, Tailwind 4.3; npm lockfile committed. Editorial content is statically generated. No editorial database, remote fonts, third-party widgets. Google Analytics `G-Y7GZDGN37D` is configured with optional visitor consent; see docs/measurement.md.

## Local setup

Use Node.js 22.13+ (tested with 24.22) and npm. Run `npm ci`, then `npm run dev`. No environment variables are required for the information site. The site builds without any credentials. Run `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`. For production smoke checks: `npm start -- --hostname 127.0.0.1`, then `npm run validate:seo` in the same execution environment. `TEST_ORIGIN` overrides the test origin.

Browser checks: run `bash scripts/check-local.sh` after a build. A dev-only bundled headless Chromium is used by the test runner; it is not shipped to visitors. `bash scripts/check-configured.sh` creates an isolated local fixture build and mocks every form request. See `docs/seo-validation.md` and `docs/testing.md` for actual results, limits and commands.

## Architecture

- `src/content/{de,fr,it,en}.json`: complete public content and UI translations. Edit these files directly.
- `src/content/routes.json`: stable page IDs and translated slugs. `src/lib/site.ts` centralises path resolution, canonical/hreflang clusters, sources and WhatsApp messages.
- `src/lib/business.ts`: verified claims and enquiry feature gate. No unverified contact number, price, coverage, partnership, facility or testimonial is shown.
- `src/app/[locale]/[[...slug]]`: 22 page families per language, including the sourced first-steps guide. `/` is a full English homepage with a compact language selector, with no automatic locale redirect.
- Server-rendered plain anchors deliberately navigate full documents so `html lang` remains correct across languages. Essential navigation and editorial content need no JavaScript. Enquiry submission uses a small client component when enabled.
- Legal pages are visible noindex drafts and excluded from the sitemap. Their text reflects the currently disabled enquiry state; rewrite all four before enabling enquiries. Approval flags alone do not rewrite content.
- `scripts/google-sheets-websiteli.gs` plus `scripts/websiteli-router.gs`: namespaced SPC adapter for the existing Websiteli Apps Script endpoint. `scripts/google-sheets.gs` remains its tested source and standalone alternative. The existing Websiteli endpoint is already configured in code. The owner-authorised follow-up identified Websiteli Leads and prepared a dedicated SPC tab. Existing Websiteli customer rows, scripts and tabs were not modified. Apps Script deployment and server credentials remain pending.

## Deploy

Deploy as a Node-capable Next.js app (not a static-only export; API routes are required for forms). `npm ci && npm run build`, then `npm start`. On Vercel, use the Next.js preset. Vercel uses its own `VERCEL_ENV` to distinguish production from previews. On other hosts, set `deploymentEnvironment` to `production` in `src/content/business.json` only for the public production deployment; all other builds get `X-Robots-Tag: noindex, nofollow`. Protect preview deployments using host access controls as well. The application cannot provision those controls.

Set `https://swisspetcremation.ch` as the production domain, arrange DNS and TLS, and redirect alternate hosts to it at the hosting layer with 308 redirects. Next.js handles missing trailing slashes with permanent redirects. Check both HTTPS hostnames, redirects and headers after deploy. Never expose a public staging hostname without access protection. Production origin is fixed; do not replace it with a preview URL.

Business settings live in `src/content/business.json` and affect static pages: rebuild after changing them. Do not enable a feature at runtime without rebuilding its matching UI. Configure trusted IP handling at your host before opening enquiries; the host must overwrite the selected header and prevent direct-origin bypass. See `docs/google-sheets.md`.

## Enabling enquiries

Complete `docs/launch-checklist.md`, replace the legal drafts with reviewed operator-specific content in all languages, then fill the verified details in `src/content/business.json`, verify the Google-side adapter, and change `features.legalContentApproved` and `features.enquiries` to `true`. The shared authentication secret stays in secure server-side hosting configuration. Rebuild. Online requests are general information enquiries, never service bookings. No cremation partner is implied by enabling the form.

Success is shown only when the authenticated adapter confirms the append. Validation or network failures preserve form fields. Server-generated signed IDs bind the exact validated request to a retry token for 24 hours. An unchanged retry uses the same ID; the adapter deduplicates against stored Lead IDs under a Google-side lock. If the visitor changes the request, it is treated as a new enquiry. Do not copy tokens or credentials into analytics or logs.

The owner-supplied +41772653306 is configured for calls and WhatsApp in `src/content/business.json`. Edit `phone` / `whatsapp` in that same file; an empty value hides that channel. Rebuild and test the four messages after any change. A click is not a sent message or a lead. Receiving WhatsApp messages into Sheets requires a separate WhatsApp Business Platform project.

## Editorial and launch documents

- `docs/keyword-map.csv`: intent-to-page map, unknown volumes/difficulty.
- `docs/content-sources.md`: checked references, scope and translation review needs.
- `docs/google-sheets.md`: destination, auth, safe setup, idempotency, rate limits and test procedure.
- `docs/legal-editorial-brief.md`: actual processing facts needed to finish legal content.
- `docs/regional-plan.md`: unpublished regional backlog with publication gates.
- `docs/measurement.md`: event contract and Search Console steps.
- `docs/growth-plan.md`: practical 90-day organic programme.
- `docs/launch-checklist.md`: blockers; this project is not yet a publicly launchable business service.

No ranking guarantees. No fabricated reviews, numerical prices, local offices or Google Business Profile claims.

## Discovery files

Next.js generates `/sitemap.xml`, `/robots.txt` and `/llms.txt` at build time. The sitemap and multilingual llms.txt share the central indexable-page list: the language gateway plus 48 translated public pages, excluding legal drafts and API endpoints. Sitemap entries retain substantive content review dates and language alternatives. robots.txt permits public crawling, excludes `/api/` and references the production sitemap.

llms.txt provides a Markdown overview, the independent information/referral role, and canonical links with descriptions in all four languages. It is an informational discovery file, not a crawler access-control mechanism. Its format follows https://llmstxt.org/. Run `npm run validate:seo` against a running production build to verify all three responses and their links. Preview noindex headers and access protection remain separate from robots.txt.

## Hostpoint domain connection

See `docs/hostpoint-deployment.md` for connecting the Hostpoint-registered domain to a Next.js host, preserving email DNS, and the alternative using a suitable Hostpoint Managed Flex Server. The app needs a Node-capable runtime for its form API; FTP upload to ordinary static hosting alone is insufficient.

## Non-secret settings are hardcoded

`src/content/business.json` is the single editable configuration for public operator details, the phone/WhatsApp number, feature switches, the existing Websiteli endpoint, analytics destination, Search Console token and non-Vercel deployment mode. Do not add these settings as environment variables. Vercel supplies `VERCEL_ENV` automatically; it is not a setting you need to enter.

The form remains off because the operator/legal content and Google-side SPC adapter are not complete. Legal approval is not a technical switch that can replace a real review. The aggregate event relay stays off because no collector is configured. Google Analytics is configured via `googleAnalyticsId`, without environment variables. It loads only after visitor acceptance. The older `googleTagManagerId` is retained but its container is suspended while direct GA4 is active to avoid duplicate tracking. Clear both IDs to disable all Google tags. Calls and WhatsApp are already enabled. `.env.example` lists only optional server authentication secrets, which must never be committed to this public repository.

## Homepage quote section

Each homepage ends with a translated Get a quote form using the existing enquiry API and the exact Websiteli Apps Script endpoint. It records a pricing-information purpose in the Message column and the actual allowlisted root/home/contact URL. No columns or Websiteli integrations are replaced. Message and approximate weight are optional for quote enquiries. Until the existing Google-side SPC handler and operator/privacy configuration are ready, the enabled form prepares a private on-device WhatsApp draft. Visitors copy and manually send it; no submission is collected by the website and no spreadsheet save is claimed. The form does not issue prices or book a cremation. See docs/google-sheets.md for the remaining one-time installation in the existing Google project.

The notebook contains five complete articles in each of the four languages, with a translated index, explicit sources and genuine dates. The optional planner keeps four checkmarks only in page memory and can be reset (the print option has been removed). Barlow fonts are self-hosted with their OFL licence. See docs/draft-planner-validation.md and docs/seo-validation.md for actual checks. Direct Sheets delivery remains a separate pending configuration, documented in docs/google-sheets.md.

### Supplied deployed Websiteli code

The owner supplied the actual deployed source on 7 December 2026. It routes contact requests to Websiteli Form, so it cannot safely accept the dedicated signed SPC envelope unchanged. Use `node scripts/combine-websiteli.mjs PRIVATE_SOURCE OUTPUT.gs` to produce a complete, syntax-checked combined script from that source. The generator preserves existing handlers and adds the dedicated SPC route; it never contacts Google. Follow [the integration instructions](docs/google-sheets.md) to update the existing deployment. The raw account-specific source stays outside public Git. A ready-to-paste [combined installation](scripts/websiteli-combined.gs) includes all supplied operational handlers; its optional Gmail permission-test helper uses the effective user instead of publishing the owner’s email. Direct delivery remains gated pending that deployment, private shared secret and operator/privacy details.

### Search and AI discovery checks

`python3 scripts/check-discovery-live.py` performs read-only production checks of the sitemap, hreflang clusters, every canonical sitemap URL, robots.txt and llms.txt, and writes `docs/discovery-live.md`. It does not submit forms or change Google Search Console. Public crawl access supports discovery; indexing, ranking and AI citations are decisions made by the engines. llms.txt is a supplementary directory, not a Google submission mechanism.
