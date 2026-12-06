# Google Sheets integration

## Inspection result

On 2026-12-06, the owner requested reuse of Websiteli's form destination. Read-only inspection of the named `kuefmz/websiteli` repository identified the Google Apps Script endpoint used by its contact, audit and feedback forms. A connected Google Drive search identified the native **Websiteli Leads** spreadsheet. Its existing **Websiteli Form** header matches the fields used by that website; only metadata and headers were inspected, not customer records.

The dedicated **Swiss Pet Cremation Leads** tab has now been created in that same spreadsheet, with the exact 22 headers, frozen header row and forest-green tab/header colour. Header readback verified it contains no fabricated lead rows. All four existing tabs were preserved. The spreadsheet ID is intentionally not committed into this public repository; it is available in the owner's connected spreadsheet and must be placed only in Apps Script properties.

The existing Websiteli browser integration uses an opaque `no-cors` POST. That does not establish a confirmed append, the required dedicated-tab routing, server authentication or durable SPC idempotency. Therefore, the Swiss Pet Cremation form must not send its signed SPC payload to that unmodified endpoint. Reuse the same spreadsheet and Apps Script method through the dedicated authenticated adapter below. Existing Websiteli deployments, code, triggers and rows have not been changed.

**Remaining connection blocker:** the Google Sheets connector can prepare the tab but cannot deploy Apps Script. The Apps Script connector route required separate authentication, and the cloud browser is signed out of Google. An authorised Google sign-in and script deployment are still needed, followed by server-side configuration. No live enquiry append has been attempted.

## Setup after destination confirmation

1. Use the already identified **Websiteli Leads** destination and its prepared **Swiss Pet Cremation Leads** tab. Confirm the executing Google identity has edit access. Do not inspect unrelated files.
2. Create a new standalone Apps Script project using `scripts/google-sheets.gs` and `scripts/appsscript.json`. Do not modify Websiteli's existing script, tabs, triggers or integrations. Enable the Advanced Google Sheets service.
3. Set Script Properties `SPREADSHEET_ID` to the confirmed destination and `SPC_SECRET` to a cryptographically random secret of at least 32 characters. Keep credentials server-side. The scope is spreadsheets; the executing Google identity should have access only to the intended destination where practical. Apps Script spreadsheet scope is not tab-level permission: access is governed by the executing account.
4. First use a dedicated test spreadsheet. Run `setupSpcTab()` once there. It creates only `Swiss Pet Cremation Leads`, the exact 22 headers, frozen row and forest-green tab. It reuses an existing tab only when all 22 headers match, without overwriting data.
5. Deploy a versioned web app, execute as the restricted owner identity, accessible to the application without a visitor Google login. Requests require a timestamped HMAC; the URL alone gives no write access. Limit who can edit the script and deploy versions. Review Workspace policy and web-app access settings.
6. Configure `SHEETS_WEB_APP_URL` (HTTPS Google Apps Script deployment URL) and `SHEETS_SHARED_SECRET` (same secret) on the website server. Set `TRUSTED_CLIENT_IP_HEADER` only after verifying that your reverse proxy overwrites it. Vercel normally supplies `x-vercel-forwarded-for`; confirm in the deployed setup. Block direct-origin bypass for self-hosting. Client-supplied forwarding headers must never be trusted. The endpoint fails closed without this header.
7. Complete the privacy/legal launch requirements before turning on `ENQUIRIES_ENABLED`. Rebuild the static pages after configuration changes.
8. Against the test destination, test four languages, concurrent duplicate requests, a lost response/retry, network errors, quota exhaustion and formula-like text. See tests. Never send fabricated enquiries into the shared live sheet.
9. The live dedicated tab is already prepared. Do not recreate it or send synthetic leads to it. Verify the configured destination and headers using a read-only check after deployment; perform append/concurrency tests only against a separate test spreadsheet.

## Reliability and abuse prevention

The server validates all fields, limits the body and text lengths, rejects a honeypot, validates request Origin, ignores arbitrary page URL/source claims and limits UTM fields. It derives the clean contact URL from the chosen validated locale. Only referrer hostname is stored.

Token issuance creates a server UUID, timestamp and HMAC of the validated payload. The browser retains the token for unchanged retries during the open page session. No form payload is put in local storage, URLs or WhatsApp messages. Reloading the page deliberately clears unsent browser state; do not promise persistence across reloads. Tokens expire after 24 hours; their request hash prevents editing a payload under an existing ID.

The Google script authenticates the timestamped envelope, takes a shared script lock, checks the exact header row, searches the existing Lead ID column and appends all 22 RAW cells in a single request. A retry of an already stored ID returns confirmed success without another append. If an append succeeds but its response is lost, the next unchanged retry finds that ID. Do not run two independent copies of this adapter against the same SPC tab, because separate scripts have separate locks.

The adapter stores daily rate counters in Script Properties: five attempts per HMAC-hashed IP and 200 globally, including failed append attempts. Existing confirmed IDs bypass the quota so retries can reconcile. Old daily counters are deleted under the lock. Counters are durable across website instances and contain no raw IP. Adjust limits against observed legitimate demand, review shared-IP effects, and add host WAF controls for requests rejected before the adapter. Apps Script execution/Properties quotas and the sheet's row count are finite. Monitor them; a higher-volume deployment needs a managed queue/idempotency store. No raw payloads are logged by application code; configure host/proxy logs to omit request bodies and auth.

RAW mode prevents formula evaluation. A defence-in-depth apostrophe prefix is also applied to cells starting with formula-like characters, including after whitespace. No new lead is created by a WhatsApp click. A cryptographic secret authenticates the web app, with freshness checks and constant-time comparison. Rotate secrets on both sides together.

## Columns (strict order)

Source; Website; Channel; Lead ID; Submitted at UTC; Page URL; Form language; Name; Email; Phone; Postcode / municipality; Animal type; Approximate weight; Preferred contact language; Message; UTM source; UTM medium; UTM campaign; UTM content; UTM term; Referrer hostname; Privacy notice version.

Source, Website and Channel are fixed server values. Timestamp and ID originate from the server token. Animal and language values are stable codes for filtering. Website customers never sign into Google.
