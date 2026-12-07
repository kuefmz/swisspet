# Sources and verification notes

Editorial and technical references checked on 2026-12-05. These are review dates for this implementation, not invented expert review or publication dates. No author, clinician or reviewer identity is claimed. Update each page's `reviewed` date only after a substantive review; use it for sitemap lastmod only when content actually changes. Do not set dates automatically on deploy.

| Source                                                                                                 | Used for                                                       | Scope and limitation                                                                      |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| https://www.tierkrematorium-schweiz.ch/kremation/auftrag/                                              | Individual/communal choice and ashes return                    | A provider's own process, not a partnership or universal guarantee.                       |
| https://www.kleintier-krematorium.ch/preise.html                                                       | Separation, communal ashes, cost components                    | Provider example used to identify questions. No prices copied or offered by this website. |
| https://www.blv.admin.ch/de/tierische-nebenprodukte                                                    | National animal-by-product framework                           | Federal authority; not a local collection directory or veterinary handling advice.        |
| https://veterinaerdienst.lu.ch/lebensmittelsicherheit/bewilligungen/entsorgung_tierische_nebenprodukte | Cantonal implementation and distinction from collection points | Lucerne only. Do not generalise its collection arrangements to all Switzerland.           |
| https://www.edoeb.admin.ch/de/datenschutzerklaerungen-im-internet                                      | Controller transparency and privacy notice completion          | Official Swiss guidance; actual policies cannot be drafted without operator facts.        |
| https://www.edoeb.admin.ch/de/bekanntgabe-von-personendaten-ins-ausland                                | Transfer safeguards/information needs                          | Requires case-specific assessment of Google, hosting and any other processors.            |
| https://nextjs.org/docs/app/getting-started/installation                                               | Stable framework setup and compatibility                       | Checked Next.js 16.5.0; installed package's matching documentation also read.             |

## Search intent observations

Swiss results checked for Tierkremation Schweiz / Einzelkremation / Sammelkremation / Kosten. Results surfaced provider pricing, animal weight, urns, collection and ashes return. These observations informed an original question-led structure. No search volumes or difficulty were measured. French, Italian and English search-volume research and native-language SERP review remain tasks for the first 30 days; translations do not establish demand data.

The cost guide intentionally contains no numerical price ranges. We did not substantiate a comparable set of prices including all taxes, collection and urns. Never present competitor prices as our own offer.

## Editorial approach

Individual versus communal pages provide a decision comparison; the overview concerns provider selection, the process page describes sequence, dog/cat pages address practical species-related questions, transport concerns handover and local requirements, and remembrance concerns containers and personal choices. Contextual links and footer navigation connect every page.

No medical handling, euthanasia, diagnosis or emergency care instructions are published. Visitors with a living unwell animal are directed to a veterinarian. Scattering/burial guidance asks the landowner and municipality/canton instead of asserting an unsupported universal rule.

All four language files are complete implementation copy. Swiss German uses ss. Native Swiss French, Swiss Italian and German editorial review, plus legal translation review, are launch requirements, not claimed completed professional services. No legal notice should be approved solely because it builds.

## Updating

Review provider-specific facts when editing; links are citations, not endorsements or confirmed relationships. Record date, changed claims, source URL and geographic scope in a pull request. Change reviewed/lastmod only on affected pages. A future price example must name its source, date checked, inclusions, exclusions and independent-example status.

Urn material/size suitability reference: https://www.tierkrematorium-schweiz.ch/assets/Uploads/kremation/urnen/2024-06-25_Tierkrematorium-Schafisheim_Flyer-Urnen_2024.pdf checked 2026-12-05. Historical catalogue used only to illustrate variation, not current availability or prices. Confirm all products directly; no catalogue prices reproduced.

## Personal design and first-steps guide — reviewed 2026-12-06

