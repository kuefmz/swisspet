# Google Sheets integration

## Inspection result

On 2026-12-06, the owner requested reuse of Websiteli's form destination. Read-only inspection of the named `kuefmz/websiteli` repository identified the Google Apps Script endpoint used by its contact, audit and feedback forms. A connected Google Drive search identified the native **Websiteli Leads** spreadsheet. Its existing **Websiteli Form** header matches the fields used by that website; only metadata and headers were inspected, not customer records.

The dedicated **Swiss Pet Cremation Leads** tab has now been created in that same spreadsheet, with the exact 22 headers, frozen header row and forest-green tab/header colour. Header readback verified it contains no fabricated lead rows. All four existing tabs were preserved. The spreadsheet ID is intentionally not committed into this public repository; it is available in the owner's connected spreadsheet and must be placed only in Apps Script properties.

The existing Websiteli browser integration uses an opaque `no-cors` POST. That does not establish a confirmed append, the required dedicated-tab routing, server authentication or durable SPC idempotency. Therefore, the Swiss Pet Cremation form must not send its signed SPC payload to that unmodified endpoint. Reuse the same spreadsheet and Apps Script method through the dedicated authenticated adapter below. Existing Websiteli deployments, code, triggers and rows have not been changed.

## Same Websiteli setup, configured in code

The exact existing form endpoint is hardcoded as `googleSheets.webAppUrl` in `src/content/business.json`; no endpoint environment variable is needed. On the follow-up check, `kuefmz/websiteli` main was commit `2a693b2`. `CTASection.astro`, `AuditFunnel.astro` and `ExitIntentFeedback.astro` use that same endpoint. A read-only GET returned HTTP 200 with JSON health fields. No lead POST was sent.

The deployed Apps Script source was supplied by the owner as an attachment on 2026-12-07. Inspection confirms that handleForm always appends to Websiteli Form with a freshly generated WS ID; it has no SPC routing, RAW append or durable form idempotency. Its current health response does not verify the SPC protocol, header contract, authentication or deduplication. `googleSheets.adapterVerified` therefore remains false. Do not force that setting true to bypass verification.

## One-time update in the existing Google project

1. Open the existing Websiteli Apps Script project and keep a version/checkpoint of its current code.
2. Rename only the existing entry-point function names: `doPost` becomes `websiteliLegacyDoPost`, and `doGet` becomes `websiteliLegacyDoGet`. Preserve their bodies exactly.
3. Add `scripts/google-sheets-websiteli.gs` and `scripts/websiteli-router.gs` as separate script files. Do NOT also paste the standalone `scripts/google-sheets.gs`, because it has its own entry points. The namespaced file is generated from the tested standalone adapter with `npm run build:sheets-adapter`.
4. Preserve the existing `appsscript.json`, scopes and services; do not replace them with the standalone manifest. Enable the Advanced Google Sheets service if it is not already enabled. Add private Script Properties `SPC_SPREADSHEET_ID` using the already identified Websiteli Leads spreadsheet ID and `SPC_SECRET` using a cryptographically random secret of at least 32 characters. These SPC-prefixed properties do not replace any existing Websiteli properties.
5. The dedicated SPC tab is already prepared. `spcSetupTab()` is optional: it reuses an exact matching header without writing or overwriting rows, and refuses mismatched headers. Do not recreate the tab or send synthetic enquiries to the shared live destination.
6. Update the existing web-app deployment to the new version while preserving its executing identity, access and existing URL. This requires Google authorisation. The website sends the signed envelope with `type: "swiss-pet-cremation"`; the router sends only this type to the new handler. All existing Websiteli requests are passed unchanged to their original functions.
7. Run `npm run verify:sheets`. It makes a read-only capabilities request to the configured existing endpoint and checks SPC protocol/header readiness. It does not append a row or return customer data. Run actual append, concurrency and retry tests against a dedicated test spreadsheet first.
8. Store the matching `SHEETS_SHARED_SECRET` only in secure website server configuration. It is an authentication secret, not a public feature setting. Fill and review the actual operator/privacy information in all four languages. Then mark `googleSheets.adapterVerified`, `features.legalContentApproved` and `features.enquiries` true in the code configuration and rebuild.

