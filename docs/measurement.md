# Measurement and Search Console

Google Tag Manager container `GTM-ND5MHH2S` is configured in `src/content/business.json` and loads asynchronously on the language gateway, translated pages and 404 page. Clear `googleTagManagerId` to disable it; no environment variable is required. The data layer and denied defaults for analytics/ad storage, ad user data and ad personalisation are set before the loader. This does not prevent all Google network requests or establish legal compliance. Review and publish the actual container tags and implement consent updates where required. Custom tags must respect consent; their behaviour cannot be verified from this repository. No enquiry data is added to the data layer by the website.

CSP permits the exact Google Tag Manager host for scripts, images and connections. Other tag destinations require explicit CSP changes after review; arbitrary hosts and unsafe-eval are not enabled. Browser tests mock the Google loader, so they verify installation without executing the live container.

The separate aggregate event relay is disabled unless `features.analytics` is `true` AND `analytics.collectorUrl` is configured in `src/content/business.json`. The optional aggregate HTTPS collector receives only `{event,language,pageId}` via a same-origin relay. No default collector is supplied. Optional bearer credentials stay server-side. This relay is independent of the configured Google Tag Manager container.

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