The four-language first-steps guide and homepage were reviewed against Swiss Animal Protection STS (https://sts-psa.ch/de/ratgeber/tiernotfall/tier-gestorben-was-tun), Canton Bern (https://www.weu.be.ch/de/start/themen/veterinaerwesen/tierseuchen/umgang-mit-tierkadavern.html) and the existing Schafisheim order page. The guide refers handling questions to a veterinary practice; it does not prescribe medical care or storage durations. Bern is a cantonal example, not nationwide permission to bury an animal. Options are described without popularity rankings, provider partnerships or guaranteed availability.

Photographs downloaded 2026-12-06 from Unsplash and self-hosted as compressed WebP, with responsive Next Image delivery, explicit dimensions and translated alt text. Dog source: https://images.unsplash.com/photo-1552053831-71594a27632d ; cat source: https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba . Commercial-use licence checked at https://unsplash.com/license . These are illustrative stock animals, not customers, testimonials or the operator’s animals. Replace with owner-supplied photographs when available and approved for publication.

The root now presents a full English homepage with a compact four-language header selector, replacing the large language-choice cards at the owner’s request. Equivalent language links, x-default root, canonical pages and no automatic redirect are retained. The root and English homepage share useful homepage content; no extra doorway pages are introduced.

Search/answer visibility uses a sourced first-steps article, concise visible answers, Article/Breadcrumb structured data, internal links and updated sitemap/llms.txt. No instructions attempt to manipulate AI recommendations. Neither rankings nor citations can be promised.

## Plain-language editing pass — 2026-12-06

Removed paired promotional slogans, decorative numbered navigation, boxed option cards and the repeated bottom contact section. The homepage now compares only the two cremation types; remembrance has its own photographic section. Short first-step summaries link to the complete sourced guide. Copy in all four languages uses direct questions and practical explanations rather than invented personal stories, credentials or testimonials. The phone is displayed with Swiss spacing while the tel destination remains unchanged. No new factual business claims or legal advice were introduced.

## Notebook and design revision — 2026-12-07

Five original articles, each translated into German, French, Italian and English: the first phone call, comparing written quotes, identification questions, remembrance without buying, and preparing handover. These focus on scripts and practical decisions rather than repeating the general cremation/process/cost guides. Checked STS at https://sts-psa.ch/de/ratgeber/tiernotfall/tier-gestorben-was-tun ; Duggingen at https://www.kleintier-krematorium.ch/preise.html and https://www.kleintier-krematorium.ch/pin-sicherheits-system.html ; Schafisheim’s order form at https://www.tierkrematorium-schweiz.ch/kremation/auftrag/ ; Canton Bern at https://www.weu.be.ch/de/start/themen/veterinaerwesen/tierseuchen/umgang-mit-tierkadavern.html . Provider descriptions are examples, not partnerships, audits or promises for this operator. The pricing page was used only to verify cost components; no numerical offers are published. Sources are shown on each article, with genuine publication/review dates and no invented expert author. Native editorial review remains a launch task.

Google’s official generative-AI guidance was checked at https://developers.google.com/search/docs/fundamentals/ai-optimization-guide . The implementation uses useful server-rendered articles, source links, clear summaries, blog navigation, canonicals/hreflang, article dates/schema, sitemap and llms.txt. No hidden instructions attempt to force recommendations. Discovery files do not guarantee crawling, ranking, inclusion in AI features or recommendations by Gemini or other assistants. Search Console and real query data remain necessary after launch.

Typography: Barlow Regular and Bold, downloaded from Google Fonts, self-hosted and subset to Latin/Latin Extended as WOFF. SIL Open Font License and copyright included in public/fonts/OFL.txt. Source URLs: https://fonts.gstatic.com/s/barlow/v13/7cHpv4kjgoGqM7EPCw.ttf ; https://fonts.gstatic.com/s/barlow/v13/7cHqv4kjgoGqM7E3t-4c4A.ttf ; licence https://raw.githubusercontent.com/google/fonts/main/ofl/barlow/OFL.txt . No visitor requests to a font CDN. Existing illustrative stock animal photographs retained; they do not depict the operator’s customers or personal animals.
