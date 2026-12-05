# Google Sheets integration

## Inspection result

The selected `kuefmz/swisspet` repository was empty when inspected on 2026-12-05. No Websiteli integration, destination ID, credentials or deployment configuration was available here. No unrelated repository or private file was searched for credentials. No live spreadsheet was read or written. The destination is therefore unverified.

The new adapter is ready for an owner-supplied destination. If Websiteli already uses a compatible Apps Script method, review and reuse its authentication pattern where suitable; do not replace its deployment. If a service-account method is required instead, adapt the server-side adapter and retain the same durable lock/idempotency guarantees. A plain read-then-append to Sheets without a distributed lock is insufficient.

## Setup after destination confirmation

1. Obtain the exact spreadsheet URL/ID used by Websiteli and verify it read-only with its owner. Confirm the account permitted to edit it. Do not inspect unrelated files.
2. Create a new standalone Apps Script project using `scripts/google-sheets.gs` and `scripts/appsscript.json`. Do not modify Websiteli's existing script, tabs, triggers or integrations. Enable the Advanced Google Sheets service.
3. Set Script Properties `SPREADSHEET_ID` to the confirmed destination and `SPC_SECRET` to a cryptographically random secret of at least 32 characters. Keep credentials server-side. The scope is spreadsheets; the executing Google identity should have access only to the intended destination where practical. Apps Script spreadsheet scope is not tab-level permission: access is governed by the executing account.
4. First use a dedicated test spreadsheet. Run `setupSpcTab()` once there. It creates only `Swiss Pet Cremation Leads`, the exact 22 headers, frozen row and forest-green tab. It refuses to modify an existing same-named tab.
5. Deploy a versioned web app, execute as the restricted owner identity, accessible to the application without a visitor Google login. Requests require a timestamped HMAC; the URL alone gives no write access. Limit who can edit the script and deploy versions. Review Workspace policy and web-app access settings.
6. Configure `SHEETS_WEB_APP_URL` (HTTPS Google Apps Script deployment URL) and `SHEETS_SHARED_SECRET` (same secret) on the website server. Set `TRUSTED_CLIENT_IP_HEADER` only after verifying that your reverse proxy overwrites it. Vercel normally supplies `x-vercel-forwarded-for`; confirm in the deployed setup. Block direct-origin bypass for self-hosting. Client-supplied forwarding headers must never be trusted. The endpoint fails closed without this header.
7. Complete the privacy/legal launch requirements before turning on `ENQUIRIES_ENABLED`. Rebuild the static pages after configuration changes.
8. Against the test destination, test four languages, concurrent duplicate requests, a lost response/retry, network errors, quota exhaustion and formula-like text. See tests. Never send fabricated enquiries into the shared live sheet.
9. Inspect the live destination read-only. With explicit setup authorisation, run setup once to add the new dedicated tab, preserving everything else. Verify headers, tab ID, freeze and colour without appending fabricated leads. The user's requested dedicated tab authorises that setup once the correct destination is known.

## Reliability and abuse prevention

The server validates all fields, limits the body and text lengths, rejects a honeypot, validates request Origin, ignores arbitrary page URL/source claims and limits UTM fields. It derives the clean contact URL from the chosen validated locale. Only referrer hostname is stored.

Token issuance creates a server UUID, timestamp and HMAC of the validated payload. The browser retains the token for unchanged retries during the open page session. No form payload is put in local storage, URLs or WhatsApp messages. Reloading the page deliberately clears unsent browser state; do not promise persistence across reloads. Tokens expire after 24 hours; their request hash prevents editing a payload under an existing ID.

The Google script authenticates the timestamped envelope, takes a shared script lock, checks the exact header row, searches the existing Lead ID column and appends all 22 RAW cells in a single request. A retry of an already stored ID returns confirmed success without another append. If an append succeeds but its response is lost, the next unchanged retry finds that ID. Do not run two independent copies of this adapter against the same SPC tab, because separate scripts have separate locks.

The adapter stores daily rate counters in Script Properties: five attempts per HMAC-hashed IP and 200 globally, including failed append attempts. Existing confirmed IDs bypass the quota so retries can reconcile. Old daily counters are deleted under the lock. Counters are durable across website instances and contain no raw IP. Adjust limits against observed legitimate demand, review shared-IP effects, and add host WAF controls for requests rejected before the adapter. Apps Script execution/Properties quotas and the sheet's row count are finite. Monitor them; a higher-volume deployment needs a managed queue/idempotency store. No raw payloads are logged by application code; configure host/proxy logs to omit request bodies and auth.

RAW mode prevents formula evaluation. A defence-in-depth apostrophe prefix is also applied to cells starting with formula-like characters, including after whitespace. No new lead is created by a WhatsApp click. A cryptographic secret authenticates the web app, with freshness checks and constant-time comparison. Rotate secrets on both sides together.

## Columns (strict order)

Source; Website; Channel; Lead ID; Submitted at UTC; Page URL; Form language; Name; Email; Phone; Postcode / municipality; Animal type; Approximate weight; Preferred contact language; Message; UTM source; UTM medium; UTM campaign; UTM content; UTM term; Referrer hostname; Privacy notice version.

Source, Website and Channel are fixed server values. Timestamp and ID originate from the server token. Animal and language values are stable codes for filtering. Website customers never sign into Google.
