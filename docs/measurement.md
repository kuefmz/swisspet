# Measurement and Search Console

Analytics is disabled unless `features.analytics` is `true` AND `analytics.collectorUrl` is configured in `src/content/business.json`. The optional aggregate HTTPS collector receives only `{event,language,pageId}` via a same-origin relay. No default collector is supplied. Optional bearer credentials stay server-side. The CSP permits only same-origin client requests; no analytics scripts, cookies or external widgets are embedded.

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
