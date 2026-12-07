/** Combined from the supplied deployed Websiteli source. Keep the existing manifest, services, identity and deployment URL. */

const SHEET_FORM = "Websiteli Form";
const SHEET_NEWSLETTER = "Newsletter";
const SHEET_MARKET_SCAN = "Market Scan Executions";

function authorizeGmail() {
  GmailApp.sendEmail(
    Session.getEffectiveUser().getEmail(),
    "Websiteli Apps Script authorization test",
    "If you received this email, Gmail permission is active."
  );
}

const FORM_HEADERS = [
  "Timestamp","Lead ID","Type","Name","Email","Phone","Company",
  "Service Requested","Message","Language","Country","Currency","Market",
  "Price Shown","Pricing Tier","Page URL","Referrer","UTM Source",
  "UTM Medium","UTM Campaign","Device","Browser","User Agent",
  "Newsletter Opt-In","Lead Status","Contacted","Proposal Sent","Won",
  "Deal Value","Notes"
];

const NEWSLETTER_HEADERS = [
  "Timestamp","Email","Language","Country","Currency","Market","Page URL",
  "Referrer","UTM Source","UTM Medium","UTM Campaign","Device","Browser",
  "User Agent","Status","Notes"
];

const MARKET_SCAN_HEADERS = [
  "Timestamp",
  "Scan ID",
  "Status",
  "Submitted URL",
  "Normalized URL",
  "Domain",
  "Brand",
  "Opportunity Score",
  "Buyer Signals",
  "Competitor Candidates",
  "Review Mentions",
  "Priority Actions",
  "Pages Scanned",
  "Elapsed MS",
  "Language",
  "Country",
  "Currency",
  "Market",
  "Source Page",
  "Referrer",
  "UTM Source",
  "UTM Medium",
  "UTM Campaign",
  "Email Requested",
  "Email Sent At",
  "Error",
  "Report JSON 1",
  "Report JSON 2",
  "Report JSON 3",
  "Report JSON 4"
];


/**
 * Main Websiteli endpoint.
 *
 * Supported request types:
 *
 * - form
 * - newsletter
 * - market-scan-execution
 * - market-scan-report
 */
function websiteliLegacyDoPost(e) {
  try {
    const body = JSON.parse(
      e && e.postData && e.postData.contents
        ? e.postData.contents
        : "{}"
    );

    const metadata = body.metadata || {};
    const type = body.type || "form";

    let result = {};

    if (type === "newsletter") {
      result = handleNewsletter(body, metadata);

    } else if (type === "market-scan-execution") {
      result = handleMarketScanExecution(body, metadata);

    } else if (type === "market-scan-report") {
      result = handleMarketScanReport(body, metadata);

    } else {
      result = handleForm(body, metadata);
    }

    return jsonResponse({
      success: true,
      type: type,
      result: result || {}
    });

  } catch (error) {
    console.error("Websiteli API error:", error);

    return jsonResponse({
      success: false,
      error: error && error.message
        ? error.message
        : String(error)
    });
  }
}


/* ============================================================
 * NEWSLETTER
 * ============================================================
 */

function handleNewsletter(body, metadata) {
  const email = body.email || "";

  if (!email) {
    throw new Error("Email is required.");
  }

  const sheet = getOrCreateSheet(
    SHEET_NEWSLETTER,
    NEWSLETTER_HEADERS
  );

  sheet.appendRow([
    new Date(),
    email,
    metadata.language || body.language || "",
    metadata.country || body.country || "",
    metadata.currency || body.currency || "",
    metadata.market || body.market || "",
    metadata.pageUrl || body.pageUrl || body.sourceUrl || "",
    metadata.referrer || body.referrer || "",
    metadata.utm_source || body.utm_source || "",
    metadata.utm_medium || body.utm_medium || "",
    metadata.utm_campaign || body.utm_campaign || "",
    metadata.device || body.device || "",
    metadata.browser || body.browser || "",
    metadata.userAgent || body.userAgent || "",
    "Active",
    ""
  ]);

  return {
    email: email
  };
}


