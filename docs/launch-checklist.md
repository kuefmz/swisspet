# Launch checklist

## Blocking business and privacy facts

- [ ] Confirm legal operator name, legal form where applicable, postal address, monitored email and privacy-rights contact.
- [ ] Establish actual hosting, Google account/processor contracts, data locations, international transfer assessment and safeguards.
- [ ] Establish who can access enquiries, retention duration, deletion process, backups and exports. Review host logging.
- [ ] Replace privacy, legal notice and terms drafts in all four languages; Swiss legal review and native translation review. The current drafts must not be approved as completed notices.
- [ ] Set an approved privacy notice version; verify notice matches actual collection and any future sharing.
- [x] Identify the Websiteli Leads destination and existing Apps Script method; prepare the dedicated SPC tab with exact headers, freeze and colour (2026-12-06).
- [ ] Authorise the Google Apps Script deployment and configure its URL, shared secret and confirmed destination server-side.
- [ ] Deploy/test the new authenticated adapter against a dedicated test destination. Verify live destination read-only; add only the dedicated SPC tab after confirmation. Preserve Websiteli rows, tabs and integrations.
- [ ] Configure trusted IP handling, access controls, hosting abuse limits, and Google quotas. Test retries/concurrency and lost-response recovery against the dedicated test sheet.
- [ ] Enable enquiry flag only after the preceding items, rebuild, and test the visible form in every language on actual mobile and desktop devices.

## Optional contact and future service claims

- [x] Configure the owner-supplied +41772653306 for calls and WhatsApp (2026-12-06).
- [ ] Verify the actual WhatsApp recipient and live call behaviour after deployment; check safe areas on real mobile devices.
- [x] Use the owner-supplied public Swiss phone number without adding hours or response-time promises.
- [ ] Establish a verified cremation partner BEFORE promising or accepting a booking. An information-only website can launch without one; it must not imply service fulfilment.
- [ ] Confirm any coverage, fees, transport, qualifications and service terms before publishing them. No nationwide fulfilment claim is made.

## Technical and publication checks

- [ ] Connect intended production hosting, DNS, TLS and apex/alternate-host redirects; no public production deployment was requested or performed.
- [ ] Set the `deploymentEnvironment` code setting to `production` only for a self-hosted production deployment, verify no staging noindex leaks. Require platform authentication/access control for previews.
- [ ] Confirm production HTTP responses, sitemap, robots, canonicals, reciprocal hreflang, 404s and query duplicate policy.
- [ ] Manually inspect desktop/mobile and keyboard/screen-reader experience, configured form, floating WhatsApp and 200% zoom. Automated checks do not prove WCAG conformance.
- [ ] Confirm social preview images on sharing platforms, favicon and no default Next.js branding.
- [ ] Verify CSP/security headers and monitoring. Keep payloads/secrets out of logs. No database or customer Google login is required.
- [ ] Confirm Search Console ownership and submit sitemap. Check indexing without claiming guaranteed results.
- [ ] Measure production field CWV when traffic permits: LCP <2.5s, INP <200ms, CLS <0.1 are targets, not guaranteed lab results.
- [ ] Verify GA4 G-Y7GZDGN37D in Realtime after visitor acceptance, inspect remote enhanced-measurement settings, and complete Google privacy disclosures. GTM is suspended while direct GA4 is active. Keep the separate aggregate relay off until an actual privacy-reviewed collector is configured. Validate event payloads contain no personal information.

## Editorial maintenance

- [ ] Native Swiss German, Swiss French, Swiss Italian and English proofreading. German ss convention already checked automatically.
- [ ] Review source links and changed claims; dates represent genuine review, never automatic deploy time.
- [ ] Keep location backlog unpublished until coverage and original local usefulness are confirmed.
- [ ] Follow the 90-day plan using real Search Console data and legitimate mentions. No manufactured reviews or purchased links.

## Enquiry form additions — 2026-12-06

The configured form includes the owner’s name, contact details, municipality, animal type, approximate weight, optional animal name and optional topic (individual/communal cremation, urns, transport). Animal name and topic are validated server-side and included in the existing Message cell; the shared spreadsheet’s 22-column contract is unchanged. No new fields are inserted into Websiteli tabs.

Live submission remains blocked by missing operator/privacy details and the unverified Google-side SPC handler. Calls and WhatsApp work independently. Do not remove readiness checks to simulate a working submission. Native translation review remains pending.

## Quote request activation

The homepage quote form is implemented and connected in code to the same Websiteli endpoint. Activation still requires the existing Apps Script project’s router/handler update, matching server-side secret, verified destination acknowledgement and actual operator/contact/privacy details. The form is deliberately disabled until these requirements are complete. User-visible success means a confirmed saved request, never a confirmed provider price or booking.

## 2026-12-07 status

- Enabled homepage quote preparation through the on-device WhatsApp fallback. Visitor copy/paste/send is required; no delivery or saved lead is claimed.
- Direct spreadsheet submission still requires authorised access to the existing Apps Script project, its verified SPC handler, the matching server secret, and actual operator/legal/privacy details. The supplied library link requires Google sign-in; it does not complete these steps.
- Five notebook articles are available in all four languages. Source checks performed; independent native-language review remains pending.
- Optional planning checklist uses four local checkmarks, a progress indicator, and reset; no print action. No points, timers, pressure or tracking of choices.
- New blue/rust editorial design and self-hosted Barlow fonts. Confirm real-device, screen-reader and production field-performance results after deployment.
