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