/* ============================================================
 * NORMAL CONTACT FORM
 * ============================================================
 */

function handleForm(body, metadata) {
  const sheet = getOrCreateSheet(
    SHEET_FORM,
    FORM_HEADERS
  );

  const leadId = generateLeadId(sheet);

  sheet.appendRow([
    new Date(),
    leadId,
    "form",
    body.name || "",
    body.email || "",
    body.phone || "",
    body.company || "",
    body.serviceRequested || body.service || body.need || "",
    body.message || "",
    metadata.language || body.language || "",
    metadata.country || body.country || "",
    metadata.currency || body.currency || "",
    metadata.market || body.market || "",
    metadata.priceShown || body.priceShown || "",
    metadata.pricingTier || body.pricingTier || "",
    metadata.pageUrl || body.pageUrl || body.sourceUrl || "",
    metadata.referrer || body.referrer || "",
    metadata.utm_source || body.utm_source || "",
    metadata.utm_medium || body.utm_medium || "",
    metadata.utm_campaign || body.utm_campaign || "",
    metadata.device || body.device || "",
    metadata.browser || body.browser || "",
    metadata.userAgent || body.userAgent || "",
    body.newsletterOptIn || metadata.newsletterOptIn || false,
    "New",
    "No",
    "No",
    "No",
    "",
    ""
  ]);

  return {
    leadId: leadId
  };
}


/* ============================================================
 * MARKET SCAN EXECUTION STORAGE
 * ============================================================
 *
 * This replaces the need to persist scan history in PostgreSQL.
 *
 * The FastAPI backend can POST:
 *
 * {
 *   type: "market-scan-execution",
 *   scanId: "...",
 *   status: "completed",
 *   submittedUrl: "...",
 *   normalizedUrl: "...",
 *   report: {...},
 *   metadata: {...}
 * }
 *
 * If the Scan ID already exists, that row is UPDATED.
 * Otherwise, a new row is created.
 */

