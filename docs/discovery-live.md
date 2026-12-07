# Production discovery check

Checked 2026-12-07T12:00:53.857589+00:00 against the public production domain. Read-only GET requests; no form submissions.

- 77 unique sitemap URLs: all return HTTP 200, self canonicals, one H1 and no HTML/header noindex.
- Every sitemap entry has de-CH, fr-CH, it-CH, en-CH and x-default links to published sitemap URLs.
- robots.txt returns 200, allows public crawling, excludes /api/ and names the production sitemap.
- llms.txt returns 200 with plain-text MIME type and links every sitemap URL.
- Draft legal pages are omitted from the sitemap and llms index.
- The supplied Apps Script library URL redirects to accounts.google.com; it is not a verified quote receiver.

These checks establish crawl access and consistency, not Google indexing or AI citations. Search Console verification/sitemap submission, host access controls and engine-specific indexing remain account-side checks. llms.txt is a supplementary directory, not a guarantee that search or AI systems use it.
