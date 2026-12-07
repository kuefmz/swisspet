import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";
import { validate, leadRow, digest } from "../src/lib/enquiry";
test("Google adapter confirms append, deduplicates retries, checks auth, throttles and never overwrites rows", () => {
  const script = readFileSync("scripts/google-sheets.gs", "utf8");
  const rows: string[][] = [];
  const props: Record<string, string> = {
    SPC_SECRET: "test-shared-secret-longer-than-32-characters",
    SPREADSHEET_ID: "dedicated-mock-only",
  };
  let fail = false;
  const headers = [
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
  const sheet = {
    getLastRow: () => rows.length + 1,
    getRange: (r: number) =>
      r === 1
        ? { getValues: () => [headers] }
        : {
            createTextFinder: (id: string) => ({
              matchEntireCell: () => ({
                findNext: () => (rows.some((x) => x[3] === id) ? {} : null),
              }),
            }),
          },
  };
  const context = vm.createContext({
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k: string) => props[k],
        setProperty: (k: string, v: string) => (props[k] = v),
        deleteProperty: (k: string) => delete props[k],
        getProperties: () => ({ ...props }),
      }),
    },
    Utilities: {
      computeHmacSha256Signature: (text: string, secret: string) =>
        Array.from(createHmac("sha256", secret).update(text).digest()),
      formatDate: () => new Date().toISOString().slice(0, 10),
    },
    LockService: {
      getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }),
    },
    SpreadsheetApp: {
      openById: () => ({
        getId: () => props.SPREADSHEET_ID,
        getSheetByName: (name: string) => {
          assert.equal(name, "Swiss Pet Cremation Leads");
          return sheet;
        },
      }),
    },
    Sheets: {
      Spreadsheets: {
        Values: {
          append: (
            data: { values: string[][] },
            id: string,
            range: string,
            options: { valueInputOption: string },
          ) => {
            assert.equal(id, props.SPREADSHEET_ID);
            assert.equal(range, "'Swiss Pet Cremation Leads'!A:V");
            assert.equal(options.valueInputOption, "RAW");
            if (fail) throw Error("offline");
            rows.push(data.values[0]);
            return { updates: { updatedRows: 1 } };
          },
        },
      },
    },
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: (text: string) => ({
        setMimeType: () => JSON.parse(text),
      }),
    },
  });
  vm.runInContext(script, context);
  context.setupSpcTab();
  assert.equal(
    rows.length,
    0,
    "reusing a correctly prepared live tab must not append or overwrite",
  );
  headers[0] = "Unexpected header";
  assert.throws(() => context.setupSpcTab(), /different headers/);
  headers[0] = "Source";
  assert.equal(rows.length, 0);
  function send(
    id: string,
    client = "a".repeat(64),
    signatureValid = true,
    formPage = "contact",
    locale = "fr",
  ) {
    const lead = validate({
      name: "=1+1",
      email: "test@example.invalid",
      municipality: "3000",
      animal: "cat",
      preferredLanguage: "fr",
      message: "Mock only",
      locale,
      formPage,
    }).lead!;
    const at = new Date().toISOString();
    const body = JSON.stringify({
      id,
      at,
      client,
      row: leadRow(lead, id, at, "v1"),
    });
    const timestamp = Date.now().toString();
    const signature = signatureValid
      ? digest({ body, timestamp }, props.SPC_SECRET)
      : "invalid";
    return context.doPost({
      postData: { contents: JSON.stringify({ body, timestamp, signature }) },
    });
  }
  const id = "12345678-1234-1234-1234-123456789012";
  assert.equal(send(id).ok, true);
  assert.equal(rows.length, 1);
  assert.equal(send(id).ok, true);
  assert.equal(rows.length, 1);
  assert.equal(send(id, "b".repeat(64), false).ok, false);
  assert.equal(rows.length, 1);
  fail = true;
  assert.equal(send("22345678-1234-1234-1234-123456789012").ok, false);
  assert.equal(rows.length, 1);
  fail = false;
  assert.equal(send("22345678-1234-1234-1234-123456789012").ok, true);
  assert.equal(rows.length, 2);
  for (let i = 3; i < 7; i++) send(`${i}2345678-1234-1234-1234-123456789012`);
  assert.equal(rows.length, 4);
  assert.equal(send("92345678-1234-1234-1234-123456789012").code, "rate");
  assert.equal(rows[0][7], "'=1+1");
  for (const [index, locale] of ["de", "fr", "it", "en"].entries()) {
    const response = send(
      `${index + 1}2345678-5678-1234-1234-123456789012`,
      "c".repeat(64),
      true,
      "home",
      locale,
    );
    assert.equal(response.ok, true, `homepage quote accepted: ${locale}`);
    assert.equal(rows.at(-1)![6], locale);
    assert.equal(rows.at(-1)![5], `https://swisspetcremation.ch/${locale}/`);
  }
  assert.equal(
    send(
      "12345678-9999-1234-1234-123456789012",
      "d".repeat(64),
      true,
      "root",
      "en",
    ).ok,
    true,
  );
});
