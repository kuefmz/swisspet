import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
test("Websiteli router preserves legacy requests and isolates SPC submissions", () => {
  const seen: unknown[] = [];
  const context = vm.createContext({
    websiteliLegacyDoPost: (e: unknown) => {
      seen.push(e);
      return "legacy-post";
    },
    websiteliLegacyDoGet: (e: unknown) => {
      seen.push(e);
      return "legacy-get";
    },
    spcDoPost: () => "spc-post",
    spcResult: (v: unknown) => v,
    SPC_TAB: "Swiss Pet Cremation Leads",
    SPC_HEADERS: ["Source"],
    PropertiesService: {
      getScriptProperties: () => ({ getProperty: () => null }),
    },
  });
  vm.runInContext(readFileSync("scripts/websiteli-router.gs", "utf8"), context);
  for (const type of [
    "form",
    "newsletter",
    "website_audit",
    "market-scan-report",
  ]) {
    const event = {
      postData: { contents: JSON.stringify({ type, name: "unchanged" }) },
    };
    assert.equal(context.doPost(event), "legacy-post");
    assert.equal(seen.at(-1), event);
  }
  const invalid = { postData: { contents: "not JSON" } };
  assert.equal(context.doPost(invalid), "legacy-post");
  assert.equal(seen.at(-1), invalid);
  assert.equal(
    context.doPost({
      postData: { contents: JSON.stringify({ type: "swiss-pet-cremation" }) },
    }),
    "spc-post",
  );
  const health = { parameter: {} };
  assert.equal(context.doGet(health), "legacy-get");
  assert.equal(seen.at(-1), health);
  const status = context.doGet({ parameter: { spc: "capabilities" } });
  assert.equal(status.service, "swiss-pet-cremation");
  assert.equal(status.ready, false);
  assert.equal(status.columns, 22);
  assert.ok(!JSON.stringify(status).includes("SPC_SECRET"));
});
test("namespaced SPC handler uses separate globals and SPC-only properties", () => {
  const source = readFileSync("scripts/google-sheets-websiteli.gs", "utf8");
  assert.ok(source.includes("function spcDoPost("));
  assert.ok(!source.includes("function doPost("));
  assert.ok(!source.includes('getProperty("SPREADSHEET_ID")'));
  assert.ok(source.includes('getProperty("SPC_SPREADSHEET_ID")'));
});
