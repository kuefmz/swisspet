import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validate,
  issueToken,
  readToken,
  leadRow,
  safeCell,
} from "../src/lib/enquiry";
import {
  locales,
  pageIds,
  content,
  pathFor,
  resolvePage,
  alternates,
  whatsappMessages,
  whatsappUrl,
} from "../src/lib/site";
const secret = "test-only-secret-with-more-than-32-characters";
const valid = {
  name: "Test",
  email: "test@example.invalid",
  phone: "",
  municipality: "3000 Bern",
  animal: "dog",
  weight: "12.5",
  preferredLanguage: "de",
  message: "Question",
  locale: "de",
  utm: { source: "guide", unrelated: "ignore" },
  referrerHostname: "example.invalid",
};
test("all languages have complete distinct content, routes and equivalent links", () => {
  for (const l of locales) {
    assert.equal(Object.keys(content[l].pages).length, pageIds.length);
    assert.equal(
      new Set(pageIds.map((id) => pathFor(l, id))).size,
      pageIds.length,
    );
    for (const id of pageIds) {
      const p = content[l].pages[id];
      assert.ok(p.title && p.description && p.sections.length);
      assert.equal(
        resolvePage(
          l,
          pathFor(l, id).split("/").filter(Boolean).slice(1).join("/"),
        ),
        id,
      );
      assert.equal(
        alternates(l, id).canonical,
        "https://swisspetcremation.ch" + pathFor(l, id),
      );
      for (const x of locales)
        assert.ok(alternates(l, id).languages[`${x}-CH`]);
    }
    assert.equal(
      Object.keys(content[l].ui).length,
      Object.keys(content.en.ui).length,
    );
  }
  assert.ok(!JSON.stringify(content.de).includes("ß"));
});
test("validation rejects invalid and oversized inputs", () => {
  assert.equal(validate(valid).errors.length, 0);
  for (const change of [
    { name: "" },
    { email: "bad" },
    { weight: "-1" },
    { weight: "Infinity" },
    { animal: "horse" },
    { preferredLanguage: "es" },
    { message: "a".repeat(3001) },
    { phone: "<script>" },
  ])
    assert.ok(validate({ ...valid, ...change }).errors.length);
});
test("metadata allowlist and fixed clean page URL", () => {
  const { lead } = validate({
    ...valid,
    pageUrl: "https://evil.invalid/?x=secret",
  });
  assert.equal(lead!.pageUrl, "https://swisspetcremation.ch/de/kontakt/");
  assert.equal(lead!.referrerHostname, "example.invalid");
  assert.deepEqual(Object.keys(lead!.utm), [
    "source",
    "medium",
    "campaign",
    "content",
    "term",
  ]);
});
test("signed tokens bind server ID and timestamp to payload", () => {
  const lead = validate(valid).lead!;
  const token = issueToken(lead, secret);
  assert.ok(readToken(token, lead, secret));
  assert.equal(readToken(token, lead, secret + "x"), null);
  assert.equal(readToken(token, { ...lead, name: "Changed" }, secret), null);
  assert.equal(readToken(token + "tamper", lead, secret), null);
});
test("22 safe columns in correct order for every language", () => {
  for (const l of locales) {
    const lead = validate({
      ...valid,
      locale: l,
      preferredLanguage: l,
      name: '=IMPORTXML("https://evil.invalid")',
    }).lead!;
    const row = leadRow(lead, "id", "2026-12-05T00:00:00Z", "v1");
    assert.equal(row.length, 22);
    assert.deepEqual(row.slice(0, 3), [
      "Swiss Pet Cremation",
      "swisspetcremation.ch",
      "Website form",
    ]);
    assert.equal(row[6], l);
    assert.equal(row[13], l);
    assert.ok(row[7].startsWith("'="));
  }
  for (const text of ["=1+1", "+1", "-1", "@A1", " \t=1"])
    assert.ok(safeCell(text).startsWith("'"));
});
test("WhatsApp is hidden until a valid number and contains only correct fixed message", () => {
  assert.equal(whatsappUrl("", "de"), null);
  assert.equal(whatsappUrl("invalid", "fr"), null);
  for (const l of locales) {
    const url = new URL(whatsappUrl("+41790000000", l)!);
    assert.equal(url.hostname, "wa.me");
    assert.equal(url.pathname, "/41790000000");
    assert.equal(url.searchParams.get("text"), whatsappMessages[l]);
    assert.match(whatsappMessages[l], new RegExp(`SPC-${l.toUpperCase()}`));
  }
});

test("optional animal name and topic are validated and preserved in the existing message column", () => {
  const result = validate({
    ...valid,
    petName: "Milo",
    interest: "individual",
  });
  assert.deepEqual(result.errors, []);
  const row = leadRow(result.lead!, "test-id", "2026-12-06T12:00:00Z", "v1");
  assert.equal(row.length, 22);
  assert.match(String(row[14]), /Milo/);
  assert.ok(
    validate({ ...valid, petName: "x".repeat(101) }).errors.includes("petName"),
  );
  assert.ok(
    validate({ ...valid, interest: "booking" }).errors.includes("interest"),
  );
});

test("homepage quote requests preserve source, language, pricing purpose and canonical page in all languages", () => {
  for (const locale of locales) {
    const result = validate({
      ...valid,
      locale,
      preferredLanguage: locale,
      formPage: "home",
      purpose: "quote",
      petName: "Milo",
      weight: "12.5",
      pageUrl: "https://evil.invalid/?email=private",
    });
    assert.deepEqual(result.errors, []);
    assert.equal(
      result.lead!.pageUrl,
      "https://swisspetcremation.ch" + pathFor(locale, "home"),
    );
    const row = leadRow(
      result.lead!,
      "test-id",
      "2026-12-06T12:00:00Z",
      "test-v1",
    );
    assert.equal(row.length, 22);
    assert.equal(row[0], "Swiss Pet Cremation");
    assert.equal(row[2], "Website form");
    assert.equal(row[6], locale);
    assert.equal(row[12], "12.5");
    assert.ok(String(row[14]).startsWith(content[locale].ui.quotePurpose));
  }
  assert.equal(
    validate({ ...valid, formPage: "https://evil.invalid", purpose: "booking" })
      .lead!.pageUrl,
    "https://swisspetcremation.ch/de/kontakt/",
  );
});

test("root quote metadata uses the actual root URL and cannot assign it to other languages", () => {
  assert.equal(
    validate({ ...valid, locale: "en", formPage: "root", purpose: "quote" })
      .lead!.pageUrl,
    "https://swisspetcremation.ch/",
  );
  assert.equal(
    validate({ ...valid, locale: "de", formPage: "root" }).lead!.pageUrl,
    "https://swisspetcremation.ch/de/kontakt/",
  );
});

test("quote enquiries need no message beyond animal/contact details, while general enquiries still require one", () => {
  assert.deepEqual(
    validate({ ...valid, purpose: "quote", message: "" }).errors,
    [],
  );
  assert.ok(validate({ ...valid, message: "" }).errors.includes("message"));
});
