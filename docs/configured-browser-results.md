# Configured fixture browser checks

Checked 2026-12-06T21:05:40.658Z. Local-only fixture build; all form endpoints intercepted, no Google requests and no live rows. Test number is synthetic and never in production configuration.

- 1440px de: labelled form, no axe violations/overflow, failure preserves values, retry reuses token, double-click guarded, WhatsApp clear of controls/footer.
- 1440px fr: labelled form, no axe violations/overflow, failure preserves values, retry reuses token, double-click guarded, WhatsApp clear of controls/footer.
- 1440px it: labelled form, no axe violations/overflow, failure preserves values, retry reuses token, double-click guarded, WhatsApp clear of controls/footer.
- 1440px en: labelled form, no axe violations/overflow, failure preserves values, retry reuses token, double-click guarded, WhatsApp clear of controls/footer.
- 390px de: labelled form, no axe violations/overflow, failure preserves values, retry reuses token, double-click guarded, WhatsApp clear of controls/footer.
- 390px fr: labelled form, no axe violations/overflow, failure preserves values, retry reuses token, double-click guarded, WhatsApp clear of controls/footer.
- 390px it: labelled form, no axe violations/overflow, failure preserves values, retry reuses token, double-click guarded, WhatsApp clear of controls/footer.
- 390px en: labelled form, no axe violations/overflow, failure preserves values, retry reuses token, double-click guarded, WhatsApp clear of controls/footer.
- 320px de: labelled form, no axe violations/overflow, failure preserves values, retry reuses token, double-click guarded, WhatsApp clear of controls/footer.
- 320px fr: labelled form, no axe violations/overflow, failure preserves values, retry reuses token, double-click guarded, WhatsApp clear of controls/footer.
- 320px it: labelled form, no axe violations/overflow, failure preserves values, retry reuses token, double-click guarded, WhatsApp clear of controls/footer.
- 320px en: labelled form, no axe violations/overflow, failure preserves values, retry reuses token, double-click guarded, WhatsApp clear of controls/footer.
- de homepage quote: validated fields, home/quote payload, failure preserves values, safe retry/double-click and accessible confirmed-success state (mock only).
- fr homepage quote: validated fields, home/quote payload, failure preserves values, safe retry/double-click and accessible confirmed-success state (mock only).
- it homepage quote: validated fields, home/quote payload, failure preserves values, safe retry/double-click and accessible confirmed-success state (mock only).
- en homepage quote: validated fields, home/quote payload, failure preserves values, safe retry/double-click and accessible confirmed-success state (mock only).
- JavaScript disabled, all four languages: form fields and submit stay disabled; method=POST prevents enquiry values in URLs.

This validates browser behaviour with mocked responses, not Google delivery. Actual device safe areas, assistive technology and live configured integration still require launch verification.
