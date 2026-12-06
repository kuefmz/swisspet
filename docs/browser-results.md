# Browser checks

Checked 2026-12-06T17:15:13.145Z against the local production build in headless Chromium.

- 1440px /en/: no horizontal overflow, no page JS errors, no automated WCAG AA violations
- 1440px /de/: no horizontal overflow, no page JS errors, no automated WCAG AA violations
- 1440px /fr/contact/: no horizontal overflow, no page JS errors, no automated WCAG AA violations
- 1440px /it/costi/: no horizontal overflow, no page JS errors, no automated WCAG AA violations
- 390px /en/: no horizontal overflow, no page JS errors, no automated WCAG AA violations
- 390px /de/: no horizontal overflow, no page JS errors, no automated WCAG AA violations
- 390px /fr/contact/: no horizontal overflow, no page JS errors, no automated WCAG AA violations
- 390px /it/costi/: no horizontal overflow, no page JS errors, no automated WCAG AA violations
- 320px /en/: no horizontal overflow, no page JS errors, no automated WCAG AA violations
- 320px /de/: no horizontal overflow, no page JS errors, no automated WCAG AA violations
- 320px /fr/contact/: no horizontal overflow, no page JS errors, no automated WCAG AA violations
- 320px /it/costi/: no horizontal overflow, no page JS errors, no automated WCAG AA violations
- JavaScript disabled: German dog guide renders and language link reaches equivalent French guide with lang=fr.

Screenshots are local test artifacts in test-results/. Automated accessibility checks do not establish full WCAG compliance. Human screen-reader, mobile-device and production field-performance checks remain pending. Missing form credentials expose no enquiry form; owner-supplied call/WhatsApp channels are configured. Configured fixture mode is checked separately in configured-browser-results.md.
