# Measurement and Search Console

Google Analytics 4 `G-Y7GZDGN37D` is configured directly in `src/content/business.json` (`googleAnalyticsId`); no environment variable is needed. It loads asynchronously only after a visitor allows analytics. Before a choice or after declining, no Google tag is requested by this installation. The choice is stored locally for 180 days and can be changed through the Analytics preferences control below the footer. Revocation disables GA, clears accessible GA cookies and reloads without the tag. All four languages include matching controls and privacy copy. This implementation is not a legal-compliance certification; operator-specific processing information still needs completion.

The original GTM ID is retained as configuration but its container is not loaded while the direct GA ID is active. Do not publish a second GA installation for this property in GTM. Clear both IDs to disable all Google tags. If migrating to GTM later, configure destinations/consent and update tests before clearing the direct ID.

The bootstrap queues denied consent first, then grants analytics storage only after acceptance; advertising storage, advertising user data, personalisation and Google signals stay disabled. It calls config once with automatic page views disabled, then queues one manual page_view per full-document navigation. Page location is a known canonical path with no query or fragment. Referrer is blank. Only static page title/language and allowlisted action names are added by application code. No enquiry values, names, animal names, weights, emails, messages, phone numbers, UTM or full referrer URLs are passed to GA. Inspect GA enhanced-measurement/automatic collection settings in the property; those remote settings are not controlled by this repository.

CSP allows the Google loader and specific Google Analytics collection hosts, including region1. No arbitrary script origins or unsafe-eval are added. Unit tests and browser tests mock Google and verify queues/consent rather than claiming data appeared in the private Analytics property.

After deployment, open a fresh private window without an ad blocker, accept analytics, visit a few pages and use Analytics Realtime or Tag Assistant to check measurement ID `G-Y7GZDGN37D`. Declining, blocking scripts or not having visitors can result in no recorded visits. Check the browser Network panel for gtag/js and g/collect requests and CSP errors. Standard reports need processing time; do not promise an exact arrival time. No Analytics account/report access was supplied or verified.

Official references checked 2026-12-06: https://developers.google.com/analytics/devguides/collection/ga4/views ; https://developers.google.com/tag-platform/security/guides/consent ; https://developers.google.com/tag-platform/security/guides/csp .

The separate aggregate event relay is disabled unless `features.analytics` is `true` AND `analytics.collectorUrl` is configured in `src/content/business.json`. The optional aggregate HTTPS collector receives only `{event,language,pageId}` via a same-origin relay. No default collector is supplied. Optional bearer credentials stay server-side. This relay is independent of the configured direct GA4 installation.

Review and disclose the actual collector, hosting logs, retention and transfers before enabling. The relay sends no raw IP, identifier, UTM, full URL, referrer, email, phone or message. Third-party collector access logs and forwarded request metadata still need review. The event receiver should enforce its own quotas. Analytics must never affect submission success.

| Event             | Trigger                                                  | Interpretation                                                                                                                                             |
| ----------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| form_saved        | Browser receives authenticated confirmed append response | Saved information enquiry, not service booking. Browser telemetry can be blocked/spoofed; reconcile totals with the sheet without exporting personal data. |
| whatsapp_click    | wa.me link activated                                     | External-channel intent only; no lead row and no claim a message was sent.                                                                                 |
| click_to_call     | Verified configured tel link activated                   | Intent, not a completed call.                                                                                                                              |
| language_change   | Equivalent-page language link activated                  | Aggregate language navigation, no visitor identity.                                                                                                        |
| provider_referral | Reserved for future verified referral action             | No current event emitted: partnerships/sharing unconfirmed.                                                                                                |

## Google Search Console

1. Add Domain property `swisspetcremation.ch` in the operator's Google Search Console account. Publish the exact DNS TXT token supplied there. Do not invent a token. The optional `googleSiteVerification` code setting supports URL-prefix HTML meta verification if that method is chosen instead; rebuild after setting it.
2. Verify production DNS/TLS and host redirects. Confirm `X-Robots-Tag` does not contain noindex on production, while preview deployments are access-protected and noindex.
3. Submit `https://swisspetcremation.ch/sitemap.xml` after launch. It contains root and public canonical translated pages, not legal drafts or hypothetical regional pages.
4. Inspect the root and a sample of each language/page family. Check rendered HTML, selected canonical and crawl availability. Verify equivalent language navigation and hreflang using independent tools where helpful. No automatic indexing is promised.
5. After traffic arrives, monitor queries by country Switzerland, language and landing-page prefixes. Check Page Indexing, crawl errors, sitemap processing and Core Web Vitals. Exclusions need interpretation, not blanket requests to index every URL.
6. Review once a week for the first month and monthly thereafter. Keep legal drafts excluded until complete. If completed legal pages are made indexable, update the central draft list, metadata logic, sitemap policy and tests together.