function handleMarketScanExecution(body, metadata) {
  const sheet = getOrCreateSheet(
    SHEET_MARKET_SCAN,
    MARKET_SCAN_HEADERS
  );

  const report =
    body.report ||
    metadata.report ||
    {};

  const scanId =
    body.scanId ||
    metadata.scanId ||
    report.scanId ||
    "";

  if (!scanId) {
    throw new Error(
      "scanId is required for market-scan-execution."
    );
  }

  const existingRowNumber =
    findMarketScanRow(sheet, scanId);

  let existing = null;

  if (existingRowNumber) {
    existing = sheet
      .getRange(
        existingRowNumber,
        1,
        1,
        MARKET_SCAN_HEADERS.length
      )
      .getValues()[0];
  }

  const submittedUrl = firstDefined(
    body.submittedUrl,
    metadata.submittedUrl,
    report.submittedUrl,
    report.scannedUrl
  );

  const normalizedUrl = firstDefined(
    body.normalizedUrl,
    metadata.normalizedUrl,
    report.scannedUrl,
    submittedUrl
  );

  const domain = firstDefined(
    body.domain,
    metadata.scannedDomain,
    metadata.domain,
    extractHostname(normalizedUrl)
  );

  const brand = firstDefined(
    body.brand,
    metadata.brand,
    report.brand
  );

  const status = firstDefined(
    body.status,
    metadata.status,
    "completed"
  );

  const opportunityScore = firstDefined(
    body.opportunityScore,
    metadata.opportunityScore,
    getNested(report, ["website", "opportunityScore"]),
    getNested(report, ["summary", "opportunityScore"])
  );

  const buyerSignals = firstDefined(
    body.buyerSignals,
    metadata.buyerSignals,
    getNested(report, ["summary", "buyerSignals"])
  );

  const competitorCandidates = firstDefined(
    body.competitorCandidates,
    metadata.competitorCandidates,
    getNested(report, ["summary", "competitorCandidates"])
  );

  const reviewMentions = firstDefined(
    body.reviewMentions,
    metadata.reviewMentions,
    getNested(report, ["summary", "reviewMentions"])
  );

  const priorityActions = firstDefined(
    body.priorityActions,
    metadata.priorityActions,
    getNested(report, ["summary", "priorityActions"])
  );

  const pagesScanned = firstDefined(
    body.pagesScanned,
    metadata.pagesScanned,
    getNested(report, ["summary", "pagesScanned"])
  );

  const elapsedMs = firstDefined(
    body.elapsedMs,
    metadata.elapsedMs,
    report.elapsedMs
  );

  const language = firstDefined(
    metadata.language,
    body.language
  );

  const country = firstDefined(
    metadata.country,
    body.country
  );

  const currency = firstDefined(
    metadata.currency,
    body.currency
  );

  const market = firstDefined(
    metadata.market,
    body.market
  );

  const sourcePage = firstDefined(
    metadata.pageUrl,
    body.pageUrl,
    body.sourceUrl
  );

  const referrer = firstDefined(
    metadata.referrer,
    body.referrer
  );

  const utmSource = firstDefined(
    metadata.utm_source,
    body.utm_source
  );

  const utmMedium = firstDefined(
    metadata.utm_medium,
    body.utm_medium
  );

  const utmCampaign = firstDefined(
    metadata.utm_campaign,
    body.utm_campaign,
    body.campaign
  );

  const error = firstDefined(
    body.error,
    metadata.error
  );

  /*
   * Preserve email fields when an execution gets updated.
   */
  const previousEmailRequested =
    existing ? existing[23] : "";

  const previousEmailSentAt =
    existing ? existing[24] : "";

  const emailRequested =
    body.emailRequested !== undefined
      ? yesNo(body.emailRequested)
      : (
          metadata.emailRequested !== undefined
            ? yesNo(metadata.emailRequested)
            : previousEmailRequested
        );

  const emailSentAt = firstDefined(
    body.emailSentAt,
    metadata.emailSentAt,
    previousEmailSentAt
  );

  /*
   * Split report JSON into multiple cells.
   *
   * This avoids trying to put a potentially very large
   * complete report into a single spreadsheet cell.
   */
  let reportChunks = ["", "", "", ""];

  const hasReport =
    report &&
    typeof report === "object" &&
    Object.keys(report).length > 0;

  if (hasReport) {
    reportChunks = splitReportJson(report);
  } else if (existing) {
    reportChunks = [
      existing[26] || "",
      existing[27] || "",
      existing[28] || "",
      existing[29] || ""
    ];
  }

  const row = [
    existing && existing[0]
      ? existing[0]
      : new Date(),

    scanId,

    valueOrExisting(
      status,
      existing,
      2
    ),

    valueOrExisting(
      submittedUrl,
      existing,
      3
    ),

    valueOrExisting(
      normalizedUrl,
      existing,
      4
    ),

    valueOrExisting(
      domain,
      existing,
      5
    ),

    valueOrExisting(
      brand,
      existing,
      6
    ),

    valueOrExisting(
      opportunityScore,
      existing,
      7
    ),

    valueOrExisting(
      buyerSignals,
      existing,
      8
    ),

    valueOrExisting(
      competitorCandidates,
      existing,
      9
    ),

    valueOrExisting(
      reviewMentions,
      existing,
      10
    ),

    valueOrExisting(
      priorityActions,
      existing,
      11
    ),

    valueOrExisting(
      pagesScanned,
      existing,
      12
    ),

    valueOrExisting(
      elapsedMs,
      existing,
      13
    ),

    valueOrExisting(
      language,
      existing,
      14
    ),

    valueOrExisting(
      country,
      existing,
      15
    ),

    valueOrExisting(
      currency,
      existing,
      16
    ),

    valueOrExisting(
      market,
      existing,
      17
    ),

    valueOrExisting(
      sourcePage,
      existing,
      18
    ),

    valueOrExisting(
      referrer,
      existing,
      19
    ),

    valueOrExisting(
      utmSource,
      existing,
      20
    ),

    valueOrExisting(
      utmMedium,
      existing,
      21
    ),

    valueOrExisting(
      utmCampaign,
      existing,
      22
    ),

    emailRequested,

    emailSentAt,

    valueOrExisting(
      error,
      existing,
      25
    ),

    reportChunks[0],
    reportChunks[1],
    reportChunks[2],
    reportChunks[3]
  ];

  if (existingRowNumber) {
    sheet
      .getRange(
        existingRowNumber,
        1,
        1,
        row.length
      )
      .setValues([row]);

  } else {
    sheet.appendRow(row);
  }

  return {
    scanId: scanId,
    stored: true,
    updated: !!existingRowNumber,
    row: existingRowNumber || sheet.getLastRow()
  };
}


