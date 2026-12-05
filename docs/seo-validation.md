# Local SEO validation

Checked 2026-12-05T22:30:13.434Z. Tested production build at http://127.0.0.1:3241.

- 60/60 translated pages return 200 and initial HTML contains one H1, unique title/description, correct lang, self canonical, reciprocal hreflang and equivalent language links.
- 49 canonical sitemap URLs (root + 48 non-draft translated pages). Legal drafts excluded and noindex.
- JSON-LD parses; no LocalBusiness claims.
- Unsupported locale and unknown paths return 404. Missing trailing slash redirects 308. Query duplicates get X-Robots-Tag noindex.
- Missing credentials: form absent and API returns 503; WhatsApp hidden.
- robots.txt points to production sitemap.

Production DNS, HTTPS, Search Console, indexing, field performance and live Sheets access remain unverified. Preview access protection must be configured at the host.

Routes tested:
- /de/
- /de/tierkremation/
- /de/hund-kremieren/
- /de/katze-kremieren/
- /de/einzel-oder-sammelkremation/
- /de/kosten/
- /de/ablauf/
- /de/abholung-und-transport/
- /de/urnen-und-erinnerung/
- /de/haeufige-fragen/
- /de/ueber-uns/
- /de/kontakt/
- /de/datenschutz/
- /de/impressum/
- /de/nutzungsbedingungen/
- /fr/
- /fr/cremation-animale/
- /fr/cremation-chien/
- /fr/cremation-chat/
- /fr/individuelle-ou-collective/
- /fr/tarifs/
- /fr/deroulement/
- /fr/prise-en-charge-et-transport/
- /fr/urnes-et-souvenirs/
- /fr/questions-frequentes/
- /fr/a-propos/
- /fr/contact/
- /fr/confidentialite/
- /fr/mentions-legales/
- /fr/conditions-utilisation/
- /it/
- /it/cremazione-animali/
- /it/cremazione-cane/
- /it/cremazione-gatto/
- /it/individuale-o-collettiva/
- /it/costi/
- /it/come-funziona/
- /it/ritiro-e-trasporto/
- /it/urne-e-ricordi/
- /it/domande-frequenti/
- /it/chi-siamo/
- /it/contatti/
- /it/privacy/
- /it/note-legali/
- /it/condizioni-utilizzo/
- /en/
- /en/pet-cremation/
- /en/dog-cremation/
- /en/cat-cremation/
- /en/individual-or-communal/
- /en/costs/
- /en/how-it-works/
- /en/collection-and-transport/
- /en/urns-and-remembrance/
- /en/frequently-asked-questions/
- /en/about/
- /en/contact/
- /en/privacy/
- /en/legal-notice/
- /en/terms/
