import { test } from "node:test";
import assert from "node:assert/strict";
import configuration from "../src/content/business.json";
// Isolated, in-memory test configuration. No real config file or live sheet is modified.
Object.assign(configuration.operator, {
  name: "Test operator",
  address: "Test address",
  email: "test@example.invalid",
  privacyContact: "privacy@example.invalid",
});
configuration.privacyNoticeVersion = "test-v1";
configuration.features.legalContentApproved = true;
configuration.features.enquiries = true;
configuration.googleSheets.webAppUrl =
  "https://script.google.com/macros/s/test/exec";
configuration.googleSheets.adapterVerified = true;
configuration.trustedClientIpHeader = "x-test-ip";
process.env.SHEETS_SHARED_SECRET =
  "test-only-server-secret-more-than-32-characters";
const modulePromise = import("../src/lib/submit");
async function handle(request: Request, tokenOnly = false) {
  return (await modulePromise).handle(request, tokenOnly);
}
const payload = {
  name: "Test",
  email: "test@example.invalid",
  municipality: "3000 Bern",
  animal: "dog",
  message: "Test question",
  preferredLanguage: "en",
  locale: "en",
  referrerHostname: "example.invalid",
};
const req = (data: unknown, headers: Record<string, string> = {}) =>
  new Request("https://swisspetcremation.ch/api/enquiries/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://swisspetcremation.ch",
      "x-test-ip": "192.0.2.1",
      ...headers,
    },
    body: JSON.stringify(data),
  });
test("enquiry endpoint requires configuration and validates before network access", async () => {
  await modulePromise;
  const { business } = await import("../src/lib/business");
  const url = business.sheetsWebAppUrl;
  business.sheetsWebAppUrl = "";
  assert.equal((await handle(req(payload))).status, 503);
  business.sheetsWebAppUrl = url;
  assert.equal(
    (await handle(req(payload, { Origin: "https://evil.invalid" }))).status,
    403,
  );
  assert.equal((await handle(req({ ...payload, website: "bot" }))).status, 400);
  assert.equal((await handle(req({ ...payload, email: "bad" }))).status, 422);
  assert.equal(
    (await handle(req({ ...payload, message: "x".repeat(20000) }))).status,
    413,
  );
});
test("server confirms only authenticated matching append; network and adapter errors never succeed", async () => {
  const original = globalThis.fetch;
  try {
    const tokenData = await (await handle(req(payload), true)).json();
    const data = { ...payload, token: tokenData.token };
    let id = "";
    globalThis.fetch = async (_url, options) => {
      const envelope = JSON.parse(String(options?.body)),
        forwarded = JSON.parse(envelope.body);
      id = forwarded.id;
      assert.equal(forwarded.row.length, 22);
      assert.equal(forwarded.row[6], "en");
      assert.equal(forwarded.row[21], "test-v1");
      assert.equal(forwarded.row[20], "example.invalid");
      assert.ok(!envelope.body.includes("192.0.2.1"));
      return Response.json({ ok: true, id });
    };
    const success = await handle(req(data));
    assert.equal(success.status, 200);
    assert.equal((await success.json()).success, true);
    globalThis.fetch = async () => Response.json({ ok: true, id: "wrong" });
    assert.equal((await handle(req(data))).status, 502);
    globalThis.fetch = async () => {
      throw Error("offline");
    };
    const failure = await handle(req(data));
    assert.equal(failure.status, 502);
    assert.ok(!(await failure.json()).success);
    globalThis.fetch = async () => Response.json({ ok: false, code: "rate" });
    assert.equal((await handle(req(data))).status, 429);
    assert.equal(
      (await handle(req({ ...data, message: "changed" }))).status,
      400,
    );
  } finally {
    globalThis.fetch = original;
  }
});