/* ============================================================
 * MARKET SCAN REPORT EMAIL
 * ============================================================
 *
 * This request both:
 *
 * 1. stores the person in Newsletter
 * 2. sends the HTML Market Scan report
 * 3. updates Market Scan Executions
 */

function handleMarketScanReport(body, metadata) {
  const email =
    body.email ||
    "";

  if (!email) {
    throw new Error(
      "Email is required for Market Scan report delivery."
    );
  }

  const reportHtml =
    metadata.reportHtml ||
    body.reportHtml ||
    "";

  if (!reportHtml) {
    throw new Error(
      "Market Scan report HTML is missing."
    );
  }

  const scanId = firstDefined(
    metadata.scanId,
    body.scanId
  );

  /*
   * Record that the report was requested BEFORE sending.
   *
   * If Gmail fails, you can see that the request happened
   * but Email Sent At will remain blank.
   */
  if (scanId) {
    markMarketScanEmailRequested(scanId);
  }

  /*
   * Add the Market Scan user to Newsletter.
   *
   * Avoid duplicate rows when the same scan retries.
   */
  addMarketScanNewsletterLead(
    body,
    metadata
  );

  const scannedDomain = firstDefined(
    metadata.scannedDomain,
    metadata.domain,
    extractHostname(metadata.scannedUrl)
  );

  const subject = scannedDomain
    ? `Your Websiteli Market Scan — ${scannedDomain}`
    : "Your Websiteli Market Scan";

  const plainText = [
    "Your Websiteli Market Scan is ready.",
    "",
    metadata.scannedUrl
      ? `Website scanned: ${metadata.scannedUrl}`
      : "",
    "",
    "The complete report is available in the HTML version of this email.",
    "",
    "Websiteli"
  ]
    .filter(function(value) {
      return value !== "";
    })
    .join("\n");

  /*
   * Apps Script sends the email.
   *
   * Render/FastAPI does NOT need SMTP.
   */
  GmailApp.sendEmail(
    email,
    subject,
    plainText,
    {
      htmlBody: reportHtml,
      name: "Websiteli"
    }
  );

  if (scanId) {
    markMarketScanEmailSent(
      scanId,
      new Date()
    );
  }

  return {
    scanId: scanId,
    email: email,
    emailSent: true
  };
}


/* ============================================================
 * MARKET SCAN EMAIL STATUS
 * ============================================================
 */

function markMarketScanEmailRequested(scanId) {
  const sheet = getOrCreateSheet(
    SHEET_MARKET_SCAN,
    MARKET_SCAN_HEADERS
  );

  const row = findMarketScanRow(
    sheet,
    scanId
  );

  if (!row) {
    return;
  }

  /*
   * Column X = Email Requested
   */
  sheet
    .getRange(row, 24)
    .setValue("Yes");
}