The Google browser sign-in was cancelled earlier; no Google-side script or deployment has been changed. The live form is not yet connected. Public call and WhatsApp links work independently of this remaining step. The existing Websiteli data and behaviour remain preserved.

The standalone adapter is retained as an alternative for a separate deployment, using its original `SPREADSHEET_ID` and `SPC_SECRET` properties. Reusing the existing endpoint above is the requested preferred setup.

## Reliability and abuse prevention

The server validates all fields, limits the body and text lengths, rejects a honeypot, validates request Origin, ignores arbitrary page URL/source claims and limits UTM fields. It derives the clean URL from the validated locale and an allowlisted home/contact form location. Arbitrary client page URLs are ignored. Only referrer hostname is stored.

Token issuance creates a server UUID, timestamp and HMAC of the validated payload. The browser retains the token for unchanged retries during the open page session. No form payload is put in local storage, URLs or WhatsApp messages. Reloading the page deliberately clears unsent browser state; do not promise persistence across reloads. Tokens expire after 24 hours; their request hash prevents editing a payload under an existing ID.

The Google script authenticates the timestamped envelope, takes a shared script lock, checks the exact header row, searches the existing Lead ID column and appends all 22 RAW cells in a single request. A retry of an already stored ID returns confirmed success without another append. If an append succeeds but its response is lost, the next unchanged retry finds that ID. Do not run two independent Apps Script projects against the same SPC tab, because separate projects have separate locks. The requested router keeps the handler in the existing project.

The adapter stores daily rate counters in Script Properties: five attempts per HMAC-hashed IP and 200 globally, including failed append attempts. Existing confirmed IDs bypass the quota so retries can reconcile. Old daily counters are deleted under the lock. Counters are durable across website instances and contain no raw IP. Adjust limits against observed legitimate demand, review shared-IP effects, and add host WAF controls for requests rejected before the adapter. Apps Script execution/Properties quotas and the sheet's row count are finite. Monitor them; a higher-volume deployment needs a managed queue/idempotency store. No raw payloads are logged by application code; configure host/proxy logs to omit request bodies and auth.

RAW mode prevents formula evaluation. A defence-in-depth apostrophe prefix is also applied to cells starting with formula-like characters, including after whitespace. No new lead is created by a WhatsApp click. A cryptographic secret authenticates the web app, with freshness checks and constant-time comparison. Rotate secrets on both sides together.

## Columns (strict order)

Source; Website; Channel; Lead ID; Submitted at UTC; Page URL; Form language; Name; Email; Phone; Postcode / municipality; Animal type; Approximate weight; Preferred contact language; Message; UTM source; UTM medium; UTM campaign; UTM content; UTM term; Referrer hostname; Privacy notice version.

Source, Website and Channel are fixed server values. Timestamp and ID originate from the server token. Animal and language values are stable codes for filtering. Website customers never sign into Google.

## Homepage quote request — 2026-12-06

A translated Get a quote section is placed at the end of every homepage (including root). It reuses EnquiryForm and the same server token/submission routes and hardcoded Websiteli endpoint. No second destination is introduced. Requests carry an allowlisted home location and quote purpose, which is recorded as a localised prefix in the existing Message column. The strict 22-column format is preserved. The request is pricing information, not a booking or confirmed quotation.

Re-inspection of Websiteli CTASection.astro confirmed the exact existing URL and public `type: form` no-cors dispatch. The current source explicitly describes the opaque dispatch as not a server acknowledgement. A read-only SPC capabilities check reached the endpoint but did not verify its SPC handler. No POST was sent to the shared live sheet. Until the existing Google project is updated, authentication configured and actual operator/privacy facts supplied, the homepage form remains visibly unavailable with disabled inputs and submit. It cannot collect personal details or show fake success. Call and WhatsApp remain available.

## Enabled WhatsApp fallback — 2026-12-07

The quote fields are now enabled through a clearly labelled local-draft fallback whenever verified direct delivery is unavailable. This does not bypass the server gate: the fallback validates on the device, creates a reviewable text draft, and requires the visitor to copy it and manually paste/send it in WhatsApp. It does not POST to the site, create a spreadsheet lead, emit form_saved, persist data in local storage or put personal values into a wa.me URL. Editing a field invalidates the old draft. Reloading clears it. When the existing authenticated handler and operator/privacy setup are complete, the same UI uses confirmed Sheets delivery automatically at build time.

