import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { combineWebsiteli } from "../scripts/combine-websiteli.mjs";

test("combined script preserves every existing Websiteli dispatch and adds only SPC routing", () => {
  const original = `function doPost(e) { return JSON.parse(e.postData.contents); }
function jsonResponse(data) { return data; }`;
  const context = vm.createContext({});
  vm.runInContext(combineWebsiteli(original), context);
  for (const type of [
    "form",
    "newsletter",
    "market-scan-execution",
    "market-scan-report",
    "unknown",
  ]) {
    const body = { type, name: "mock-only", metadata: { language: "fr" } };
    assert.deepEqual(
      JSON.parse(
        JSON.stringify(
          context.doPost({ postData: { contents: JSON.stringify(body) } }),
        ),
      ),
      body,
    );
  }
  assert.equal(context.doGet({ parameter: {} }).service, "Websiteli");
  context.spcDoPost = () => "SPC handler";
  assert.equal(
    context.doPost({
      postData: { contents: JSON.stringify({ type: "swiss-pet-cremation" }) },
    }),
    "SPC handler",
  );
});
test("combined script preserves an existing GET body and refuses duplicate installation", () => {
  const original =
    'function doPost(e) { return e; } function doGet() { return "existing health"; }';
  const combined = combineWebsiteli(original);
  const context = vm.createContext({});
  vm.runInContext(combined, context);
  assert.equal(context.doGet({ parameter: {} }), "existing health");
  assert.throws(() => combineWebsiteli(combined), /already contains/);
  assert.throws(() => combineWebsiteli("function other() {}"), /Expected one/);
});

test("ready-to-paste script keeps the supplied handlers and no account email", async () => {
  const { readFileSync } = await import("node:fs");
  const source = readFileSync("scripts/websiteli-combined.gs", "utf8");
  assert.doesNotMatch(source, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const context = vm.createContext({
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: (value: string) => ({
        setMimeType: () => JSON.parse(value),
      }),
    },
  });
  vm.runInContext(source, context);
  for (const [type, handler] of Object.entries({
    form: "handleForm",
    newsletter: "handleNewsletter",
    "market-scan-execution": "handleMarketScanExecution",
    "market-scan-report": "handleMarketScanReport",
  })) {
    assert.equal(typeof context[handler], "function");
    context[handler] = (
      body: { type: string },
      metadata: { language: string },
    ) => ({ type: body.type, language: metadata.language });
    const result = context.doPost({
      postData: {
        contents: JSON.stringify({ type, metadata: { language: "it" } }),
      },
    });
    assert.equal(result.success, true);
    assert.equal(result.result.type, type);
    assert.equal(result.result.language, "it");
  }
  context.spcDoPost = () => ({ ok: true, id: "mock-only" });
  assert.equal(
    context.doPost({
      postData: { contents: JSON.stringify({ type: "swiss-pet-cremation" }) },
    }).id,
    "mock-only",
  );
});