function markMarketScanEmailSent(scanId, date) {
  const sheet = getOrCreateSheet(
    SHEET_MARKET_SCAN,
    MARKET_SCAN_HEADERS
  );

  const row = findMarketScanRow(
    sheet,
    scanId
  );

  if (!row) {
    return;
  }

  /*
   * Column X = Email Requested
   * Column Y = Email Sent At
   */
  sheet
    .getRange(row, 24)
    .setValue("Yes");

  sheet
    .getRange(row, 25)
    .setValue(date);
}


/* ============================================================
 * MARKET SCAN -> NEWSLETTER
 * ============================================================
 */

function addMarketScanNewsletterLead(body, metadata) {
  const sheet = getOrCreateSheet(
    SHEET_NEWSLETTER,
    NEWSLETTER_HEADERS
  );

  const email =
    body.email ||
    "";

  const scanId = firstDefined(
    metadata.scanId,
    body.scanId
  );

  /*
   * Prevent retries from creating duplicate newsletter rows
   * for the same Market Scan.
   *
   * Notes is column P.
   */
  if (scanId && sheet.getLastRow() > 1) {
    const notesRange = sheet.getRange(
      2,
      16,
      sheet.getLastRow() - 1,
      1
    );

    const finder = notesRange
      .createTextFinder(`Scan ID: ${scanId}`)
      .matchCase(false)
      .findNext();

    if (finder) {
      return;
    }
  }

  const notes =
    buildMarketScanNotes(
      body,
      metadata
    );

  sheet.appendRow([
    new Date(),
    email,
    metadata.language || body.language || "",
    metadata.country || body.country || "",
    metadata.currency || body.currency || "",
    metadata.market || body.market || "",
    metadata.pageUrl || body.pageUrl || body.sourceUrl || "",
    metadata.referrer || body.referrer || "",
    metadata.utm_source || body.utm_source || "",
    metadata.utm_medium || body.utm_medium || "",
    metadata.utm_campaign || body.utm_campaign || body.campaign || "",
    metadata.device || body.device || "",
    metadata.browser || body.browser || "",
    metadata.userAgent || body.userAgent || "",
    "Active",
    notes
  ]);
}


function buildMarketScanNotes(body, metadata) {
  const values = [];

  values.push(
    "Type: market-scan-report"
  );

  if (body.campaign) {
    values.push(
      `Campaign: ${body.campaign}`
    );
  }

  if (metadata.scanId) {
    values.push(
      `Scan ID: ${metadata.scanId}`
    );
  }

  if (metadata.scannedUrl) {
    values.push(
      `Scanned URL: ${metadata.scannedUrl}`
    );
  }

  if (metadata.scannedDomain) {
    values.push(
      `Domain: ${metadata.scannedDomain}`
    );
  }

  if (
    metadata.opportunityScore !== undefined &&
    metadata.opportunityScore !== null &&
    metadata.opportunityScore !== ""
  ) {
    values.push(
      `Opportunity Score: ${metadata.opportunityScore}`
    );
  }

  if (
    metadata.buyerSignals !== undefined &&
    metadata.buyerSignals !== null
  ) {
    values.push(
      `Buyer Signals: ${metadata.buyerSignals}`
    );
  }

  if (
    metadata.competitorCandidates !== undefined &&
    metadata.competitorCandidates !== null
  ) {
    values.push(
      `Competitor Candidates: ${metadata.competitorCandidates}`
    );
  }

  if (
    metadata.priorityActions !== undefined &&
    metadata.priorityActions !== null
  ) {
    values.push(
      `Priority Actions: ${metadata.priorityActions}`
    );
  }

  return values.join(" | ");
}


/* ============================================================
 * MARKET SCAN HELPERS
 * ============================================================
 */

function findMarketScanRow(sheet, scanId) {
  if (!scanId) {
    return null;
  }

  const lastRow =
    sheet.getLastRow();

  if (lastRow < 2) {
    return null;
  }

  /*
   * Column B contains Scan ID.
   */
  const range = sheet.getRange(
    2,
    2,
    lastRow - 1,
    1
  );

  const match = range
    .createTextFinder(String(scanId))
    .matchEntireCell(true)
    .matchCase(true)
    .findNext();

  return match
    ? match.getRow()
    : null;
}