The supplied version-4 Apps Script library link led to Google sign-in in a read-only check. It is a project/library reference, not evidence that the deployed web-app endpoint supports the SPC envelope. No Google project source or deployment was modified. Apps Script connector discovery found tools but no active Apps Script connection; managed connection initiation reported that a user-provided auth configuration is required. Direct Sheets delivery remains unverified. No fabricated leads were sent into Websiteli’s sheet.

## Owner-supplied deployed source — 2026-12-07

The attachment has now been read in full. It contains form, newsletter, market-scan-execution and market-scan-report handlers, a Gmail authorisation helper, and no doGet. It binds to the active spreadsheet. Sending type:swiss-pet-cremation to the original source would fall through to handleForm and append an incomplete Websiteli Form row. Do not send the signed SPC envelope to that unmodified deployment.

`node scripts/combine-websiteli.mjs PRIVATE_SOURCE OUTPUT.gs` creates a syntax-checked, single-file installation from that actual source. The original doPost body and all other original functions remain unchanged; only the entry point name is renamed. Since the supplied source has no doGet, a basic read-only health fallback is added. Existing doGet implementations are preserved when present. The output is private because the input includes account-specific details; the original attachment and exact private combined output are not committed to the public repository. A public installation copy is provided at `scripts/websiteli-combined.gs`; its optional authorizeGmail permission-test helper sends to the effective Google user instead of publishing the account-specific email. All operational request handlers remain unchanged.

The prepared **scripts/websiteli-combined.gs** is the complete replacement for the supplied code, not an additional file to paste beside the same original functions. Save the current version, replace that code file with the combined output, retain other files and the existing manifest, enable the Advanced Sheets service, set the two SPC Script Properties described above and update the existing deployment. No Gmail authorisation/test function needs to be run. No existing Websiteli rows need to be moved or altered. The generator never contacts Google or changes live data.

Fixed a handler URL allowlist defect that would have rejected homepage quote rows. Mock adapter checks now accept all four homepage URLs and the root URL, along with the original contact URLs. The public contact pages also offer the same explicit local WhatsApp draft fallback as the homepage. Direct collection remains gated until the upgraded deployed endpoint, server secret and operator/privacy details are ready. A new read-only endpoint check and all test results are recorded in the validation report; Google-side deployment is still pending.

## Library URL versus receiving endpoint

The owner-supplied `/macros/library/d/1RaI25IwfFt905CYePynJpk--Lftibjv2cVeyznsZuD3WTqrQpCogppo9/4` URL is retained as `googleSheets.libraryUrl` for project reference. It is not used as a POST destination. Google documents HTTP `doPost` execution through a Web app deployment URL (`/macros/s/DEPLOYMENT_ID/exec`). A library project ID cannot be substituted for a deployment ID. The previously identified exact Websiteli `/exec` URL remains configured; no new destination is guessed. Update that existing deployment with the combined script, complete private authentication and operator/privacy details, then run the read-only verifier before enabling direct delivery.

Official reference checked 2026-12-07: https://developers.google.com/apps-script/guides/web . The library page itself did not provide a public submission API; no customer data was sent to it.

## New Web app URL supplied 2026-12-07

The receiving URL in code now uses the owner’s newly supplied AKfycbxp7Sk0DtUk3wlsrhvzG_XWb_M-ycSDWn7vf2lHCf70PKN2sdtfvaKZYQyHFfEyx7M- deployment. A read-only GET and capabilities GET returned Google HTML with “Script-Funktion nicht gefunden: doGet” (Script function not found: doGet). This does not prove its doPost cannot accept legacy forms; it does mean the SPC capability/ready contract is not present. No synthetic/customer lead was submitted. Do not treat HTTP 200 error HTML as a confirmed append or force adapterVerified=true. Update this existing deployment with scripts/websiteli-combined.gs, complete its private Script Properties and matching server authentication, and supply/review the operator/privacy details before direct delivery. The website uses an explicit manual WhatsApp draft until those prerequisites are complete.
