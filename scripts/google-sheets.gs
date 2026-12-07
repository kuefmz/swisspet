/** Deploy as a NEW Apps Script web app, run as owner. Never replace Websiteli's script.
 * Script properties: SPREADSHEET_ID (same Websiteli destination), SPC_SECRET (>=32 random chars).
 * Enable Advanced Google service "Sheets API". Scope: spreadsheets only.
 * Execute setupSpcTab once after owner verifies destination. Never call setup automatically on a POST.
 */
const TAB = "Swiss Pet Cremation Leads";
const HEADERS = [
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
function setupSpcTab() {
  const p = PropertiesService.getScriptProperties(),
    ss = SpreadsheetApp.openById(p.getProperty("SPREADSHEET_ID"));
  const existing = ss.getSheetByName(TAB);
  if (existing) {
    if (
      JSON.stringify(existing.getRange(1, 1, 1, 22).getValues()[0]) !==
      JSON.stringify(HEADERS)
    )
      throw new Error(
        "Existing SPC tab has different headers. No changes made.",
      );
    return; // A correctly prepared tab is safe to reuse; never overwrite existing rows.
  }
  const sheet = ss.insertSheet(TAB);
  sheet.setFrozenRows(1);
  sheet.setTabColor("#193f34");
  Sheets.Spreadsheets.Values.update(
    { values: [HEADERS] },
    ss.getId(),
    "'" + TAB + "'!A1:V1",
    { valueInputOption: "RAW" },
  );
  sheet
    .getRange(1, 1, 1, 22)
    .setFontWeight("bold")
    .setBackground("#193f34")
    .setFontColor("#ffffff");
}
function hmac(value, secret) {
  return Utilities.computeHmacSha256Signature(JSON.stringify(value), secret)
    .map((b) => ("0" + ((b + 256) % 256).toString(16)).slice(-2))
    .join("");
}
function equal(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length)
    return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
function result(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
function safe(v) {
  const s = String(v == null ? "" : v);
  return /^\s*[=+@-]/.test(s) ? "'" + s : s;
}
function doPost(e) {
  const lock = LockService.getScriptLock();
  let held = false;
  try {
    if (!e.postData || e.postData.contents.length > 30000)
      return result({ ok: false });
    const envelope = JSON.parse(e.postData.contents),
      props = PropertiesService.getScriptProperties(),
      secret = props.getProperty("SPC_SECRET");
    if (
      !secret ||
      secret.length < 32 ||
      Math.abs(Date.now() - Number(envelope.timestamp)) > 300000 ||
      !equal(
        envelope.signature,
        hmac({ body: envelope.body, timestamp: envelope.timestamp }, secret),
      )
    )
      return result({ ok: false });
    const data = JSON.parse(envelope.body),
      row = data.row;
    if (
      !Array.isArray(row) ||
      row.length !== 22 ||
      row.some((v) => typeof v !== "string" || v.length > 3100) ||
      !/^\w{8}-\w{4}-\w{4}-\w{4}-\w{12}$/.test(data.id) ||
      !/^([a-f0-9]{64})$/.test(data.client)
    )
      return result({ ok: false });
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
      return result({ ok: false });
    held = lock.tryLock(20000);
    if (!held) return result({ ok: false, code: "busy" });
    const ss = SpreadsheetApp.openById(props.getProperty("SPREADSHEET_ID")),
      sheet = ss.getSheetByName(TAB);
    if (!sheet) return result({ ok: false, code: "setup" });
    if (
      JSON.stringify(sheet.getRange(1, 1, 1, 22).getValues()[0]) !==
      JSON.stringify(HEADERS)
    )
      return result({ ok: false, code: "headers" });
    // Durable idempotency: the Lead ID is saved atomically in the same RAW row under the shared lock.
    const existing =
      sheet.getLastRow() > 1
        ? sheet
            .getRange(2, 4, sheet.getLastRow() - 1, 1)
            .createTextFinder(data.id)
            .matchEntireCell(true)
            .findNext()
        : null;
    if (existing) return result({ ok: true, id: data.id });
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
    if (count >= 5 || total >= 200) return result({ ok: false, code: "rate" });
    props.setProperty(key, String(count + 1));
    props.setProperty(globalKey, String(total + 1));
    const response = Sheets.Spreadsheets.Values.append(
      { values: [row.map(safe)] },
      ss.getId(),
      "'" + TAB + "'!A:V",
      { valueInputOption: "RAW", insertDataOption: "INSERT_ROWS" },
    );
    if (!response.updates || response.updates.updatedRows !== 1)
      return result({ ok: false });
    return result({ ok: true, id: data.id });
  } catch (err) {
    return result({ ok: false });
  } finally {
    if (held) lock.releaseLock();
  }
}