function splitReportJson(report) {
  const json =
    safeJsonStringify(report);

  /*
   * Keep chunks comfortably below the maximum useful
   * Google Sheets cell size.
   */
  const chunkSize = 45000;
  const maxChunks = 4;

  const chunks = [
    "",
    "",
    "",
    ""
  ];

  for (
    let i = 0;
    i < maxChunks;
    i++
  ) {
    const start =
      i * chunkSize;

    if (start >= json.length) {
      break;
    }

    chunks[i] =
      json.substring(
        start,
        start + chunkSize
      );
  }

  /*
   * If a future report grows beyond four chunks,
   * make the truncation obvious instead of failing
   * the whole request.
   */
  if (
    json.length >
    chunkSize * maxChunks
  ) {
    chunks[3] =
      chunks[3].substring(
        0,
        chunkSize - 40
      ) +
      "\n[REPORT JSON TRUNCATED]";
  }

  return chunks;
}


function safeJsonStringify(value) {
  try {
    return JSON.stringify(value);
  } catch (error) {
    return JSON.stringify({
      error: "Could not serialize report",
      message: String(error)
    });
  }
}


function getNested(object, path) {
  let current = object;

  for (
    let i = 0;
    i < path.length;
    i++
  ) {
    if (
      current === null ||
      current === undefined ||
      typeof current !== "object"
    ) {
      return "";
    }

    current =
      current[path[i]];
  }

  return current === undefined ||
    current === null
      ? ""
      : current;
}


function extractHostname(url) {
  if (!url) {
    return "";
  }

  const match =
    String(url).match(
      /^https?:\/\/([^\/?#]+)/i
    );

  return match
    ? match[1].toLowerCase()
    : "";
}


function firstDefined() {
  for (
    let i = 0;
    i < arguments.length;
    i++
  ) {
    const value =
      arguments[i];

    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      return value;
    }
  }

  return "";
}


function valueOrExisting(
  value,
  existing,
  index
) {
  if (
    value !== undefined &&
    value !== null &&
    value !== ""
  ) {
    return value;
  }

  if (
    existing &&
    existing[index] !== undefined &&
    existing[index] !== null
  ) {
    return existing[index];
  }

  return "";
}


function yesNo(value) {
  if (
    value === true ||
    value === "true" ||
    value === "yes" ||
    value === "Yes" ||
    value === 1
  ) {
    return "Yes";
  }

  return "No";
}


/* ============================================================
 * GENERIC SHEET HELPERS
 * ============================================================
 */

function getOrCreateSheet(
  name,
  headers
) {
  const ss =
    SpreadsheetApp.getActiveSpreadsheet();

  let sheet =
    ss.getSheetByName(name);

  if (!sheet) {
    sheet =
      ss.insertSheet(name);

    sheet.appendRow(
      headers
    );

    sheet.setFrozenRows(1);

    sheet
      .getRange(
        1,
        1,
        1,
        headers.length
      )
      .setFontWeight("bold")
      .setBackground("#eeeeee")
      .setWrap(true);

    sheet.autoResizeColumns(
      1,
      headers.length
    );
  }

  return sheet;
}


function generateLeadId(sheet) {
  const today =
    Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "yyyyMMdd"
    );

  const count =
    Math.max(
      sheet.getLastRow() - 1,
      0
    ) + 1;

  return `WS-${today}-${String(count).padStart(3, "0")}`;
}


function jsonResponse(data) {
  return ContentService
    .createTextOutput(
      JSON.stringify(data)
    )
    .setMimeType(
      ContentService.MimeType.JSON
    );
}
function websiteliLegacyDoGet() { return jsonResponse({success:true,service:"Websiteli"}); }


