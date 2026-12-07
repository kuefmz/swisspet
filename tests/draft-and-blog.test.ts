import { test } from "node:test";
import assert from "node:assert/strict";
import {
  content,
  locales,
  blogPosts,
  pathFor,
  sourcesFor,
} from "../src/lib/site";
import {
  buildQuoteDraft,
  validateQuoteDraft,
  type DraftValues,
} from "../src/lib/quote-draft";
const valid: DraftValues = {
  name: "Test owner",
  email: "owner@example.invalid",
  phone: "",
  municipality: "3000 Bern",
  animal: "dog",
  petName: "Milo",
  weight: "12.5",
  preferredLanguage: "en",
  interest: "individual",
  message: "=not a script",
};
test("five distinct source-linked articles exist in every language and are linked through a blog index", () => {
  assert.equal(blogPosts.length, 5);
  for (const locale of locales) {
    const descriptions = new Set();
    for (const id of blogPosts) {
      const post = content[locale].pages[id];
      assert.equal(post.reviewed, "2026-12-07");
      assert.equal(post.sections.length, 4);
      assert.ok(post.sections.every((section) => section.body.length > 150));
      assert.ok(sourcesFor(id).length > 0);
      descriptions.add(post.description);
      assert.ok(pathFor(locale, id).startsWith(pathFor(locale, "blog")));
    }
    assert.equal(descriptions.size, 5);
  }
});
test("local draft validates the required fields and retains private values only as reviewable text", () => {
  assert.deepEqual(validateQuoteDraft(valid), []);
  for (const locale of locales) {
    const text = buildQuoteDraft(
      { ...valid, preferredLanguage: locale },
      content[locale].ui,
    );
    assert.ok(text.startsWith("Swiss Pet Cremation\nswisspetcremation.ch"));
    assert.ok(text.includes("Milo"));
    assert.ok(text.includes("12.5"));
    assert.ok(text.includes("owner@example.invalid"));
    assert.ok(!text.includes("https://wa.me"));
  }
  assert.ok(
    validateQuoteDraft({ ...valid, email: "invalid" }).includes("email"),
  );
  assert.ok(validateQuoteDraft({ ...valid, weight: "-1" }).includes("weight"));
  assert.ok(
    validateQuoteDraft({ ...valid, name: "x".repeat(101) }).includes("name"),
  );
  assert.ok(
    validateQuoteDraft({ ...valid, interest: "booked" }).includes("interest"),
  );
});