/** SPC handler for the EXISTING Websiteli Apps Script project.
 * Add alongside websiteli-router.gs after renaming the legacy entry points only.
 * Properties: SPC_SPREADSHEET_ID (existing Websiteli Leads ID), SPC_SECRET.
 * Enable the Advanced Sheets service. Existing Websiteli properties remain untouched.
 * Generated by scripts/build-websiteli-adapter.mjs; edit google-sheets.gs as the source.
 */
const SPC_TAB = "Swiss Pet Cremation Leads";
const SPC_HEADERS = [
  "Source",
  "Website",
  "Channel",
  "Lead ID",
  "Submitted at UTC",
  "Page URL",
  "Form language",
  "Name",
  "Email",
  "Phone",
  "Postcode / municipality",
  "Animal type",
  "Approximate weight",
  "Preferred contact language",
  "Message",
  "UTM source",
  "UTM medium",
  "UTM campaign",
  "UTM content",
  "UTM term",
  "Referrer hostname",
  "Privacy notice version",
];
function spcSetupTab() {
  const p = PropertiesService.getScriptProperties(),
    ss = SpreadsheetApp.openById(p.getProperty("SPC_SPREADSHEET_ID"));
  const existing = ss.getSheetByName(SPC_TAB);
  if (existing) {
    if (
      JSON.stringify(existing.getRange(1, 1, 1, 22).getValues()[0]) !==
      JSON.stringify(SPC_HEADERS)
    )
      throw new Error(
        "Existing SPC tab has different headers. No changes made.",
      );
    return; // A correctly prepared tab is spcSafe to reuse; never overwrite existing rows.
  }
  const sheet = ss.insertSheet(SPC_TAB);
  sheet.setFrozenRows(1);
  sheet.setTabColor("#193f34");
  Sheets.Spreadsheets.Values.update(
    { values: [SPC_HEADERS] },
    ss.getId(),
    "'" + SPC_TAB + "'!A1:V1",
    { valueInputOption: "RAW" },
  );
  sheet
    .getRange(1, 1, 1, 22)
    .setFontWeight("bold")
    .setBackground("#193f34")
    .setFontColor("#ffffff");
}
function spcHmac(value, secret) {
  return Utilities.computeHmacSha256Signature(JSON.stringify(value), secret)
    .map((b) => ("0" + ((b + 256) % 256).toString(16)).slice(-2))
    .join("");
}
function spcEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length)
    return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
function spcResult(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
function spcSafe(v) {
  const s = String(v == null ? "" : v);
  return /^\s*[=+@-]/.test(s) ? "'" + s : s;
}
function spcDoPost(e) {
  const lock = LockService.getScriptLock();
  let held = false;
  try {
    if (!e.postData || e.postData.contents.length > 30000)
      return spcResult({ ok: false });
    const envelope = JSON.parse(e.postData.contents),
      props = PropertiesService.getScriptProperties(),
      secret = props.getProperty("SPC_SECRET");
    if (
      !secret ||
      secret.length < 32 ||
      Math.abs(Date.now() - Number(envelope.timestamp)) > 300000 ||
      !spcEqual(
        envelope.signature,
        spcHmac({ body: envelope.body, timestamp: envelope.timestamp }, secret),
      )
    )
      return spcResult({ ok: false });
    const data = JSON.parse(envelope.body),
      row = data.row;
    if (
      !Array.isArray(row) ||
      row.length !== 22 ||
      row.some((v) => typeof v !== "string" || v.length > 3100) ||
      !/^\w{8}-\w{4}-\w{4}-\w{4}-\w{12}$/.test(data.id) ||
      !/^([a-f0-9]{64})$/.test(data.client)
    )
      return spcResult({ ok: false });
    if (
      row[0] !== "Swiss Pet Cremation" ||
      row[1] !== "swisspetcremation.ch" ||
      row[2] !== "Website form" ||
      row[3] !== data.id ||
      row[4] !== data.at ||
      !["de", "fr", "it", "en"].includes(row[6]) ||
      !/^https:\/\/swisspetcremation\.ch\/(?:|(?:de|fr|it|en)\/|(?:de\/kontakt|fr\/contact|it\/contatti|en\/contact)\/)$/.test(
        row[5],
      )
    )
      return spcResult({ ok: false });
    held = lock.tryLock(20000);
    if (!held) return spcResult({ ok: false, code: "busy" });
    const ss = SpreadsheetApp.openById(props.getProperty("SPC_SPREADSHEET_ID")),
      sheet = ss.getSheetByName(SPC_TAB);
    if (!sheet) return spcResult({ ok: false, code: "setup" });
    if (
      JSON.stringify(sheet.getRange(1, 1, 1, 22).getValues()[0]) !==
      JSON.stringify(SPC_HEADERS)
    )
      return spcResult({ ok: false, code: "headers" });
    // Durable idempotency: the Lead ID is saved atomically in the same RAW row under the shared lock.
    const existing =
      sheet.getLastRow() > 1
        ? sheet
            .getRange(2, 4, sheet.getLastRow() - 1, 1)
            .createTextFinder(data.id)
            .matchEntireCell(true)
            .findNext()
        : null;
    if (existing) return spcResult({ ok: true, id: data.id });
    // Persistent daily quotas across instances, keyed only by HMAC(IP). Expire yesterday's counters.
    const day = Utilities.formatDate(new Date(), "UTC", "yyyy-MM-dd"),
      all = props.getProperties();
    Object.keys(all)
      .filter(
        (k) => k.startsWith("rate:") && !k.startsWith("rate:" + day + ":"),
      )
      .forEach((k) => props.deleteProperty(k));
    const key = "rate:" + day + ":" + data.client,
      globalKey = "rate:" + day + ":total";
    const count = Number(props.getProperty(key) || 0),
      total = Number(props.getProperty(globalKey) || 0);
    if (count >= 5 || total >= 200) return spcResult({ ok: false, code: "rate" });
    props.setProperty(key, String(count + 1));
    props.setProperty(globalKey, String(total + 1));
    const response = Sheets.Spreadsheets.Values.append(
      { values: [row.map(spcSafe)] },
      ss.getId(),
      "'" + SPC_TAB + "'!A:V",
      { valueInputOption: "RAW", insertDataOption: "INSERT_ROWS" },
    );
    if (!response.updates || response.updates.updatedRows !== 1)
      return spcResult({ ok: false });
    return spcResult({ ok: true, id: data.id });
  } catch (err) {
    return spcResult({ ok: false });
  } finally {
    if (held) lock.releaseLock();
  }
}


/** Add to the EXISTING Websiteli Apps Script project.
 * First rename existing doPost to websiteliLegacyDoPost and existing doGet to
 * websiteliLegacyDoGet. Keep both original function bodies unchanged.
 * Add google-sheets-websiteli.gs, NOT the standalone google-sheets.gs.
 */
function doPost(e) {
  var payload;
  try { payload = JSON.parse(e.postData.contents); } catch (ignored) {}
  if (payload && payload.type === "swiss-pet-cremation") return spcDoPost(e);
  return websiteliLegacyDoPost(e);
}
function doGet(e) {
  if (e && e.parameter && e.parameter.spc === "capabilities") return spcCapabilities();
  return websiteliLegacyDoGet(e);
}
function spcCapabilities() {
  var ready = false;
  try {
    var properties = PropertiesService.getScriptProperties();
    var secret = properties.getProperty("SPC_SECRET") || "";
    var id = properties.getProperty("SPC_SPREADSHEET_ID");
    if (secret.length >= 32 && id) {
      var sheet = SpreadsheetApp.openById(id).getSheetByName(SPC_TAB);
      ready = !!sheet && JSON.stringify(sheet.getRange(1, 1, 1, 22).getValues()[0]) === JSON.stringify(SPC_HEADERS);
    }
  } catch (ignored) {}
  // Read only: no customer rows, spreadsheet ID, secret or user information returned.
  return spcResult({ok:true,service:"swiss-pet-cremation",protocol:"spc-v1",ready:ready,columns:22});
}
